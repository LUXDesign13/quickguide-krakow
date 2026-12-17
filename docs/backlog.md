# QuickGuide — feature backlog

Planned features that are not built yet. Each one goes through the design-first axiom in CLAUDE.md: Figma design → the user approves → design system update → code.

## Site search (postponed by the user on 2026-10-31: "Пока не надо")

Full-text search (Pagefind, /search, Figma D13/D14) is not built yet; today only the city search exists (a live city opens its City Guide, anything else goes to /cities?q=).

### Destinations we don't cover yet (the user's spec, 2026-10-31)

If a visitor searches for a destination that is not yet covered by our guide, we display one of these messages, chosen by how many times that destination was searched before:

| Earlier searches for this destination | Message |
| --- | --- |
| 0–5 | "Unfortunately, we do not have a city guide for [Destination], but we have added your request to our content production plan." |
| 6–30 | "Unfortunately, we do not have a city guide for [Destination], but it is already in our content production plan. Please leave your email address to be notified when it will become available." |
| 31+ | "Unfortunately, we do not have a city guide for [Destination], but it is already in our content production plan and will be added soon. Please leave your email address to be notified when it becomes available. Consider making a small donation to our project to speed up the process" |

The copy above is the user's text as given. It gets an editorial pass (house style, natural-writing rules) when the feature is designed.

Notes for the build (to settle in design):
- Needs a server-side search counter per destination (Cloudflare Worker + KV or D1); the site is static today. Count normalized names (case, accents, spelling variants such as Krakow / Kraków).
- Tiers 2 and 3 collect an email: depends on the forms work and the privacy/legal review (planned before launch; forms come before legal review).
- Tier 3 asks for a donation: needs a donation provider and a page; decide before design.
- Live cities and cities on the list that have no guide yet ("Guide in progress" on /cities) need their own wording, not these messages.
- Search requests feed the city plan (which city to make next).

## Country pages

Decided with the user on 2026-10-31.

- **Now:** breadcrumbs read "Cities / <Country> / <City>". A country with two or more cities in `content/cities.yaml` links to `/cities?country=<slug>`, which pre-selects that country on the Cities page. A country with one city is plain text (`src/components/CountryCrumb.astro`).
- **Later:** a country page at `/<country>` (for example `/spain`, `/italy`, `/united-kingdom`) once the country has **3 or more live City Guides**. The breadcrumb then links there.
- **Exception:** a country with fewer guides can get a page earlier if it has country-level content of its own, such as day trips from the city (Kutná Hora or Český Krumlov from Prague).
- **Rules:** design first, as for every feature. Country slugs must not clash with city slugs or the reserved Site slugs. No thin pages: a country page needs its own text, not only a list of cities.

## Feedback at the end of a walk

Asked by the user on 2026-10-31.

- When a visitor reaches the end of an Explore walk (the "You made it" block, or Next on the last Site), ask for feedback without getting in the way: one optional question in the end block, for example "Was this walk worth it?" with two or three taps, and an optional short text field after a tap.
- Never a pop-up, never before the end, never more than once per walk in the same browser. No account, no email, no tracking IDs.
- Answers feed the content plan: which Sites to cut, which walks to fix first.
- Depends on the forms work (a Worker endpoint) and the legal review (what is stored and for how long).
- Design first, as for every feature. The earlier v1 "Worth it?" and end-of-day screens (Figma Archive) can serve as a starting point.

## Deeper content from the krakowguide.info study (proposed 2026-12-17)

The user named krakowguide.info as the standard for topics and depth. Rules are in the `content-selection` skill; these three need design first (axiom) before any code:

- **District pages** (`/<city>/districts/<slug>` or similar): 100–140-word overview, named things to see, Sites in the district, story line. Kraków: Old Town, Kazimierz, Podgórze, Wawel Hill, Nowa Huta.
- **Site in depth**: an optional longer section under the short story (history, the legend told whole, the main artwork's plot, today), 250–500 words, plus "Visitor tips". The 60–90-word story stays for the walk and audio.
- **Events calendar** for a city: month by month, each event with this year's dates from the organizer; big events link to their own `plan-for` guide.
