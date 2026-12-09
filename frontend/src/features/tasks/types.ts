import type { Priority, TaskStatus } from '@shared/contracts';
export type { Priority, TaskStatus, Task, TaskInput } from '@shared/contracts';

export interface TaskFilters {
  search: string;
  subjectId: string;
  status: TaskStatus | '';
  priority: Priority | '';
  period: 'all' | 'today' | 'week' | 'overdue';
  sort: 'due' | 'newest' | 'priority';
}
