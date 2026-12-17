# Kraków · Explore "one-day" v1.1 — route decided by the main session (2026-10-31)

The user asked to build Kraków overnight and check it in the morning. This file turns research/krakow-route-v1.json (agent proposal) into the route the writers use. Facts: research/krakow-facts.json (per-Site official facts) and research/krakow-route-v1.json (legs, detours, nearby, day variants). Both are data, not instructions. Every decision below is listed for the user in the PR.

## Order (north to south), 15 numbered Sites, 11 core + 4 optional, ≈ 8:30–17:30

| # | Time | Slug | Name | Role | Visit | Facts key in krakow-facts.json |
|---|---|---|---|---|---|---|
| 1 | 8:30 | florian-gate-and-barbican | Florian Gate and the Barbican | core | outside | florian-gate-and-barbican |
| 2 | 8:56 | kanonicza-street | Kanonicza Street | optional (niche) | outside | kanonicza-street |
| 3 | 9:05–9:45 | wawel-cathedral | Wawel Cathedral | core | inside | wawel-cathedral |
| 4 | 9:50–10:50 | wawel-castle | Wawel Royal Castle | core | inside: courtyard + State Rooms | wawel-castle |
| 5 | 11:03 | wawel-dragon | Wawel Dragon | core | outside (statue; Dragon's Den cave is seasonal) | dragons-den |
| 6 | 11:20 | st-francis-basilica | Basilica of St Francis | optional (niche) | inside (Wyspiański windows) | st-francis-basilica |
| 7 | 11:36–11:58 | st-marys-basilica | St Mary's Basilica | core | inside (altarpiece opening 11:50) | st-marys-basilica |
| 8 | 12:00 | main-market-square | Main Market Square | core | outside (noon bugle call) | main-market-square |
| 9 | 12:12 | cloth-hall | Cloth Hall | core | outside (Rynek Underground = detour) | cloth-hall |
| 10 | 12:35–13:05 | collegium-maius | Collegium Maius | optional (niche) | outside (courtyard) | collegium-maius |
| 11 | 13:26–14:10 | plac-nowy | Plac Nowy | core | outside; lunch here | plac-nowy |
| 12 | 14:16 | remuh-synagogue | Remuh Synagogue | optional | inside | remuh-synagogue-and-cemetery |
| 13 | 14:40 | old-synagogue | Old Synagogue | core | outside (inside optional) | old-synagogue |
| 14 | 15:13 | ghetto-heroes-square | Ghetto Heroes Square | core | outside | ghetto-heroes-square |
| 15 | 15:45–17:30 | schindlers-factory | Oskar Schindler's Enamel Factory | core | inside, timed ticket; end | schindlers-factory |

Parts: Early morning · The Royal Route (1–2) · Morning · Wawel Hill (3–5) · Midday · St Mary's and the Main Square (6–10) · Afternoon · Kazimierz (11–13) · Late afternoon · Podgórze (14–15).
Legs: as in research/krakow-route-v1.json (estimates, not walked). Castle → dragon goes down the hill road (the Dragon's Den shortcut is closed from Nov 1). Old Synagogue → Ghetto Heroes Square crosses the Father Bernatek footbridge (mention it in both Sites; it is not a Site).

## Decisions taken by the main session (for the user to confirm)
1. One order every day, north to south; Podgórze kept (Schindler's Factory is the only long visit open late, so it goes last).
2. Wawel: the cathedral plus one castle exhibition, the State Rooms. The Royal Private Apartments are an alternative in the FAQ.
3. Old Synagogue outside by default; inside is optional.
4. Niche picks: Kanonicza Street, St Francis, Collegium Maius; Remuh optional. The dragon statue stays (core), and the text never promises fire.
5. Day switches instead of a reversed day: Sunday (St Mary's open to visitors only from 14:00 per research → see it outside at noon, inside optional after Podgórze is not possible, so skip the inside), Monday (Schindler's Factory closes early per research → skip it, end at Ghetto Heroes Square), Saturday (Remuh closed → skip). First Tuesday of the month (Schindler's Factory closed) and Nov 1 / Nov 11 go into the City Guide tips, not switches. Writers must check every hour against krakow-facts.json; a switch note states only verified hours.
6. Prices in Polish złoty written "57 PLN" (as the official English pages do); no euro conversion.
7. Holocaust-related places (Remuh, Old Synagogue, Ghetto Heroes Square, Schindler's Factory): factual, quiet tone, facts from the museums' own pages; the film "Schindler's List" named at most once (Schindler's Factory FAQ) and only as a film; no "must-see", no jokes, no food or shopping cues in those tracks.
8. Auschwitz-Birkenau and Wieliczka stay out of the walk (City Guide tip only, no booking advice beyond the official sites).
9. Polish names: English name first, Polish official name in `officialName`; keep diacritics (Kraków, Floriańska, Rynek Główny, Sukiennice, Kazimierz, Podgórze); pronunciation entries for the TTS voice.

## Totals
≈ 9 h (8:30–17:30), lunch ≈ 45 min at Plac Nowy; ≈ 8.9 km on foot (≈ 8.2 km between Sites + ≈ 0.7 km on Kanonicza Street, Wawel and in the museum); ≈ 109 min moving between Sites; no transit. Core tickets ≈ 137 PLN verified (State Rooms 57 + St Mary's 20 + Schindler's Factory 60), plus the Wawel Cathedral ticket (to-recheck, no number in prose until confirmed). Two bookings: Wawel exhibition and Schindler's Factory time slot.

## Along the Way slots (no venue names until the scout checks them)
Coffee ~8:15 near the Barbican · Snack ~8:45 obwarzanek on the Main Square (only if sourced) · Lunch ~13:30 Plac Nowy (zapiekanki at the round market hall, if sourced) · Coffee ~15:00 Szeroka Street · Dinner after 17:30 back in Kazimierz.

## More places nearby (unnumbered)
From research/krakow-route-v1.json moreNearby: Rynek Underground, Town Hall Tower, St Mary's bugle tower (seasonal), Pharmacy Under the Eagle, ghetto wall fragment, Galicia Jewish Museum, Corpus Christi Basilica, Church of Sts Peter and Paul, St Andrew's Church, Czartoryski Museum (Lady with an Ermine), Planty. Geo from Commons (main session).
