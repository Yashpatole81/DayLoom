import { and, asc, desc, eq, inArray } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import type { DayloomDB } from '@/db/client';
import { habitCompletionsTable, habitsTable, type HabitCompletionRow, type HabitRow } from '@/db/schema';
import type { CreateHabitInput, UpdateHabitInput } from '@/lib/validation';
import { DEFAULT_USER_ID, getTodayISO } from '@/db/seed';
import { recordSyncMeta } from '@/db/sync-meta';

export interface HabitWithHistory extends HabitRow {
  readonly weekdays: readonly number[];
  readonly completedToday: boolean;
  readonly weekHistory: readonly boolean[];
  readonly completionDates: readonly string[];
}

export function getRecentDates(endDate: string, count = 7): string[] {
  const base = new Date(`${endDate}T00:00:00Z`);
  const result: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(base);
    d.setUTCDate(base.getUTCDate() - i);
    result.push(d.toISOString().slice(0, 10));
  }
  return result;
}

export function calculateStreak(dates: readonly string[], referenceDate: string): number {
  const set = new Set(dates);
  let streak = 0;
  const cursor = new Date(`${referenceDate}T00:00:00Z`);
  while (true) {
    const iso = cursor.toISOString().slice(0, 10);
    if (!set.has(iso)) break;
    streak++;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

function hydrateHabit(row: HabitRow, completions: HabitCompletionRow[], refDate: string): HabitWithHistory {
  const dates = completions.map((c) => c.completedDate).sort();
  const dateSet = new Set(dates);
  const window = getRecentDates(refDate, 7);
  let weekdays: number[] = [0, 1, 2, 3, 4, 5, 6];
  try {
    weekdays = JSON.parse(row.weekdaysJson) as number[];
  } catch {
    weekdays = [0, 1, 2, 3, 4, 5, 6];
  }
  return {
    ...row,
    weekdays,
    completedToday: dateSet.has(refDate),
    weekHistory: window.map((d) => dateSet.has(d)),
    completionDates: dates,
  };
}

export class HabitRepository {
  constructor(private readonly db: DayloomDB) {}

  async list(refDate: string): Promise<HabitWithHistory[]> {
    const rows = await this.db
      .select()
      .from(habitsTable)
      .where(and(eq(habitsTable.userId, DEFAULT_USER_ID), eq(habitsTable.isDeleted, false), eq(habitsTable.archived, false)))
      .orderBy(asc(habitsTable.createdAt))
      .all();
    if (rows.length === 0) return [];

    const ids = rows.map((r) => r.id);
    const completions = await this.db
      .select()
      .from(habitCompletionsTable)
      .where(inArray(habitCompletionsTable.habitId, ids))
      .orderBy(desc(habitCompletionsTable.completedDate))
      .all();

    const byHabit = new Map<string, HabitCompletionRow[]>();
    for (const c of completions) {
      const list = byHabit.get(c.habitId) ?? [];
      list.push(c);
      byHabit.set(c.habitId, list);
    }

    return rows.map((row) => hydrateHabit(row, byHabit.get(row.id) ?? [], refDate));
  }

  async findById(id: string, refDate = getTodayISO()): Promise<HabitWithHistory | null> {
    const row = await this.db
      .select()
      .from(habitsTable)
      .where(and(eq(habitsTable.id, id), eq(habitsTable.isDeleted, false)))
      .get();
    if (!row) return null;
    const completions = await this.db
      .select()
      .from(habitCompletionsTable)
      .where(eq(habitCompletionsTable.habitId, id))
      .all();
    return hydrateHabit(row, completions, refDate);
  }

  async create(input: CreateHabitInput): Promise<HabitWithHistory> {
    const now = Date.now();
    const id = `h-${randomUUID().slice(0, 8)}`;
    const shortLabel = input.shortLabel ?? input.title.split(' ')[0].slice(0, 12);
    await this.db.insert(habitsTable).values({
      id,
      userId: DEFAULT_USER_ID,
      title: input.title,
      shortLabel,
      icon: input.icon,
      frequency: input.frequency,
      weekdaysJson: JSON.stringify(input.weekdays),
      targetPerDay: input.targetPerDay,
      reminderTime: input.reminderTime,
      streakDays: 0,
      bestStreakDays: 0,
      archived: false,
      version: 1,
      isDeleted: false,
      createdAt: now,
      updatedAt: now,
    });
    await recordSyncMeta(this.db, 'habit', id, 'create', 1);
    return (await this.findById(id))!;
  }

  async update(id: string, input: UpdateHabitInput): Promise<HabitWithHistory | null> {
    const current = await this.findById(id);
    if (!current) return null;
    await this.db
      .update(habitsTable)
      .set({
        title: input.title ?? current.title,
        shortLabel: input.shortLabel ?? current.shortLabel,
        icon: input.icon ?? current.icon,
        frequency: input.frequency ?? current.frequency,
        weekdaysJson: input.weekdays ? JSON.stringify(input.weekdays) : current.weekdaysJson,
        targetPerDay: input.targetPerDay ?? current.targetPerDay,
        reminderTime: input.reminderTime ?? current.reminderTime,
        archived: input.archived ?? current.archived,
        version: current.version + 1,
        updatedAt: Date.now(),
      })
      .where(eq(habitsTable.id, id));
    await recordSyncMeta(this.db, 'habit', id, 'update', current.version + 1);
    return this.findById(id);
  }

  async softDelete(id: string): Promise<boolean> {
    const current = await this.findById(id);
    if (!current) return false;
    await this.db
      .update(habitsTable)
      .set({ isDeleted: true, version: current.version + 1, updatedAt: Date.now() })
      .where(eq(habitsTable.id, id));
    await recordSyncMeta(this.db, 'habit', id, 'delete', current.version + 1);
    return true;
  }

  async toggleCompletion(habitId: string, date: string, note = ''): Promise<HabitWithHistory | null> {
    const habit = await this.db
      .select()
      .from(habitsTable)
      .where(and(eq(habitsTable.id, habitId), eq(habitsTable.isDeleted, false)))
      .get();
    if (!habit) return null;

    const existing = await this.db
      .select()
      .from(habitCompletionsTable)
      .where(and(eq(habitCompletionsTable.habitId, habitId), eq(habitCompletionsTable.completedDate, date)))
      .get();

    if (existing) {
      await this.db.delete(habitCompletionsTable).where(eq(habitCompletionsTable.id, existing.id));
    } else {
      await this.db.insert(habitCompletionsTable).values({
        id: `hc-${randomUUID().slice(0, 8)}`,
        habitId,
        completedDate: date,
        count: 1,
        note,
        createdAt: Date.now(),
      });
    }

    const allCompletions = await this.db
      .select()
      .from(habitCompletionsTable)
      .where(eq(habitCompletionsTable.habitId, habitId))
      .all();
    const dates = allCompletions.map((c) => c.completedDate);
    const nextStreak = calculateStreak(dates, date);
    const best = Math.max(habit.bestStreakDays, nextStreak);

    await this.db
      .update(habitsTable)
      .set({ streakDays: nextStreak, bestStreakDays: best, version: habit.version + 1, updatedAt: Date.now() })
      .where(eq(habitsTable.id, habitId));
    await recordSyncMeta(this.db, 'habit', habitId, 'update', habit.version + 1);

    return this.findById(habitId, date);
  }
}
