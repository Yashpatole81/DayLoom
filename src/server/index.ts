// Node.js + Hono REST API server entry point
import { serve } from '@hono/node-server';
import { createDatabase } from '@/db/client';
import { seedDatabase } from '@/db/seed';
import { createApp } from '@/server/app';

async function bootstrap() {
  const rawPort = process.env.PORT ?? '3001';
  const port = Number(rawPort);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid PORT "${rawPort}". Must be an integer between 1 and 65535.`);
  }

  const { db } = createDatabase();
  await seedDatabase(db);
  const app = createApp(db);

  console.log(`Dayloom Hono API listening on http://localhost:${port}`);
  serve({ fetch: app.fetch, port });
}

bootstrap().catch((err) => {
  console.error('Failed to start Dayloom API:', err);
  process.exit(1);
});
