import { expect, test, type APIRequestContext, type Page } from '@playwright/test';
import fs from 'node:fs/promises';
import { demoWorkspace } from '../src/features/workspace/data/demoWorkspace';
import type { AuthSession, Workspace } from '../../shared/contracts';

const API_URL = 'http://127.0.0.1:3002/api';
const PASSWORD = 'studyflow-e2e-password';

async function seedAccount(page: Page, request: APIRequestContext): Promise<AuthSession> {
  const response = await request.post(`${API_URL}/auth/register`, {
    data: {
      name: 'Студент',
      email: `test-${crypto.randomUUID()}@example.test`,
      password: PASSWORD,
    },
  });
  expect(response.status()).toBe(201);
  const session = (await response.json()) as AuthSession;
  const seeded = await request.put(`${API_URL}/workspace`, {
    headers: { Authorization: `Bearer ${session.token}` },
    data: demoWorkspace(),
  });
  expect(seeded.ok()).toBe(true);
  await page.addInitScript(
    (saved) => sessionStorage.setItem('studyflow.session.v1', JSON.stringify(saved)),
    session,
  );
  return session;
}

test('регистрация, настоящий CRUD через API, перезагрузка, выход и повторный вход', async ({
  page,
  request,
}, testInfo) => {
  const email = `student-${crypto.randomUUID()}@example.test`;
  await page.goto('#/register');
  await page.getByRole('heading', { name: 'Создать аккаунт', exact: true }).waitFor();
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  }
  await page.screenshot({ path: testInfo.outputPath('registration-desktop.png'), fullPage: true });
  await page.getByLabel('Как тебя зовут').fill('Студент');
  await page.getByLabel(/^Email/).fill(email);
  await page.getByLabel(/^Пароль/).fill(PASSWORD);
  await page.getByRole('button', { name: 'Зарегистрироваться', exact: true }).click();
  await page.getByRole('heading', { name: 'Всё по плану.', exact: true }).waitFor();
  await page
    .locator('aside.sidebar')
    .getByRole('link', { name: /^Все задачи/ })
    .click();
  await page.getByRole('link', { name: 'Добавить первую задачу' }).click();
  await page.getByRole('button', { name: 'Добавить задачу', exact: true }).click();
  await expect(page.getByText('Введите название задачи')).toBeVisible();
  await page.getByLabel('Название задачи', { exact: false }).fill('Подготовить доклад');
  await page
    .getByLabel('Описание', { exact: true })
    .fill('Прочитать материалы и собрать пять тезисов.');
  await page.getByRole('button', { name: 'Новый предмет', exact: true }).click();
  const subjectDialog = page.getByRole('dialog', { name: 'Новый предмет' });
  await subjectDialog.getByLabel('Название предмета', { exact: false }).fill('История');
  await subjectDialog.getByRole('radio', { name: 'Цвет 2', exact: true }).check();
  await subjectDialog.getByRole('button', { name: 'Добавить предмет', exact: true }).click();
  await expect(subjectDialog).toHaveCount(0);
  await page.getByLabel('Срок выполнения', { exact: true }).fill('2026-12-10');
  await page.getByLabel('Приоритет', { exact: true }).selectOption('high');
  const creation = page.waitForResponse(
    (response) => response.url().endsWith('/api/tasks') && response.request().method() === 'POST',
  );
  await page.getByRole('button', { name: 'Добавить задачу', exact: true }).click();
  expect((await creation).status()).toBe(201);
  await expect(
    page.getByRole('heading', { name: 'Подготовить доклад', exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole('heading', { name: 'Подготовить доклад', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Отметить выполненной' }).click();
  await expect(page.locator('.detail-top .status-badge')).toHaveText('Выполнено');
  await page.getByRole('link', { name: 'Редактировать', exact: true }).click();
  await page.getByLabel('Название задачи', { exact: false }).fill('Подготовить доклад к пятнице');
  await page.getByRole('button', { name: 'Сохранить изменения' }).click();
  await expect(
    page.getByRole('heading', { name: 'Подготовить доклад к пятнице', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Выйти', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Войти в StudyFlow' })).toBeVisible();
  await page.getByLabel(/^Email/).fill(email);
  await page.getByLabel(/^Пароль/).fill(PASSWORD);
  await page.getByRole('button', { name: 'Войти', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Подготовить доклад к пятнице', exact: true }),
  ).toBeVisible();
  const token = await page.evaluate(
    () => (JSON.parse(sessionStorage.getItem('studyflow.session.v1')!) as AuthSession).token,
  );
  const stored = await request.get(`${API_URL}/workspace`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(((await stored.json()) as Workspace).tasks[0]?.title).toBe('Подготовить доклад к пятнице');
  await page.getByRole('button', { name: 'Удалить задачу', exact: true }).click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Удалить задачу', exact: true })
    .click();
  await expect(page.getByRole('heading', { name: 'Начнём с одной задачи' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Начнём с одной задачи' })).toBeVisible();
});

test('резервная копия восстанавливает серверный план, некорректный файл сохраняет данные', async ({
  page,
  request,
}) => {
  const session = await seedAccount(page, request);
  const headers = { Authorization: `Bearer ${session.token}` };
  await page.goto('#/about');
  await page.getByRole('heading', { name: 'О StudyFlow' }).waitFor();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Скачать копию' }).click();
  const file = await (await downloadPromise).path();
  const backup = await fs.readFile(file!, 'utf8');
  await page.getByRole('button', { name: 'Начать с чистого плана' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Очистить план' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(
    ((await (await request.get(`${API_URL}/workspace`, { headers })).json()) as Workspace).tasks,
  ).toEqual([]);
  const input = page.getByLabel('Импортировать резервную копию');
  await input.setInputFiles({
    name: 'studyflow.json',
    mimeType: 'application/json',
    buffer: Buffer.from(backup),
  });
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Восстановить план', exact: true })
    .click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  const before = (await (
    await request.get(`${API_URL}/workspace`, { headers })
  ).json()) as Workspace;
  expect(before.tasks).toHaveLength(10);
  await input.setInputFiles({
    name: 'broken.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{broken'),
  });
  await expect(page.getByRole('alert')).toHaveText('Файл не содержит корректный JSON');
  expect(await (await request.get(`${API_URL}/workspace`, { headers })).json()).toEqual(before);
  await page
    .locator('aside.sidebar')
    .getByRole('link', { name: /^Все задачи/ })
    .click();
  await page.getByLabel('Поиск по названию').fill('Сверстать');
  await expect(
    page.getByRole('link', { name: 'Сверстать страницу проекта', exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole('link', { name: 'Сверстать страницу проекта', exact: true }),
  ).toBeVisible();
});

test('адаптивность, мобильная навигация и повторная загрузка после ошибки API', async ({
  page,
  request,
}, testInfo) => {
  await seedAccount(page, request);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const views = [
    ['#/', 'Всё по плану.', 'overview'],
    ['#/tasks', 'Все задачи', 'tasks'],
    ['#/tasks/new', 'Что добавим в план?', 'form'],
    ['#/subjects', 'Твои предметы', 'subjects'],
    ['#/about', 'О StudyFlow', 'about'],
    ['#/tasks/layout', 'Сверстать страницу проекта', 'detail'],
  ] as const;
  for (const [route, title, name] of views) {
    await page.goto(route);
    await page.getByRole('heading', { name: title, exact: true }).waitFor();
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        `${name} at ${width}px`,
      ).toBeLessThanOrEqual(width);
    }
    await page.screenshot({ path: testInfo.outputPath(`${name}-desktop.png`), fullPage: true });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Открыть меню' }).click();
  await expect(page.locator('.mobile-navigation')).toBeVisible();
  await page
    .locator('.mobile-navigation')
    .getByRole('link', { name: /^Все задачи/ })
    .click();
  await expect(page.getByRole('heading', { name: 'Все задачи', exact: true })).toBeVisible();
  await expect(page.locator('.mobile-navigation')).not.toBeVisible();
  await page.route('**/api/workspace', (route) =>
    route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({ error: { message: 'Сервер временно недоступен' } }),
    }),
  );
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Не получилось открыть план' })).toBeVisible();
  await page.unroute('**/api/workspace');
  await page.getByRole('button', { name: 'Попробовать снова' }).click();
  await expect(page.getByRole('heading', { name: 'Все задачи', exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});
