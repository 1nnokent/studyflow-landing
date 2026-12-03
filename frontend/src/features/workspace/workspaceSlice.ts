import { createSlice } from '@reduxjs/toolkit';

import { createAppAsyncThunk } from '@/app/createAppAsyncThunk';
import type { RootState } from '@/app/store';
import { getErrorMessage } from '@/shared/lib/getErrorMessage';

import type { LoadStatus, Workspace } from './types';

interface WorkspaceState {
  status: LoadStatus;
  mode: Workspace['mode'];
  error: string | null;
  replacing: boolean;
  replacementError: string | null;
}

const initialState: WorkspaceState = {
  status: 'idle',
  mode: 'personal',
  error: null,
  replacing: false,
  replacementError: null,
};

export const loadWorkspace = createAppAsyncThunk<Workspace, void>(
  'workspace/load',
  async (_arg, { extra, rejectWithValue }) => {
    try {
      return await extra.api.load();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
  {
    condition: (_arg, { getState }): boolean =>
      (getState() as RootState).workspace.status !== 'loading',
  },
);

export const replaceWorkspace = createAppAsyncThunk<Workspace, Workspace>(
  'workspace/replace',
  async (workspace, { extra, rejectWithValue }) => {
    try {
      return await extra.api.replace(workspace);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

const workspaceSlice = createSlice({
  name: 'workspace',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadWorkspace.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loadWorkspace.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.mode = action.payload.mode;
      })
      .addCase(loadWorkspace.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Не удалось загрузить план';
      })
      .addCase(replaceWorkspace.pending, (state) => {
        state.replacing = true;
        state.replacementError = null;
      })
      .addCase(replaceWorkspace.fulfilled, (state, action) => {
        state.mode = action.payload.mode;
        state.replacing = false;
        state.status = 'succeeded';
        state.error = null;
      })
      .addCase(replaceWorkspace.rejected, (state, action) => {
        state.replacing = false;
        state.replacementError = action.payload ?? 'Не удалось заменить план';
      });
  },
});

export default workspaceSlice.reducer;
