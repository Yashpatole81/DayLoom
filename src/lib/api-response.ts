// Consistent REST API response envelope across every Dayloom Hono endpoint
export interface PaginationMeta {
  readonly total: number;
  readonly limit: number;
  readonly offset: number;
}

export interface ApiEnvelope<T> {
  readonly success: boolean;
  readonly data: T | null;
  readonly error: string | null;
  readonly meta?: PaginationMeta;
}

export function ok<T>(data: T, meta?: PaginationMeta): ApiEnvelope<T> {
  return meta ? { success: true, data, error: null, meta } : { success: true, data, error: null };
}

export function fail(message: string): ApiEnvelope<null> {
  return { success: false, data: null, error: message };
}
