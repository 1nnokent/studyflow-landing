import { validateSubject } from '@/features/subjects/subjectValidation';
import type { Subject, SubjectInput } from '@/features/subjects/types';
import { validateTask } from '@/features/tasks/taskValidation';
import type { Task, TaskInput } from '@/features/tasks/types';
import { demoWorkspace } from '@/features/workspace/data/demoWorkspace';
import type { Workspace } from '@/features/workspace/types';
import { parseWorkspace } from '@/features/workspace/workspaceSchema';

export const STORAGE_KEY = 'studyflow.workspace.v1';

export interface WorkspaceApi {
  load(): Promise<Workspace>;
  createTask(input: TaskInput): Promise<Task>;
  updateTask(id: string, changes: Partial<TaskInput>): Promise<Task>;
  deleteTask(id: string): Promise<string>;
  createSubject(input: SubjectInput): Promise<Subject>;
  updateSubject(id: string, input: SubjectInput): Promise<Subject>;
  deleteSubject(id: string): Promise<string>;
  replace(workspace: Workspace): Promise<Workspace>;
}

type StorageAccess = Pick<Storage, 'getItem' | 'setItem'>;

export function createLocalWorkspaceApi(
  options: {
    storage?: () => StorageAccess;
    delayMs?: number;
  } = {},
): WorkspaceApi {
  const getStorage = options.storage ?? (() => window.localStorage);
  const wait = () => new Promise<void>((resolve) => setTimeout(resolve, options.delayMs ?? 180));

  function save(workspace: Workspace): void {
    try {
      getStorage().setItem(STORAGE_KEY, JSON.stringify(workspace));
    } catch {
      throw new Error(
        'Не удалось сохранить изменения. Проверьте, разрешено ли браузеру хранить данные и достаточно ли свободного места.',
      );
    }
  }

  function read(): Workspace {
    let raw: string | null;
    try {
      raw = getStorage().getItem(STORAGE_KEY);
    } catch {
      throw new Error(
        'Хранилище браузера недоступно. Разрешите хранение данных и попробуйте снова.',
      );
    }
    if (raw === null) {
      const demo = demoWorkspace();
      save(demo);
      return demo;
    }
    try {
      return parseWorkspace(raw);
    } catch {
      throw new Error(
        'Сохранённый план повреждён или имеет неподдерживаемый формат. Можно повторить загрузку или начать новый план.',
      );
    }
  }

  async function updateWorkspace<T>(mutate: (workspace: Workspace) => T): Promise<T> {
    await wait();
    // Читаем актуальный план, чтобы параллельные операции не затирали изменения.
    const workspace = read();
    const result = mutate(workspace);
    workspace.updatedAt = new Date().toISOString();
    save(workspace);
    return result;
  }

  function assertValidTaskInput(input: TaskInput, subjects: Subject[]) {
    const error = Object.values(validateTask(input, subjects))[0];
    if (error) {
      throw new Error(error);
    }
  }

  return {
    async load() {
      await wait();
      return read();
    },
    createTask(input) {
      return updateWorkspace((workspace) => {
        assertValidTaskInput(input, workspace.subjects);
        const now = new Date().toISOString();
        const task: Task = {
          ...input,
          title: input.title.trim(),
          id: crypto.randomUUID(),
          createdAt: now,
          updatedAt: now,
        };
        workspace.tasks.push(task);
        return task;
      });
    },
    updateTask(id, changes) {
      return updateWorkspace((workspace) => {
        const index = workspace.tasks.findIndex((task) => task.id === id);
        const previous = workspace.tasks[index];
        if (!previous) {
          throw new Error('Задача не найдена. Обновите страницу.');
        }
        const task = { ...previous, ...changes, updatedAt: new Date().toISOString() };
        task.title = task.title.trim();
        assertValidTaskInput(task, workspace.subjects);
        workspace.tasks[index] = task;
        return task;
      });
    },
    deleteTask(id) {
      return updateWorkspace((workspace) => {
        if (!workspace.tasks.some((task) => task.id === id)) {
          throw new Error('Задача уже удалена');
        }
        workspace.tasks = workspace.tasks.filter((task) => task.id !== id);
        return id;
      });
    },
    createSubject(input) {
      return updateWorkspace((workspace) => {
        const error = Object.values(validateSubject(input, workspace.subjects))[0];
        if (error) {
          throw new Error(error);
        }
        const subject = {
          ...input,
          name: input.name.trim(),
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
        };
        workspace.subjects.push(subject);
        return subject;
      });
    },
    updateSubject(id, input) {
      return updateWorkspace((workspace) => {
        const subject = workspace.subjects.find((entry) => entry.id === id);
        if (!subject) {
          throw new Error('Предмет не найден');
        }
        const error = Object.values(validateSubject(input, workspace.subjects, id))[0];
        if (error) {
          throw new Error(error);
        }
        Object.assign(subject, { ...input, name: input.name.trim() });
        return subject;
      });
    },
    deleteSubject(id) {
      return updateWorkspace((workspace) => {
        if (!workspace.subjects.some((subject) => subject.id === id)) {
          throw new Error('Предмет не найден');
        }
        if (workspace.tasks.some((task) => task.subjectId === id)) {
          throw new Error('Сначала перенесите или удалите задачи этого предмета');
        }
        workspace.subjects = workspace.subjects.filter((subject) => subject.id !== id);
        return id;
      });
    },
    async replace(workspace) {
      await wait();
      const valid = parseWorkspace(JSON.stringify(workspace));
      save(valid);
      return valid;
    },
  };
}
