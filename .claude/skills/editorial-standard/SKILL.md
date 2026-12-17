---
name: editorial-standard
description: QuickGuide voice, length limits and writing rules. Load before writing or reviewing any page text, audio script or guide. Then load only the reference file for the entity you are working on.
---

# QuickGuide editorial standard

The core rules below apply to every text. **Always load the `natural-writing` skill too**: its rules R1–R30 against the signs of AI writing are mandatory for every text. For entity details, read only the file you need:

| Writing… | Read |
| --- | --- |
| A Site page (`content/cities/<city>/sites/*.md`) | `references/site.md` |
| An audio script | `references/audio.md` |
| An Explore variant (`explore/*.yaml`) | `references/explore.md` |
| A Guide (`guides/*.md`) | `references/guide.md` |
| A City Guide (`city.yaml`) | `references/city.md` |

## Voice

- A friend who knows the city, walking beside the reader. Second person, present tense.
- What you see first, then one story. Numbers in human terms ("the height of a 15-floor building").
- Honest "Skip if" lines. Respect residents; no pressure, no affiliate language.
- Plain international English, level B1–B2. **American English** (color, center, favorite, meter).
- Sentences of 20 words or fewer, with a natural mix of lengths: some under 8 words (natural-writing R24).
- Banned words and phrases: see `natural-writing` (R1–R30) and `scripts/ai-tells.mjs`.

## Names and formats

- Searched English name first, official local name once in brackets: "La Pedrera (Casa Milà)". Keep diacritics.
- Slugs are ASCII: `/barcelona/sagrada-familia`.
- La Rambla, not Las Ramblas. Plaça de Catalunya, not Plaza de Cataluña.
- Metro: "Jaume I, L4 (yellow line)". Prices "€29". Times 24-hour "10:00–19:00". Dates "Oct 28, 2026".
- Product words: **City Guide, Site, Explore, Along the Way, Guides, Inspirations**. Never "Stop", "Article" or "Coming soon".

## Trust rules (decided by the user)

- **No claims about who wrote or checked the content.** No "our team", "our editors", "written by", "checked by". A neutral "Updated <date>" or "Last checked online <date>" is fine.
- **Never say measured, timed or checked on site** for anything nobody walked. Walking times are estimates: show them with "≈" and keep `status: estimate` in the data.
- Estimated routes use **landmark cues**, never "on your left/right" (nobody has stood there).
- Numbers come from the data files only. If a number is not in the data with a source, don't write it.

## Facts

Every price, hour, closed day or date lives in the data as a fact: `value`, `source` (URL), `checked` (date), `status`. Load the `fact-check` skill before adding or changing one. Legends are framed as "A legend says…" with the source of the legend in the data (never "locals say": that is a vague attribution, natural-writing R7). Reviews are signals, never quotes. Never rewrite competitor text. The user's own sites (krakowguide.info, .pro, .app, GuideXP texts) are not competitors: their text may be reworked, rules in `content-selection` §6.

## Depth (learned from the reference site, Dec 2026)

The user named krakowguide.info as the standard for topics and depth. Its lessons are in the `content-selection` skill (§4); load it before any new page. In short:

- Every paragraph names something real: a building, person, dish, event, street or date.
- A famous legend is told whole (60–120 words, "A legend says…"), then one sentence on what history confirms.
- The main artwork of a Site gets its own short plot: maker, year, one turn in its life.
- History ends on something the reader can see today.
- Practical facts stay out of the story; they live in data, their own section and the FAQ.
- One number, one value, everywhere.

## Search and AI readers

Load the `seo-geo` skill for titles, meta, FAQ and structured data. Core rule: the first paragraph answers the page's question, with the key number.
