import { describe, expect, it } from 'vitest';

import { isOverdue, isThisWeek } from './taskDeadlines';

describe('Сроки задач', () => {
  it('не считает сегодняшние и выполненные задачи просроченными', () => {
    expect(isOverdue({ dueDate: '2026-11-18', status: 'todo' }, '2026-11-19')).toBe(true);
    expect(isOverdue({ dueDate: '2026-11-19', status: 'todo' }, '2026-11-19')).toBe(false);
    expect(isOverdue({ dueDate: '2026-11-18', status: 'done' }, '2026-11-19')).toBe(false);
    expect(isOverdue({ dueDate: null, status: 'todo' }, '2026-11-19')).toBe(false);
  });
  it('ограничивает ближайшую неделю семью календарными днями', () => {
    expect(isThisWeek({ dueDate: '2026-11-25', status: 'todo' }, '2026-11-19')).toBe(true);
    expect(isThisWeek({ dueDate: '2026-11-26', status: 'todo' }, '2026-11-19')).toBe(false);
    expect(isThisWeek({ dueDate: '2026-11-20', status: 'done' }, '2026-11-19')).toBe(false);
  });
});
