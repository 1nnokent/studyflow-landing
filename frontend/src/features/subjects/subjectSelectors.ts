import type { RootState } from '@/app/store';

export const selectSubjects = (state: RootState) => state.subjects.items;
