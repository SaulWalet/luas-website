# Embers of the Hollow Crown — build plan

Single-player browser fantasy RPG. Vanilla HTML/CSS/JS, **no build step, no assets, no keys**.
Open `ember-crown/index.html` directly (works from `file://`).

## 0. Research notes (what was borrowed — structure, not names or text)

| Source | Take-away used here |
|---|---|
| *Lost Mine of Phandelver* (D&D starter adventure). Reviews describe a "yam-shaped" layout: narrow intro, wide hub, funnel to the climax. Reviewers also single out the long final dungeon and weak showdown as its weakest part. | Chapter 1 is a tight on-rails opener; Chapter 2 is a small hub (market / rival / warden); the finale is **short and decision-driven** instead of a long crawl. |
| Fighting Fantasy / Sorcery! gamebooks. Branches loop, merge and pass through deliberate chokepoints; Sorcery! carries one character across books; a spellbook gives class-flavoured options. | Branches **merge** at chokepoint scenes so ~65 scenes stay authorable. Options are class-flavoured; combat is mixed into narrative choices. |
| Choice of Games / ChoiceScript. Community and official posts: numeric stats enable *delayed branching*; hidden stats keep the story feel; keep relationship stats few. | One hidden **Bond** number + string flags. Every chapter tests something decided earlier. No stat screen. |
| Baldur's Gate companion design (approval systems, banter). Approval gates content, not just tone; a companion can leave. | Bond gates options and endings; low Bond leads to the "parting" ending. Partner has their own scenes, quarrels and rescues. |

Sources: dndbeyond.com/sources/lmop, rpgindesign.blogspot.com (LMoP review), en.wikipedia.org/wiki/Gamebook, en.wikipedia.org/wiki/Sorcery!,
choiceofgames.com/2011/07/7-rules-for-designing-great-stats, forum.choiceofgames.com (stats threads), bg3.wiki/wiki/Approval, pcgamer.com (BG3 reputation-system article).
These are community/press sources, not designer documents — treat the "lessons" as interpretation.

### Technical decision that deviates from the brief
"ES modules OK" + "runs by opening index.html" conflict: **Chromium blocks `<script type="module">` on `file://`** (CORS, origin `null`) — verified in this environment.
So: classic `<script>` files sharing a global `RPG` namespace; the story is `.js` (not fetched JSON). The same files load in Node (`require`) for the test tools.

## 1. Story: *Embers of the Hollow Crown* (original)

Setting: the mountain realm of Cinderspire. Centuries ago the **Lamplighters** made a pact with the dragon **Auroth, the Cinder-Mother**: while the **Undying Lamp** burns, she sleeps beneath the peak and guards the realm. The Lamp is guttering. The **Ashen Hand** (cult of Seneschal **Ildreth Voss**) wants it dead so the **Hollow Crown** can bind the waking dragon. Three **sunstone shards** can relight the Lamp.

Cast: Warden **Tamsin Ketterick** (mentor, Highcairn) · **Corvin Lark** (charming thief-rival) · Seneschal **Voss** (villain) · **Auroth** · **Old Pell** (hermit) · **Brother Quill** (echo of a dead Lamplighter) · **Edric Vance** (dying courier).

| Ch | Title | Places (bg) | Set pieces | Personalisation level |
|---|---|---|---|---|
| 1 | The Courier of Marrowbrook | tavern, forest | inn ambush, forest chase, ravine crossing | class options only; names/pronouns |
| 2 | The Warden's Errand | castle, city, mountains | hub, rival, rooftop chase, **duel**, first quarrel | + traits, background, relationship |
| 3 | The Underhalls | dungeon | ambush, trap hall, **echo reads the shared memory**, partner taken in the dark, shade fight | + fears, shared memory |
| 4 | The Masque of Lanterns | city, castle | **heist** (3 routes), golem, villain parley, palace chase | + flaw, motivation, partner class |
| 5 | The Siege of Highcairn | siege, dungeon, mountains | **siege**, partner wounded dilemma, escape, blizzard memory | + past choices, bond, partner trait |
| 6 | The Cinder-Mother | mountains, lair | **dragon boss (phased)**, Voss, fear payoff, final choice | everything |

### Scene graph (≈66 scenes, 5 endings)
```
Ch1  c1_tavern → c1_courier → c1_riders ─┬→ c1_inn_fight ─(win)→ c1_forest
                                          │      └(lose)→ c1_inn_lost → c1_forest
                                          └→ c1_forest (sneak out)
     c1_forest → c1_ravine → c1_camp → c1_pell → c1_gate
Ch2  c2_warden → c2_market → c2_corvin → c2_theft ─┬→ c2_duel (caught him)
                                                    └→ c2_roofs → c2_duel
     c2_duel ─(win)→ c2_quarrel ; (lose)→ c2_duel_lost → c2_quarrel ; c2_quarrel → c2_road
Ch3  c3_abbey → c3_ambush ─(win)→ c3_traps ; (lose)→ c3_ambush_lost → c3_traps
     c3_traps → c3_lamps → c3_echo → c3_dark → c3_shade ─(win)→ c3_vault ; (lose)→ c3_shade_lost → c3_vault
     c3_vault → c3_collapse
Ch4  c4_gates → c4_corvin → c4_masque → c4_vault → c4_golem ─(win)→ c4_voss ; (lose)→ c4_golem_lost → c4_voss
     c4_voss → c4_chase ─(fail)→ c4_captured → c4_after ; (ok)→ c4_after
Ch5  c5_ride → c5_walls → c5_fight ─(win)→ c5_partner ; (lose)→ c5_fight_lost → c5_partner
     c5_partner → c5_tamsin → c5_tunnel → c5_pass → c5_memory → c5_camp
Ch6  c6_ascent → c6_lair → c6_dragon ─(win)→ c6_speaks ; (lose)→ c6_dragon_lost → c6_speaks
     c6_speaks → c6_voss ─(win)→ c6_fear ; (lose)→ c6_voss_lost → c6_fear
     c6_fear → c6_choice ─┬→ end_dawn / end_embers / end_parting   (relight the Lamp; decided by Bond + outcome tier)
                          ├→ c6_slay ─(win)→ end_slayer ; (lose)→ c6_slay_lost → c6_choice
                          └→ end_crown
```
Endings: **The Lamp Relit** (pact renewed, high Bond) · **Embers Remain** (relit at a cost, mid Bond) · **Two Roads** (Bond too low) · **The Dragonslayer** · **The Hollow Crown** (dark).

## 2. Mechanics
* **Tags**: player `class:rogue bg:orphan height:tall build:muscular age:adult voice:warm trait:reckless flaw:proud fear:fire mot:protect pro:she`; partner is the same prefixed `p.`; plus `rel:romantic met:storm`.
  Dynamic tags: `flag:x item:x cond:x did:scene_id`, numeric `bond>=10 hp<40 level>=3 ch>=4`.
* **Conditions** (`a&b`, `a|b`, `!a`) work in text `{if:…}{elif:…}{else}{/if}`, in choice `when`, in `mods`, and in conditional routing.
* **Hidden risk**: `p = 0.55 + class + background + traits + items + partner-assist(bond) − difficulty − condition penalties + scene mods`, clamped 8–93 %.
  Roll → success / partial (60 % of the remainder) / failure (40 %). Failure always routes forward.
* **Conditions** (bruised, dazed, shaken, singed, gloom-touched, frostbitten) last ≈4 scenes or until a rest.
* **Bond** 0–20 (hidden). Start 8–13 from relationship + how you met. Scales partner effectiveness, gates options, picks the ending.
* **Combat**: player chooses A/B/C (class attack, class special, contextual), partner acts automatically, enemies telegraph. Defeat = setback scene, never game over.

## 3. Data format (see README for the full reference)
`js/story/chN.js` call `RPG.addScenes([...])`. A scene has `id, ch, bg, mus, title, text, a, b, c` (slots; each slot is a variant or an array of variants, last one the default),
optional `free` (typed-action outcomes keyed by intent), `combat`, `ending`, `onEnter`, `rest`, `start`.

## 4. Files
```
ember-crown/
  index.html           PLAN.md   README.md
  css/style.css
  js/core.js           rng, template + condition engine
  js/data.js           classes, traits, items, enemies, conditions
  js/intent.js         keyword/synonym intent matcher for typed actions
  js/engine.js         game state, hidden risk, combat, save/load (DOM-free, runs in Node)
  js/story/meta.js ch1.js … ch6.js     story data
  js/audio-files.js    optional cue→audio-file map
  js/audio.js          procedural music, SFX, ambience, file overrides
  js/visuals.js        canvas backgrounds + battle overlay
  js/portraits.js      SVG emblems / enemy icons
  js/ui.js  js/main.js
  tools/validate.js  tools/playthrough.js  tools/browser-test.js
```
