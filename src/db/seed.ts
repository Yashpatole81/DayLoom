// Idempotent structural bootstrap — creates default local user & categories only (NO mock data!)
import { eq } from 'drizzle-orm';
import type { DayloomDB } from '@/db/client';
import { categoriesTable, usersTable } from '@/db/schema';
import { formatLocalISO } from '@/lib/validation';

export const DEFAULT_USER_ID = 'user-local-1';
export const getTodayISO = (): string => formatLocalISO();
export const DEFAULT_SEED_DATE = getTodayISO();

export async function seedDatabase(db: DayloomDB): Promise<void> {
  const existing = await db.select().from(usersTable).where(eq(usersTable.id, DEFAULT_USER_ID)).get();
  if (existing) return;

  const now = Date.now();

  await db.insert(usersTable).values({
    id: DEFAULT_USER_ID,
    displayName: 'Yash Patel',
    email: null,
    avatarInitials: 'YP',
    timezone: 'Asia/Kolkata',
    weekStartsOn: 1,
    workStartHour: 9,
    workEndHour: 17,
    theme: 'light',
    createdAt: now,
    updatedAt: now,
  });

  await db.insert(categoriesTable).values([
    { id: 'cat-work', userId: DEFAULT_USER_ID, name: 'Work', slug: 'work', colorKey: 'blue', sortOrder: 0, createdAt: now, updatedAt: now },
    { id: 'cat-study', userId: DEFAULT_USER_ID, name: 'Study', slug: 'study', colorKey: 'lavender', sortOrder: 1, createdAt: now, updatedAt: now },
    { id: 'cat-personal', userId: DEFAULT_USER_ID, name: 'Personal', slug: 'personal', colorKey: 'sage', sortOrder: 2, createdAt: now, updatedAt: now },
    { id: 'cat-health', userId: DEFAULT_USER_ID, name: 'Health', slug: 'health', colorKey: 'peach', sortOrder: 3, createdAt: now, updatedAt: now },
  ]);
}
