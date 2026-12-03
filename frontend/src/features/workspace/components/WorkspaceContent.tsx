import { useEffect, type ReactNode } from 'react';

import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { LoadingState } from '@/shared/ui/LoadingState';

import { loadWorkspace } from '../workspaceSlice';
import { WorkspaceLoadError } from './WorkspaceLoadError';

interface WorkspaceContentProps {
  children: ReactNode;
}

export function WorkspaceContent({ children }: WorkspaceContentProps) {
  const dispatch = useAppDispatch();
  const status = useAppSelector((state) => state.workspace.status);
  useEffect(() => {
    if (status === 'idle') {
      void dispatch(loadWorkspace());
    }
  }, [dispatch, status]);
  if (status === 'idle' || status === 'loading') {
    return <LoadingState />;
  }
  if (status === 'failed') {
    return <WorkspaceLoadError />;
  }

  return children;
}
