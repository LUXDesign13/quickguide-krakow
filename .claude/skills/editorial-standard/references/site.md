# Site page

File: `content/cities/<city>/sites/<slug>.md`. Front matter = data (schema in `src/content.config.ts`); body = the short story.

| Field | Rule |
| --- | --- |
| `hook` | ≤ 15 words. What makes the reader look up. |
| body (short story) | 60–90 words. What you see first, then one story. |
| `lookFor` | 2–3 items, each ≤ 15 words, starting with a verb ("Find the…"). |
| `skipIf` | One sentence, honest. |
| `practical` | Facts only (tickets, hours, closed). Each with source, checked date, status. |
| `faq` | 3–5 items. Answers 40–60 words; the first sentence answers the question. |
| `title` | ≤ 60 characters. |
| `description` | ≤ 155 characters. |
| `timeToAllow` | Human range, e.g. "45–60 min inside". |

Standard FAQ set (pick what fits): worth it (inside vs outside) · how long · free / free hours · best time · tickets this year · X or Y · at night · photo spot · dress code (churches).

`status` lifecycle: `stub` → `draft` (Writer) → `reviewed` (Reviewer passed) → `published` (user merged). Stub pages are `noindex`.

`visit`: `outside` (seen from the street), `inside` (the walk goes in), `inside-optional`.

Known traps (Barcelona): Sagrada Família is not finished (Tower of Jesus blessed Jun 10, 2026; Glory façade missing; completion projected in the 2030s). Façade sides are often swapped in guides. The Batlló dragon is an interpretation. La Pedrera's façade is not load-bearing; it has 29 chimneys. Gaudí only assisted on the Ciutadella Cascada. El Born CCM is now "El Born. Museu d'Història de Barcelona".
