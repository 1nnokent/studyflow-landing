import { describe, expect, it, vi } from 'vitest';

import { createAppStore } from '@/app/store';

import { createLocalWorkspaceApi } from './api/workspaceApi';
import { demoWorkspace } from './data/demoWorkspace';
import { emptyWorkspace } from './workspaceSchema';
import workspaceReducer, { loadWorkspace, replaceWorkspace } from './workspaceSlice';

describe('Состояние учебного плана', () => {
  it('обрабатывает загрузку, успешное чтение и ошибку', () => {
    const workspace = demoWorkspace('2026-11-19');
    const pending = workspaceReducer(undefined, loadWorkspace.pending('load', undefined));
    expect(pending.status).toBe('loading');
    const loaded = workspaceReducer(pending, loadWorkspace.fulfilled(workspace, 'load', undefined));
    expect(loaded.status).toBe('succeeded');
    expect(loaded.mode).toBe('demo');
    const failed = workspaceReducer(
      pending,
      loadWorkspace.rejected(new Error(), 'load', undefined, 'Нет доступа'),
    );
    expect(failed.status).toBe('failed');
    expect(failed.error).toBe('Нет доступа');
  });
  it('после очистки восстанавливается из ошибки в пустой личный план', () => {
    const failed = workspaceReducer(
      undefined,
      loadWorkspace.rejected(new Error(), 'load', undefined, 'Повреждённые данные'),
    );
    const empty = emptyWorkspace();
    const replaced = workspaceReducer(failed, replaceWorkspace.fulfilled(empty, 'reset', empty));
    expect(replaced.status).toBe('succeeded');
    expect(replaced.mode).toBe('personal');
    expect(replaced.error).toBeNull();
    expect(replaced.replacing).toBe(false);
  });
  it('при ошибке замены сохраняет текущий режим и снимает состояние ожидания', () => {
    const workspace = demoWorkspace('2026-11-19');
    const loaded = workspaceReducer(
      undefined,
      loadWorkspace.fulfilled(workspace, 'load', undefined),
    );
    const empty = emptyWorkspace();
    const pending = workspaceReducer(loaded, replaceWorkspace.pending('reset', empty));
    expect(pending.replacing).toBe(true);
    const failed = workspaceReducer(
      pending,
      replaceWorkspace.rejected(new Error(), 'reset', empty, 'Ошибка записи'),
    );
    expect(failed.mode).toBe('demo');
    expect(failed.replacing).toBe(false);
    expect(failed.replacementError).toBe('Ошибка записи');
  });
  it('не запускает повторное чтение, пока предыдущая загрузка ещё выполняется', async () => {
    const api = createLocalWorkspaceApi({ delayMs: 0 });
    const load = vi.spyOn(api, 'load');
    const store = createAppStore(api);
    const firstLoad = store.dispatch(loadWorkspace());
    await store.dispatch(loadWorkspace());
    await firstLoad;
    expect(load).toHaveBeenCalledTimes(1);
    expect(store.getState().workspace.status).toBe('succeeded');
  });
});
