// Data model for QuickGuide. Every page is built from these collections,
// so the same number shows the same everywhere (editorial rule).
// Schemas are the contract for agents: a file that breaks them fails the build.
import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

const CONTENT = './content';

// URL segments a Site slug may never use, because pages already live there.
// Single-city site: Sites live at /<slug>, next to the section pages, so their names are reserved.
export const RESERVED_SLUGS = ['explore', 'guides', 'sites', 'activities', 'shopping', 'inspirations', 'districts', 'food-and-drink', 'day-trips', 'events', 'plan', 'about', 'how-it-works', 'privacy', 'write', 'credits', 'search', 'krakow', 'cities', 'ask', 'maps', 'photos', 'audio'];

// A fact = one checkable value with where it came from and when it was checked.
// The Freshness Monitor re-checks facts; the Reviewer blocks facts without a source.
export const fact = z.object({
  value: z.string().min(1),
  source: z.string().url().nullable(),
  checked: z.coerce.date(),
  status: z.enum([
    'verified-online', // checked on an official page on `checked`
    'to-recheck', // known value, source page still to re-link or re-confirm
    'walked', // timed/seen on site by an author
    'estimate', // map-based estimate, shown with "≈"
  ]),
  note: z.string().optional(),
  // Shown instead of the key-based label when the key has a proper name in it ("Walk to Piazza di Pietra").
  label: z.string().optional(),
});

// A map point. `source` is where the coordinates come from (e.g. a Wikimedia Commons category, which carries the
// Wikidata coordinates); `status: estimate` when they are worked out from a map, not read from a source.
const geoPoint = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  source: z.string().url().optional(),
  status: z.enum(['verified-online', 'estimate']).optional(),
  note: z.string().optional(),
});

// A photo with its licence trail. Rules: the `photos` skill.
// Only stock or open-licence photos (Pexels, Wikimedia Commons) or our own. Never AI images of real places.
const LICENSES = ['pexels', 'unsplash', 'cc0', 'cc-by-2.0', 'cc-by-3.0', 'cc-by-4.0', 'cc-by-sa-2.0', 'cc-by-sa-3.0', 'cc-by-sa-4.0', 'public-domain', 'own'] as const;
export const photo = z
  .object({
    file: z.string().min(1), // path under public/ or an R2 URL
    alt: z.string().min(10).max(160), // what is in the picture, for screen readers
    credit: z.string().min(1), // shown under the photo: "Photographer / Pexels"
    creditUrl: z.string().url().optional(), // photographer profile
    source: z.enum(['pexels', 'wikimedia', 'unsplash', 'own']),
    sourceUrl: z.string().url().optional(), // the photo's own page (not a search page)
    license: z.enum(LICENSES),
    checked: z.coerce.date(), // the day the licence and the place were confirmed
    note: z.string().optional(), // internal: why this photo, what was checked
  })
  .refine((p) => (p.source === 'pexels') === (p.license === 'pexels'), { message: 'Pexels photos use license: pexels, and only they do' })
  .refine((p) => p.source === 'own' || !!p.sourceUrl, { message: 'Stock and Commons photos need sourceUrl (the photo page)' });

const faq = z.object({
  q: z.string().min(5),
  a: z.string().min(20),
});

const cities = defineCollection({
  loader: file(`${CONTENT}/cities.yaml`),
  schema: z.object({
    name: z.string(),
    country: z.string(),
    rank: z.number().int().positive(),
    status: z.enum(['live', 'in-progress', 'planned']),
    pitch: z.string().max(200).optional(),
    photos: z.array(photo).default([]), // city card photo (Home, Cities): a wide view of the city
  }),
});

const cityGuides = defineCollection({
  loader: glob({ pattern: '*/city.yaml', base: `${CONTENT}/cities`, generateId: ({ entry }) => entry.split('/')[0] }),
  schema: z.object({
    city: reference('cities'),
    title: z.string().max(60),
    description: z.string().max(155),
    shortAnswer: z.string().optional(),
    updated: z.coerce.date(),
    atAGlance: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
    exploreVariants: z.array(z.string()).default([]),
    topSites: z.array(z.string()).default([]), // Site slugs for the Top sites tiles: the first is the large tile
    photos: z.array(photo).default([]), // City Guide hero: a skyline or street view, not one of the top Sites
    // Every number in the blocks below comes from here (or from the linked Site/place). Shown in Sources.
    facts: z.record(z.string(), fact).default({}),
    // Activities (Card / Offer): things to do. Link to a Site page or a place; `url` = official site only.
    activities: z
      .array(
        z.object({
          site: z.string().optional(), // Site slug: card links to the Site page and uses its photo
          place: z.string().optional(), // place slug: uses its photo
          overline: z.string(), // "ART · EL BORN"
          title: z.string(),
          meta: z.string(), // "1–1.5 h · book a time slot online"
          price: z.string().optional(), // from a fact: "From €16", "Free"
          url: z.string().url().optional(), // official site
        }),
      )
      .default([]),
    // Food & drink: one feature tile + rows + an eating-times note.
    food: z
      .object({
        feature: z.object({ site: z.string().optional(), place: z.string().optional(), tag: z.string(), title: z.string(), body: z.string() }),
        rows: z.array(z.object({ site: z.string().optional(), place: z.string().optional(), overline: z.string(), title: z.string(), meta: z.string() })).default([]),
        note: z.string().optional(),
      })
      .optional(),
    // Overview: H2 + paragraphs (blank line between paragraphs), next to the At a glance stats.
    overview: z.object({ heading: z.string(), body: z.string() }).optional(),
    // Practical tips: icon (Icon.astro name), short text, optional link to a Guide of this city.
    tips: z
      .array(z.object({ icon: z.string(), title: z.string(), body: z.string(), guide: z.string().optional(), linkLabel: z.string().optional() }))
      .default([]),
    // Guides shown on the City Guide (slugs, in order). Only reviewed/published guides render.
    featuredGuides: z.array(z.string()).default([]),
    // Shopping: numbered areas + shop cards (each card is a place or a Site).
    shopping: z
      .object({
        areas: z.array(z.object({ title: z.string(), body: z.string() })).default([]),
        shops: z.array(z.object({ site: z.string().optional(), place: z.string().optional(), overline: z.string(), title: z.string(), meta: z.string() })).default([]),
      })
      .optional(),
    // Inspiration bento (City Guide): a wide decide tile, a tip, a list and a large plan tile. Each points to a guide.
    inspiration: z
      .object({
        // The label ("Decide · 4 min read") is built from the guide's type and readMinutes, so it can't go stale.
        decide: z.object({ guide: z.string(), title: z.string(), body: z.string() }).optional(),
        tip: z.object({ text: z.string(), about: z.string() }).optional(),
        list: z.object({ guide: z.string(), title: z.string(), body: z.string() }).optional(),
        plan: z.object({ guide: z.string(), title: z.string(), body: z.string() }).optional(),
      })
      .optional(),
  }),
});

// Ids are '<city>/<slug>' so the same slug can exist in two cities (Pantheon in Rome and Paris).
const sites = defineCollection({
  loader: glob({ pattern: '*/sites/*.md', base: `${CONTENT}/cities`, generateId: ({ entry }) => entry.replace(/\/(sites|guides|places)\//, '/').replace(/\.(md|yaml)$/, '') }),
  schema: z
    .object({
      city: reference('cities'),
      slug: z.string().regex(/^[a-z0-9-]+$/, 'ASCII slug: lowercase letters, digits and dashes'),
      name: z.string(),
      officialName: z.string().optional(),
      status: z.enum(['stub', 'draft', 'reviewed', 'published']),
      title: z.string().max(60).optional(),
      description: z.string().max(155).optional(),
      hook: z.string().optional(),
      visit: z.enum(['outside', 'inside', 'inside-optional']),
      area: z.string().optional(), // neighborhood shown as the overline on tiles, e.g. "Eixample"
      shortAnswer: z.string().optional(), // answer-first box on the Site page (Text / Short Answer)
      timeToAllow: z.string().optional(),
      lookFor: z.array(z.string()).default([]),
      skipIf: z.string().optional(),
      practical: z.record(z.string(), fact).default({}),
      // Facts used in the story, FAQ and audio (dates, numbers, names). Not shown in the visit card;
      // their sources are listed in the page's Sources block.
      facts: z.record(z.string(), fact).default({}),
      officialUrl: z.string().url().optional(),
      faq: z.array(faq).default([]),
      audio: z
        .object({
          track: z.string(), // track id, e.g. "14a"; the audio file is generated from `script`
          file: z.string().optional(), // published MP3 under public/, e.g. "/audio/barcelona/14a-la-pedrera.mp3"
          seconds: z.number().int().positive().optional(), // real length of `file` (ffprobe), shown as m:ss
          title: z.string().optional(), // shown above the transcript, e.g. "Next door: Massimo Dutti"
          minutes: z.number().positive(),
          voice: z.literal('ai'),
          script: z.string().optional(), // TTS script = the transcript on the page; paragraphs split by blank lines
        })
        .array()
        .default([]),
      geo: geoPoint.nullable().default(null),
      photos: z.array(photo).default([]),
      // TTS lexicon for local names in this Site's audio; never spoken as written here.
      pronunciation: z.array(z.object({ term: z.string(), say: z.string() })).default([]),
    })
    .refine((s) => !RESERVED_SLUGS.includes(s.slug), { message: 'Site slug clashes with a reserved page path' }),
});

const leg = z.object({
  mode: z.enum(['walk', 'metro', 'bus', 'tram', 'train', 'taxi']),
  text: z.string(),
  minutes: fact.optional(),
});

const explore = defineCollection({
  loader: glob({
    pattern: '*/explore/*.yaml',
    base: `${CONTENT}/cities`,
    generateId: ({ entry }) => entry.replace('/explore/', '/').replace(/\.yaml$/, ''),
  }),
  schema: z.object({
    city: reference('cities'),
    variant: z.string().regex(/^[a-z0-9-]+$/),
    title: z.string(),
    summary: z.string(),
    totals: z.object({
      duration: z.string(),
      sites: z.number().int().positive(),
      distance: z.string(),
      transit: z.string(),
      audio: z.string(),
      tickets: z.string(),
    }),
    parts: z.array(
      z.object({
        name: z.string(),
        window: z.string(),
        intro: z.string().optional(),
        stops: z.array(
          z.object({
            site: z.string(), // slug of a Site in the same city
            priority: z.enum(['core', 'optional', 'bonus']),
            note: z.string().optional(),
            // Position on the schematic map preview, in % of the map box (Figma layout, not coordinates).
            pin: z.object({ x: z.number(), y: z.number() }).optional(),
            next: leg.optional(),
          }),
        ),
      }),
    ),
    // Schematic map preview (until the real map): district labels and unnumbered dots, in % of the map box.
    schematic: z
      .object({
        labels: z.array(z.object({ text: z.string(), x: z.number(), y: z.number() })).default([]),
        extras: z.array(z.object({ x: z.number(), y: z.number() })).default([]),
      })
      .optional(),
    alongTheWay: z
      .array(z.object({ kind: z.string(), time: z.string(), near: z.string() }))
      .default([]),
    // Day switch on the same Explore page (user decision 2026-10-30, Rome): e.g. Sunday, when a Site is closed.
    // `skip` = slugs of numbered stops that the day leaves out; `note` explains what to do instead.
    dayVariants: z
      .array(z.object({ id: z.string().regex(/^[a-z0-9-]+$/), label: z.string(), note: z.string(), skip: z.array(z.string()).default([]) }))
      .default([]),
    // "More places nearby": no number, no order, any count. Next/Previous and "Site N of M" ignore them.
    nearby: z
      .array(
        z.object({
          name: z.string(),
          site: z.string().optional(), // slug, only if the place has its own Site page
          nearestStop: z.string(), // slug of a numbered stop in this variant; the number is computed at build
          distanceLabel: z.string().optional(), // e.g. "≈ 5 min walk"; omit until estimated
          geo: geoPoint.optional(), // shown as an unnumbered ring on the Explore map
        }),
      )
      .default([]),
  }),
});

const guides = defineCollection({
  loader: glob({ pattern: '*/guides/*.md', base: `${CONTENT}/cities`, generateId: ({ entry }) => entry.replace(/\/(sites|guides|places)\//, '/').replace(/\.(md|yaml)$/, '') }),
  schema: z.object({
    city: reference('cities'),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    type: z.enum(['decide', 'plan-for', 'eat-and-shop', 'get-there', 'story']),
    status: z.enum(['stub', 'draft', 'reviewed', 'published']),
    title: z.string().max(60),
    description: z.string().max(155),
    question: z.string(),
    shortAnswer: z.string(),
    updated: z.coerce.date(),
    sites: z.array(z.string()).default([]),
    readMinutes: z.number().int().positive().optional(), // "DECIDE · 6 MIN" on guide rows; words / 200
    teaser: z.string().optional(), // one line under the title on guide rows, e.g. "Our answer and how to fit both"
    photos: z.array(photo).default([]),
    facts: z.record(z.string(), fact).default({}), // numbers used in the body that aren't in a Site file
    // "Side by side" table for decide guides (Figma D6): two columns, 3–5 rows. Values from facts.
    comparison: z
      .object({
        columns: z.tuple([z.string(), z.string()]),
        rows: z.array(z.object({ label: z.string(), values: z.tuple([z.string(), z.string()]) })).min(2).max(6),
      })
      .optional(),
    tip: z.object({ text: z.string().max(160), about: z.string() }).optional(), // Tile / Tip in the sidebar
    faq: z.array(faq).default([]),
    sources: z.array(z.object({ title: z.string(), url: z.string().url() })).default([]),
  }),
});

// Places for Along the Way: bars, cafes, food, rooftops, shops near the Explore walks.
// One file per place: content/cities/<city>/places/<slug>.yaml. Found by the scout agent or given by the user.
// No page of their own yet; Explore and City Guide pages will pick them by `near` and `kind`.
const places = defineCollection({
  loader: glob({ pattern: '*/places/*.yaml', base: `${CONTENT}/cities`, generateId: ({ entry }) => entry.replace(/\/(sites|guides|places)\//, '/').replace(/\.(md|yaml)$/, '') }),
  schema: z.object({
    city: reference('cities'),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    name: z.string(),
    kind: z.enum(['tapas', 'restaurant', 'cava', 'wine', 'cocktails', 'rooftop', 'cafe', 'bakery', 'market', 'club', 'shop', 'viewpoint', 'park', 'sight']),
    tier: z.enum(['popular', 'niche']), // popular = most visitors know it; niche = a local or specialist pick
    price: z.enum(['€', '€€', '€€€']).optional(), // only from a menu or price list on the official site
    area: z.string(), // neighborhood, e.g. "Gothic Quarter"
    near: z.string().optional(), // slug of the closest Site on an Explore walk
    status: z.enum(['stub', 'draft', 'reviewed']),
    origin: z.enum(['user-list', 'scout']), // internal only, never rendered
    why: z.string().max(140).optional(), // one line: what to order or see, from a source
    officialUrl: z.string().url().optional(),
    practical: z.record(z.string(), fact).default({}), // address, hours, booking, closed days
    facts: z.record(z.string(), fact).default({}), // anything else used in `why`
    photos: z.array(photo).default([]),
  }),
});

// Inspirations: stories, lists, tips and audio (Figma V2 · D7 /inspirations, D8 /inspirations/<slug>, D23 ?city=).
// One file per item: content/cities/<city>/inspirations/<slug>.md. Stories and lists get a page at
// /inspirations/<slug> (front matter = data, Markdown body = the text); tips and audio show only as tiles.
// Content types and slots: project doc claude/quickguide-content-model.md.
const inspirations = defineCollection({
  loader: glob({ pattern: '*/inspirations/*.md', base: `${CONTENT}/cities`, generateId: ({ entry }) => entry.replace(/\/inspirations\//, '/').replace(/\.md$/, '') }),
  schema: z
    .object({
      city: reference('cities'),
      slug: z.string().regex(/^[a-z0-9-]+$/),
      type: z.enum(['story', 'list', 'tip', 'audio']),
      status: z.enum(['stub', 'draft', 'reviewed', 'published']),
      priority: z.enum(['main', 'normal']).default('normal'), // main = the biggest slot of a collage (one per page)
      title: z.string().max(60), // story/list/audio: tile and page title; tip: not shown (internal name)
      description: z.string().max(155).optional(), // meta description (stories and lists)
      body: z.string().max(140).optional(), // 1–2 sentences under the title on tiles and the page hero
      updated: z.coerce.date(),
      readMinutes: z.number().int().positive().optional(), // stories and lists; words / 200
      photos: z.array(photo).default([]),
      // List items and "the N places" of a story: a Site or a place of the same city, with one line.
      places: z
        .array(z.object({ site: z.string().optional(), place: z.string().optional(), name: z.string().optional(), area: z.string().optional(), line: z.string().max(90) }))
        .default([]),
      // Tip: the quoted line and what it is about (a Site or place name). Its numbers come from `facts`.
      tip: z.object({ text: z.string().max(110), about: z.string() }).optional(),
      // Audio: an existing Site track, e.g. { site: santa-maria-del-mar, track: "8" }.
      audio: z.object({ site: z.string(), track: z.string() }).optional(),
      quickTip: z.object({ text: z.string().max(160), about: z.string() }).optional(), // sidebar Tile / Tip on the page
      explore: z.string().optional(), // Explore variant slug for the "See them on the map" band
      facts: z.record(z.string(), fact).default({}),
      sources: z.array(z.object({ title: z.string(), url: z.string().url() })).default([]),
    })
    .refine((d) => d.type !== 'tip' || d.tip, { message: 'a tip needs `tip`' })
    .refine((d) => d.type !== 'audio' || d.audio, { message: 'an audio item needs `audio` (site + track)' })
    .refine((d) => !['story', 'list'].includes(d.type) || (d.description && d.body), { message: 'stories and lists need `description` and `body`' }),
});

const row = z.object({ icon: z.string(), label: z.string(), value: z.string() });

// Kraków handbook sections (districts, day trips, food, events, plan): one file per city.
const handbook = defineCollection({
  loader: glob({ pattern: '*/handbook.yaml', base: `${CONTENT}/cities`, generateId: ({ entry }) => entry.split('/')[0] }),
  schema: z.object({
    city: reference('cities'),
    updated: z.coerce.date(),
    districts: z.array(
      z.object({
        slug: z.string().regex(/^[a-z0-9-]+$/),
        name: z.string(),
        localName: z.string(),
        status: z.enum(['live', 'in-progress']),
        card: z.string(),
        lead: z.string().optional(),
        areas: z.array(z.string()).default([]),
        sites: z.array(z.string()).default([]),
        facts: z.record(z.string(), fact).default({}),
      }),
    ),
    dayTrips: z.array(
      z.object({ slug: z.string(), name: z.string(), overline: z.string(), guide: z.string().optional(), photo: z.string(), rows: z.array(row).default([]) }),
    ),
    dishes: z.array(z.object({ name: z.string(), overline: z.string(), body: z.string(), where: z.string(), photo: z.string() })),
    events: z.array(
      z.object({
        slug: z.string(),
        name: z.string(),
        area: z.string(),
        season: z.enum(['december', 'every-year']),
        when: z.string(),
        body: z.string(),
        photo: z.string(),
        fact: fact.optional(),
      }),
    ),
    plan: z.object({
      days: z.array(z.object({ overline: z.string(), title: z.string(), link: z.object({ label: z.string(), href: z.string() }), photo: z.string(), rows: z.array(row) })),
      around: z.array(z.object({ icon: z.string(), overline: z.string(), title: z.string(), body: z.string() })),
      when: z.array(z.object({ icon: z.string(), overline: z.string(), title: z.string(), body: z.string() })),
    }),
  }),
});

export const collections = { cities, cityGuides, sites, explore, guides, places, inspirations, handbook };
