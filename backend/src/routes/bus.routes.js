const { createResourceRoutes } = require('./fleet.routes');
function createBusRoutes(authenticate) { return createResourceRoutes('buses', authenticate); }
module.exports = { createBusRoutes };
