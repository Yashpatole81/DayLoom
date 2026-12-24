import type { Context } from 'hono';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import { ZodError } from 'zod';
import { fail } from '@/lib/api-response';
import { AppError } from '@/lib/errors';

export function handleError(err: Error, c: Context) {
  if (err instanceof AppError) {
    return c.json(fail(err.message), err.statusCode as ContentfulStatusCode);
  }
  if (err instanceof ZodError) {
    return c.json(fail(err.issues[0]?.message ?? 'Validation error'), 400);
  }
  if (err instanceof SyntaxError) {
    return c.json(fail('Invalid JSON payload'), 400);
  }
  console.error('[Dayloom API Error]', err);
  return c.json(fail('Internal server error'), 500);
}
