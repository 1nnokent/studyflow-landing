export type TaskStatus = 'todo' | 'in_progress' | 'done';

export type Priority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  description: string;
  subjectId: string;
  dueDate: string | null;
  status: TaskStatus;
  priority: Priority;
  createdAt: string;
  updatedAt: string;
}

export type TaskInput = Pick<
  Task,
  'title' | 'description' | 'subjectId' | 'dueDate' | 'status' | 'priority'
>;

export interface TaskFilters {
  search: string;
  subjectId: string;
  status: TaskStatus | '';
  priority: Priority | '';
  period: 'all' | 'today' | 'week' | 'overdue';
  sort: 'due' | 'newest' | 'priority';
}
