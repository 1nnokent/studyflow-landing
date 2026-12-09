import { Router } from 'express';
import type { AuthService } from '../auth/authService';
import { authThrottle, currentUserId, readBearerToken, requireAuth } from '../auth/middleware';
import type { WorkspaceService } from '../workspace/service';
import {
  loginSchema,
  registerSchema,
  subjectInputSchema,
  taskChangesSchema,
  taskInputSchema,
  validate,
  workspaceSchema,
} from './validation';

export function createApiRouter(auth: AuthService, workspace: WorkspaceService) {
  const router = Router();
  const throttle = authThrottle();
  router.get('/', (_request, response) =>
    response.json({
      name: 'StudyFlow API',
      version: '0.4.0',
      resources: [
        '/api/health',
        '/api/auth/register',
        '/api/auth/login',
        '/api/auth/me',
        '/api/workspace',
        '/api/tasks',
        '/api/subjects',
      ],
      documentation: 'https://github.com/1nnokent/studyflow-landing/blob/main/docs/api.md',
    }),
  );
  router.post('/auth/register', throttle, async (request, response) => {
    response
      .status(201)
      .json(await auth.register(validate(registerSchema, request.body as unknown)));
  });
  router.post('/auth/login', throttle, async (request, response) => {
    response.json(await auth.login(validate(loginSchema, request.body as unknown)));
  });
  router.use(requireAuth(auth));
  router.get('/auth/me', (request, response) => response.json(request.currentUser));
  router.post('/auth/logout', async (request, response) => {
    await auth.logout(readBearerToken(request));
    response.status(204).end();
  });
  router.get('/workspace', async (request, response) =>
    response.json(await workspace.repository.load(currentUserId(request))),
  );
  router.put('/workspace', async (request, response) =>
    response.json(
      await workspace.replace(
        currentUserId(request),
        validate(workspaceSchema, request.body as unknown),
      ),
    ),
  );
  router.get('/tasks', async (request, response) =>
    response.json(await workspace.repository.listTasks(currentUserId(request))),
  );
  router.get('/tasks/:id', async (request, response) =>
    response.json(await workspace.task(currentUserId(request), request.params.id)),
  );
  router.post('/tasks', async (request, response) => {
    const task = await workspace.createTask(
      currentUserId(request),
      validate(taskInputSchema, request.body as unknown),
    );
    response.status(201).location(`/api/tasks/${task.id}`).json(task);
  });
  router.patch('/tasks/:id', async (request, response) =>
    response.json(
      await workspace.updateTask(
        currentUserId(request),
        request.params.id,
        validate(taskChangesSchema, request.body as unknown),
      ),
    ),
  );
  router.delete('/tasks/:id', async (request, response) => {
    await workspace.deleteTask(currentUserId(request), request.params.id);
    response.status(204).end();
  });
  router.get('/subjects', async (request, response) =>
    response.json(await workspace.repository.listSubjects(currentUserId(request))),
  );
  router.get('/subjects/:id', async (request, response) =>
    response.json(await workspace.subject(currentUserId(request), request.params.id)),
  );
  router.post('/subjects', async (request, response) => {
    const subject = await workspace.createSubject(
      currentUserId(request),
      validate(subjectInputSchema, request.body as unknown),
    );
    response.status(201).location(`/api/subjects/${subject.id}`).json(subject);
  });
  router.patch('/subjects/:id', async (request, response) =>
    response.json(
      await workspace.updateSubject(
        currentUserId(request),
        request.params.id,
        validate(subjectInputSchema, request.body as unknown),
      ),
    ),
  );
  router.delete('/subjects/:id', async (request, response) => {
    await workspace.deleteSubject(currentUserId(request), request.params.id);
    response.status(204).end();
  });
  return router;
}
