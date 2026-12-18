// sitemap.xml for asehing.com: home, about and every work page that has a detail.
import type { APIRoute } from 'astro';
import { PROJECTS, workHref } from '../lib/projects';

export const GET: APIRoute = ({ site }) => {
  const paths = ['/', '/about', ...PROJECTS.map(workHref).filter(Boolean)] as string[];
  const urls = paths.map((p) => `  <url><loc>${new URL(p, site).href.replace(/\/$/, p === '/' ? '' : '')}</loc></url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, { headers: { 'Content-Type': 'application/xml' } });
};
