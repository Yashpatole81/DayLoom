// Drizzle ORM SQLite client backed by Node.js 24 built-in node:sqlite (zero native compilation)
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import { drizzle, type SqliteRemoteDatabase } from 'drizzle-orm/sqlite-proxy';
import * as schema from '@/db/schema';
import { bootstrapDatabase } from '@/db/bootstrap';

export type DayloomDB = SqliteRemoteDatabase<typeof schema>;

export interface DatabaseHandle {
  readonly db: DayloomDB;
  readonly raw: DatabaseSync;
  readonly close: () => void;
}

export function createDatabase(filePath: string = process.env.DATABASE_PATH ?? 'data/dayloom.db'): DatabaseHandle {
  if (filePath !== ':memory:') {
    mkdirSync(dirname(filePath), { recursive: true });
  }

  const raw = new DatabaseSync(filePath);
  bootstrapDatabase(raw);

  const db = drizzle(
    async (sql, params, method) => {
      const stmt = raw.prepare(sql);
      const bound = params as SQLInputValue[];
      if (method === 'run') {
        stmt.run(...bound);
        return { rows: [] };
      }
      if (method === 'get') {
        const row = stmt.get(...bound) as Record<string, unknown> | undefined;
        return { rows: row ? Object.values(row) : (undefined as unknown as unknown[]) };
      }
      const rows = stmt.all(...bound) as Record<string, unknown>[];
      return { rows: rows.map((r) => Object.values(r)) };
    },
    { schema }
  );

  return {
    db,
    raw,
    close: () => raw.close(),
  };
}
