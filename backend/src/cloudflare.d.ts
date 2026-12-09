declare module 'cloudflare:workers' {
  export const env: { DB: import('@cloudflare/workers-types').D1Database; CORS_ORIGINS?: string };
}
declare module 'cloudflare:node' {
  export function httpServerHandler(server: import('node:http').Server): {
    fetch(request: Request): Promise<Response>;
  };
}
