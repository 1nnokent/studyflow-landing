import { createServer } from 'node:http';
import { env } from 'cloudflare:workers';
import { httpServerHandler } from 'cloudflare:node';
import { createApp } from './app';
import { createD1Database } from './database/d1';

const app = createApp(createD1Database(env.DB), {
  corsOrigins: (
    env.CORS_ORIGINS ?? 'https://1nnokent.github.io,http://127.0.0.1:5173,http://localhost:5173'
  )
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  sessionLifetimeMs: 7 * 24 * 60 * 60 * 1000,
});

export default httpServerHandler(createServer(app));
