const Trip = require('../models/Trip');
const Bus = require('../models/Bus');
const Route = require('../models/Route');
const Stop = require('../models/Stop');
const Location = require('../models/Location');
const { success, failure } = require('../utils/apiResponse');
const { objectId } = require('../validators/fleet.validator');
const sampleData = require('../services/sampleData');

function createPublicTrackingController(env) {
  return {
    list: async (req, res, next) => {
      try {
        if (env.DATA_MODE === 'sample') return success(res, sampleData.publicTrips());
        const trips = await Trip.find({ status: 'ACTIVE' }).sort({ scheduledAt: -1 }).lean();
        const result = await Promise.all(trips.map(async (trip) => {
          const [bus, route, latestLocation] = await Promise.all([Bus.findOne({ _id: trip.busId, masterStatus: 'AVAILABLE' }).lean(), Route.findOne({ _id: trip.routeId, status: 'ACTIVE' }).lean(), Location.findOne({ tripId: trip._id }).sort({ recordedAt: -1, serverSequence: -1 }).lean()]);
          if (!bus || !route) return null;
          const stops = await Stop.find({ _id: { $in: route.stopIds } }).lean();
          const stopMap = new Map(stops.map((stop) => [String(stop._id), stop]));
          return { id: String(trip._id), busNumber: bus.busNumber, routeName: route.name, stops: route.stopIds.map((stopId) => stopMap.get(String(stopId))).filter(Boolean), status: trip.status, latestLocation: latestLocation || undefined };
        }));
        return success(res, result.filter(Boolean));
      } catch (error) { return next(error); }
    },
    detail: async (req, res, next) => {
      try {
        const parsed = objectId.safeParse(req.params.id);
        if (!parsed.success) return failure(res, 400, 'Invalid resource identifier.', 'INVALID_ID');
        if (env.DATA_MODE === 'sample') {
          const trip = sampleData.publicTrip(parsed.data);
          return trip ? success(res, trip) : failure(res, 404, 'Trackable trip not found.', 'NOT_FOUND');
        }
        const trip = await Trip.findOne({ _id: parsed.data, status: 'ACTIVE' }).lean();
        if (!trip) return failure(res, 404, 'Trackable trip not found.', 'NOT_FOUND');
        const [bus, route, latestLocation] = await Promise.all([Bus.findById(trip.busId).lean(), Route.findById(trip.routeId).lean(), Location.findOne({ tripId: trip._id }).sort({ recordedAt: -1, serverSequence: -1 }).lean()]);
        if (!bus || !route) return failure(res, 404, 'Trackable trip not found.', 'NOT_FOUND');
        const stopMap = new Map((await Stop.find({ _id: { $in: route.stopIds } }).lean()).map((stop) => [String(stop._id), stop]));
        return success(res, { id: String(trip._id), busNumber: bus.busNumber, routeName: route.name, stops: route.stopIds.map((stopId) => stopMap.get(String(stopId))).filter(Boolean), status: trip.status, latestLocation: latestLocation || undefined });
      } catch (error) { return next(error); }
    }
  };
}

module.exports = { createPublicTrackingController };
