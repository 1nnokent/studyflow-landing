import { describe, expect, it } from 'vitest';

import { demoWorkspace } from '@/features/workspace/data/demoWorkspace';

import { validateSubject } from './subjectValidation';

describe('Проверка полей предмета', () => {
  const document = demoWorkspace('2026-11-19');
  it('находит дубликаты предметов после удаления пробелов и изменения регистра', () => {
    expect(
      validateSubject({ name: ' FRONTEND ', color: '#b97850' }, document.subjects).name,
    ).toBeDefined();
    expect(
      validateSubject({ name: 'Frontend', color: '#b97850' }, document.subjects, 'frontend'),
    ).toEqual({});
  });
});
