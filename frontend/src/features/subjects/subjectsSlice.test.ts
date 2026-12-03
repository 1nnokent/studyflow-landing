import { describe, expect, it } from 'vitest';

import { demoWorkspace } from '@/features/workspace/data/demoWorkspace';
import { loadWorkspace } from '@/features/workspace/workspaceSlice';

import subjectsReducer, { createSubject, deleteSubject } from './subjectsSlice';

describe('Редьюсер предметов', () => {
  const document = demoWorkspace('2026-11-19');
  it('добавляет предмет после успешного сохранения', () => {
    const subject = {
      id: 'physics',
      name: 'Физика',
      color: '#668c9e',
      createdAt: new Date().toISOString(),
    };
    const pending = subjectsReducer(undefined, createSubject.pending('create', subject));
    expect(pending.saving).toBe(true);
    const fulfilled = subjectsReducer(pending, createSubject.fulfilled(subject, 'create', subject));
    expect(fulfilled.items).toEqual([subject]);
    expect(fulfilled.saving).toBe(false);
  });
  it('сохраняет предмет и сообщение при отказе в удалении', () => {
    const loaded = subjectsReducer(undefined, loadWorkspace.fulfilled(document, 'load', undefined));
    const rejected = subjectsReducer(
      loaded,
      deleteSubject.rejected(new Error(), 'delete', 'frontend', 'Есть задачи'),
    );
    expect(rejected.items).toHaveLength(4);
    expect(rejected.error).toBe('Есть задачи');
    expect(rejected.saving).toBe(false);
  });
});
