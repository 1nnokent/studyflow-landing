import { SubjectDialog } from '@/features/subjects/components/SubjectDialog';
import { Button } from '@/shared/ui/Button';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { Field } from '@/shared/ui/Field';
import { Icon } from '@/shared/ui/Icon';
import { PageHeader } from '@/shared/ui/PageHeader';

import { PRIORITIES, PRIORITY_LABELS, STATUSES, STATUS_LABELS } from '../constants';
import { useTaskForm } from '../hooks/useTaskForm';
import type { Task, TaskInput } from '../types';
import { TaskFormHint } from './TaskFormHint';

interface TaskFormProps {
  task?: Task;
}

export function TaskForm({ task }: TaskFormProps) {
  const {
    input,
    errors,
    requestError,
    subjects,
    isSaving,
    isSubjectDialogOpen,
    handleChange,
    handleSubmit,
    openSubjectDialog,
    closeSubjectDialog,
  } = useTaskForm(task);

  return (
    <>
      <PageHeader
        eyebrow={task ? 'Задачи / Редактирование' : 'Задачи / Новый шаг'}
        title={task ? 'Редактировать задачу' : 'Что добавим в план?'}
        description={
          task
            ? 'Уточни детали или пересмотри сроки. План принадлежит тебе.'
            : 'Начни с названия. Остальные детали помогут выбрать следующий шаг.'
        }
      />
      <div className="form-layout">
        <form
          className="panel task-form"
          onSubmit={(event) => {
            void handleSubmit(event);
          }}
          noValidate
        >
          <Field
            id="task-title"
            label="Название задачи"
            required
            error={errors.title}
            hint={`${input.title.length} / 120 символов`}
          >
            <input
              id="task-title"
              placeholder="Например, подготовиться к семинару"
              value={input.title}
              onChange={(event) => handleChange('title', event.target.value)}
              maxLength={120}
              disabled={isSaving}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'task-title-error' : 'task-title-hint'}
              autoFocus
            />
          </Field>
          <Field
            id="task-description"
            label="Описание"
            error={errors.description}
            hint="Что нужно сделать, где найти материалы и на что обратить внимание."
          >
            <textarea
              id="task-description"
              rows={5}
              placeholder="Несколько деталей, чтобы проще было начать…"
              value={input.description}
              onChange={(event) => handleChange('description', event.target.value)}
              maxLength={3000}
              disabled={isSaving}
              aria-invalid={Boolean(errors.description)}
              aria-describedby={
                errors.description ? 'task-description-error' : 'task-description-hint'
              }
            />
          </Field>
          <div className="subject-field-heading">
            <span>
              Предмет <span className="required">*</span>
            </span>
            <button
              type="button"
              className="text-button"
              onClick={() => openSubjectDialog()}
              disabled={isSaving}
            >
              <Icon name="plus" />
              Новый предмет
            </button>
          </div>
          <div className={`field ${errors.subjectId ? 'field-invalid' : ''}`}>
            <label className="sr-only" htmlFor="task-subjectId">
              Предмет
            </label>
            <select
              id="task-subjectId"
              value={input.subjectId}
              onChange={(event) => handleChange('subjectId', event.target.value)}
              disabled={isSaving}
              aria-invalid={Boolean(errors.subjectId)}
              aria-describedby={errors.subjectId ? 'task-subjectId-error' : undefined}
            >
              <option value="">Выбери предмет</option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>
            {errors.subjectId && (
              <p id="task-subjectId-error" className="field-error" role="alert">
                {errors.subjectId}
              </p>
            )}
          </div>
          <div className="form-row">
            <Field
              id="task-dueDate"
              label="Срок выполнения"
              error={errors.dueDate}
              hint="Можно оставить без срока."
            >
              <input
                id="task-dueDate"
                type="date"
                value={input.dueDate ?? ''}
                onChange={(event) => handleChange('dueDate', event.target.value || null)}
                disabled={isSaving}
                aria-invalid={Boolean(errors.dueDate)}
                aria-describedby={errors.dueDate ? 'task-dueDate-error' : 'task-dueDate-hint'}
              />
            </Field>
            <Field id="task-priority" label="Приоритет" error={errors.priority}>
              <select
                id="task-priority"
                value={input.priority}
                onChange={(event) =>
                  handleChange('priority', event.target.value as TaskInput['priority'])
                }
                disabled={isSaving}
              >
                {PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    {PRIORITY_LABELS[priority]}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field id="task-status" label="Статус" error={errors.status}>
            <select
              id="task-status"
              value={input.status}
              onChange={(event) =>
                handleChange('status', event.target.value as TaskInput['status'])
              }
              disabled={isSaving}
            >
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </Field>
          {requestError && (
            <p className="error-message" role="alert">
              {requestError}
            </p>
          )}
          <div className="form-actions">
            <ButtonLink to={task ? `/tasks/${task.id}` : '/tasks'} secondary>
              Отмена
            </ButtonLink>
            <Button type="submit" busy={isSaving}>
              {isSaving ? 'Сохраняем…' : task ? 'Сохранить изменения' : 'Добавить задачу'}
              <Icon name="arrow" />
            </Button>
          </div>
        </form>
        <TaskFormHint />
      </div>
      {isSubjectDialogOpen && (
        <SubjectDialog
          onClose={() => closeSubjectDialog()}
          onSaved={(subject) => handleChange('subjectId', subject.id)}
        />
      )}
    </>
  );
}
