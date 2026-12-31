const tripService = require('../services/trip.service');
const fleet = require('../services/fleet.service');
const { objectId, parse } = require('../validators/fleet.validator');
const { success, failure } = require('../utils/apiResponse');

function createTripController() {
  return {
    list: async (req, res, next) => { try { return success(res, await tripService.list()); } catch (error) { return next(error); } },
    dashboard: async (req, res, next) => { try { return success(res, await fleet.dashboard()); } catch (error) { return next(error); } },
    detail: async (req, res, next) => { try { const parsed = objectId.safeParse(req.params.id); if (!parsed.success) return failure(res, 400, 'Invalid resource identifier.', 'INVALID_ID'); return success(res, await tripService.get(parsed.data)); } catch (error) { return next(error); } },
    latest: async (req, res, next) => { try { const parsed = objectId.safeParse(req.params.id); if (!parsed.success) return failure(res, 400, 'Invalid resource identifier.', 'INVALID_ID'); return success(res, await tripService.latestLocation(parsed.data)); } catch (error) { return next(error); } },
    create: async (req, res, next) => { try { const parsed = parse('trips', req.body); if (!parsed.success) return failure(res, 422, parsed.error.issues.map((i) => i.message).join('; '), 'VALIDATION_ERROR'); return success(res, await tripService.create(parsed.data), 'Trip created successfully', 201); } catch (error) { return next(error); } },
    update: async (req, res, next) => { try { const parsedId = objectId.safeParse(req.params.id), parsedBody = parse('trips', req.body, true); if (!parsedId.success) return failure(res, 400, 'Invalid resource identifier.', 'INVALID_ID'); if (!parsedBody.success) return failure(res, 422, parsedBody.error.issues.map((i) => i.message).join('; '), 'VALIDATION_ERROR'); if (!Object.keys(parsedBody.data).length) return failure(res, 422, 'Provide at least one field to update.', 'VALIDATION_ERROR'); return success(res, await tripService.update(parsedId.data, parsedBody.data), 'Trip updated successfully'); } catch (error) { return next(error); } },
    cancel: async (req, res, next) => { try { const parsed = objectId.safeParse(req.params.id); if (!parsed.success) return failure(res, 400, 'Invalid resource identifier.', 'INVALID_ID'); return success(res, await tripService.cancel(parsed.data), 'Trip cancelled successfully'); } catch (error) { return next(error); } },
    start: async (req, res, next) => { try { const parsed = objectId.safeParse(req.params.id); if (!parsed.success) return failure(res, 400, 'Invalid resource identifier.', 'INVALID_ID'); return success(res, await tripService.start(parsed.data, req.user._id), 'Trip started successfully'); } catch (error) { return next(error); } },
    end: async (req, res, next) => { try { const parsed = objectId.safeParse(req.params.id); if (!parsed.success) return failure(res, 400, 'Invalid resource identifier.', 'INVALID_ID'); return success(res, await tripService.end(parsed.data, req.user._id), 'Trip completed successfully'); } catch (error) { return next(error); } }
  };
}

module.exports = { createTripController };
