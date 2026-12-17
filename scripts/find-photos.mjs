#!/usr/bin/env node
// Finds photo candidates for a Site or place on Pexels and Wikimedia Commons (0 tokens).
// The photo-editor agent then picks one by looking at it; this script never writes content.
//
// Usage:
//   npm run find:photos -- "Casa Batlló Barcelona"            both sources
//   npm run find:photos -- "Casa Batlló Barcelona" --only commons
//   npm run find:photos -- "Casa Batlló Barcelona" --json      machine-readable
//
// Pexels needs a free API key in PEXELS_API_KEY (pexels.com/api). Without it, only Commons is searched.
// Pexels API rules we follow: 200 requests/hour, credit the photographer, link to Pexels,
// no bulk copying. Commons needs no key; its policy asks for a descriptive User-Agent.

const args = process.argv.slice(2);
const query = args.find((a) => !a.startsWith('--'));
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : null;
const asJson = args.includes('--json');
const PER_SOURCE = 8;
const UA = 'QuickGuidePhotoFinder/0.1 (https://quickguide.app)';

if (!query) {
  console.error('Usage: npm run find:photos -- "<place and city>" [--only pexels|commons] [--json]');
  process.exit(2);
}

// Drop tracking params; serve thumbnails from upload.wikimedia.org (thumb.wikimedia.org is a newer alias).
const clean = (url = '') => url.split('?')[0].replace('https://thumb.wikimedia.org/', 'https://upload.wikimedia.org/');
const strip = (html = '') => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

async function pexels(q) {
  const key = process.env.PEXELS_API_KEY;
  if (!key) return { skipped: 'PEXELS_API_KEY is not set' };
  const url = `https://api.pexels.com/v1/search?query=${encodeURIComponent(q)}&per_page=${PER_SOURCE}&orientation=landscape`;
  const res = await fetch(url, { headers: { Authorization: key } });
  if (!res.ok) return { skipped: `Pexels HTTP ${res.status}` };
  const left = res.headers.get('x-ratelimit-remaining');
  const data = await res.json();
  return {
    rateLimitRemaining: left,
    items: data.photos.map((p) => ({
      source: 'pexels',
      license: 'pexels',
      sourceUrl: p.url,
      preview: p.src.large,
      file: p.src.large2x,
      size: `${p.width}×${p.height}`,
      credit: `${p.photographer} / Pexels`,
      creditUrl: p.photographer_url,
      description: p.alt || '',
    })),
  };
}

const COMMONS_LICENSE = (short = '') => {
  const s = short.toLowerCase().replace(/\s+/g, '-');
  if (s.startsWith('cc0')) return 'cc0';
  if (s === 'public-domain' || s.startsWith('pd')) return 'public-domain';
  const m = s.match(/^cc-(by(?:-sa)?)-(\d\.\d)/);
  return m ? `cc-${m[1]}-${m[2]}` : null; // null = a licence we don't use (e.g. GFDL only, NC, ND)
};

async function commons(q) {
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    generator: 'search',
    gsrnamespace: '6',
    gsrsearch: `${q} filetype:bitmap`,
    gsrlimit: String(PER_SOURCE),
    prop: 'imageinfo',
    iiprop: 'url|size|extmetadata',
    iiurlwidth: '1600',
  });
  // Wikimedia rate-limits by IP; cloud sessions share an IP, so honour Retry-After (max 3 tries, ≤ 60 s each).
  let res;
  for (let attempt = 1; attempt <= 3; attempt++) {
    res = await fetch(`https://commons.wikimedia.org/w/api.php?${params}`, { headers: { 'user-agent': UA } });
    if (res.status !== 429 || attempt === 3) break;
    const wait = Math.min(Number(res.headers.get('retry-after')) || 30, 60);
    console.error(`Commons rate limit, waiting ${wait} s (try ${attempt} of 3)…`);
    await new Promise((r) => setTimeout(r, wait * 1000));
  }
  if (!res.ok) return { skipped: `Commons HTTP ${res.status}${res.status === 429 ? ' (rate limit: try again in a few minutes)' : ''}` };
  const data = await res.json();
  const pages = Object.values(data.query?.pages ?? {}).sort((a, b) => a.index - b.index);
  return {
    items: pages.map((p) => {
      const ii = p.imageinfo?.[0] ?? {};
      const meta = ii.extmetadata ?? {};
      const artist = strip(meta.Artist?.value) || 'Unknown author';
      const license = COMMONS_LICENSE(meta.LicenseShortName?.value);
      return {
        source: 'wikimedia',
        license,
        licenseName: meta.LicenseShortName?.value ?? '',
        usable: !!license,
        sourceUrl: ii.descriptionurl,
        preview: clean(ii.thumburl),
        file: clean(ii.thumburl),
        size: `${ii.width}×${ii.height}`,
        credit: `${artist} / Wikimedia Commons, ${meta.LicenseShortName?.value ?? 'licence unknown'}`,
        description: strip(meta.ImageDescription?.value).slice(0, 160),
        aiFlag: /ai[- ]generated|midjourney|stable diffusion|dall-?e/i.test(`${p.title} ${meta.ImageDescription?.value ?? ''} ${meta.Categories?.value ?? ''}`),
      };
    }),
  };
}

// "fetch failed" behind a proxy usually means the host is not on the network allowlist
// (Claude cloud sessions: commons.wikimedia.org, upload.wikimedia.org, api.pexels.com, images.pexels.com).
const fail = (e) => ({ skipped: `${e.message}${e.cause ? ` (${e.cause.message ?? e.cause.code})` : ''}` });

const results = {};
if (only !== 'commons') results.pexels = await pexels(query).catch(fail);
if (only !== 'pexels') results.commons = await commons(query).catch(fail);

if (asJson) {
  console.log(JSON.stringify({ query, ...results }, null, 2));
} else {
  for (const [name, r] of Object.entries(results)) {
    console.log(`\n## ${name}${r.rateLimitRemaining ? ` (rate limit left: ${r.rateLimitRemaining})` : ''}`);
    if (r.skipped) {
      console.log(`skipped: ${r.skipped}`);
      continue;
    }
    if (!r.items.length) console.log('no results');
    for (const it of r.items) {
      const flags = [it.usable === false ? 'LICENCE NOT USABLE' : '', it.aiFlag ? 'POSSIBLY AI' : ''].filter(Boolean).join(', ');
      console.log(`- ${it.sourceUrl}\n  ${it.size} · ${it.credit}${flags ? ` · ${flags}` : ''}\n  ${it.description}\n  preview: ${it.preview}`);
    }
  }
}
