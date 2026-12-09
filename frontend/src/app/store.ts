import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { createAuthApi, type AuthApi } from '@/features/auth/authApi';
import authReducer, { logout, sessionExpired } from '@/features/auth/authSlice';
import { clearSession, readSession } from '@/features/auth/sessionStorage';
import notificationsReducer from '@/features/notifications/notificationsSlice';
import subjectsReducer from '@/features/subjects/subjectsSlice';
import tasksReducer from '@/features/tasks/tasksSlice';
import { createHttpWorkspaceApi } from '@/features/workspace/api/httpWorkspaceApi';
import type { WorkspaceApi } from '@/features/workspace/api/workspaceApi';
import workspaceReducer from '@/features/workspace/workspaceSlice';
import { createHttpClient } from '@/shared/api/httpClient';

const combinedReducer = combineReducers({
  auth: authReducer,
  tasks: tasksReducer,
  subjects: subjectsReducer,
  workspace: workspaceReducer,
  notifications: notificationsReducer,
});
const rootReducer: typeof combinedReducer = (state, action) => {
  if ([sessionExpired.type, logout.fulfilled.type, logout.rejected.type].includes(action.type)) {
    return combinedReducer(undefined, action);
  }
  return combinedReducer(state, action);
};

export function createAppStore(api?: WorkspaceApi, authApi?: AuthApi) {
  let handleUnauthorized: (() => void) | undefined;
  const client = createHttpClient({
    getToken: () => readSession()?.token ?? null,
    onUnauthorized() {
      clearSession();
      handleUnauthorized?.();
    },
  });
  const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        thunk: {
          extraArgument: {
            api: api ?? createHttpWorkspaceApi(client),
            authApi: authApi ?? createAuthApi(client),
          },
        },
      }),
    devTools: import.meta.env.DEV,
  });
  handleUnauthorized = () => {
    store.dispatch(sessionExpired());
  };
  return store;
}

export const store = createAppStore();
export type AppStore = ReturnType<typeof createAppStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
