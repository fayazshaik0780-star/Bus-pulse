const Bus = require('../models/Bus');
const Driver = require('../models/DriverProfile');
const Stop = require('../models/Stop');
const Route = require('../models/Route');
const Trip = require('../models/Trip');
const Location = require('../models/Location');
const User = require('../models/User');
const sampleData = require('./sampleData');

const models = { buses: Bus, drivers: Driver, stops: Stop, routes: Route, trips: Trip };
const openTrip = { $in: ['SCHEDULED', 'ACTIVE'] };
let sampleMode = false;
function setSampleMode(value) { sampleMode = Boolean(value); }
function problem(status, message, code = 'BUSINESS_RULE') { const error = new Error(message); error.status = status; error.code = code; return error; }
function id(value) { return String(value); }
function sampleOpenTrips() { return ['SCHEDULED', 'ACTIVE']; }
function sampleDuplicate(collection, payload, omitId) {
  const fields = { buses: ['busNumber', 'registrationNumber'], drivers: ['email', 'employeeCode'], routes: ['code'], trips: ['tripNumber'] }[collection] || [];
  const records = sampleData.getSampleData()[collection];
  return fields.some((field) => records.some((item) => String(item._id) !== String(omitId || '') && String(item[field]).toLowerCase() === String(payload[field]).toLowerCase()));
}
function sampleValidateAssignment(input, omitId) {
  const bus = sampleData.getById('buses', input.busId), driver = sampleData.getById('drivers', input.driverId), route = sampleData.getById('routes', input.routeId);
  if (!bus || bus.masterStatus !== 'AVAILABLE') throw problem(422, 'Choose an available bus.', 'INVALID_ASSIGNMENT');
  if (!driver || driver.status !== 'ACTIVE') throw problem(422, 'Choose an active driver.', 'INVALID_ASSIGNMENT');
  if (!route || route.status !== 'ACTIVE') throw problem(422, 'Choose an active route.', 'INVALID_ASSIGNMENT');
  const conflict = sampleData.getSampleData().trips.some((trip) => String(trip._id) !== String(omitId || '') && sampleOpenTrips().includes(trip.status) && (String(trip.busId) === String(input.busId) || String(trip.driverId) === String(input.driverId)));
  if (conflict) throw problem(409, 'Bus or driver already has a scheduled or active trip. Resolve the existing assignment first.', 'ASSIGNMENT_CONFLICT');
}
function sampleCreate(collection, payload) {
  const data = sampleData.getSampleData();
  if (!data[collection]) throw problem(404, 'Unknown collection.');
  if (sampleDuplicate(collection, payload)) throw problem(409, 'A record with this value already exists.', 'DUPLICATE');
  if (collection === 'routes' && payload.stopIds.some((stopId) => !sampleData.getById('stops', stopId))) throw problem(422, 'Every route stop must exist.', 'VALIDATION_ERROR');
  if (collection === 'trips') sampleValidateAssignment(payload);
  const record = { ...structuredClone(payload), _id: sampleData.createId() };
  for (const field of ['busNumber', 'registrationNumber', 'employeeCode', 'code', 'tripNumber']) if (typeof record[field] === 'string') record[field] = record[field].toUpperCase();
  data[collection].push(record);
  return structuredClone(record);
}
function sampleUpdate(collection, recordId, payload) {
  const data = sampleData.getSampleData(), current = sampleData.getById(collection, recordId);
  if (!data[collection]) throw problem(404, 'Unknown collection.');
  if (!current) throw problem(404, 'Record not found.', 'NOT_FOUND');
  if (sampleDuplicate(collection, payload, recordId)) throw problem(409, 'A record with this value already exists.', 'DUPLICATE');
  const hasOpenTrip = (field) => data.trips.some((trip) => String(trip[field]) === String(recordId) && sampleOpenTrips().includes(trip.status));
  if (collection === 'buses' && payload.masterStatus && payload.masterStatus !== 'AVAILABLE' && hasOpenTrip('busId')) throw problem(409, 'Resolve this bus’s open trips before changing availability.', 'OPEN_ASSIGNMENT');
  if (collection === 'drivers' && payload.status === 'INACTIVE' && hasOpenTrip('driverId')) throw problem(409, 'Resolve the driver’s open trips before deactivation.', 'OPEN_ASSIGNMENT');
  if (collection === 'routes') {
    if (payload.stopIds?.some((stopId) => !sampleData.getById('stops', stopId))) throw problem(422, 'Every route stop must exist.', 'VALIDATION_ERROR');
    if (data.trips.some((trip) => String(trip.routeId) === String(recordId) && trip.status === 'ACTIVE')) throw problem(409, 'Do not modify a route during an active trip.', 'ACTIVE_ROUTE');
    if (payload.status === 'INACTIVE' && hasOpenTrip('routeId')) throw problem(409, 'Resolve open trips before deactivating the route.', 'OPEN_ASSIGNMENT');
  }
  if (collection === 'trips') {
    if (!['DRAFT', 'SCHEDULED'].includes(current.status)) throw problem(409, 'Only draft or scheduled trips can be edited.', 'TRIP_NOT_EDITABLE');
    sampleValidateAssignment({ busId: payload.busId || current.busId, driverId: payload.driverId || current.driverId, routeId: payload.routeId || current.routeId }, recordId);
  }
  Object.assign(current, structuredClone(payload));
  for (const field of ['busNumber', 'registrationNumber', 'employeeCode', 'code', 'tripNumber']) if (typeof current[field] === 'string') current[field] = current[field].toUpperCase();
  return structuredClone(current);
}

async function validateRouteStops(stopIds) {
  if (!Array.isArray(stopIds) || stopIds.length < 2 || new Set(stopIds.map(id)).size !== stopIds.length) throw problem(422, 'A route requires at least two different stops in travel order.', 'VALIDATION_ERROR');
  const count = await Stop.countDocuments({ _id: { $in: stopIds } });
  if (count !== stopIds.length) throw problem(422, 'Every route stop must exist.', 'VALIDATION_ERROR');
}

async function validateTripAssignment(input, omitId) {
  const [bus, driver, route] = await Promise.all([Bus.findById(input.busId), Driver.findById(input.driverId), Route.findById(input.routeId)]);
  if (!bus || bus.masterStatus !== 'AVAILABLE') throw problem(422, 'Choose an available bus.', 'INVALID_ASSIGNMENT');
  if (!driver || driver.status !== 'ACTIVE') throw problem(422, 'Choose an active driver.', 'INVALID_ASSIGNMENT');
  if (!route || route.status !== 'ACTIVE') throw problem(422, 'Choose an active route.', 'INVALID_ASSIGNMENT');
  const conflicts = await Trip.findOne({ _id: { $ne: omitId || null }, status: openTrip, $or: [{ busId: input.busId }, { driverId: input.driverId }] }).select('busId driverId').lean();
  if (conflicts) throw problem(409, 'Bus or driver already has a scheduled or active trip. Resolve the existing assignment first.', 'ASSIGNMENT_CONFLICT');
}

async function list(collection) {
  if (sampleMode) {
    const rows = sampleData.getSampleData()[collection];
    if (!rows) throw problem(404, 'Unknown collection.');
    const sorted = [...rows].sort((a, b) => new Date(b.scheduledAt || 0) - new Date(a.scheduledAt || 0));
    return structuredClone(sorted);
  }
  const Model = models[collection];
  if (!Model) throw problem(404, 'Unknown collection.');
  if (collection === 'trips') return Model.find().sort({ scheduledAt: -1, createdAt: -1 }).lean();
  return Model.find().sort({ createdAt: -1 }).lean();
}

async function get(collection, recordId) {
  if (sampleMode) {
    const record = sampleData.getById(collection, recordId);
    if (!record) throw problem(404, 'Record not found.', 'NOT_FOUND');
    return structuredClone(record);
  }
  const Model = models[collection];
  if (!Model) throw problem(404, 'Unknown collection.');
  const record = await Model.findById(recordId).lean();
  if (!record) throw problem(404, 'Record not found.', 'NOT_FOUND');
  return record;
}

async function create(collection, payload) {
  if (sampleMode) {
    if (collection === 'trips' && !['DRAFT', 'SCHEDULED'].includes(payload.status)) throw problem(422, 'Administrators can create only draft or scheduled trips.', 'INVALID_STATUS');
    return sampleCreate(collection, payload);
  }
  if (collection === 'routes') await validateRouteStops(payload.stopIds);
  if (collection === 'drivers') {
    const account = await User.findOne({ email: payload.email });
    if (account && account.role !== 'DRIVER') throw problem(409, 'This email belongs to a non-driver account.', 'EMAIL_ROLE_CONFLICT');
    if (account) payload = { ...payload, userId: account._id };
  }
  if (collection === 'trips') {
    if (!['DRAFT', 'SCHEDULED'].includes(payload.status)) throw problem(422, 'Administrators can create only draft or scheduled trips.', 'INVALID_STATUS');
    await validateTripAssignment(payload);
  }
  const Model = models[collection];
  if (!Model) throw problem(404, 'Unknown collection.');
  return new Model(payload).save();
}

async function update(collection, recordId, payload) {
  if (sampleMode) return sampleUpdate(collection, recordId, payload);
  const Model = models[collection];
  if (!Model) throw problem(404, 'Unknown collection.');
  const current = await Model.findById(recordId);
  if (!current) throw problem(404, 'Record not found.', 'NOT_FOUND');

  if (collection === 'buses' && payload.masterStatus && payload.masterStatus !== 'AVAILABLE' && await Trip.exists({ busId: recordId, status: openTrip })) {
    throw problem(409, 'Resolve this bus’s open trips before changing availability.', 'OPEN_ASSIGNMENT');
  }
  if (collection === 'drivers' && payload.status === 'INACTIVE' && await Trip.exists({ driverId: recordId, status: openTrip })) {
    throw problem(409, 'Resolve the driver’s open trips before deactivation.', 'OPEN_ASSIGNMENT');
  }
  if (collection === 'routes') {
    if (payload.stopIds) await validateRouteStops(payload.stopIds);
    if (await Trip.exists({ routeId: recordId, status: 'ACTIVE' })) throw problem(409, 'Do not modify a route during an active trip.', 'ACTIVE_ROUTE');
    if (payload.status === 'INACTIVE' && await Trip.exists({ routeId: recordId, status: openTrip })) throw problem(409, 'Resolve open trips before deactivating the route.', 'OPEN_ASSIGNMENT');
  }
  if (collection === 'drivers' && payload.email) {
    const account = await User.findOne({ email: payload.email });
    if (account && account.role !== 'DRIVER') throw problem(409, 'This email belongs to a non-driver account.', 'EMAIL_ROLE_CONFLICT');
    if (current.userId && String(current.userId) !== String(account?._id || '') && await Trip.exists({ driverId: recordId, status: openTrip })) {
      throw problem(409, 'Resolve the driver’s open trips before changing the linked driver account.', 'OPEN_ASSIGNMENT');
    }
    payload = { ...payload, userId: account?._id || null };
  }
  if (collection === 'trips') {
    if (!['DRAFT', 'SCHEDULED'].includes(current.status)) throw problem(409, 'Only draft or scheduled trips can be edited.', 'TRIP_NOT_EDITABLE');
    const next = { busId: payload.busId || current.busId, driverId: payload.driverId || current.driverId, routeId: payload.routeId || current.routeId };
    if (payload.status && !['DRAFT', 'SCHEDULED'].includes(payload.status)) throw problem(422, 'Administrators cannot start or end trips.', 'INVALID_STATUS');
    await validateTripAssignment(next, current._id);
  }
  Object.assign(current, payload);
  return current.save();
}

async function cancelTrip(recordId) {
  if (sampleMode) {
    const trip = sampleData.getById('trips', recordId);
    if (!trip) throw problem(404, 'Trip not found.', 'NOT_FOUND');
    if (!['DRAFT', 'SCHEDULED'].includes(trip.status)) throw problem(409, 'Only draft or scheduled trips can be cancelled.', 'TRIP_NOT_CANCELLABLE');
    trip.status = 'CANCELLED';
    return structuredClone(trip);
  }
  const trip = await Trip.findById(recordId);
  if (!trip) throw problem(404, 'Trip not found.', 'NOT_FOUND');
  if (!['DRAFT', 'SCHEDULED'].includes(trip.status)) throw problem(409, 'Only draft or scheduled trips can be cancelled.', 'TRIP_NOT_CANCELLABLE');
  trip.status = 'CANCELLED';
  return trip.save();
}

async function latestLocation(tripId) {
  if (sampleMode) {
    const trip = sampleData.getById('trips', tripId);
    if (!trip) throw problem(404, 'Trip not found.', 'NOT_FOUND');
    return structuredClone(trip.latestLocation || null);
  }
  if (!await Trip.exists({ _id: tripId })) throw problem(404, 'Trip not found.', 'NOT_FOUND');
  const item = await Location.findOne({ tripId }).sort({ recordedAt: -1, serverSequence: -1 }).lean();
  return item || null;
}

async function getTrip(tripId) {
  if (sampleMode) {
    const trip = sampleData.getById('trips', tripId);
    if (!trip) throw problem(404, 'Trip not found.', 'NOT_FOUND');
    return structuredClone({ ...trip, bus: sampleData.getById('buses', trip.busId), driver: sampleData.getById('drivers', trip.driverId), route: sampleData.getById('routes', trip.routeId), latestLocation: trip.latestLocation || undefined });
  }
  const trip = await Trip.findById(tripId).lean();
  if (!trip) throw problem(404, 'Trip not found.', 'NOT_FOUND');
  const [bus, driver, route, latest] = await Promise.all([Bus.findById(trip.busId).lean(), Driver.findById(trip.driverId).lean(), Route.findById(trip.routeId).lean(), Location.findOne({ tripId }).sort({ recordedAt: -1, serverSequence: -1 }).lean()]);
  return { ...trip, bus, driver, route, latestLocation: latest || undefined };
}

async function dashboard() {
  if (sampleMode) {
    const data = sampleData.getSampleData();
    return { totalBuses: data.buses.length, availableBuses: data.buses.filter((bus) => bus.masterStatus === 'AVAILABLE').length, totalDrivers: data.drivers.length, activeTrips: data.trips.filter((trip) => trip.status === 'ACTIVE').length, recentTrips: structuredClone([...data.trips].sort((a, b) => new Date(b.scheduledAt) - new Date(a.scheduledAt)).slice(0, 6)), tripExceptions: structuredClone(data.trips.filter((trip) => trip.status === 'CANCELLED').slice(0, 6)) };
  }
  const [totalBuses, availableBuses, totalDrivers, activeTrips, recentTrips, tripExceptions] = await Promise.all([
    Bus.countDocuments(), Bus.countDocuments({ masterStatus: 'AVAILABLE' }), Driver.countDocuments(), Trip.countDocuments({ status: 'ACTIVE' }), Trip.find().sort({ scheduledAt: -1, createdAt: -1 }).limit(6).lean(),
    Trip.find({ status: { $in: ['CANCELLED'] } }).sort({ updatedAt: -1 }).limit(6).lean()
  ]);
  return { totalBuses, availableBuses, totalDrivers, activeTrips, recentTrips, tripExceptions };
}

module.exports = { models, setSampleMode, list, get, create, update, cancelTrip, latestLocation, getTrip, dashboard };
