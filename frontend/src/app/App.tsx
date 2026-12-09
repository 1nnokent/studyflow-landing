import { HashRouter } from 'react-router-dom';

import { AppErrorBoundary } from './AppErrorBoundary';
import { AppRoutes } from './AppRoutes';
import { SessionGate } from '@/features/auth/SessionGate';

export function App() {
  return (
    <AppErrorBoundary>
      <HashRouter>
        <SessionGate>
          <AppRoutes />
        </SessionGate>
      </HashRouter>
    </AppErrorBoundary>
  );
}
