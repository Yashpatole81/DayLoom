import { Hono } from 'hono';
import { getTodayISO } from '@/db/seed';
import { ok } from '@/lib/api-response';
import { createEventSchema, isoDateSchema, updateEventSchema } from '@/lib/validation';
import type { PlannerService } from '@/server/services/planner.service';

export function createPlannerRoutes(service: PlannerService) {
  const routes = new Hono();

  routes.get('/', async (c) => {
    const dateParam = c.req.query('date');
    const date = dateParam ? isoDateSchema.parse(dateParam) : getTodayISO();
    const data = await service.listByDate(date);
    return c.json(ok(data));
  });

  routes.post('/blocks', async (c) => {
    const body = await c.req.json();
    const input = createEventSchema.parse(body);
    const block = await service.create(input);
    return c.json(ok(block), 201);
  });

  routes.patch('/blocks/:id', async (c) => {
    const body = await c.req.json();
    const input = updateEventSchema.parse(body);
    const block = await service.update(c.req.param('id'), input);
    return c.json(ok(block));
  });

  routes.delete('/blocks/:id', async (c) => {
    const result = await service.remove(c.req.param('id'));
    return c.json(ok(result));
  });

  return routes;
}
