import { NotFoundError } from '@/lib/errors';
import type { CreateEventInput, UpdateEventInput } from '@/lib/validation';
import { PlannerRepository } from '@/server/repositories/planner.repository';
import { TaskRepository } from '@/server/repositories/task.repository';
import { HabitRepository } from '@/server/repositories/habit.repository';

export class PlannerService {
  constructor(
    private readonly plannerRepo: PlannerRepository,
    private readonly taskRepo: TaskRepository,
    private readonly habitRepo: HabitRepository
  ) {}

  listByDate(date: string) {
    return this.plannerRepo.listByDate(date);
  }

  async create(input: CreateEventInput) {
    if (input.linkedTaskId) {
      const task = await this.taskRepo.findById(input.linkedTaskId);
      if (!task) throw new NotFoundError('Task', input.linkedTaskId);
    }
    if (input.linkedHabitId) {
      const habit = await this.habitRepo.findById(input.linkedHabitId);
      if (!habit) throw new NotFoundError('Habit', input.linkedHabitId);
    }
    return this.plannerRepo.create(input);
  }

  async update(id: string, input: UpdateEventInput) {
    if (input.linkedTaskId) {
      const task = await this.taskRepo.findById(input.linkedTaskId);
      if (!task) throw new NotFoundError('Task', input.linkedTaskId);
    }
    if (input.linkedHabitId) {
      const habit = await this.habitRepo.findById(input.linkedHabitId);
      if (!habit) throw new NotFoundError('Habit', input.linkedHabitId);
    }
    const block = await this.plannerRepo.update(id, input);
    if (!block) throw new NotFoundError('Schedule block', id);
    return block;
  }

  async remove(id: string) {
    const deleted = await this.plannerRepo.softDelete(id);
    if (!deleted) throw new NotFoundError('Schedule block', id);
    return { deleted: true, id };
  }
}
