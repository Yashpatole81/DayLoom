import { and, eq } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import type { DayloomDB } from '@/db/client';
import { dailyNotesTable, type DailyNoteRow } from '@/db/schema';
import type { UpsertDailyNoteInput } from '@/lib/validation';
import { DEFAULT_USER_ID } from '@/db/seed';
import { recordSyncMeta } from '@/db/sync-meta';

export class NoteRepository {
  constructor(private readonly db: DayloomDB) {}

  async findByDate(date: string): Promise<DailyNoteRow | null> {
    const row = await this.db
      .select()
      .from(dailyNotesTable)
      .where(and(eq(dailyNotesTable.userId, DEFAULT_USER_ID), eq(dailyNotesTable.noteDate, date)))
      .get();
    return row ?? null;
  }

  async upsert(date: string, input: UpsertDailyNoteInput): Promise<DailyNoteRow> {
    const now = Date.now();
    const existing = await this.findByDate(date);
    if (existing) {
      await this.db
        .update(dailyNotesTable)
        .set({
          content: input.content,
          mood: input.mood === undefined ? existing.mood : input.mood,
          updatedAt: now,
        })
        .where(eq(dailyNotesTable.id, existing.id));
      await recordSyncMeta(this.db, 'daily_note', existing.id, 'update', 1);
      return (await this.findByDate(date))!;
    }
    const id = `dn-${randomUUID().slice(0, 8)}`;
    await this.db.insert(dailyNotesTable).values({
      id,
      userId: DEFAULT_USER_ID,
      noteDate: date,
      content: input.content,
      mood: input.mood ?? null,
      createdAt: now,
      updatedAt: now,
    });
    await recordSyncMeta(this.db, 'daily_note', id, 'create', 1);
    return (await this.findByDate(date))!;
  }
}
