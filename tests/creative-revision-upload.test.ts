import { after, before, test } from 'node:test';
import { strict as assert } from 'node:assert';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { registerCreativeAssetRoutes } from '../server/creative-asset-routes';

let server: ReturnType<ReturnType<typeof express>['listen']>;
let baseUrl = '';
const queryLog: Array<{ sql: string; params: unknown[] }> = [];
let clientOwnsProject = true;
let parentMatches = false;

const pool = {
  async query(sql: string, params: unknown[] = []) {
    queryLog.push({ sql, params });
    if (sql.includes('FROM client_projects') && sql.includes('client_user_id')) {
      return [clientOwnsProject && Number(params[0]) === 12 && Number(params[1]) === 7 ? [{ id: 12 }] : []];
    }
    if (sql.includes('FROM client_projects') && !sql.includes('client_user_id')) {
      return [Number(params[0]) === 12 ? [{ id: 12 }] : []];
    }
    if (sql.includes('FROM creative_assets') && sql.includes('status = \'changes_requested\'')) {
      return [parentMatches && Number(params[0]) === 41 && Number(params[1]) === 12 ? [{ id: 41 }] : []];
    }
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
const png = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 0]);

async function upload(path: string, user = '7', role = 'client') {
  return fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers: {
      'content-type': 'application/octet-stream',
      'x-file-name': 'revision.png',
      'x-revision-of-asset-id': '41',
      'x-test-user': user,
      'x-test-role': role
    },
    body: png
  });
}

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

test('client revision upload rejects an asset outside the client project', async () => {
  queryLog.length = 0;
  clientOwnsProject = false;
  parentMatches = true;
  const response = await upload('/api/client/projects/12/creatives');
  assert.equal(response.status, 404);
  assert.equal(queryLog.length, 1);
  assert.deepEqual(queryLog[0].params, [12, 7]);
  clientOwnsProject = true;
});

test('client revision upload rejects a parent that is not changes_requested', async () => {
  queryLog.length = 0;
  parentMatches = false;
  const response = await upload('/api/client/projects/12/creatives');
  assert.equal(response.status, 409);
  assert.equal(queryLog.length, 2);
  assert.match(queryLog[1].sql, /project_id = \? AND status = \'changes_requested\'/);
  assert.deepEqual(queryLog[1].params, [41, 12]);
});

test('admin revision upload rejects a parent from another project or with another status', async () => {
  queryLog.length = 0;
  parentMatches = false;
  const response = await upload('/api/admin/projects/12/creatives', '2', 'admin');
  assert.equal(response.status, 409);
  assert.equal(queryLog.length, 2);
  assert.deepEqual(queryLog[1].params, [41, 12]);
});

test('admin revision upload requires admin authorization', async () => {
  queryLog.length = 0;
  const response = await upload('/api/admin/projects/12/creatives', '7', 'client');
  assert.equal(response.status, 403);
  assert.equal(queryLog.length, 0);
});
