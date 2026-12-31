const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { createApp } = require('../../src/app');

const env = { JWT_SECRET: 'test-only-secret-key-with-more-than-thirty-two-characters', JWT_EXPIRES_IN: '15m', REFRESH_TOKEN_DAYS: 14, COOKIE_SECURE: 'false', BCRYPT_ROUNDS: 10, adminOrigins: ['http://localhost:5173'] };

test('health endpoint is available and returns the standard success shape', async () => {
  const response = await request(createApp(env)).get('/health').expect(200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.data.status, 'ok');
});

test('Admin fleet APIs reject unauthenticated requests', async () => {
  const app = createApp(env);
  for (const path of ['/api/buses', '/api/drivers', '/api/stops', '/api/routes', '/api/trips', '/api/admin/dashboard']) {
    const response = await request(app).get(path).expect(401);
    assert.equal(response.body.error.message, 'Authentication required.');
  }
});

test('cookie auth endpoints reject an untrusted Origin before handling the session', async () => {
  const response = await request(createApp(env)).post('/api/auth/logout').set('Origin', 'https://attacker.example').expect(403);
  assert.equal(response.body.error.code, 'ORIGIN_FORBIDDEN');
});

test('API not-found response is frontend compatible', async () => {
  const response = await request(createApp(env)).get('/api/not-real').expect(404);
  assert.equal(typeof response.body.error.message, 'string');
});
