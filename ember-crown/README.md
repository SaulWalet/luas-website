# Embers of the Hollow Crown

A single-player fantasy choose-your-own-adventure for two characters: you and a partner. Hidden-odds choices, turn-based combat with health bars,
animated backgrounds, procedural music and sound effects. **Everything is generated in code: no images, no audio files, no API keys, no build step.**

## Play

Open **`ember-crown/index.html`** in a browser (double-click is fine; it works from `file://`). Click *Begin your adventure*, or *New tale: ...* for the second story (that click also starts the audio, as browsers require). From a phone's file manager use `ember-crown-single.html` (see below).

| Input | Action |
|---|---|
| **A–E** or **1–5** | choose (**A–H** / **1–8** in a fight) |
| **T** or **/** | focus the "describe your own action" box (only on scenes that offer it; the hint lists what works) |
| **Space / Enter** | skip the typewriter · continue after an outcome |
| **J** · **Esc** or **M** | journal · menu (settings, chapter checkpoints, save & quit) |

The game autosaves at every scene (browser `localStorage`) and keeps a checkpoint at the start of each chapter. Settings: music/effects volume, mute, text speed.

## What's in it

* **Two complete stories** (each saves and counts its endings separately; pick one on the title screen):
  * **Embers of the Hollow Crown**: high fantasy, 66 scenes, 6 chapters, 5 endings, 9 fights, 14 typed-action moments.
  * **The Crimson Sands**: an arena adventure in a glass-domed city, 63 scenes, 5 chapters, 5 endings, 18 fights, 17 typed-action moments, and **at least four options in every scene** (five when your class, traits or past choices open another). Story *counters* (Renown, Mercy, Allies; see the journal's *Standing*) are earned by fights, mercy and the friends you make, and decide how it ends.
* **Character creation** for you and your partner: name, pronouns, class (Fighter, Rogue, Ranger, Mage, Cleric, Bard), background, **height, build (musculature), age (adults only), voice**, two traits, flaw, fear, motivation, free-text appearance;
  partner adds relationship, how you met and a shared memory. Everything is stored as tags (`class:rogue trait:reckless fear:fire height:tall build:muscular age:elder voice:warm rel:romantic`, partner tags prefixed `p.`).
  **The partner is always Towering and Titanic** (biceps the size of heads, quads the size of torsos), locked in the creation form (`DATA.partnerFixed`); the hero can never have `titanic`. `normalizeSetup`, loading a save and random generation all enforce it, and the validator rejects any story condition that tests the hero for it or tests the partner for any other height/build (dead code). It is a real advantage (bigger bonuses, +HP, +20% damage, an *aura* that adds to your intimidate/force/protect checks, and thinking enemies sometimes freeze in front of the partner in a fight; weaker at sneaking and fleeing) and it is part of the plot. Because those conditions are now constants, the validator also reports any always-true branch that would hide later options (`first match wins`).
  Physique gives small hidden nudges to the odds (e.g. broad/muscular: stronger and tougher but worse at hiding; short/slight: better at slipping through gaps) and unlocks extra options from chapter 2 on. `node tools/validate.js` checks every tag used in the story exists.
* **Personalisation ramps up**: chapter 1 uses class options and names; each chapter adds dimensions (traits → fears & the shared memory → flaws & motivations → past choices → everything).
  `node tools/validate.js` prints the measured ramp.
* **Hidden odds**: no dice are shown. Every risky choice has a success chance from class, background, traits, items, your partner's help (scaled by Bond), current conditions and scene modifiers.
  Outcomes are success / partial / failure and **failure always moves the story forward**. Defeat is a setback scene, never game over.
* **Combat** shows up to eight options: your attack and class special, a **second class special**, a **partner command** with a cooldown (class-specific, plus the titan's own *smash* that staggers and splashes), every matching **Opportunity**, a **Finisher** and (when the fight allows it) **Mercy** once a foe is nearly beaten, Guard, a healing draught when hurt, and one option from your traits. Some effects last (bleeding and the like). Enemies telegraph their next move.
* **Hidden Bond** (0–20) between you and your partner: raised or lowered by choices, scales how well your partner fights and helps, gates options and decides the ending.
* **Short-lived consequences** (bruised ribs, dazed, shaken, singed, gloom-touched, frostbitten) fade after ~4 scenes or any rest.
* **Audio**: layered synth music (explore, tavern, tension, combat, boss, sad, victory) cross-fading with the scene, ambience beds per location, 20 synthesised SFX.
  To swap any cue for a real recording, drop a file in `audio/` and list it in `js/audio-files.js`. If it is missing or fails to load, the synth is used.

## How to add scenes

Scenes are plain objects registered with `RPG.addScenes([...], 'storyId')`. A story is declared once with `RPG.defineStory({ id, title, short, blurb, start, endings, chapters, clues, tests })` (see `js/story/meta.js` and `js/story/gallowmere/meta.js`); `tests` tells the playthrough tool where the ending is decided and which forced states must reach which endings. Then run `node tools/validate.js`.
A brand-new story *file* only has to be listed in the `FILES` array in `index.html` (the loader, `tools/load.js`, `build-single.js` and `hosting-test.js` all read that one list). Editing an existing file needs nothing. Rebuild the single file afterwards (`node tools/build-single.js`).

```js
{
  id: 'c2_bridge', ch: 2, bg: 'forest', mus: 'tension', title: 'The Troll Bridge',
  // start: true,              // first scene of a chapter: shows the title card, levels you up, stores a checkpoint
  // onEnter: { hp: -3 },      // effects applied once on entry     // rest: true  // heal + clear conditions
  text: `{player.name} and {partner.name} reach the bridge. {if:class:mage}Your skin prickles: old magic.{else}It looks ordinary.{/if}`,

  a: { label: `Pay the toll.`, to: 'c2_next', s: `The troll nods.`, fx: { bond: 1 } },          // no skill = automatic
  b: [                                                                                          // a slot can be a list of variants:
    { when: 'class:rogue', label: `Slip under the bridge.`,                                      // first variant whose `when` is true wins
      skill: 'sneak', diff: 0.15, mods: [['trait:patient', 0.05]],                              // hidden chance = base + you + partner - diff + mods
      to: 'c2_next', to_f: 'c2_fight',                                                          // `to_s/to_p/to_f` override per outcome tier
      s: `Unseen.`, p: `Seen, but not stopped.`, f: `A hand grabs your ankle.`,                  // outcome text per tier (generic text if omitted)
      fx_s: { flag: 'trolls_unaware' }, fx_f: { hp: -4, cond: 'bruised' } },
    { label: `Argue with the troll.`, skill: 'persuade', diff: 0.2, to: 'c2_next' },            // the LAST variant must have no `when` (the default)
  ],
  c: { label: `Turn back.`, to: 'c2_road' },
  free: {                                                                                       // optional "D" option, keyed by intent
    intimidate: { skill: 'intimidate', diff: 0.3, to: 'c2_next', s: `It flinches.` },           // intents: attack sneak persuade intimidate magic heal flee protect inspect trick
  },
}
```

* **Slots** `a`, `b`, `c` are mandatory; `d` and `e` are optional extra options (A to E). A slot is a list of variants and the first whose `when` is true is shown, so `d` and `e` may be *entirely* conditional (an option that only appears for some characters). A story can demand `minChoices: 4` in `defineStory`, which makes the validator require a default in a-d. **Endings**: `ending: { id, title, tone }` and no choices.
  **Combat**: replace the slots with `combat: { enemies: [{ type: 'cutthroat', hp: 1.2 }], win: 'id', lose: 'id', tactic: [...], spare: {...}, winText, loseText, ... }` (see `ch1.js` `c1_inn_fight`; also `duel`, `survive`, `stopAt`, `partnerDown`, `flee`, `dmgMult` for a per-fight damage factor, and `frac` on an enemy to start it wounded).
  Every entry of `tactic` whose `when` holds is offered as its own once-per-fight *Opportunity*. `spare: { label, text, fx, to }` adds a *Mercy* option that appears when the front enemy is nearly beaten and ends the fight on your terms (the arena story counts these in its *Mercy* counter).
* **Text templates**: `{player.name} {partner.name} {player.they/them/their/theirs/themself/is/has/was/s/es}` (capitalise the last word for sentence starts, e.g. `{partner.They}`),
  `{player.class} {player.bg} {player.height} {player.build} {player.age} {player.voice} {player.fear} {player.motivation} {player.flaw} {player.look} {partner.rel} {partner.met} {partner.sharedMemory}`, and
  `{if:cond}…{elif:cond}…{else}…{/if}`. Quote the free-text fields (`*{partner.sharedMemory}*`); they are flavour, never logic.
* **Conditions**: `class:rogue`, `trait:brave`, `bg:noble`, `height:short|average|tall|towering`, `build:slight|lean|medium|athletic|muscular|broad`, `age:young|adult|seasoned|elder`, `voice:soft|plain|warm|commanding|rasping`, `p.build:titanic` (special, see below), `fear:fire`, `mot:protect`, `flaw:greedy`, `rel:romantic`, `p.class:mage` (partner), `flag:x`, `item:rope`, `cond:bruised`, story counters like `renown>=3` (declared in `defineStory({ counters })`, changed with `fx: { ctr: { renown: 1 } }`), `did:scene_id`,
  `bond>=10`, `hp<40`, `clues>=3`; combine with `&` (and), `|` (or), `!` (not).
* **Effects** (`fx`, `fx_s`, `fx_p`, `fx_f`, `onEnter`, `winFx`…): `bond hp php mp cond pcond cure rest flag unflag item lose log clue` (`log` writes to the journal; `clue: 'key'` grants a clue defined in the story's `clues`, once, with a toast and a journal entry; it also sets the flag `clue_key`).
* **Routing** can depend on state: `to: [['bond>=10', 'end_dawn'], ['', 'end_embers']]` (last entry is the default).
* New classes, traits, items, conditions and enemies live in `js/data.js`. All balance numbers (enemy HP/damage, Bond gain) are in `DATA.TUNING`.

## Putting it online / playing on a phone

**Opening it from a phone's file manager?** Use **`ember-crown-single.html`** (everything in one file). The multi-file `index.html` shows a blank white page there, because Android hands over a lone `content://` file with no folder next to it, so `css/` and `js/` cannot load. The single file also copes with browsers that deny `localStorage` for such pages (the game plays, it just cannot save). It is generated: after changing any source file run `node tools/build-single.js` (`--check` verifies it is current; `tools/single-file-test.js` fails if it is stale).

It is just static files; any static host works. Easiest: drag the `ember-crown` folder onto Netlify Drop (or similar) and open the link on your phone. Notes:

* `index.html` loads its own files through a small loader. If the page is served at `.../ember-crown` **without a trailing slash** (what `cleanUrls` + `trailingSlash:false` hosts such as this repo's Vercel config do), the loader pins `<base>` to that folder so `css/` and `js/` still resolve. Over `file://`, with a trailing slash, or with `/index.html`, it changes nothing. If a file still cannot load, the page shows which one instead of staying blank.
* `node tools/hosting-test.js` checks this against an *emulation* of those rules (not Vercel itself), including a control that proves the old plain `<script>` tags break there.
* iPhones may mute Web Audio when the silent switch is on; I have not verified that on a device.

## Tests

```
node tools/validate.js                 # every story: targets, dead ends, endings, defaults, tags/flags/clues, always-true branches, templates for 48 setups, personalisation ramp (--story <id> for one)
node tools/validate.js --selftest      # injects broken scenes; must FAIL and list each defect (proves the validator works)
node tools/playthrough.js --runs 800   # random + "smart" + caring + selfish bots through the real engine; invariants, ending coverage, combat win-rates (--story <id>|all)
node tools/hosting-test.js             # boots under /ember-crown, /ember-crown/, /index.html and nested paths (emulated cleanUrls host) + a control that must fail
node tools/single-file-test.js         # the one-file build, alone in an empty folder, with and without storage, phone viewport (emulates a file-manager open)
node tools/browser-test.js --shots dir # real Chromium over file://: creation UI, keyboard, typewriter, music switching, mobile layout, audio levels, 0 console errors
```
(`browser-test.js` needs Playwright. The first two need only Node.)

## Honest limitations

* **I could not listen to the audio.** Levels were verified numerically (offline render: finite, no clipping, audible), and music cues were verified to switch with the scene, but whether the music is *pleasant* needs your ears.
* Free-text input is a **keyword/synonym matcher** (with simple negation), not language understanding. Unrecognised input gets an in-world reply and the options again.
* Balance was tuned against scripted bots, not people (random play wins roughly 60-95% of fights, depending on the fight). Tweak `DATA.TUNING` (and per-enemy `hp`/damage in `js/data.js`) if fights feel too hard or easy.
* Tested in Chromium only (desktop and a phone-sized viewport); Firefox/Safari are untested. Without `localStorage` (some private modes) the game plays but cannot save.
* Classic `<script>` tags are used on purpose: Chromium blocks ES modules on `file://`, which would break "open index.html".
