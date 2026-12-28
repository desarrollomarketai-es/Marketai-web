import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import path from 'node:path';
import { isPrivateStoragePath } from '../server/creative-asset-routes';

test('accepts private storage outside the public web directory', () => {
  const root = path.resolve('/srv/marketai');
  assert.equal(isPrivateStoragePath(path.join(root, 'private', 'creative-assets'), path.join(root, 'public')), true);
});

test('rejects the public directory and all descendants as creative storage', () => {
  const publicRoot = path.resolve('/srv/marketai/public');
  assert.equal(isPrivateStoragePath(publicRoot, publicRoot), false);
  assert.equal(isPrivateStoragePath(path.join(publicRoot, 'uploads'), publicRoot), false);
  assert.equal(isPrivateStoragePath(path.join(publicRoot, '..', 'public', 'nested'), publicRoot), false);
});

test('does not mistake similarly prefixed sibling directories for public descendants', () => {
  const publicRoot = path.resolve('/srv/marketai/public');
  assert.equal(isPrivateStoragePath(path.resolve('/srv/marketai/public-backup'), publicRoot), true);
});
