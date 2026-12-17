#!/usr/bin/env node
// QA of the built site in a real browser (0 tokens). Used by the qa-tech and qa-ui agents.
//
//   npm run qa                                   built dist/ on a local server
//   npm run qa -- --base https://<branch>-quickguide.design-e87.workers.dev   a Preview URL or production
//   npm run qa -- --pages /,/barcelona           only these paths
//   npm run qa -- --no-shots                     skip screenshots
//
// For every page at 390 and 1440 px:
//   ERROR  HTTP status not 200; JS errors; failed same-site requests; broken images;
//          horizontal page scroll (and the elements that stick out); axe-core WCAG 2.2 A/AA
//          violations of impact serious or critical.
//   WARN   axe violations of impact moderate/minor; console errors from third parties; images without alt.
// Plus site checks: an unknown URL returns our 404 page with status 404; /about/ goes to /about
// (only with --base; the local server does not do Cloudflare's trailing-slash handling); an audio file answers
// a byte-range request with 206 (only with --base: without it the player cannot seek, see worker/index.js).
// Screenshots go to qa-report/<viewport>/<page>.png for the qa-ui agent; qa-report/report.json has every finding.
//
// Playwright comes with Claude cloud sessions (require('playwright') works anywhere); locally run
// `npx playwright install chromium` once. axe-core is a devDependency.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, relative } from 'node:path';

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require('playwright'));
} catch {
  try {
    ({ chromium } = createRequire('/usr/lib/node_modules/')('playwright'));
  } catch {
    console.error('Playwright is not available. Run: npx playwright install chromium (and npm i -g playwright).');
    process.exit(2);
  }
}
const AXE = require.resolve('axe-core/axe.min.js');

const args = process.argv.slice(2);
const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : null);
const DIST = 'dist';
const OUT = 'qa-report';
const VIEWPORTS = [
  { name: 'mobile', width: 390, height: 844 },
  { name: 'desktop', width: 1440, height: 900 },
];

// ---------- Pages: every built HTML page (indexable or not), as clean URLs ----------
function htmlFiles(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? htmlFiles(p) : f.endsWith('.html') ? [p] : [];
  });
}
function allPaths() {
  if (!existsSync(DIST)) {
    console.error('dist/ is missing: run npm run build first.');
    process.exit(2);
  }
  return htmlFiles(DIST)
    .map((f) => '/' + relative(DIST, f).replace(/\\/g, '/').replace(/(^|\/)index\.html$/, '').replace(/\.html$/, ''))
    .map((p) => (p === '/' ? '/' : p.replace(/\/$/, '')))
    .filter((p) => p !== '/404')
    .sort();
}
const pages = opt('--pages') ? opt('--pages').split(',') : allPaths();

// ---------- Local static server for dist/ (mirrors Cloudflare: /about → about.html, 404 page) ----------
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.xml': 'application/xml', '.txt': 'text/plain' };
function serve() {
  return new Promise((resolve) => {
    const srv = createServer((req, res) => {
      const p = decodeURIComponent(req.url.split('?')[0]);
      let f = join(DIST, p);
      if (existsSync(f + '.html')) f += '.html';
      else if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
      if (!existsSync(f)) {
        res.writeHead(404, { 'content-type': TYPES['.html'] });
        res.end(readFileSync(join(DIST, '404.html')));
        return;
      }
      res.writeHead(200, { 'content-type': TYPES[extname(f)] ?? 'application/octet-stream' });
      res.end(readFileSync(f));
    });
    srv.listen(0, () => resolve(srv));
  });
}

// ---------- Run ----------
const findings = [];
const add = (level, page, viewport, rule, detail) => findings.push({ level, page, viewport, rule, detail });
const slug = (p) => (p === '/' ? 'home' : p.slice(1).replace(/\//g, '_'));

const srv = opt('--base') ? null : await serve();
const BASE = (opt('--base') ?? `http://localhost:${srv.address().port}`).replace(/\/$/, '');
const host = new URL(BASE).host;
const shots = !args.includes('--no-shots');
const browser = await chromium.launch();

for (const vp of VIEWPORTS) {
  if (shots) mkdirSync(join(OUT, vp.name), { recursive: true });
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1 });
  for (const path of pages) {
    const page = await ctx.newPage();
    const failed = [];
    page.on('pageerror', (e) => add('ERROR', path, vp.name, 'js-error', e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') add('WARN', path, vp.name, 'console-error', m.text().slice(0, 200));
    });
    page.on('requestfailed', (r) => failed.push(`${r.url()} (${r.failure()?.errorText})`));
    page.on('response', (r) => {
      if (r.status() >= 400 && new URL(r.url()).host === host) failed.push(`${r.url()} → ${r.status()}`);
    });
    let res;
    try {
      res = await page.goto(BASE + path, { waitUntil: 'networkidle', timeout: 45000 });
    } catch (e) {
      add('ERROR', path, vp.name, 'load', e.message.split('\n')[0]);
      await page.close();
      continue;
    }
    if (!res || res.status() !== 200) add('ERROR', path, vp.name, 'status', `HTTP ${res?.status()}`);
    for (const f of failed.filter((u) => u.includes(host))) add('ERROR', path, vp.name, 'request-failed', f);
    for (const f of failed.filter((u) => !u.includes(host))) add('WARN', path, vp.name, 'external-request-failed', f);

    const dom = await page.evaluate(() => {
      const W = document.documentElement.clientWidth;
      const over = [];
      if (document.documentElement.scrollWidth > W + 1) {
        for (const el of document.querySelectorAll('body *')) {
          const r = el.getBoundingClientRect();
          if (r.width && (r.right > W + 1 || r.left < -1)) {
            // Skip children of horizontal scrollers (carousels): they are meant to stick out.
            let p = el.parentElement, inScroller = false;
            while (p && p !== document.body) {
              const s = getComputedStyle(p);
              if (/(auto|scroll|hidden|clip)/.test(s.overflowX)) { inScroller = true; break; }
              p = p.parentElement;
            }
            if (!inScroller) over.push(`${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : ''} right=${Math.round(r.right)}`);
          }
        }
      }
      const imgs = [...document.images];
      return {
        scrollWidth: document.documentElement.scrollWidth,
        width: W,
        overflow: [...new Set(over)].slice(0, 8),
        brokenImages: imgs.filter((i) => i.complete && i.naturalWidth === 0 && i.loading !== 'lazy').map((i) => i.src),
        noAlt: imgs.filter((i) => !i.hasAttribute('alt')).map((i) => i.src),
      };
    });
    if (dom.scrollWidth > dom.width + 1) add('ERROR', path, vp.name, 'horizontal-scroll', `page is ${dom.scrollWidth}px wide in a ${dom.width}px viewport: ${dom.overflow.join(', ') || 'source not found'}`);
    for (const src of dom.brokenImages) add('ERROR', path, vp.name, 'broken-image', src);
    for (const src of dom.noAlt) add('WARN', path, vp.name, 'img-no-alt', src);

    await page.addScriptTag({ path: AXE });
    const axe = await page.evaluate(async () =>
      // eslint-disable-next-line no-undef
      (await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } })).violations.map((v) => ({
        id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.slice(0, 3).map((n) => n.target.join(' ')), count: v.nodes.length,
      })),
    );
    for (const v of axe) {
      const level = v.impact === 'serious' || v.impact === 'critical' ? 'ERROR' : 'WARN';
      add(level, path, vp.name, `axe:${v.id}`, `${v.help} (${v.count}×): ${v.nodes.join(' | ')}`);
    }
    if (shots) await page.screenshot({ path: join(OUT, vp.name, `${slug(path)}.png`), fullPage: true });
    await page.close();
  }
  await ctx.close();
}

// Site-level checks.
{
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const r = await page.goto(`${BASE}/qa-this-page-does-not-exist`, { waitUntil: 'domcontentloaded' });
  if (r?.status() !== 404) add('ERROR', '/qa-this-page-does-not-exist', '-', '404-status', `HTTP ${r?.status()} instead of 404`);
  if (!(await page.textContent('h1'))?.includes('wrong turn')) add('ERROR', '/qa-this-page-does-not-exist', '-', '404-page', 'our 404 page did not render');
  if (opt('--base')) {
    const t = await page.goto(`${BASE}/about/`, { waitUntil: 'domcontentloaded' });
    if (new URL(page.url()).pathname !== '/about' || t?.status() !== 200) add('ERROR', '/about/', '-', 'trailing-slash', `ended at ${page.url()} (HTTP ${t?.status()})`);
    const city = existsSync('public/audio') ? readdirSync('public/audio').find((d) => statSync(join('public/audio', d)).isDirectory()) : null;
    const track = city && readdirSync(join('public/audio', city)).find((f) => f.endsWith('.mp3'));
    if (track) {
      const url = `/audio/${city}/${track}`;
      const a = await page.request.get(`${BASE}${url}`, { headers: { Range: 'bytes=1000-1999' } });
      const cr = a.headers()['content-range'] ?? '';
      if (a.status() !== 206 || !cr.startsWith('bytes 1000-1999/')) add('ERROR', url, '-', 'audio-range', `HTTP ${a.status()} to a Range request (need 206): the player cannot seek`);
    }
  }
  await ctx.close();
}

await browser.close();
srv?.close();

mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, 'report.json'), JSON.stringify({ base: BASE, pages, findings }, null, 2));
const errors = findings.filter((f) => f.level === 'ERROR');
const warns = findings.filter((f) => f.level === 'WARN');
for (const f of [...errors, ...warns]) console.log(`${f.level.padEnd(5)} ${f.page} [${f.viewport}] ${f.rule}: ${f.detail}`);
console.log(`\n${pages.length} page(s) × ${VIEWPORTS.length} viewports on ${BASE} · ${errors.length} error(s) · ${warns.length} warning(s)${shots ? ` · screenshots in ${OUT}/` : ''}`);
process.exit(errors.length ? 1 : 0);
