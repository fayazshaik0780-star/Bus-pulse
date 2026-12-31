const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const { getEnv } = require('../src/config/env');
const { connectDatabase } = require('../src/config/db');
const User = require('../src/models/User');

async function provisionAdmin(source = process.env) {
  const env = getEnv(source);
  const name = source.ADMIN_SEED_NAME?.trim();
  const email = source.ADMIN_SEED_EMAIL?.trim().toLowerCase();
  const password = source.ADMIN_SEED_PASSWORD;
  if (!name || !email || !password || password.length < 12) throw new Error('Set ADMIN_SEED_NAME, ADMIN_SEED_EMAIL and ADMIN_SEED_PASSWORD (12+ characters) to provision an administrator.');
  await connectDatabase(env.MONGODB_URI);
  try {
    const existing = await User.findOne({ email });
    if (existing) throw new Error('An account with this email already exists; no account was changed.');
    const passwordHash = await bcrypt.hash(password, env.BCRYPT_ROUNDS);
    await User.create({ name, email, passwordHash, role: 'ADMIN', isActive: true });
    return { email };
  } finally { await mongoose.disconnect(); }
}

if (require.main === module) provisionAdmin().then(({ email }) => console.log(`Administrator provisioned: ${email}`)).catch((error) => { console.error(error.message); process.exitCode = 1; });
module.exports = { provisionAdmin };
