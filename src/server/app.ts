// Testable Hono application factory wiring repositories -> services -> REST routes
import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { cors } from 'hono/cors';
import { secureHeaders } from 'hono/secure-headers';
import type { DayloomDB } from '@/db/client';
import { fail, ok } from '@/lib/api-response';
import { handleError } from '@/server/middleware/error-handler';
import { HabitRepository } from '@/server/repositories/habit.repository';
import { NoteRepository } from '@/server/repositories/note.repository';
import { PlannerRepository } from '@/server/repositories/planner.repository';
import { TaskRepository } from '@/server/repositories/task.repository';
import { HabitService } from '@/server/services/habit.service';
import { InsightsService } from '@/server/services/insights.service';
import { PlannerService } from '@/server/services/planner.service';
import { TaskService } from '@/server/services/task.service';
import { createHabitRoutes } from '@/server/routes/habits.routes';
import { createDashboardRoutes, createInsightsRoutes, createNoteRoutes } from '@/server/routes/insights.routes';
import { createPlannerRoutes } from '@/server/routes/planner.routes';
import { createTaskRoutes } from '@/server/routes/tasks.routes';

const DEFAULT_ALLOWED_ORIGINS = [
  'http://localhost:8081',
  'http://127.0.0.1:8081',
  'http://localhost:19006',
  'http://127.0.0.1:19006',
];
const MAX_BODY_BYTES = 256 * 1024;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 120;

function getAllowedOrigins(): string[] {
  const configured = process.env.ALLOWED_ORIGINS?.split(',').map((s: string) => s.trim()).filter(Boolean);
  return configured && configured.length > 0 ? configured : DEFAULT_ALLOWED_ORIGINS;
}

function createRateLimiter() {
  const buckets = new Map<string, { count: number; resetAt: number }>();
  return async (c: Parameters<Parameters<Hono['use']>[1]>[0], next: () => Promise<void>) => {
    const now = Date.now();
    const key = c.req.header('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
    const current = buckets.get(key);
    if (!current || current.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
      // Bound map size to prevent unbounded memory growth under spoofed IP traffic
      if (buckets.size > 5000) {
        for (const [k, v] of buckets) {
          if (v.resetAt <= now) buckets.delete(k);
        }
      }
    } else if (current.count >= RATE_LIMIT_MAX_REQUESTS) {
      c.header('Retry-After', String(Math.ceil((current.resetAt - now) / 1000)));
      return c.json(fail('Too many requests, please slow down.'), 429);
    } else {
      current.count += 1;
    }
    await next();
  };
}

export function createApp(db: DayloomDB) {
  const app = new Hono();
  const allowedOrigins = getAllowedOrigins();

  app.use('/api/*', secureHeaders());
  app.use(
    '/api/*',
    cors({
      origin: (origin) => {
        if (!origin) return undefined;
        return allowedOrigins.includes(origin) ? origin : undefined;
      },
      allowMethods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
      allowHeaders: ['Content-Type', 'Authorization'],
      maxAge: 600,
    })
  );
  app.use(
    '/api/*',
    bodyLimit({
      maxSize: MAX_BODY_BYTES,
      onError: (c) => c.json(fail('Request payload too large'), 413),
    })
  );
  app.use('/api/*', createRateLimiter());
  app.onError(handleError);

  const taskRepo = new TaskRepository(db);
  const habitRepo = new HabitRepository(db);
  const plannerRepo = new PlannerRepository(db);
  const noteRepo = new NoteRepository(db);

  const taskService = new TaskService(taskRepo);
  const habitService = new HabitService(habitRepo);
  const plannerService = new PlannerService(plannerRepo, taskRepo, habitRepo);
  const insightsService = new InsightsService(taskRepo, habitRepo, plannerRepo, noteRepo);

  app.get('/api/health', (c) =>
    c.json(
      ok({
        service: 'dayloom-api',
        version: '1.0.0',
        stack: 'Node.js + Hono + SQLite + Drizzle ORM + Zod',
        cloudSync: 'future-feature',
        timestamp: new Date().toISOString(),
      })
    )
  );

  app.route('/api/v1/dashboard', createDashboardRoutes(insightsService));
  app.route('/api/v1/tasks', createTaskRoutes(taskService));
  app.route('/api/v1/habits', createHabitRoutes(habitService));
  app.route('/api/v1/planner', createPlannerRoutes(plannerService));
  app.route('/api/v1/insights', createInsightsRoutes(insightsService));
  app.route('/api/v1/notes', createNoteRoutes(noteRepo));

  return app;
}
