const Driver = require('../models/DriverProfile');
const Trip = require('../models/Trip');
const { locationSchema } = require('../validators/location.validator');
const tracking = require('../services/location.service');
const { objectId } = require('../validators/fleet.validator');
const { success, failure } = require('../utils/apiResponse');

function createLocationController() {
  return {
    submit: async (req, res, next) => {
      try {
        const idCheck = objectId.safeParse(req.params.id), body = locationSchema.safeParse(req.body);
        if (!idCheck.success) return failure(res, 400, 'Invalid resource identifier.', 'INVALID_ID');
        if (!body.success) return failure(res, 422, body.error.issues.map((issue) => issue.message).join('; '), 'VALIDATION_ERROR');
        const [driver, trip] = await Promise.all([Driver.findOne({ userId: req.user._id, status: 'ACTIVE' }), Trip.findById(idCheck.data)]);
        if (!driver || !trip || String(trip.driverId) !== String(driver._id)) return failure(res, 403, 'This trip is not assigned to the authenticated driver.', 'TRIP_FORBIDDEN');
        const result = await tracking.recordLocation(trip._id, { ...body.data, recordedAt: new Date(body.data.recordedAt) });
        return success(res, result, 'Location accepted');
      } catch (error) { return next(error); }
    }
  };
}

module.exports = { createLocationController };
