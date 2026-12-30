import type { Fleet } from '../types';
const key = 'buspulse.demo.fleet.v1';
export const seedFleet = (): Fleet => ({
  buses: [
    { id: 'b1', busNumber: 'BP-101', registrationNumber: 'KA 01 AB 1234', capacity: 42, masterStatus: 'AVAILABLE' },
    { id: 'b2', busNumber: 'BP-102', registrationNumber: 'KA 01 AB 1235', capacity: 48, masterStatus: 'AVAILABLE' },
    { id: 'b3', busNumber: 'BP-103', registrationNumber: 'KA 05 XY 2450', capacity: 40, masterStatus: 'MAINTENANCE' },
    { id: 'b4', busNumber: 'BP-104', registrationNumber: 'KA 03 CD 3821', capacity: 42, masterStatus: 'AVAILABLE' }
  ],
  drivers: [
    { id: 'd1', name: 'Ravi Kumar', email: 'ravi@example.test', phone: '9000000011', employeeCode: 'DRV-001', status: 'ACTIVE' },
    { id: 'd2', name: 'Priya Nair', email: 'priya@example.test', phone: '9000000012', employeeCode: 'DRV-002', status: 'ACTIVE' },
    { id: 'd3', name: 'Arjun Rao', email: 'arjun@example.test', phone: '9000000013', employeeCode: 'DRV-003', status: 'ACTIVE' }
  ],
  stops: [
    { id: 's1', name: 'Majestic', latitude: 12.9767, longitude: 77.5713 },
    { id: 's2', name: 'Cubbon Park', latitude: 12.9763, longitude: 77.5929 },
    { id: 's3', name: 'MG Road', latitude: 12.9756, longitude: 77.6069 },
    { id: 's4', name: 'Indiranagar', latitude: 12.9784, longitude: 77.6408 },
    { id: 's5', name: 'Koramangala', latitude: 12.9352, longitude: 77.6245 }
  ],
  routes: [
    { id: 'r1', code: 'R-01', name: 'Majestic – Indiranagar', stopIds: ['s1','s2','s3','s4'], status: 'ACTIVE' },
    { id: 'r2', code: 'R-02', name: 'MG Road – Koramangala', stopIds: ['s3','s5'], status: 'ACTIVE' }
  ],
  trips: [
    { id: 't1', tripNumber: 'TRP-001', busId: 'b1', driverId: 'd1', routeId: 'r1', scheduledAt: new Date().toISOString(), status: 'ACTIVE', latestLocation:{latitude:12.9763,longitude:77.5929,recordedAt:new Date().toISOString()} },
    { id: 't2', tripNumber: 'TRP-002', busId: 'b2', driverId: 'd2', routeId: 'r2', scheduledAt: new Date(Date.now()+3600000).toISOString(), status: 'SCHEDULED' }
  ]
});
export function readFleet(): Fleet {
  const stored = localStorage.getItem(key);
  if (stored) { try { return JSON.parse(stored) as Fleet; } catch { /* reset invalid demo data */ } }
  const data = seedFleet(); writeFleet(data); return data;
}
export function writeFleet(data: Fleet) { localStorage.setItem(key, JSON.stringify(data)); }
