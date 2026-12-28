import express from 'express';
import type { Express, Request, Response, RequestHandler } from 'express';
import mysql from 'mysql2/promise';
import { createHash, randomUUID } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { createReadStream } from 'node:fs';

type UserRequest = Request & { user?: { id: number; role: string } };
type ReviewDecision = 'approved' | 'changes_requested' | 'rejected';

export function canAdminReviewCreative(status: unknown): boolean {
  return status === 'uploaded';
}

export function canCreativeRevise(status: unknown): boolean {
  return status === 'changes_requested';
}

const MAX_CREATIVE_BYTES = 20 * 1024 * 1024;
const MIME_EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'video/mp4': 'mp4',
  'application/pdf': 'pdf'
};

function positiveId(value: unknown): number | null {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}
function actorId(req: Request): number {
  return Number((req as UserRequest).user?.id);
}
export function detectCreativeMime(buffer: Buffer): string | null {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg';
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return 'image/png';
  if (buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  if (buffer.length >= 12 && buffer.toString('ascii', 4, 8) === 'ftyp') return 'video/mp4';
  if (buffer.length >= 5 && buffer.toString('ascii', 0, 5) === '%PDF-') return 'application/pdf';
  return null;
}
function safeOriginalName(value: unknown): string {
  if (typeof value !== 'string') return 'archivo';
  const normalized = path.basename(value).replace(/[\u0000-\u001f\u007f]/g, '').trim();
  return (normalized || 'archivo').slice(0, 255);
}
export function isPrivateStoragePath(candidate: string, publicRoot = path.join(process.cwd(), 'public')): boolean {
  const resolvedCandidate = path.resolve(candidate);
  const resolvedPublicRoot = path.resolve(publicRoot);
  const relative = path.relative(resolvedPublicRoot, resolvedCandidate);
  // Reject both the public directory itself and every descendant of it.
  return relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative);
}
function storageRoot(): string {
  const configured = path.resolve(process.env.CREATIVE_STORAGE_DIR || path.join(process.cwd(), 'private', 'creative-assets'));
  if (!isPrivateStoragePath(configured)) {
    throw new Error('Creative storage must be outside the public web directory');
  }
  return configured;
}
async function realPrivateStorageRoot(createIfMissing = false): Promise<string> {
  const configuredRoot = storageRoot();
  if (createIfMissing) {
    await fs.mkdir(configuredRoot, { recursive: true, mode: 0o700 });
    await fs.chmod(configuredRoot, 0o700);
  }
  const realRoot = await fs.realpath(configuredRoot);
  const publicConfiguredRoot = path.join(process.cwd(), 'public');
  const realPublicRoot = await fs.realpath(publicConfiguredRoot).catch(() => path.resolve(publicConfiguredRoot));
  if (!isPrivateStoragePath(realRoot, realPublicRoot)) {
    throw new Error('Creative storage resolves inside the public web directory');
  }
  return realRoot;
}
async function writePrivateFile(key: string, data: Buffer): Promise<string> {
  const realRoot = await realPrivateStorageRoot(true);
  const target = path.join(realRoot, key);
  if (!target.startsWith(realRoot + path.sep)) throw new Error('Unsafe creative storage path');
  const handle = await fs.open(target, 'wx', 0o600);
  try { await handle.writeFile(data); } finally { await handle.close(); }
  return target;
}
async function resolvePrivateFile(key: unknown): Promise<{ absolutePath: string; size: number } | null> {
  if (typeof key !== 'string' || !/^[a-f0-9-]{36}\.(jpg|png|webp|mp4|pdf)$/.test(key)) return null;
  try {
    const realRoot = await realPrivateStorageRoot(false);
    const candidate = path.join(realRoot, key);
    const realFile = await fs.realpath(candidate);
    if (!realFile.startsWith(realRoot + path.sep)) return null;
    const stat = await fs.stat(realFile);
    if (!stat.isFile()) return null;
    return { absolutePath: realFile, size: stat.size };
  } catch { return null; }
}
function sendFailure(res: Response, error: unknown, label: string) {
  console.error(label, error);
  return res.status(500).json({ error: 'No se pudo completar la operación.' });
}
async function streamAsset(res: Response, storageKey: unknown, mimeType: unknown, originalName: unknown) {
  const file = await resolvePrivateFile(storageKey);
  if (!file) return res.status(404).json({ error: 'Archivo no disponible.' });
  const mime = typeof mimeType === 'string' && Object.hasOwn(MIME_EXTENSIONS, mimeType) ? mimeType : 'application/octet-stream';
  const safeName = safeOriginalName(originalName).replace(/[^a-zA-Z0-9._-]/g, '_') || 'archivo';
  res.setHeader('Content-Type', mime);
  res.setHeader('Content-Length', file.size);
  res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'private, no-store');
  const stream = createReadStream(file.absolutePath);
  stream.on('error', (error) => {
    console.error('Creative download stream failed:', error);
    if (!res.headersSent) res.status(500).json({ error: 'No se pudo entregar el archivo.' });
    else res.destroy(error);
  });
  stream.pipe(res);
}

export function registerCreativeAssetRoutes(
  app: Express,
  pool: mysql.Pool,
  authenticateToken: RequestHandler,
  requireAdmin: RequestHandler
) {
  app.get('/api/client/projects/:projectId/creatives', authenticateToken, async (req: Request, res: Response) => {
    const projectId = positiveId(req.params.projectId);
    if (!projectId) return res.status(400).json({ error: 'Proyecto inválido.' });
    try {
      const [rows] = await pool.query(
        `SELECT a.id, a.project_id, a.campaign_id, a.revision_of_asset_id, a.uploaded_by, a.original_filename, a.mime_type, a.file_size,
                a.status, a.created_at, c.name AS campaign_name,
                (SELECT r.decision FROM creative_reviews r WHERE r.asset_id = a.id ORDER BY r.created_at DESC, r.id DESC LIMIT 1) AS latest_decision,
                (SELECT r.comment FROM creative_reviews r WHERE r.asset_id = a.id ORDER BY r.created_at DESC, r.id DESC LIMIT 1) AS latest_comment
         FROM creative_assets a
         INNER JOIN client_projects p ON p.id = a.project_id
         LEFT JOIN marketing_campaigns c ON c.id = a.campaign_id AND c.project_id = a.project_id
         WHERE p.id = ? AND p.client_user_id = ? AND a.client_visible = TRUE
         ORDER BY a.created_at DESC LIMIT 200`,
        [projectId, actorId(req)]
      );
      return res.json({ creatives: rows });
    } catch (error) { return sendFailure(res, error, 'Client creative list failed:'); }
  });

  app.post('/api/client/projects/:projectId/creatives', authenticateToken,
    express.raw({ type: 'application/octet-stream', limit: MAX_CREATIVE_BYTES }), async (req: Request, res: Response) => {
      const projectId = positiveId(req.params.projectId);
      const campaignHeader = req.headers['x-campaign-id'];
      const campaignId = campaignHeader === undefined ? null : positiveId(campaignHeader);
      const revisionHeader = req.headers['x-revision-of-asset-id'];
      const revisionOfAssetId = revisionHeader === undefined ? null : positiveId(revisionHeader);
      const data = Buffer.isBuffer(req.body) ? req.body : null;
      if (!projectId || (campaignHeader !== undefined && !campaignId) || (revisionHeader !== undefined && !revisionOfAssetId) || !data || data.length === 0 || data.length > MAX_CREATIVE_BYTES) {
        return res.status(400).json({ error: 'Archivo o proyecto inválido. Límite: 20 MB.' });
      }
      const mimeType = detectCreativeMime(data);
      if (!mimeType) return res.status(415).json({ error: 'Formato no permitido. Usá JPG, PNG, WebP, MP4 o PDF.' });
      const originalFilename = safeOriginalName(req.headers['x-file-name']);
      const key = `${randomUUID()}.${MIME_EXTENSIONS[mimeType]}`;
      let absolutePath: string | null = null;
      let connection: mysql.PoolConnection | undefined;
      try {
        const [projects] = await pool.query(
          'SELECT id FROM client_projects WHERE id = ? AND client_user_id = ? LIMIT 1',
          [projectId, actorId(req)]
        );
        if ((projects as any[]).length === 0) return res.status(404).json({ error: 'Proyecto no encontrado.' });
        if (campaignId) {
          const [campaigns] = await pool.query(
            'SELECT id FROM marketing_campaigns WHERE id = ? AND project_id = ? LIMIT 1',
            [campaignId, projectId]
          );
          if ((campaigns as any[]).length === 0) return res.status(404).json({ error: 'Campaña no encontrada en este proyecto.' });
        }
        if (revisionOfAssetId) {
          const [previousAssets] = await pool.query(
            'SELECT id FROM creative_assets WHERE id = ? AND project_id = ? AND status = \'changes_requested\' LIMIT 1',
            [revisionOfAssetId, projectId]
          );
          if ((previousAssets as any[]).length === 0) return res.status(409).json({ error: 'La versión anterior no pertenece a este proyecto o no tiene cambios solicitados.' });
        }
        absolutePath = await writePrivateFile(key, data);
        const checksum = createHash('sha256').update(data).digest('hex');
        connection = await pool.getConnection();
        await connection.beginTransaction();
        if (revisionOfAssetId) {
          const [lockedParent] = await connection.query(
            'SELECT id FROM creative_assets WHERE id = ? AND project_id = ? AND status = \'changes_requested\' FOR UPDATE',
            [revisionOfAssetId, projectId]
          );
          if ((lockedParent as any[]).length === 0) {
            await connection.rollback();
            if (absolutePath) await fs.unlink(absolutePath).catch(() => undefined);
            return res.status(409).json({ error: 'La versión anterior cambió de estado o ya no pertenece a este proyecto.' });
          }
        }
        const [insert] = await connection.query(
          `INSERT INTO creative_assets
           (project_id, campaign_id, revision_of_asset_id, uploaded_by, original_filename, storage_key, mime_type, file_size, checksum_sha256, status, client_visible)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'uploaded', TRUE)`,
          [projectId, campaignId, revisionOfAssetId, actorId(req), originalFilename, key, mimeType, data.length, checksum]
        );
        const assetId = (insert as any).insertId;
        await connection.query('INSERT INTO audit_logs (user_id, action, details) VALUES (?, ?, ?)',
          [actorId(req), 'CREATIVE_ASSET_UPLOAD', JSON.stringify({ asset_id: assetId, project_id: projectId, mime_type: mimeType, file_size: data.length })]);
        await connection.commit();
        return res.status(201).json({ assetId, status: 'uploaded' });
      } catch (error) {
        if (connection) await connection.rollback();
        if (absolutePath) await fs.unlink(absolutePath).catch(() => undefined);
        return sendFailure(res, error, 'Client creative upload failed:');
      } finally { connection?.release(); }
    });

  app.post('/api/admin/projects/:projectId/creatives', authenticateToken, requireAdmin,
    express.raw({ type: 'application/octet-stream', limit: MAX_CREATIVE_BYTES }), async (req: Request, res: Response) => {
      const projectId = positiveId(req.params.projectId);
      const campaignHeader = req.headers['x-campaign-id'];
      const campaignId = campaignHeader === undefined ? null : positiveId(campaignHeader);
      const revisionHeader = req.headers['x-revision-of-asset-id'];
      const revisionOfAssetId = revisionHeader === undefined ? null : positiveId(revisionHeader);
      const data = Buffer.isBuffer(req.body) ? req.body : null;
      if (!projectId || (campaignHeader !== undefined && !campaignId) || (revisionHeader !== undefined && !revisionOfAssetId) || !data || data.length === 0 || data.length > MAX_CREATIVE_BYTES) {
        return res.status(400).json({ error: 'Archivo o proyecto inválido. Límite: 20 MB.' });
      }
      const mimeType = detectCreativeMime(data);
      if (!mimeType) return res.status(415).json({ error: 'Formato no permitido. Usá JPG, PNG, WebP, MP4 o PDF.' });
      const originalFilename = safeOriginalName(req.headers['x-file-name']);
      const key = `${randomUUID()}.${MIME_EXTENSIONS[mimeType]}`;
      let absolutePath: string | null = null;
      let connection: mysql.PoolConnection | undefined;
      try {
        const [projects] = await pool.query('SELECT id FROM client_projects WHERE id = ? LIMIT 1', [projectId]);
        if ((projects as any[]).length === 0) return res.status(404).json({ error: 'Proyecto no encontrado.' });
        if (campaignId) {
          const [campaigns] = await pool.query(
            'SELECT id FROM marketing_campaigns WHERE id = ? AND project_id = ? LIMIT 1',
            [campaignId, projectId]
          );
          if ((campaigns as any[]).length === 0) return res.status(404).json({ error: 'Campaña no encontrada en este proyecto.' });
        }
        if (revisionOfAssetId) {
          const [previousAssets] = await pool.query(
            'SELECT id FROM creative_assets WHERE id = ? AND project_id = ? AND status = \'changes_requested\' LIMIT 1',
            [revisionOfAssetId, projectId]
          );
          if ((previousAssets as any[]).length === 0) return res.status(409).json({ error: 'La versión anterior no pertenece a este proyecto o no tiene cambios solicitados.' });
        }
        absolutePath = await writePrivateFile(key, data);
        const checksum = createHash('sha256').update(data).digest('hex');
        connection = await pool.getConnection();
        await connection.beginTransaction();
        if (revisionOfAssetId) {
          const [lockedParent] = await connection.query(
            'SELECT id FROM creative_assets WHERE id = ? AND project_id = ? AND status = \'changes_requested\' FOR UPDATE',
            [revisionOfAssetId, projectId]
          );
          if ((lockedParent as any[]).length === 0) {
            await connection.rollback();
            if (absolutePath) await fs.unlink(absolutePath).catch(() => undefined);
            return res.status(409).json({ error: 'La versión anterior cambió de estado o ya no pertenece a este proyecto.' });
          }
        }
        const [insert] = await connection.query(
          `INSERT INTO creative_assets
           (project_id, campaign_id, revision_of_asset_id, uploaded_by, original_filename, storage_key, mime_type, file_size, checksum_sha256, status, client_visible)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'in_review', TRUE)`,
          [projectId, campaignId, revisionOfAssetId, actorId(req), originalFilename, key, mimeType, data.length, checksum]
        );
        const assetId = (insert as any).insertId;
        await connection.query('INSERT INTO audit_logs (user_id, action, details) VALUES (?, ?, ?)',
          [actorId(req), 'CREATIVE_ASSET_UPLOAD', JSON.stringify({ asset_id: assetId, project_id: projectId, mime_type: mimeType, file_size: data.length })]);
        await connection.commit();
        return res.status(201).json({ assetId, status: 'in_review' });
      } catch (error) {
        if (connection) await connection.rollback();
        if (absolutePath) await fs.unlink(absolutePath).catch(() => undefined);
        return sendFailure(res, error, 'Admin creative upload failed:');
      } finally { connection?.release(); }
    });

  app.get('/api/client/creatives/:assetId/download', authenticateToken, async (req: Request, res: Response) => {
    const assetId = positiveId(req.params.assetId);
    if (!assetId) return res.status(400).json({ error: 'Archivo inválido.' });
    try {
      const [rows] = await pool.query(
        `SELECT a.storage_key, a.mime_type, a.original_filename
         FROM creative_assets a INNER JOIN client_projects p ON p.id = a.project_id
         WHERE a.id = ? AND p.client_user_id = ? AND a.client_visible = TRUE LIMIT 1`,
        [assetId, actorId(req)]
      );
      const asset = (rows as any[])[0];
      if (!asset) return res.status(404).json({ error: 'Archivo no encontrado.' });
      return await streamAsset(res, asset.storage_key, asset.mime_type, asset.original_filename);
    } catch (error) { return sendFailure(res, error, 'Client creative download failed:'); }
  });

  app.get('/api/admin/projects/:projectId/creatives', authenticateToken, requireAdmin, async (req: Request, res: Response) => {
    const projectId = positiveId(req.params.projectId);
    if (!projectId) return res.status(400).json({ error: 'Proyecto inválido.' });
    try {
      const [rows] = await pool.query(
        `SELECT a.id, a.project_id, a.campaign_id, a.revision_of_asset_id, a.uploaded_by, a.original_filename, a.mime_type,
                a.file_size, a.status, a.client_visible, a.created_at, c.name AS campaign_name,
                (SELECT r.decision FROM creative_reviews r WHERE r.asset_id = a.id ORDER BY r.created_at DESC, r.id DESC LIMIT 1) AS latest_decision,
                (SELECT r.comment FROM creative_reviews r WHERE r.asset_id = a.id ORDER BY r.created_at DESC, r.id DESC LIMIT 1) AS latest_comment
         FROM creative_assets a LEFT JOIN marketing_campaigns c ON c.id = a.campaign_id AND c.project_id = a.project_id
          WHERE a.project_id = ? ORDER BY a.created_at DESC LIMIT 200`,
        [projectId]
      );
      return res.json({ creatives: rows });
    } catch (error) { return sendFailure(res, error, 'Admin creative list failed:'); }
  });

  app.get('/api/admin/creatives/:assetId/download', authenticateToken, requireAdmin, async (req: Request, res: Response) => {
    const assetId = positiveId(req.params.assetId);
    if (!assetId) return res.status(400).json({ error: 'Archivo inválido.' });
    try {
      const [rows] = await pool.query(
        'SELECT storage_key, mime_type, original_filename FROM creative_assets WHERE id = ? LIMIT 1',
        [assetId]
      );
      const asset = (rows as any[])[0];
      if (!asset) return res.status(404).json({ error: 'Archivo no encontrado.' });
      return await streamAsset(res, asset.storage_key, asset.mime_type, asset.original_filename);
    } catch (error) { return sendFailure(res, error, 'Admin creative download failed:'); }
  });

  app.post('/api/client/creatives/:assetId/reviews', authenticateToken, async (req: Request, res: Response) => {
    const assetId = positiveId(req.params.assetId);
    const decision = req.body?.decision as ReviewDecision;
    const comment = typeof req.body?.comment === 'string' ? req.body.comment.trim() : '';
    if (!assetId || !['approved', 'changes_requested'].includes(decision) || comment.length > 5000) {
      return res.status(400).json({ error: 'Decisión o comentario inválido.' });
    }
    let connection: mysql.PoolConnection | undefined;
    try {
      connection = await pool.getConnection();
      await connection.beginTransaction();
      const [rows] = await connection.query(
        `SELECT a.id, a.status, a.uploaded_by FROM creative_assets a
         INNER JOIN client_projects p ON p.id = a.project_id
         WHERE a.id = ? AND p.client_user_id = ? AND a.client_visible = TRUE FOR UPDATE`,
        [assetId, actorId(req)]
      );
      const asset = (rows as any[])[0];
      if (!asset) { await connection.rollback(); return res.status(404).json({ error: 'Archivo no encontrado.' }); }
      if (Number(asset.uploaded_by) === actorId(req)) { await connection.rollback(); return res.status(403).json({ error: 'No podés aprobar ni revisar un archivo que vos mismo subiste.' }); }
      if (asset.status !== 'in_review') {
        await connection.rollback();
        return res.status(409).json({ error: 'Este archivo ya tiene una decisión final.' });
      }
      await connection.query('INSERT INTO creative_reviews (asset_id, reviewer_user_id, decision, comment) VALUES (?, ?, ?, ?)',
        [assetId, actorId(req), decision, comment || null]);
      await connection.query('UPDATE creative_assets SET status = ? WHERE id = ?', [decision, assetId]);
      await connection.query('INSERT INTO audit_logs (user_id, action, details) VALUES (?, ?, ?)',
        [actorId(req), 'CLIENT_CREATIVE_ASSET_REVIEW', JSON.stringify({ asset_id: assetId, decision })]);
      await connection.commit();
      return res.status(201).json({ message: 'Revisión registrada.', status: decision });
    } catch (error) {
      if (connection) await connection.rollback();
      return sendFailure(res, error, 'Client creative review failed:');
    } finally { connection?.release(); }
  });

  app.get('/api/client/creatives/:assetId/reviews', authenticateToken, async (req: Request, res: Response) => {
    const assetId = positiveId(req.params.assetId);
    if (!assetId) return res.status(400).json({ error: 'Archivo inválido.' });
    try {
      const [rows] = await pool.query(
        `SELECT r.id, r.reviewer_user_id, u.full_name AS reviewer_name, u.role AS reviewer_role, r.decision, r.comment, r.created_at
         FROM creative_reviews r
         INNER JOIN users u ON u.id = r.reviewer_user_id
         INNER JOIN creative_assets a ON a.id = r.asset_id
         INNER JOIN client_projects p ON p.id = a.project_id
         WHERE a.id = ? AND p.client_user_id = ? AND a.client_visible = TRUE
         ORDER BY r.created_at ASC, r.id ASC LIMIT 100`,
        [assetId, actorId(req)]
      );
      const [assets] = await pool.query(
        `SELECT a.id FROM creative_assets a
         INNER JOIN client_projects p ON p.id = a.project_id
         WHERE a.id = ? AND p.client_user_id = ? AND a.client_visible = TRUE LIMIT 1`,
        [assetId, actorId(req)]
      );
      if ((assets as any[]).length === 0) return res.status(404).json({ error: 'Archivo no encontrado.' });
      return res.json({ reviews: rows });
    } catch (error) { return sendFailure(res, error, 'Client creative review history failed:'); }
  });

  app.get('/api/admin/creatives/:assetId/reviews', authenticateToken, requireAdmin, async (req: Request, res: Response) => {
    const assetId = positiveId(req.params.assetId);
    if (!assetId) return res.status(400).json({ error: 'Archivo inválido.' });
    try {
      const [assets] = await pool.query('SELECT id FROM creative_assets WHERE id = ? LIMIT 1', [assetId]);
      if ((assets as any[]).length === 0) return res.status(404).json({ error: 'Archivo no encontrado.' });
      const [rows] = await pool.query(
        `SELECT r.id, r.reviewer_user_id, u.full_name AS reviewer_name, u.role AS reviewer_role, r.decision, r.comment, r.created_at
         FROM creative_reviews r
         INNER JOIN users u ON u.id = r.reviewer_user_id
         WHERE r.asset_id = ?
         ORDER BY r.created_at ASC, r.id ASC LIMIT 100`,
        [assetId]
      );
      return res.json({ reviews: rows });
    } catch (error) { return sendFailure(res, error, 'Admin creative review history failed:'); }
  });

  app.post('/api/admin/creatives/:assetId/reviews', authenticateToken, requireAdmin, async (req: Request, res: Response) => {
    const assetId = positiveId(req.params.assetId);
    const decision = req.body?.decision as ReviewDecision;
    const comment = typeof req.body?.comment === 'string' ? req.body.comment.trim() : '';
    if (!assetId || !['approved', 'changes_requested', 'rejected'].includes(decision) || comment.length > 5000) {
      return res.status(400).json({ error: 'Decisión o comentario inválido.' });
    }
    let connection: mysql.PoolConnection | undefined;
    try {
      connection = await pool.getConnection();
      await connection.beginTransaction();
      const [rows] = await connection.query('SELECT id, status, uploaded_by FROM creative_assets WHERE id = ? FOR UPDATE', [assetId]);
      const asset = (rows as any[])[0];
      if (!asset) { await connection.rollback(); return res.status(404).json({ error: 'Archivo no encontrado.' }); }
      if (Number(asset.uploaded_by) === actorId(req)) {
        await connection.rollback();
        return res.status(403).json({ error: 'No podés revisar un archivo que vos mismo subiste.' });
      }
      if (!canAdminReviewCreative(asset.status)) {
        await connection.rollback();
        return res.status(409).json({ error: 'Este archivo no está pendiente de revisión administrativa.' });
      }
      await connection.query('INSERT INTO creative_reviews (asset_id, reviewer_user_id, decision, comment) VALUES (?, ?, ?, ?)',
        [assetId, actorId(req), decision, comment || null]);
      await connection.query('UPDATE creative_assets SET status = ? WHERE id = ?', [decision, assetId]);
      await connection.query('INSERT INTO audit_logs (user_id, action, details) VALUES (?, ?, ?)',
        [actorId(req), 'CREATIVE_ASSET_REVIEW', JSON.stringify({ asset_id: assetId, decision })]);
      await connection.commit();
      return res.status(201).json({ message: 'Revisión registrada.', status: decision });
    } catch (error) {
      if (connection) await connection.rollback();
      return sendFailure(res, error, 'Admin creative review failed:');
    } finally { connection?.release(); }
  });
}
