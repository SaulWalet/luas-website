/* sands/meta.js: second story, an arena adventure. Chapter titles, the story counters shown in the journal, and test targets.
   Every scene offers at least four options (slots a-d each end in a default; slot e is an optional extra), and fights are frequent. */
(function (g) {
  'use strict';
  const RPG = g.RPG;
  RPG.defineStory({
    id: 'sands',
    title: 'The Crimson Sands',
    short: 'Crimson Sands',
    blurb: 'Arena adventure: a glass-domed city, an oath you cannot break, and a crowd that wants a legend. Lots of fights, lots of choices.',
    start: 'k1_gate',
    endings: 5,
    minChoices: 4,
    chapters: {
      1: { title: 'Oath of Sand' },
      2: { title: 'The Rising' },
      3: { title: 'Blood and Favour' },
      4: { title: "The Champion's Road" },
      5: { title: 'The Last Bout' },
    },
    counters: { renown: 'Renown', mercy: 'Mercy', allies: 'Allies' },
    // the final decision scene shapes the ending; each target forces a state there and must land in one of the listed endings
    tests: {
      bondScene: 'k5_choice',
      steer: { k5_vessarin: 0, k5_lost: 0 }, // targeted runs must reach the final choice: never take the early exits (accept the crown, walk away, yield)
      targets: [
        { name: 'shatter the dome, strong rebellion, close bond', bond: 15, ctr: { allies: 4, renown: 4, mercy: 2 }, flags: [], pick: 0, expect: ['liberator'] },
        { name: 'shatter the dome, thin rebellion, close bond', bond: 15, ctr: { allies: 1, renown: 2, mercy: 0 }, flags: [], pick: 0, expect: ['martyr'] },
        { name: 'shatter the dome, alone and estranged', bond: 3, ctr: { allies: 0, renown: 0, mercy: 0 }, flags: [], pick: 0, expect: ['chained'] },
        { name: 'take her place', bond: 10, ctr: { allies: 2, renown: 3, mercy: 0 }, flags: [], pick: 1, expect: ['champion'] },
        { name: 'walk away together', bond: 10, ctr: { allies: 2, renown: 3, mercy: 0 }, flags: [], pick: 2, expect: ['escape'] },
        { name: 'yield', bond: 10, ctr: { allies: 2, renown: 3, mercy: 0 }, flags: [], pick: 3, expect: ['chained'] },
      ],
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
