const jwt = require('jsonwebtoken');

function generateAccessToken(user, env) {
  return jwt.sign({ sub: user.id, role: user.role }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN, issuer: 'buspulse-api', audience: 'buspulse-admin' });
}

module.exports = { generateAccessToken };
