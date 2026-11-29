/* meta.js — story definitions for the first tale (chapter titles, start scene, test targets).
   Add a chapter title here when you add a chapter. A new story gets its own defineStory call in its own meta file (see story/gallowmere/meta.js). */
(function (g) {
  'use strict';
  const RPG = g.RPG;
  RPG.defineStory({
    id: 'ember',
    title: 'Embers of the Hollow Crown',
    short: 'Hollow Crown',
    blurb: 'High fantasy for two: carry three shards of sunstone to a dying Lamp before the dragon beneath the mountain wakes.',
    start: 'c1_tavern',
    endings: 5,
    chapters: {
      1: { title: 'The Courier of Marrowbrook' },
      2: { title: "The Warden's Errand" },
      3: { title: 'The Underhalls' },
      4: { title: 'The Masque of Lanterns' },
      5: { title: 'The Siege of Highcairn' },
      6: { title: 'The Cinder-Mother' },
    },
    // data for tools/playthrough.js: the scene where the ending is decided, and forced-bond runs that must reach given endings
    tests: {
      bondScene: 'c6_choice',
      lastScenePrefix: 'c6_',
      targets: [
        { name: 'relight, bond high', bond: 17, pick: 0, expect: ['dawn', 'embers'] },
        { name: 'relight, bond mid', bond: 8, pick: 0, expect: ['embers', 'parting', 'dawn'] },
        { name: 'relight, bond very low', bond: 2, pick: 0, expect: ['parting'] },
        { name: 'slay the dragon', bond: 10, pick: 1, expect: ['slayer'] },
        { name: 'take the crown', bond: 10, pick: 2, expect: ['crown'] },
      ],
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
