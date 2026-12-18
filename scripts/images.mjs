// Turns the images uploaded through Pages CMS (media/, not deployed) into the WebP files the site serves (public/).
// Runs before `npm run dev` and `npm run build` (also on Vercel), so an upload in any format goes live as WebP.
//   Gallery      content/work/*.md          image: /work/<file>       media/work/<file>         -> public/work/_s512|_s1024/<file>.webp
//   Case studies content/case-studies/*.md  /case-studies/<path>      media/case-studies/<path> -> public/case-studies/<path minus extension>.webp
// Existing outputs are kept; delete one to have it made again.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import YAML from 'yaml';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const at = (...p) => path.join(root, ...p);
const frontmatter = (file) => {
  const m = fs.readFileSync(file, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return (m && YAML.parse(m[1])) || {};
};
const entries = (dir) => (fs.existsSync(at(dir)) ? fs.readdirSync(at(dir)).filter((f) => f.endsWith('.md')).map((f) => [f, frontmatter(at(dir, f))]) : []);
const strings = (v) => (typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(strings) : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);

let made = 0;
const problems = [];
async function make(src, out, width) {
  if (fs.existsSync(out)) return;
  if (!fs.existsSync(src)) return problems.push(`missing ${path.relative(root, src)}`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  // .gif / .svg are not resized well; everything else becomes WebP no wider than `width`
  await sharp(src, { animated: true }).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 82 }).toFile(out);
  made++;
}

// Gallery cards: 512 and 1024 px wide (card srcset + lightbox).
for (const [f, d] of entries('content/work')) {
  const img = String(d.image || '');
  if (!img) continue;
  if (!img.startsWith('/work/')) { problems.push(`${f}: image should start with /work/`); continue; }
  const name = img.slice('/work/'.length);
  for (const w of [512, 1024]) await make(at('media/work', name), at('public/work', `_s${w}`, `${name}.webp`), w);
}

// Case studies: cover, grid images and shots. 1600 px covers the widest slot (792 px shots) at 2x.
for (const [f, d] of entries('content/case-studies')) {
  for (const s of strings(d).filter((s) => s.startsWith('/case-studies/'))) {
    const rel = s.slice(1);
    const out = at('public', rel.replace(/\.[^./]+$/, '') + '.webp');
    const src = at('media', rel);
    // already a WebP of the right size: copy it as is instead of re-encoding
    if (!fs.existsSync(out) && fs.existsSync(src) && /\.webp$/i.test(src) && (await sharp(src).metadata()).width <= 1600) {
      fs.mkdirSync(path.dirname(out), { recursive: true });
      fs.copyFileSync(src, out);
      made++;
      continue;
    }
    await make(src, out, 1600);
  }
}

console.log(`images: ${made} made${problems.length ? `, ${problems.length} problem(s):\n  ${problems.join('\n  ')}` : ''}`);
if (problems.length) process.exitCode = 1;
