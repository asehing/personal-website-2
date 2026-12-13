// Personal Website 2 — one static page (src/pages/index.astro). Dev: npm run dev · Build: npm run build -> dist/
import { defineConfig } from 'astro/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  devToolbar: { enabled: false },
  server: { port: 4322 },
  vite: { define: { __REPO__: JSON.stringify(root) } },
});
