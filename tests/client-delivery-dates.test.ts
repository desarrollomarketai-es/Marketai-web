import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { validDate } from '../server/client-delivery-routes';

test('accepts valid ISO calendar dates', () => {
  assert.equal(validDate('2026-12-28'), '2026-12-28');
  assert.equal(validDate('2024-02-29'), '2024-02-29');
});

test('rejects malformed and impossible calendar dates', () => {
  for (const value of ['28-12-2026', '2026/12/28', '2026-2-08', '2026-02-29', '2025-13-01', 'not-a-date', 20261228]) {
    assert.equal(validDate(value), undefined, String(value));
  }
});

test('treats omitted date values as empty only when explicitly null or blank', () => {
  assert.equal(validDate(null), null);
  assert.equal(validDate(''), null);
  assert.equal(validDate('   '), undefined);
  assert.equal(validDate(undefined), undefined);
});
