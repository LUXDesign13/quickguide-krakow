# Wikipedia "Signs of AI writing": full catalog

Source: https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing, read on 2026-10-29 (page state as of Oct 2026). Summaries are paraphrased; word lists are reproduced as lists.

**Rule** column: the QuickGuide rule that covers the sign (see `../SKILL.md`). "n/a" means a Wikipedia-only sign that can't occur on our pages, kept for completeness.

The page's own caveats:
- **Not proof.** Not all text with these signs is AI-written; models learned from human writing.
- **Detectors.** Tools such as GPTZero and Pangram are better than chance, but they make many errors, and paraphrasing or spacing changes fool them.
- **People.** Humans are close to chance at telling AI from human text. Only frequent LLM users do well (about 90%).
- **Treat the cause.** The signs are symptoms. Fixing only the surface makes detection harder and leaves the real problem.

As of October 2026, the most common signs of new AI text are:
- Markdown;
- AI-style edit summaries;
- hedging disclaimers about sources;
- vague "associated with" links;
- canned emphasis on media coverage.

## Content

The page explains these signs as regression to the mean. A model replaces rare, specific facts with common, generic, positive ones, so the subject becomes less specific and more exaggerated at the same time.

| Sign | What it looks like | Rule |
| --- | --- | --- |
| Undue emphasis on significance, legacy and broader trends | Arbitrary details "represent" or "contribute to" something bigger: "marking a pivotal moment", "represented a significant shift", "part of a broader movement", "solidify its role as a hub", "generated debate", "prompted broader reflection". It happens even for etymology or population data. Hedged openers ("though it saw only limited application") come before the importance claim anyway. For species, it overstresses ecosystem links and conservation. | R2 |
| Canned emphasis on notability, attribution and media coverage | Lists of outlets and source types instead of content: "featured in", "other prominent media outlets", "profiled in multiple independent outlets", "significant, sustained coverage", "maintains an active social media presence / strong digital presence". It echoes Wikipedia guideline wording. | R3, R29 |
| Superficial analyses | Present-participle tails that interpret significance: "…, creating a lively community", "…, further enhancing its significance", "…, contributing to the socio-economic development", "…, reflecting its continued relevance", "…, emphasizing…", "…, underscoring…". Newer tools pin these on named sources that never said them. | R4, R28 |
| Promotional and ad-like language | Advertising or travel-guide prose even when asked for neutral style: "nestled", "breathtaking", "stands as a vibrant town with a rich cultural heritage", "from its scenic landscapes to its historical landmarks", "a fascinating glimpse into the diverse tapestry", "a town worth visiting", "acts as the gateway", "diverse attractions", "dynamic blend of tradition and progress". Companies get a press-release tone. Newer models are more subtly positive. | R1, R5 |
| Vague expression of connection or association | "associated with", "has been associated with", "in connection with", "became associated with" instead of a direct relation ("was the CEO of"). | R6 |
| Vague attributions and overgeneralized opinions | Weasel words ("researchers and conservationists", "described in scholarship", "modern researchers treat"). One or two sources are presented as a broad consensus, and lists are implied to be non-exhaustive. | R7 |
| Outline-like conclusions about challenges and future prospects | A "Challenges" section: "Despite its…, X faces challenges…", ending with a vague positive outlook or "Future prospects". | R8 |
| "Awards and recognition" section | Headings in "X and Y" form, especially "Awards and recognition" / "Recognition". | R27 |

## Language and grammar

| Sign | What it looks like | Rule |
| --- | --- | --- |
| High density of "AI vocabulary" | Specific overused words that cluster together. **2023–mid 2024 (GPT-4):** additionally, boasts, bolstered, crucial, delve, emphasizing, enduring, garner, intricate/intricacies, interplay, key, landscape, meticulously, pivotal, underscore, tapestry, testament, valuable, vibrant. **Mid 2024–mid 2025 (GPT-4o):** align with, bolstered, crucial, emphasizing, enhance, enduring, fostering, highlighting, pivotal, showcasing, underscore, vibrant. **Mid 2025–mid 2026 (GPT-5):** emphasizing, enhance, highlighting, showcasing, plus the coverage words above. **Mid 2026 on (GPT-6):** challenge, clearer, dependable, echoed, foster, leverage, matters, multifaceted, practical, prioritize, quietly, steady, universally, with more periods and commas and sentences held to about 8–20 words. **Grok:** causal, empirical, correlate, underscore. Take the list literally: synonyms are not implied. | R1, R24 |
| Avoidance of basic copulatives | "serves as a", "marks the", "features", "offers", "boasts" instead of "is/are/has". "ventured into politics as a candidate" instead of "was a candidate". "X refers to…" in lead sentences. AI copyedits "improve" text this way. | R9 |
| Negative parallelisms | "Not just X, but also Y" / "not only… but…" / "It is not just…, it's…". "Not X, but Y" / "It's not…, it's…" / "no…, no…, just…". "Y rather than X" (frequent in 2026 output). | R10 |
| Leads treating list or broad titles as proper nouns | "The 'List of songs about Mexico' is a curated compilation…" | R23 (titles), n/a |
| Rule of three | "adjective, adjective, adjective" or "phrase, phrase, and phrase" used to make shallow analysis look complete ("tiles, metals, and plastics"; "contemporary values, modern aesthetics, and digital animation technology"). | R11 |

## Style

| Sign | What it looks like | Rule |
| --- | --- | --- |
| Title case | All main words capitalized in section headings. | R23 |
| Overuse of boldface | Bold on every key phrase, "key takeaways" style. | R27 |
| Inline-header vertical lists | Bullets or numbers followed by a bold header and a colon ("**Context:** …"). Bullets typed as •, -, –, # or emoji. | R27 |
| Heading errors | The page title repeated as a heading, skipped heading levels, level-1 headings, headings that hold only other headings. | R27 |
| Emoji as formatting | Emoji before headings or bullets. | R22 |
| Unusual use of tables | Small tables that would be clearer as prose; Markdown tables inside wikitables. | R27 |
| Curly quotation marks and apostrophes | Curly quotes and apostrophes, or a mix of curly and straight in one text. Not proof alone: Word and macOS make them too. Gemini and Claude usually don't use them. | R21 |
| Highlighting with `<mark>` | Text pasted from Gemini keeps `<mark>` tags. | R18 |

## Communication intended for the user

| Sign | What it looks like | Rule |
| --- | --- | --- |
| Collaborative communication | Chatbot replies pasted as content: offers, advice, "I hope this helps", "Let me know if…", "Would you like…". | R14 |
| Hedging disclaimers about source availability and use | **2023–24:** "it's important to note", "may vary", "it is crucial to differentiate", "to prevent confusion". **2024–25:** "aren't widely documented", "based on available information", "not extensively documented in readily available sources", "maintains a low profile", with guesses about what the missing facts "likely" are. **Mid 2026:** "should be treated as… rather than…", "it does not establish…", "should not be confused with…". | R13 |
| Phrasal templates and placeholder text | Unfilled blanks: "[your name]", "[article title 1]", "INSERT_SOURCE_URL_30", "(add your channel URL here)", "2022-11-xx", "<!-- add if available -->". | R17 |

## Markup irregularities

- **Markdown inside wikitext:** asterisks for bold, # headings, --- dividers, `[text](url)` links, code fences.
- **Exposed chatbot citation internals:** `contentReference[oaicite:1]`.
- **Invented categories or templates.**

Rules: R18, R27.

## Citations

| Sign | What it looks like | Rule |
| --- | --- | --- |
| Broken external links | Several dead links that were never archived. | R28 |
| Invalid DOI / ISBN | Bad checksums, unresolvable DOIs. | R28 |
| DOIs leading to unrelated articles | Real-looking DOIs that point elsewhere. | R28 |
| Book citations without page numbers or URLs | A real general book, with no page, or a page that doesn't support the text. | R28 |
| Incorrect use of references | Broken reuse syntax; ↩ characters around footnotes. | R18, R28 |
| utm_source= | utm_source=openai / chatgpt.com / copilot.com, referrer=grok.com in URLs. | R19 |
| Named references declared but unused | List-defined references that never appear in the text. | n/a |

## Comment- and edit-summary-specific signs

These apply to PR descriptions, run notes, social replies and forum drafts, not to page text.

| Sign | What it looks like | Rule |
| --- | --- | --- |
| Customer-service voice in comments | "I have carefully reviewed", apologizing "for any inconvenience I may have caused", "If there are specific issues, please point them out", long sectioned replies, "I hope this message finds you well". | R14 |
| Canned assurance of following the rules | "ensure neutrality", "improve attribution", "comply with the manual of style", many assurances stacked together. | R29 |
| "Preserved / retained / avoided" statements | Describing what was not changed or what was avoided. | R29 |
| Overemphasis on citations being present or reliable | "added reliable, independent sources" instead of saying what the content says. | R29 |
| Overemphasis on parameter and template names | Listing markup and field names changed. | R29 (keep notes human) |
| Reference to review feedback | "Edited to address the reviewer's feedback". | R29 |

## Miscellaneous

- **Pronounced shift in writing style:** the same author suddenly writes differently. Our version: keep one voice per city.
- **Wikipedia-only signs (n/a):**
  - "submission statements" in drafts;
  - pre-placed maintenance templates;
  - canned user pages ("About Me", "Let's Connect!");
  - permissions gaming.
- **Differences between LLMs:** ChatGPT and Grok stress broader context more; Gemini and Claude are more concise.
- **Biases in content:** pro-authoritarian bias on political topics. Our version: keep political topics out, or neutral and sourced.

## Signs of human writing

These are the things we keep on purpose (R26). Text older than Nov 30, 2022 can't be AI.

Constructions more common in human Wikipedia text:
- simple "there is / it has";
- plain verbs (wrote, moved, used, tried, died) instead of authored, relocated, utilized, attempted, passed away;
- superlatives and definite statements ("one of the best", "the only", "the first");
- qualifiers and intensifiers ("very", "perhaps", "tends to");
- small wordy phrases ("in order to", "the fact that", "a part of").

## Ineffective indicators (not signs)

These are not signs of AI writing:
- perfect grammar;
- mixed casual and formal register;
- "bland" prose as such;
- formal or academic words in general;
- transition words on their own;
- unsourced content;
- odd wikitext;
- correct wikitext.

## Historical indicators (older models)

- Knowledge-cutoff statements: "as of my last knowledge update…" (R14).
- Section summaries: "In summary", "In conclusion", "Conclusion:" (R15).
- Prompt refusals: "As an AI language model…" (R14).
- Em dash overuse, 2022 to Sept 2026:
  - formulaic, spaced em dashes that punch up clauses;
  - a July 2026 study found Claude still uses more em dashes than professional writers;
  - the newest models avoid dashes entirely and lean on commas and periods, which is now its own sign (R20, R24).
- Abrupt cut-offs mid-text.
- Outdated access dates in citations (R28).
- Lexical diversity / elegant variation: rotating synonyms to avoid repeating a word (R12).
