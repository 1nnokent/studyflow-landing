import { useEffect, type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { AuthPage } from '@/pages/AuthPage';
import { Button } from '@/shared/ui/Button';
import { LoadingState } from '@/shared/ui/LoadingState';
import { Logo } from '@/shared/ui/Logo';
import { restoreSession, sessionExpired } from './authSlice';
import { clearSession } from './sessionStorage';

export function SessionGate({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const { status, error } = useAppSelector((state) => state.auth);
  const { pathname } = useLocation();
  useEffect(() => {
    if (status === 'idle') void dispatch(restoreSession());
  }, [dispatch, status]);

  if (status === 'idle' || status === 'checking')
    return (
      <main className="auth-loading">
        <LoadingState />
      </main>
    );
  if (status === 'unavailable')
    return (
      <main className="auth-layout">
        <section className="auth-card">
          <Logo />
          <h1>Не удалось подключиться</h1>
          <p role="alert">{error}</p>
          <Button onClick={() => void dispatch(restoreSession())}>Повторить подключение</Button>
          <Button
            variant="secondary"
            onClick={() => {
              clearSession();
              dispatch(sessionExpired());
            }}
          >
            Войти в другой аккаунт
          </Button>
        </section>
      </main>
    );
  if (status !== 'authenticated')
    return <AuthPage key={pathname} mode={pathname === '/register' ? 'register' : 'login'} />;
  if (pathname === '/login' || pathname === '/register') return <Navigate to="/" replace />;
  return children;
}
