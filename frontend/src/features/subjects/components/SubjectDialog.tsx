import type { CSSProperties } from 'react';
import { useState, type FormEvent } from 'react';

import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { notify } from '@/features/notifications/notificationsSlice';
import { SUBJECT_COLORS } from '@/features/subjects/constants';
import { selectSubjects } from '@/features/subjects/subjectSelectors';
import { createSubject, updateSubject } from '@/features/subjects/subjectsSlice';
import { validateSubject } from '@/features/subjects/subjectValidation';
import type { Subject, SubjectInput } from '@/features/subjects/types';
import { getErrorMessage } from '@/shared/lib/getErrorMessage';
import { Button } from '@/shared/ui/Button';
import { Dialog } from '@/shared/ui/Dialog';
import { Field } from '@/shared/ui/Field';
import { Icon } from '@/shared/ui/Icon';

interface SubjectDialogProps {
  subject?: Subject;
  onClose: () => void;
  onSaved?: (subject: Subject) => void;
}

export function SubjectDialog({ subject, onClose, onSaved }: SubjectDialogProps) {
  const dispatch = useAppDispatch();
  const subjects = useAppSelector(selectSubjects);
  const saving = useAppSelector((state) => state.subjects.saving);
  const [name, setName] = useState(subject?.name ?? '');
  const [color, setColor] = useState(subject?.color ?? SUBJECT_COLORS[0]);
  const [errors, setErrors] = useState<Partial<Record<keyof SubjectInput, string>>>({});
  const [requestError, setRequestError] = useState('');

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const input = { name, color };
    const nextErrors = validateSubject(input, subjects, subject?.id);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      document.getElementById('subject-name')?.focus();
      return;
    }
    setRequestError('');
    try {
      const result = subject
        ? await dispatch(updateSubject({ id: subject.id, input })).unwrap()
        : await dispatch(createSubject(input)).unwrap();
      dispatch(notify(subject ? 'Предмет обновлён' : 'Предмет добавлен'));
      onSaved?.(result);
      onClose();
    } catch (error) {
      setRequestError(getErrorMessage(error));
    }
  }

  return (
    <Dialog
      title={subject ? 'Редактировать предмет' : 'Новый предмет'}
      onClose={() => {
        if (!saving) {
          onClose();
        }
      }}
    >
      <form
        onSubmit={(event) => {
          void handleSubmit(event);
        }}
        noValidate
      >
        <Field id="subject-name" label="Название предмета" required error={errors.name}>
          <input
            id="subject-name"
            autoFocus
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={60}
            placeholder="Например, история искусства"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'subject-name-error' : undefined}
            disabled={saving}
          />
        </Field>
        <fieldset className="color-field">
          <legend>Цвет предмета</legend>
          <div className="color-options">
            {SUBJECT_COLORS.map((option, index) => (
              <label key={option} style={{ '--swatch': option } as CSSProperties}>
                <input
                  type="radio"
                  name="subject-color"
                  value={option}
                  checked={color === option}
                  onChange={() => setColor(option)}
                  aria-label={`Цвет ${index + 1}`}
                  disabled={saving}
                />
                <span>{color === option && <Icon name="check" />}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {requestError && (
          <p className="error-message" role="alert">
            {requestError}
          </p>
        )}
        <div className="dialog-actions">
          <Button variant="secondary" type="button" onClick={onClose} disabled={saving}>
            Отмена
          </Button>
          <Button busy={saving} type="submit">
            {subject ? 'Сохранить' : 'Добавить предмет'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
