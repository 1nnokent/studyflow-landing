import { configureStore } from '@reduxjs/toolkit';

import notificationsReducer from '@/features/notifications/notificationsSlice';
import subjectsReducer from '@/features/subjects/subjectsSlice';
import tasksReducer from '@/features/tasks/tasksSlice';
import { createLocalWorkspaceApi, type WorkspaceApi } from '@/features/workspace/api/workspaceApi';
import workspaceReducer from '@/features/workspace/workspaceSlice';

export function createAppStore(api: WorkspaceApi = createLocalWorkspaceApi()) {
  return configureStore({
    reducer: {
      tasks: tasksReducer,
      subjects: subjectsReducer,
      workspace: workspaceReducer,
      notifications: notificationsReducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ thunk: { extraArgument: { api } } }),
    devTools: import.meta.env.DEV,
  });
}

export const store = createAppStore();

export type AppStore = ReturnType<typeof createAppStore>;

export type RootState = ReturnType<AppStore['getState']>;

export type AppDispatch = AppStore['dispatch'];
