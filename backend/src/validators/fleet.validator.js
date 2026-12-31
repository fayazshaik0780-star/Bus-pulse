const { z } = require('zod');

const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid resource identifier.');
const bus = z.object({ busNumber: z.string().trim().min(1).max(30), registrationNumber: z.string().trim().min(1).max(30), capacity: z.number().int().min(1).max(500), masterStatus: z.enum(['AVAILABLE', 'MAINTENANCE', 'INACTIVE']) }).strict();
const driver = z.object({ name: z.string().trim().min(2).max(100), email: z.string().trim().email().max(254).transform((v) => v.toLowerCase()), phone: z.string().trim().regex(/^\+?[\d\s-]{10,15}$/), employeeCode: z.string().trim().min(1).max(30), status: z.enum(['ACTIVE', 'INACTIVE']) }).strict();
const stop = z.object({ name: z.string().trim().min(2).max(120), latitude: z.number().finite().min(-90).max(90), longitude: z.number().finite().min(-180).max(180) }).strict();
const route = z.object({ code: z.string().trim().min(1).max(30), name: z.string().trim().min(2).max(160), stopIds: z.array(objectId).min(2).refine((v) => new Set(v).size === v.length, 'Stops must be unique.'), status: z.enum(['ACTIVE', 'INACTIVE']) }).strict();
const trip = z.object({ tripNumber: z.string().trim().min(1).max(40), busId: objectId, driverId: objectId, routeId: objectId, scheduledAt: z.string().datetime({ offset: true }).or(z.date()).transform((v) => new Date(v)), status: z.enum(['DRAFT', 'SCHEDULED']) }).strict();

const schemas = { buses: bus, drivers: driver, stops: stop, routes: route, trips: trip };
const patchSchemas = Object.fromEntries(Object.entries(schemas).map(([key, schema]) => [key, schema.partial().strict()]));

function parse(collection, body, partial = false) {
  const schema = (partial ? patchSchemas : schemas)[collection];
  if (!schema) return { success: false, error: { issues: [{ message: 'Unknown collection.' }] } };
  return schema.safeParse(body);
}

module.exports = { objectId, schemas, patchSchemas, parse };
