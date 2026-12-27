import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { resolveClientEntitlements } from '../src/utils/entitlements';

const now = Date.parse('2026-12-27T12:00:00.000Z');
const future = '2027-01-27T12:00:00.000Z';
const past = '2026-11-27T12:00:00.000Z';

test('does not grant access for an expired subscription', () => {
  const result = resolveClientEntitlements({
    subscriptions: [{ id: 1, status: 'active', current_period_end: past, product_name: 'Conductores Pro', product_slug: 'conductores-pro' }]
  }, now);
  assert.equal(result.activeSubscriptions.length, 0);
  assert.equal(result.activeEntitlements.length, 0);
});

test('grants access for active and trialing subscriptions whose period is still valid', () => {
  const result = resolveClientEntitlements({
    subscriptions: [
      { id: 1, status: 'active', current_period_end: future, product_slug: 'active-product', product_name: 'Active' },
      { id: 2, status: 'trialing', current_period_end: future, product_slug: 'trial-product', product_name: 'Trial' }
    ]
  }, now);
  assert.equal(result.activeSubscriptions.length, 2);
  assert.equal(result.activeEntitlements.length, 2);
});

test('rejects a subscription-linked license when its subscription is expired', () => {
  const result = resolveClientEntitlements({
    subscriptions: [{ id: 8, status: 'canceled', current_period_end: future }],
    licenses: [{ status: 'active', expires_at: future, subscription_id: 8, product_slug: 'licensed-app', product_name: 'Licensed app' }]
  }, now);
  assert.equal(result.validLicenses.length, 0);
  assert.equal(result.activeEntitlements.length, 0);
});

test('accepts a valid standalone license and a license linked to a valid subscription', () => {
  const result = resolveClientEntitlements({
    subscriptions: [{ id: 9, status: 'active', current_period_end: future }],
    licenses: [
      { status: 'active', expires_at: future, product_slug: 'standalone', product_name: 'Standalone' },
      { status: 'active', expires_at: future, subscription_id: 9, product_slug: 'linked', product_name: 'Linked' }
    ]
  }, now);
  assert.equal(result.validLicenses.length, 2);
  assert.deepEqual(result.activeEntitlements.map((item) => item.slug).sort(), ['linked', 'standalone']);
});

test('does not grant access from approved orders without a valid subscription or license', () => {
  const result = resolveClientEntitlements({ subscriptions: [], licenses: [] }, now);
  assert.equal(result.activeEntitlements.length, 0);
});

test('deduplicates the same product across subscription and license entitlements', () => {
  const result = resolveClientEntitlements({
    subscriptions: [{ id: 10, status: 'active', current_period_end: future, product_slug: 'same', product_name: 'Product' }],
    licenses: [{ status: 'active', expires_at: future, product_slug: 'same', product_name: 'Product' }]
  }, now);
  assert.equal(result.activeEntitlements.length, 1);
});
