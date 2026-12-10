import { expect, test } from '@playwright/test';
import type { AuthSession } from '../../shared/contracts';

test('ошибка email видна под полем входа и регистрации и исчезает после исправления', async ({
  page,
}) => {
  let authRequests = 0;
  page.on('request', (request) => {
    if (/\/api\/auth\/(login|register)$/.test(request.url())) authRequests++;
  });

  for (const mode of ['login', 'register']) {
    await page.goto(`#/${mode}`);
    if (mode === 'register') await page.getByLabel('Как тебя зовут').fill('Студент');
    const email = page.getByLabel(/^Email/);
    const submit = page.getByRole('button', {
      name: mode === 'login' ? 'Войти' : 'Зарегистрироваться',
      exact: true,
    });
    await email.fill('incorrect-email');
    await page.getByLabel(/^Пароль/).fill('studyflow-test-password');
    await submit.click();
    await expect(page.getByRole('alert')).toHaveText('Введите email в формате name@example.com.');
    await expect(email).toHaveAttribute('aria-describedby', 'auth-email-error');
    await expect(email).toHaveAttribute('aria-invalid', 'true');
    await expect(email).toBeFocused();

    await email.fill('student@example.com');
    await expect(page.getByRole('alert')).toHaveCount(0);
    await expect(email).toHaveAttribute('aria-invalid', 'false');

    await email.fill('');
    await submit.click();
    await expect(page.getByRole('alert')).toHaveText('Введите email.');
  }
  expect(authRequests).toBe(0);
});

test('экран ошибки подключения отцентрирован и позволяет повторить запрос', async ({
  page,
  request,
}, testInfo) => {
  const response = await request.post('http://127.0.0.1:3002/api/auth/register', {
    data: {
      name: 'Студент',
      email: `connection-${crypto.randomUUID()}@example.test`,
      password: 'studyflow-test-password',
    },
  });
  expect(response.status()).toBe(201);
  const session = (await response.json()) as AuthSession;
  await page.addInitScript(
    (saved) => sessionStorage.setItem('studyflow.session.v1', JSON.stringify(saved)),
    session,
  );
  await page.route('**/api/auth/me', (route) =>
    route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({ error: { message: 'Сервер временно недоступен' } }),
    }),
  );
  await page.goto('#/');
  const card = page.getByRole('region', { name: 'Не удалось подключиться' });
  await expect(card).toBeVisible();
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    const bounds = await card.boundingBox();
    expect(bounds).not.toBeNull();
    expect(Math.abs(bounds!.x + bounds!.width / 2 - width / 2)).toBeLessThan(2);
    expect(Math.abs(bounds!.y + bounds!.height / 2 - 450)).toBeLessThan(2);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  }
  await page.screenshot({ path: testInfo.outputPath('connection-error.png'), fullPage: true });
  await page.unroute('**/api/auth/me');
  await page.getByRole('button', { name: 'Повторить подключение', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Всё по плану.', exact: true })).toBeVisible();
});
