import { Hono } from 'hono';
import { ok } from '@/lib/api-response';
import { createSubtaskSchema, createTaskSchema, taskQuerySchema, updateSubtaskSchema, updateTaskSchema } from '@/lib/validation';
import type { TaskService } from '@/server/services/task.service';

export function createTaskRoutes(service: TaskService) {
  const routes = new Hono();

  routes.get('/', async (c) => {
    const query = taskQuerySchema.parse(c.req.query());
    const { items, total } = await service.list(query);
    return c.json(ok(items, { total, limit: query.limit, offset: query.offset }));
  });

  routes.get('/:id', async (c) => {
    const task = await service.getById(c.req.param('id'));
    return c.json(ok(task));
  });

  routes.post('/', async (c) => {
    const body = await c.req.json();
    const input = createTaskSchema.parse(body);
    const task = await service.create(input);
    return c.json(ok(task), 201);
  });

  routes.patch('/:id', async (c) => {
    const body = await c.req.json();
    const input = updateTaskSchema.parse(body);
    const task = await service.update(c.req.param('id'), input);
    return c.json(ok(task));
  });

  routes.delete('/:id', async (c) => {
    const result = await service.remove(c.req.param('id'));
    return c.json(ok(result));
  });

  routes.post('/:id/subtasks', async (c) => {
    const body = await c.req.json();
    const { title } = createSubtaskSchema.parse(body);
    const subtask = await service.addSubtask(c.req.param('id'), title);
    return c.json(ok(subtask), 201);
  });

  routes.patch('/:taskId/subtasks/:subtaskId', async (c) => {
    const body = await c.req.json();
    const patch = updateSubtaskSchema.parse(body);
    const subtask = await service.updateSubtask(c.req.param('taskId'), c.req.param('subtaskId'), patch);
    return c.json(ok(subtask));
  });

  routes.delete('/:taskId/subtasks/:subtaskId', async (c) => {
    const result = await service.removeSubtask(c.req.param('taskId'), c.req.param('subtaskId'));
    return c.json(ok(result));
  });

  return routes;
}
