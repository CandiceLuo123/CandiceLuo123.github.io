import type { APIRoute } from 'astro';
import { SITE } from '../consts';

export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL(SITE.url);
  const body = [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${new URL('/sitemap-index.xml', base).href}`,
    '',
  ].join('\n');

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
