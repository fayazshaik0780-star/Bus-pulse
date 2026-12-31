const { z } = require('zod');
const locationSchema = z.object({
  latitude: z.number().finite().min(-90).max(90),
  longitude: z.number().finite().min(-180).max(180),
  accuracy: z.number().finite().min(0).max(10000).optional(),
  recordedAt: z.string().datetime({ offset: true })
}).strict().refine((value) => Date.parse(value.recordedAt) <= Date.now() + 60000, { message: 'Location timestamp cannot be in the future.' });
module.exports = { locationSchema };
