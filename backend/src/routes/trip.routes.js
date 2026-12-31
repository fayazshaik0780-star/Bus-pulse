const express = require('express');
const { authorize } = require('../middleware/authorize');
const { createTripController } = require('../controllers/trip.controller');
const { createLocationController } = require('../controllers/location.controller');

function createTripRoutes(authenticate) {
  const router = express.Router();
  const controller = createTripController();
  const locationController = createLocationController();
  router.use(authenticate);
  router.get('/', authorize('ADMIN'), controller.list);
  router.post('/', authorize('ADMIN'), controller.create);
  router.get('/:id/location/latest', authorize('ADMIN'), controller.latest);
  router.get('/:id', authorize('ADMIN'), controller.detail);
  router.patch('/:id', authorize('ADMIN'), controller.update);
  router.post('/:id/cancel', authorize('ADMIN'), controller.cancel);
  router.post('/:id/start', authorize('DRIVER'), controller.start);
  router.post('/:id/end', authorize('DRIVER'), controller.end);
  router.post('/:id/location', authorize('DRIVER'), locationController.submit);
  return router;
}

module.exports = { createTripRoutes };
