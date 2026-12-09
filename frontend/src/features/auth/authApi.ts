import type { AuthSession, LoginInput, RegisterInput, User } from '@shared/contracts';
import type { HttpClient } from '@/shared/api/httpClient';

export interface AuthApi {
  register(input: RegisterInput): Promise<AuthSession>;
  login(input: LoginInput): Promise<AuthSession>;
  me(): Promise<User>;
  logout(): Promise<void>;
}

export function createAuthApi(client: HttpClient): AuthApi {
  return {
    register: (input) =>
      client.request('/auth/register', { method: 'POST', body: input, authenticate: false }),
    login: (input) =>
      client.request('/auth/login', { method: 'POST', body: input, authenticate: false }),
    me: () => client.request('/auth/me'),
    logout: () => client.request('/auth/logout', { method: 'POST' }),
  };
}
