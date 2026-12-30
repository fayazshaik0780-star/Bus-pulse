import type { Fleet, Trip, Stop } from '../types';
export function validateStop(stop:Stop){if(!stop.name.trim()||!Number.isFinite(stop.latitude)||!Number.isFinite(stop.longitude)||Math.abs(stop.latitude)>90||Math.abs(stop.longitude)>180)throw new Error('Enter a name and valid latitude (-90 to 90) and longitude (-180 to 180).')}
export function validateTrip(t:Trip,fleet:Fleet) {
  if(!t.tripNumber.trim()||!Number.isFinite(Date.parse(t.scheduledAt)))throw new Error('Trip number and a valid departure time are required.');
  if(!fleet.buses.some(b=>b.id===t.busId&&b.masterStatus==='AVAILABLE'))throw new Error('Choose an available bus.');
  if(!fleet.drivers.some(d=>d.id===t.driverId&&d.status==='ACTIVE'))throw new Error('Choose an active driver.');
  if(!fleet.routes.some(r=>r.id===t.routeId&&r.status==='ACTIVE'))throw new Error('Choose an active route.');
  if(fleet.trips.some(x=>x.id!==t.id&&['SCHEDULED','ACTIVE'].includes(x.status)&&(x.busId===t.busId||x.driverId===t.driverId)))throw new Error('Bus or driver already has a scheduled or active trip. Resolve the existing assignment first.');
}
