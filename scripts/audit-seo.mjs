#!/usr/bin/env node
// SEO/GEO audit of the BUILT site (0 tokens). Run after `npm run build`.
//   npm run audit:seo                          checks dist/ (every PR)
//   npm run audit:seo -- --live https://quickguide.app   also checks the deployed site as AI crawlers see it
//
// ERROR = must fix before merge. WARN = the Reviewer looks and decides.
// Rules: .claude/skills/seo-geo/SKILL.md. Some checks were adapted from the open-source
// geo-seo-claude project (crawler access, schema, heading structure); its "citability" score
// is NOT used, because it rewards phrasing our natural-writing rules ban.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIST = 'dist';
const SITE = 'https://quickguide.app';
// Site slugs from content/cities/*/sites/*.md (Sites live at /<slug>).
const SITE_SLUGS = new Set(
  existsSync('content/cities')
    ? readdirSync('content/cities').flatMap((c) => (existsSync(`content/cities/${c}/sites`) ? readdirSync(`content/cities/${c}/sites`).filter((f) => f.endsWith('.md')).map((f) => f.replace(/\.md$/, '')) : []))
    : [],
);
// AI crawlers that must never be blocked (search, answers and training bots that feed answers).
const AI_BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Googlebot', 'Bingbot', 'Applebot', 'Applebot-Extended', 'CCBot'];
const MAX_TITLE = 70; // template adds " | QuickGuide" to a ≤ 60-char title
const MAX_DESCRIPTION = 155;
const MIN_WORDS = 150; // indexable page with less visible text = thin

const problems = [];
const add = (level, where, msg) => problems.push({ level, where, msg });

if (!existsSync(DIST)) {
  console.error('No dist/ folder. Run `npm run build` first.');
  process.exit(2);
}

// ---------- helpers ----------
const walk = (dir) => readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : [join(dir, n)]));
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ');
const attr = (tag, name) => decode(tag.match(new RegExp(`\\s${name}=(?:"([^"]*)"|'([^']*)')`, 'i'))?.slice(1).find((v) => v !== undefined) ?? '');
const textOf = (html) => decode(html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const pathOf = (file) => {
  const p = '/' + relative(DIST, file).replace(/\\/g, '/').replace(/(^|\/)index\.html$/, '').replace(/\.html$/, '');
  return p === '/' ? '/' : p.replace(/\/$/, '');
};

/** Which template built the page, from its URL. Single-city IA (Kraków at /): /<site>, /explore/<v>,
 * /guides/<slug>, /districts/<slug>; section pages (/sites, /events …) count as 'section'. */
const SECTIONS = new Set(['sites', 'explore', 'districts', 'food-and-drink', 'day-trips', 'events', 'plan', 'guides', 'inspirations']);
function pageType(path) {
  const parts = path.split('/').filter(Boolean);
  if (parts.length === 0) return 'home';
  if (parts[0] === 'explore' && parts.length === 2) return 'explore';
  if (parts[0] === 'guides') return parts.length === 1 ? 'guides-hub' : 'guide';
  if (parts[0] === 'districts' && parts.length === 2) return 'district';
  if (parts.length === 1 && SECTIONS.has(parts[0])) return 'section';
  if (parts.length === 1 && SITE_SLUGS.has(parts[0])) return 'site';
  if (parts.length === 1) return 'info';
  return 'other';
}

// Structured data each page type must carry (seo-geo skill).
const REQUIRED_SCHEMA = {
  home: ['WebSite'],
  district: ['BreadcrumbList'],
  explore: ['TouristTrip'],
  site: ['TouristAttraction'],
};

// ---------- robots.txt ----------
function checkRobots(text, where) {
  const groups = [];
  let current = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, '').trim();
    if (!line) continue;
    const [k, ...rest] = line.split(':');
    const key = k.trim().toLowerCase();
    const val = rest.join(':').trim();
    if (key === 'user-agent') {
      if (!current || current.rules.length) groups.push((current = { agents: [], rules: [] }));
      current.agents.push(val.toLowerCase());
    } else if (current && (key === 'disallow' || key === 'allow')) current.rules.push([key, val]);
  }
  const blocksAll = (g) => g.rules.some(([k, v]) => k === 'disallow' && v === '/') && !g.rules.some(([k, v]) => k === 'allow' && v === '/');
  for (const bot of AI_BOTS) {
    const own = groups.find((g) => g.agents.includes(bot.toLowerCase()));
    const g = own ?? groups.find((x) => x.agents.includes('*'));
    if (g && blocksAll(g)) add('ERROR', where, `robots.txt blocks ${bot}${own ? '' : ' (via User-agent: *)'}`);
  }
  if (!/^\s*sitemap:\s*https?:\/\//im.test(text)) add('ERROR', where, 'robots.txt has no Sitemap line');
}

// ---------- static checks on dist ----------
const cities = new Set(
  existsSync('content/cities.yaml')
    ? [...readFileSync('content/cities.yaml', 'utf8').matchAll(/^([a-z0-9-]+):\s*\{/gm)].map((m) => m[1])
    : [],
);
// Also count cities that already have a content folder.
if (existsSync('content/cities')) readdirSync('content/cities').forEach((c) => cities.add(c));

if (existsSync(join(DIST, 'robots.txt'))) checkRobots(readFileSync(join(DIST, 'robots.txt'), 'utf8'), 'robots.txt');
else add('ERROR', 'robots.txt', 'missing');

const sitemapUrls = new Set(
  walk(DIST)
    .filter((f) => /sitemap-\d+\.xml$/.test(f))
    .flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname.replace(/\/$/, '') || '/')),
);
if (!sitemapUrls.size) add('ERROR', 'sitemap', 'no sitemap-*.xml with URLs in dist/');

const files = walk(DIST).filter((f) => f.endsWith('.html'));
const pages = new Set(files.map(pathOf));
const assets = new Set(walk(DIST).filter((f) => !f.endsWith('.html')).map((f) => '/' + relative(DIST, f).replace(/\\/g, '/')));
let indexable = 0;

for (const file of files) {
  const path = pathOf(file);
  if (path === '/404') continue;
  const html = readFileSync(file, 'utf8');
  const head = html.match(/<head[^>]*>([\s\S]*?)<\/head>/i)?.[1] ?? '';
  const main = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? html;
  const type = pageType(path);
  const noindex = /<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(head);
  const where = path;

  // Indexing: noindex pages stay out of the sitemap; indexable pages are in it.
  if (noindex && sitemapUrls.has(path)) add('ERROR', where, 'noindex page is listed in the sitemap');
  if (!noindex && !sitemapUrls.has(path)) add('ERROR', where, 'indexable page is missing from the sitemap');

  // Title, description, canonical, language.
  const titles = [...head.matchAll(/<title>([\s\S]*?)<\/title>/gi)].map((m) => decode(m[1]).trim());
  if (titles.length !== 1) add('ERROR', where, `expected 1 <title>, found ${titles.length}`);
  else if (titles[0].length > MAX_TITLE) add('WARN', where, `title is ${titles[0].length} chars (> ${MAX_TITLE}): "${titles[0]}"`);
  const descTag = head.match(/<meta[^>]+name=["']description["'][^>]*>/i)?.[0];
  const desc = descTag ? attr(descTag, 'content') : '';
  if (!desc) add('ERROR', where, 'no meta description');
  else if (desc.length > MAX_DESCRIPTION) add('ERROR', where, `meta description is ${desc.length} chars (> ${MAX_DESCRIPTION})`);
  const canonTag = head.match(/<link[^>]+rel=["']canonical["'][^>]*>/i)?.[0];
  const canon = canonTag ? attr(canonTag, 'href') : '';
  if (!canon) add('ERROR', where, 'no canonical link');
  else if (new URL(canon, SITE).pathname.replace(/\/$/, '') !== (path === '/' ? '' : path)) add('ERROR', where, `canonical points elsewhere: ${canon}`);
  if (!/<html[^>]+lang=/i.test(html)) add('ERROR', where, '<html> has no lang');

  // Headings: one H1, no skipped levels.
  const levels = [...main.matchAll(/<h([1-6])[\s>]/gi)].map((m) => Number(m[1]));
  const h1s = levels.filter((l) => l === 1).length;
  if (h1s !== 1) add('ERROR', where, `expected 1 <h1>, found ${h1s}`);
  for (let i = 1; i < levels.length; i++) {
    if (levels[i] > levels[i - 1] + 1) {
      add('ERROR', where, `heading level skips from h${levels[i - 1]} to h${levels[i]}`);
      break;
    }
  }

  // Images need alt text (empty alt="" is fine for decoration).
  for (const img of main.match(/<img\b[^>]*>/gi) ?? []) if (!/\salt=/i.test(img)) add('ERROR', where, `image without alt: ${attr(img, 'src')}`);

  // Internal links resolve to a built page or file.
  for (const a of html.match(/<a\b[^>]*href=["'][^"']+["'][^>]*>/gi) ?? []) {
    const href = attr(a, 'href');
    if (!href.startsWith('/') || href.startsWith('//')) continue;
    const target = href.split(/[?#]/)[0].replace(/\/$/, '') || '/';
    if (!pages.has(target) && !assets.has(target)) add('ERROR', where, `broken internal link: ${href}`);
  }

  // Structured data: valid JSON, required types, FAQ shape.
  const blocks = [...html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
  const types = new Set();
  for (const raw of blocks) {
    let data;
    try {
      data = JSON.parse(raw);
    } catch (e) {
      add('ERROR', where, `JSON-LD does not parse: ${e.message}`);
      continue;
    }
    for (const node of [data].flat()) {
      if (!node['@context']) add('ERROR', where, `JSON-LD ${node['@type'] ?? '?'} has no @context`);
      [node['@type']].flat().forEach((t) => t && types.add(t));
      if (node['@type'] === 'FAQPage') {
        const qs = node.mainEntity ?? [];
        if (!qs.length) add('ERROR', where, 'FAQPage has no questions');
        for (const q of qs) {
          const answer = q?.acceptedAnswer?.text ?? '';
          if (!q?.name || !answer) add('ERROR', where, 'FAQPage question without name or answer text');
          // Google: FAQ markup must match text visible on the page.
          else if (!textOf(main).includes(decode(answer).replace(/\s+/g, ' ').trim().slice(0, 60))) add('ERROR', where, `FAQ answer not visible on the page: "${q.name}"`);
        }
      }
    }
  }
  for (const t of REQUIRED_SCHEMA[type] ?? []) if (!types.has(t)) add('ERROR', where, `${type} page has no ${t} JSON-LD`);

  // Content depth and answer-first, for indexable pages only.
  if (!noindex) {
    indexable++;
    const words = textOf(main).split(' ').filter((w) => /\p{L}/u.test(w)).length;
    if (words < MIN_WORDS) add('WARN', where, `thin page: ${words} words of visible text (< ${MIN_WORDS})`);
    const afterH1 = main.split(/<\/h1>/i)[1] ?? '';
    // First real paragraph: skip captions and muted labels (e.g. the official name under the H1).
    const paras = [...afterH1.matchAll(/<p\b([^>]*)>([\s\S]*?)<\/p>/gi)].filter((m) => !/class=["'][^"']*\b(muted|caption|overline)\b/.test(m[1]));
    const firstP = textOf(paras[0]?.[2] ?? '');
    if (['site', 'explore', 'guide'].includes(type) && firstP.split(' ').length < 8)
      add('WARN', where, `answer-first: the first paragraph after the H1 is very short ("${firstP.slice(0, 60)}")`);
  }
}

// ---------- optional live check ----------
const liveIdx = process.argv.indexOf('--live');
if (liveIdx > -1) {
  const base = (process.argv[liveIdx + 1] ?? SITE).replace(/\/$/, '');
  // Hosts and CDNs (e.g. Cloudflare's AI bot blocking) can return 403 to AI user agents even when robots.txt allows them.
  const UA = {
    GPTBot: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)',
    'OAI-SearchBot': 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot',
    ClaudeBot: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +claudebot@anthropic.com)',
    PerplexityBot: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)',
  };
  try {
    const robots = await fetch(`${base}/robots.txt`);
    if (robots.ok) checkRobots(await robots.text(), `live ${base}/robots.txt`);
    else add('ERROR', `live ${base}/robots.txt`, `HTTP ${robots.status}`);
    for (const [bot, ua] of Object.entries(UA)) {
      const res = await fetch(`${base}/`, { headers: { 'user-agent': ua }, redirect: 'follow' });
      if (res.status >= 400) add('ERROR', `live ${base}/`, `${bot} gets HTTP ${res.status} (host or CDN blocks AI crawlers)`);
    }
    // public/_headers sends X-Robots-Tag: noindex on workers.dev only. On the real domain it would hide the whole site.
    const home = await fetch(`${base}/`, { redirect: 'follow' });
    const robotsTag = home.headers.get('x-robots-tag') ?? '';
    const tempHost = /\.workers\.dev$/.test(new URL(base).hostname);
    if (/noindex/i.test(robotsTag) && !tempHost) add('ERROR', `live ${base}/`, `X-Robots-Tag: ${robotsTag} on the production domain (check public/_headers)`);
    if (!/noindex/i.test(robotsTag) && tempHost) add('WARN', `live ${base}/`, 'temporary workers.dev host is indexable: X-Robots-Tag noindex is missing (check public/_headers)');
  } catch (e) {
    add('ERROR', `live ${base}`, `could not reach the site: ${e.message}`);
  }
}

const errors = problems.filter((p) => p.level === 'ERROR');
const warns = problems.filter((p) => p.level === 'WARN');
for (const p of problems) console.log(`${p.level} ${p.where}: ${p.msg}`);
console.log(`\n${files.length} page(s) · ${indexable} indexable · ${errors.length} error(s) · ${warns.length} warning(s)`);
if (errors.length) process.exitCode = 1;
