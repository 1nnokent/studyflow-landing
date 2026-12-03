import { describe, expect, it } from 'vitest';

import { demoWorkspace } from '@/features/workspace/data/demoWorkspace';

import { DEFAULT_FILTERS, filterTasks, getProgress, taskCount } from './taskFilters';

describe('Фильтры и прогресс', () => {
  const document = demoWorkspace('2026-11-19');
  it('совместно применяет предмет, приоритет и срок', () => {
    const result = filterTasks(
      document.tasks,
      { ...DEFAULT_FILTERS, subjectId: 'math', priority: 'high', period: 'overdue' },
      '2026-11-19',
    );
    expect(result.map((task) => task.id)).toEqual(['math-practice']);
  });
  it('нормализует регистр и букву ё в поиске', () => {
    const task = { ...document.tasks[0]!, title: '  Ещё один конспект' };
    expect(filterTasks([task], { ...DEFAULT_FILTERS, search: 'ЕЩЕ' })).toEqual([task]);
  });
  it('оставляет задачи без срока в конце сортировки', () => {
    const result = filterTasks(document.tasks, DEFAULT_FILTERS);
    expect(result.at(-1)?.id).toBe('personal-project');
    expect(document.tasks[0]?.id).toBe('layout');
  });
  it('вычисляет прогресс и корректно обрабатывает пустой план', () => {
    expect(getProgress(document.tasks)).toEqual({ done: 3, total: 10, percent: 30 });
    expect(getProgress([])).toEqual({ done: 0, total: 0, percent: 0 });
    expect(taskCount(11)).toBe('11 задач');
    expect(taskCount(22)).toBe('22 задачи');
  });
});
