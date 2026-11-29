# Embers of the Hollow Crown

A single-player fantasy choose-your-own-adventure for two characters: you and a partner. Hidden-odds choices, turn-based combat with health bars,
animated backgrounds, procedural music and sound effects. **Everything is generated in code: no images, no audio files, no API keys, no build step.**

## Play

Open **`ember-crown/index.html`** in a browser (double-click is fine; it works from `file://`). Click *Begin your adventure* (that click also starts the audio, as browsers require).

| Input | Action |
|---|---|
| **A / B / C** or **1 / 2 / 3** | choose |
| **D** or **4** | focus the "describe your own action" box (only on scenes that offer it; the hint lists what works) |
| **Space / Enter** | skip the typewriter · continue after an outcome |
| **J** · **Esc** or **M** | journal · menu (settings, chapter checkpoints, save & quit) |

The game autosaves at every scene (browser `localStorage`) and keeps a checkpoint at the start of each chapter. Settings: music/effects volume, mute, text speed.

## What's in it

* **66 scenes, 6 chapters, 5 endings** (*The Lamp Relit*, *Embers Remain*, *Two Roads*, *The Dragonslayer*, *The Hollow Crown*), 9 fights, 14 typed-action moments.
* **Character creation** for you and your partner: name, pronouns, class (Fighter, Rogue, Ranger, Mage, Cleric, Bard), background, **height, build (musculature), age (adults only), voice**, two traits, flaw, fear, motivation, free-text appearance;
  partner adds relationship, how you met and a shared memory. Everything is stored as tags (`class:rogue trait:reckless fear:fire height:tall build:muscular age:elder voice:warm rel:romantic`, partner tags prefixed `p.`).
  **Special partner-only build `titanic`** (biceps the size of heads, quads the size of torsos): only the partner can select or hold it; the hero's form does not offer it, `normalizeSetup` and loading a save strip it from the hero, random generation never picks it, and the validator rejects any story condition that tests it on the hero. It is a real advantage (bigger bonuses, +HP, partner deals +20% damage; weaker at sneaking and fleeing) and unlocks partner-only moments in chapters 2-6. To add another restricted option, give a physique entry `only: 'partner'` in `js/data.js`.
  Physique gives small hidden nudges to the odds (e.g. broad/muscular: stronger and tougher but worse at hiding; short/slight: better at slipping through gaps) and unlocks extra options from chapter 2 on. `node tools/validate.js` checks every tag used in the story exists.
* **Personalisation ramps up**: chapter 1 uses class options and names; each chapter adds dimensions (traits → fears & the shared memory → flaws & motivations → past choices → everything).
  `node tools/validate.js` prints the measured ramp.
* **Hidden odds**: no dice are shown. Every risky choice has a success chance from class, background, traits, items, your partner's help (scaled by Bond), current conditions and scene modifiers.
  Outcomes are success / partial / failure and **failure always moves the story forward**. Defeat is a setback scene, never game over.
* **Hidden Bond** (0–20) between you and your partner: raised or lowered by choices, scales how well your partner fights and helps, gates options and decides the ending.
* **Short-lived consequences** (bruised ribs, dazed, shaken, singed, gloom-touched, frostbitten) fade after ~4 scenes or any rest.
* **Audio**: layered synth music (explore, tavern, tension, combat, boss, sad, victory) cross-fading with the scene, ambience beds per location, 20 synthesised SFX.
  To swap any cue for a real recording, drop a file in `audio/` and list it in `js/audio-files.js`. If it is missing or fails to load, the synth is used.

## How to add scenes

Scenes are plain objects in `js/story/chN.js`, registered with `RPG.addScenes([...])`. Add a chapter title in `js/story/meta.js`. Then run `node tools/validate.js`.
A brand-new story *file* must also be listed in the `FILES` array in `index.html` and in `tools/load.js` (editing an existing chapter file needs neither).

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

* **Slots** `a`, `b`, `c` are mandatory (every scene shows exactly A, B and C). **Endings**: `ending: { id, title, tone }` and no choices. **Combat**: replace `a/b/c` with
  `combat: { enemies: [{ type: 'cutthroat' }], win: 'id', lose: 'id', tactic: {...}, winText, loseText, ... }` (see `ch1.js` `c1_inn_fight`, and options `duel`, `survive`, `stopAt`, `partnerDown`, `flee`).
* **Text templates**: `{player.name} {partner.name} {player.they/them/their/theirs/themself/is/has/was/s/es}` (capitalise the last word for sentence starts, e.g. `{partner.They}`),
  `{player.class} {player.bg} {player.height} {player.build} {player.age} {player.voice} {player.fear} {player.motivation} {player.flaw} {player.look} {partner.rel} {partner.met} {partner.sharedMemory}`, and
  `{if:cond}…{elif:cond}…{else}…{/if}`. Quote the free-text fields (`*{partner.sharedMemory}*`); they are flavour, never logic.
* **Conditions**: `class:rogue`, `trait:brave`, `bg:noble`, `height:short|average|tall|towering`, `build:slight|lean|medium|athletic|muscular|broad`, `age:young|adult|seasoned|elder`, `voice:soft|plain|warm|commanding|rasping`, `p.build:titanic` (special, see below), `fear:fire`, `mot:protect`, `flaw:greedy`, `rel:romantic`, `p.class:mage` (partner), `flag:x`, `item:rope`, `cond:bruised`, `did:scene_id`,
  `bond>=10`, `hp<40`; combine with `&` (and), `|` (or), `!` (not).
* **Effects** (`fx`, `fx_s`, `fx_p`, `fx_f`, `onEnter`, `winFx`…): `bond hp php mp cond pcond cure rest flag unflag item lose log` (`log` writes to the journal).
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
node tools/validate.js                 # story graph: targets, dead ends, endings, defaults, tags/flags, templates for 36 setups, personalisation ramp
node tools/validate.js --selftest      # injects broken scenes; must FAIL and list each defect (proves the validator works)
node tools/playthrough.js --runs 800   # random + "smart" + caring + selfish bots through the real engine; invariants, ending coverage, combat win-rates
node tools/hosting-test.js             # boots under /ember-crown, /ember-crown/, /index.html and nested paths (emulated cleanUrls host) + a control that must fail
node tools/single-file-test.js         # the one-file build, alone in an empty folder, with and without storage, phone viewport (emulates a file-manager open)
node tools/browser-test.js --shots dir # real Chromium over file://: creation UI, keyboard, typewriter, music switching, mobile layout, audio levels, 0 console errors
```
(`browser-test.js` needs Playwright. The first two need only Node.)

## Honest limitations

* **I could not listen to the audio.** Levels were verified numerically (offline render: finite, no clipping, audible), and music cues were verified to switch with the scene, but whether the music is *pleasant* needs your ears.
* Free-text input is a **keyword/synonym matcher** (with simple negation), not language understanding. Unrecognised input gets an in-world reply and the options again.
* Balance was tuned against scripted bots, not people. Tweak `DATA.TUNING` if fights feel too hard or easy.
* Tested in Chromium only (desktop and a phone-sized viewport); Firefox/Safari are untested. Without `localStorage` (some private modes) the game plays but cannot save.
* Classic `<script>` tags are used on purpose: Chromium blocks ES modules on `file://`, which would break "open index.html".
