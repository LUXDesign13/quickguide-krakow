// Search index for /search: every page of the handbook with a title, a section and a short text.
// Built at build time; the browser filters it (no server, no third-party search).
import type { APIRoute } from 'astro';
import { CITY, firstSentences, getCityGuides, getExploreVariants, getHandbook, getInspirationCards, getSites, url } from '../lib/data';

export const GET: APIRoute = async () => {
  const hb = await getHandbook();
  const items: { t: string; s: string; d: string; u: string; k?: string }[] = [];
  for (const s of await getSites(CITY)) {
    if (s.data.status !== 'reviewed' && s.data.status !== 'published') continue;
    items.push({ t: s.data.name, s: `Site · ${s.data.area}`, d: s.data.hook ?? '', u: url.site(s.data.slug), k: [s.data.officialName, s.data.area].filter(Boolean).join(' ') });
  }
  for (const d of hb.districts) if (d.status === 'live') items.push({ t: d.name, s: 'District', d: d.card, u: url.district(d.slug), k: d.localName });
  for (const v of await getExploreVariants(CITY)) items.push({ t: v.data.title, s: 'Explore', d: v.data.summary, u: url.explore(v.data.variant) });
  for (const g of await getCityGuides(CITY)) items.push({ t: g.data.title, s: 'Guide', d: firstSentences(g.data.shortAnswer, 60), u: url.guide(g.data.slug) });
  for (const i of await getInspirationCards(CITY)) if (i.href) items.push({ t: i.title, s: 'Inspiration', d: i.body ?? '', u: i.href });
  for (const t of hb.dayTrips) items.push({ t: t.name, s: 'Day trip', d: t.overline, u: t.guide ? url.guide(t.guide) : url.dayTrips });
  for (const d of hb.dishes) items.push({ t: d.name, s: 'Food & drink', d: d.body, u: url.food });
  for (const e of hb.events) items.push({ t: e.name, s: 'Event', d: `${e.when}. ${e.body}`, u: `${url.events}#${e.slug}` });
  return new Response(JSON.stringify(items), { headers: { 'Content-Type': 'application/json' } });
};
