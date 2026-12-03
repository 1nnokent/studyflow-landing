import { describe, expect, it } from 'vitest';

import { demoWorkspace } from '@/features/workspace/data/demoWorkspace';
import { emptyWorkspace } from '@/features/workspace/workspaceSchema';
import { loadWorkspace, replaceWorkspace } from '@/features/workspace/workspaceSlice';

import tasksReducer, { updateTask } from './tasksSlice';

describe('Редьюсер задач', () => {
  const document = demoWorkspace('2026-11-19');
  it('при неудачном сохранении оставляет задачу без изменений', () => {
    const loaded = tasksReducer(undefined, loadWorkspace.fulfilled(document, 'load', undefined));
    const arg = { id: 'layout', changes: { status: 'done' as const } };
    const pending = tasksReducer(loaded, updateTask.pending('save', arg));
    expect(pending.pendingIds).toContain('layout');
    const failed = tasksReducer(
      pending,
      updateTask.rejected(new Error(), 'save', arg, 'Ошибка записи'),
    );
    expect(failed.items.find((task) => task.id === 'layout')?.status).toBe('in_progress');
    expect(failed.pendingIds).toEqual([]);
    expect(failed.mutationError).toBe('Ошибка записи');
  });
  it('полностью заменяет план после явного сброса', () => {
    const loaded = tasksReducer(undefined, loadWorkspace.fulfilled(document, 'load', undefined));
    const empty = emptyWorkspace();
    const replaced = tasksReducer(loaded, replaceWorkspace.fulfilled(empty, 'replace', empty));
    expect(replaced.items).toEqual([]);
  });
});
