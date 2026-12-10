import { existsSync } from 'node:fs';
import { extname, resolve } from 'node:path';

/*** Serve a static Expo export with extensionless route fallback. */
export function createStaticExpoServer(root: string): ReturnType<typeof Bun.serve> {
  return Bun.serve({
    port: 0,
    async fetch(request) {
      const pathname = decodeURIComponent(new URL(request.url).pathname);
      const relativePath = pathname.replace(/^\/+|\/+$/gu, '') || 'index.html';
      const candidates =
        extname(relativePath) === ''
          ? [`${relativePath}.html`, `${relativePath}/index.html`]
          : [relativePath];
      for (const relativeCandidate of candidates) {
        const candidate = resolve(root, relativeCandidate);
        if (!candidate.startsWith(`${root}/`) || !existsSync(candidate)) continue;
        return new Response(Bun.file(candidate), { headers: { 'Cache-Control': 'no-store' } });
      }
      return new Response('Not found', { status: 404 });
    },
  });
}
