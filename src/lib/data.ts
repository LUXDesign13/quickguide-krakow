import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { guidePhoto } from './photos';

/** The one city of this site. All pages are Kraków pages; URLs have no /krakow prefix. */
export const CITY = 'krakow';

/** Public URLs of the single-city IA (approved 2026-12-17). Old /krakow/... paths redirect here (public/_redirects). */
export const url = {
  home: '/',
  site: (slug: string) => `/${slug}`,
  sites: '/sites',
  explore: (variant?: string) => (variant ? `/explore/${variant}` : '/explore'),
  districts: '/districts',
  district: (slug: string) => `/districts/${slug}`,
  food: '/food-and-drink',
  dayTrips: '/day-trips',
  events: '/events',
  plan: '/plan',
  guides: '/guides',
  guide: (slug: string) => `/guides/${slug}`,
  inspirations: '/inspirations',
};

/** Handbook sections (districts, day trips, food, events, plan) for the city. */
export async function getHandbook(cityId = CITY) {
  const h = await getEntry('handbook', cityId);
  if (!h) throw new Error(`content/cities/${cityId}/handbook.yaml is missing`);
  return h.data;
}

export type Site = CollectionEntry<'sites'>;
export type City = CollectionEntry<'cities'>;

/** Cities in the user's order (rank). */
export async function getCities(): Promise<City[]> {
  const all = await getCollection('cities');
  return all.sort((a, b) => a.data.rank - b.data.rank);
}

/** Cities that have a City Guide file (built pages). */
export async function getCitiesWithGuide(): Promise<string[]> {
  const guides = await getCollection('cityGuides');
  return guides.map((g) => g.data.city.id);
}

export async function getSites(cityId: string): Promise<Site[]> {
  return (await getCollection('sites')).filter((s) => s.data.city.id === cityId);
}

export async function getSiteBySlug(cityId: string, slug: string): Promise<Site | undefined> {
  return (await getSites(cityId)).find((s) => s.data.slug === slug);
}

export async function getExploreVariants(cityId: string) {
  return (await getCollection('explore')).filter((e) => e.data.city.id === cityId);
}

export async function getCity(cityId: string) {
  return getEntry('cities', cityId);
}

/** "Oct 28, 2026" — the date format from the editorial standard. */
export function formatDate(d: Date): string {
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

/** Labels for practical fact keys. */
export const FACT_LABELS: Record<string, string> = {
  tickets: 'Tickets',
  hours: 'Hours',
  closed: 'Closed',
  timeToAllow: 'Time to allow',
  includes: 'Ticket includes',
  accessibility: 'Accessibility',
  rain: 'If it rains',
  address: 'Address',
  meetingPoint: 'Meeting point',
  freeEntry: 'Free entry',
  booking: 'Booking',
  safety: 'Safety',
  works: 'Works',
};

/** Label for a fact key: the known label, or the key in sentence case ("meetingPoint" → "Meeting point"). */
export function factLabel(key: string): string {
  if (FACT_LABELS[key]) return FACT_LABELS[key];
  const words = key.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** Kind labels for places (Along the Way overline). */
export const PLACE_KIND: Record<string, string> = {
  tapas: 'Tapas', restaurant: 'Lunch', cava: 'Cava', wine: 'Wine', cocktails: 'Cocktails', rooftop: 'Rooftop',
  cafe: 'Coffee', bakery: 'Bakery', market: 'Market', club: 'Club', shop: 'Shop', viewpoint: 'Viewpoint', park: 'Park',
};

/** Reviewed places near a Site (Along the Way). Draft and stub places are never shown. */
export async function getPlacesNear(cityId: string, siteSlug: string) {
  return (await getCollection('places')).filter((p) => p.data.city.id === cityId && p.data.near === siteSlug && p.data.status === 'reviewed');
}

/** Short label for how a Site is visited (Site `visit`). */
export const VISIT_LABEL: Record<'outside' | 'inside' | 'inside-optional', string> = {
  outside: 'Seen from outside',
  inside: 'Go inside',
  'inside-optional': 'Inside optional',
};

export type GuideType = 'decide' | 'plan-for' | 'eat-and-shop' | 'get-there' | 'story';
export const GUIDE_TYPES: GuideType[] = ['decide', 'plan-for', 'eat-and-shop', 'get-there', 'story'];

/** What a guide card needs, for the guides pages (/guides and /<city>/guides). */
export type GuideCard = {
  id: string; slug: string; type: GuideType; href: string;
  cityId: string; cityName: string; country: string;
  title: string; teaser?: string; lead: string; readMinutes?: number; area?: string;
  photo: { file: string; alt: string; credit: string; creditUrl?: string } | null;
};

/**
 * Reviewed/published guides as cards, in page order: cities in the user's order, then each City Guide's
 * featuredGuides order, then the rest. Pass a city id for one city.
 */
export async function getGuideCards(cityId?: string): Promise<GuideCard[]> {
  const cities = await getCities();
  const cityGuides = await getCollection('cityGuides');
  const guides = (await getCollection('guides')).filter((g) => (g.data.status === 'reviewed' || g.data.status === 'published') && (!cityId || g.data.city.id === cityId));
  const sites = await getCollection('sites');
  const out: GuideCard[] = [];
  for (const c of cities) {
    const mine = guides.filter((g) => g.data.city.id === c.id);
    if (!mine.length) continue;
    const order = cityGuides.find((x) => x.data.city.id === c.id)?.data.featuredGuides ?? [];
    const rank = (s: string) => (order.indexOf(s) < 0 ? 99 : order.indexOf(s));
    mine.sort((a, b) => rank(a.data.slug) - rank(b.data.slug));
    for (const g of mine) {
      const linked = g.data.sites.map((s) => sites.find((x) => x.data.city.id === c.id && x.data.slug === s)).filter((s): s is Site => !!s);
      out.push({
        id: g.id, slug: g.data.slug, type: g.data.type, href: url.guide(g.data.slug),
        cityId: c.id, cityName: c.data.name, country: c.data.country,
        title: g.data.title, teaser: g.data.teaser, lead: firstSentences(g.data.shortAnswer, 60),
        readMinutes: g.data.readMinutes, area: linked[0]?.data.area,
        photo: guidePhoto(g, sites.filter((s) => s.data.city.id === c.id), (await getEntry('handbook', c.id))?.data.dayTrips ?? []),
      });
    }
  }
  return out;
}

/** Published statuses; a local build with QG_DRAFTS=1 also shows drafts (for layout checks, never in CI or deploys). */
export const isLive = (status: string) => status === 'reviewed' || status === 'published' || (process.env.QG_DRAFTS === '1' && status === 'draft');

export type InspirationType = 'story' | 'list' | 'tip' | 'audio';
export const INSPIRATION_TYPES: InspirationType[] = ['story', 'list', 'tip', 'audio'];
export const INSPIRATION_LABEL: Record<InspirationType, string> = { story: 'Stories', list: 'Lists', tip: 'Tips', audio: 'Audio' };

/** What an Inspiration tile needs (Figma D7 / D8 / Home bento). */
export type InspirationCard = {
  id: string; slug: string; type: InspirationType; main: boolean;
  cityId: string; cityName: string;
  href?: string; // stories and lists have a page; tips and audio are tiles only
  title: string; body?: string; overline: string;
  photo: { file: string; alt: string; credit: string; creditUrl?: string } | null;
  tip?: { text: string; about: string };
  audio?: { file: string; seconds?: number; title: string; siteHref: string; siteName: string };
  updated: Date;
};

/** Reviewed/published Inspirations as tiles, newest first, cities in the user's order. */
export async function getInspirationCards(cityId?: string): Promise<InspirationCard[]> {
  const cities = await getCities();
  const items = (await getCollection('inspirations')).filter((i) => isLive(i.data.status) && (!cityId || i.data.city.id === cityId));
  const sites = await getCollection('sites');
  const out: InspirationCard[] = [];
  for (const i of items) {
    const d = i.data;
    const c = cities.find((x) => x.id === d.city.id);
    if (!c) throw new Error(`Inspiration ${i.id}: unknown city ${d.city.id}`);
    let audio: InspirationCard['audio'];
    if (d.audio) {
      const site = sites.find((s) => s.data.city.id === c.id && s.data.slug === d.audio!.site);
      const track = site?.data.audio.find((t) => t.track === d.audio!.track);
      if (!site || !track?.file) throw new Error(`Inspiration ${i.id}: audio ${d.audio.site}/${d.audio.track} has no published file`);
      audio = { file: track.file, seconds: track.seconds, title: d.type === 'audio' ? d.title : (track.title ?? site.data.name), siteHref: url.site(site.data.slug), siteName: site.data.name };
    }
    const audioSite = d.audio ? sites.find((s) => s.data.city.id === c.id && s.data.slug === d.audio!.site) : undefined;
    const mins = audio?.seconds ? Math.max(1, Math.round(audio.seconds / 60)) : undefined;
    const overline =
      d.type === 'story' ? `Story${d.readMinutes ? ` · ${d.readMinutes} min` : ''}`
      : d.type === 'list' ? `List · ${d.places.length} places`
      : d.type === 'tip' ? 'Quick tip'
      : `Audio${mins ? ` · ${mins} min` : ''}`;
    out.push({
      id: i.id, slug: d.slug, type: d.type, main: d.priority === 'main', cityId: c.id, cityName: c.data.name,
      href: d.type === 'story' || d.type === 'list' ? `/inspirations/${d.slug}` : undefined,
      title: d.title, body: d.body, overline,
      photo: d.photos[0] ?? (audioSite ? firstPhoto(audioSite) : null),
      tip: d.tip, audio, updated: d.updated,
    });
  }
  const rank = new Map(cities.map((c, n) => [c.id, n]));
  return out.sort((a, b) => b.updated.getTime() - a.updated.getTime() || (rank.get(a.cityId)! - rank.get(b.cityId)!));
}

/** Whole sentences from the start of a text until it is at least `min` characters long. */
export function firstSentences(text: string, min: number) {
  const parts = text.match(/[^.!?]+[.!?]+(\s|$)/g) ?? [text];
  let out = '';
  for (const p of parts) { out += p; if (out.trim().length >= min) break; }
  return out.trim();
}

/** First licensed photo of a Site or place, if any. */
export function firstPhoto(entry: { data: { photos?: { file: string; alt: string; credit: string; creditUrl?: string }[] } }) {
  return entry.data.photos?.[0] ?? null;
}


/** Licence names and deeds, for credits (photos skill: credit author, licence and link it). */
export const LICENSE_INFO: Record<string, { label: string; url?: string }> = {
  pexels: { label: 'Pexels License', url: 'https://www.pexels.com/license/' },
  cc0: { label: 'CC0 1.0', url: 'https://creativecommons.org/publicdomain/zero/1.0/' },
  'public-domain': { label: 'Public domain' },
  'cc-by-2.0': { label: 'CC BY 2.0', url: 'https://creativecommons.org/licenses/by/2.0/' },
  'cc-by-3.0': { label: 'CC BY 3.0', url: 'https://creativecommons.org/licenses/by/3.0/' },
  'cc-by-4.0': { label: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/' },
  'cc-by-sa-2.0': { label: 'CC BY-SA 2.0', url: 'https://creativecommons.org/licenses/by-sa/2.0/' },
  'cc-by-sa-3.0': { label: 'CC BY-SA 3.0', url: 'https://creativecommons.org/licenses/by-sa/3.0/' },
  'cc-by-sa-4.0': { label: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' },
  own: { label: 'Own photo, all rights reserved' },
  unsplash: { label: 'Unsplash License', url: 'https://unsplash.com/license' },
};

/** Every photo shown on the site, with where it is used: for /credits. */
export async function getPhotoCredits(): Promise<{ used: string; href: string; photo: { file: string; alt: string; credit: string; creditUrl?: string; license?: string; sourceUrl?: string } }[]> {
  const { PHOTOS } = await import('./photos');
  const out: { used: string; href: string; photo: { file: string; alt: string; credit: string; creditUrl?: string; license?: string; sourceUrl?: string } }[] = [];
  for (const g of await getCollection('cityGuides')) for (const p of g.data.photos) out.push({ used: 'Kraków handbook', href: '/', photo: p });
  for (const s of await getCollection('sites')) {
    if (s.data.status === 'stub') continue;
    for (const p of s.data.photos) out.push({ used: s.data.name, href: url.site(s.data.slug), photo: p });
  }
  for (const [, p] of Object.entries(PHOTOS)) out.push({ used: 'Section pages', href: '/', photo: { ...p, license: p.credit.endsWith('/ Unsplash') ? 'unsplash' : 'own', sourceUrl: p.creditUrl } });
  return out;
}

/** Guides of a city that may be shown (reviewed or published), by slug. */
export async function getCityGuides(cityId: string) {
  return (await getCollection('guides')).filter((g) => g.data.city.id === cityId && (g.data.status === 'reviewed' || g.data.status === 'published'));
}

/** One place of a city by slug (any status; callers decide what may show). */
export async function getPlace(cityId: string, slug: string) {
  return (await getCollection('places')).find((p) => p.data.city.id === cityId && p.data.slug === slug);
}

/** Guide type labels (the five filters). */
export const GUIDE_TYPE: Record<'decide' | 'plan-for' | 'eat-and-shop' | 'get-there' | 'story', string> = {
  decide: 'Decide',
  'plan-for': 'Plan for',
  'eat-and-shop': 'Eat & shop',
  'get-there': 'Get there',
  story: 'Story',
};

/** ASCII slug of a country name for URLs and filters: "Türkiye" → "turkiye", "United Kingdom" → "united-kingdom". */
export const countrySlug = (country: string) =>
  country
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
