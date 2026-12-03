import { useState } from 'react';

import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { getErrorMessage } from '@/shared/lib/getErrorMessage';
import { Button } from '@/shared/ui/Button';
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog';
import { Icon } from '@/shared/ui/Icon';

import { emptyWorkspace } from '../workspaceSchema';
import { loadWorkspace, replaceWorkspace } from '../workspaceSlice';

export function WorkspaceLoadError() {
  const dispatch = useAppDispatch();
  const message = useAppSelector((state) => state.workspace.error);
  const busy = useAppSelector((state) => state.workspace.replacing);
  const [confirm, setConfirm] = useState(false);
  const [resetError, setResetError] = useState('');

  async function handleReset() {
    try {
      await dispatch(replaceWorkspace(emptyWorkspace())).unwrap();
      setConfirm(false);
    } catch (error) {
      setResetError(getErrorMessage(error));
    }
  }

  return (
    <div className="load-error" role="alert">
      <span className="empty-icon">
        <Icon name="alert" />
      </span>
      <h1>Не получилось открыть план</h1>
      <p>{message}</p>
      <div className="button-row">
        <Button
          onClick={() => {
            void dispatch(loadWorkspace());
          }}
        >
          Попробовать снова
        </Button>
        <Button variant="secondary" onClick={() => setConfirm(true)}>
          Начать новый план
        </Button>
      </div>
      {confirm && (
        <ConfirmDialog
          title="Начать новый план?"
          description="Текущие сохранённые данные будут заменены пустым планом. Это действие нельзя отменить без резервной копии."
          confirmLabel="Начать новый план"
          onConfirm={() => {
            void handleReset();
          }}
          onClose={() => setConfirm(false)}
          busy={busy}
          error={resetError}
        />
      )}
    </div>
  );
}
