const express = require('express');
const rateLimit = require('express-rate-limit');
const { createAuthController } = require('../controllers/auth.controller');

function createAuthRoutes({ authService, authenticate, cookieOptions, adminOrigins }) {
  const router = express.Router();
  const controller = createAuthController(authService, cookieOptions);
  const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-7', legacyHeaders: false, message: { success: false, error: { message: 'Too many login attempts. Try again later.' } } });
  const checkCookieOrigin = (req, res, next) => {
    const origin = req.get('origin');
    if (origin && !adminOrigins.includes(origin)) return res.status(403).json({ success: false, error: { code: 'ORIGIN_FORBIDDEN', message: 'Origin is not allowed.' } });
    return next();
  };
  router.post('/login', loginLimiter, controller.login);
  router.post('/refresh', checkCookieOrigin, controller.refresh);
  router.post('/logout', checkCookieOrigin, controller.logout);
  router.get('/me', authenticate, controller.me);
  return router;
}

module.exports = { createAuthRoutes };
