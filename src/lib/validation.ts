// Shared Zod validation schemas — used by Expo UI forms AND Node.js + Hono REST API
import { z } from 'zod';

// Local-timezone ISO date formatter (prevents UTC midnight off-by-one bugs in IST and other timezones)
export function formatLocalISO(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isRealCalendarDate(iso: string): boolean {
  const parts = iso.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isInteger(n))) return false;
  const [y, m, d] = parts;
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const check = new Date(Date.UTC(y, m - 1, d));
  return (
    check.getUTCFullYear() === y &&
    check.getUTCMonth() === m - 1 &&
    check.getUTCDate() === d
  );
}

export const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must use YYYY-MM-DD format')
  .refine(isRealCalendarDate, 'Date must be a valid calendar date');

export const time24Schema = z
  .string()
  .regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/, 'Time must use HH:mm format (00:00–23:59)');

// Shared time helpers (single source of truth for UI, store, and backend)
export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function minutesToTime(totalMinutes: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.round(totalMinutes)));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function hourDecimalToTime(hourDecimal: number): string {
  return minutesToTime(hourDecimal * 60);
}

export function timeToHourDecimal(hhmm: string): number {
  return Number((timeToMinutes(hhmm) / 60).toFixed(4));
}

export function formatTime12h(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function formatDurationLabel(durationMinutes: number): string {
  const mins = Math.max(0, Math.round(durationMinutes));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export const prioritySchema = z.enum(['low', 'medium', 'high']);
export const categorySchema = z.enum(['work', 'study', 'personal', 'health']);
export const taskFilterSchema = z.enum(['all', 'today', 'upcoming', 'overdue', 'completed']);
export const habitFrequencySchema = z.enum(['daily', 'weekdays', 'custom']);
export const habitIconSchema = z.enum([
  'dumbbell',
  'book',
  'droplet',
  'code',
  'sun',
  'leaf',
  'music',
  'heart',
]);
export const blockTintSchema = z.enum(['peach', 'blue', 'lavender', 'sage', 'yellow', 'pink']);
export const blockIconSchema = z.enum(['sun', 'laptop', 'code', 'utensils', 'star', 'book', 'dumbbell']);
export const insightPeriodSchema = z.enum(['week', 'month', 'all']);
export const moodSchema = z.enum(['great', 'good', 'calm', 'tired', 'stressed']);

// Tasks
export const createTaskSchema = z.object({
  title: z.string().trim().min(1, 'Task title is required').max(120),
  notes: z.string().trim().max(500).default(''),
  category: categorySchema.default('work'),
  priority: prioritySchema.default('medium'),
  dueDate: isoDateSchema,
  dueTime: z.string().trim().max(20).optional(),
  dueLabel: z.string().trim().max(60).default('Today • 10:00 AM'),
  reminderTime: z.string().trim().max(40).optional(),
  subtasks: z.array(z.string().trim().min(1).max(120)).max(25).default([]),
});

export const updateTaskSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  notes: z.string().trim().max(500).optional(),
  category: categorySchema.optional(),
  priority: prioritySchema.optional(),
  dueDate: isoDateSchema.optional(),
  dueTime: z.string().trim().max(20).nullable().optional(),
  dueLabel: z.string().trim().max(60).optional(),
  completed: z.boolean().optional(),
  overdue: z.boolean().optional(),
  reminderTime: z.string().trim().max(40).nullable().optional(),
  position: z.number().int().min(0).optional(),
});

export const taskQuerySchema = z.object({
  filter: taskFilterSchema.default('all'),
  category: categorySchema.optional(),
  q: z.string().trim().max(120).optional(),
  date: isoDateSchema.optional(),
  limit: z.coerce.number().int().min(1).max(200).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

export const createSubtaskSchema = z.object({
  title: z.string().trim().min(1, 'Subtask title is required').max(120),
});

export const updateSubtaskSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  completed: z.boolean().optional(),
  position: z.number().int().min(0).optional(),
});

// Habits
export const createHabitSchema = z.object({
  title: z.string().trim().min(1, 'Habit name is required').max(80),
  shortLabel: z.string().trim().min(1).max(20).optional(),
  icon: habitIconSchema.default('dumbbell'),
  frequency: habitFrequencySchema.default('daily'),
  weekdays: z.array(z.number().int().min(0).max(6)).min(1, 'Select at least one day'),
  targetPerDay: z.number().int().min(1).max(20).default(1),
  reminderTime: z.string().trim().max(40).default('07:30 AM'),
});

export const updateHabitSchema = z.object({
  title: z.string().trim().min(1).max(80).optional(),
  shortLabel: z.string().trim().min(1).max(20).optional(),
  icon: habitIconSchema.optional(),
  frequency: habitFrequencySchema.optional(),
  weekdays: z.array(z.number().int().min(0).max(6)).min(1).optional(),
  targetPerDay: z.number().int().min(1).max(20).optional(),
  reminderTime: z.string().trim().max(40).optional(),
  archived: z.boolean().optional(),
});

export const toggleHabitSchema = z.object({
  date: isoDateSchema,
  note: z.string().trim().max(240).optional(),
});

// Planner blocks (supports explicit startTime/endTime HH:mm OR legacy startHour/durationHours)
export const createEventSchema = z
  .object({
    title: z.string().trim().min(1, 'Event title is required').max(100),
    date: isoDateSchema,
    startTime: time24Schema.optional(),
    endTime: time24Schema.optional(),
    startHour: z.number().min(0).max(23.75).optional(),
    durationHours: z.number().min(0.25).max(12).optional(),
    tint: blockTintSchema.default('blue'),
    icon: blockIconSchema.default('laptop'),
    notes: z.string().trim().max(500).default(''),
    linkedTaskId: z.string().trim().min(1).nullable().optional(),
    linkedHabitId: z.string().trim().min(1).nullable().optional(),
  })
  .superRefine((val, ctx) => {
    const hasWallTimes = val.startTime !== undefined && val.endTime !== undefined;
    const hasLegacy = val.startHour !== undefined && val.durationHours !== undefined;
    if (!hasWallTimes && !hasLegacy) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['startTime'],
        message: 'Provide both start time and end time',
      });
      return;
    }
    if (hasWallTimes && val.startTime && val.endTime) {
      const diff = timeToMinutes(val.endTime) - timeToMinutes(val.startTime);
      if (diff <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['endTime'],
          message: 'End time must be after start time',
        });
      } else if (diff > 12 * 60) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['endTime'],
          message: 'Events cannot exceed 12 hours',
        });
      }
    }
  });

export const updateEventSchema = z
  .object({
    title: z.string().trim().min(1).max(100).optional(),
    date: isoDateSchema.optional(),
    startTime: time24Schema.optional(),
    endTime: time24Schema.optional(),
    startHour: z.number().min(0).max(23.75).optional(),
    durationHours: z.number().min(0.25).max(12).optional(),
    tint: blockTintSchema.optional(),
    icon: blockIconSchema.optional(),
    notes: z.string().trim().max(500).optional(),
    linkedTaskId: z.string().trim().min(1).nullable().optional(),
    linkedHabitId: z.string().trim().min(1).nullable().optional(),
  })
  .superRefine((val, ctx) => {
    if (val.startTime && val.endTime) {
      const diff = timeToMinutes(val.endTime) - timeToMinutes(val.startTime);
      if (diff <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['endTime'],
          message: 'End time must be after start time',
        });
      }
    }
  });

// Daily notes
export const upsertDailyNoteSchema = z.object({
  content: z.string().trim().max(2000),
  mood: moodSchema.nullable().optional(),
});

export const insightsQuerySchema = z.object({
  period: insightPeriodSchema.default('week'),
  date: isoDateSchema.optional(),
});

// Onboarding & Profile
export const avatarBuddySchema = z.enum(['loomi', 'pip', 'nori', 'mochi']);

export const onboardingProfileSchema = z.object({
  displayName: z.string().trim().min(1, 'Please enter your name').max(60),
  age: z.coerce.number().int('Age must be a whole number').min(5, 'Enter an age between 5 and 120').max(120, 'Enter an age between 5 and 120'),
  goals: z.array(z.string().trim().min(1).max(40)).min(1, 'Pick at least one goal').max(8),
  avatarBuddy: avatarBuddySchema.default('loomi'),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type TaskQuery = z.infer<typeof taskQuerySchema>;
export type CreateHabitInput = z.infer<typeof createHabitSchema>;
export type UpdateHabitInput = z.infer<typeof updateHabitSchema>;
export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type UpsertDailyNoteInput = z.infer<typeof upsertDailyNoteSchema>;
export type OnboardingProfileInput = z.infer<typeof onboardingProfileSchema>;
