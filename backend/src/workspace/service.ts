import { randomUUID } from 'node:crypto';
import type { Subject, SubjectInput, Task, TaskInput, Workspace } from '../../../shared/contracts';
import { HttpError } from '../http/errors';
import type { WorkspaceRepository } from './repository';

export class WorkspaceService {
  constructor(readonly repository: WorkspaceRepository) {}

  async task(userId: string, id: string): Promise<Task> {
    const task = await this.repository.findTask(userId, id);
    if (!task) throw new HttpError(404, 'Задача не найдена');
    return task;
  }

  async subject(userId: string, id: string): Promise<Subject> {
    const subject = await this.repository.findSubject(userId, id);
    if (!subject) throw new HttpError(404, 'Предмет не найден');
    return subject;
  }

  async createTask(userId: string, input: TaskInput): Promise<Task> {
    await this.subject(userId, input.subjectId);
    const now = new Date().toISOString();
    const task = { ...input, id: randomUUID(), createdAt: now, updatedAt: now };
    await this.repository.createTask(userId, task);
    return task;
  }

  async updateTask(userId: string, id: string, changes: Partial<TaskInput>): Promise<Task> {
    const previous = await this.task(userId, id);
    if (changes.subjectId) await this.subject(userId, changes.subjectId);
    const task = { ...previous, ...changes, updatedAt: new Date().toISOString() };
    await this.repository.updateTask(userId, task);
    return task;
  }

  async deleteTask(userId: string, id: string): Promise<void> {
    await this.task(userId, id);
    await this.repository.deleteTask(userId, id);
  }

  async createSubject(userId: string, input: SubjectInput): Promise<Subject> {
    const subject = { ...input, id: randomUUID(), createdAt: new Date().toISOString() };
    await this.repository.createSubject(userId, subject);
    return subject;
  }

  async updateSubject(userId: string, id: string, input: SubjectInput): Promise<Subject> {
    const subject = { ...(await this.subject(userId, id)), ...input };
    await this.repository.updateSubject(userId, subject);
    return subject;
  }

  async deleteSubject(userId: string, id: string): Promise<void> {
    await this.subject(userId, id);
    const tasks = await this.repository.listTasks(userId);
    if (tasks.some((task) => task.subjectId === id))
      throw new HttpError(409, 'Сначала перенесите или удалите задачи этого предмета');
    await this.repository.deleteSubject(userId, id);
  }

  async replace(userId: string, input: Workspace): Promise<Workspace> {
    const workspace = { ...input, updatedAt: new Date().toISOString() };
    await this.repository.replace(userId, workspace);
    return workspace;
  }
}
