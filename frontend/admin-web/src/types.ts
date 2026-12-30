export type Role = 'ADMIN' | 'DRIVER' | 'PASSENGER';
export interface User { id: string; name: string; email: string; role: Role; region?: string; isActive?: boolean }
export type BusStatus = 'AVAILABLE' | 'MAINTENANCE' | 'INACTIVE';
export interface Bus { id: string; busNumber: string; registrationNumber: string; capacity: number; masterStatus: BusStatus }
export interface Driver { id: string; name: string; email: string; phone: string; employeeCode: string; status: 'ACTIVE' | 'INACTIVE' }
export interface Stop { id: string; name: string; latitude: number; longitude: number }
export interface Route { id: string; code: string; name: string; stopIds: string[]; status: 'ACTIVE' | 'INACTIVE' }
export type TripStatus = 'DRAFT' | 'SCHEDULED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
export interface Location { latitude: number; longitude: number; recordedAt: string }
export interface Trip { id: string; tripNumber: string; busId: string; driverId: string; routeId: string; scheduledAt: string; status: TripStatus; latestLocation?: Location }
export interface Fleet { buses: Bus[]; drivers: Driver[]; stops: Stop[]; routes: Route[]; trips: Trip[] }
export interface PublicTrip { id: string; busNumber: string; routeName: string; stops: Stop[]; status: TripStatus; latestLocation?: Location }
export type Collection = keyof Fleet;
