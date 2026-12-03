import { createSelector } from '@reduxjs/toolkit';

import type { RootState } from '@/app/store';

import { filterTasks } from './taskFilters';
import type { TaskFilters } from './types';

export const selectTasks = (state: RootState) => state.tasks.items;

export const selectFilteredTasks = createSelector(
  [selectTasks, (_state: RootState, filters: TaskFilters) => filters],
  filterTasks,
);
