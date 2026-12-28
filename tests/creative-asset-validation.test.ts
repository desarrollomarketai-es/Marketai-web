import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { canAdminReviewCreative, canCreativeRevise, detectCreativeMime } from '../server/creative-asset-routes';

test('detects supported creative formats from file signatures', () => {
  assert.equal(detectCreativeMime(Buffer.from([0xff, 0xd8, 0xff, 0x00])), 'image/jpeg');
  assert.equal(detectCreativeMime(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])), 'image/png');
  assert.equal(detectCreativeMime(Buffer.from('RIFF0000WEBP', 'ascii')), 'image/webp');
  assert.equal(detectCreativeMime(Buffer.from('0000ftypisom', 'ascii')), 'video/mp4');
  assert.equal(detectCreativeMime(Buffer.from('%PDF-1.7', 'ascii')), 'application/pdf');
});

test('rejects unrecognized and potentially active content types', () => {
  assert.equal(detectCreativeMime(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>')), null);
  assert.equal(detectCreativeMime(Buffer.from('<script>alert(1)</script>')), null);
  assert.equal(detectCreativeMime(Buffer.alloc(0)), null);
});

test('admin review is limited to assets awaiting an administrative decision', () => {
  assert.equal(canAdminReviewCreative('uploaded'), true);
  assert.equal(canAdminReviewCreative('changes_requested'), false);
  assert.equal(canAdminReviewCreative('in_review'), false);
  assert.equal(canAdminReviewCreative('approved'), false);
  assert.equal(canAdminReviewCreative('rejected'), false);
  assert.equal(canAdminReviewCreative(undefined), false);
});

test('creative resubmission is allowed only when the previous asset requested changes', () => {
  assert.equal(canCreativeRevise('changes_requested'), true);
  assert.equal(canCreativeRevise('uploaded'), false);
  assert.equal(canCreativeRevise('in_review'), false);
  assert.equal(canCreativeRevise('approved'), false);
  assert.equal(canCreativeRevise('rejected'), false);
  assert.equal(canCreativeRevise(undefined), false);
});
