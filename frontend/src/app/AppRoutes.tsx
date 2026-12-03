import { Route, Routes } from 'react-router-dom';

import { AppShell } from '@/app/layout/AppShell';
import { AboutPage } from '@/pages/AboutPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { SubjectsPage } from '@/pages/SubjectsPage';
import { TaskDetailsPage } from '@/pages/TaskDetailsPage';
import { TaskFormPage } from '@/pages/TaskFormPage';
import { TasksPage } from '@/pages/TasksPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<DashboardPage />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="tasks" element={<TasksPage />} />
        <Route path="tasks/new" element={<TaskFormPage />} />
        <Route path="tasks/:id" element={<TaskDetailsPage />} />
        <Route path="tasks/:id/edit" element={<TaskFormPage />} />
        <Route path="subjects" element={<SubjectsPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
