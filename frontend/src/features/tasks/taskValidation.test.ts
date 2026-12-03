import { describe, expect, it } from 'vitest';

import { demoWorkspace } from '@/features/workspace/data/demoWorkspace';

import { validateTask } from './taskValidation';

describe('Проверка полей задачи', () => {
  const document = demoWorkspace('2026-11-19');
  it('проверяет обязательные поля, дату и существование предмета', () => {
    const errors = validateTask(
      { ...document.tasks[0]!, title: ' ', subjectId: 'missing', dueDate: '2026-02-30' },
      document.subjects,
    );
    expect(Object.keys(errors)).toEqual(['title', 'subjectId', 'dueDate']);
  });
});
