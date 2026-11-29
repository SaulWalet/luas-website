/* gallowmere/meta.js: second story (a snowbound murder mystery). Chapter titles, the clue list (journal text) and test targets.
   The solution is deliberately not written down here, so reading the code does not spoil the game. */
(function (g) {
  'use strict';
  const RPG = g.RPG;
  RPG.defineStory({
    id: 'gallowmere',
    title: 'The Winter Guests of Gallowmere',
    short: 'Gallowmere',
    blurb: 'A snowbound murder mystery: a closed road, a keep full of strangers, and someone in it who is not what they seem.',
    start: 'g1_road',
    endings: 5,
    chapters: {
      1: { title: 'The Closed Road' },
      2: { title: 'The Cold Larder' },
      3: { title: 'Cold Hands' },
      4: { title: 'The Frozen Tarn' },
      5: { title: 'The Reckoning at Dawn' },
    },
    clues: {
      foxglove: `Marrick died of foxglove, the bitter-sweet smell of the Lady's heart tincture, but in a dose no physician would ever give.`,
      button: `A dark horn button with a pewter ring, torn from a coat and clenched in Marrick's fist.`,
      ice: `The larder door was not barred by strength. Someone poured water into the jamb and let the cold weld it shut. The killer needed no muscle at all.`,
      ledger: `Marrick's private ledger: the winter stores sold off all autumn to the Salt Guild factor, on receipts signed "for the Lady". His last line: "Tell her before the thaw."`,
      stores: `The granary is half empty. The keep will not feed its villagers to spring, whatever the books claim.`,
      vial: `An empty tincture vial from the ice-house, sealed in blue wax. The Lady's own bottles are sealed in green; blue is the surgery's.`,
      witness: `Wenna saw the Doctor in the surgery passage near midnight, carrying a lantern and a kettle.`,
      coat: `The Doctor's grey greatcoat has a button freshly sewn on, in thread that does not match the rest.`,
    },
    // data for tools/playthrough.js: the accusation scene decides the ending; each target forces a state there and must land in one of the listed endings
    tests: {
      bondScene: 'g5_accuse',
      targets: [
        { name: 'accuse Brandt, 6 clues, bond high', bond: 15, clues: 6, flags: ['clue_ice', 'clue_foxglove', 'clue_button', 'clue_vial', 'clue_witness', 'clue_coat'], pick: 0, expect: ['thaw'] },
        { name: 'accuse Brandt, 6 clues, bond low', bond: 3, clues: 6, flags: ['clue_ice', 'clue_foxglove', 'clue_button', 'clue_vial', 'clue_witness', 'clue_coat'], pick: 0, expect: ['verdict'] },
        { name: 'accuse Brandt, 4 clues', bond: 12, clues: 4, flags: ['clue_ice', 'clue_foxglove', 'clue_button', 'clue_ledger'], pick: 0, expect: ['thaw', 'verdict', 'unproven'] },
        { name: 'accuse Brandt, no clues', bond: 12, clues: 0, flags: [], pick: 0, expect: ['unproven'] },
        { name: 'accuse someone else', bond: 10, clues: 3, flags: ['clue_ice', 'clue_foxglove', 'clue_ledger'], pick: 1, expect: ['wrongrope'] },
        { name: 'stay silent, not bribed', bond: 10, clues: 3, flags: ['clue_ice', 'clue_foxglove', 'clue_ledger'], pick: 2, expect: ['unproven', 'silence'] },
        { name: 'stay silent, bribed', bond: 10, clues: 3, flags: ['clue_ice', 'clue_foxglove', 'clue_ledger', 'bribed'], pick: 2, expect: ['silence'] },
      ],
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
