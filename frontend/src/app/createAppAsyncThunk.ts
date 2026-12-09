import { createAsyncThunk } from '@reduxjs/toolkit';

import type { WorkspaceApi } from '@/features/workspace/api/workspaceApi';
import type { AuthApi } from '@/features/auth/authApi';

export const createAppAsyncThunk = createAsyncThunk.withTypes<{
  extra: {
    api: WorkspaceApi;
    authApi: AuthApi;
  };
  rejectValue: string;
}>();
