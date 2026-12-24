import { NotFoundError } from '@/lib/errors';
import type { CreateHabitInput, UpdateHabitInput } from '@/lib/validation';
import { HabitRepository } from '@/server/repositories/habit.repository';

export class HabitService {
  constructor(private readonly repo: HabitRepository) {}

  list(refDate: string) {
    return this.repo.list(refDate);
  }

  async getById(id: string, refDate?: string) {
    const habit = await this.repo.findById(id, refDate);
    if (!habit) throw new NotFoundError('Habit', id);
    return habit;
  }

  create(input: CreateHabitInput) {
    return this.repo.create(input);
  }

  async update(id: string, input: UpdateHabitInput) {
    const habit = await this.repo.update(id, input);
    if (!habit) throw new NotFoundError('Habit', id);
    return habit;
  }

  async remove(id: string) {
    const deleted = await this.repo.softDelete(id);
    if (!deleted) throw new NotFoundError('Habit', id);
    return { deleted: true, id };
  }

  async toggle(id: string, date: string, note?: string) {
    const habit = await this.repo.toggleCompletion(id, date, note);
    if (!habit) throw new NotFoundError('Habit', id);
    return habit;
  }
}
