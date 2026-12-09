import { createApp } from './app';
import { readConfig } from './config';
import { openSqliteDatabase } from './database/sqlite';

const config = readConfig();
const { database, close } = openSqliteDatabase(config.databasePath);
const app = createApp(database, config);
const server = app.listen(config.port, config.host, () =>
  console.log(`StudyFlow API: http://127.0.0.1:${config.port}/api`),
);

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () =>
    server.close(() => {
      close();
      process.exit(0);
    }),
  );
}
