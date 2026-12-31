const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { createApp } = require('../../src/app');

const env = {
  DATA_MODE: 'sample',
  JWT_SECRET: 'test-only-secret-key-with-more-than-thirty-two-characters',
  JWT_EXPIRES_IN: '15m',
  REFRESH_TOKEN_DAYS: 14,
  COOKIE_SECURE: 'false',
  BCRYPT_ROUNDS: 10,
  SAMPLE_ADMIN_EMAIL: 'admin@sample.buspulse.local',
  SAMPLE_ADMIN_PASSWORD: 'LocalSampleAdmin@12345',
  adminOrigins: ['http://127.0.0.1:5173']
};

test('sample mode serves Admin fleet, dashboard, trip detail, public data, and CRUD without MongoDB', async () => {
  const app = createApp(env);
  const login = await request(app).post('/api/auth/login').send({ email: env.SAMPLE_ADMIN_EMAIL, password: env.SAMPLE_ADMIN_PASSWORD }).expect(200);
  const token = login.body.data.accessToken;
  const admin = {
    get: (path) => request(app).get(path).set('Authorization', `Bearer ${token}`),
    post: (path) => request(app).post(path).set('Authorization', `Bearer ${token}`),
    patch: (path) => request(app).patch(path).set('Authorization', `Bearer ${token}`)
  };

  const buses = await admin.get('/api/buses').expect(200);
  assert.equal(buses.body.data.length, 3);
  assert.equal((await admin.get('/api/drivers')).body.data.length, 3);
  assert.equal((await admin.get('/api/routes')).body.data.length, 2);
  assert.equal((await admin.get('/api/stops')).body.data.length, 4);
  assert.equal((await admin.get('/api/trips')).body.data.length, 2);
  assert.equal((await admin.get('/api/admin/dashboard')).body.data.activeTrips, 1);
  assert.equal((await admin.get('/api/trips/500000000000000000000001/location/latest')).body.data.serverSequence, 1);
  assert.equal((await request(app).get('/api/public/buses')).body.data.length, 1);

  const created = await admin.post('/api/buses').send({ busNumber: 'bp-s504', registrationNumber: 'sample-504', capacity: 36, masterStatus: 'AVAILABLE' }).expect(201);
  assert.equal(created.body.data.busNumber, 'BP-S504');
  await admin.post('/api/buses').send({ busNumber: 'BP-S504', registrationNumber: 'SAMPLE-DUP', capacity: 36, masterStatus: 'AVAILABLE' }).expect(409);

  const driver = await admin.post('/api/drivers').send({ name: 'Sample Driver D', email: 'driver.d@example.test', phone: '9000000004', employeeCode: 'SAMPLE-D04', status: 'ACTIVE' }).expect(201);
  const stop = await admin.post('/api/stops').send({ name: 'Sample West', latitude: 12.99, longitude: 77.58 }).expect(201);
  const route = await admin.post('/api/routes').send({ code: 'S-R03', name: 'Sample West Loop', stopIds: [stop.body.data._id, '300000000000000000000001'], status: 'ACTIVE' }).expect(201);
  const trip = await admin.post('/api/trips').send({ tripNumber: 'S-TRIP-003', busId: created.body.data._id, driverId: driver.body.data._id, routeId: route.body.data._id, scheduledAt: new Date(Date.now() + 3600000).toISOString(), status: 'SCHEDULED' }).expect(201);
  assert.equal((await admin.get(`/api/trips/${trip.body.data._id}`)).body.data.driver.name, 'Sample Driver D');
  await admin.patch(`/api/trips/${trip.body.data._id}`).send({ scheduledAt: new Date(Date.now() + 7200000).toISOString() }).expect(200);
  await admin.post(`/api/trips/${trip.body.data._id}/cancel`).expect(200);
  await admin.post('/api/trips').send({ tripNumber: 'S-TRIP-CONFLICT', busId: '100000000000000000000002', driverId: '200000000000000000000002', routeId: '400000000000000000000002', scheduledAt: new Date(Date.now() + 3600000).toISOString(), status: 'SCHEDULED' }).expect(409);
});

test('sample auth supports refresh rotation and rejects invalid credentials', async () => {
  const app = createApp(env);
  await request(app).post('/api/auth/login').send({ email: env.SAMPLE_ADMIN_EMAIL, password: 'wrong sample password' }).expect(401);
  const login = await request(app).post('/api/auth/login').send({ email: env.SAMPLE_ADMIN_EMAIL, password: env.SAMPLE_ADMIN_PASSWORD }).expect(200);
  const oldCookie = login.headers['set-cookie'][0];
  const refresh = await request(app).post('/api/auth/refresh').set('Cookie', oldCookie).expect(200);
  assert.ok(refresh.body.data.accessToken);
  await request(app).post('/api/auth/refresh').set('Cookie', oldCookie).expect(401);
});
