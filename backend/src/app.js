const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const { createAuthService } = require('./services/auth.service');
const { createAuthRoutes } = require('./routes/auth.routes');
const { createResourceRoutes } = require('./routes/fleet.routes');
const { createBusRoutes } = require('./routes/bus.routes');
const { createRouteRoutes } = require('./routes/route.routes');
const { createDriverRoutes } = require('./routes/driver.routes');
const { createTripRoutes } = require('./routes/trip.routes');
const { createPublicRoutes } = require('./routes/public.routes');
const { createTripController } = require('./controllers/trip.controller');
const { createAuthenticate } = require('./middleware/authenticate');
const { errorHandler } = require('./middleware/errorHandler');
const { notFound } = require('./middleware/notFound');
const fleetService = require('./services/fleet.service');
const sampleData = require('./services/sampleData');

function createApp(env) {
  const app = express();
  fleetService.setSampleMode(env.DATA_MODE === 'sample');
  if (env.DATA_MODE === 'sample') sampleData.resetSampleData();
  const authenticate = createAuthenticate(env);
  const cookieOptions = { httpOnly: true, secure: env.COOKIE_SECURE === 'true', sameSite: 'lax', path: '/api/auth' };
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({ origin(origin, callback) { if (!origin || env.adminOrigins.includes(origin)) return callback(null, true); return callback(new Error('Origin is not allowed.')); }, credentials: true }));
  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());
  app.get('/health', (req, res) => res.json({ success: true, data: { status: 'ok' } }));
  app.use('/api/auth', createAuthRoutes({ authService: createAuthService(env), authenticate, cookieOptions, adminOrigins: env.adminOrigins }));
  app.get('/api/admin/dashboard', authenticate, require('./middleware/authorize').authorize('ADMIN'), createTripController().dashboard);
  app.use('/api/buses', createBusRoutes(authenticate));
  app.use('/api/drivers', createDriverRoutes(authenticate));
  app.use('/api/drivers', createResourceRoutes('drivers', authenticate));
  app.use('/api/stops', createResourceRoutes('stops', authenticate));
  app.use('/api/routes', createRouteRoutes(authenticate));
  app.use('/api/trips', createTripRoutes(authenticate));
  app.use('/api/public', createPublicRoutes(env));
  app.use(notFound);
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
