import type { Priority, TaskStatus } from './types';

export const STATUSES = ['todo', 'in_progress', 'done'] as const;

export const PRIORITIES = ['low', 'medium', 'high'] as const;

export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'Запланировано',
  in_progress: 'В работе',
  done: 'Выполнено',
};

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: 'Низкий',
  medium: 'Обычный',
  high: 'Высокий',
};
