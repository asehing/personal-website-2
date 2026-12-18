// Case studies: the home "Grid" rows and their detail pages (/work/<slug>). Edited in Pages CMS (content/case-studies/*.md).
// Images are stored as /case-studies/<path> in the files; scripts/images.mjs makes the WebP copies under public/case-studies.
// Figma: Arcania 2300-19542, Soma 2305-25451, SKN/DRP 2305-27793.
import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';

declare const __REPO__: string;

export interface Project {
  name: string; slug: string; grid: string[];
  detail?: { year: string; cover: string; info: { label: string; text: string }[]; shots: string[] };
}

// the served WebP for a stored image path
const webp = (s: unknown) => (typeof s === 'string' && s ? encodeURI(s.replace(/\.[^./]+$/, '.webp')) : '');
const list = (v: unknown) => (Array.isArray(v) ? v : []).map(webp).filter(Boolean);
const INFO = [['about', 'About project'], ['idea', 'The idea'], ['question', 'The question']] as const;

const dir = path.join(__REPO__, 'content/case-studies');
export const PROJECTS: Project[] = fs.readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => {
  const m = fs.readFileSync(path.join(dir, f), 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const d = (m ? YAML.parse(m[1]) : {}) || {};
  const cover = webp(d.cover), shots = list(d.shots);
  return {
    order: Number(d.order ?? 999),
    p: {
      name: String(d.name || f.replace(/\.md$/, '')), slug: String(d.slug || f.replace(/\.md$/, '')), grid: list(d.grid),
      // a case study gets a page once it has a cover and at least one image
      detail: cover && shots.length ? {
        year: String(d.year ?? ''), cover, shots,
        info: INFO.filter(([k]) => String(d[k] ?? '').trim()).map(([k, label]) => ({ label, text: String(d[k]).trim() })),
      } : undefined,
    } as Project,
  };
}).sort((a, b) => a.order - b.order || a.p.name.localeCompare(b.p.name)).map((x) => x.p);

export const workHref = (p: Project) => (p.detail ? `/work/${p.slug}` : undefined);
