import type { Subject } from '@/features/subjects/types';
import type { Task } from '@/features/tasks/types';

export type LoadStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export interface Workspace {
  schemaVersion: 1;
  mode: 'demo' | 'personal';
  updatedAt: string;
  tasks: Task[];
  subjects: Subject[];
}
