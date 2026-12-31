const test = require('node:test');
const assert = require('node:assert/strict');
const { getEnv } = require('../../src/config/env');

test('backend configuration requires the supplied database URI and JWT secret', () => {
  assert.throws(() => getEnv({ JWT_SECRET: 'a'.repeat(40) }), /MONGODB_URI is required when DATA_MODE=mongo/);
  assert.throws(() => getEnv({ MONGODB_URI: 'mongodb://example', JWT_SECRET: 'short' }), /JWT_SECRET must be at least 32 characters/);
});

test('backend configuration parses allowed frontend origins without logging secrets', () => {
  const env = getEnv({ MONGODB_URI: 'mongodb://example', JWT_SECRET: 'a'.repeat(40), ADMIN_ORIGINS: 'http://localhost:5173,https://admin.example.test' });
  assert.deepEqual(env.adminOrigins, ['http://localhost:5173', 'https://admin.example.test']);
  assert.equal(env.PORT, 5001);
});

test('default Admin origins include the configured Vite loopback host', () => {
  const env = getEnv({ MONGODB_URI: 'mongodb://example', JWT_SECRET: 'a'.repeat(40) });
  assert.ok(env.adminOrigins.includes('http://127.0.0.1:5173'));
});

test('sample mode needs no MongoDB URI but requires a local sample Admin account', () => {
  const base = { DATA_MODE: 'sample', JWT_SECRET: 'a'.repeat(40) };
  assert.throws(() => getEnv(base), /SAMPLE_ADMIN_EMAIL is required/);
  const env = getEnv({ ...base, SAMPLE_ADMIN_EMAIL: 'ADMIN@SAMPLE.BUSPULSE.LOCAL', SAMPLE_ADMIN_PASSWORD: 'LocalSampleAdmin@12345' });
  assert.equal(env.DATA_MODE, 'sample');
  assert.equal(env.SAMPLE_ADMIN_EMAIL, 'admin@sample.buspulse.local');
  assert.equal(env.PORT, 5001);
});
