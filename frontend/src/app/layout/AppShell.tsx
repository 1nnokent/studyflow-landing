import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { logout } from '@/features/auth/authSlice';
import { useEffect, useRef } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';

import { NotificationToast } from '@/features/notifications/NotificationToast';
import { WorkspaceContent } from '@/features/workspace/components/WorkspaceContent';
import { Icon } from '@/shared/ui/Icon';
import { Logo } from '@/shared/ui/Logo';

import { Sidebar } from './Sidebar';

export function AppShell() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const location = useLocation();
  const menu = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    menu.current?.close();
    if (location.hash) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
  }, [location.pathname, location.hash]);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Перейти к содержимому
      </a>
      <aside className="sidebar">
        <Sidebar />
      </aside>
      <header className="mobile-header">
        <Link to="/" aria-label="StudyFlow — обзор">
          <Logo />
        </Link>
        <button
          className="icon-button"
          type="button"
          aria-label="Открыть меню"
          onClick={() => menu.current?.showModal()}
        >
          <Icon name="menu" />
        </button>
      </header>
      <dialog
        className="mobile-navigation"
        ref={menu}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            menu.current?.close();
          }
        }}
      >
        <div className="mobile-sidebar">
          <button
            className="icon-button mobile-menu-close"
            aria-label="Закрыть меню"
            onClick={() => menu.current?.close()}
          >
            <Icon name="close" />
          </button>
          <Sidebar onNavigate={() => menu.current?.close()} />
        </div>
      </dialog>
      <div className="app-body">
        <div className="topbar">
          <span>МОЙ УЧЕБНЫЙ ПЛАН</span>
          <div className="user-menu">
            <strong>{user?.name ?? 'Аккаунт'}</strong>
            <button type="button" onClick={() => void dispatch(logout())}>
              Выйти
            </button>
          </div>
        </div>
        <main className="main-content" id="main-content">
          <WorkspaceContent>
            <Outlet />
          </WorkspaceContent>
        </main>
        <footer className="app-footer">
          <span>StudyFlow</span>
          <span>Одна задача за другой.</span>
        </footer>
      </div>
      <NotificationToast />
    </div>
  );
}
