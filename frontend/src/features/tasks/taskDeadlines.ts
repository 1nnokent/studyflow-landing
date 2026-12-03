import { addDays, dateOnly } from '@/shared/lib/dates';

import type { Task } from './types';

export function isOverdue(task: Pick<Task, 'dueDate' | 'status'>, today = dateOnly()): boolean {
  return task.status !== 'done' && task.dueDate !== null && task.dueDate < today;
}

export function isThisWeek(task: Pick<Task, 'dueDate' | 'status'>, today = dateOnly()): boolean {
  return (
    task.status !== 'done' &&
    task.dueDate !== null &&
    task.dueDate >= today &&
    task.dueDate < addDays(today, 7)
  );
}
