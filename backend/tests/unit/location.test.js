const test = require('node:test');
const assert = require('node:assert/strict');
const { locationSchema } = require('../../src/validators/location.validator');

test('location validation accepts bounded coordinates and timestamp', () => {
  const result = locationSchema.safeParse({ latitude: 12.9, longitude: 77.5, accuracy: 8, recordedAt: new Date(Date.now() - 60000).toISOString() });
  assert.equal(result.success, true);
});

test('location validation rejects invalid coordinates, extra fields, and future timestamps', () => {
  assert.equal(locationSchema.safeParse({ latitude: 91, longitude: 0, recordedAt: '2026-12-30T10:00:00Z' }).success, false);
  assert.equal(locationSchema.safeParse({ latitude: 0, longitude: 0, recordedAt: '2026-12-30T10:00:00Z', clientSequence: 2 }).success, false);
  assert.equal(locationSchema.safeParse({ latitude: 0, longitude: 0, recordedAt: '2099-01-01T00:00:00Z' }).success, false);
});
