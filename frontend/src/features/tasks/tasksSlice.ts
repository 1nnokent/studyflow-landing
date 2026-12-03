import { createSlice } from '@reduxjs/toolkit';

import { createAppAsyncThunk } from '@/app/createAppAsyncThunk';
import { loadWorkspace, replaceWorkspace } from '@/features/workspace/workspaceSlice';
import { getErrorMessage } from '@/shared/lib/getErrorMessage';

import type { Task, TaskInput } from './types';

export interface TasksState {
  items: Task[];
  mutationError: string | null;
  saving: boolean;
  pendingIds: string[];
}

const initialTasksState: TasksState = {
  items: [],
  mutationError: null,
  saving: false,
  pendingIds: [],
};

export const createTask = createAppAsyncThunk<Task, TaskInput>(
  'tasks/create',
  async (input, { extra, rejectWithValue }) => {
    try {
      return await extra.api.createTask(input);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const updateTask = createAppAsyncThunk<
  Task,
  {
    id: string;
    changes: Partial<TaskInput>;
  }
>('tasks/update', async ({ id, changes }, { extra, rejectWithValue }) => {
  try {
    return await extra.api.updateTask(id, changes);
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const deleteTask = createAppAsyncThunk<string, string>(
  'tasks/delete',
  async (id, { extra, rejectWithValue }) => {
    try {
      return await extra.api.deleteTask(id);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

const tasksSlice = createSlice({
  name: 'tasks',
  initialState: initialTasksState,
  reducers: {},
  extraReducers: (builder) =>
    builder
      .addCase(loadWorkspace.fulfilled, (state, action) => {
        state.items = action.payload.tasks;
      })
      .addCase(createTask.pending, (state) => {
        state.saving = true;
        state.mutationError = null;
      })
      .addCase(createTask.fulfilled, (state, action) => {
        state.items.push(action.payload);
        state.saving = false;
      })
      .addCase(createTask.rejected, (state, action) => {
        state.saving = false;
        state.mutationError = action.payload ?? 'Не удалось создать задачу';
      })
      .addCase(updateTask.pending, (state, action) => {
        state.pendingIds.push(action.meta.arg.id);
        state.mutationError = null;
      })
      .addCase(updateTask.fulfilled, (state, action) => {
        const index = state.items.findIndex((task) => task.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
        state.pendingIds = state.pendingIds.filter((id) => id !== action.payload.id);
      })
      .addCase(updateTask.rejected, (state, action) => {
        state.pendingIds = state.pendingIds.filter((id) => id !== action.meta.arg.id);
        state.mutationError = action.payload ?? 'Не удалось изменить задачу';
      })
      .addCase(deleteTask.pending, (state, action) => {
        state.pendingIds.push(action.meta.arg);
        state.mutationError = null;
      })
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.items = state.items.filter((task) => task.id !== action.payload);
        state.pendingIds = state.pendingIds.filter((id) => id !== action.payload);
      })
      .addCase(deleteTask.rejected, (state, action) => {
        state.pendingIds = state.pendingIds.filter((id) => id !== action.meta.arg);
        state.mutationError = action.payload ?? 'Не удалось удалить задачу';
      })
      .addCase(replaceWorkspace.fulfilled, (state, action) => {
        state.items = action.payload.tasks;
        state.mutationError = null;
      }),
});

export default tasksSlice.reducer;
