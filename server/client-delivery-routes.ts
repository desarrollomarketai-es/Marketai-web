import type { Express, Request, Response, RequestHandler } from 'express';
import type mysql from 'mysql2/promise';

type UserRequest = Request & { user?: { id: number; role: string } };
type ServiceType = 'meta_ads' | 'online_store' | 'custom_software' | 'other';
type ProjectStatus = 'intake' | 'in_progress' | 'waiting_client' | 'paused' | 'completed' | 'cancelled';
type CampaignStatus = 'draft' | 'scheduled' | 'active' | 'paused' | 'completed' | 'archived';

const serviceTypes: ServiceType[] = ['meta_ads', 'online_store', 'custom_software', 'other'];
const projectStatuses: ProjectStatus[] = ['intake', 'in_progress', 'waiting_client', 'paused', 'completed', 'cancelled'];
const campaignStatuses: CampaignStatus[] = ['draft', 'scheduled', 'active', 'paused', 'completed', 'archived'];

function positiveId(value: unknown): number | null {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}
function cleanText(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null;
  const text = value.trim();
  return text.length > 0 && text.length <= max ? text : null;
}
export function validDate(value: unknown): string | null | undefined {
  if (value === null || value === '') return null;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const parsed = new Date(value + 'T00:00:00Z');
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value ? value : undefined;
}
function actorId(req: Request): number {
  return Number((req as UserRequest).user?.id);
}
function sendFailure(res: Response, error: unknown, label: string) {
  console.error(label, error);
  return res.status(500).json({ error: 'No se pudo completar la operación.' });
}

export function registerClientDeliveryRoutes(
  app: Express,
  pool: mysql.Pool,
  authenticateToken: RequestHandler,
  requireAdmin: RequestHandler
) {
  // Every client query is scoped by the authenticated owner in SQL, never by a client-supplied owner ID.
  app.get('/api/client/projects', authenticateToken, async (req: Request, res: Response) => {
    try {
      const [rows] = await pool.query(
        `SELECT id, service_type, name, description, status, start_date, target_date, created_at, updated_at
         FROM client_projects WHERE client_user_id = ? ORDER BY updated_at DESC LIMIT 200`,
        [actorId(req)]
      );
      return res.json({ projects: rows });
    } catch (error) { return sendFailure(res, error, 'Client project list failed:'); }
  });

  app.get('/api/client/projects/:projectId', authenticateToken, async (req: Request, res: Response) => {
    const projectId = positiveId(req.params.projectId);
    if (!projectId) return res.status(400).json({ error: 'Proyecto inválido.' });
    try {
      const [rows] = await pool.query(
        `SELECT id, service_type, name, description, status, start_date, target_date, created_at, updated_at
         FROM client_projects WHERE id = ? AND client_user_id = ? LIMIT 1`,
        [projectId, actorId(req)]
      );
      const project = (rows as any[])[0];
      if (!project) return res.status(404).json({ error: 'Proyecto no encontrado.' });
      return res.json({ project });
    } catch (error) { return sendFailure(res, error, 'Client project detail failed:'); }
  });

  app.get('/api/client/projects/:projectId/campaigns', authenticateToken, async (req: Request, res: Response) => {
    const projectId = positiveId(req.params.projectId);
    if (!projectId) return res.status(400).json({ error: 'Proyecto inválido.' });
    try {
      const [rows] = await pool.query(
        `SELECT c.id, c.name, c.objective, c.status, c.starts_on, c.ends_on, c.created_at, c.updated_at
         FROM marketing_campaigns c
         INNER JOIN client_projects p ON p.id = c.project_id
         WHERE p.id = ? AND p.client_user_id = ? ORDER BY c.updated_at DESC LIMIT 200`,
        [projectId, actorId(req)]
      );
      return res.json({ campaigns: rows });
    } catch (error) { return sendFailure(res, error, 'Client campaign list failed:'); }
  });

  app.get('/api/client/projects/:projectId/metrics', authenticateToken, async (req: Request, res: Response) => {
    const projectId = positiveId(req.params.projectId);
    const from = validDate(req.query.from);
    const to = validDate(req.query.to);
    if (!projectId || from === undefined || to === undefined || (from && to && from > to)) {
      return res.status(400).json({ error: 'Proyecto o rango de fechas inválido.' });
    }
    try {
      const [rows] = await pool.query(
        `SELECT c.id AS campaign_id, c.name AS campaign_name, m.report_date, m.source, m.currency,
                m.spend, m.impressions, m.reach, m.clicks, m.leads, m.recorded_at
         FROM campaign_metric_snapshots m
         INNER JOIN marketing_campaigns c ON c.id = m.campaign_id
         INNER JOIN client_projects p ON p.id = c.project_id
         WHERE p.id = ? AND p.client_user_id = ?
           AND (? IS NULL OR m.report_date >= ?) AND (? IS NULL OR m.report_date <= ?)
         ORDER BY m.report_date DESC, c.name ASC LIMIT 2000`,
        [projectId, actorId(req), from ?? null, from ?? null, to ?? null, to ?? null]
      );
      return res.json({ metrics: rows });
    } catch (error) { return sendFailure(res, error, 'Client campaign metrics failed:'); }
  });

  app.get('/api/admin/projects', authenticateToken, requireAdmin, async (_req: Request, res: Response) => {
    try {
      const [rows] = await pool.query(
        `SELECT p.id, p.client_user_id, u.email AS client_email, u.full_name AS client_name,
                p.service_type, p.name, p.description, p.status, p.start_date, p.target_date,
                p.created_at, p.updated_at
         FROM client_projects p INNER JOIN users u ON u.id = p.client_user_id
         ORDER BY p.updated_at DESC LIMIT 500`
      );
      return res.json({ projects: rows });
    } catch (error) { return sendFailure(res, error, 'Admin project list failed:'); }
  });

  app.get('/api/admin/campaigns', authenticateToken, requireAdmin, async (req: Request, res: Response) => {
    const projectId = req.query.project_id === undefined ? null : positiveId(req.query.project_id);
    if (req.query.project_id !== undefined && projectId === null) {
      return res.status(400).json({ error: 'Proyecto inválido.' });
    }
    try {
      const [rows] = await pool.query(
        `SELECT c.id, c.project_id, p.name AS project_name, p.client_user_id,
                u.full_name AS client_name, u.email AS client_email,
                c.name, c.objective, c.status, c.starts_on, c.ends_on,
                c.created_at, c.updated_at,
                (SELECT COUNT(*) FROM campaign_metric_snapshots m WHERE m.campaign_id = c.id) AS metric_snapshots
         FROM marketing_campaigns c
         INNER JOIN client_projects p ON p.id = c.project_id
         INNER JOIN users u ON u.id = p.client_user_id
         WHERE (? IS NULL OR p.id = ?)
         ORDER BY c.updated_at DESC LIMIT 500`,
        [projectId, projectId]
      );
      return res.json({ campaigns: rows });
    } catch (error) { return sendFailure(res, error, 'Admin campaign list failed:'); }
  });

  app.post('/api/admin/projects', authenticateToken, requireAdmin, async (req: Request, res: Response) => {
    const body = req.body || {};
    const clientUserId = positiveId(body.client_user_id);
    const serviceType = body.service_type as ServiceType;
    const name = cleanText(body.name, 180);
    const description = typeof body.description === 'string' ? body.description.trim() : '';
    const startDate = body.start_date === undefined ? null : validDate(body.start_date);
    const targetDate = body.target_date === undefined ? null : validDate(body.target_date);
    const status = (body.status || 'intake') as ProjectStatus;
    if (!clientUserId || !serviceTypes.includes(serviceType) || !name || description.length > 10000 ||
        startDate === undefined || targetDate === undefined || !projectStatuses.includes(status) ||
        (startDate && targetDate && startDate > targetDate)) {
      return res.status(400).json({ error: 'Datos de proyecto inválidos.' });
    }
    let connection: mysql.PoolConnection | undefined;
    try {
      connection = await pool.getConnection();
      await connection.beginTransaction();
      const [users] = await connection.query('SELECT id FROM users WHERE id = ? AND role = \'client\' AND account_status = \'active\' FOR UPDATE', [clientUserId]);
      if ((users as any[]).length === 0) {
        await connection.rollback();
        return res.status(404).json({ error: 'No se encontró una cuenta de cliente activa.' });
      }
      const [insert] = await connection.query(
        `INSERT INTO client_projects (client_user_id, service_type, name, description, status, start_date, target_date, created_by, updated_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [clientUserId, serviceType, name, description || null, status, startDate ?? null, targetDate ?? null, actorId(req), actorId(req)]
      );
      const projectId = (insert as any).insertId;
      await connection.query('INSERT INTO audit_logs (user_id, action, details) VALUES (?, ?, ?)',
        [actorId(req), 'CLIENT_PROJECT_CREATE', JSON.stringify({ project_id: projectId, client_user_id: clientUserId, service_type: serviceType })]);
      await connection.commit();
      return res.status(201).json({ projectId });
    } catch (error) {
      if (connection) await connection.rollback();
      return sendFailure(res, error, 'Admin project creation failed:');
    } finally { connection?.release(); }
  });

  app.patch('/api/admin/projects/:projectId', authenticateToken, requireAdmin, async (req: Request, res: Response) => {
    const projectId = positiveId(req.params.projectId);
    const body = req.body || {};
    const name = body.name === undefined ? undefined : cleanText(body.name, 180);
    const description = body.description === undefined ? undefined :
      (typeof body.description === 'string' && body.description.trim().length <= 10000 ? body.description.trim() : null);
    const status = body.status === undefined ? undefined : body.status as ProjectStatus;
    const startDate = body.start_date === undefined ? undefined : validDate(body.start_date);
    const targetDate = body.target_date === undefined ? undefined : validDate(body.target_date);
    if (!projectId || (body.name !== undefined && !name) ||
        (body.description !== undefined && description === null) ||
        (status !== undefined && !projectStatuses.includes(status)) ||
        (body.start_date !== undefined && startDate === undefined) ||
        (body.target_date !== undefined && targetDate === undefined)) {
      return res.status(400).json({ error: 'Datos de actualización inválidos.' });
    }
    if (Object.keys(body).length === 0) return res.status(400).json({ error: 'No hay campos para actualizar.' });

    let connection: mysql.PoolConnection | undefined;
    try {
      connection = await pool.getConnection();
      await connection.beginTransaction();
      const [existingRows] = await connection.query(
        'SELECT id, start_date, target_date FROM client_projects WHERE id = ? FOR UPDATE', [projectId]
      );
      const existing = (existingRows as any[])[0];
      if (!existing) {
        await connection.rollback();
        return res.status(404).json({ error: 'Proyecto no encontrado.' });
      }
      const nextStart = startDate === undefined ? existing.start_date : startDate;
      const nextTarget = targetDate === undefined ? existing.target_date : targetDate;
      if (nextStart && nextTarget && String(nextStart).slice(0, 10) > String(nextTarget).slice(0, 10)) {
        await connection.rollback();
        return res.status(400).json({ error: 'La fecha objetivo no puede ser anterior al inicio.' });
      }
      await connection.query(
        `UPDATE client_projects SET
           name = CASE WHEN ? THEN ? ELSE name END,
           description = CASE WHEN ? THEN ? ELSE description END,
           status = CASE WHEN ? THEN ? ELSE status END,
           start_date = ?, target_date = ?, updated_by = ?
         WHERE id = ?`,
        [name !== undefined, name ?? null, body.description !== undefined, description === '' ? null : description ?? null,
         status !== undefined, status ?? null, nextStart, nextTarget, actorId(req), projectId]
      );
      await connection.query('INSERT INTO audit_logs (user_id, action, details) VALUES (?, ?, ?)',
        [actorId(req), 'CLIENT_PROJECT_UPDATE', JSON.stringify({ project_id: projectId, changed_fields: Object.keys(body) })]);
      await connection.commit();
      return res.json({ message: 'Proyecto actualizado.', projectId });
    } catch (error) {
      if (connection) await connection.rollback();
      return sendFailure(res, error, 'Admin project update failed:');
    } finally { connection?.release(); }
  });

  app.post('/api/admin/projects/:projectId/campaigns', authenticateToken, requireAdmin, async (req: Request, res: Response) => {
    const projectId = positiveId(req.params.projectId);
    const body = req.body || {};
    const name = cleanText(body.name, 180);
    const objective = typeof body.objective === 'string' ? body.objective.trim() : '';
    const status = (body.status || 'draft') as CampaignStatus;
    const startsOn = validDate(body.starts_on);
    const endsOn = validDate(body.ends_on);
    if (!projectId || !name || objective.length > 100 || !campaignStatuses.includes(status) ||
        startsOn === undefined || endsOn === undefined || (startsOn && endsOn && startsOn > endsOn)) {
      return res.status(400).json({ error: 'Datos de campaña inválidos.' });
    }
    let connection: mysql.PoolConnection | undefined;
    try {
      connection = await pool.getConnection();
      await connection.beginTransaction();
      const [projects] = await connection.query('SELECT id, service_type FROM client_projects WHERE id = ? FOR UPDATE', [projectId]);
      const project = (projects as any[])[0];
      if (!project) { await connection.rollback(); return res.status(404).json({ error: 'Proyecto no encontrado.' }); }
      if (project.service_type !== 'meta_ads') { await connection.rollback(); return res.status(409).json({ error: 'Sólo los proyectos de Agencia Meta Ads admiten campañas.' }); }
      const [insert] = await connection.query(
        'INSERT INTO marketing_campaigns (project_id, name, objective, status, starts_on, ends_on) VALUES (?, ?, ?, ?, ?, ?)',
        [projectId, name, objective || null, status, startsOn ?? null, endsOn ?? null]
      );
      const campaignId = (insert as any).insertId;
      await connection.query('INSERT INTO audit_logs (user_id, action, details) VALUES (?, ?, ?)',
        [actorId(req), 'MARKETING_CAMPAIGN_CREATE', JSON.stringify({ campaign_id: campaignId, project_id: projectId })]);
      await connection.commit();
      return res.status(201).json({ campaignId });
    } catch (error) {
      if (connection) await connection.rollback();
      return sendFailure(res, error, 'Admin campaign creation failed:');
    } finally { connection?.release(); }
  });

  app.patch('/api/admin/campaigns/:campaignId', authenticateToken, requireAdmin, async (req: Request, res: Response) => {
    const campaignId = positiveId(req.params.campaignId);
    const body = req.body || {};
    const status = body.status as CampaignStatus | undefined;
    const name = body.name === undefined ? undefined : cleanText(body.name, 180);
    if (!campaignId || (status !== undefined && !campaignStatuses.includes(status)) ||
        (body.name !== undefined && !name)) {
      return res.status(400).json({ error: 'Datos de campaña inválidos.' });
    }
    if (Object.keys(body).length === 0) return res.status(400).json({ error: 'No hay campos para actualizar.' });
    let connection: mysql.PoolConnection | undefined;
    try {
      connection = await pool.getConnection();
      await connection.beginTransaction();
      const [rows] = await connection.query(
        'SELECT id FROM marketing_campaigns WHERE id = ? FOR UPDATE', [campaignId]
      );
      if ((rows as any[]).length === 0) {
        await connection.rollback();
        return res.status(404).json({ error: 'Campaña no encontrada.' });
      }
      await connection.query(
        `UPDATE marketing_campaigns SET
           name = CASE WHEN ? THEN ? ELSE name END,
           status = CASE WHEN ? THEN ? ELSE status END
         WHERE id = ?`,
        [name !== undefined, name ?? null, status !== undefined, status ?? null, campaignId]
      );
      await connection.query('INSERT INTO audit_logs (user_id, action, details) VALUES (?, ?, ?)',
        [actorId(req), 'MARKETING_CAMPAIGN_UPDATE', JSON.stringify({ campaign_id: campaignId, changed_fields: Object.keys(body) })]);
      await connection.commit();
      return res.json({ message: 'Campaña actualizada.', campaignId });
    } catch (error) {
      if (connection) await connection.rollback();
      return sendFailure(res, error, 'Admin campaign update failed:');
    } finally { connection?.release(); }
  });

  app.post('/api/admin/campaigns/:campaignId/metrics', authenticateToken, requireAdmin, async (req: Request, res: Response) => {
    const campaignId = positiveId(req.params.campaignId);
    const body = req.body || {};
    const reportDate = validDate(body.report_date);
    const source = body.source;
    const currency = body.currency == null ? null : String(body.currency).toUpperCase();
    const spend = body.spend == null ? null : Number(body.spend);
    const counters = ['impressions', 'reach', 'clicks', 'leads'] as const;
    const values = counters.map((key) => body[key] == null ? null : Number(body[key]));
    if (!campaignId || !reportDate || reportDate === undefined || !['meta_api', 'manual_import'].includes(source) ||
        (currency !== null && !/^[A-Z]{3}$/.test(currency)) ||
        (spend !== null && (!Number.isFinite(spend) || spend < 0 || spend > 999999999999)) ||
        values.some((value) => value !== null && (!Number.isSafeInteger(value) || value < 0))) {
      return res.status(400).json({ error: 'Snapshot de métricas inválido.' });
    }
    if (source === 'meta_api') {
      return res.status(409).json({ error: 'La captura automática de Meta no está habilitada. Usá manual_import hasta implementar OAuth y sincronización verificada.' });
    }
    let connection: mysql.PoolConnection | undefined;
    try {
      connection = await pool.getConnection();
      await connection.beginTransaction();
      const [campaigns] = await connection.query('SELECT id FROM marketing_campaigns WHERE id = ? FOR UPDATE', [campaignId]);
      if ((campaigns as any[]).length === 0) { await connection.rollback(); return res.status(404).json({ error: 'Campaña no encontrada.' }); }
      await connection.query(
        `INSERT INTO campaign_metric_snapshots
         (campaign_id, report_date, source, currency, spend, impressions, reach, clicks, leads)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [campaignId, reportDate, source, currency, spend, ...values]
      );
      await connection.query('INSERT INTO audit_logs (user_id, action, details) VALUES (?, ?, ?)',
        [actorId(req), 'CAMPAIGN_METRICS_IMPORT', JSON.stringify({ campaign_id: campaignId, report_date: reportDate, source, currency })]);
      await connection.commit();
      return res.status(201).json({ message: 'Métricas importadas.', campaignId });
    } catch (error: any) {
      if (connection) await connection.rollback();
      if (error?.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Ya existe un snapshot para esa campaña, fecha y fuente.' });
      return sendFailure(res, error, 'Campaign metric import failed:');
    } finally { connection?.release(); }
  });
}
