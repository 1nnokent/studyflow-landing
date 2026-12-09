import { resolve } from 'node:path';

export interface AppConfig {
  corsOrigins: string[];
  sessionLifetimeMs: number;
}

export function readConfig(environment: Record<string, string | undefined> = process.env) {
  const port = Number(environment.PORT ?? 3001);
  if (!Number.isInteger(port) || port < 1 || port > 65535)
    throw new Error('PORT должен быть числом от 1 до 65535');
  return {
    port,
    host: environment.HOST ?? '127.0.0.1',
    databasePath: resolve(environment.DATABASE_PATH ?? 'backend/data/studyflow.sqlite'),
    corsOrigins: (
      environment.CORS_ORIGINS ??
      'http://127.0.0.1:5173,http://localhost:5173,https://1nnokent.github.io'
    )
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
    sessionLifetimeMs: 7 * 24 * 60 * 60 * 1000,
  };
}
