#!/usr/bin/env node
// Deterministic content checks (0 tokens). The Reviewer agent runs this first,
// then spends its judgment only on what a script can't check.
// Usage: npm run lint:content [-- path/to/file.md ...]
//
// ERROR = breaks a rule (must be fixed). WARN = the Reviewer must look at it and decide.
// AI-writing rules (R1…R24) come from scripts/ai-tells.mjs and the natural-writing skill.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { parse } from 'yaml';
import { AI_VOCABULARY, ALLOWED_PHRASES, PATTERNS } from './ai-tells.mjs';

const ROOT = 'content';
const AUTHORSHIP = [/written by our (team|editors)/i, /checked by (our|the quickguide) team/i, /our editors/i, /quickguide team/i];
const BRITISH = { colour: 'color', centre: 'center', favourite: 'favorite', metre: 'meter', neighbourhood: 'neighborhood', travelled: 'traveled', organise: 'organize', remodelling: 'remodeling', travelling: 'traveling', labelled: 'labeled', cancelled: 'canceled', modelling: 'modeling', jewellery: 'jewelry', rucksack: 'backpack', sulphur: 'sulfur' };
const MAX_WORDS = 20;
const MAX_WORDS_AUDIO = 15;

// Data fields that are not prose: never checked for wording.
// Audio scripts ARE prose (they become the transcript), so `audio` itself is not skipped.
const SKIP_KEYS = new Set(['source', 'officialUrl', 'url', 'slug', 'site', 'status', 'checked', 'city', 'variant', 'mode', 'priority', 'visit', 'nearestStop', 'id', 'country', 'name', 'officialName', 'window', 'value', 'updated', 'exploreVariants', 'rank', 'type', 'geo', 'track', 'voice', 'minutes', 'pronunciation', 'kind', 'tier', 'price', 'area', 'near', 'origin', 'file', 'credit', 'creditUrl', 'sourceUrl', 'license']);
// Prose fields that also get sentence-length and rhythm checks.
const LONG_PROSE_KEYS = new Set(['shortAnswer', 'pitch', 'summary', 'intro', 'story', 'hook', 'skipIf', 'a', 'answer', 'body', 'script', 'transcript', 'description']);
// Words that a sentence-case heading keeps lowercase. Two or more of them capitalized = Title Case.
const COMMON_WORDS = new Set('what where when how why who which see do eat drink one two three day days night guide guides tips best things thing free ticket tickets hours time times visit visiting top way ways walk walks from with without into near more most first last and or for the of to in on at a an your you our is are worth inside outside before after getting around about only every all'.split(' '));
const TITLE_CASE_OK = ['City Guide', 'Along the Way'];

const VOCAB = Object.entries(AI_VOCABULARY).flatMap(([era, words]) => words.map((w) => [era, w]));

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const files = process.argv.slice(2).length ? process.argv.slice(2) : walk(ROOT).filter((f) => ['.md', '.yaml', '.yml'].includes(extname(f)));
const problems = [];
const add = (level, file, where, msg) => problems.push({ level, file, where, msg });
const short = (s) => (s.length > 70 ? `${s.slice(0, 70)}…` : s);

/** Collect [path, key, text] for every string value, skipping data-only keys. */
function strings(node, path = '', key = '') {
  if (typeof node === 'string') {
    // A fact's `note` is internal (never rendered) and often quotes source pages by name.
    if (key === 'note' && /(^|\.)((practical|facts)\.[^.]+|minutes|photos\[\d+\])\.note$/.test(path)) return [];
    return SKIP_KEYS.has(key) ? [] : [[path, key, node]];
  }
  if (Array.isArray(node)) return node.flatMap((v, i) => strings(v, `${path}[${i}]`, key));
  if (node && typeof node === 'object') return Object.entries(node).flatMap(([k, v]) => (SKIP_KEYS.has(k) ? [] : strings(v, path ? `${path}.${k}` : k, k)));
  return [];
}

const sentencesOf = (text) =>
  text
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+(?=[\p{Lu}0-9"'(€≈])/u)
    .map((s) => s.trim())
    .filter((s) => /[a-z]/i.test(s));
// Spoken numbers in an audio script: a run of number words ("thirteen thirty five", "two hundred and seventy") is one number.
// "one" alone is skipped: it is usually a pronoun ("the one on the left", "one of the").
const NUMBER_WORDS = new Set('zero two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million billion'.split(' '));
const CURRENCY = new Set(['euro', 'euros', 'pound', 'pounds', 'zloty', 'lira', 'liras', 'krona', 'kronor', 'franc', 'francs']);
function spokenNumbers(text) {
  const tokens = text.toLowerCase().split(/[^a-z-]+/).filter(Boolean);
  const isNum = (w) => w.split('-').every((p) => NUMBER_WORDS.has(p) || (p === 'one' && w.includes('-')));
  const found = [];
  let run = [];
  tokens.forEach((w, k) => {
    // Inside a number these continue it: "thirteen thirty one", "nineteen oh four", "two hundred and seventy",
    // "two and a half million", "fourteen euros fifty".
    const next = tokens[k + 1] ?? '';
    const continues =
      run.length > 0 &&
      (w === 'one' || w === 'half' ||
        (w === 'oh' && isNum(next)) ||
        (w === 'and' && (isNum(next) || next === 'a')) ||
        (w === 'a' && next === 'half') ||
        (CURRENCY.has(w) && isNum(next)));
    if (isNum(w) || continues) run.push(w);
    else if (run.length) (found.push(run.join(' ')), (run = []));
  });
  if (run.length) found.push(run.join(' '));
  return found;
}
const wordCount = (s) => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

function checkProse(file, where, key, raw, { long }) {
  let text = raw.replace(/<!--[\s\S]*?-->/g, '');
  for (const p of ALLOWED_PHRASES) text = text.replace(new RegExp(p, 'gi'), '');
  const lower = text.toLowerCase();

  // R1 AI vocabulary
  for (const [era, w] of VOCAB) {
    const re = new RegExp(`(^|[^\\p{L}-])${w.replace(/[-]/g, '[- ]')}(?=$|[^\\p{L}-])`, 'iu');
    if (re.test(lower)) add('ERROR', file, where, `R1 AI vocabulary "${w}" (${era})`);
  }
  // R2–R22 phrase patterns
  for (const [id, label, re] of PATTERNS) {
    const m = text.match(re);
    if (m) add('ERROR', file, where, `${id} ${label}: "${short(m[0].trim())}"`);
  }
  // Trust and spelling
  for (const re of AUTHORSHIP) if (re.test(text)) add('ERROR', file, where, `authorship/verification claim (${re})`);
  for (const [uk, us] of Object.entries(BRITISH)) if (new RegExp(`\\b${uk}`, 'i').test(text)) add('ERROR', file, where, `British spelling "${uk}" → "${us}"`);

  // Walking times in written text are estimates and use "≈" (CLAUDE.md). Audio says "about" instead.
  if (!['script', 'transcript'].includes(key)) {
    const walk = text.match(/\babout (\w+|\d+) min(ute)?s?( on foot|'? walk)/i);
    if (walk) add('ERROR', file, where, `walking time in text must use "≈" (e.g. "≈ 5 minutes on foot"): "${walk[0]}"`);
  }

  // R11 rule of three (warning: a real list of three is fine, a decorative triplet is not)
  const triple = text.match(/\b([a-z][a-z-]+), ([a-z][a-z-]+),? and ([a-z][a-z-]+)\b/);
  if (triple) add('WARN', file, where, `R11 possible rule-of-three triplet: "${triple[0]}"`);

  // R23 Title Case in headings and titles
  const headings = [...text.matchAll(/^#{1,6}\s+(.+)$/gm)].map((m) => m[1]);
  if (['title', 'heading', 'question', 'q'].includes(key)) headings.push(text);
  for (const h of headings) {
    let probe = h;
    for (const ok of TITLE_CASE_OK) probe = probe.replaceAll(ok, '');
    const capsCommon = probe.split(/[\s:·,?!]+/).filter((w) => /^[A-Z][a-z]+$/.test(w) && COMMON_WORDS.has(w.toLowerCase()));
    // The first word of a heading is always capitalized, so only count the rest.
    const first = probe.trim().split(/\s+/)[0];
    const count = capsCommon.filter((w) => w !== first).length;
    if (count >= 2) add('ERROR', file, where, `R23 Title Case heading (use sentence case): "${short(h)}"`);
  }

  if (!long) return;
  const sentences = sentencesOf(text.replace(/^#.*$/gm, ''));
  const lengths = sentences.map(wordCount);
  // Audio is heard, not read: 15 words max (editorial-standard references/audio.md).
  const max = ['script', 'transcript'].includes(key) ? MAX_WORDS_AUDIO : MAX_WORDS;
  sentences.forEach((s, i) => {
    if (lengths[i] > max) add('ERROR', file, where, `sentence over ${max} words (${lengths[i]}): "${short(s)}"`);
  });
  // R24 rhythm: a block of 5+ sentences needs at least one short sentence (under 8 words)
  // and must not run 4 sentences in a row of nearly the same length.
  // Short blocks (3–4 sentences, e.g. FAQ answers): all of them long and within 3 words of each other reads as AI too.
  if (sentences.length >= 3 && sentences.length <= 4 && Math.min(...lengths) >= 8 && Math.max(...lengths) - Math.min(...lengths) <= 3)
    add('ERROR', file, where, `R24 ${sentences.length} sentences of nearly equal length (${lengths.join(', ')} words): vary them, one short sentence helps`);
  if (sentences.length >= 5) {
    if (!lengths.some((n) => n < 8)) add('ERROR', file, where, 'R24 no sentence under 8 words in a block of 5+ sentences (uniform 8–20 band reads as AI)');
    for (let i = 0; i + 3 < lengths.length; i++) {
      const run = lengths.slice(i, i + 4);
      if (Math.max(...run) - Math.min(...run) <= 3) {
        add('ERROR', file, where, `R24 four sentences in a row of nearly equal length (${run.join(', ')} words) from "${short(sentences[i])}"`);
        break;
      }
    }
  }
}

for (const file of files) {
  const text = readFileSync(file, 'utf8');
  let data = {};
  let body = '';
  try {
    if (file.endsWith('.md')) {
      const parts = text.split(/^---\s*$/m);
      data = parse(parts[1] ?? '') ?? {};
      body = parts.slice(2).join('---');
    } else {
      data = parse(text) ?? {};
    }
  } catch (e) {
    add('ERROR', file, '', `YAML does not parse: ${e.message.split('\n')[0]}`);
    continue;
  }

  // dayVariants[].note is rendered as prose on the Explore page, so it gets the long checks too.
  for (const [where, key, value] of strings(data)) checkProse(file, where, key, value, { long: LONG_PROSE_KEYS.has(key) || /^dayVariants\[\d+\]\.note$/.test(where) });
  if (body.trim()) checkProse(file, 'body', 'body', body, { long: true });

  // Audio: minutes must equal words / 140 rounded to 0.1 (exact), length inside the allowed bands, no digits spoken.
  for (const [i, t] of (Array.isArray(data.audio) ? data.audio : []).entries()) {
    if (!t?.script) continue;
    const words = wordCount(t.script);
    const est = Math.round((words / 140) * 10) / 10;
    if (typeof t.minutes === 'number' && Math.abs(t.minutes - est) > 0.001)
      add('ERROR', file, `audio[${i}]`, `minutes ${t.minutes} but ${words} words ≈ ${est} min at 140 wpm`);
    if (words < 140 || words > 420) add('ERROR', file, `audio[${i}]`, `${words} words: audio tracks are 140–420 words (1–3 min)`);
    if (/\d/.test(t.script)) add('ERROR', file, `audio[${i}]`, 'digits in an audio script: spell numbers out as words');
    // A listener keeps at most two numbers per paragraph (editorial-standard references/audio.md).
    t.script.split(/\n\s*\n/).forEach((para, j) => {
      const n = spokenNumbers(para);
      if (n.length > 2) add('ERROR', file, `audio[${i}] paragraph ${j + 1}`, `${n.length} numbers in one audio paragraph (max 2): ${n.join(' · ')}`);
    });
  }

  if (/\b(measured|timed) on site\b/i.test(text) && !/status:\s*walked/.test(text)) add('ERROR', file, '', 'says measured/timed on site but no fact has status: walked');

  // Facts: a non-estimate fact needs a source.
  const factBlocks = text.matchAll(/value:[^\n]*\n\s+source:\s*(null|"?[^\n]*"?)\n\s+checked:[^\n]*\n\s+status:\s*([a-z-]+)/g);
  for (const m of factBlocks) {
    if (m[1] === 'null' && m[2] !== 'estimate' && m[2] !== 'walked') add('ERROR', file, '', `fact with status ${m[2]} has no source`);
  }
}

const errors = problems.filter((p) => p.level === 'ERROR');
const warns = problems.filter((p) => p.level === 'WARN');
for (const p of problems) console.log(`${p.level} ${p.file}${p.where ? ` [${p.where}]` : ''}: ${p.msg}`);
console.log(`\n${files.length} file(s) checked · ${errors.length} error(s) · ${warns.length} warning(s)`);
if (errors.length) process.exitCode = 1;
