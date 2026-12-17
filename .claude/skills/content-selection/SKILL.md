---
name: content-selection
description: How QuickGuide picks topics for a city (what deserves a Site, Guide or Inspiration, and in what order) and how deep each text goes. Load before planning content, writing a brief, or starting any new page. Learned from krakowguide.info and its sister sites (Dec 2026).
---

# Content selection and depth

QuickGuide started from one walk: 15 Sites in a fixed order. A guide that readers trust covers the whole city the way a visitor thinks about it. These rules come from a study of krakowguide.info, krakowguide.pro and krakowguide.app (Dec 17, 2026), whose topics and depth the user named as the standard. We take their selection and depth. We do not take their tone or their unsourced numbers (see §6).

**These sites are the user's own** (confirmed Dec 17, 2026): krakowguide.info, krakowguide.pro, krakowguide.app and the GuideXP / VoiceGuide app texts. Their text may be used as a source and reworked into our pages. It is not competitor text.

For the city's current topic map, read `references/<city>-topic-map.md` (Kraków: `references/krakow-topic-map.md`).

## 1. Cover the visitor's whole trip, on seven axes

Every city plan has topics on all seven axes. A city with only axis 1 is not finished.

| Axis | Question the visitor has | Our page type |
| --- | --- | --- |
| 1. See | What must I see, and what is worth going inside? | Site, Explore |
| 2. Districts | Which part of town is which, and is it worth the tram ride? | Guide (`story` or `plan-for`) now; district page later (backlog) |
| 3. Museums | Which museum fits me: history, art, science, kids? | Site (`visit: inside`), Guide (`decide`) |
| 4. Eat and drink | What do locals eat here, and what is the custom? | Guide (`eat-and-shop`), places (Along the Way) |
| 5. Day trips | What is worth a day out, and how do I get there? | Guide (`plan-for`, `get-there`) |
| 6. Calendar | What happens in the month I travel? | Guide (`plan-for`) for big recurring events; Inspiration tip for small ones |
| 7. Practical | Airport, tickets, money, tipping, scams, transport, safety | City Guide tips, Guide (`get-there`), FAQ |

## 2. Pick topics with the score, not by habit

Give each candidate 0–2 points on each line; write the score in the topic map.

- **Demand:** people search or ask AI about it (search suggestions, official tourism pages, recurring forum questions).
- **Our own value:** we can add something others lack (a sourced fact, a decision, a timing tip, a story tied to what you see).
- **Visible today:** the reader can see, taste or attend it now; history with nothing left to see scores 0.
- **Sources:** an official or primary source exists for every number we would print.
- **Timeliness:** it is in season now or within the next 8 weeks (events, opening seasons, closures).

Write topics scoring 7+ first. A topic with 0 on **Sources** waits, whatever its total.

## 3. Mix popular and niche, and spread across districts

- Of every batch of new topics, about 7 in 10 are what most visitors come for; about 3 in 10 are niche picks (an architect's buildings, a local custom, a district outside the center).
- No district gets more than half of the new topics in a batch. Outer districts (in Kraków: Podgórze, Nowa Huta, Zabłocie) count.
- Themes beat lists: group Sites into story lines a visitor can follow (in Kraków: royal route, Jewish heritage, wartime Podgórze, dragons for families, socialist Nowa Huta).

## 4. Depth: what a page has to give

These are the patterns the reference sites got right. They apply on top of `editorial-standard` and `natural-writing`.

1. **Name real things.** Every paragraph names at least one building, person, dish, event, street or date that the reader can find. No paragraph is only mood.
2. **Tell the legend whole.** When a place has a famous legend, tell it from start to end in 60–120 words, framed as "A legend says…", then say in one sentence what history can confirm. A legend cut to one line wastes the best story.
3. **Give the masterpiece its plot.** The main artwork or object of a Site gets its own short story: who made it, when, and one turn in its life (moved, hidden, lost, returned), from a source.
4. **Tell a person as an arc.** When a person carries the story, show the change: who they were at the start, what they did, what it cost or meant.
5. **Tie the past to what you see now.** End a history passage on something visible today ("the gap in the tower roof", "the plaque by the door").
6. **Keep practice apart from story.** Hours, tickets, transport and rules go in data and in their own section or FAQ, never inside the story.
7. **One version of each number.** A number appears once in the data and the same everywhere. The reference site gave a tower two heights on one page; the reviewer blocks that.
8. **Food is culture.** A dish or drink page says what it is, where it comes from, the custom around it (when and how locals eat it), and where to try it, from sources.
9. **Calendar pages answer "when exactly".** Dates for this year from the organizer, opening hours, where it is, what to see or buy, and one tradition behind it. If this year's dates are not out yet, say so and give the official page; no guessed dates.

## 5. Formats and lengths learned from the reference

| Format | Length | Order |
| --- | --- | --- |
| District overview | 100–140 words | English name + local name → what it was → founded or built → 3–5 named things to see → what it is like today → one legend or detail |
| Guide `story` / `eat-and-shop` on a tradition | 500–900 words | short answer → origin with dates → the custom today → where to try or see it → practical → FAQ |
| Guide `plan-for` on an event | 600–1,200 words | short answer with this year's dates → where and when → what to see or buy → the tradition behind it → practical (getting there, crowds, closures) → FAQ |
| Catalogue line (lists, City Guide rows) | 12–25 words | what it is → one concrete reason → one fact |

## 6. Using the user's own sites as a source

The user owns krakowguide.info, krakowguide.pro, krakowguide.app and the GuideXP texts, so we may use them:

- **Allowed:** take topics, stories, legends, named details and structure from them, and rework their text into our pages. List the page in `sources`.
- **Rewrite to our standard:** every reused passage passes `editorial-standard` and `natural-writing` (sentences ≤ 20 words, no hype, no AI tells). Their tone does not survive: "vibrant", "breathtaking", "must-see", superlatives, exclamation marks, emoji.
- **Numbers still need a primary source:** their pages have conflicting figures (a tower at 80 m and about 82 m on one page). A number from them is a lead; the fact object's `source` is the official or primary page (`fact-check`). If none is found, no number in prose.
- **No sales layer:** no app or tour pitches, no "we recommend" next to a booking link.
- Other sites (In Your Pocket, blogs, competitors) stay leads only: never rewrite their text.

## 7. Output of a planning run

A planning run (the `curator` agent) updates `references/<city>-topic-map.md` and returns briefs. A brief has: topic, axis, page type and slug, score, the reader's question, the angle (legend, masterpiece, person, custom, timing), 3–6 named things the text must include, and the official sources to open first.
