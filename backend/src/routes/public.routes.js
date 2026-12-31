const express = require('express');
const { createPublicTrackingController } = require('../controllers/publicTracking.controller');
function createPublicRoutes(env) {
  const router = express.Router();
  const controller = createPublicTrackingController(env);
  router.get('/buses', controller.list);
  router.get('/trips/:id', controller.detail);
  return router;
}
module.exports = { createPublicRoutes };
