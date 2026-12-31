const dotenv = require('dotenv');
const { z } = require('zod');

dotenv.config();

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATA_MODE: z.enum(['mongo', 'sample']).default('mongo'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5001),
  MONGODB_URI: z.string().optional(),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_EXPIRES_IN: z.string().default('15m'),
  REFRESH_TOKEN_DAYS: z.coerce.number().int().min(1).max(90).default(14),
  COOKIE_SECURE: z.enum(['true', 'false']).default('false'),
  ADMIN_ORIGINS: z.string().default('http://127.0.0.1:5173,http://localhost:5173'),
  BCRYPT_ROUNDS: z.coerce.number().int().min(10).max(15).default(12),
  SAMPLE_ADMIN_EMAIL: z.string().email().transform((value) => value.toLowerCase()).optional(),
  SAMPLE_ADMIN_PASSWORD: z.string().min(12).optional()
});

function getEnv(source = process.env) {
  const parsed = schema.safeParse(source);
  if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; ');
    throw new Error(`Invalid backend configuration: ${details}`);
  }
  const required = [];
  if (parsed.data.DATA_MODE === 'mongo' && !parsed.data.MONGODB_URI?.trim()) required.push('MONGODB_URI is required when DATA_MODE=mongo');
  if (parsed.data.DATA_MODE === 'sample' && !parsed.data.SAMPLE_ADMIN_EMAIL) required.push('SAMPLE_ADMIN_EMAIL is required when DATA_MODE=sample');
  if (parsed.data.DATA_MODE === 'sample' && !parsed.data.SAMPLE_ADMIN_PASSWORD) required.push('SAMPLE_ADMIN_PASSWORD (12+ characters) is required when DATA_MODE=sample');
  if (required.length) throw new Error(`Invalid backend configuration: ${required.join('; ')}`);
  return { ...parsed.data, adminOrigins: parsed.data.ADMIN_ORIGINS.split(',').map((v) => v.trim()).filter(Boolean) };
}

module.exports = { getEnv };
