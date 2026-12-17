---
name: fact-check
description: How QuickGuide checks and stores facts (prices, hours, closed days, dates, history). Load before adding, changing or reviewing any fact or any number in page text.
---

# Fact-check

## Where facts live

A fact is a data object, never a number typed into prose:

```yaml
tickets:
  value: "From €29"
  source: "https://www.lapedrera.com/en/tickets"   # the exact page you opened
  checked: 2026-10-29                               # the day you opened it
  status: verified-online                           # see below
  note: "optional context"
```

Statuses:
- `verified-online` — you opened the official page today and it says this.
- `to-recheck` — known value, but the source page is not re-confirmed or sources conflict. Not publishable.
- `walked` — an author saw or timed it on site. Only a person sets this.
- `estimate` — map-based (walking times); shown with "≈". `source` may be null.

## Source order

- Prices, hours, closed days: the official site → the city council → (walked) on site. Re-check quarterly.
- History: official / museum → academic or encyclopedia → major media. Blogs only as leads, never as the source.
- Leads only, never sources (ruled 2026-10-29): private city-history sites (oldbcn.com), hotel or tour-company guides (barcelo.com), guide blogs (barcelonalowdown.com), ticket resellers (sagradafamiliatickets.org). barcelo.com's Plaça de Catalunya page is wrong on the walls and the Cerdà plan. For Barcelona public art use the city council's public-art catalog.
- Legends: framed as "A legend says…", with the legend's source in `facts`. Never "locals say" (vague attribution, natural-writing R7).
- Reviews: signals only, never quoted, never scraped (Google review scraping is against its terms).

## Rules

1. Open the page; a search snippet is not a source.
2. When sources conflict, keep `to-recheck`, write both values in `note`, and don't publish the number — link to the official page instead.
3. Unverified = not published. AI drafts are allowed; every fact is checked.
4. Any fact change updates `checked`, and if the fact is spoken in audio, flags the track for regeneration.
5. Never write "measured", "timed" or "checked on site" unless the fact has `status: walked`.
6. Run `npm run lint:content` — it flags facts without a source.

## Open Barcelona facts (as of Oct 29, 2026)

Still open: Cathedral free entry and what the ticket includes · Moco hours (official pages say daily 10:00–20:00 with longer weekend hours, not confirmed) · La Pedrera hours (two values on the official site) · Sagrada Família hours and an undated "temporarily closed" notice on its tickets page · Casa Batlló ticket price (official site not reachable from sessions) · Plaça Gaudí pond and Sagrada photo spots · Massimo Dutti hours and courtyard access.

Closed on Oct 29, 2026: Cathedral price €16 / €14 reduced (catedralbcn.org) · White Rabbit from €14.50, daily 10:00–20:00, last entry 19:00, about 60 min (whiterabbit-theoffmuseum.com) · Temple of Augustus hours (MUHBA).

Source access from Claude sessions: `curl` gets a 403 from the proxy; use WebFetch. Some official sites are not on the allowlist (e.g. casabatllo.es home); a URL the user gives in chat can be opened. tmb.cat station pages opened via WebFetch on 2026-10-29 (they confirm lines, not stop counts). Moco's exhibition pages return client_error; its tickets page opens.
