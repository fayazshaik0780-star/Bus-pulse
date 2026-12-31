const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { createApp } = require('../../src/app');

const env = { JWT_SECRET: 'test-only-secret-key-with-more-than-thirty-two-characters', JWT_EXPIRES_IN: '15m', REFRESH_TOKEN_DAYS: 14, COOKIE_SECURE: 'false', BCRYPT_ROUNDS: 10, adminOrigins: ['http://localhost:5173'] };
test('trip list, create, and cancel endpoints require Admin authorization', async () => {
  const app = createApp(env);
  await request(app).get('/api/trips').expect(401);
  await request(app).post('/api/trips').send({}).expect(401);
  await request(app).post('/api/trips/507f1f77bcf86cd799439011/cancel').expect(401);
  assert.ok(true);
});
