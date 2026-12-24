import { Hono } from 'hono';
import { getTodayISO } from '@/db/seed';
import { ok } from '@/lib/api-response';
import { createHabitSchema, isoDateSchema, toggleHabitSchema, updateHabitSchema } from '@/lib/validation';
import type { HabitService } from '@/server/services/habit.service';

export function createHabitRoutes(service: HabitService) {
  const routes = new Hono();

  routes.get('/', async (c) => {
    const dateParam = c.req.query('date');
    const refDate = dateParam ? isoDateSchema.parse(dateParam) : getTodayISO();
    const habits = await service.list(refDate);
    return c.json(ok(habits));
  });

  routes.get('/:id', async (c) => {
    const dateParam = c.req.query('date');
    const refDate = dateParam ? isoDateSchema.parse(dateParam) : getTodayISO();
    const habit = await service.getById(c.req.param('id'), refDate);
    return c.json(ok(habit));
  });

  routes.post('/', async (c) => {
    const body = await c.req.json();
    const input = createHabitSchema.parse(body);
    const habit = await service.create(input);
    return c.json(ok(habit), 201);
  });

  routes.patch('/:id', async (c) => {
    const body = await c.req.json();
    const input = updateHabitSchema.parse(body);
    const habit = await service.update(c.req.param('id'), input);
    return c.json(ok(habit));
  });

  routes.delete('/:id', async (c) => {
    const result = await service.remove(c.req.param('id'));
    return c.json(ok(result));
  });

  routes.post('/:id/toggle', async (c) => {
    const body = await c.req.json();
    const { date, note } = toggleHabitSchema.parse(body);
    const habit = await service.toggle(c.req.param('id'), date, note);
    return c.json(ok(habit));
  });

  return routes;
}
