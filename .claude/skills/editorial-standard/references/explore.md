# Explore variant

File: `content/cities/<city>/explore/<variant>.yaml`. URL `/<city>/explore/<variant>`.

- An Explore is an ordered list of existing Sites, grouped into parts of the day. Every `site:` must match a Site file's `slug`, or the build fails.
- `summary`: 1–2 sentences, 50–70 words max, with the key numbers.
- Part `intro`: ≤ 30 words.
- `priority`: `core` (never dropped without asking), `optional`, `bonus`.
- Legs (`next`): `text` is what the reader sees ("≈ 4 min walk", "Metro L4, 3 stops · ≈ 12 min"); `minutes` is a fact with `status: estimate` until walked. Directions use landmarks, 2–4 lines of ≤ 15 words.
- `alongTheWay`: where a coffee, lunch, rest or shopping pause fits. Picks are editorial, never paid; venue names need a current official listing.
- Totals must match the sum of the parts. Use "≈" for distance and duration until walked.
- A city can have several variants; the first one in `city.yaml` `exploreVariants` is the default.
