import { describe, expect, it } from 'vitest';

import { demoWorkspace } from './data/demoWorkspace';
import { parseWorkspace } from './workspaceSchema';

describe('Проверка резервной копии', () => {
  const document = demoWorkspace('2026-11-19');
  it('восстанавливает корректную копию', () => {
    expect(parseWorkspace(JSON.stringify(document))).toEqual(document);
  });
  it('отклоняет нарушенную связь с предметом', () => {
    const copy = structuredClone(document);
    copy.tasks[0]!.subjectId = 'missing';
    expect(() => parseWorkspace(JSON.stringify(copy))).toThrow(/отсутствующий предмет/);
  });
  it('отклоняет повторяющиеся и небезопасные идентификаторы', () => {
    const duplicate = structuredClone(document);
    duplicate.tasks.push(duplicate.tasks[0]!);
    expect(() => parseWorkspace(JSON.stringify(duplicate))).toThrow(/повторяется/);
    const invalidId = structuredClone(document);
    invalidId.tasks[0]!.id = '../tasks';
    expect(() => parseWorkspace(JSON.stringify(invalidId))).toThrow(/некорректная задача/);
  });
});
