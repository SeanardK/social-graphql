import { pino } from 'pino';
import { createApp } from './app.js';
import { loadEnv } from './shared/config/env.js';
import { ensureIndexes } from './shared/db/indexes.js';
import { connectMongo } from './shared/db/mongo.js';
import { seedDemoData } from './shared/db/seed.js';

const env = loadEnv();
const logger = pino({ level: env.LOG_LEVEL });
const { client, db } = await connectMongo(env.MONGO_URL, env.MONGO_DB);
if (env.RUN_MIGRATIONS) await ensureIndexes(db);
if (env.RUN_SEED && (await seedDemoData(db, env.SEED_PASSWORD!))) logger.info('demo data added');

const app = await createApp({ env, db, logger });
const server = app.express.listen(env.PORT, () => logger.info({ port: env.PORT }, 'listening'));

function shutdown(signal: string) {
  logger.info({ signal }, 'shutting down');
  server.close(async () => {
    await app.stop();
    await client.close();
    process.exit(0);
  });
}

process.once('SIGTERM', () => shutdown('SIGTERM'));
process.once('SIGINT', () => shutdown('SIGINT'));
