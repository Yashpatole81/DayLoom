export type Priority = 'low' | 'medium' | 'high';
export type Category = 'work' | 'study' | 'personal' | 'health';
export type TaskFilter = 'all' | 'today' | 'upcoming' | 'overdue' | 'completed';
export type HabitFrequency = 'daily' | 'weekdays' | 'custom';
export type HabitIconName =
  | 'dumbbell'
  | 'book'
  | 'droplet'
  | 'code'
  | 'sun'
  | 'leaf'
  | 'music'
  | 'heart';
export type BlockTint = 'peach' | 'blue' | 'lavender' | 'sage' | 'yellow' | 'pink';
export type InsightPeriod = 'week' | 'month' | 'all';

export interface Subtask {
  readonly id: string;
  readonly title: string;
  readonly completed: boolean;
}

export interface Task {
  readonly id: string;
  readonly title: string;
  readonly notes: string;
  readonly category: Category;
  readonly priority: Priority;
  readonly dueLabel: string;
  readonly dueDate: string;
  readonly completed: boolean;
  readonly overdue: boolean;
  readonly reminderTime?: string;
  readonly plannedBlockLabel?: string;
  readonly subtasks: readonly Subtask[];
}

export interface Habit {
  readonly id: string;
  readonly title: string;
  readonly shortLabel: string;
  readonly icon: HabitIconName;
  readonly frequency: HabitFrequency;
  readonly weekdays: readonly number[];
  readonly reminderTime: string;
  readonly completedToday: boolean;
  readonly streakDays: number;
  readonly bestStreakDays: number;
  readonly weekHistory: readonly boolean[];
}

export interface ScheduleBlock {
  readonly id: string;
  readonly title: string;
  readonly date: string;
  readonly startTime: string; // HH:mm
  readonly endTime: string; // HH:mm
  readonly startHour: number;
  readonly durationHours: number;
  readonly timeLabel: string;
  readonly durationLabel: string;
  readonly tint: BlockTint;
  readonly icon: 'sun' | 'laptop' | 'code' | 'utensils' | 'star' | 'book' | 'dumbbell';
  readonly notes?: string;
  readonly linkedLabel?: string;
}
