import type { ErrorRequestHandler } from 'express';

export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly fields?: Record<string, string>,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

export const errorHandler: ErrorRequestHandler = (error: unknown, _request, response, _next) => {
  if (error instanceof HttpError) {
    response
      .status(error.status)
      .json({ error: { message: error.message, ...(error.fields && { fields: error.fields }) } });
    return;
  }

  if (error instanceof SyntaxError && 'body' in error) {
    response
      .status(400)
      .json({ error: { message: 'Тело запроса должно содержать корректный JSON' } });
    return;
  }

  if (
    typeof error === 'object' &&
    error !== null &&
    'type' in error &&
    error.type === 'entity.too.large'
  ) {
    response.status(413).json({ error: { message: 'Размер запроса превышает 2 МБ' } });
    return;
  }

  const message = error instanceof Error ? error.message : '';
  if (/UNIQUE constraint failed/i.test(message)) {
    response.status(409).json({ error: { message: 'Такая запись уже существует' } });
    return;
  }
  if (/FOREIGN KEY constraint failed/i.test(message)) {
    response
      .status(409)
      .json({ error: { message: 'Сначала перенесите или удалите связанные задачи' } });
    return;
  }

  console.error('Ошибка API:', error instanceof Error ? error.message : 'Неизвестная ошибка');
  response.status(500).json({ error: { message: 'Внутренняя ошибка сервера. Попробуйте снова.' } });
};
