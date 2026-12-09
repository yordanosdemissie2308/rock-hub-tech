import test from 'node:test'
import assert from 'node:assert/strict'
import { MAX_IMAGE_UPLOAD_BYTES, shouldRetryUpload, validateImageUpload } from '../src/lib/image-upload-policy.ts'

test('accepts images under 500 KB, around 2 MB, and near the 5 MB limit', () => {
  const sizes = [450 * 1024, 2 * 1024 * 1024, MAX_IMAGE_UPLOAD_BYTES - 1, MAX_IMAGE_UPLOAD_BYTES]
  for (const type of ['image/jpeg', 'image/png', 'image/webp', 'image/avif']) {
    for (const size of sizes) assert.equal(validateImageUpload({ type, size }), null)
  }
})

test('rejects unsupported formats and files above 5 MB', () => {
  assert.match(validateImageUpload({ type: 'image/gif', size: 100 }), /JPEG, PNG, WebP, or AVIF/)
  assert.match(validateImageUpload({ type: 'image/png', size: MAX_IMAGE_UPLOAD_BYTES + 1 }), /5 MB/)
})

test('retries one network interruption or server error, never a client error', () => {
  assert.equal(shouldRetryUpload(0, 0), true)
  assert.equal(shouldRetryUpload(503, 0), true)
  assert.equal(shouldRetryUpload(413, 0), false)
  assert.equal(shouldRetryUpload(0, 1), false)
})
