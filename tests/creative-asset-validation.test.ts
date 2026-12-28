import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { detectCreativeMime } from '../server/creative-asset-routes';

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
