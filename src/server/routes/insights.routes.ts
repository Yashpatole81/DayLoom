import { Hono } from 'hono';
import { getTodayISO } from '@/db/seed';
import { ok } from '@/lib/api-response';
import { insightsQuerySchema, isoDateSchema, upsertDailyNoteSchema } from '@/lib/validation';
import { NotFoundError } from '@/lib/errors';
import type { InsightsService } from '@/server/services/insights.service';
import type { NoteRepository } from '@/server/repositories/note.repository';

export function createInsightsRoutes(insightsService: InsightsService) {
  const routes = new Hono();

  routes.get('/', async (c) => {
    const query = insightsQuerySchema.parse(c.req.query());
    const data = await insightsService.getInsights(query.period, query.date ?? getTodayISO());
    return c.json(ok(data));
  });

  return routes;
}

export function createDashboardRoutes(insightsService: InsightsService) {
  const routes = new Hono();

  routes.get('/', async (c) => {
    const dateParam = c.req.query('date');
    const date = dateParam ? isoDateSchema.parse(dateParam) : getTodayISO();
    const data = await insightsService.getDashboard(date);
    return c.json(ok(data));
  });

  return routes;
}

export function createNoteRoutes(noteRepo: NoteRepository) {
  const routes = new Hono();

  routes.get('/:date', async (c) => {
    const date = isoDateSchema.parse(c.req.param('date'));
    const note = await noteRepo.findByDate(date);
    if (!note) throw new NotFoundError('Daily note', date);
    return c.json(ok(note));
  });

  routes.put('/:date', async (c) => {
    const date = isoDateSchema.parse(c.req.param('date'));
    const body = await c.req.json();
    const input = upsertDailyNoteSchema.parse(body);
    const note = await noteRepo.upsert(date, input);
    return c.json(ok(note));
  });

  return routes;
}
