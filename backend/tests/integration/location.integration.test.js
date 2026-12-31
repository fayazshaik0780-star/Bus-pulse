const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { createApp } = require('../../src/app');

const env = { JWT_SECRET: 'test-only-secret-key-with-more-than-thirty-two-characters', JWT_EXPIRES_IN: '15m', REFRESH_TOKEN_DAYS: 14, COOKIE_SECURE: 'false', BCRYPT_ROUNDS: 10, adminOrigins: ['http://localhost:5173'] };
test('driver location submission requires an authenticated driver', async () => {
  const response = await request(createApp(env)).post('/api/trips/507f1f77bcf86cd799439011/location').send({ latitude: 12, longitude: 77, recordedAt: '2026-12-30T10:00:00.000Z' }).expect(401);
  assert.equal(response.body.error.message, 'Authentication required.');
});
