import { and, asc, eq, gte, inArray, like, or, sql } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import type { DayloomDB } from '@/db/client';
import { subtasksTable, syncMetadataTable, tasksTable, type SubtaskRow, type TaskRow } from '@/db/schema';
import type { CreateTaskInput, TaskQuery, UpdateTaskInput } from '@/lib/validation';
import { DEFAULT_USER_ID, getTodayISO } from '@/db/seed';

export interface TaskWithSubtasks extends TaskRow {
  readonly subtasks: readonly SubtaskRow[];
}

async function recordSyncMeta(db: DayloomDB, entityType: string, entityId: string, operation: 'create' | 'update' | 'delete', version: number): Promise<void> {
  const now = Date.now();
  const existing = await db
    .select()
    .from(syncMetadataTable)
    .where(and(eq(syncMetadataTable.entityType, entityType), eq(syncMetadataTable.entityId, entityId)))
    .get();
  if (existing) {
    await db
      .update(syncMetadataTable)
      .set({ operation, version, syncStatus: 'pending', updatedAt: now })
      .where(eq(syncMetadataTable.id, existing.id));
  } else {
    await db.insert(syncMetadataTable).values({
      id: `sm-${randomUUID()}`,
      entityType,
      entityId,
      operation,
      version,
      syncStatus: 'pending',
      updatedAt: now,
    });
  }
}

export class TaskRepository {
  constructor(private readonly db: DayloomDB) {}

  async list(query: TaskQuery): Promise<{ items: TaskWithSubtasks[]; total: number }> {
    const conditions = [eq(tasksTable.userId, DEFAULT_USER_ID), eq(tasksTable.isDeleted, false)];
    const refDate = query.date ?? getTodayISO();

    if (query.category) conditions.push(eq(tasksTable.category, query.category));
    if (query.filter === 'today') {
      conditions.push(eq(tasksTable.dueDate, refDate), eq(tasksTable.completed, false));
    } else if (query.filter === 'upcoming') {
      conditions.push(gte(tasksTable.dueDate, refDate), eq(tasksTable.completed, false));
    } else if (query.filter === 'overdue') {
      conditions.push(eq(tasksTable.overdue, true), eq(tasksTable.completed, false));
    } else if (query.filter === 'completed') {
      conditions.push(eq(tasksTable.completed, true));
    }

    if (query.q && query.q.length > 0) {
      const pattern = `%${query.q}%`;
      conditions.push(or(like(tasksTable.title, pattern), like(tasksTable.notes, pattern))!);
    }

    const whereClause = and(...conditions);
    const countRow = await this.db.select({ count: sql<number>`count(*)` }).from(tasksTable).where(whereClause).get();
    const rows = await this.db
      .select()
      .from(tasksTable)
      .where(whereClause)
      .orderBy(asc(tasksTable.position), asc(tasksTable.createdAt))
      .limit(query.limit)
      .offset(query.offset)
      .all();

    if (rows.length === 0) return { items: [], total: Number(countRow?.count ?? 0) };

    const ids = rows.map((r) => r.id);
    const subRows = await this.db
      .select()
      .from(subtasksTable)
      .where(inArray(subtasksTable.taskId, ids))
      .orderBy(asc(subtasksTable.position))
      .all();

    const subMap = new Map<string, SubtaskRow[]>();
    for (const s of subRows) {
      const list = subMap.get(s.taskId) ?? [];
      list.push(s);
      subMap.set(s.taskId, list);
    }

    return {
      items: rows.map((r) => ({ ...r, subtasks: subMap.get(r.id) ?? [] })),
      total: Number(countRow?.count ?? 0),
    };
  }

  async findById(id: string): Promise<TaskWithSubtasks | null> {
    const row = await this.db
      .select()
      .from(tasksTable)
      .where(and(eq(tasksTable.id, id), eq(tasksTable.isDeleted, false)))
      .get();
    if (!row) return null;
    const subtasks = await this.db
      .select()
      .from(subtasksTable)
      .where(eq(subtasksTable.taskId, id))
      .orderBy(asc(subtasksTable.position))
      .all();
    return { ...row, subtasks };
  }

  async create(input: CreateTaskInput): Promise<TaskWithSubtasks> {
    const now = Date.now();
    const id = `t-${randomUUID().slice(0, 8)}`;
    await this.db.insert(tasksTable).values({
      id,
      userId: DEFAULT_USER_ID,
      categoryId: `cat-${input.category}`,
      title: input.title,
      notes: input.notes,
      category: input.category,
      priority: input.priority,
      dueDate: input.dueDate,
      dueTime: input.dueTime ?? null,
      dueLabel: input.dueLabel,
      completed: false,
      completedAt: null,
      overdue: false,
      reminderTime: input.reminderTime ?? null,
      position: 0,
      version: 1,
      isDeleted: false,
      createdAt: now,
      updatedAt: now,
    });

    if (input.subtasks.length > 0) {
      await this.db.insert(subtasksTable).values(
        input.subtasks.map((title, idx) => ({
          id: `s-${randomUUID().slice(0, 8)}`,
          taskId: id,
          title,
          completed: false,
          position: idx,
          createdAt: now,
          updatedAt: now,
        }))
      );
    }

    await recordSyncMeta(this.db, 'task', id, 'create', 1);
    return (await this.findById(id))!;
  }

  async update(id: string, input: UpdateTaskInput): Promise<TaskWithSubtasks | null> {
    const current = await this.findById(id);
    if (!current) return null;
    const now = Date.now();
    const nextVersion = current.version + 1;
    const nextCompleted = input.completed ?? current.completed;

    await this.db
      .update(tasksTable)
      .set({
        title: input.title ?? current.title,
        notes: input.notes ?? current.notes,
        category: input.category ?? current.category,
        categoryId: input.category ? `cat-${input.category}` : current.categoryId,
        priority: input.priority ?? current.priority,
        dueDate: input.dueDate ?? current.dueDate,
        dueTime: input.dueTime === undefined ? current.dueTime : input.dueTime,
        dueLabel: input.dueLabel ?? current.dueLabel,
        completed: nextCompleted,
        completedAt: nextCompleted ? (current.completedAt ?? now) : null,
        overdue: nextCompleted ? false : (input.overdue ?? current.overdue),
        reminderTime: input.reminderTime === undefined ? current.reminderTime : input.reminderTime,
        position: input.position ?? current.position,
        version: nextVersion,
        updatedAt: now,
      })
      .where(eq(tasksTable.id, id));

    await recordSyncMeta(this.db, 'task', id, 'update', nextVersion);
    return this.findById(id);
  }

  async softDelete(id: string): Promise<boolean> {
    const current = await this.findById(id);
    if (!current) return false;
    const nextVersion = current.version + 1;
    await this.db
      .update(tasksTable)
      .set({ isDeleted: true, version: nextVersion, updatedAt: Date.now() })
      .where(eq(tasksTable.id, id));
    await recordSyncMeta(this.db, 'task', id, 'delete', nextVersion);
    return true;
  }

  async addSubtask(taskId: string, title: string): Promise<SubtaskRow> {
    const existing = await this.db.select().from(subtasksTable).where(eq(subtasksTable.taskId, taskId)).all();
    const now = Date.now();
    const row: SubtaskRow = {
      id: `s-${randomUUID().slice(0, 8)}`,
      taskId,
      title,
      completed: false,
      position: existing.length,
      createdAt: now,
      updatedAt: now,
    };
    await this.db.insert(subtasksTable).values(row);
    return row;
  }

  async updateSubtask(taskId: string, subtaskId: string, patch: { title?: string; completed?: boolean; position?: number }): Promise<SubtaskRow | null> {
    const current = await this.db
      .select()
      .from(subtasksTable)
      .where(and(eq(subtasksTable.id, subtaskId), eq(subtasksTable.taskId, taskId)))
      .get();
    if (!current) return null;
    const updated: SubtaskRow = {
      ...current,
      title: patch.title ?? current.title,
      completed: patch.completed ?? current.completed,
      position: patch.position ?? current.position,
      updatedAt: Date.now(),
    };
    await this.db
      .update(subtasksTable)
      .set({ title: updated.title, completed: updated.completed, position: updated.position, updatedAt: updated.updatedAt })
      .where(eq(subtasksTable.id, subtaskId));
    return updated;
  }

  async deleteSubtask(taskId: string, subtaskId: string): Promise<boolean> {
    const existing = await this.db
      .select()
      .from(subtasksTable)
      .where(and(eq(subtasksTable.id, subtaskId), eq(subtasksTable.taskId, taskId)))
      .get();
    if (!existing) return false;
    await this.db.delete(subtasksTable).where(eq(subtasksTable.id, subtaskId));
    return true;
  }
}
