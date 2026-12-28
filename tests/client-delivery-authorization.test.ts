import { after, before, test } from 'node:test';
import { strict as assert } from 'node:assert';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { registerClientDeliveryRoutes } from '../server/client-delivery-routes';

let server: ReturnType<ReturnType<typeof express>['listen']>;
let baseUrl = '';
const queryLog: Array<{ sql: string; params: unknown[] }> = [];

const pool = {
  async query(sql: string, params: unknown[] = []) {
    queryLog.push({ sql, params });
    // Simulate the database applying the ownership predicate, rather than
    // returning records solely because a caller supplied a project ID.
    if (sql.includes('FROM client_projects WHERE id = ? AND client_user_id = ?')) {
      const [projectId, ownerId] = params;
      return [[{ id: projectId, client_user_id: ownerId, name: 'Proyecto privado' }].filter(() => ownerId === 7)];
    }
    if (sql.includes('FROM client_projects WHERE id = ? AND client_user_id = ?')) return [[]];
    return [[]];
  }
} as any;

const authenticate = (req: Request, res: Response, next: NextFunction) => {
  const id = Number(req.header('x-test-user'));
  if (!Number.isSafeInteger(id) || id <= 0) return res.status(401).json({ error: 'unauthorized' });
  (req as Request & { user?: { id: number; role: string } }).user = { id, role: 'client' };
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
  registerClientDeliveryRoutes(app, pool, authenticate, requireAdmin);
  server = app.listen(0);
  await new Promise<void>((resolve) => server.once('listening', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Test server did not bind a TCP port');
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

test('client project detail is scoped to the authenticated user in the SQL predicate', async () => {
  queryLog.length = 0;
  const response = await fetch(`${baseUrl}/api/client/projects/42`, { headers: { 'x-test-user': '7' } });
  assert.equal(response.status, 200);
  const body = await response.json() as { project: { id: number; client_user_id: number } };
  assert.equal(body.project.id, 42);
  assert.equal(body.project.client_user_id, 7);
  assert.equal(queryLog.length, 1);
  assert.match(queryLog[0].sql, /client_user_id = \?/);
  assert.deepEqual(queryLog[0].params, [42, 7]);
});

test('another client cannot retrieve the same project by guessing its ID', async () => {
  queryLog.length = 0;
  const response = await fetch(`${baseUrl}/api/client/projects/42`, { headers: { 'x-test-user': '8' } });
  assert.equal(response.status, 404);
  assert.equal(queryLog.length, 1);
  assert.deepEqual(queryLog[0].params, [42, 8]);
});

test('client project detail requires authentication', async () => {
  queryLog.length = 0;
  const response = await fetch(`${baseUrl}/api/client/projects/42`);
  assert.equal(response.status, 401);
  assert.equal(queryLog.length, 0);
});
