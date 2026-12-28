/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mysql from 'mysql2/promise';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { registerClientDeliveryRoutes } from './server/client-delivery-routes';
import { registerCreativeAssetRoutes } from './server/creative-asset-routes';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isProduction = process.env.NODE_ENV === 'production';
const JWT_SECRET = process.env.JWT_SECRET;

if (isProduction) {
  const requiredEnv = ['JWT_SECRET', 'DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME', 'ALLOWED_ORIGINS'];
  const missingEnv = requiredEnv.filter((key) => !process.env[key]);
  if (missingEnv.length > 0) {
    throw new Error(`CRITICAL CONFIGURATION ERROR: Missing production environment variables: ${missingEnv.join(', ')}`);
  }
  if (!JWT_SECRET || JWT_SECRET.length < 64) {
    throw new Error('CRITICAL SECURITY ERROR: JWT_SECRET must contain at least 64 characters in production.');
  }
}

const activeJwtSecret = JWT_SECRET || 'marketai_local_development_only_secret';

const app = express();
const trustProxyHops = Number(process.env.TRUST_PROXY_HOPS ?? 0);
if (!Number.isSafeInteger(trustProxyHops) || trustProxyHops < 0 || trustProxyHops > 5) {
  throw new Error('TRUST_PROXY_HOPS must be an integer between 0 and 5.');
}
if (trustProxyHops > 0) {
  // Trust only the explicitly configured number of reverse-proxy hops.
  // Never enable blanket trust (true) because clients could spoof forwarded IPs.
  app.set('trust proxy', trustProxyHops);
}
app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});
const PORT = process.env.PORT || 3000;

// Restrict CORS to allowed origins in production
const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:3000,http://127.0.0.1:3000')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

if (isProduction && allowedOrigins.includes('*')) {
  throw new Error('CRITICAL SECURITY ERROR: Wildcard CORS origins are forbidden in production.');
}

app.use(cors({
  origin: (origin, callback) => {
    callback(null, !origin || allowedOrigins.includes(origin));
  },
  credentials: true
}));
app.use(express.json({ limit: '1mb' }));

// Database Pool Configuration (MariaDB 10.11 LTS)
let dbPool: mysql.Pool | null = null;

function getDbPool(): mysql.Pool {
  if (!dbPool) {
    dbPool = mysql.createPool({
      host: process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'marketai_db',
      waitForConnections: true,
      connectionLimit: 20,
      queueLimit: 0,
      connectTimeout: 5000
    });
  }
  return dbPool;
}

// Helper for secure JWT generation
function generateToken(user: { id: number; email: string; role: string; full_name: string }): string {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, full_name: user.full_name },
    activeJwtSecret,
    { expiresIn: '7d' }
  );
}

// Auth Middleware
interface AuthRequest extends Request {
  user?: { id: number; email: string; role: string; full_name: string };
}

function authenticateToken(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Token de acceso requerido' });
  }

  jwt.verify(token, activeJwtSecret, async (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: 'Token inválido o expirado' });
    }

    const userId = Number((decoded as any)?.id);
    if (!Number.isSafeInteger(userId) || userId <= 0) {
      return res.status(403).json({ error: 'Token inválido o expirado' });
    }

    try {
      // Resolve the current account and role on every authenticated request.
      // A role change or deleted account therefore takes effect immediately,
      // rather than remaining trusted until the JWT expires.
      const [rows] = await getDbPool().query(
        'SELECT id, email, role, full_name, account_status FROM users WHERE id = ? LIMIT 1',
        [userId]
      );
      const currentUser = (rows as any[])[0];
      if (!currentUser) {
        return res.status(401).json({ error: 'La cuenta ya no está disponible. Iniciá sesión nuevamente.' });
      }
      if (currentUser.account_status === 'suspended') {
        return res.status(403).json({ error: 'La cuenta está suspendida. Contactá al equipo de MarketAI.' });
      }
      req.user = currentUser as AuthRequest['user'];
      // Authenticated responses may contain account, billing or license data.
      res.setHeader('Cache-Control', 'no-store, private');
      res.setHeader('Pragma', 'no-cache');
      return next();
    } catch (error) {
      console.error('Authentication account lookup failed:', error);
      return res.status(503).json({ error: 'No se pudo verificar la cuenta temporalmente.' });
    }
  });
}

function requireAdmin(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Acceso denegado. Se requieren privilegios de administrador.' });
  }
  next();
}

function createRateLimiter(windowMs: number, maxRequests: number) {
  const attempts = new Map<string, { count: number; resetAt: number }>();
  return (req: Request, res: Response, next: NextFunction) => {
    const key = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    let entry = attempts.get(key);
    if (!entry || now >= entry.resetAt) {
      entry = { count: 0, resetAt: now + windowMs };
      attempts.set(key, entry);
    }
    entry.count += 1;
    if (attempts.size > 5000) {
      for (const [ip, value] of attempts) {
        if (now >= value.resetAt) attempts.delete(ip);
      }
    }
    if (entry.count > maxRequests) {
      res.setHeader('Retry-After', Math.ceil((entry.resetAt - now) / 1000));
      return res.status(429).json({ error: 'Demasiados intentos. Esperá unos minutos y volvé a intentar.' });
    }
    next();
  };
}

const authRateLimit = createRateLimiter(15 * 60 * 1000, 10);
const licenseRateLimit = createRateLimiter(60 * 1000, 30);
const supportRateLimit = createRateLimiter(60 * 60 * 1000, 10);
const contactRateLimit = createRateLimiter(60 * 60 * 1000, 5);

// ==================== API REST ROUTES ====================

// Readiness probe used by deployment monitoring.
app.get('/api/health', async (_req: Request, res: Response) => {
  try {
    await getDbPool().query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch {
    res.status(503).json({ status: 'degraded', database: 'unavailable' });
  }
});


// 1. Auth & Registration (ACID Transactions)
app.post('/api/auth/register', authRateLimit, async (req: Request, res: Response) => {
  const pool = getDbPool();
  let connection: any;
  try {
    connection = await pool.getConnection();
  } catch (error) {
    console.error('Database unavailable during registration:', error);
    return res.status(503).json({ error: 'El servicio de registro no está disponible temporalmente' });
  }

  try {
    const { email, password, full_name } = req.body || {};
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const normalizedName = typeof full_name === 'string' ? full_name.trim() : '';
    if (!normalizedEmail || !normalizedName || typeof password !== 'string') {
      connection.release();
      return res.status(400).json({ error: 'Todos los campos son obligatorios' });
    }
    if (normalizedEmail.length > 255 || normalizedName.length > 150) {
      connection.release();
      return res.status(400).json({ error: 'El correo o nombre supera la longitud permitida' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      connection.release();
      return res.status(400).json({ error: 'El correo electrónico no tiene un formato válido' });
    }
    if (password.length < 8 || password.length > 128) {
      connection.release();
      return res.status(400).json({ error: 'La contraseña debe tener entre 8 y 128 caracteres' });
    }

    await connection.beginTransaction();

    const [existing] = await connection.query('SELECT id FROM users WHERE email = ? FOR UPDATE', [normalizedEmail]);
    if ((existing as any[]).length > 0) {
      await connection.rollback();
      connection.release();
      return res.status(400).json({ error: 'El correo electrónico ya está registrado' });
    }

    const password_hash = await bcrypt.hash(password, 12);
    const [userRes] = await connection.query(
      'INSERT INTO users (email, password_hash, full_name, role, email_verified) VALUES (?, ?, ?, "client", FALSE)',
      [normalizedEmail, password_hash, normalizedName]
    );

    const userId = (userRes as any).insertId;

    // Registration creates an account only. Trials, subscriptions and licenses
    // must be granted by an explicit, separately authorized commercial flow.

    await connection.query('INSERT INTO audit_logs (user_id, action, details) VALUES (?, "USER_REGISTER", ?)', [userId, JSON.stringify({ email_domain: normalizedEmail.split('@')[1] || '' })]);

    await connection.commit();
    connection.release();

    const user = { id: userId, email: normalizedEmail, role: 'client', full_name: normalizedName };
    const token = generateToken(user);

    res.status(201).json({ token, user });
  } catch (error: any) {
    await connection.rollback();
    connection.release();
    console.error('Register transaction error:', error);
    res.status(500).json({ error: 'Error en el servidor al registrar usuario' });
  }
});

app.post('/api/auth/login', authRateLimit, async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body || {};
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (!normalizedEmail || typeof password !== 'string' || password.length === 0 || normalizedEmail.length > 255) {
      return res.status(400).json({ error: 'Correo y contraseña válidos son requeridos' });
    }

    const pool = getDbPool();
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [normalizedEmail]);
    const users = rows as any[];

    if (users.length === 0) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const user = users[0];
    const validPassword = await bcrypt.compare(password, user.password_hash || '');
    if (!validPassword) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }
    if (user.account_status === 'suspended') {
      return res.status(403).json({ error: 'La cuenta está suspendida. Contactá al equipo de MarketAI.' });
    }

    const tokenData = { id: user.id, email: user.email, role: user.role, full_name: user.full_name };
    const token = generateToken(tokenData);

    await pool.query('INSERT INTO audit_logs (user_id, action, details) VALUES (?, "USER_LOGIN", ?)', [user.id, JSON.stringify({ email_domain: normalizedEmail.split('@')[1] || '' })]);

    res.json({ token, user: tokenData });
  } catch (error: any) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Error en el servidor al iniciar sesión' });
  }
});

app.get('/api/auth/me', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const pool = getDbPool();
    const [rows] = await pool.query('SELECT id, email, full_name, role, theme_preference, language_preference, created_at FROM users WHERE id = ?', [req.user?.id]);
    const users = rows as any[];
    if (users.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    res.json({ user: users[0] });
  } catch (error: any) {
    res.status(500).json({ error: 'Error al obtener perfil' });
  }
});

// 2. Products & Plans
app.get('/api/products', async (req: Request, res: Response) => {
  try {
    const pool = getDbPool();
    const [products] = await pool.query('SELECT * FROM products WHERE is_active = TRUE');
    const [plans] = await pool.query('SELECT * FROM plans WHERE is_active = TRUE');
    res.json({ products, plans });
  } catch (error: any) {
    res.status(500).json({ error: 'Error al obtener productos' });
  }
});

// 3. Client Portal Data
app.get('/api/client/dashboard', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const pool = getDbPool();
    const userId = req.user?.id;

    const [subs] = await pool.query('SELECT s.*, p.name as plan_name, pr.name as product_name, pr.slug as product_slug FROM subscriptions s JOIN plans p ON s.plan_id = p.id JOIN products pr ON p.product_id = pr.id WHERE s.user_id = ?', [userId]);
    const [licenses] = await pool.query('SELECT l.*, pr.name as product_name, pr.slug as product_slug FROM licenses l JOIN products pr ON l.product_id = pr.id WHERE l.user_id = ?', [userId]);
    const [orders] = await pool.query('SELECT o.*, p.name as plan_name, pr.name as product_name, pr.slug as product_slug FROM orders o JOIN plans p ON o.plan_id = p.id JOIN products pr ON p.product_id = pr.id WHERE o.user_id = ? ORDER BY o.created_at DESC LIMIT 10', [userId]);
    const [tickets] = await pool.query('SELECT * FROM support_tickets WHERE user_id = ? ORDER BY created_at DESC', [userId]);
    const [releases] = await pool.query(
      `SELECT DISTINCT pr.*, p.name AS product_name, p.slug AS product_slug
       FROM product_releases pr
       JOIN products p ON p.id = pr.product_id
       JOIN licenses l ON l.product_id = pr.product_id
       WHERE l.user_id = ? AND l.status = 'active' AND l.expires_at > NOW()
         AND (l.subscription_id IS NULL OR EXISTS (
           SELECT 1 FROM subscriptions s
           WHERE s.id = l.subscription_id
             AND s.status IN ('active', 'trialing')
             AND s.current_period_end > NOW()
         ))
         AND pr.is_latest = TRUE`,
      [userId]
    );

    res.json({
      subscriptions: subs,
      licenses,
      orders,
      tickets,
      releases
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Error al obtener datos del portal del cliente' });
  }
});

// Protected downloads: files live outside the public web root and require an active license.
app.get('/api/downloads/:releaseId', authenticateToken, async (req: AuthRequest, res: Response) => {
  const releaseId = Number(req.params.releaseId);
  if (!Number.isSafeInteger(releaseId) || releaseId <= 0) {
    return res.status(400).json({ error: 'Versión de descarga inválida' });
  }

  try {
    const pool = getDbPool();
    const [rows] = await pool.query(
      `SELECT r.id, r.version_number, r.file_path, r.product_id
       FROM product_releases r
       INNER JOIN licenses l ON l.product_id = r.product_id
       WHERE r.id = ? AND l.user_id = ? AND l.status = 'active' AND l.expires_at > NOW()
         AND (l.subscription_id IS NULL OR EXISTS (
           SELECT 1 FROM subscriptions s
           WHERE s.id = l.subscription_id
             AND s.status IN ('active', 'trialing')
             AND s.current_period_end > NOW()
         ))
       LIMIT 1`,
      [releaseId, req.user?.id]
    );
    const releases = rows as any[];
    if (releases.length === 0) {
      return res.status(404).json({ error: 'Descarga no disponible: no tenés una licencia activa para este producto.' });
    }

    const configuredRoot = path.resolve(process.env.DOWNLOADS_DIR || path.join(__dirname, 'private', 'downloads'));
    const storedPath = String(releases[0].file_path || '');
    const candidatePath = path.resolve(configuredRoot, storedPath);
    if (!storedPath || candidatePath === configuredRoot || !candidatePath.startsWith(configuredRoot + path.sep)) {
      console.error('Rejected unsafe release path:', { releaseId });
      return res.status(404).json({ error: 'Archivo de descarga no disponible.' });
    }

    let absolutePath: string;
    let downloadsRoot: string;
    let fileStat: fs.Stats;
    try {
      [downloadsRoot, absolutePath] = await Promise.all([
        fs.promises.realpath(configuredRoot),
        fs.promises.realpath(candidatePath)
      ]);
      fileStat = await fs.promises.stat(absolutePath);
    } catch {
      return res.status(404).json({ error: 'El archivo todavía no está publicado.' });
    }
    if (!absolutePath.startsWith(downloadsRoot + path.sep)) {
      console.error('Rejected download symlink outside storage:', { releaseId });
      return res.status(404).json({ error: 'Archivo de descarga no disponible.' });
    }
    if (!fileStat.isFile()) {
      return res.status(404).json({ error: 'Archivo de descarga no disponible.' });
    }

    const safeVersion = String(releases[0].version_number).replace(/[^a-zA-Z0-9._-]/g, '_');
    const safeFileName = path.basename(absolutePath).replace(/[^a-zA-Z0-9._-]/g, '_');
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Length', fileStat.size);
    res.setHeader('Content-Disposition', `attachment; filename="marketai-${safeVersion}-${safeFileName}"`);
    res.setHeader('Cache-Control', 'private, no-store');
    const stream = fs.createReadStream(absolutePath);
    stream.on('error', (error) => {
      console.error('Download stream failed:', error);
      if (!res.headersSent) res.status(500).json({ error: 'No se pudo entregar el archivo.' });
      else res.destroy(error);
    });
    stream.pipe(res);
  } catch (error) {
    console.error('Protected download failed:', error);
    res.status(500).json({ error: 'No se pudo procesar la descarga.' });
  }
});

// 4. Mercado Pago — deliberately disabled until production deployment.
// Never create synthetic preferences or approve payments without provider verification.
app.post('/api/payments/create-preference', authenticateToken, (_req: AuthRequest, res: Response) => {
  return res.status(503).json({
    error: 'La contratación online se habilitará después del despliegue y la configuración oficial de Mercado Pago.'
  });
});

app.post('/api/payments/webhook', (_req: Request, res: Response) => {
  return res.status(503).json({
    error: 'Webhook no habilitado. La integración se activará con firma y verificación oficial del proveedor.'
  });
});

// 5. Secure Licensing API (Cryptographic validation & Concurrency control)
app.post('/api/licenses/validate', licenseRateLimit, async (req: Request, res: Response) => {
  const pool = getDbPool();
  let connection: any;
  try {
    connection = await pool.getConnection();
  } catch (error) {
    console.error('Database unavailable during license validation:', error);
    return res.status(503).json({ error: 'El servicio de licencias no está disponible temporalmente' });
  }

  try {
    const authHeader = req.headers['authorization'] || '';
    const bearerLicense = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
    const body = req.body || {};
    const licenseKey = String(bearerLicense || body.license_key || '').trim();
    const deviceFingerprint = String(req.headers['x-device-fingerprint'] || body.device_fingerprint || '').trim();

    if (!licenseKey || !deviceFingerprint || deviceFingerprint.length > 255) {
      connection.release();
      return res.status(400).json({ error: 'Se requieren una clave de licencia y una huella de dispositivo válida' });
    }

    await connection.beginTransaction();

    const [rows] = await connection.query(
      `SELECT l.*, u.full_name, p.name AS product_name,
              CASE WHEN l.expires_at > NOW() THEN 1 ELSE 0 END AS license_is_valid,
              CASE
                WHEN l.subscription_id IS NULL THEN 1
                WHEN s.status IN ('active', 'trialing') AND s.current_period_end > NOW() THEN 1
                ELSE 0
              END AS subscription_is_valid
       FROM licenses l
       JOIN users u ON l.user_id = u.id
       JOIN products p ON l.product_id = p.id
       LEFT JOIN subscriptions s ON s.id = l.subscription_id
       WHERE l.license_key = ? FOR UPDATE`,
      [licenseKey]
    );
    const licenses = rows as any[];

    if (licenses.length === 0) {
      await connection.rollback();
      connection.release();
      return res.status(404).json({ error: 'Licencia no encontrada o inválida' });
    }

    const license = licenses[0];
    if (license.status !== 'active') {
      await connection.rollback();
      connection.release();
      return res.status(403).json({ error: `Licencia inactiva o revocada (Estado: ${license.status})` });
    }

    if (Number(license.subscription_is_valid) !== 1) {
      await connection.rollback();
      connection.release();
      return res.status(403).json({ error: 'La suscripción asociada no está vigente. Renovala para volver a utilizar esta licencia.' });
    }

    if (Number(license.license_is_valid) !== 1) {
      await connection.query('UPDATE licenses SET status = "expired" WHERE id = ?', [license.id]);
      await connection.commit();
      connection.release();
      return res.status(403).json({ error: 'La licencia ha expirado' });
    }

    // Device limit check & atomic registration
    if (deviceFingerprint) {
      const [existingDev] = await connection.query(
        'SELECT id FROM license_devices WHERE license_id = ? AND device_fingerprint = ?',
        [license.id, deviceFingerprint]
      );

      if ((existingDev as any[]).length === 0) {
        const [devCount] = await connection.query('SELECT COUNT(*) as count FROM license_devices WHERE license_id = ?', [license.id]);
        const currentCount = (devCount as any)[0].count;

        if (currentCount >= license.max_devices) {
          await connection.rollback();
          connection.release();
          return res.status(403).json({ error: 'Límite máximo de dispositivos alcanzado para esta licencia' });
        }

        await connection.query(
          'INSERT INTO license_devices (license_id, device_fingerprint, device_name) VALUES (?, ?, ?)',
          [license.id, deviceFingerprint, 'Dispositivo Autorizado']
        );
        await connection.query('UPDATE licenses SET current_devices = current_devices + 1 WHERE id = ?', [license.id]);
      }
    }

    const [deviceCountRows] = await connection.query(
      'SELECT COUNT(*) as count FROM license_devices WHERE license_id = ?',
      [license.id]
    );
    const currentDevices = Number((deviceCountRows as any[])[0].count) || 0;

    await connection.commit();
    connection.release();

    res.json({
      status: 'success',
      data: {
        license_status: license.status,
        product: license.product_name,
        client_name: license.full_name,
        expires_at: license.expires_at,
        max_devices: license.max_devices,
        current_devices: currentDevices
      }
    });
  } catch (error: any) {
    await connection.rollback();
    connection.release();
    console.error('License validation error:', error);
    res.status(500).json({ error: 'Error al validar licencia' });
  }
});

// Public commercial contact form. Prospects do not need to create an account.
app.post('/api/contact/inquiries', contactRateLimit, async (req: Request, res: Response) => {
  const body = req.body || {};
  const fullName = typeof body.full_name === 'string' ? body.full_name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const company = typeof body.company === 'string' ? body.company.trim() : '';
  const service = typeof body.service_interest === 'string' ? body.service_interest.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  // Honeypot field for basic automated-spam filtering.
  if (typeof body.website === 'string' && body.website.trim()) {
    return res.status(201).json({ message: 'Consulta recibida.' });
  }
  if (!fullName || !email || !service || !message || body.consent !== true) {
    return res.status(400).json({ error: 'Completá nombre, correo, servicio y mensaje.' });
  }
  if (fullName.length > 150 || email.length > 255 || company.length > 150 || service.length > 100 || message.length > 10000) {
    return res.status(400).json({ error: 'Uno de los campos supera la longitud permitida.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'El correo electrónico no tiene un formato válido.' });
  }
  try {
    const pool = getDbPool();
    await pool.query(
      'INSERT INTO contact_inquiries (full_name, email, company, service_interest, message) VALUES (?, ?, ?, ?, ?)',
      [fullName, email, company || null, service, message]
    );
    res.status(201).json({ message: 'Consulta comercial recibida.' });
  } catch (error) {
    console.error('Commercial inquiry could not be saved.');
    res.status(500).json({ error: 'No se pudo registrar la consulta. Intentá nuevamente más tarde.' });
  }
});

// 6. Support Tickets
app.post('/api/support/tickets', authenticateToken, supportRateLimit, async (req: AuthRequest, res: Response) => {
  try {
    const { subject, message, priority } = req.body || {};
    const normalizedSubject = typeof subject === 'string' ? subject.trim() : '';
    const normalizedMessage = typeof message === 'string' ? message.trim() : '';
    const normalizedPriority = priority || 'medium';
    if (!normalizedSubject || !normalizedMessage) {
      return res.status(400).json({ error: 'Asunto y mensaje obligatorios' });
    }
    if (normalizedSubject.length > 200 || normalizedMessage.length > 10000) {
      return res.status(400).json({ error: 'El asunto o mensaje supera la longitud permitida' });
    }
    if (!['low', 'medium', 'high', 'urgent'].includes(normalizedPriority)) {
      return res.status(400).json({ error: 'Prioridad inválida' });
    }

    const pool = getDbPool();
    await pool.query(
      'INSERT INTO support_tickets (user_id, subject, message, priority, status) VALUES (?, ?, ?, ?, "open")',
      [req.user?.id, normalizedSubject, normalizedMessage, normalizedPriority]
    );

    res.status(201).json({ message: 'Ticket creado exitosamente' });
  } catch (error: any) {
    res.status(500).json({ error: 'Error al crear ticket' });
  }
});

// 7. Admin Dashboard & Real Metrics (Protected by requireAdmin)
app.get('/api/admin/stats', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const pool = getDbPool();
    const [usersCount] = await pool.query('SELECT COUNT(*) as count FROM users');
    const [activeSubs] = await pool.query('SELECT COUNT(*) as count FROM subscriptions WHERE status IN ("active", "trialing") AND current_period_end > NOW()');
    const [totalRevenue] = await pool.query('SELECT SUM(amount) as total FROM orders WHERE status = "approved" AND currency = "ARS"');
    const [activeLicenses] = await pool.query(
      `SELECT COUNT(*) AS count FROM licenses l
       WHERE l.status = 'active' AND l.expires_at > NOW()
         AND (l.subscription_id IS NULL OR EXISTS (
           SELECT 1 FROM subscriptions s
           WHERE s.id = l.subscription_id
             AND s.status IN ('active', 'trialing')
             AND s.current_period_end > NOW()
         ))`
    );
    const [newInquiries] = await pool.query('SELECT COUNT(*) as count FROM contact_inquiries WHERE status = "new"');
    const [recentOrders] = await pool.query('SELECT o.*, u.email FROM orders o JOIN users u ON o.user_id = u.id ORDER BY o.created_at DESC LIMIT 5');

    res.json({
      stats: {
        totalUsers: (usersCount as any)[0].count || 0,
        activeSubscriptions: (activeSubs as any)[0].count || 0,
        totalRevenue: (totalRevenue as any)[0].total || 0,
        activeLicenses: (activeLicenses as any)[0].count || 0,
        newInquiries: (newInquiries as any)[0].count || 0
      },
      recentOrders
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Error al obtener estadísticas administrativas' });
  }
});

// Read-only operational data for the internal control panel.
app.get('/api/admin/operations', authenticateToken, requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    const pool = getDbPool();
    const [users, products, plans, subscriptions, orders, licenses, tickets, inquiries] = await Promise.all([
      pool.query('SELECT id, email, full_name, role, account_status, email_verified, created_at FROM users ORDER BY created_at DESC LIMIT 200'),
      pool.query('SELECT * FROM products ORDER BY created_at DESC LIMIT 200'),
      pool.query('SELECT pl.*, p.name AS product_name FROM plans pl JOIN products p ON p.id = pl.product_id ORDER BY pl.created_at DESC LIMIT 200'),
      pool.query('SELECT s.*, u.email, u.full_name, pl.name AS plan_name FROM subscriptions s JOIN users u ON u.id = s.user_id JOIN plans pl ON pl.id = s.plan_id ORDER BY s.created_at DESC LIMIT 200'),
      pool.query('SELECT o.*, u.email, pl.name AS plan_name FROM orders o JOIN users u ON u.id = o.user_id JOIN plans pl ON pl.id = o.plan_id ORDER BY o.created_at DESC LIMIT 200'),
      pool.query(`SELECT l.*, u.email, p.name AS product_name,
        CASE WHEN l.expires_at > NOW() THEN 1 ELSE 0 END AS license_is_current,
        CASE
          WHEN l.subscription_id IS NULL THEN 1
          WHEN EXISTS (
            SELECT 1 FROM subscriptions s
            WHERE s.id = l.subscription_id
              AND s.status IN ('active', 'trialing')
              AND s.current_period_end > NOW()
          ) THEN 1 ELSE 0
        END AS subscription_is_current
       FROM licenses l
       JOIN users u ON u.id = l.user_id
       JOIN products p ON p.id = l.product_id
       ORDER BY l.created_at DESC LIMIT 200`),
      pool.query('SELECT t.*, u.email, u.full_name FROM support_tickets t JOIN users u ON u.id = t.user_id ORDER BY t.created_at DESC LIMIT 200'),
      pool.query('SELECT * FROM contact_inquiries ORDER BY created_at DESC LIMIT 200')
    ]);

    res.json({
      users: users[0],
      products: products[0],
      plans: plans[0],
      subscriptions: subscriptions[0],
      orders: orders[0],
      licenses: licenses[0],
      tickets: tickets[0],
      inquiries: inquiries[0]
    });
  } catch (error) {
    console.error('Admin operations query failed:', error);
    res.status(500).json({ error: 'No se pudieron cargar los datos operativos' });
  }
});

// Product and plan catalog management. Records are deactivated instead of deleted to preserve history.
app.post('/api/admin/products', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  const body = req.body || {};
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const slug = typeof body.slug === 'string' ? body.slug.trim().toLowerCase() : '';
  const tagline = typeof body.tagline === 'string' ? body.tagline.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  if (!name || name.length > 150 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 150 ||
      tagline.length > 255 || description.length > 10000) {
    return res.status(400).json({ error: 'Datos de producto inválidos. Revisá nombre, identificador y descripción.' });
  }
  try {
    const pool = getDbPool();
    const [result] = await pool.query(
      'INSERT INTO products (name, slug, tagline, description, is_active) VALUES (?, ?, ?, ?, ?)',
      [name, slug, tagline || null, description || null, body.is_active === false ? false : true]
    );
    const productId = (result as any).insertId;
    await pool.query('INSERT INTO audit_logs (user_id, action, details) VALUES (?, "ADMIN_PRODUCT_CREATE", ?)', [
      req.user?.id, JSON.stringify({ product_id: productId, slug })
    ]);
    res.status(201).json({ message: 'Producto creado', productId });
  } catch (error: any) {
    if (error?.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Ya existe un producto con ese identificador.' });
    console.error('Product creation failed:', error);
    res.status(500).json({ error: 'No se pudo crear el producto.' });
  }
});

app.patch('/api/admin/products/:productId', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  const productId = Number(req.params.productId);
  const body = req.body || {};
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const slug = typeof body.slug === 'string' ? body.slug.trim().toLowerCase() : '';
  const tagline = typeof body.tagline === 'string' ? body.tagline.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  if (!Number.isSafeInteger(productId) || productId <= 0 || !name || name.length > 150 ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 150 ||
      tagline.length > 255 || description.length > 10000 || typeof body.is_active !== 'boolean') {
    return res.status(400).json({ error: 'Datos de producto inválidos.' });
  }
  try {
    const pool = getDbPool();
    const [existing] = await pool.query('SELECT id, slug FROM products WHERE id = ? LIMIT 1', [productId]);
    const existingProduct = (existing as any[])[0];
    if (!existingProduct) return res.status(404).json({ error: 'Producto no encontrado.' });
    // Product slugs are entitlement identifiers; changing one would disconnect existing
    // subscriptions, licenses and orders from their original catalog product.
    if (String(existingProduct.slug) !== slug) {
      return res.status(409).json({ error: 'El identificador del producto es inmutable para preservar suscripciones, licencias y órdenes existentes.' });
    }
    await pool.query(
      'UPDATE products SET name = ?, tagline = ?, description = ?, is_active = ? WHERE id = ?',
      [name, tagline || null, description || null, body.is_active, productId]
    );
    await pool.query('INSERT INTO audit_logs (user_id, action, details) VALUES (?, "ADMIN_PRODUCT_UPDATE", ?)', [
      req.user?.id, JSON.stringify({ product_id: productId, is_active: body.is_active })
    ]);
    res.json({ message: 'Producto actualizado', productId });
  } catch (error: any) {
    if (error?.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Ya existe un producto con ese identificador.' });
    console.error('Product update failed:', error);
    res.status(500).json({ error: 'No se pudo actualizar el producto.' });
  }
});

app.post('/api/admin/plans', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  const body = req.body || {};
  const productId = Number(body.product_id);
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const price = Number(body.price);
  const currency = typeof body.currency === 'string' ? body.currency.trim().toUpperCase() : 'ARS';
  const interval = body.billing_interval || 'monthly';
  const trialDays = Number(body.trial_days ?? 0);
  if (!Number.isSafeInteger(productId) || productId <= 0 || !name || name.length > 150 ||
      description.length > 10000 || !Number.isFinite(price) || price < 0 || price > 99999999.99 ||
      !/^[A-Z]{3}$/.test(currency) || !['monthly', 'yearly'].includes(interval) ||
      !Number.isInteger(trialDays) || trialDays < 0 || trialDays > 365) {
    return res.status(400).json({ error: 'Datos de plan inválidos.' });
  }
  try {
    const pool = getDbPool();
    const [products] = await pool.query('SELECT id FROM products WHERE id = ? LIMIT 1', [productId]);
    if ((products as any[]).length === 0) return res.status(400).json({ error: 'El producto seleccionado no existe.' });
    const [result] = await pool.query(
      'INSERT INTO plans (product_id, name, description, price, currency, billing_interval, trial_days, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [productId, name, description || null, price, currency, interval, trialDays, body.is_active === false ? false : true]
    );
    const planId = (result as any).insertId;
    await pool.query('INSERT INTO audit_logs (user_id, action, details) VALUES (?, "ADMIN_PLAN_CREATE", ?)', [
      req.user?.id, JSON.stringify({ plan_id: planId, product_id: productId })
    ]);
    res.status(201).json({ message: 'Plan creado', planId });
  } catch (error) {
    console.error('Plan creation failed:', error);
    res.status(500).json({ error: 'No se pudo crear el plan.' });
  }
});

app.patch('/api/admin/plans/:planId', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  const planId = Number(req.params.planId);
  const body = req.body || {};
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const price = Number(body.price);
  const currency = typeof body.currency === 'string' ? body.currency.trim().toUpperCase() : '';
  const interval = body.billing_interval;
  const trialDays = Number(body.trial_days);
  if (!Number.isSafeInteger(planId) || planId <= 0 || !name || name.length > 150 ||
      description.length > 10000 || !Number.isFinite(price) || price < 0 || price > 99999999.99 ||
      !/^[A-Z]{3}$/.test(currency) || !['monthly', 'yearly'].includes(interval) ||
      !Number.isInteger(trialDays) || trialDays < 0 || trialDays > 365 || typeof body.is_active !== 'boolean') {
    return res.status(400).json({ error: 'Datos de plan inválidos.' });
  }
  try {
    const pool = getDbPool();
    const [existingPlans] = await pool.query(
      'SELECT id, price, currency, billing_interval, trial_days FROM plans WHERE id = ? LIMIT 1',
      [planId]
    );
    const existingPlan = (existingPlans as any[])[0];
    if (!existingPlan) return res.status(404).json({ error: 'Plan no encontrado.' });

    const termsChanged =
      Number(existingPlan.price) !== price ||
      String(existingPlan.currency).toUpperCase() !== currency ||
      existingPlan.billing_interval !== interval ||
      Number(existingPlan.trial_days) !== trialDays;
    if (termsChanged) {
      const [usageRows] = await pool.query(
        'SELECT (SELECT COUNT(*) FROM subscriptions WHERE plan_id = ?) + (SELECT COUNT(*) FROM orders WHERE plan_id = ?) AS usage_count',
        [planId, planId]
      );
      if (Number((usageRows as any[])[0]?.usage_count || 0) > 0) {
        return res.status(409).json({ error: 'Este plan ya tiene suscripciones u órdenes asociadas. Para cambiar precio, moneda, período o prueba, creá un plan nuevo y conservá el historial.' });
      }
    }

    await pool.query(
      'UPDATE plans SET name = ?, description = ?, price = ?, currency = ?, billing_interval = ?, trial_days = ?, is_active = ? WHERE id = ?',
      [name, description || null, price, currency, interval, trialDays, body.is_active, planId]
    );
    await pool.query('INSERT INTO audit_logs (user_id, action, details) VALUES (?, "ADMIN_PLAN_UPDATE", ?)', [
      req.user?.id, JSON.stringify({ plan_id: planId, is_active: body.is_active })
    ]);
    res.json({ message: 'Plan actualizado', planId });
  } catch (error) {
    console.error('Plan update failed:', error);
    res.status(500).json({ error: 'No se pudo actualizar el plan.' });
  }
});

app.patch('/api/admin/tickets/:ticketId', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  const ticketId = Number(req.params.ticketId);
  const status = req.body?.status;
  const allowedStatuses = ['open', 'in_progress', 'resolved', 'closed'];
  if (!Number.isInteger(ticketId) || ticketId <= 0 || !allowedStatuses.includes(status)) {
    return res.status(400).json({ error: 'Identificador o estado de ticket inválido' });
  }

  try {
    const pool = getDbPool();
    const [existingTicket] = await pool.query('SELECT id FROM support_tickets WHERE id = ? LIMIT 1', [ticketId]);
    if ((existingTicket as any[]).length === 0) {
      return res.status(404).json({ error: 'Ticket no encontrado' });
    }
    await pool.query('UPDATE support_tickets SET status = ? WHERE id = ?', [status, ticketId]);
    await pool.query('INSERT INTO audit_logs (user_id, action, details) VALUES (?, "SUPPORT_TICKET_STATUS", ?)', [
      req.user?.id,
      JSON.stringify({ ticket_id: ticketId, status })
    ]);
    res.json({ message: 'Estado del ticket actualizado', ticketId, status });
  } catch (error) {
    console.error('Ticket status update failed:', error);
    res.status(500).json({ error: 'No se pudo actualizar el ticket' });
  }
});

app.patch('/api/admin/inquiries/:inquiryId', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  const inquiryId = Number(req.params.inquiryId);
  const status = req.body?.status;
  const allowedStatuses = ['new', 'in_progress', 'closed'];
  if (!Number.isSafeInteger(inquiryId) || inquiryId <= 0 || !allowedStatuses.includes(status)) {
    return res.status(400).json({ error: 'Identificador o estado de consulta inválido.' });
  }
  try {
    const pool = getDbPool();
    const [existing] = await pool.query('SELECT id FROM contact_inquiries WHERE id = ? LIMIT 1', [inquiryId]);
    if ((existing as any[]).length === 0) return res.status(404).json({ error: 'Consulta no encontrada.' });
    await pool.query('UPDATE contact_inquiries SET status = ? WHERE id = ?', [status, inquiryId]);
    await pool.query('INSERT INTO audit_logs (user_id, action, details) VALUES (?, "CONTACT_INQUIRY_STATUS", ?)', [
      req.user?.id, JSON.stringify({ inquiry_id: inquiryId, status })
    ]);
    res.json({ message: 'Estado de la consulta actualizado.', inquiryId, status });
  } catch (error) {
    console.error('Commercial inquiry status update failed.');
    res.status(500).json({ error: 'No se pudo actualizar la consulta.' });
  }
});



app.patch('/api/admin/users/:userId/status', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  const userId = Number(req.params.userId);
  const status = req.body?.status;
  if (!Number.isSafeInteger(userId) || userId <= 0 || !['active', 'suspended'].includes(status)) {
    return res.status(400).json({ error: 'Identificador o estado de cuenta inválido.' });
  }
  if (userId === req.user?.id) {
    return res.status(400).json({ error: 'No podés cambiar el estado de tu propia cuenta administrativa.' });
  }

  let connection: mysql.PoolConnection | undefined;
  try {
    connection = await getDbPool().getConnection();
    await connection.beginTransaction();
    const [rows] = await connection.query(
      'SELECT id, role, account_status FROM users WHERE id = ? FOR UPDATE',
      [userId]
    );
    const target = (rows as any[])[0];
    if (!target) {
      await connection.rollback();
      return res.status(404).json({ error: 'Cuenta no encontrada.' });
    }
    if (target.role !== 'client') {
      await connection.rollback();
      return res.status(403).json({ error: 'Por seguridad, este flujo solo permite suspender o reactivar cuentas de clientes.' });
    }
    await connection.query('UPDATE users SET account_status = ? WHERE id = ?', [status, userId]);
    await connection.query('INSERT INTO audit_logs (user_id, action, details) VALUES (?, "ADMIN_USER_ACCOUNT_STATUS", ?)', [
      req.user?.id,
      JSON.stringify({ target_user_id: userId, previous_status: target.account_status, status })
    ]);
    await connection.commit();
    res.json({ message: 'Estado de la cuenta actualizado.', userId, status });
  } catch (error) {
    if (connection) await connection.rollback();
    console.error('Admin account status update failed:', error);
    res.status(500).json({ error: 'No se pudo actualizar el estado de la cuenta.' });
  } finally {
    connection?.release();
  }
});

app.patch('/api/admin/licenses/:licenseId', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  const licenseId = Number(req.params.licenseId);
  const status = req.body?.status;
  if (!Number.isSafeInteger(licenseId) || licenseId <= 0 || !['active', 'revoked'].includes(status)) {
    return res.status(400).json({ error: 'Identificador o estado de licencia inválido.' });
  }

  let connection: mysql.PoolConnection | undefined;
  try {
    connection = await getDbPool().getConnection();
    await connection.beginTransaction();
    const [rows] = await connection.query(
      `SELECT l.id, l.status, l.expires_at, l.subscription_id,
              CASE WHEN l.expires_at > NOW() THEN 1 ELSE 0 END AS license_is_current,
              CASE
                WHEN l.subscription_id IS NULL THEN 1
                WHEN s.status IN ('active', 'trialing') AND s.current_period_end > NOW() THEN 1
                ELSE 0
              END AS subscription_is_current
       FROM licenses l
       LEFT JOIN subscriptions s ON s.id = l.subscription_id
       WHERE l.id = ? FOR UPDATE`,
      [licenseId]
    );
    const license = (rows as any[])[0];
    if (!license) {
      await connection.rollback();
      return res.status(404).json({ error: 'Licencia no encontrada.' });
    }
    if (status === 'active' && (Number(license.license_is_current) !== 1 || Number(license.subscription_is_current) !== 1)) {
      await connection.rollback();
      return res.status(409).json({ error: 'No se puede reactivar una licencia vencida o vinculada a una suscripción no vigente.' });
    }

    await connection.query('UPDATE licenses SET status = ? WHERE id = ?', [status, licenseId]);
    await connection.query('INSERT INTO audit_logs (user_id, action, details) VALUES (?, "ADMIN_LICENSE_STATUS", ?)', [
      req.user?.id,
      JSON.stringify({ license_id: licenseId, previous_status: license.status, status })
    ]);
    await connection.commit();
    res.json({ message: 'Estado de la licencia actualizado.', licenseId, status });
  } catch (error) {
    if (connection) await connection.rollback();
    console.error('Admin license status update failed:', error);
    res.status(500).json({ error: 'No se pudo actualizar la licencia.' });
  } finally {
    connection?.release();
  }
});

// Client delivery workspace: scoped client reads and audited admin operations.
registerClientDeliveryRoutes(app, getDbPool(), authenticateToken, requireAdmin);
registerCreativeAssetRoutes(app, getDbPool(), authenticateToken, requireAdmin);

// ==================== VITE MIDDLEWARE SETUP ====================

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`[MARKETAI] Servidor endurecido corriendo en puerto ${PORT}`);
  });
}

startServer();
