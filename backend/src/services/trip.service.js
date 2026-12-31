const fleet = require('./fleet.service');
const Trip = require('../models/Trip');
const Driver = require('../models/DriverProfile');

async function transition(id, userId, action) {
  const driver = await Driver.findOne({ userId, status: 'ACTIVE' }).select('_id');
  if (!driver) { const error = new Error('Active driver profile not found.'); error.status = 404; throw error; }
  const starting = action === 'start';
  const expectedStatus = starting ? 'SCHEDULED' : 'ACTIVE';
  const now = new Date();
  const fields = starting ? { status: 'ACTIVE', actualStartAt: now } : { status: 'COMPLETED', actualEndAt: now };
  const trip = await Trip.findOneAndUpdate(
    { _id: id, driverId: driver._id, status: expectedStatus },
    { $set: fields },
    { new: true, runValidators: true }
  );
  if (trip) return trip;

  const current = await Trip.findById(id).select('driverId status');
  if (!current) { const error = new Error('Trip not found.'); error.status = 404; throw error; }
  if (String(current.driverId) !== String(driver._id)) { const error = new Error('This trip is not assigned to the authenticated driver.'); error.status = 403; throw error; }
  const error = new Error(starting ? 'Only scheduled trips can be started.' : 'Only active trips can be ended.');
  error.status = 409;
  throw error;
}

module.exports = {
  list: () => fleet.list('trips'),
  create: (payload) => fleet.create('trips', payload),
  update: (id, payload) => fleet.update('trips', id, payload),
  cancel: (id) => fleet.cancelTrip(id),
  get: (id) => fleet.getTrip(id),
  latestLocation: (id) => fleet.latestLocation(id),
  start: (id, userId) => transition(id, userId, 'start'),
  end: (id, userId) => transition(id, userId, 'end')
};
