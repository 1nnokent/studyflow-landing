import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, delimiter, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
process.chdir(root);
const [major, minor, patch] = process.versions.node.split('.').map(Number);
const compatible =
  major === 22
    ? minor > 22 || (minor === 22 && patch >= 2)
    : major > 24 || (major === 24 && minor >= 15);
const localNode = join(root, '.tools', 'node', process.platform === 'win32' ? 'node.exe' : 'node');

function run(executable, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(executable, args, {
      cwd: root,
      env: { ...process.env, PATH: `${dirname(executable)}${delimiter}${process.env.PATH ?? ''}` },
      stdio: 'inherit',
      windowsHide: true,
    });
    child.once('error', reject);
    child.once('exit', (code) => resolve(code ?? 1));
  });
}

if (!compatible) {
  if (!existsSync(localNode)) {
    console.error(
      'Нужен Node.js 24.15+ или 22.22.2+. Установите версию из .nvmrc и откройте новый терминал.',
    );
    process.exitCode = 1;
  } else {
    process.exitCode = await run(localNode, [
      fileURLToPath(import.meta.url),
      ...process.argv.slice(2),
    ]);
  }
} else {
  const [action, ...extra] = process.argv.slice(2);
  const bin = (relativePath) => join(root, 'node_modules', ...relativePath.split('/'));
  const commands = {
    dev: [['scripts/dev.mjs']],
    'dev:api': [['--env-file-if-exists=.env', '--import', 'tsx', 'backend/src/server.ts']],
    'dev:frontend': [
      [
        bin('vite/bin/vite.js'),
        '--config',
        'frontend/vite.config.ts',
        '--host',
        '127.0.0.1',
        '--port',
        '5173',
      ],
    ],
    'dev:landing': [['scripts/serve-landing.mjs']],
    'e2e:api': [['--import', 'tsx', 'scripts/e2e-api.ts']],
    typecheck: [
      [bin('typescript/bin/tsc'), '--project', 'frontend/tsconfig.json', '--noEmit'],
      [bin('typescript/bin/tsc'), '--project', 'backend/tsconfig.json', '--noEmit'],
    ],
    test: [[bin('vitest/vitest.mjs'), 'run', '--config', 'frontend/vite.config.ts']],
    'test:watch': [[bin('vitest/vitest.mjs'), '--config', 'frontend/vite.config.ts']],
    'test:api': [[bin('vitest/vitest.mjs'), 'run', '--config', 'backend/vitest.config.ts']],
    'test:e2e': [
      [bin('@playwright/test/cli.js'), 'test', '--config', 'frontend/playwright.config.ts'],
    ],
    'test:visual': [
      [bin('@playwright/test/cli.js'), 'test', '--config', 'frontend/playwright.visual.config.ts'],
    ],
    storybook: [
      [
        bin('storybook/dist/bin/dispatcher.js'),
        'dev',
        '--config-dir',
        'frontend/.storybook',
        '--port',
        '6006',
        '--ci',
      ],
    ],
    'build:storybook': [
      [
        bin('storybook/dist/bin/dispatcher.js'),
        'build',
        '--config-dir',
        'frontend/.storybook',
        '--output-dir',
        'storybook-static',
      ],
    ],
    'build:api': [['scripts/build-api.mjs']],
    build: [
      ['scripts/launch.mjs', 'typecheck'],
      [bin('vite/bin/vite.js'), 'build', '--config', 'frontend/vite.config.ts'],
      ['scripts/build-api.mjs'],
      ['scripts/launch.mjs', 'build:storybook'],
      ['scripts/prepare-site.mjs'],
    ],
    start: [['--env-file-if-exists=.env', 'backend/dist/server.mjs']],
    preview: [
      [
        bin('vite/bin/vite.js'),
        'preview',
        '--config',
        'frontend/vite.config.ts',
        '--host',
        '127.0.0.1',
        '--port',
        '4173',
      ],
    ],
    'db:migrate': [
      ['--env-file-if-exists=.env', '--import', 'tsx', 'backend/src/database/migrate.ts'],
    ],
  };
  const steps = commands[action];
  if (!steps) throw new Error(`Неизвестная команда: ${action}`);
  for (const [index, args] of steps.entries()) {
    const code = await run(process.execPath, [
      ...args,
      ...(index === steps.length - 1 ? extra : []),
    ]);
    if (code !== 0) {
      process.exitCode = code;
      break;
    }
  }
}
