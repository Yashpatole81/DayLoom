// Shared sync_metadata outbox recorder used by all entity repositories
import { and, eq } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import type { DayloomDB } from '@/db/client';
import { syncMetadataTable } from '@/db/schema';

export type SyncEntityType = 'task' | 'habit' | 'habit_completion' | 'schedule_block' | 'daily_note';
export type SyncOperation = 'create' | 'update' | 'delete';

export async function recordSyncMeta(
  db: DayloomDB,
  entityType: SyncEntityType,
  entityId: string,
  operation: SyncOperation,
  version: number
): Promise<void> {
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
    return;
  }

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
