const { createResourceRoutes } = require('./fleet.routes');
function createRouteRoutes(authenticate) { return createResourceRoutes('routes', authenticate); }
module.exports = { createRouteRoutes };
