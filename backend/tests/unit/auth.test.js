const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const request = require('supertest');
const { createAuthRoutes } = require('../../src/routes/auth.routes');
const { loginSchema } = require('../../src/validators/auth.validator');
const { authorize } = require('../../src/middleware/authorize');

function testApp(authService, user = null) {
  const app = express();
  app.use(express.json());
  app.use('/api/auth', createAuthRoutes({
    authService,
    authenticate: (req, res, next) => { req.user = user; return next(); },
    cookieOptions: { httpOnly: true, secure: false, sameSite: 'lax', path: '/api/auth' }
  }));
  app.use((error, req, res, next) => res.status(error.status || 500).json({ error: { message: error.message } }));
  return app;
}

test('login validation normalizes email and rejects extra fields', () => {
  assert.deepEqual(loginSchema.parse({ email: ' ADMIN@EXAMPLE.COM ', password: 'secret' }), { email: 'admin@example.com', password: 'secret' });
  assert.equal(loginSchema.safeParse({ email: 'admin@example.com', password: 'secret', role: 'ADMIN' }).success, false);
});

test('login returns frontend-compatible token/user and an HttpOnly refresh cookie', async () => {
  const authService = { login: async (email, password) => {
    assert.equal(email, 'admin@example.com'); assert.equal(password, 'secret');
    return { accessToken: 'access.jwt', refreshToken: 'opaque-refresh', refreshExpiresAt: new Date(Date.now() + 60000), user: { id: 'u1', name: 'Admin', email, role: 'ADMIN', isActive: true } };
  } };
  const response = await request(testApp(authService)).post('/api/auth/login').send({ email: 'ADMIN@example.com', password: 'secret' }).expect(200);
  assert.deepEqual(response.body.data, { accessToken: 'access.jwt', user: { id: 'u1', name: 'Admin', email: 'admin@example.com', role: 'ADMIN', isActive: true } });
  assert.match(response.headers['set-cookie'][0], /buspulse_refresh=opaque-refresh/);
  assert.match(response.headers['set-cookie'][0], /HttpOnly/);
});

test('login rejects malformed requests without calling the service', async () => {
  const app = testApp({ login: async () => assert.fail('service should not be called') });
  const response = await request(app).post('/api/auth/login').send({ email: 'nope', password: '' }).expect(422);
  assert.equal(response.body.error.code, 'VALIDATION_ERROR');
});

test('admin authorization rejects non-admin and unauthenticated requests', async () => {
  const app = express();
  app.get('/admin', (req, res, next) => { req.user = { role: 'DRIVER' }; next(); }, authorize('ADMIN'), (req, res) => res.sendStatus(204));
  app.get('/missing-user', authorize('ADMIN'), (req, res) => res.sendStatus(204));
  await request(app).get('/admin').expect(403);
  await request(app).get('/missing-user').expect(401);
});
