// Personal Website 2 (asehing.com). Dev: npm run dev · Build: npm run build -> dist/ (deployed on Vercel, see vercel.json)
import { defineConfig } from 'astro/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  site: 'https://asehing.com',
  build: { format: 'file' }, // /work/arcania.html, served as /work/arcania (vercel.json cleanUrls), like the old site
  devToolbar: { enabled: false },
  server: { port: 4322 },
  vite: { define: { __REPO__: JSON.stringify(root) } },
});
