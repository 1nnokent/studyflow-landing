import { build } from 'esbuild';

await build({
  entryPoints: ['backend/src/server.ts'],
  outfile: 'backend/dist/server.mjs',
  platform: 'node',
  target: 'node24',
  bundle: true,
  packages: 'external',
  format: 'esm',
  sourcemap: true,
});
await build({
  entryPoints: ['backend/src/worker.ts'],
  outfile: 'backend/dist/worker.mjs',
  platform: 'node',
  target: 'es2022',
  bundle: true,
  format: 'esm',
  external: ['node:*', 'cloudflare:*'],
  banner: {
    js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);",
  },
});
console.log('Backend собран: backend/dist/server.mjs и backend/dist/worker.mjs');
