import type { Subject } from '@/features/subjects/types';
import { isValidDate } from '@/shared/lib/dates';

import { PRIORITIES, STATUSES } from './constants';
import type { TaskInput } from './types';

export type TaskErrors = Partial<Record<keyof TaskInput, string>>;

export function validateTask(input: TaskInput, subjects: readonly Subject[]): TaskErrors {
  const errors: TaskErrors = {};
  if (!input.title.trim()) {
    errors.title = 'Введите название задачи';
  } else if (input.title.trim().length > 120) {
    errors.title = 'Название должно быть не длиннее 120 символов';
  }
  if (input.description.length > 3000) {
    errors.description = 'Описание должно быть не длиннее 3000 символов';
  }
  if (!subjects.some((subject) => subject.id === input.subjectId)) {
    errors.subjectId = 'Выберите существующий предмет';
  }
  if (input.dueDate !== null && !isValidDate(input.dueDate)) {
    errors.dueDate = 'Укажите корректную дату';
  }
  if (!STATUSES.includes(input.status)) {
    errors.status = 'Выберите статус';
  }
  if (!PRIORITIES.includes(input.priority)) {
    errors.priority = 'Выберите приоритет';
  }

  return errors;
}
