import express from 'express';
import cors from 'cors';
import { AuthService } from './auth/authService';
import type { AppConfig } from './config';
import type { Database } from './database/types';
import { errorHandler, HttpError } from './http/errors';
import { createApiRouter } from './http/routes';
import { WorkspaceRepository } from './workspace/repository';
import { WorkspaceService } from './workspace/service';

export function createApp(database: Database, config: AppConfig) {
  const app = express();
  app.disable('x-powered-by');
  app.use((_request, response, next) => {
    response.set('X-Content-Type-Options', 'nosniff');
    response.set('Cache-Control', 'no-store');
    next();
  });
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || config.corsOrigins.includes(origin)) callback(null, true);
        else callback(new HttpError(403, 'Этот источник запросов не разрешён настройками CORS'));
      },
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    }),
  );
  app.use(express.json({ limit: '2mb' }));
  app.get('/api/health', async (_request, response) => {
    await database.get('SELECT COUNT(*) AS count FROM users');
    response.json({ status: 'ok', database: 'ok', version: '0.4.0' });
  });
  app.use(
    '/api',
    createApiRouter(
      new AuthService(database, config.sessionLifetimeMs),
      new WorkspaceService(new WorkspaceRepository(database)),
    ),
  );
  app.use((_request, _response, next) => next(new HttpError(404, 'Маршрут не найден')));
  app.use(errorHandler);
  return app;
}
