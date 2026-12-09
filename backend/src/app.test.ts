import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { createApp } from './app';
import { openSqliteDatabase } from './database/sqlite';
import type { AuthSession, Subject, Task, Workspace } from '../../shared/contracts';

const config = { corsOrigins: ['http://127.0.0.1:5173'], sessionLifetimeMs: 86400000 };
let connection: ReturnType<typeof openSqliteDatabase>;
let app: ReturnType<typeof createApp>;

beforeEach(() => {
  connection = openSqliteDatabase(':memory:');
  app = createApp(connection.database, config);
});
afterEach(() => connection.close());

async function register(email = 'student@example.test'): Promise<AuthSession> {
  const response = await request(app)
    .post('/api/auth/register')
    .send({ email, name: 'Студент', password: 'studyflow-test-password' })
    .expect(201);
  return response.body as AuthSession;
}

async function subject(token: string): Promise<Subject> {
  const response = await request(app)
    .post('/api/subjects')
    .auth(token, { type: 'bearer' })
    .send({ name: 'Математика', color: '#668c9e' })
    .expect(201);
  return response.body as Subject;
}

describe('REST API и постоянная база', () => {
  it('проходит полный CRUD задачи через настоящий HTTP-обработчик', async () => {
    const { token } = await register();
    const course = await subject(token);
    const input = {
      title: '  Подготовить доклад  ',
      description: 'Пять тезисов',
      subjectId: course.id,
      dueDate: '2026-12-10',
      status: 'todo',
      priority: 'high',
    };
    const created = await request(app)
      .post('/api/tasks')
      .auth(token, { type: 'bearer' })
      .send(input)
      .expect(201);
    const task = created.body as Task;
    expect(task.title).toBe('Подготовить доклад');
    expect(created.headers.location).toBe(`/api/tasks/${task.id}`);
    const read = await request(app)
      .get(`/api/tasks/${task.id}`)
      .auth(token, { type: 'bearer' })
      .expect(200);
    expect(read.body).toEqual(task);
    const updated = await request(app)
      .patch(`/api/tasks/${task.id}`)
      .auth(token, { type: 'bearer' })
      .send({ status: 'done' })
      .expect(200);
    expect((updated.body as Task).status).toBe('done');
    await request(app).delete(`/api/tasks/${task.id}`).auth(token, { type: 'bearer' }).expect(204);
    await request(app).get(`/api/tasks/${task.id}`).auth(token, { type: 'bearer' }).expect(404);
    await request(app)
      .delete(`/api/subjects/${course.id}`)
      .auth(token, { type: 'bearer' })
      .expect(204);
  });

  it('возвращает 422 для неверной даты и попытки подменить владельца', async () => {
    const { token } = await register();
    const course = await subject(token);
    const invalid = await request(app)
      .post('/api/tasks')
      .auth(token, { type: 'bearer' })
      .send({
        title: '',
        description: '',
        subjectId: course.id,
        dueDate: '2026-02-30',
        status: 'todo',
        priority: 'high',
        userId: 'other',
      })
      .expect(422);
    expect(invalid.body).toHaveProperty('error.fields');
    const tasks = await request(app).get('/api/tasks').auth(token, { type: 'bearer' }).expect(200);
    expect(tasks.body).toEqual([]);
  });

  it('не позволяет читать, менять или удалять чужие данные', async () => {
    const first = await register();
    const second = await register('second@example.test');
    const course = await subject(first.token);
    await request(app)
      .get(`/api/subjects/${course.id}`)
      .auth(second.token, { type: 'bearer' })
      .expect(404);
    await request(app)
      .patch(`/api/subjects/${course.id}`)
      .auth(second.token, { type: 'bearer' })
      .send({ name: 'Чужой предмет', color: '#668c9e' })
      .expect(404);
    await request(app)
      .delete(`/api/subjects/${course.id}`)
      .auth(second.token, { type: 'bearer' })
      .expect(404);
    const own = await request(app)
      .get('/api/subjects')
      .auth(first.token, { type: 'bearer' })
      .expect(200);
    expect(own.body).toHaveLength(1);
  });

  it('проверяет пароль, не отдаёт хеш и отзывает сессию при выходе', async () => {
    const session = await register();
    expect(session.user).not.toHaveProperty('passwordHash');
    await request(app)
      .post('/api/auth/login')
      .send({ email: session.user.email, password: 'incorrect' })
      .expect(401);
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: session.user.email, password: 'studyflow-test-password' })
      .expect(200);
    const authenticated = login.body as AuthSession;
    await request(app)
      .get('/api/auth/me')
      .auth(authenticated.token, { type: 'bearer' })
      .expect(200);
    await request(app)
      .post('/api/auth/logout')
      .auth(authenticated.token, { type: 'bearer' })
      .expect(204);
    await request(app)
      .get('/api/workspace')
      .auth(authenticated.token, { type: 'bearer' })
      .expect(401);
    await request(app).get('/api/workspace').expect(401);
  });

  it('защищает предмет с задачами и не меняет план при некорректном импорте', async () => {
    const { token } = await register();
    const course = await subject(token);
    await request(app)
      .post('/api/tasks')
      .auth(token, { type: 'bearer' })
      .send({
        title: 'Работа',
        description: '',
        subjectId: course.id,
        dueDate: null,
        status: 'todo',
        priority: 'medium',
      })
      .expect(201);
    await request(app)
      .delete(`/api/subjects/${course.id}`)
      .auth(token, { type: 'bearer' })
      .expect(409);
    const before = (await request(app).get('/api/workspace').auth(token, { type: 'bearer' }))
      .body as Workspace;
    const invalid = structuredClone(before);
    invalid.tasks[0]!.subjectId = 'missing';
    await request(app)
      .put('/api/workspace')
      .auth(token, { type: 'bearer' })
      .send(invalid)
      .expect(422);
    const after = await request(app)
      .get('/api/workspace')
      .auth(token, { type: 'bearer' })
      .expect(200);
    expect(after.body).toEqual(before);
  });

  it('возвращает корректные ошибки JSON, CORS и отсутствующего маршрута', async () => {
    await request(app)
      .get('/api/health')
      .set('Origin', 'http://127.0.0.1:5173')
      .expect('Access-Control-Allow-Origin', 'http://127.0.0.1:5173')
      .expect(200);
    await request(app).get('/api/health').set('Origin', 'https://untrusted.example').expect(403);
    await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{broken')
      .expect(400);
    await request(app).get('/missing').expect(404);
  });

  it('сохраняет данные и сессию после закрытия и повторного открытия SQLite', async () => {
    const directory = mkdtempSync(join(tmpdir(), 'studyflow-api-'));
    const filename = join(directory, 'test.sqlite');
    let persistent = openSqliteDatabase(filename);
    try {
      let persistentApp = createApp(persistent.database, config);
      const response = await request(persistentApp)
        .post('/api/auth/register')
        .send({
          email: 'persistent@example.test',
          name: 'Студент',
          password: 'studyflow-test-password',
        })
        .expect(201);
      const session = response.body as AuthSession;
      await request(persistentApp)
        .post('/api/subjects')
        .auth(session.token, { type: 'bearer' })
        .send({ name: 'Физика', color: '#668c9e' })
        .expect(201);
      persistent.close();
      persistent = openSqliteDatabase(filename);
      persistentApp = createApp(persistent.database, config);
      const saved = await request(persistentApp)
        .get('/api/subjects')
        .auth(session.token, { type: 'bearer' })
        .expect(200);
      expect((saved.body as Subject[])[0]?.name).toBe('Физика');
    } finally {
      persistent.close();
      const cleanupPath = resolve(directory);
      if (!cleanupPath.startsWith(resolve(tmpdir()) + sep + 'studyflow-api-'))
        throw new Error('Некорректный путь временной тестовой базы');
      rmSync(cleanupPath, { recursive: true, force: true });
    }
  });
});
