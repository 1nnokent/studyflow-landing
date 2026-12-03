import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface Notification {
  text: string;
  kind: 'success' | 'error';
  id: string;
}

interface NotificationsState {
  notification: Notification | null;
}

const initialState: NotificationsState = { notification: null };

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    notify: {
      reducer(state, action: PayloadAction<Notification>) {
        state.notification = action.payload;
      },
      prepare(text: string, kind: Notification['kind'] = 'success') {
        return { payload: { text, kind, id: crypto.randomUUID() } };
      },
    },
    dismissNotification(state, action: PayloadAction<string>) {
      if (state.notification?.id === action.payload) {
        state.notification = null;
      }
    },
  },
});

export const { notify, dismissNotification } = notificationsSlice.actions;

export default notificationsSlice.reducer;
