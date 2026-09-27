import { z } from 'zod';

const flag = z
  .enum(['true', 'false'])
  .default('false')
  .transform((value) => value === 'true');

const schema = z
  .object({
    PORT: z.coerce.number().int().positive().default(4000),
    MONGO_URL: z.string().min(1),
    MONGO_DB: z.string().min(1).default('social'),
    JWT_SECRET: z.string().min(32, 'needs at least 32 characters'),
    AUTH_RATE_LIMIT: z.coerce.number().int().positive().default(10),
    WRITE_RATE_LIMIT: z.coerce.number().int().positive().default(30),
    COOKIE_SECURE: z
      .enum(['true', 'false'])
      .default('true')
      .transform((value) => value === 'true'),
    RUN_MIGRATIONS: flag,
    RUN_SEED: flag,
    SEED_PASSWORD: z.string().min(8, 'needs at least 8 characters').optional().or(z.literal('')),
    LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'silent']).default('info'),
    TRUST_PROXY: z.coerce.number().int().min(0).default(0),
    NODE_ENV: z.string().default('development'),
  })
  .refine((env) => !env.RUN_SEED || Boolean(env.SEED_PASSWORD), {
    path: ['SEED_PASSWORD'],
    message: 'is required when RUN_SEED is true',
  });

export type Env = z.infer<typeof schema>;

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const result = schema.safeParse(source);
  if (!result.success) {
    const names = result.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`);
    throw new Error(`Invalid environment. ${names.join('; ')}`);
  }
  return result.data;
}
