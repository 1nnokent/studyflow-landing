import { createAsyncThunk } from '@reduxjs/toolkit';

import type { WorkspaceApi } from '@/features/workspace/api/workspaceApi';

export const createAppAsyncThunk = createAsyncThunk.withTypes<{
  extra: {
    api: WorkspaceApi;
  };
  rejectValue: string;
}>();
