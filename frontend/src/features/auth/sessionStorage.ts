import type { AuthSession } from '@shared/contracts';

const SESSION_KEY = 'studyflow.session.v1';
let memorySession: AuthSession | null = null;

export function readSession(): AuthSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return memorySession;
    const saved: unknown = JSON.parse(raw);
    if (
      typeof saved !== 'object' ||
      saved === null ||
      !('token' in saved) ||
      typeof saved.token !== 'string' ||
      !('expiresAt' in saved) ||
      typeof saved.expiresAt !== 'string' ||
      !Number.isFinite(Date.parse(saved.expiresAt)) ||
      Date.parse(saved.expiresAt) <= Date.now()
    ) {
      clearSession();
      return null;
    }
    return saved as AuthSession;
  } catch {
    return memorySession;
  }
}

export function saveSession(session: AuthSession): void {
  memorySession = session;
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    /* Сессия остаётся доступной до обновления страницы. */
  }
}

export function clearSession(): void {
  memorySession = null;
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    /* Хранилище может быть отключено в браузере. */
  }
}
