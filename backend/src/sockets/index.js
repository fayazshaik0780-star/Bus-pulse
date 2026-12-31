const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { registerTripSocket } = require('./trip.socket');
const { SAMPLE_ADMIN_ID } = require('../services/sampleData');

function attachSockets(httpServer, env) {
  const io = new Server(httpServer, { cors: { origin: env.adminOrigins, credentials: true }, serveClient: false });
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Authentication required.'));
      const claims = jwt.verify(token, env.JWT_SECRET, { issuer: 'buspulse-api', audience: 'buspulse-admin' });
      if (env.DATA_MODE === 'sample') {
        if (claims.sub !== SAMPLE_ADMIN_ID || claims.role !== 'ADMIN') return next(new Error('Admin access required.'));
        socket.data.user = { id: SAMPLE_ADMIN_ID, role: 'ADMIN' };
        socket.data.sampleMode = true;
        return next();
      }
      const user = await User.findById(claims.sub);
      if (!user || !user.isActive || user.role !== 'ADMIN') return next(new Error('Admin access required.'));
      socket.data.user = user;
      return next();
    } catch (error) { return next(new Error('Invalid or expired access token.')); }
  });
  registerTripSocket(io);
  return io;
}

module.exports = { attachSockets };
