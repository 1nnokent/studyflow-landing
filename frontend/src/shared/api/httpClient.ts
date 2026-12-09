export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly fields?: Record<string, string>,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export interface HttpClient {
  request<T>(
    path: string,
    options?: { method?: string; body?: unknown; authenticate?: boolean },
  ): Promise<T>;
}
interface RequestOptions {
  method?: string;
  body?: unknown;
  authenticate?: boolean;
}

export function createHttpClient(
  options: {
    baseUrl?: string;
    getToken?: () => string | null;
    onUnauthorized?: () => void;
    fetcher?: typeof fetch;
  } = {},
): HttpClient {
  const baseUrl = (options.baseUrl ?? import.meta.env.VITE_API_URL ?? '/api').replace(/\/$/, '');

  return {
    async request<T>(path: string, requestOptions: RequestOptions = {}) {
      const token = requestOptions.authenticate === false ? null : options.getToken?.();
      let response: Response;
      try {
        response = await (options.fetcher ?? fetch)(`${baseUrl}${path}`, {
          method: requestOptions.method ?? 'GET',
          headers: {
            Accept: 'application/json',
            ...(requestOptions.body !== undefined && { 'Content-Type': 'application/json' }),
            ...(token && { Authorization: `Bearer ${token}` }),
          },
          ...(requestOptions.body !== undefined && { body: JSON.stringify(requestOptions.body) }),
        });
      } catch {
        throw new ApiError(
          'Не удалось подключиться к серверу. Проверьте соединение и попробуйте снова.',
          0,
        );
      }
      if (requestOptions.authenticate !== false && options.getToken && options.getToken() !== token)
        throw new ApiError('Аккаунт изменился. Повторите действие.', 409);
      if (response.status === 401 && requestOptions.authenticate !== false)
        options.onUnauthorized?.();
      if (response.status === 204) return undefined as T;
      let payload: unknown;
      try {
        payload = await response.json();
      } catch {
        throw new ApiError('Сервер вернул непонятный ответ. Попробуйте позже.', response.status);
      }
      if (!response.ok) {
        const error =
          typeof payload === 'object' && payload !== null && 'error' in payload
            ? payload.error
            : null;
        const message =
          typeof error === 'object' &&
          error !== null &&
          'message' in error &&
          typeof error.message === 'string'
            ? error.message
            : 'Не удалось выполнить запрос';
        const fields =
          typeof error === 'object' &&
          error !== null &&
          'fields' in error &&
          typeof error.fields === 'object' &&
          error.fields !== null
            ? (error.fields as Record<string, string>)
            : undefined;
        throw new ApiError(message, response.status, fields);
      }
      if (
        requestOptions.authenticate !== false &&
        options.getToken &&
        options.getToken() !== token
      ) {
        throw new ApiError('Аккаунт изменился. Повторите действие.', 409);
      }
      return payload as T;
    },
  };
}
