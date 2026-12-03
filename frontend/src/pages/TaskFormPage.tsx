import { Link, useParams } from 'react-router-dom';

import { useAppSelector } from '@/app/hooks';
import { TaskForm } from '@/features/tasks/components/TaskForm';
import { Icon } from '@/shared/ui/Icon';

import { NotFoundPage } from './NotFoundPage';

export function TaskFormPage() {
  const { id } = useParams();
  const task = useAppSelector((state) => state.tasks.items.find((entry) => entry.id === id));
  if (id && !task) {
    return <NotFoundPage />;
  }

  return (
    <>
      <Link className="back-link" to={task ? `/tasks/${task.id}` : '/tasks'}>
        <Icon name="back" />
        {task ? 'К задаче' : 'К списку задач'}
      </Link>
      <TaskForm key={id ?? 'new'} task={task} />
    </>
  );
}
