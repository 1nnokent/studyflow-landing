import { spawn } from 'node:child_process';

const children = [];
let stopping = false;

function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of children) {
    if (child.exitCode !== null || !child.pid) continue;
    if (process.platform === 'win32')
      spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], {
        windowsHide: true,
        stdio: 'ignore',
      });
    else child.kill('SIGTERM');
  }
  process.exitCode = code;
}

for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => stop());

for (const [name, args] of [
  ['API', ['--watch', '--env-file-if-exists=.env', '--import', 'tsx', 'backend/src/server.ts']],
  [
    'Frontend',
    [
      'node_modules/vite/bin/vite.js',
      '--config',
      'frontend/vite.config.ts',
      '--host',
      '127.0.0.1',
      '--port',
      '5173',
    ],
  ],
]) {
  const child = spawn(process.execPath, args, {
    stdio: 'inherit',
    env: process.env,
    windowsHide: true,
  });
  children.push(child);
  child.once('error', (error) => {
    console.error(`${name}: ${error.message}`);
    stop(1);
  });
  child.once('exit', (code) => {
    if (!stopping) stop(code ?? 1);
  });
}

console.log('StudyFlow: http://127.0.0.1:5173/studyflow-landing/app/');
console.log('API: http://127.0.0.1:3001/api/health');
