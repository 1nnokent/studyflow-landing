import type { Request, RequestHandler } from 'express';
import type { User } from '../../../shared/contracts';
import { HttpError } from '../http/errors';
import type { AuthService } from './authService';

declare global {
  namespace Express {
    interface Request {
      currentUser?: User;
    }
  }
}

export function readBearerToken(request: Request): string {
  const authorization = request.get('authorization');
  if (!authorization?.startsWith('Bearer ') || authorization.length > 200) {
    throw new HttpError(401, 'Войдите в аккаунт');
  }
  return authorization.slice(7);
}

export function requireAuth(service: AuthService): RequestHandler {
  return async (request, _response, next) => {
    request.currentUser = await service.authenticate(readBearerToken(request));
    next();
  };
}

export function currentUserId(request: Request): string {
  if (!request.currentUser) throw new HttpError(401, 'Войдите в аккаунт');
  return request.currentUser.id;
}

export function authThrottle(): RequestHandler {
  const attempts = new Map<string, { count: number; resetAt: number }>();
  return (request, _response, next) => {
    const now = Date.now();
    if (attempts.size > 10000) {
      for (const [key, value] of attempts) if (value.resetAt < now) attempts.delete(key);
    }
    const key = request.ip ?? 'unknown';
    let record = attempts.get(key);
    if (!record || record.resetAt < now) {
      record = { count: 0, resetAt: now + 15 * 60 * 1000 };
      attempts.set(key, record);
    }
    if (++record.count > 50)
      throw new HttpError(429, 'Слишком много попыток. Попробуйте через 15 минут.');
    next();
  };
}
