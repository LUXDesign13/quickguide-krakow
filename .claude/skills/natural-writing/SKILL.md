---
name: natural-writing
description: Strict rules that keep QuickGuide text free of the signs of AI writing (based on Wikipedia "Signs of AI writing"). Load together with editorial-standard before writing or reviewing ANY text: Site pages, City Guides, Explore, Guides, audio scripts, social posts and replies.
---

# Natural writing: rules against the signs of AI writing

Source: Wikipedia, [Signs of AI writing](https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing) (WP:AISIGNS), read 2026-10-29. The full catalog of signs, section by section, with what each one means for us: `references/wikipedia-signs-catalog.md`.

**Why these rules exist.** The signs are symptoms of one problem: the text drifts to the most generic, most positive version of itself. A specific fact ("the first train-coupling device") becomes a vague boast ("a revolutionary titan of industry"). Search engines and readers reject that kind of page, and so do we.

**How the rules are meant to be used.** Fix the substance, not the symptom. Swapping a banned word for a synonym with the same empty meaning is still a violation (rule R30).

**Status of the rules.** Every rule below is mandatory. A broken rule is a **BLOCKER** in review. The exact word lists and patterns live in `scripts/ai-tells.mjs`, and `npm run lint:content` checks everything a script can check.

## Workflow

1. **Writer:**
   - Load `editorial-standard`, then this skill. Write.
   - Before finishing, read the draft against R1–R30, then run `npm run lint:content -- <files>`.
   - **ERROR** must be 0.
   - Each **WARN** is either fixed or explained in one line of the run note.
2. **Reviewer:**
   - Lint must show 0 errors.
   - Then read for the rules a script can't judge: R11, R12, R24 (punctuation), R25–R30.
   - Any violation is a BLOCKER, written with the exact fix.

## The rules

### Words

- **R1. AI vocabulary: never.** All words in `AI_VOCABULARY` (`scripts/ai-tells.mjs`) are banned in any form and any meaning. The list has three parts:
  - the Wikipedia lists by model era: *additionally, boast, crucial, delve, emphasize, enduring, garner, intricate, interplay, key, landscape, meticulous, pivotal, underscore, tapestry, testament, valuable, vibrant, align with, enhance, foster, highlight, showcase, challenge, clearer, dependable, echo, leverage, matters, multifaceted, practical, prioritize, quietly, steady, universally, causal, empirical, correlate*;
  - our hype list: *stunning, breathtaking, must-see, hidden gem, iconic, nestled, bustling, world-class, unforgettable, seamless, robust, delightful, charming, picturesque*.
  - The only exceptions are the fixed labels in `ALLOWED_PHRASES` (e.g. the section name "Practical tips").
- **R26. Plain words, as people write them.**
  - Use the plain verb: wrote, used, moved, tried, died, built, opened, closed. Not authored, utilized, relocated, attempted, passed away, constructed, inaugurated.
  - Plain superlatives are welcome when the data has a source: "the oldest", "the only", "the first". Honest qualifiers are welcome: "usually", "about", "most days".

### Content

- **R2. No puffed-up significance.**
  - Banned: "a testament to", "legacy", "plays a vital/key role", "marks a pivotal moment", "part of a broader movement", "rich history/heritage/culture", "cultural heritage", "lasting influence", "transformative".
  - Instead, state the fact that would make a reader care.
  - ✗ "The market stands as a testament to the city's rich culinary heritage."
  - ✓ "The market has sold fish on this spot since 1840."
- **R3. No notability or media claims.**
  - Banned: "famous", "world-famous", "renowned", "acclaimed", "widely recognized", "featured in", "media coverage", "social media presence".
  - Show it with a fact: a number, a date, a name.
- **R4. No "-ing" commentary tails.**
  - A sentence must not end with a participle that comments on meaning: ", highlighting…", ", reflecting…", ", showcasing…", ", contributing to…", ", making it…", ", creating a…", ", symbolizing…", ", ensuring…".
  - Cut the tail, or turn it into its own sentence that states a fact.
- **R5. No brochure tone.** This is the highest risk for a travel site, because Wikipedia names "the prose of a travel guide" as a typical AI register.
  - Banned: "in the heart of", "a glimpse into", "gateway to", "a blend of", "worth visiting", "offers visitors", "step back in time", "something for everyone", "feast for the eyes", "from its X to its Y".
  - Write what the reader sees, does, pays and skips.
- **R6. State relations directly.**
  - No "associated with", "connected to/with", "linked to", "in connection with".
  - ✗ "Gaudí is associated with the Cascada fountain."
  - ✓ "Gaudí, then a student, worked on the Cascada as an assistant."
- **R7. No vague attribution.**
  - Banned: "experts say", "historians note", "locals say", "visitors love", "it is said", "is widely considered", "is often described as", "according to some sources".
  - Name the source in the data, or drop the claim.
  - For legends, write "A legend says…" and keep the source of the legend in the data.
- **R8. No "challenges and future" formula.** No "Despite its…, X faces challenges", "future prospects", "continues to thrive".
- **R25. Specific beats generic.**
  - Every paragraph carries at least one concrete, checkable detail: a number, a date, a name, or a thing you can see from where you stand.
  - A sentence that could be pasted unchanged into another city's page is a violation.
- **R13. No hedging disclaimers.**
  - Banned: "it's important to note", "worth noting", "keep in mind that", "may vary", "should not be confused with", "does not establish", "should be treated as…", "not widely documented", "based on available information", "limited information".
  - If a fact is unknown, it doesn't appear in prose. The practical card shows the fixed line "Not confirmed. Check the official site." from the data.
- **R28. Sources are real and do their job.**
  - Never invent a source. Every source URL is opened, and it supports the exact claim. (See `fact-check`.)
  - Not allowed as sources:
    - search-result pages;
    - links with chatbot parameters;
    - book citations without a page number.
- **R29. No meta-talk about the text itself.**
  - Pages: no "based on reliable sources", "well-documented", "independent coverage".
  - PR descriptions and run notes: no "preserved", "retained", "ensured neutrality", "avoided". Say what changed: "Added La Pedrera hours (official site, Oct 29)".

### Sentences

- **R9. Use is, are, has.**
  - No "serves as", "stands as", "acts as", "functions as", "refers to".
  - No "features a", "offers a", "boasts a" where "has" works.
  - ✗ "The square serves as a meeting point."
  - ✓ "The square is where people meet."
- **R10. No negative parallelisms.**
  - Banned: "not just X but Y", "not only… but also…", "it's not X, it's Y", "no X, no Y, just Z", "Y rather than X".
  - Say the positive statement once.
- **R11. No decorative triplets.**
  - Never three adjectives in a row. Never a closing three-part phrase that sums things up ("bold, playful and surprising").
  - A list of three is allowed only when it lists real items the reader needs (three metro lines, three opening days).
  - Lint warns; the Reviewer decides.
- **R12. No elegant variation.**
  - Repeat the name. Don't rotate synonyms ("the building… the structure… the masterpiece… Gaudí's creation").
  - A pronoun is fine.
- **R15. No summaries.** No "In summary", "In conclusion", "Overall,", "Ultimately,", "All in all", and no closing sentence that restates the paragraph.
- **R16. No formulaic openers.** No sentence starts with "Moreover,", "Furthermore,", "Notably,", "Additionally,", "Consequently,", "Importantly,", "Interestingly," or "Indeed,".
- **R24. Natural rhythm.**
  - Sentences stay at 20 words or fewer (15 in audio).
  - A uniform band of 8–20 words is itself a sign of current AI writing. So:
    - any block of five or more sentences has at least one sentence under 8 words;
    - no four sentences in a row have nearly the same length (within 3 words);
    - a short block of three or four sentences (a short answer, an FAQ answer) is not all 8+ words within 3 words of each other.
  - Mix punctuation: a colon, a semicolon or parentheses where they fit. Don't build a whole page from commas and periods.

### Punctuation and formatting

- **R20. No em dashes.**
  - No "—". No spaced hyphen or spaced en dash used as a dash.
  - Use a period, comma, colon or parentheses.
  - The en dash appears only inside ranges: 9:00–19:00, €0–60.
- **R21. Straight quotes and apostrophes only** (" and '). No curly quotes in content files.
- **R23. Sentence case.**
  - Headings, page titles and FAQ questions use sentence case: "What to see in one day", not "What To See In One Day".
  - Exceptions: proper names and the product words City Guide, Explore, Along the Way, Site, Guides, Inspirations.
- **R27. No chatbot formatting.**
  - No bold for emphasis in prose.
  - No lists with inline bold headers ("- **Tickets:** …").
  - No headings that only hold other headings.
  - No "X and Y" headings ("History and legacy", "Awards and recognition").
  - No tables unless they compare two or more things on three or more attributes. Templates handle layout; content files hold text.
- **R22. No emoji** in page content. In social posts, at most one, and never as a bullet or heading decoration.
- **R17. No placeholders.** No "[insert…]", "[your name]", "2026-xx-xx", "TBD", "TODO", "INSERT_SOURCE_URL", "(if available)".
- **R18. No markup leaks.** No Markdown bold inside YAML strings, no code fences, no chatbot citation tokens (contentReference, oaicite, ↩), no `<mark>`.
- **R19. No chatbot tracking parameters** in any URL (utm_source=chatgpt.com, utm_source=openai, utm_source=copilot.com, referrer=grok.com).

### Talking to people (social posts, replies, Reddit drafts, emails)

- **R14. No chatbot or customer-service voice.**
  - Banned: "I hope this helps", "let me know", "feel free to", "great question", "certainly!", "happy to help", "Whether you're a… or a…".
  - No apologizing "for any inconvenience", no "I have carefully reviewed".
  - Answer the question in the first line, like a person who knows the city.

### The rule about the rules

- **R30. Don't game the list.**
  - A banned phrase rewritten into a synonym with the same empty meaning is the same violation: "testament" → "proof of its lasting importance".
  - Fix the substance: cut the claim, or replace it with a fact from the data.

## What is NOT a sign (don't "fix" these)

Wikipedia lists these as ineffective indicators:

- perfect grammar;
- a mix of casual and formal tone;
- formal or academic words in general (only the listed words count);
- a source-less sentence on its own;
- correct markup.

Keep good grammar and our friendly, plain voice. Signs of human writing that we keep on purpose:

- simple "is/has" sentences;
- plain verbs;
- sourced superlatives ("the oldest", "the only");
- honest qualifiers ("usually", "about");
- small wordy phrases people really use ("in order to", "the fact that"), when they read naturally.
