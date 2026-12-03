import { describe, expect, it } from 'vitest';

import { DEFAULT_FILTERS } from './taskFilters';
import { parseTaskFilters, parseTaskPage } from './taskSearchParams';

describe('Параметры списка задач в адресной строке', () => {
  it('читает совместные фильтры и сортировку', () => {
    const params = new URLSearchParams(
      'search=React&subject=frontend&status=todo&priority=high&period=week&sort=priority',
    );
    expect(parseTaskFilters(params)).toEqual({
      search: 'React',
      subjectId: 'frontend',
      status: 'todo',
      priority: 'high',
      period: 'week',
      sort: 'priority',
    });
  });
  it('заменяет неизвестные статусы, приоритеты, сроки и сортировки значениями по умолчанию', () => {
    const params = new URLSearchParams(
      'status=unknown&priority=unknown&period=unknown&sort=unknown',
    );
    expect(parseTaskFilters(params)).toEqual(DEFAULT_FILTERS);
  });
  it('отклоняет дробные, отрицательные и нечисловые номера страниц', () => {
    for (const value of ['1.5', '-2', 'NaN', 'Infinity', '0', '']) {
      expect(parseTaskPage(new URLSearchParams({ page: value }), 5)).toBe(1);
    }
  });
  it('ограничивает страницу доступным диапазоном', () => {
    expect(parseTaskPage(new URLSearchParams('page=2'), 5)).toBe(2);
    expect(parseTaskPage(new URLSearchParams('page=100'), 5)).toBe(5);
  });
});
