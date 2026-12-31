const http = require('node:http');
const { getEnv } = require('./config/env');
const { connectDatabase } = require('./config/db');
const { createApp } = require('./app');

async function start() {
  const env = getEnv();
  if (env.DATA_MODE !== 'sample') await connectDatabase(env.MONGODB_URI);
  const server = http.createServer(createApp(env));
  const io = require('./sockets').attachSockets(server, env);
  require('./services/tracking.service').setSocketServer(io);
  const host = env.DATA_MODE === 'sample' ? '127.0.0.1' : undefined;
  server.listen(env.PORT, host, () => console.log(`BusPulse API listening on ${host || 'all interfaces'}:${env.PORT} (${env.DATA_MODE} mode)`));
  const shutdown = async () => {
    io.close();
    const mongoose = require('mongoose');
    await mongoose.disconnect();
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
  return server;
}

if (require.main === module) start().catch((error) => { console.error(error.message); process.exitCode = 1; });
module.exports = { start };
