import { after, before, test } from 'node:test';
import { strict as assert } from 'node:assert';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { registerCreativeAssetRoutes } from '../server/creative-asset-routes';

let server: ReturnType<ReturnType<typeof express>['listen']>;
let baseUrl = '';
const queryLog: Array<{ sql: string; params: unknown[] }> = [];
const reviews = [{
  id: 3, reviewer_user_id: 2, reviewer_name: 'Admin MarketAI', reviewer_role: 'admin',
  decision: 'changes_requested', comment: 'Corregir el texto', created_at: '2026-12-28 10:00:00'
}];

const pool = {
  async query(sql: string, params: unknown[] = []) {
    queryLog.push({ sql, params });
    if (sql.includes('FROM creative_reviews r') && sql.includes('INNER JOIN client_projects p')) {
      return [Number(params[1]) === 7 && Number(params[0]) === 41 ? reviews : []];
    }
    if (sql.includes('FROM creative_assets a') && sql.includes('client_projects p')) {
      return [Number(params[1]) === 7 && Number(params[0]) === 41 ? [{ id: 41 }] : []];
    }
    if (sql.includes('FROM creative_assets WHERE id = ?')) {
      return [Number(params[0]) === 41 ? [{ id: 41 }] : []];
    }
    if (sql.includes('FROM creative_reviews r') && sql.includes('WHERE r.asset_id = ?')) return [reviews];
    return [[]];
  }
} as any;

const authenticate = (req: Request, res: Response, next: NextFunction) => {
  const id = Number(req.header('x-test-user'));
  if (!Number.isSafeInteger(id) || id <= 0) return res.status(401).json({ error: 'unauthorized' });
  (req as Request & { user?: { id: number; role: string } }).user = {
    id, role: req.header('x-test-role') || 'client'
  };
  next();
};
const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
  if ((req as Request & { user?: { role: string } }).user?.role !== 'admin') {
    return res.status(403).json({ error: 'forbidden' });
  }
  next();
};

before(async () => {
  const app = express();
  registerCreativeAssetRoutes(app, pool, authenticate, requireAdmin);
  server = app.listen(0);
  await new Promise<void>((resolve) => server.once('listening', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Test server did not bind a TCP port');
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

test('client can read ordered history only for visible assets in their own project', async () => {
  queryLog.length = 0;
  const response = await fetch(`${baseUrl}/api/client/creatives/41/reviews`, { headers: { 'x-test-user': '7' } });
  assert.equal(response.status, 200);
  const body = await response.json() as { reviews: typeof reviews };
  assert.deepEqual(body.reviews, reviews);
  const historyQuery = queryLog[0];
  assert.match(historyQuery.sql, /p\.client_user_id = \?/);
  assert.match(historyQuery.sql, /a\.client_visible = TRUE/);
  assert.match(historyQuery.sql, /ORDER BY r\.created_at ASC, r\.id ASC LIMIT 100/);
  assert.deepEqual(historyQuery.params, [41, 7]);
});

test('client cannot read another client asset history by guessing its ID', async () => {
  queryLog.length = 0;
  const response = await fetch(`${baseUrl}/api/client/creatives/41/reviews`, { headers: { 'x-test-user': '8' } });
  assert.equal(response.status, 404);
  assert.equal(queryLog.length, 2);
  assert.deepEqual(queryLog[0].params, [41, 8]);
  assert.deepEqual(queryLog[1].params, [41, 8]);
});

test('client history endpoint requires authentication', async () => {
  queryLog.length = 0;
  const response = await fetch(`${baseUrl}/api/client/creatives/41/reviews`);
  assert.equal(response.status, 401);
  assert.equal(queryLog.length, 0);
});

test('admin history endpoint requires admin role', async () => {
  queryLog.length = 0;
  const response = await fetch(`${baseUrl}/api/admin/creatives/41/reviews`, { headers: { 'x-test-user': '7', 'x-test-role': 'client' } });
  assert.equal(response.status, 403);
  assert.equal(queryLog.length, 0);
});

test('admin can read history with reviewer identity and stable chronological ordering', async () => {
  queryLog.length = 0;
  const response = await fetch(`${baseUrl}/api/admin/creatives/41/reviews`, { headers: { 'x-test-user': '2', 'x-test-role': 'admin' } });
  assert.equal(response.status, 200);
  const body = await response.json() as { reviews: typeof reviews };
  assert.deepEqual(body.reviews, reviews);
  assert.match(queryLog[1].sql, /ORDER BY r\.created_at ASC, r\.id ASC LIMIT 100/);
});
