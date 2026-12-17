// Banned words and patterns that mark text as AI-written.
// Source: Wikipedia, "Wikipedia:Signs of AI writing" (WP:AISIGNS), read 2026-10-29,
// https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing — plus QuickGuide's own hype list.
// Single source of truth: the natural-writing skill points here, lint-content.mjs imports it.
// Every rule id (R1…) matches .claude/skills/natural-writing/SKILL.md.

// R1. "AI vocabulary" (WP lists by model era, taken literally). Whole words, any case.
export const AI_VOCABULARY = {
  'GPT-4 era (2023–mid 2024)': [
    'additionally', 'boast', 'boasts', 'boasted', 'boasting', 'bolster', 'bolstered', 'bolsters', 'crucial', 'delve', 'delves',
    'delving', 'emphasize', 'emphasizes', 'emphasized', 'emphasizing', 'enduring', 'garner', 'garnered', 'garners',
    'intricate', 'intricacies', 'interplay', 'key', 'landscape', 'landscapes', 'meticulous', 'meticulously', 'pivotal',
    'underscore', 'underscores', 'underscored', 'underscoring', 'tapestry', 'testament', 'valuable', 'vibrant',
  ],
  'GPT-4o era (mid 2024–mid 2025)': [
    'align with', 'aligns with', 'aligned with', 'enhance', 'enhances', 'enhanced', 'enhancing', 'foster', 'fosters',
    'fostered', 'fostering', 'highlight', 'highlights', 'highlighted', 'highlighting', 'showcase', 'showcases',
    'showcased', 'showcasing',
  ],
  'GPT-6 era (mid 2026–)': [
    'challenge', 'challenges', 'challenging', 'clearer', 'dependable', 'echo', 'echoes', 'echoed', 'leverage',
    'leverages', 'leveraging', 'matters', 'multifaceted', 'practical', 'prioritize', 'prioritizes', 'quietly', 'steady',
    'steadily', 'universally',
  ],
  'Grok': ['causal', 'empirical', 'correlate', 'correlates'],
  'QuickGuide hype list': [
    'stunning', 'breathtaking', 'must-see', 'must see', 'hidden gem', 'hidden gems', 'iconic', 'nestled', 'bustling',
    'world-class', 'unforgettable', 'seamless', 'seamlessly', 'robust', 'delightful', 'charming', 'picturesque',
  ],
};

// Fixed UI labels and search phrases that may contain a banned word. Removed before checking.
// Fixed UI labels and proper names that contain a listed word or a British spelling.
export const ALLOWED_PHRASES = ['practical tips', 'Centre Excursionista de Catalunya', 'Trooping the Colour', 'Centre Pompidou'];

// Phrase patterns. Each: [ruleId, label, regex]. Checked on prose only (not URLs, slugs, statuses).
export const PATTERNS = [
  // R2. Puffed-up significance, legacy, broader trends
  ['R2', 'significance/legacy puffery', /\b(a |stands as a |serves as a )?testament to\b|\blegacy\b|\bplays? an? (vital|key|crucial|significant|important|pivotal|central) role\b|\bsignificant (role|shift|moment|place)\b|\bmarking a (pivotal|key|significant|new)\b|\bbroader (movement|trend|context|history|debate|reflection)\b|\bcontributes? to the (broader|rich)\b|\blasting (influence|impact|legacy)\b|\bcemented\b|\bsolidif(y|ies|ied)\b|\btransformative\b/i],
  ['R2', 'heritage puffery', /\brich (history|heritage|culture|cultural|tradition)\b|\bcultural heritage\b|\bcultural richness\b|\bdeep-rooted\b/i],
  // R3. Canned notability / media coverage
  ['R3', 'notability/coverage claim', /\b(world[- ]famous|renowned|acclaimed|widely (recognized|recognised|regarded|known|celebrated|considered)|celebrated for|has been (featured|covered|profiled)|featured in|media coverage|social media presence|digital presence|internationally (known|recognized))\b/i],
  // R4. Superficial "-ing" analysis tacked onto a sentence
  ['R4', 'superficial -ing tail', /,\s+(highlighting|reflecting|showcasing|emphasizing|underscoring|contributing to|fostering|creating a|making it|cementing|solidifying|ensuring|marking|symbolizing|symbolising|demonstrating|illustrating|adding to|further (enhancing|cementing)|embodying|serving as|offering (a|visitors))\b/i],
  // R5. Travel-brochure / promotional tone
  ['R5', 'brochure phrase', /\b(in the heart of|a glimpse into|worth (a )?visit(ing)?|gateway to|a (dynamic|unique|perfect) blend of|blend of tradition|step back in time|feast for the (eyes|senses)|something for everyone|treasure trove|a must\b|offers visitors|immerse yourself|from its [^.]{1,40} to its)\b/i],
  // R6. Vague connection instead of a stated relation
  ['R6', 'vague association', /\b(is |was |became |been |are |were )?(closely |widely |particularly |principally )?(associated with|in connection with|connected (to|with)|linked (to|with))\b/i],
  // R7. Vague attribution / overgeneralized opinion (weasel words)
  ['R7', 'vague attribution', /\b(experts|historians|scholars|researchers|critics|observers|many visitors|visitors|travell?ers|tourists|locals|many people|some people|people) (say|says|note|agree|believe|consider|describe|argue|suggest|claim|call|love)\b|\bit is (said|believed|widely believed|often said|thought)\b|\bis (often|widely|generally|commonly) (described|seen|regarded|considered|called)\b|\baccording to (some|many|various) (sources|accounts)\b/i],
  // R8. "Challenges / future prospects" formula
  ['R8', 'challenges/future formula', /\bdespite (its|these|their|this|the)\b[^.!?]{0,100}\bchallenges?\b|\bfaces? (several |many |new |numerous )?challenges\b|\bfuture (prospects|outlook|developments)\b|\bcontinues? to thrive\b/i],
  // R9. Avoiding plain "is/are/has"
  ['R9', 'copula avoidance', /\b(serves as|serve as|served as|stands as|acts as|functions as|refers to)\b|\b(features|offers|boasts|showcases) (a|an|the|its|some|many|several)\b|\bventured into\b/i],
  // R10. Negative parallelisms
  ['R10', 'negative parallelism', /\bnot (only|just|merely|simply)\b|\b(isn'?t|is not|wasn'?t|was not|aren'?t|are not) (just|only|merely|simply)\b|\brather than\b|\b(it'?s|this is|that'?s|it is) not [^.!?]{1,60}[,;:]\s*(it'?s|this is|that'?s|it is|but)\b|\bno [^,.;]{1,30}, no [^,.;]{1,30}[,.;]? (just|only)\b/i],
  // R13. Hedging disclaimers and corrective framings
  ['R13', 'hedging disclaimer', /\b(it'?s|it is) (important|crucial|essential|worth) (to (note|remember|mention|consider)|noting)\b|\bworth noting\b|\bit should be noted\b|\bkeep in mind that\b|\bmay vary\b|\bshould not be confused\b|\bdoes not establish\b|\bshould be (treated|understood|read|seen) as\b|\b(not|aren'?t|isn'?t) (widely|extensively|fully|well) documented\b|\bbased on (the )?available (information|sources|data)\b|\b(limited|scarce) (public )?information\b|\bmaintains? a low profile\b/i],
  // R14. Talking to the user like a chatbot
  ['R14', 'chatbot phrase', /\b(i hope this helps|hope this helps|let me know|feel free to|happy to help|great question|certainly!|absolutely!|of course!|as an ai|language model|as of my (last|latest) (knowledge|update|training)|knowledge cut-?off|i cannot provide|i can't provide|here is (a|an|the) (revised|updated|rewritten|draft)|whether you'?re (a|an))\b/i],
  // R15. Section summaries
  ['R15', 'summary/conclusion line', /\b(in summary|in conclusion|to sum up|to summari[sz]e|in short,|overall,|ultimately,|all in all)\b/i],
  // R16. Formulaic transitions at the start of a sentence
  ['R16', 'formulaic transition', /(^|[.!?]\s+)(moreover|furthermore|notably|consequently|additionally|importantly|interestingly|indeed),/im],
  // R17. Placeholders and template leftovers
  ['R17', 'placeholder text', /\[(?:[^\]]*\b(insert|your|add|name|link|url|date|title|reason|tbd|todo|source|describe)\b[^\]]*)\]|\b20\d\d-(xx|XX)-(xx|XX)\b|\b(TBD|TODO|lorem ipsum)\b|\b[A-Z]+(_[A-Z]+){1,}\b|\(if available\)|\badd your\b/],
  // R18. Markup leaks from a chatbot
  ['R18', 'markup leak', /\*\*|```|contentReference|oaicite|turn\d+(search|view)\d+|\[[^\]]+\]\(https?:|↩|<mark>/i],
  // R19. Chatbot tracking parameters in links
  ['R19', 'chatbot tracking parameter', /utm_source=(chatgpt|openai|copilot)|referrer=grok/i],
  // R20. Em dashes and spaced dashes (en dash only inside ranges: 9:00–19:00, €0–60)
  ['R20', 'em dash / spaced dash', /—|\s–\s|\s-\s/],
  // R21. Curly quotes (inconsistent typography)
  ['R21', 'curly quote', /[“”‘’]/],
  // R22. Emoji as formatting
  ['R22', 'emoji', /\p{Extended_Pictographic}/u],
];

// R11. Rule of three, R12 elegant variation, R23 title case, R24 sentence rhythm: see lint-content.mjs (structural checks)
// and the Reviewer (judgment). R25–R30: Reviewer only.
