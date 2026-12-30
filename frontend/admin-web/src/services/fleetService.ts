import type { Collection, Fleet, PublicTrip, Trip, Location } from '../types';
import { api, isDemo, unwrap } from './api';
import { readFleet,writeFleet } from './demoStore';
import { validateStop,validateTrip } from '../utils/validation';
function normalize<T>(value:T):T {
  if(Array.isArray(value))return value.map(normalize) as T;
  if(value && typeof value==='object') {
    const obj=value as Record<string,unknown>;
    return {...Object.fromEntries(Object.entries(obj).map(([k,v])=>[k,normalize(v)])),...(obj._id&&!obj.id?{id:String(obj._id)}:{})} as T;
  } return value;
}
export async function getFleet():Promise<Fleet> {
  if(isDemo)return readFleet();
  const names:Collection[]=['buses','drivers','stops','routes','trips'];
  const data=await Promise.all(names.map(async name=>normalize(unwrap(await api.get('/'+name)))));
  return Object.fromEntries(names.map((name,i)=>[name,data[i]])) as unknown as Fleet;
}
export async function saveRecord<K extends Collection>(collection:K,record:Fleet[K][number],editing:boolean) {
  if(!isDemo) {
    const {id,...payload}=record;
    await (editing?api.patch('/'+collection+'/'+encodeURIComponent(id),payload):api.post('/'+collection,payload));return;
  }
  const data=readFleet();
  const list=data[collection] as Array<Fleet[Collection][number]>;
  const duplicate=(key:string)=>list.some(x=>x.id!==record.id&&String((x as unknown as Record<string,unknown>)[key]).trim().toLowerCase()===String((record as unknown as Record<string,unknown>)[key]).trim().toLowerCase());
  if(collection==='buses'){
    const bus=record as Fleet['buses'][number];
    if(!bus.busNumber.trim()||!bus.registrationNumber.trim()||!Number.isInteger(bus.capacity)||bus.capacity<1)throw new Error('Bus number, registration and positive capacity are required.');
    if(duplicate('busNumber')||duplicate('registrationNumber'))throw new Error('Bus number or registration already exists.');
    if(bus.masterStatus!=='AVAILABLE'&&data.trips.some(t=>t.busId===bus.id&&['SCHEDULED','ACTIVE'].includes(t.status)))throw new Error('Resolve this bus’s open trips before changing availability.');
  }
  if(collection==='drivers'){
    const driver=record as Fleet['drivers'][number];
    if(!driver.name.trim()||!driver.employeeCode.trim()||!/^\S+@\S+\.\S+$/.test(driver.email)||!/^\+?[\d\s-]{10,15}$/.test(driver.phone))throw new Error('Enter valid name, employee code, email and phone.');
    if(duplicate('employeeCode')||duplicate('email'))throw new Error('Driver code or email already exists.');
    if(driver.status==='INACTIVE'&&data.trips.some(t=>t.driverId===driver.id&&['SCHEDULED','ACTIVE'].includes(t.status)))throw new Error('Resolve the driver’s open trips before deactivation.');
  }
  if(collection==='stops')validateStop(record as Fleet['stops'][number]);
  if(collection==='routes'){
    const route=record as Fleet['routes'][number];if(!route.name.trim()||!route.code.trim()||route.stopIds.length<2||new Set(route.stopIds).size!==route.stopIds.length||route.stopIds.some(s=>!data.stops.some(stop=>stop.id===s)))throw new Error('Enter a route name/code and at least two different valid stops.');
    if(duplicate('code'))throw new Error('Route code already exists.');
    if(route.status==='INACTIVE'&&data.trips.some(t=>t.routeId===route.id&&['SCHEDULED','ACTIVE'].includes(t.status)))throw new Error('Resolve open trips before deactivating the route.');
    if(editing&&data.trips.some(t=>t.routeId===route.id&&t.status==='ACTIVE'))throw new Error('Do not modify a route during an active trip.');
  }
  if(collection==='trips'){
    const trip=record as Trip,existing=data.trips.find(t=>t.id===trip.id);
    if(existing&&!['DRAFT','SCHEDULED'].includes(existing.status))throw new Error('Only draft or scheduled trips can be edited.');
    if(!['DRAFT','SCHEDULED'].includes(trip.status))throw new Error('Administrators cannot start or end trips.');
    if(duplicate('tripNumber'))throw new Error('Trip number already exists.');
    validateTrip(trip,data);
  }
  if(editing){const index=list.findIndex(x=>x.id===record.id);if(index<0)throw new Error('Record no longer exists.');list[index]=record;}
  else list.push(record);
  writeFleet(data);
}
export async function cancelTrip(id:string) {
  if(!isDemo){await api.post('/trips/'+encodeURIComponent(id)+'/cancel');return}
  const data=readFleet(),trip=data.trips.find(t=>t.id===id);if(!trip||!['DRAFT','SCHEDULED'].includes(trip.status))throw new Error('Only draft or scheduled trips can be cancelled.');
  trip.status='CANCELLED';writeFleet(data);
}
export async function getLatestLocation(id:string):Promise<Location|undefined>{
  if(isDemo)return readFleet().trips.find(t=>t.id===id)?.latestLocation;
  return unwrap<Location|undefined>(await api.get('/trips/'+encodeURIComponent(id)+'/location/latest'));
}
export async function publicTrips():Promise<PublicTrip[]> {
  if(!isDemo){return normalize(unwrap<PublicTrip[]>(await api.get('/public/buses')))}
  const data=readFleet();
  return data.trips.filter(t=>t.status==='ACTIVE').map(t=>({id:t.id,busNumber:data.buses.find(b=>b.id===t.busId)?.busNumber||'Bus',routeName:data.routes.find(r=>r.id===t.routeId)?.name||'Route',stops:(data.routes.find(r=>r.id===t.routeId)?.stopIds||[]).map(id=>data.stops.find(s=>s.id===id)!).filter(Boolean),status:t.status,latestLocation:t.latestLocation}));
}
export async function getPublicTrip(id:string):Promise<PublicTrip|undefined>{if(isDemo)return (await publicTrips()).find(t=>t.id===id);return normalize(unwrap<PublicTrip>(await api.get('/public/trips/'+encodeURIComponent(id))))}
