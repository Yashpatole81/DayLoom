import { DEFAULT_SEED_DATE } from '@/db/seed';
import { getRecentDates, HabitRepository } from '@/server/repositories/habit.repository';
import { NoteRepository } from '@/server/repositories/note.repository';
import { PlannerRepository } from '@/server/repositories/planner.repository';
import { TaskRepository } from '@/server/repositories/task.repository';

export class InsightsService {
  constructor(
    private readonly taskRepo: TaskRepository,
    private readonly habitRepo: HabitRepository,
    private readonly plannerRepo: PlannerRepository,
    private readonly noteRepo: NoteRepository
  ) { }

  async getDashboard(date: string = DEFAULT_SEED_DATE) {
    const [{ items: tasks }, habits, { blocks }, note] = await Promise.all([
      this.taskRepo.list({ filter: 'all', limit: 100, offset: 0, date }),
      this.habitRepo.list(date),
      this.plannerRepo.listByDate(date),
      this.noteRepo.findByDate(date),
    ]);

    const completedTasks = tasks.filter((t) => t.completed).length;
    const completedHabits = habits.filter((h) => h.completedToday).length;
    const total = Math.max(1, tasks.length + habits.length);
    const progressPct = Math.round(((completedTasks + completedHabits) / total) * 100);

    return {
      date,
      progressPct,
      summary: {
        tasksCompleted: completedTasks,
        tasksTotal: tasks.length,
        habitsCompleted: completedHabits,
        habitsTotal: habits.length,
        blocksPlanned: blocks.length,
      },
      priorities: tasks.slice(0, 4),
      habits,
      upcomingBlocks: blocks.slice(0, 5),
      dailyNote: note,
    };
  }

  async getInsights(period: 'week' | 'month' | 'all', date: string = DEFAULT_SEED_DATE) {
    const [{ items: tasks }, habits] = await Promise.all([
      this.taskRepo.list({ filter: 'all', limit: 200, offset: 0, date }),
      this.habitRepo.list(date),
    ]);

    const tasksCompleted = tasks.filter((t) => t.completed).length;
    const weekDates = getRecentDates(date, 7);
    const habitCompletionsCount = habits.reduce((acc, h) => acc + h.weekHistory.filter(Boolean).length, 0);
    const habitPossible = Math.max(1, habits.length * 7);
    const habitPct = Math.round((habitCompletionsCount / habitPossible) * 100);
    const taskPct = tasks.length > 0 ? Math.round((tasksCompleted / tasks.length) * 100) : 0;
    const productivityPct = Math.round(taskPct * 0.5 + habitPct * 0.5);

    const categories = (['work', 'study', 'personal', 'health'] as const).map((cat) => {
      const catTasks = tasks.filter((t) => t.category === cat);
      const done = catTasks.filter((t) => t.completed).length;
      const pct = catTasks.length > 0 ? Math.round((done / catTasks.length) * 100) : 0;
      return { category: cat, completed: done, total: catTasks.length, pct };
    });

    const trend = weekDates.map((d, idx) => {
      const doneCount = habits.filter((h) => h.weekHistory[idx]).length;
      const pct = habits.length > 0 ? Math.round((doneCount / habits.length) * 100) : 0;
      return { date: d, pct };
    });

    const bestHabitStreak = habits.reduce((max, h) => Math.max(max, h.streakDays), 0);

    return {
      period,
      date,
      productivityPct,
      deltaPct: 0,
      tasksCompleted,
      tasksTotal: tasks.length,
      habitsCompleted: habitCompletionsCount,
      habitPossible,
      taskStreakDays: tasksCompleted > 0 ? 1 : 0,
      habitStreakDays: bestHabitStreak,
      categories,
      trend,
    };
  }
}
