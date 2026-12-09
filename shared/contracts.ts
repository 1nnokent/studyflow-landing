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

export interface Subject {
  id: string;
  name: string;
  color: string;
  createdAt: string;
}

export type SubjectInput = Pick<Subject, 'name' | 'color'>;

export interface Workspace {
  schemaVersion: 1;
  mode: 'demo' | 'personal';
  updatedAt: string;
  tasks: Task[];
  subjects: Subject[];
}

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface LoginInput {
  email: string;
  password: string;
}
export interface RegisterInput extends LoginInput {
  name: string;
}
export interface AuthSession {
  user: User;
  token: string;
  expiresAt: string;
}
export interface ApiErrorBody {
  error: { message: string; fields?: Record<string, string> };
}
