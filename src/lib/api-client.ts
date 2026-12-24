// Typed REST API client for Expo Web & Mobile connecting to the unified Hono server
import type { ApiEnvelope } from '@/lib/api-response';
import type { CreateEventInput, CreateHabitInput, CreateTaskInput, UpdateEventInput, UpdateHabitInput, UpdateTaskInput, UpsertDailyNoteInput } from '@/lib/validation';

const API_BASE = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3001';
const getTodayISO = (): string => new Date().toISOString().slice(0, 10);

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });
  const body = (await res.json()) as ApiEnvelope<T>;
  if (!res.ok || !body.success || body.data === null) {
    throw new Error(body.error ?? `Request failed (${res.status})`);
  }
  return body.data;
}

export const dayloomApi = {
  health: () => request<{ service: string; stack: string }>('/api/health'),
  dashboard: (date = getTodayISO()) => request<Record<string, unknown>>(`/api/v1/dashboard?date=${date}`),
  tasks: {
    list: (params = '') => request<unknown[]>(`/api/v1/tasks${params ? `?${params}` : ''}`),
    create: (input: CreateTaskInput) => request<unknown>('/api/v1/tasks', { method: 'POST', body: JSON.stringify(input) }),
    update: (id: string, input: UpdateTaskInput) => request<unknown>(`/api/v1/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(input) }),
    remove: (id: string) => request<unknown>(`/api/v1/tasks/${id}`, { method: 'DELETE' }),
  },
  habits: {
    list: (date = getTodayISO()) => request<unknown[]>(`/api/v1/habits?date=${date}`),
    create: (input: CreateHabitInput) => request<unknown>('/api/v1/habits', { method: 'POST', body: JSON.stringify(input) }),
    update: (id: string, input: UpdateHabitInput) => request<unknown>(`/api/v1/habits/${id}`, { method: 'PATCH', body: JSON.stringify(input) }),
    toggle: (id: string, date = getTodayISO()) => request<unknown>(`/api/v1/habits/${id}/toggle`, { method: 'POST', body: JSON.stringify({ date }) }),
    remove: (id: string) => request<unknown>(`/api/v1/habits/${id}`, { method: 'DELETE' }),
  },
  planner: {
    list: (date = getTodayISO()) => request<unknown>(`/api/v1/planner?date=${date}`),
    createBlock: (input: CreateEventInput) => request<unknown>('/api/v1/planner/blocks', { method: 'POST', body: JSON.stringify(input) }),
    updateBlock: (id: string, input: UpdateEventInput) => request<unknown>(`/api/v1/planner/blocks/${id}`, { method: 'PATCH', body: JSON.stringify(input) }),
    removeBlock: (id: string) => request<unknown>(`/api/v1/planner/blocks/${id}`, { method: 'DELETE' }),
  },
  insights: (period: 'week' | 'month' | 'all' = 'week', date = getTodayISO()) =>
    request<Record<string, unknown>>(`/api/v1/insights?period=${period}&date=${date}`),
  notes: {
    get: (date = getTodayISO()) => request<unknown>(`/api/v1/notes/${date}`),
    upsert: (date: string, input: UpsertDailyNoteInput) =>
      request<unknown>(`/api/v1/notes/${date}`, { method: 'PUT', body: JSON.stringify(input) }),
  },
};
