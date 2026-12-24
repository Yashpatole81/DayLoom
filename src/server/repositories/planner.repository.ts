import { and, asc, eq } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import type { DayloomDB } from '@/db/client';
import { scheduleBlocksTable, tasksTable, type ScheduleBlockRow, type TaskRow } from '@/db/schema';
import {
  hourDecimalToTime,
  minutesToTime,
  timeToHourDecimal,
  timeToMinutes,
  type CreateEventInput,
  type UpdateEventInput,
} from '@/lib/validation';
import { BadRequestError } from '@/lib/errors';
import { DEFAULT_USER_ID } from '@/db/seed';
import { recordSyncMeta } from '@/db/sync-meta';

interface ResolvedTimes {
  startTime: string;
  endTime: string;
  startHour: number;
  durationHours: number;
}

function resolveBlockTimes(
  input: { startTime?: string; endTime?: string; startHour?: number; durationHours?: number },
  fallback?: { startTime: string; endTime: string; startHour: number; durationHours: number }
): ResolvedTimes {
  const startTime =
    input.startTime ??
    (input.startHour !== undefined ? hourDecimalToTime(input.startHour) : (fallback?.startTime ?? '09:00'));

  let endTime: string;
  if (input.endTime) {
    endTime = input.endTime;
  } else if (input.durationHours !== undefined) {
    endTime = minutesToTime(timeToMinutes(startTime) + Math.round(input.durationHours * 60));
  } else if (fallback) {
    endTime = fallback.endTime;
  } else {
    endTime = minutesToTime(timeToMinutes(startTime) + 60);
  }

  const diffMinutes = timeToMinutes(endTime) - timeToMinutes(startTime);
  if (diffMinutes <= 0) {
    throw new BadRequestError('End time must be after start time');
  }
  if (diffMinutes > 12 * 60) {
    throw new BadRequestError('Events cannot exceed 12 hours');
  }

  return {
    startTime,
    endTime,
    startHour: timeToHourDecimal(startTime),
    durationHours: Number((diffMinutes / 60).toFixed(4)),
  };
}

export class PlannerRepository {
  constructor(private readonly db: DayloomDB) {}

  async listByDate(date: string): Promise<{ blocks: ScheduleBlockRow[]; unscheduledTasks: TaskRow[] }> {
    const blocks = await this.db
      .select()
      .from(scheduleBlocksTable)
      .where(and(eq(scheduleBlocksTable.userId, DEFAULT_USER_ID), eq(scheduleBlocksTable.date, date), eq(scheduleBlocksTable.isDeleted, false)))
      .orderBy(asc(scheduleBlocksTable.startTime), asc(scheduleBlocksTable.startHour))
      .all();

    const scheduledTaskIds = new Set(blocks.map((b) => b.linkedTaskId).filter((id): id is string => Boolean(id)));
    const activeTasks = await this.db
      .select()
      .from(tasksTable)
      .where(and(eq(tasksTable.userId, DEFAULT_USER_ID), eq(tasksTable.isDeleted, false), eq(tasksTable.completed, false)))
      .orderBy(asc(tasksTable.position))
      .all();

    const unscheduledTasks = activeTasks.filter((t) => !scheduledTaskIds.has(t.id));
    return { blocks, unscheduledTasks };
  }

  async findById(id: string): Promise<ScheduleBlockRow | null> {
    const row = await this.db
      .select()
      .from(scheduleBlocksTable)
      .where(and(eq(scheduleBlocksTable.id, id), eq(scheduleBlocksTable.isDeleted, false)))
      .get();
    return row ?? null;
  }

  async create(input: CreateEventInput): Promise<ScheduleBlockRow> {
    const now = Date.now();
    const id = `b-${randomUUID().slice(0, 8)}`;
    const times = resolveBlockTimes(input);
    await this.db.insert(scheduleBlocksTable).values({
      id,
      userId: DEFAULT_USER_ID,
      title: input.title,
      date: input.date,
      startTime: times.startTime,
      endTime: times.endTime,
      startHour: times.startHour,
      durationHours: times.durationHours,
      tint: input.tint,
      icon: input.icon,
      notes: input.notes,
      linkedTaskId: input.linkedTaskId ?? null,
      linkedHabitId: input.linkedHabitId ?? null,
      version: 1,
      isDeleted: false,
      createdAt: now,
      updatedAt: now,
    });
    await recordSyncMeta(this.db, 'schedule_block', id, 'create', 1);
    return (await this.findById(id))!;
  }

  async update(id: string, input: UpdateEventInput): Promise<ScheduleBlockRow | null> {
    const current = await this.findById(id);
    if (!current) return null;
    const times = resolveBlockTimes(input, current);
    await this.db
      .update(scheduleBlocksTable)
      .set({
        title: input.title ?? current.title,
        date: input.date ?? current.date,
        startTime: times.startTime,
        endTime: times.endTime,
        startHour: times.startHour,
        durationHours: times.durationHours,
        tint: input.tint ?? current.tint,
        icon: input.icon ?? current.icon,
        notes: input.notes ?? current.notes,
        linkedTaskId: input.linkedTaskId === undefined ? current.linkedTaskId : input.linkedTaskId,
        linkedHabitId: input.linkedHabitId === undefined ? current.linkedHabitId : input.linkedHabitId,
        version: current.version + 1,
        updatedAt: Date.now(),
      })
      .where(eq(scheduleBlocksTable.id, id));
    await recordSyncMeta(this.db, 'schedule_block', id, 'update', current.version + 1);
    return this.findById(id);
  }

  async softDelete(id: string): Promise<boolean> {
    const current = await this.findById(id);
    if (!current) return false;
    await this.db
      .update(scheduleBlocksTable)
      .set({ isDeleted: true, version: current.version + 1, updatedAt: Date.now() })
      .where(eq(scheduleBlocksTable.id, id));
    await recordSyncMeta(this.db, 'schedule_block', id, 'delete', current.version + 1);
    return true;
  }
}
