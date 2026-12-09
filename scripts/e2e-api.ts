import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';

const directory = mkdtempSync(join(tmpdir(), 'studyflow-e2e-'));
process.env.PORT = '3002';
process.env.DATABASE_PATH = join(directory, 'test.sqlite');
process.env.CORS_ORIGINS = 'http://127.0.0.1:5174';

process.once('exit', () => {
  const cleanupPath = resolve(directory);
  if (!cleanupPath.startsWith(resolve(tmpdir()) + sep + 'studyflow-e2e-')) return;
  try {
    rmSync(cleanupPath, { recursive: true, force: true });
  } catch {
    /* Файл может ещё закрываться при принудительном завершении тестов. */
  }
});

await import('../backend/src/server');
