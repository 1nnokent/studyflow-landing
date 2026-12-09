import { createSlice } from '@reduxjs/toolkit';
import type { AuthSession, LoginInput, RegisterInput, User } from '@shared/contracts';
import { createAppAsyncThunk } from '@/app/createAppAsyncThunk';
import { getErrorMessage } from '@/shared/lib/getErrorMessage';
import { clearSession, readSession, saveSession } from './sessionStorage';
import { ApiError } from '@/shared/api/httpClient';

interface AuthState {
  user: User | null;
  status: 'idle' | 'checking' | 'authenticated' | 'anonymous' | 'unavailable';
  submitting: boolean;
  error: string | null;
}

const initialState: AuthState = { user: null, status: 'idle', submitting: false, error: null };

export const restoreSession = createAppAsyncThunk<User | null, void>(
  'auth/restore',
  async (_arg, { extra, rejectWithValue }) => {
    if (!readSession()) return null;
    try {
      return await extra.authApi.me();
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        clearSession();
        return null;
      }
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const login = createAppAsyncThunk<AuthSession, LoginInput>(
  'auth/login',
  async (input, { extra, rejectWithValue }) => {
    try {
      const session = await extra.authApi.login(input);
      saveSession(session);
      return session;
    } catch (error) {
      return rejectWithValue(
        error instanceof ApiError && error.fields
          ? Object.values(error.fields).join('. ')
          : getErrorMessage(error),
      );
    }
  },
);

export const register = createAppAsyncThunk<AuthSession, RegisterInput>(
  'auth/register',
  async (input, { extra, rejectWithValue }) => {
    try {
      const session = await extra.authApi.register(input);
      saveSession(session);
      return session;
    } catch (error) {
      return rejectWithValue(
        error instanceof ApiError && error.fields
          ? Object.values(error.fields).join('. ')
          : getErrorMessage(error),
      );
    }
  },
);

export const logout = createAppAsyncThunk<void, void>('auth/logout', async (_arg, { extra }) => {
  try {
    await extra.authApi.logout();
  } finally {
    clearSession();
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    sessionExpired(state) {
      state.user = null;
      state.status = 'anonymous';
      state.error = 'Сессия истекла. Войдите снова.';
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(restoreSession.pending, (state) => {
        state.status = 'checking';
        state.error = null;
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload;
        state.status = action.payload ? 'authenticated' : 'anonymous';
      })
      .addCase(restoreSession.rejected, (state, action) => {
        state.status = 'unavailable';
        state.error = action.payload ?? 'Не удалось проверить сессию';
      })
      .addCase(login.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.status = 'authenticated';
        state.submitting = false;
      })
      .addCase(login.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload ?? 'Не удалось войти';
      })
      .addCase(register.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.status = 'authenticated';
        state.submitting = false;
      })
      .addCase(register.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload ?? 'Не удалось зарегистрироваться';
      })
      .addCase(logout.fulfilled, () => ({ ...initialState, status: 'anonymous' as const }))
      .addCase(logout.rejected, () => ({ ...initialState, status: 'anonymous' as const }));
  },
});

export const { sessionExpired, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
