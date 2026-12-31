const crypto = require('node:crypto');
const bcrypt = require('bcrypt');
const User = require('../models/User');
const RefreshSession = require('../models/RefreshSession');
const { generateAccessToken } = require('../utils/generateToken');
const { SAMPLE_ADMIN_ID } = require('./sampleData');

function hashToken(token) { return crypto.createHash('sha256').update(token).digest('hex'); }

function createAuthService(env) {
  if (env.DATA_MODE === 'sample') return createSampleAuthService(env);

  function makeRefreshToken(userId) {
    const token = crypto.randomBytes(48).toString('base64url');
    return { token, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + env.REFRESH_TOKEN_DAYS * 86400000), userId };
  }

  async function login(email, password) {
    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user || user.role !== 'ADMIN' || !user.isActive || !(await bcrypt.compare(password, user.passwordHash))) {
      const error = new Error('Invalid email or password.'); error.status = 401; throw error;
    }
    const session = makeRefreshToken(user.id);
    await RefreshSession.create({ userId: session.userId, tokenHash: session.tokenHash, expiresAt: session.expiresAt });
    return { accessToken: generateAccessToken(user, env), refreshToken: session.token, user: user.toSafeJSON(), refreshExpiresAt: session.expiresAt };
  }

  async function refresh(token) {
    if (!token || typeof token !== 'string') { const error = new Error('Refresh session is required.'); error.status = 401; throw error; }
    const now = new Date();
    const session = await RefreshSession.findOneAndUpdate(
      { tokenHash: hashToken(token), revokedAt: null, expiresAt: { $gt: now } },
      { $set: { revokedAt: now } },
      { new: false }
    );
    if (!session) { const error = new Error('Invalid or expired refresh session.'); error.status = 401; throw error; }
    const user = await User.findById(session.userId);
    if (!user || !user.isActive || user.role !== 'ADMIN') { const error = new Error('Account is unavailable.'); error.status = 401; throw error; }
    const next = makeRefreshToken(user.id);
    await RefreshSession.create({ userId: next.userId, tokenHash: next.tokenHash, expiresAt: next.expiresAt });
    return { accessToken: generateAccessToken(user, env), refreshToken: next.token, user: user.toSafeJSON(), refreshExpiresAt: next.expiresAt };
  }

  async function logout(token) {
    if (token) await RefreshSession.updateOne({ tokenHash: hashToken(token), revokedAt: null }, { $set: { revokedAt: new Date() } });
  }

  return { login, refresh, logout };
}

function createSampleAuthService(env) {
  const sessions = new Map();
  let sampleHashPromise;
  const user = {
    id: SAMPLE_ADMIN_ID,
    name: 'Sample Admin',
    email: env.SAMPLE_ADMIN_EMAIL,
    role: 'ADMIN',
    region: 'Local Development',
    isActive: true,
    toSafeJSON() { return { id: this.id, name: this.name, email: this.email, role: this.role, region: this.region, isActive: this.isActive }; }
  };
  function makeRefresh() {
    const token = crypto.randomBytes(48).toString('base64url');
    const expiresAt = new Date(Date.now() + env.REFRESH_TOKEN_DAYS * 86400000);
    sessions.set(hashToken(token), { userId: user.id, expiresAt });
    return { token, expiresAt };
  }
  async function login(email, password) {
    sampleHashPromise ||= bcrypt.hash(env.SAMPLE_ADMIN_PASSWORD, env.BCRYPT_ROUNDS);
    const passOk = await bcrypt.compare(password, await sampleHashPromise);
    if (email !== user.email || !passOk) { const error = new Error('Invalid email or password.'); error.status = 401; throw error; }
    const refresh = makeRefresh();
    return { accessToken: generateAccessToken(user, env), refreshToken: refresh.token, refreshExpiresAt: refresh.expiresAt, user: user.toSafeJSON() };
  }
  async function refresh(token) {
    if (!token || typeof token !== 'string') { const error = new Error('Refresh session is required.'); error.status = 401; throw error; }
    const key = hashToken(token);
    const session = sessions.get(key);
    sessions.delete(key);
    if (!session || session.expiresAt <= new Date()) { const error = new Error('Invalid or expired refresh session.'); error.status = 401; throw error; }
    const next = makeRefresh();
    return { accessToken: generateAccessToken(user, env), refreshToken: next.token, refreshExpiresAt: next.expiresAt, user: user.toSafeJSON() };
  }
  async function logout(token) { if (token) sessions.delete(hashToken(token)); }
  return { login, refresh, logout };
}

module.exports = { createAuthService };
