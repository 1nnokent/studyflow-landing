import { describe, expect, it, vi } from 'vitest';
import { ApiError, createHttpClient } from './httpClient';

describe('HTTP-клиент API', () => {
  it('передаёт токен и JSON в запросе изменения', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response(JSON.stringify({ id: 'task' }), { status: 201 }));
    const client = createHttpClient({
      baseUrl: 'https://api.example/api/',
      getToken: () => 'token',
      fetcher,
    });
    expect(await client.request('/tasks', { method: 'POST', body: { title: 'Работа' } })).toEqual({
      id: 'task',
    });
    expect(fetcher).toHaveBeenCalledWith(
      'https://api.example/api/tasks',
      expect.objectContaining({
        method: 'POST',
        body: '{"title":"Работа"}',
        headers: expect.objectContaining({ Authorization: 'Bearer token' }),
      }),
    );
  });
  it('обрабатывает 204 без попытки читать JSON', async () => {
    const client = createHttpClient({
      fetcher: vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 204 })),
    });
    expect(await client.request('/tasks/task', { method: 'DELETE' })).toBeUndefined();
  });
  it('передаёт ошибку сервера и отзывает истёкшую сессию', async () => {
    const expired = vi.fn();
    const client = createHttpClient({
      getToken: () => 'token',
      onUnauthorized: expired,
      fetcher: vi
        .fn<typeof fetch>()
        .mockResolvedValue(
          new Response(JSON.stringify({ error: { message: 'Сессия истекла' } }), { status: 401 }),
        ),
    });
    await expect(client.request('/workspace')).rejects.toMatchObject({
      status: 401,
      message: 'Сессия истекла',
    });
    expect(expired).toHaveBeenCalledOnce();
  });
  it('показывает понятную ошибку при потере сети', async () => {
    const client = createHttpClient({
      fetcher: vi.fn<typeof fetch>().mockRejectedValue(new TypeError('fetch failed')),
    });
    await expect(client.request('/workspace')).rejects.toBeInstanceOf(ApiError);
    await expect(client.request('/workspace')).rejects.toMatchObject({ status: 0 });
  });
  it('не применяет ответ предыдущего пользователя после смены аккаунта', async () => {
    let token = 'first';
    const client = createHttpClient({
      getToken: () => token,
      fetcher: vi.fn<typeof fetch>().mockImplementation(async () => {
        token = 'second';
        return new Response(JSON.stringify({ tasks: ['private'] }));
      }),
    });
    await expect(client.request('/workspace')).rejects.toMatchObject({ status: 409 });
  });
});
