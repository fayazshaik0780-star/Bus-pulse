const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { createApp } = require('../../src/app');

const env = { JWT_SECRET: 'test-only-secret-key-with-more-than-thirty-two-characters', JWT_EXPIRES_IN: '15m', REFRESH_TOKEN_DAYS: 14, COOKIE_SECURE: 'false', BCRYPT_ROUNDS: 10, adminOrigins: ['http://localhost:5173'] };
test('auth API rejects invalid login input with the response shape used by Admin UI', async () => {
  const response = await request(createApp(env)).post('/api/auth/login').send({ email: 'invalid', password: '' }).expect(422);
  assert.equal(response.body.success, false);
  assert.equal(response.body.error.code, 'VALIDATION_ERROR');
  assert.equal(typeof response.body.error.message, 'string');
});
