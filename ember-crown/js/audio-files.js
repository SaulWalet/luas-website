/* audio-files.js — OPTIONAL overrides. Everything is synthesised in code by default.
   To use a real recording for any cue, drop the file in ./audio/ and list it here, e.g.
       RPG.audioFiles.music.combat = 'audio/combat.mp3';
       RPG.audioFiles.sfx.hit      = 'audio/hit.wav';
   Anything left null keeps the built-in synth. If a listed file fails to load, the synth is used instead.
   (The paths are only requested if you list them, so a fresh checkout makes no 404 requests.)
   Music cues: explore, tavern, tension, combat, boss, sad, victory.
   SFX cues: click, hit, crit, clash, miss, whoosh, spell, heal, arrow, steps, door, creak, crowd, roar, sting, victory, defeat, drip, bell, pickup. */
(function (g) {
  'use strict';
  const RPG = (g.RPG = g.RPG || {});
  const nul = (names) => names.split(' ').reduce((o, k) => { o[k] = null; return o; }, {});
  RPG.audioFiles = {
    music: nul('explore tavern tension combat boss sad victory'),
    sfx: nul('click hit crit clash miss whoosh spell heal arrow steps door creak crowd roar sting victory defeat drip bell pickup'),
  };
})(typeof window !== 'undefined' ? window : globalThis);
