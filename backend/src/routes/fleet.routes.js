const express = require('express');
const { authorize } = require('../middleware/authorize');
const { createFleetController } = require('../controllers/fleet.controller');

function createResourceRoutes(collection, authenticate) {
  const router = express.Router();
  const controller = createFleetController(collection);
  router.use(authenticate, authorize('ADMIN'));
  router.get('/', controller.list);
  router.get('/:id', controller.detail);
  router.post('/', controller.create);
  router.patch('/:id', controller.update);
  return router;
}

module.exports = { createResourceRoutes };
