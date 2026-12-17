---
name: photos
description: Where QuickGuide photos come from, which licences we use, what a photo must not show, and how credits are stored and shown. Load before adding, choosing or reviewing any photo.
---

# Photos

## Sources, in order

1. **Wikimedia Commons** for landmarks and buildings: photos are usually labeled with the exact place, and the licence is on the file page. Use CC0, public domain, CC BY or CC BY-SA. Never NC (non-commercial), ND (no derivatives) or "fair use" files.
2. **Pexels** for atmosphere, food, streets and generic scenes. Pexels licence (pexels.com/license, terms checked 2026-10-29): free for commercial use, edits allowed, credit not required but we always give it.
3. **Own photos** (`source: own`), when an author takes them.

Never: AI-generated images of real places (CLAUDE.md rule), photos from Google Maps, Instagram, venue websites or other guides, or anything without a clear licence.

## Pexels: what the licence forbids (and what it means for us)

- Selling a photo unaltered or putting it on another stock or wallpaper site. We don't.
- Implying that people or brands in the photo endorse us. **No identifiable faces** as the subject; crowds in the distance are fine.
- Using visible **trademarks or logos** in connection with goods or services. No shop signs, branded cups or logos as the subject.
- Using a photo as part of a trademark, logo or business name.
- Offensive, misleading or political use.
- Pexels gives no warranty for the rights of depicted people, brands or buildings. For a landmark, prefer Commons.
- Pexels bans AI uploads, but doesn't guarantee there are none. The picture must match the real place: check it against a Commons photo or the official site.
- API rules (pexels.com/api/documentation): credit the photographer, show a link to Pexels, stay under 200 requests per hour and 20,000 per month, and never copy Pexels in bulk. Scraping the website is forbidden; use `npm run find:photos`.

## Commons: what the licence needs

- **CC BY / CC BY-SA:** credit the author and the licence, link the licence, say if we changed the photo (crop is fine). Store it in `credit`, e.g. `"Jane Doe / Wikimedia Commons, CC BY-SA 4.0"`.
- **CC BY-SA:** the edited image (not our page) must stay CC BY-SA.
- Read the file page, not the search result: author, licence and "Depicted place" come from there.

## Checklist for every photo

1. It shows the right place. Compare with the official site or a second photo. A wrong building is a blocker.
2. Licence is one of the allowed ones; `sourceUrl` is the photo's own page.
3. No identifiable faces as the subject, no logos or shop signs as the subject, nothing political.
4. Not AI-generated: no AI tags or categories, no impossible details (warped text, extra spires, melted railings).
5. Landscape, at least 1600 px wide; no watermark, no heavy filter.
6. `alt` says what is in the picture in plain words (≤ 160 characters). No "image of", no hype.

## How it is stored

`photos` on a Site or place (schema in `src/content.config.ts`):

```yaml
photos:
  - file: https://images.pexels.com/photos/123/pexels-photo-123.jpeg
    alt: "Casa Batlló façade on Passeig de Gràcia, with its bone-shaped balconies"
    credit: "Jane Doe / Pexels"
    creditUrl: https://www.pexels.com/@jane-doe
    source: pexels
    sourceUrl: https://www.pexels.com/photo/123/
    license: pexels
    checked: 2026-10-29
    note: "Matched against the official site photo. No faces, no logos."
```

On the page every photo shows its credit, linked to `creditUrl`. Pexels photos also link "Pexels". Later the files move to R2 (resized WebP); `file` then becomes the R2 URL and the rest stays.
