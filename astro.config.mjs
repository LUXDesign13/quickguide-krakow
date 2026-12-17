// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Static site: every page is plain HTML with all text in it (SEO/GEO rule).
// JavaScript only where a page needs it (Explore map, audio player, search).

import { readdirSync, readFileSync, existsSync } from 'node:fs';

// Pages marked noindex must not be in the sitemap either (checked by `npm run audit:seo`).
const NOINDEX_PAGES = new Set(['/how-it-works', '/write', '/privacy', '/credits', '/search', '/404']);
// Stub Site pages are noindex until they get real text (status: stub in their front matter).
for (const city of existsSync('content/cities') ? readdirSync('content/cities') : []) {
  const dir = `content/cities/${city}/sites`;
  if (!existsSync(dir)) continue;
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.md'))) {
    if (/^status:\s*stub\s*$/m.test(readFileSync(`${dir}/${file}`, 'utf8'))) NOINDEX_PAGES.add(`/${file.replace(/\.md$/, '')}`); // single-city IA: Sites live at /<slug>
  }
}

export default defineConfig({
  site: 'https://quickguide.app',
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [sitemap({ filter: (page) => !NOINDEX_PAGES.has(new URL(page).pathname.replace(/\/$/, '')) })],
});
