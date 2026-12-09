import type { Subject, Task, Workspace } from '../../../shared/contracts';
import type { Database, SqlStatement } from '../database/types';

const TASK_COLUMNS =
  'id, title, description, subject_id AS subjectId, due_date AS dueDate, status, priority, created_at AS createdAt, updated_at AS updatedAt';
const SUBJECT_COLUMNS = 'id, name, color, created_at AS createdAt';
const normalizeName = (name: string) => name.trim().toLocaleLowerCase('ru');

function subjectInsert(userId: string, subject: Subject): SqlStatement {
  return {
    sql: 'INSERT INTO subjects (user_id, id, name, normalized_name, color, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    params: [
      userId,
      subject.id,
      subject.name,
      normalizeName(subject.name),
      subject.color,
      subject.createdAt,
    ],
  };
}

function taskInsert(userId: string, task: Task): SqlStatement {
  return {
    sql: 'INSERT INTO tasks (user_id, id, title, description, subject_id, due_date, status, priority, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    params: [
      userId,
      task.id,
      task.title,
      task.description,
      task.subjectId,
      task.dueDate,
      task.status,
      task.priority,
      task.createdAt,
      task.updatedAt,
    ],
  };
}

export class WorkspaceRepository {
  constructor(private readonly database: Database) {}

  listTasks(userId: string): Promise<Task[]> {
    return this.database.all<Task>(
      `SELECT ${TASK_COLUMNS} FROM tasks WHERE user_id = ? ORDER BY created_at, id`,
      [userId],
    );
  }

  findTask(userId: string, id: string): Promise<Task | null> {
    return this.database.get<Task>(
      `SELECT ${TASK_COLUMNS} FROM tasks WHERE user_id = ? AND id = ?`,
      [userId, id],
    );
  }

  listSubjects(userId: string): Promise<Subject[]> {
    return this.database.all<Subject>(
      `SELECT ${SUBJECT_COLUMNS} FROM subjects WHERE user_id = ? ORDER BY created_at, id`,
      [userId],
    );
  }

  findSubject(userId: string, id: string): Promise<Subject | null> {
    return this.database.get<Subject>(
      `SELECT ${SUBJECT_COLUMNS} FROM subjects WHERE user_id = ? AND id = ?`,
      [userId, id],
    );
  }

  async load(userId: string): Promise<Workspace> {
    const metadata = await this.database.get<{ mode: Workspace['mode']; updatedAt: string }>(
      'SELECT mode, updated_at AS updatedAt FROM workspaces WHERE user_id = ?',
      [userId],
    );
    if (!metadata) throw new Error('План пользователя не найден');
    const [tasks, subjects] = await Promise.all([
      this.listTasks(userId),
      this.listSubjects(userId),
    ]);
    return { schemaVersion: 1, ...metadata, tasks, subjects };
  }

  private async mutate(userId: string, statements: SqlStatement[]) {
    await this.database.batch([
      ...statements,
      {
        sql: 'UPDATE workspaces SET updated_at = ? WHERE user_id = ?',
        params: [new Date().toISOString(), userId],
      },
    ]);
  }

  createTask(userId: string, task: Task): Promise<void> {
    return this.mutate(userId, [taskInsert(userId, task)]);
  }

  updateTask(userId: string, task: Task): Promise<void> {
    return this.mutate(userId, [
      {
        sql: 'UPDATE tasks SET title = ?, description = ?, subject_id = ?, due_date = ?, status = ?, priority = ?, updated_at = ? WHERE user_id = ? AND id = ?',
        params: [
          task.title,
          task.description,
          task.subjectId,
          task.dueDate,
          task.status,
          task.priority,
          task.updatedAt,
          userId,
          task.id,
        ],
      },
    ]);
  }

  deleteTask(userId: string, id: string): Promise<void> {
    return this.mutate(userId, [
      { sql: 'DELETE FROM tasks WHERE user_id = ? AND id = ?', params: [userId, id] },
    ]);
  }

  createSubject(userId: string, subject: Subject): Promise<void> {
    return this.mutate(userId, [subjectInsert(userId, subject)]);
  }

  updateSubject(userId: string, subject: Subject): Promise<void> {
    return this.mutate(userId, [
      {
        sql: 'UPDATE subjects SET name = ?, normalized_name = ?, color = ? WHERE user_id = ? AND id = ?',
        params: [subject.name, normalizeName(subject.name), subject.color, userId, subject.id],
      },
    ]);
  }

  deleteSubject(userId: string, id: string): Promise<void> {
    return this.mutate(userId, [
      { sql: 'DELETE FROM subjects WHERE user_id = ? AND id = ?', params: [userId, id] },
    ]);
  }

  replace(userId: string, workspace: Workspace): Promise<void> {
    return this.database.batch([
      { sql: 'DELETE FROM tasks WHERE user_id = ?', params: [userId] },
      { sql: 'DELETE FROM subjects WHERE user_id = ?', params: [userId] },
      ...workspace.subjects.map((subject) => subjectInsert(userId, subject)),
      ...workspace.tasks.map((task) => taskInsert(userId, task)),
      {
        sql: 'UPDATE workspaces SET mode = ?, updated_at = ? WHERE user_id = ?',
        params: [workspace.mode, workspace.updatedAt, userId],
      },
    ]);
  }
}
