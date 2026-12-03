import { useEffect } from 'react';

import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Icon } from '@/shared/ui/Icon';

import { dismissNotification } from './notificationsSlice';

const NOTIFICATION_TIMEOUT_MS = 4500;

export function NotificationToast() {
  const dispatch = useAppDispatch();
  const notification = useAppSelector((state) => state.notifications.notification);
  useEffect(() => {
    if (!notification) {
      return;
    }
    const timeout = window.setTimeout(
      () => dispatch(dismissNotification(notification.id)),
      NOTIFICATION_TIMEOUT_MS,
    );
    return () => window.clearTimeout(timeout);
  }, [dispatch, notification]);
  if (!notification) {
    return null;
  }

  return (
    <div
      role={notification.kind === 'error' ? 'alert' : 'status'}
      className={`toast toast-${notification.kind}`}
    >
      <Icon name={notification.kind === 'error' ? 'alert' : 'check'} />
      <span>{notification.text}</span>
      <button
        type="button"
        aria-label="Закрыть уведомление"
        className="icon-button"
        onClick={() => dispatch(dismissNotification(notification.id))}
      >
        <Icon name="close" />
      </button>
    </div>
  );
}
