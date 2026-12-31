const express = require('express');
const Driver = require('../models/DriverProfile');
const Trip = require('../models/Trip');
const { authorize } = require('../middleware/authorize');
const { success, failure } = require('../utils/apiResponse');

function createDriverRoutes(authenticate) {
  const router = express.Router();
  router.get('/me/trips', authenticate, authorize('DRIVER'), async (req, res, next) => {
    try {
      const driver = await Driver.findOne({ userId: req.user._id, status: 'ACTIVE' }).select('_id');
      if (!driver) return failure(res, 404, 'Driver profile not found.', 'NOT_FOUND');
      return success(res, await Trip.find({ driverId: driver._id }).sort({ scheduledAt: -1 }).lean());
    } catch (error) { return next(error); }
  });
  return router;
}

module.exports = { createDriverRoutes };
