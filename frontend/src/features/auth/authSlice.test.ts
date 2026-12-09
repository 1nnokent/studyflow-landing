import { afterEach, describe, expect, it, vi } from 'vitest';
import type { AuthSession } from '@shared/contracts';
import { createAppStore } from '@/app/store';
import { createLocalWorkspaceApi } from '@/features/workspace/api/workspaceApi';
import { loadWorkspace } from '@/features/workspace/workspaceSlice';
import { ApiError } from '@/shared/api/httpClient';
import type { AuthApi } from './authApi';
import { login, logout, restoreSession } from './authSlice';
import { clearSession, readSession, saveSession } from './sessionStorage';

const session: AuthSession = {
  token: 'test-token',
  expiresAt: '2099-01-01T00:00:00.000Z',
  user: {
    id: 'user',
    email: 'student@example.test',
    name: 'Студент',
    createdAt: '2026-12-09T00:00:00.000Z',
  },
};
function api(): AuthApi {
  return {
    login: vi.fn().mockResolvedValue(session),
    register: vi.fn().mockResolvedValue(session),
    logout: vi.fn().mockResolvedValue(undefined),
    me: vi.fn().mockResolvedValue(session.user),
  };
}
afterEach(clearSession);

describe('Авторизация и очистка личного состояния', () => {
  it('сохраняет вход и восстанавливает пользователя после обновления', async () => {
    const store = createAppStore(createLocalWorkspaceApi({ delayMs: 0 }), api());
    await store.dispatch(login({ email: session.user.email, password: 'password' }));
    expect(store.getState().auth.user).toEqual(session.user);
    expect(readSession()?.token).toBe(session.token);
    const restored = createAppStore(createLocalWorkspaceApi({ delayMs: 0 }), api());
    await restored.dispatch(restoreSession());
    expect(restored.getState().auth.status).toBe('authenticated');
  });
  it('при выходе очищает задачи предыдущего пользователя даже при потере сети', async () => {
    const auth = api();
    vi.mocked(auth.logout).mockRejectedValue(new Error('offline'));
    const store = createAppStore(createLocalWorkspaceApi({ delayMs: 0 }), auth);
    await store.dispatch(login({ email: session.user.email, password: 'password' }));
    await store.dispatch(loadWorkspace());
    expect(store.getState().tasks.items.length).toBeGreaterThan(0);
    await store.dispatch(logout());
    expect(store.getState().tasks.items).toEqual([]);
    expect(store.getState().subjects.items).toEqual([]);
    expect(store.getState().auth.status).toBe('anonymous');
    expect(readSession()).toBeNull();
  });
  it('при истёкшей сессии открывает вход, а при сетевой ошибке предлагает повторную попытку', async () => {
    saveSession(session);
    const auth = api();
    vi.mocked(auth.me).mockRejectedValue(new ApiError('Сессия истекла', 401));
    const store = createAppStore(createLocalWorkspaceApi(), auth);
    await store.dispatch(restoreSession());
    expect(store.getState().auth.status).toBe('anonymous');
    saveSession(session);
    vi.mocked(auth.me).mockRejectedValue(new ApiError('Сервер недоступен', 0));
    await store.dispatch(restoreSession());
    expect(store.getState().auth.status).toBe('unavailable');
    expect(readSession()?.token).toBe(session.token);
  });
});
