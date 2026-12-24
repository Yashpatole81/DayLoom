import { NotFoundError } from '@/lib/errors';
import type { CreateTaskInput, TaskQuery, UpdateTaskInput } from '@/lib/validation';
import { TaskRepository } from '@/server/repositories/task.repository';

export class TaskService {
  constructor(private readonly repo: TaskRepository) {}

  list(query: TaskQuery) {
    return this.repo.list(query);
  }

  async getById(id: string) {
    const task = await this.repo.findById(id);
    if (!task) throw new NotFoundError('Task', id);
    return task;
  }

  create(input: CreateTaskInput) {
    return this.repo.create(input);
  }

  async update(id: string, input: UpdateTaskInput) {
    const task = await this.repo.update(id, input);
    if (!task) throw new NotFoundError('Task', id);
    return task;
  }

  async remove(id: string) {
    const deleted = await this.repo.softDelete(id);
    if (!deleted) throw new NotFoundError('Task', id);
    return { deleted: true, id };
  }

  async addSubtask(taskId: string, title: string) {
    await this.getById(taskId);
    return this.repo.addSubtask(taskId, title);
  }

  async updateSubtask(taskId: string, subtaskId: string, patch: { title?: string; completed?: boolean; position?: number }) {
    const updated = await this.repo.updateSubtask(taskId, subtaskId, patch);
    if (!updated) throw new NotFoundError('Subtask', subtaskId);
    return updated;
  }

  async removeSubtask(taskId: string, subtaskId: string) {
    const deleted = await this.repo.deleteSubtask(taskId, subtaskId);
    if (!deleted) throw new NotFoundError('Subtask', subtaskId);
    return { deleted: true, id: subtaskId };
  }
}
