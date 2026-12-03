import { HashRouter } from 'react-router-dom';

import { AppErrorBoundary } from './AppErrorBoundary';
import { AppRoutes } from './AppRoutes';

export function App() {
  return (
    <AppErrorBoundary>
      <HashRouter>
        <AppRoutes />
      </HashRouter>
    </AppErrorBoundary>
  );
}
