---
name: seo-geo
description: Search (SEO) and AI-answer (GEO) rules for QuickGuide pages — titles, meta, answer-first text, FAQ, structured data, internal links, indexing. Load before writing titles/meta/FAQ or auditing pages.
---

# SEO and GEO

## Page rules

- One URL per city, Explore variant, Site and Guide. All text in the HTML (also collapsed FAQ and audio transcripts).
- The first paragraph answers the page's question, with the key number. AI answers quote this.
- `title` ≤ 60 characters, `description` ≤ 155. No keyword stuffing; human words.
- Same numbers everywhere: they come from data files, never typed twice.
- Own information wins: estimated/walked times, honest "Skip if", photo spots, last-checked dates.
- No thin pages and no near-duplicates across cities. A stub page stays `noindex` until it has real content.
- Don't fake freshness: change `updated` only when the content changed.

## Structured data (JSON-LD, built by the page templates)

- City Guide: BreadcrumbList.
- Explore: TouristTrip with an ItemList of TouristAttraction.
- Site: TouristAttraction (`alternateName` = official name, `sameAs` = official site, `geo`) + FAQPage when it has FAQ.
- Guide: Article fields via the template + FAQPage.
- Audio: AudioObject with `transcript` (when audio ships).

## Internal links

City Guide ↔ Sites ↔ Explore ↔ Guides. Every Guide links to the Explore variant and the Sites it mentions; Site pages show "Related reading".

## Indexing and AI crawlers

- Sitemap at `/sitemap-index.xml`; robots allows all.
- Don't block OAI-SearchBot (ChatGPT search). Use IndexNow and Bing Webmaster Tools (its AI Performance report shows Copilot citations).
- No special markup for Google AI Overviews / AI Mode; `llms.txt` is not used.
- Scaled AI content without added value is treated as spam — every page needs its own facts.

## Automatic audit (`npm run audit:seo`)

Runs on the built site after `npm run build`, and in CI on every PR. ERROR blocks the merge.

- Indexing: noindex pages are not in the sitemap; every indexable page is. Stub Site pages stay noindex.
- Head: one `<title>` (≤ 70 with the " | QuickGuide" suffix), meta description ≤ 155, canonical = the page's own clean URL (no `.html`), `<html lang>`.
- Structure: exactly one H1, heading levels never skip (H2 → H4), images have `alt`.
- Structured data: JSON-LD parses; required types per page (Home WebSite, City Guide BreadcrumbList, Explore TouristTrip, Site TouristAttraction); every FAQPage answer is visible on the page.
- Links: no broken internal links.
- Crawlers: robots.txt doesn't block GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, PerplexityBot, Google-Extended, Googlebot, Bingbot, Applebot or CCBot, and has a Sitemap line.
- WARN only: thin pages (< 150 words of visible text) and a very short first paragraph after the H1 (answer first).
- After launch: `npm run audit:seo -- --live https://quickguide.app` also requests the home page as AI crawlers. A 403 means the host blocks them (Cloudflare has a one-click "Block AI bots" setting; keep it off).

Not used on purpose: "citability" scores that reward fixed sentence lengths, "X refers to…" definitions or "research shows…" claims. They conflict with the natural-writing rules. Brand-mention tracking comes after launch.

## Query families (from research; volumes not measured yet)

"things to do in X", "top sights / what to see in X", "where to eat in X", "X self-guided walking tour", "one day in X", "X audio guide", "free", "map". Check real queries in Search Console after launch.
