const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { SAMPLE_ADMIN_ID } = require('../services/sampleData');

function createAuthenticate(env) {
  return async function authenticate(req, res, next) {
    try {
      const header = req.get('authorization') || '';
      const match = /^Bearer\s+(.+)$/i.exec(header);
      if (!match) return res.status(401).json({ success: false, error: { message: 'Authentication required.' } });
      const claims = jwt.verify(match[1], env.JWT_SECRET, { issuer: 'buspulse-api', audience: 'buspulse-admin' });
      if (env.DATA_MODE === 'sample') {
        if (claims.sub !== SAMPLE_ADMIN_ID || claims.role !== 'ADMIN') return res.status(401).json({ success: false, error: { message: 'Invalid or expired access token.' } });
        req.user = { _id: SAMPLE_ADMIN_ID, id: SAMPLE_ADMIN_ID, name: 'Sample Admin', email: env.SAMPLE_ADMIN_EMAIL, role: 'ADMIN', region: 'Local Development', isActive: true, toSafeJSON() { return { id: this.id, name: this.name, email: this.email, role: this.role, region: this.region, isActive: this.isActive }; } };
        return next();
      }
      const user = await User.findById(claims.sub);
      if (!user || !user.isActive) return res.status(401).json({ success: false, error: { message: 'Account is unavailable.' } });
      req.user = user;
      return next();
    } catch (error) {
      if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') return res.status(401).json({ success: false, error: { message: 'Invalid or expired access token.' } });
      return next(error);
    }
  };
}

module.exports = { createAuthenticate };
