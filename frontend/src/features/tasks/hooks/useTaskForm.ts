import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';

import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { notify } from '@/features/notifications/notificationsSlice';
import { selectSubjects } from '@/features/subjects/subjectSelectors';
import { getErrorMessage } from '@/shared/lib/getErrorMessage';

import { createTask, updateTask } from '../tasksSlice';
import { validateTask, type TaskErrors } from '../taskValidation';
import type { Task, TaskInput } from '../types';

export function useTaskForm(task?: Task) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const subjects = useAppSelector(selectSubjects);
  const isSaving = useAppSelector((state) =>
    task ? state.tasks.pendingIds.includes(task.id) : state.tasks.saving,
  );
  const [input, setInput] = useState<TaskInput>({
    title: task?.title ?? '',
    description: task?.description ?? '',
    subjectId: task?.subjectId ?? '',
    dueDate: task?.dueDate ?? null,
    status: task?.status ?? 'todo',
    priority: task?.priority ?? 'medium',
  });
  const [errors, setErrors] = useState<TaskErrors>({});
  const [requestError, setRequestError] = useState('');
  const [isSubjectDialogOpen, setSubjectDialogOpen] = useState(false);

  function handleChange<K extends keyof TaskInput>(key: K, value: TaskInput[K]) {
    setInput((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) {
      return;
    }
    const nextErrors = validateTask(input, subjects);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      const first = Object.keys(nextErrors)[0];
      document.getElementById(`task-${first}`)?.focus();
      return;
    }
    setRequestError('');
    try {
      const result = task
        ? await dispatch(updateTask({ id: task.id, changes: input })).unwrap()
        : await dispatch(createTask(input)).unwrap();
      dispatch(notify(task ? 'Изменения сохранены' : 'Задача добавлена в план'));
      navigate(`/tasks/${result.id}`, { replace: true });
    } catch (error) {
      setRequestError(getErrorMessage(error));
    }
  }

  return {
    input,
    errors,
    requestError,
    subjects,
    isSaving,
    isSubjectDialogOpen,
    handleChange,
    handleSubmit,
    openSubjectDialog: () => setSubjectDialogOpen(true),
    closeSubjectDialog: () => setSubjectDialogOpen(false),
  };
}
