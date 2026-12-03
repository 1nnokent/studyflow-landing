import { STATUS_LABELS } from '../constants';
import type { TaskStatus } from '../types';

interface StatusBadgeProps {
  status: TaskStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className={`status-badge status-${status}`}>
      <span />
      {STATUS_LABELS[status]}
    </span>
  );
}
