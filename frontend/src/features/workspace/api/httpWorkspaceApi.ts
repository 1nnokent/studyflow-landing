import type { HttpClient } from '@/shared/api/httpClient';
import type { WorkspaceApi } from './workspaceApi';

export function createHttpWorkspaceApi(client: HttpClient): WorkspaceApi {
  return {
    load: () => client.request('/workspace'),
    createTask: (input) => client.request('/tasks', { method: 'POST', body: input }),
    updateTask: (id, changes) =>
      client.request(`/tasks/${encodeURIComponent(id)}`, { method: 'PATCH', body: changes }),
    async deleteTask(id) {
      await client.request(`/tasks/${encodeURIComponent(id)}`, { method: 'DELETE' });
      return id;
    },
    createSubject: (input) => client.request('/subjects', { method: 'POST', body: input }),
    updateSubject: (id, input) =>
      client.request(`/subjects/${encodeURIComponent(id)}`, { method: 'PATCH', body: input }),
    async deleteSubject(id) {
      await client.request(`/subjects/${encodeURIComponent(id)}`, { method: 'DELETE' });
      return id;
    },
    replace: (workspace) => client.request('/workspace', { method: 'PUT', body: workspace }),
  };
}
