// Integration tests for Dayloom Hono REST API against a clean (empty) in-memory SQLite DB
import test from 'node:test';
import assert from 'node:assert/strict';
import { createDatabase } from '@/db/client';
import { DEFAULT_SEED_DATE, seedDatabase } from '@/db/seed';
import { createApp } from '@/server/app';

async function setup() {
  const handle = createDatabase(':memory:');
  await seedDatabase(handle.db);
  const app = createApp(handle.db);
  return { app, raw: handle.raw, close: handle.close };
}

test('GET /api/health returns healthy envelope', async () => {
  const { app, close } = await setup();
  try {
    const res = await app.request('/api/health');
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.equal(body.data.service, 'dayloom-api');
  } finally {
    close();
  }
});

test('GET /api/v1/dashboard starts completely empty with zero mock data', async () => {
  const { app, close } = await setup();
  try {
    const res = await app.request(`/api/v1/dashboard?date=${DEFAULT_SEED_DATE}`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.data.progressPct, 0);
    assert.equal(body.data.summary.tasksTotal, 0);
    assert.equal(body.data.summary.habitsTotal, 0);
    assert.equal(body.data.summary.blocksPlanned, 0);
    assert.equal(body.data.dailyNote, null);
  } finally {
    close();
  }
});

test('Task CRUD, subtasks, validation 400, and soft delete', async () => {
  const { app, close } = await setup();
  try {
    const badRes = await app.request('/api/v1/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: '', dueDate: DEFAULT_SEED_DATE }),
    });
    assert.equal(badRes.status, 400);

    const createRes = await app.request('/api/v1/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Write Hono API tests',
        category: 'work',
        priority: 'high',
        dueDate: DEFAULT_SEED_DATE,
        subtasks: ['Setup in-memory DB', 'Verify soft delete'],
      }),
    });
    assert.equal(createRes.status, 201);
    const created = (await createRes.json()).data;
    assert.equal(created.subtasks.length, 2);

    const subId = created.subtasks[0].id;
    const subRes = await app.request(`/api/v1/tasks/${created.id}/subtasks/${subId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: true }),
    });
    assert.equal(subRes.status, 200);
    assert.equal((await subRes.json()).data.completed, true);

    const delRes = await app.request(`/api/v1/tasks/${created.id}`, { method: 'DELETE' });
    assert.equal(delRes.status, 200);

    const getAfter = await app.request(`/api/v1/tasks/${created.id}`);
    assert.equal(getAfter.status, 404);
  } finally {
    close();
  }
});

test('Habit create, toggle completion, and streak recalculation', async () => {
  const { app, close } = await setup();
  try {
    const createRes = await app.request('/api/v1/habits', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Drink water',
        icon: 'droplet',
        frequency: 'daily',
        weekdays: [0, 1, 2, 3, 4, 5, 6],
      }),
    });
    assert.equal(createRes.status, 201);
    const habit = (await createRes.json()).data;

    const toggleRes = await app.request(`/api/v1/habits/${habit.id}/toggle`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: DEFAULT_SEED_DATE }),
    });
    assert.equal(toggleRes.status, 200);
    const updated = (await toggleRes.json()).data;
    assert.equal(updated.completedToday, true);
    assert.equal(updated.streakDays, 1);

    const undoRes = await app.request(`/api/v1/habits/${habit.id}/toggle`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: DEFAULT_SEED_DATE }),
    });
    assert.equal(undoRes.status, 200);
    assert.equal((await undoRes.json()).data.completedToday, false);
  } finally {
    close();
  }
});

test('Planner links real task, rejects bad FK with 404, and Insights computes live stats', async () => {
  const { app, close } = await setup();
  try {
    const taskRes = await app.request('/api/v1/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Study Graphs', category: 'study', priority: 'medium', dueDate: DEFAULT_SEED_DATE }),
    });
    const task = (await taskRes.json()).data;

    const missingLink = await app.request('/api/v1/planner/blocks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Ghost task block',
        date: DEFAULT_SEED_DATE,
        startHour: 11,
        durationHours: 1,
        linkedTaskId: 'does-not-exist',
      }),
    });
    assert.equal(missingLink.status, 404);

    const blockRes = await app.request('/api/v1/planner/blocks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Study Graphs Block',
        date: DEFAULT_SEED_DATE,
        startHour: 15,
        durationHours: 1,
        tint: 'lavender',
        linkedTaskId: task.id,
      }),
    });
    assert.equal(blockRes.status, 201);

    const plannerRes = await app.request(`/api/v1/planner?date=${DEFAULT_SEED_DATE}`);
    const planner = (await plannerRes.json()).data;
    assert.equal(planner.blocks.length, 1);
    assert.equal(planner.unscheduledTasks.length, 0);

    const insightsRes = await app.request(`/api/v1/insights?period=week&date=${DEFAULT_SEED_DATE}`);
    assert.equal(insightsRes.status, 200);
    const insights = (await insightsRes.json()).data;
    assert.equal(insights.trend.length, 7);
    assert.equal(insights.deltaPct, 0);
  } finally {
    close();
  }
});

test('Daily notes PUT upserts and GET retrieves note', async () => {
  const { app, close } = await setup();
  try {
    const putRes = await app.request(`/api/v1/notes/${DEFAULT_SEED_DATE}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: 'Great calm day ahead!', mood: 'great' }),
    });
    assert.equal(putRes.status, 200);

    const getRes = await app.request(`/api/v1/notes/${DEFAULT_SEED_DATE}`);
    assert.equal(getRes.status, 200);
    const note = (await getRes.json()).data;
    assert.equal(note.content, 'Great calm day ahead!');
    assert.equal(note.mood, 'great');
  } finally {
    close();
  }
});

test('Planner supports explicit startTime/endTime HH:mm and rejects invalid range', async () => {
  const { app, close } = await setup();
  try {
    const invalidRes = await app.request('/api/v1/planner/blocks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Backwards event',
        date: DEFAULT_SEED_DATE,
        startTime: '14:00',
        endTime: '13:30',
      }),
    });
    assert.equal(invalidRes.status, 400);

    const createRes = await app.request('/api/v1/planner/blocks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Afternoon Design Sprint',
        date: DEFAULT_SEED_DATE,
        startTime: '14:15',
        endTime: '15:45',
        tint: 'pink',
        notes: 'Bring sketchbook',
      }),
    });
    assert.equal(createRes.status, 201);
    const created = (await createRes.json()).data;
    assert.equal(created.startTime, '14:15');
    assert.equal(created.endTime, '15:45');
    assert.equal(created.startHour, 14.25);
    assert.equal(created.durationHours, 1.5);

    const patchBad = await app.request(`/api/v1/planner/blocks/${created.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ endTime: '14:00' }),
    });
    assert.equal(patchBad.status, 400);
  } finally {
    close();
  }
});

test('Security hardening: malformed JSON -> 400, invalid calendar date -> 400, security headers, body limit -> 413', async () => {
  const { app, close } = await setup();
  try {
    const healthRes = await app.request('/api/health');
    assert.equal(healthRes.headers.get('x-content-type-options'), 'nosniff');

    const badJson = await app.request('/api/v1/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{not-valid-json',
    });
    assert.equal(badJson.status, 400);

    const badDate = await app.request('/api/v1/planner/blocks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Fake date',
        date: '2026-02-31',
        startTime: '10:00',
        endTime: '11:00',
      }),
    });
    assert.equal(badDate.status, 400);

    const hugePayload = JSON.stringify({ title: 'x'.repeat(300 * 1024), dueDate: DEFAULT_SEED_DATE });
    const tooLarge = await app.request('/api/v1/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: hugePayload,
    });
    assert.equal(tooLarge.status, 413);
  } finally {
    close();
  }
});

test('sync_metadata tracks writes across tasks, habits, planner blocks, and daily notes', async () => {
  const { app, raw, close } = await setup();
  try {
    await app.request('/api/v1/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Sync Task', dueDate: DEFAULT_SEED_DATE }),
    });
    await app.request('/api/v1/habits', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Sync Habit', weekdays: [0, 1, 2, 3, 4, 5, 6] }),
    });
    await app.request('/api/v1/planner/blocks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Sync Event', date: DEFAULT_SEED_DATE, startTime: '09:00', endTime: '10:00' }),
    });
    await app.request(`/api/v1/notes/${DEFAULT_SEED_DATE}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: 'Sync note' }),
    });

    const rows = raw.prepare('SELECT entity_type FROM sync_metadata').all() as Array<{ entity_type: string }>;
    const types = new Set(rows.map((r) => r.entity_type));
    assert.equal(types.has('task'), true);
    assert.equal(types.has('habit'), true);
    assert.equal(types.has('schedule_block'), true);
    assert.equal(types.has('daily_note'), true);
  } finally {
    close();
  }
});
