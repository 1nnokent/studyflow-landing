import { describe, expect, it } from 'vitest';

import { addDays, isValidDate } from './dates';

describe('Календарные даты', () => {
  it('проверяет реальные даты и високосный год', () => {
    expect(isValidDate('2024-02-29')).toBe(true);
    expect(isValidDate('2026-02-29')).toBe(false);
    expect(isValidDate('2026-04-31')).toBe(false);
    expect(isValidDate('19.11.2026')).toBe(false);
  });
  it('прибавляет дни через границу месяца и года', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2024-03-01', -1)).toBe('2024-02-29');
  });
});
