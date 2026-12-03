import { PRIORITIES, STATUSES } from './constants';
import type { TaskFilters } from './types';

const PERIODS = ['all', 'today', 'week', 'overdue'] as const;

const SORT_ORDERS = ['due', 'newest', 'priority'] as const;

function readOption<T extends string>(value: string | null, options: readonly T[], fallback: T): T {
  return options.find((option) => option === value) ?? fallback;
}

export function parseTaskFilters(params: URLSearchParams): TaskFilters {
  return {
    search: params.get('search') ?? '',
    subjectId: params.get('subject') ?? '',
    status: readOption(params.get('status'), STATUSES, ''),
    priority: readOption(params.get('priority'), PRIORITIES, ''),
    period: readOption(params.get('period'), PERIODS, 'all'),
    sort: readOption(params.get('sort'), SORT_ORDERS, 'due'),
  };
}

export function parseTaskPage(params: URLSearchParams, pageCount: number): number {
  const page = Number(params.get('page'));
  if (!Number.isInteger(page) || page < 1) {
    return 1;
  }

  return Math.min(page, pageCount);
}
