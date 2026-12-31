const test = require('node:test');
const assert = require('node:assert/strict');
const { parse } = require('../../src/validators/fleet.validator');
const { registerTripSocket } = require('../../src/sockets/trip.socket');

const id = '507f1f77bcf86cd799439011';
test('trip validator matches Admin frontend fields and rejects invalid status or ids', () => {
  const trip = { tripNumber: 'TRP-001', busId: id, driverId: id, routeId: id, scheduledAt: '2026-12-30T10:00:00.000Z', status: 'SCHEDULED' };
  assert.equal(parse('trips', trip).success, true);
  assert.equal(parse('trips', { ...trip, status: 'ACTIVE' }).success, false);
  assert.equal(parse('trips', { ...trip, busId: 'bad' }).success, false);
});

test('tracking socket accepts only valid room ids and uses frontend event names', async () => {
  let handler;
  const io = { on: (name, callback) => { assert.equal(name, 'connection'); handler = callback; } };
  registerTripSocket(io);
  const events = {};
  const rooms = new Set();
  handler({ on: (name, callback) => { events[name] = callback; }, join: async (room) => rooms.add(room), leave: async (room) => rooms.delete(room) });
  await new Promise((resolve) => events['tracking:join']({ tripId: 'invalid' }, (result) => { assert.equal(result.success, false); resolve(); }));
  await new Promise((resolve) => events['tracking:leave']({ tripId: id }, (result) => { assert.equal(result.success, true); resolve(); }));
});
