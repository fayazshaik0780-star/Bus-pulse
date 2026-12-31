const crypto = require('node:crypto');

const SAMPLE_ADMIN_ID = '000000000000000000000001';
const ids = {
  bus1: '100000000000000000000001', bus2: '100000000000000000000002', bus3: '100000000000000000000003',
  driver1: '200000000000000000000001', driver2: '200000000000000000000002', driver3: '200000000000000000000003',
  stop1: '300000000000000000000001', stop2: '300000000000000000000002', stop3: '300000000000000000000003', stop4: '300000000000000000000004',
  route1: '400000000000000000000001', route2: '400000000000000000000002', trip1: '500000000000000000000001', trip2: '500000000000000000000002'
};

function initialState() {
  const now = Date.now();
  return {
    buses: [
      { _id: ids.bus1, busNumber: 'BP-S501', registrationNumber: 'SAMPLE-501', capacity: 40, masterStatus: 'AVAILABLE' },
      { _id: ids.bus2, busNumber: 'BP-S502', registrationNumber: 'SAMPLE-502', capacity: 32, masterStatus: 'AVAILABLE' },
      { _id: ids.bus3, busNumber: 'BP-S503', registrationNumber: 'SAMPLE-503', capacity: 28, masterStatus: 'MAINTENANCE' }
    ],
    drivers: [
      { _id: ids.driver1, name: 'Sample Driver A', email: 'driver.a@example.test', phone: '9000000001', employeeCode: 'SAMPLE-D01', status: 'ACTIVE' },
      { _id: ids.driver2, name: 'Sample Driver B', email: 'driver.b@example.test', phone: '9000000002', employeeCode: 'SAMPLE-D02', status: 'ACTIVE' },
      { _id: ids.driver3, name: 'Sample Driver C', email: 'driver.c@example.test', phone: '9000000003', employeeCode: 'SAMPLE-D03', status: 'INACTIVE' }
    ],
    stops: [
      { _id: ids.stop1, name: 'Sample Central', latitude: 12.9716, longitude: 77.5946 },
      { _id: ids.stop2, name: 'Sample Park', latitude: 12.9760, longitude: 77.6000 },
      { _id: ids.stop3, name: 'Sample Market', latitude: 12.9820, longitude: 77.6100 },
      { _id: ids.stop4, name: 'Sample East', latitude: 12.9850, longitude: 77.6250 }
    ],
    routes: [
      { _id: ids.route1, code: 'S-R01', name: 'Sample Central to Sample East', stopIds: [ids.stop1, ids.stop2, ids.stop4], status: 'ACTIVE' },
      { _id: ids.route2, code: 'S-R02', name: 'Sample Park to Sample Market', stopIds: [ids.stop2, ids.stop3], status: 'ACTIVE' }
    ],
    trips: [
      { _id: ids.trip1, tripNumber: 'S-TRIP-001', busId: ids.bus1, driverId: ids.driver1, routeId: ids.route1, scheduledAt: new Date(now - 20 * 60000), status: 'ACTIVE', actualStartAt: new Date(now - 20 * 60000), locationSequence: 1, latestLocation: { latitude: 12.9760, longitude: 77.6000, recordedAt: new Date(now - 2 * 60000).toISOString(), serverSequence: 1 } },
      { _id: ids.trip2, tripNumber: 'S-TRIP-002', busId: ids.bus2, driverId: ids.driver2, routeId: ids.route2, scheduledAt: new Date(now + 60 * 60000), status: 'SCHEDULED', locationSequence: 0 }
    ]
  };
}

let state = initialState();
function resetSampleData() { state = initialState(); }
function getSampleData() { return state; }
function getById(collection, id) { return state[collection]?.find((record) => String(record._id) === String(id)) || null; }
function createId() { return crypto.randomBytes(12).toString('hex'); }
function asPublicTrip(trip) {
  const bus = getById('buses', trip.busId);
  const route = getById('routes', trip.routeId);
  if (!bus || bus.masterStatus !== 'AVAILABLE' || !route || route.status !== 'ACTIVE') return null;
  return { id: trip._id, busNumber: bus.busNumber, routeName: route.name, stops: route.stopIds.map((id) => getById('stops', id)).filter(Boolean), status: trip.status, latestLocation: trip.latestLocation };
}
function publicTrips() { return state.trips.filter((trip) => trip.status === 'ACTIVE').map(asPublicTrip).filter(Boolean); }
function publicTrip(id) { const trip = getById('trips', id); return trip?.status === 'ACTIVE' ? asPublicTrip(trip) : null; }

module.exports = { SAMPLE_ADMIN_ID, initialState, resetSampleData, getSampleData, getById, createId, publicTrips, publicTrip };
