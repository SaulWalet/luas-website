/* data.js — character options, skills, conditions, items, enemies. Pure data + tiny helpers. */
(function (g) {
  'use strict';
  const RPG = g.RPG;

  const SKILLS = ['force', 'ranged', 'sneak', 'trick', 'persuade', 'intimidate', 'magic', 'heal', 'inspect', 'flee', 'protect', 'endure'];

  const pr = (they, them, their, theirs, themself, is, has, was, s, es, does) => ({ they, them, their, theirs, themself, is, has, was, s, es, does });
  const pronouns = {
    she: Object.assign({ label: 'she / her' }, pr('she', 'her', 'her', 'hers', 'herself', 'is', 'has', 'was', 's', 'es', 'does')),
    he: Object.assign({ label: 'he / him' }, pr('he', 'him', 'his', 'his', 'himself', 'is', 'has', 'was', 's', 'es', 'does')),
    they: Object.assign({ label: 'they / them' }, pr('they', 'them', 'their', 'theirs', 'themself', 'are', 'have', 'were', '', '', 'do')),
  };

  const classes = {
    fighter: {
      name: 'Fighter', blurb: 'Steel and nerve. Holds the line when others break.', hp: 60,
      res: { name: 'Stamina', max: 30, regen: 4 },
      skills: { force: 0.18, protect: 0.12, intimidate: 0.10, endure: 0.12, ranged: 0.03 },
      atk: { label: 'Strike', sub: 'A solid blow', skill: 'force', dmg: [7, 11], lines: ['You cleave into {e}', "Your blade bites through {e}'s guard"] },
      spc: { label: 'Shield Bash', sub: 'Stagger the foe', cost: 8, kind: 'stun', skill: 'force', mult: 0.9, lines: ['You slam your shield into {e}'] },
      spc2: { label: 'Whirlwind', sub: 'Strike every foe', cost: 12, kind: 'dmg', skill: 'force', mult: 1.35, aoeMany: true, lines: ['You spin, blade out, through {e}'] },
      palette: ['#b8453a', '#e8c36a'],
      partner: { cmd: { label: 'Shield wall', sub: 'Cover you both this round', kind: 'wall' }, dmg: [6, 10], lines: ['{p} hammers {e} back with a heavy blow', '{p} cuts hard at {e}'] },
    },
    rogue: {
      name: 'Rogue', blurb: 'Shadows, tricks and the knife in the right place.', hp: 44,
      res: { name: 'Stamina', max: 30, regen: 4 },
      skills: { sneak: 0.18, trick: 0.15, flee: 0.10, ranged: 0.05, inspect: 0.05 },
      atk: { label: 'Quick stab', sub: 'Fast and sly', skill: 'sneak', dmg: [6, 10], lines: ['You slip a blade into {e}', 'You dart in and carve at {e}'] },
      spc: { label: 'Backstab', sub: 'Heavy damage', cost: 8, kind: 'dmg', skill: 'sneak', mult: 1.7, lines: ['You vanish behind {e} and strike true'] },
      spc2: { label: 'Poisoned Edge', sub: 'Hit, then it bleeds', cost: 9, kind: 'dot', skill: 'sneak', mult: 0.9, dot: { dmg: 4, left: 3, text: 'bleeds from the poisoned cut' }, lines: ['You drag a poisoned edge across {e}'] },
      palette: ['#5b4a8a', '#c9b8ff'],
      partner: { cmd: { label: 'Opening strike', sub: 'A cruel hit, and a gap', kind: 'open' }, dmg: [5, 9], lines: ['{p} slips behind {e} and stabs', '{p} darts in, blade flashing at {e}'] },
    },
    ranger: {
      name: 'Ranger', blurb: 'Patient eyes, long bow, trails nobody else can read.', hp: 48,
      res: { name: 'Stamina', max: 30, regen: 4 },
      skills: { ranged: 0.18, inspect: 0.12, sneak: 0.10, endure: 0.08, flee: 0.06 },
      atk: { label: 'Loose an arrow', sub: 'From a distance', skill: 'ranged', dmg: [6, 10], lines: ['Your arrow sinks into {e}', 'You loose a shaft that skims past {e}\'s guard'] },
      spc: { label: 'Aimed Shot', sub: 'Pierces defences', cost: 8, kind: 'pierce', skill: 'ranged', mult: 1.6, lines: ['You breathe out and let fly — straight through {e}\'s defences'] },
      spc2: { label: 'Pinning Shot', sub: 'Nail the foe in place', cost: 8, kind: 'stun', skill: 'ranged', mult: 0.85, stunCh: 0.9, lines: ['Your arrow pins {e} where it stands'] },
      palette: ['#3f7d4a', '#cfe8a8'],
      partner: { cmd: { label: 'Pinning volley', sub: 'Hit and hold it still', kind: 'pin' }, dmg: [5, 9], lines: ['{p} looses an arrow into {e}', "{p}'s bowstring sings; {e} staggers"] },
    },
    mage: {
      name: 'Mage', blurb: 'Fragile, brilliant, and very hard to ignore.', hp: 38,
      res: { name: 'Mana', max: 30, regen: 3 },
      skills: { magic: 0.20, inspect: 0.10, trick: 0.05, endure: 0.02 },
      atk: { label: 'Arcane bolt', sub: 'Reliable magic', skill: 'magic', dmg: [6, 10], lines: ['A bolt of pale light strikes {e}', 'You hurl a spark that cracks against {e}'] },
      spc: { label: 'Firebolt', sub: 'Heavy fire damage', cost: 9, kind: 'dmg', skill: 'magic', mult: 1.9, aoeMany: true, lines: ['Fire roars from your palm into {e}'] },
      spc2: { label: 'Frost Lance', sub: 'Pierces and slows', cost: 10, kind: 'pierce', skill: 'magic', mult: 1.25, stunCh: 0.8, lines: ['A lance of frost punches through {e}'] },
      palette: ['#3a6cc4', '#a8d4ff'],
      partner: { cmd: { label: 'Chain bolt', sub: 'Lightning through every foe', kind: 'chain' }, dmg: [6, 11], lines: ['{p} flings a crackling bolt at {e}', '{p} snaps a word of power; {e} reels'] },
    },
    cleric: {
      name: 'Cleric', blurb: 'Faith made practical: light, mending and a stout mace.', hp: 52,
      res: { name: 'Mana', max: 30, regen: 3 },
      skills: { heal: 0.20, protect: 0.12, magic: 0.08, endure: 0.10, persuade: 0.05 },
      atk: { label: 'Smite', sub: 'Mace and prayer', skill: 'force', dmg: [6, 10], lines: ['Your mace rings against {e}', 'Light flares along your mace as it strikes {e}'] },
      spc: { label: 'Healing Light', sub: 'Mends you both', cost: 9, kind: 'heal', skill: 'heal', lines: ['Warm light pours over the party'] },
      spc2: { label: 'Holy Smite', sub: 'Searing light; worse for the dead', cost: 10, kind: 'dmg', skill: 'force', mult: 1.7, vsUndead: 1.5, lines: ['Radiance bursts from your mace into {e}'] },
      palette: ['#d9a93a', '#fff3c2'],
      partner: { cmd: { label: 'Blessing', sub: 'Heal you both, strengthen blows', kind: 'bless' }, dmg: [5, 8], lines: ['{p} brings a mace down on {e}', '{p} calls down a flicker of light on {e}'] },
    },
    bard: {
      name: 'Bard', blurb: 'Words, wit and a rapier for when the words run out.', hp: 44,
      res: { name: 'Mana', max: 30, regen: 3 },
      skills: { persuade: 0.18, trick: 0.12, intimidate: 0.06, inspect: 0.06, magic: 0.04 },
      atk: { label: 'Rapier thrust', sub: 'Clever steel', skill: 'trick', dmg: [5, 9], lines: ['You lunge, rapier flashing, at {e}', 'You feint high and strike low at {e}'] },
      spc: { label: 'Rallying Verse', sub: 'Strengthens allies, weakens foes', cost: 8, kind: 'buff', skill: 'persuade', lines: ['You sing a bar of defiance and the room seems to straighten'] },
      spc2: { label: 'Cutting Words', sub: 'Rattle the foe and open it up', cost: 7, kind: 'debuff', skill: 'persuade', lines: ['You find the one insult {e} cannot ignore'] },
      palette: ['#b4468e', '#ffd0ec'],
      partner: { cmd: { label: 'Rousing song', sub: 'Strengthen allies, weaken foes', kind: 'song' }, dmg: [4, 7], lines: ['{p} jabs at {e} with a dagger', '{p} mocks {e} and strikes while it fumes'] },
    },
  };

  const backgrounds = {
    soldier: { name: 'Soldier', phrase: 'soldier', blurb: 'Drilled, disciplined, scarred.', skills: { force: 0.06, protect: 0.06, endure: 0.06 } },
    orphan: { name: 'Street Orphan', phrase: 'street orphan', blurb: 'Raised by alleys. Knows every way out.', skills: { sneak: 0.06, trick: 0.07, flee: 0.05 } },
    noble: { name: 'Noble', phrase: 'noble', blurb: 'Fine manners, finer enemies.', skills: { persuade: 0.08, intimidate: 0.04 } },
    scholar: { name: 'Scholar', phrase: 'scholar', blurb: 'Reads everything, forgets nothing.', skills: { inspect: 0.08, magic: 0.05 } },
    hunter: { name: 'Hunter', phrase: 'hunter', blurb: 'Tracks, traps and silent waiting.', skills: { ranged: 0.07, sneak: 0.04, inspect: 0.04, endure: 0.03 } },
    acolyte: { name: 'Acolyte', phrase: 'temple acolyte', blurb: 'Raised in prayer, trained in mercy.', skills: { heal: 0.07, endure: 0.04, persuade: 0.03 } },
  };

  const T = (name, blurb, skills) => ({ name, blurb, skills });
  const traits = {
    brave: T('Brave', 'Steps toward danger.', { protect: 0.06, intimidate: 0.04, flee: -0.04 }),
    reckless: T('Reckless', 'Acts first, bleeds later.', { force: 0.05, protect: 0.03, sneak: -0.08 }),
    kind: T('Kind', 'Cannot walk past suffering.', { heal: 0.06, persuade: 0.04, intimidate: -0.04 }),
    cunning: T('Cunning', 'Always has a second plan.', { trick: 0.08, persuade: 0.03 }),
    sarcastic: T('Sarcastic', 'Wit as a weapon.', { trick: 0.03, intimidate: 0.03, persuade: -0.03 }),
    honorable: T('Honorable', 'A promise is a promise.', { persuade: 0.04, protect: 0.04, trick: -0.06 }),
    curious: T('Curious', 'Must know what is behind the door.', { inspect: 0.08, magic: 0.03 }),
    hotheaded: T('Hot-headed', 'Temper like dry kindling.', { force: 0.05, sneak: -0.06, persuade: -0.04 }),
    patient: T('Patient', 'Waits for the right moment.', { sneak: 0.06, ranged: 0.05, inspect: 0.03 }),
    charming: T('Charming', 'Doors open, drinks arrive.', { persuade: 0.09, trick: 0.03 }),
    stoic: T('Stoic', 'Pain is just weather.', { endure: 0.08, intimidate: 0.03, persuade: -0.02 }),
    cheerful: T('Cheerful', 'Light in a dark room.', { persuade: 0.03, endure: 0.03, heal: 0.02 }),
  };

  const flaws = {
    proud: { name: 'Pride', phrase: 'pride' },
    greedy: { name: 'Greed', phrase: 'greed' },
    stubborn: { name: 'Stubbornness', phrase: 'stubbornness' },
    distrustful: { name: 'Distrust', phrase: 'distrust' },
    secretive: { name: 'Secretiveness', phrase: 'secretiveness' },
    vengeful: { name: 'Vengefulness', phrase: 'vengefulness' },
    vain: { name: 'Vanity', phrase: 'vanity' },
    naive: { name: 'Naivety', phrase: 'naivety' },
  };
  const fears = {
    fire: { name: 'Fire', phrase: 'fire' },
    darkness: { name: 'The dark', phrase: 'the dark' },
    water: { name: 'Deep water', phrase: 'deep water' },
    heights: { name: 'Heights', phrase: 'great heights' },
    alone: { name: 'Being alone', phrase: 'being left alone' },
    betrayal: { name: 'Betrayal', phrase: 'betrayal' },
    undead: { name: 'The restless dead', phrase: 'the restless dead' },
    failure: { name: 'Failing someone', phrase: 'failing the people who trust you' },
  };
  const motives = {
    protect: { name: 'Protect the helpless', phrase: 'protect those who cannot protect themselves' },
    glory: { name: 'Win glory', phrase: 'be remembered in song' },
    wealth: { name: 'Earn a fortune', phrase: 'never go hungry or poor again' },
    knowledge: { name: 'Uncover the truth', phrase: 'uncover what the world hides' },
    redemption: { name: 'Atone for the past', phrase: 'make up for an old mistake' },
    justice: { name: 'Bring justice', phrase: 'see wrongdoers answer for their deeds' },
    freedom: { name: 'Be free', phrase: 'answer to no master' },
    revenge: { name: 'Settle a score', phrase: 'settle an old score' },
  };
  const rels = {
    romantic: { name: 'Romantic partner', phrase: 'partner', bond: 2 },
    friend: { name: 'Best friend', phrase: 'best friend', bond: 2 },
    sibling: { name: 'Sibling', phrase: 'sibling', bond: 1 },
    sworn: { name: 'Sworn companion', phrase: 'sworn companion', bond: 3 },
  };
  const mets = {
    storm: { name: 'Sheltered from a storm', phrase: 'sheltered together in a roadside shrine during a storm', bond: 0 },
    rescue: { name: 'Pulled each other from a river', phrase: 'dragged each other out of the same flooded river', bond: 1 },
    rivals: { name: 'Rivals who became friends', phrase: 'competed for the same prize and ended up sharing it', bond: 0 },
    market: { name: 'A market misunderstanding', phrase: 'were nearly arrested together over a market-stall misunderstanding', bond: 0 },
    master: { name: 'Trained under the same master', phrase: 'trained under the same impossible master', bond: 0 },
    war: { name: 'Survived the same battle', phrase: 'survived the same bloody battle and refused to leave each other behind', bond: 1 },
  };

  /* Physique: height, build (musculature), age (adults only), voice. Each is a tag (height:tall, build:muscular, age:elder, voice:warm; partner = p.*),
     gives small hidden nudges to the odds, and `hp` shifts starting health a little. They also unlock options and lines in chapters 2-6. */
  const B = (name, phrase, blurb, skills, hp) => ({ name, phrase, blurb, skills: skills || {}, hp: hp || 0 });
  const heights = {
    short: B('Short', 'short', 'Small enough to be overlooked, and to fit where others cannot.', { sneak: 0.03, trick: 0.02, intimidate: -0.04 }),
    average: B('Average', 'average-height', 'Nothing about you stands out in a crowd.'),
    tall: B('Tall', 'tall', 'You look over most heads. Guards notice you first.', { intimidate: 0.03, sneak: -0.02 }),
    towering: B('Towering', 'towering', 'Doorframes are your enemy.', { intimidate: 0.05, force: 0.02, sneak: -0.05 }),
  };
  heights.towering.aura = { intimidate: 0.05, sneak: -0.04 }; // presence: how the partner's size shifts the PLAYER's checks (a partner this tall cannot hide)
  const builds = {
    slight: B('Slight', 'slight', 'Light on your feet, easy to knock down.', { sneak: 0.04, flee: 0.03, force: -0.04, endure: -0.04, protect: -0.02 }, -2),
    lean: B('Lean', 'lean', 'Wiry and quick.', { flee: 0.03, sneak: 0.02 }, -1),
    medium: B('Medium', 'medium-built', 'An ordinary frame.'),
    athletic: B('Athletic', 'athletic', 'Strong and agile in equal measure.', { flee: 0.03, force: 0.02, endure: 0.02 }, 1),
    muscular: B('Muscular', 'muscular', 'Built to lift, shove and hold.', { force: 0.05, intimidate: 0.03, endure: 0.03, protect: 0.02, sneak: -0.03 }, 2),
    broad: B('Broad', 'broad-shouldered', 'A wall of a person. Hard to move, hard to hide.', { force: 0.03, endure: 0.05, protect: 0.04, flee: -0.04, sneak: -0.05 }, 3),
    titanic: B('Titanic', 'titanically muscled', 'Biceps the size of heads, quads the size of torsos. Only your partner can be built like this.', { force: 0.1, intimidate: 0.06, endure: 0.06, protect: 0.05, sneak: -0.08, flee: -0.06 }, 5),
  };
  builds.titanic.only = 'partner'; // special option: selectable and storable ONLY on the partner (enforced in fillChar, the UI and the validator)
  builds.titanic.dmg = 1.2;
  builds.titanic.smash = { label: 'Let {p} smash it', sub: 'A huge blow that staggers; splashes to a second foe' };  // a partner command only the titanic build has
  builds.titanic.aura = { intimidate: 0.05, force: 0.04, protect: 0.04, sneak: -0.04 };         // the partner also hits 20% harder in fights
  const ages = {
    young: B('Young', 'young', 'A young adult: quick, bold, not yet wise.', { flee: 0.02, endure: 0.02, persuade: -0.02, inspect: -0.02 }),
    adult: B('Adult', 'adult', 'In your prime.'),
    seasoned: B('Seasoned', 'middle-aged', 'Middle-aged. You have seen a few things.', { inspect: 0.03, persuade: 0.02, flee: -0.02 }),
    elder: B('Elder', 'elderly', 'Old, and still here. Wiser, slower, stubborn as stone.', { inspect: 0.04, persuade: 0.04, magic: 0.02, force: -0.04, flee: -0.04, endure: -0.03 }, -2),
  };
  const voices = {
    soft: B('Soft-spoken', 'soft', 'People lean in to hear you.', { persuade: 0.02, sneak: 0.02, intimidate: -0.03 }),
    plain: B('Plain', 'plain', 'An ordinary speaking voice.'),
    warm: B('Warm', 'warm', 'Easy to trust and easy to listen to.', { persuade: 0.04, heal: 0.02 }),
    commanding: B('Commanding', 'commanding', 'Rooms go quiet when you speak.', { intimidate: 0.04, persuade: 0.02 }),
    rasping: B('Rasping', 'rasping', 'Gravel and smoke. Unsettling.', { intimidate: 0.03, persuade: -0.02 }),
  };
  const bodyTables = { height: heights, build: builds, age: ages, voice: voices };
  /* The partner is ALWAYS this tall and strong (locked in the creation screen and enforced in fillChar / on load). Clear this object to make them freely choosable again. */
  const partnerFixed = { height: 'towering', build: 'titanic' };

  const conds = {
    bruised: { name: 'Bruised ribs', desc: 'Lower odds on agile actions.', skills: ['sneak', 'flee', 'force', 'trick'], pen: 0.12, left: 4 },
    dazed: { name: 'Dazed', desc: 'Lower odds on spells and careful work.', skills: ['magic', 'inspect', 'ranged'], pen: 0.12, left: 4 },
    shaken: { name: 'Shaken nerves', desc: 'Lower odds on social actions.', skills: ['persuade', 'intimidate', 'trick'], pen: 0.12, left: 4 },
    burned: { name: 'Singed', desc: 'Lower odds on holding steady.', skills: ['endure', 'protect', 'heal'], pen: 0.1, left: 4 },
    gloom: { name: 'Gloom-touched', desc: 'Lower odds on magic and healing.', skills: ['magic', 'heal', 'inspect'], pen: 0.12, left: 4 },
    frostbitten: { name: 'Frostbitten fingers', desc: 'Lower odds on delicate work and shooting.', skills: ['ranged', 'trick', 'sneak', 'magic'], pen: 0.1, left: 4 },
  };

  const items = {
    potion: { name: 'Healing draught', desc: 'Heals you in a fight.' },
    rope: { name: 'Silk rope', desc: 'Helps with escapes and climbs.', bonus: { flee: 0.07, sneak: 0.03 } },
    lockpicks: { name: 'Lockpicks', desc: 'Helps with locks and sneaking.', bonus: { trick: 0.09, sneak: 0.03 } },
    lantern: { name: 'Hooded lantern', desc: 'Helps you see what matters.', bonus: { inspect: 0.05 } },
    charm: { name: "Pell's lantern-charm", desc: 'A warm weight against fear and cold.', bonus: { endure: 0.06, protect: 0.04 } },
    map: { name: 'Abbey map', desc: 'Old Lamplighter diagrams.', bonus: { inspect: 0.05 } },
    silvered: { name: 'Silvered blade', desc: 'Bites the restless dead.', bonus: { force: 0.04 } },
    mask: { name: 'Masquerade mask', desc: 'A face that is not yours.', bonus: { persuade: 0.04, sneak: 0.03 } },
    signet: { name: "Tamsin's signet", desc: 'The Warden of Highcairn vouches for you.', bonus: { persuade: 0.04 } },
    shard1: { name: 'Sunstone shard (I)', desc: 'Warm to the touch.', key: true },
    shard2: { name: 'Sunstone shard (II)', desc: 'Pulses faintly in the dark.', key: true },
    shard3: { name: 'Sunstone shard (III)', desc: 'The brightest of the three.', key: true },
  };

  const E = (o) => o;
  const enemies = {
    cutthroat: E({ name: 'Ashen Cutthroat', hp: 22, def: 0.04, icon: 'bandit', mind: true, moves: [
      { v: 'slashes at', d: [4, 7], w: 3, tell: 'A cutthroat sets his feet, blade low and ready.' },
      { v: 'lunges at', d: [5, 8], w: 2, tell: 'A cutthroat coils for a thrust.' },
      { v: 'hurls a stool at', d: [3, 5], w: 1, cond: { id: 'dazed', ch: 0.35 }, tell: 'A cutthroat eyes the nearest stool.' },
    ] }),
    duelist: E({ name: 'Corvin Lark', hp: 46, def: 0.12, icon: 'duelist', mind: true, moves: [
      { v: 'darts a thrust at', d: [4, 7], w: 3, tell: 'Corvin bounces on his toes, rapier weaving.' },
      { v: 'feints and cuts at', d: [5, 9], w: 2, tell: "Corvin's eyes flick left. He means to feint right." },
      { v: 'flicks a fistful of grit at', d: [2, 4], w: 1, cond: { id: 'dazed', ch: 0.5 }, tell: 'Corvin scoops something from the roof tiles.' },
    ] }),
    skeleton: E({ name: 'Lamplighter Bones', hp: 20, def: 0, icon: 'skull', mind: false, moves: [
      { v: 'rakes at', d: [4, 7], w: 3, tell: 'A skeleton hauls its rusted lamp-hook back.' },
      { v: 'swings a lamp-hook at', d: [5, 8], w: 2, tell: 'Bones creak as a skeleton winds up a heavy swing.' },
    ] }),
    shade: E({ name: 'Gloom Shade', hp: 42, def: 0.1, icon: 'shade', mind: false, moves: [
      { v: 'rakes icy fingers across', d: [5, 8], w: 3, cond: { id: 'gloom', ch: 0.35 }, tell: 'The shade stretches, thin and hungry.' },
      { v: 'smothers', d: [4, 6], aoe: true, w: 2, tell: 'The shade swells, swallowing the lamplight.' },
    ] }),
    golem: E({ name: 'Stone Warden', hp: 62, def: 0.08, icon: 'golem', mind: false, moves: [
      { v: 'slams a fist into', d: [8, 12], w: 3, tell: 'The Stone Warden lifts both fists.' },
      { v: 'sweeps its arm through', d: [5, 8], aoe: true, w: 2, tell: "The Warden's arm drags back, wide and low." },
    ] }),
    guard: E({ name: 'Veldmere Guard', hp: 26, def: 0.06, icon: 'knight', mind: true, moves: [
      { v: 'thrusts a halberd at', d: [5, 8], w: 3, tell: 'A guard levels his halberd.' },
      { v: 'bashes with a shield at', d: [4, 7], w: 2, cond: { id: 'dazed', ch: 0.3 }, tell: 'A guard raises his shield like a hammer.' },
    ] }),
    ash_soldier: E({ name: 'Ashen Soldier', hp: 26, def: 0.06, icon: 'bandit', mind: true, moves: [
      { v: 'drives a spear at', d: [5, 8], w: 3, tell: 'An ashen soldier sets his spear.' },
      { v: 'hacks at', d: [5, 9], w: 2, tell: 'An ashen soldier hefts a notched axe.' },
    ] }),
    brute: E({ name: 'Ashen Brute', hp: 72, def: 0.06, icon: 'brute', mind: true, moves: [
      { v: 'brings a maul down on', d: [9, 14], w: 3, tell: 'The brute hauls his maul overhead.' },
      { v: 'shoulder-charges', d: [6, 9], w: 2, cond: { id: 'bruised', ch: 0.5 }, tell: 'The brute lowers a shoulder and charges.' },
    ] }),
    voss: E({ name: 'Seneschal Voss', hp: 100, def: 0.1, icon: 'voss', mind: true, moves: [
      { v: 'lashes ash-whips across', d: [7, 11], w: 3, tell: 'Voss spins a whip of living ash.' },
      { v: 'hurls a bolt of cinders at', d: [6, 10], w: 2, cond: { id: 'burned', ch: 0.4 }, tell: "Cinders gather in Voss's palm." },
    ], phases: [{ at: 0.5, text: 'Voss rips his veil away. His face is cracked like dry earth, glowing at the seams.', moves: [
      { v: 'brands with a white-hot palm', d: [8, 13], w: 3, tell: "Voss's hand blazes white." },
      { v: 'unleashes a ring of fire through', d: [6, 9], aoe: true, w: 2, cond: { id: 'burned', ch: 0.4 }, tell: 'The air around Voss ripples with heat.' },
    ] }] }),
    // ---- second story: the Crimson Sands (arena) ----
    slaver: E({ name: 'Slaver', hp: 24, def: 0.05, icon: 'bandit', mind: true, moves: [
      { v: 'cracks a weighted club across', d: [4, 7], w: 3, tell: 'A slaver swings a weighted club.' },
      { v: 'whirls a weighted net at', d: [3, 6], w: 2, cond: { id: 'dazed', ch: 0.35 }, tell: 'A slaver whirls a weighted net.' },
    ] }),
    slaver_captain: E({ name: 'Slaver Captain Rusk', hp: 52, def: 0.1, icon: 'knight', mind: true, moves: [
      { v: 'hammers a notched blade into', d: [6, 10], w: 3, tell: 'Rusk sets his stance and grins.' },
      { v: 'slams a gauntlet into', d: [4, 7], w: 2, cond: { id: 'bruised', ch: 0.4 }, tell: 'Rusk winds up a gauntleted fist.' },
    ] }),
    pit_dog: E({ name: 'Pit Dog', hp: 20, def: 0.03, icon: 'wolf', moves: [
      { v: 'tears at', d: [4, 7], w: 3, tell: 'A pit dog crouches, scarred jaws open.' },
      { v: 'hurls itself at', d: [5, 8], w: 2, cond: { id: 'bruised', ch: 0.3 }, tell: 'A pit dog coils to leap.' },
    ] }),
    ironblood: E({ name: 'Ironblood Veteran', hp: 42, def: 0.1, icon: 'duelist', mind: true, moves: [
      { v: 'cuts a heavy short-sword at', d: [5, 9], w: 3, tell: 'The veteran rolls a shoulder, unhurried.' },
      { v: 'rams a shield into', d: [4, 7], w: 2, cond: { id: 'dazed', ch: 0.4 }, tell: 'The veteran braces his shield.' },
    ] }),
    tazim: E({ name: 'Tazim the Retiarius', hp: 54, def: 0.1, icon: 'duelist', mind: true, moves: [
      { v: 'whips a weighted net over', d: [3, 6], w: 3, cond: { id: 'dazed', ch: 0.5 }, tell: 'Tazim shakes out his net with a flourish.' },
      { v: 'jabs a trident at', d: [6, 10], w: 3, tell: 'Tazim lowers the trident, smiling.' },
    ], phases: [{ at: 0.5, text: "Tazim flings his net aside. 'Enough games!' he laughs, and takes the trident in both hands.", moves: [
      { v: 'drives the trident at', d: [8, 12], w: 3, tell: 'Tazim stops playing.' },
      { v: 'sweeps the trident-haft across', d: [5, 8], w: 2, cond: { id: 'bruised', ch: 0.4 }, tell: 'Tazim spins the trident low.' },
    ] }] }),
    sand_lion: E({ name: 'Sand Lion', hp: 44, def: 0.06, icon: 'wolf', moves: [
      { v: 'rakes claws across', d: [6, 10], w: 3, tell: 'The lion drops its shoulders, tail lashing.' },
      { v: 'pounces on', d: [7, 11], w: 2, cond: { id: 'bruised', ch: 0.5 }, tell: 'The lion gathers itself to spring.' },
    ] }),
    war_bear: E({ name: 'War-Bear', hp: 70, def: 0.08, icon: 'brute', moves: [
      { v: 'mauls', d: [8, 12], w: 3, cond: { id: 'bruised', ch: 0.4 }, tell: 'The bear rears onto its hind legs.' },
      { v: 'charges into', d: [6, 10], w: 2, tell: 'The bear lowers its head and scrapes the sand.' },
    ] }),
    scorpion: E({ name: 'Giant Scorpion', hp: 58, def: 0.14, icon: 'scorpion', moves: [
      { v: 'snaps a great claw at', d: [6, 9], w: 3, tell: 'The scorpion raises both claws.' },
      { v: 'drives its stinger into', d: [5, 8], w: 2, cond: { id: 'dazed', ch: 0.5 }, tell: "The tail arches high over the scorpion's back." },
    ] }),
    minotaur: E({ name: 'The Minotaur', hp: 105, def: 0.08, icon: 'brute', moves: [
      { v: 'gores', d: [9, 14], w: 3, cond: { id: 'bruised', ch: 0.5 }, tell: 'The Minotaur paws the sand and lowers its horns.' },
      { v: 'stamps the whole arena under', d: [6, 10], aoe: true, w: 2, tell: 'The Minotaur rears and the sand shivers.' },
    ], phases: [{ at: 0.4, text: 'The Minotaur bellows, one horn cracked, and stops being a performance.', moves: [
      { v: 'tramples', d: [11, 16], w: 3, cond: { id: 'bruised', ch: 0.6 }, tell: 'The Minotaur charges blindly.' },
      { v: 'stamps in a frenzy over', d: [7, 11], aoe: true, w: 2, tell: 'The Minotaur stamps in a frenzy.' },
    ] }] }),
    tamer: E({ name: 'Sheva the Beast-Tamer', hp: 46, def: 0.08, icon: 'duelist', mind: true, moves: [
      { v: 'cracks a barbed whip across', d: [5, 8], w: 3, cond: { id: 'bruised', ch: 0.3 }, tell: 'Sheva coils her whip, eyes on you.' },
      { v: 'flings a vial of stinging musk at', d: [4, 7], aoe: true, w: 1, cond: { id: 'dazed', ch: 0.5 }, tell: 'Sheva uncorks a vial and grins.' },
    ] }),
    drake: E({ name: 'Ash Drake', hp: 115, def: 0.1, icon: 'dragon', moves: [
      { v: 'breathes a sheet of fire over', d: [6, 10], aoe: true, w: 2, cond: { id: 'burned', ch: 0.5 }, tell: 'The drake swells its throat, glowing.' },
      { v: 'whips its tail into', d: [8, 12], w: 3, tell: "The drake's tail coils." },
      { v: 'bites down on', d: [9, 13], w: 2, tell: 'The drake snaps its jaws.' },
    ], phases: [{ at: 0.4, text: 'The drake beats its wings, its chain snapped, and every spectator in the lowest tier remembers an urgent errand.', moves: [
      { v: 'engulfs in a roaring cone of fire', d: [8, 12], aoe: true, w: 2, cond: { id: 'burned', ch: 0.6 }, tell: 'The drake rears, throat blazing white.' },
      { v: 'rakes with both forelegs', d: [10, 14], w: 3, tell: 'The drake rears up.' },
    ] }] }),
    arena_guard: E({ name: "Archon's Guard", hp: 30, def: 0.08, icon: 'knight', mind: true, moves: [
      { v: 'thrusts a gilded spear at', d: [5, 8], w: 3, tell: 'A guard levels a gilded spear.' },
      { v: 'bashes with a gilded shield', d: [4, 7], w: 2, cond: { id: 'dazed', ch: 0.35 }, tell: 'A guard raises a gilded shield.' },
    ] }),
    elite_guard: E({ name: 'Sun-Guard Elite', hp: 50, def: 0.12, icon: 'knight', mind: true, moves: [
      { v: 'cuts a curved sun-blade at', d: [7, 11], w: 3, tell: 'The elite guard turns her blade to catch the light.' },
      { v: 'slams a tower shield into', d: [5, 8], w: 2, cond: { id: 'bruised', ch: 0.4 }, tell: 'The elite guard sets her shield.' },
    ] }),
    kor: E({ name: 'Kor the Undefeated', hp: 78, def: 0.12, icon: 'knight', mind: true, moves: [
      { v: 'swings a two-handed blade through', d: [8, 13], w: 3, tell: 'Kor settles his weight, patient as a wall.' },
      { v: 'shoulders into', d: [5, 8], w: 2, cond: { id: 'bruised', ch: 0.5 }, tell: 'Kor drops his shoulder.' },
    ], phases: [{ at: 0.5, text: "Kor spits blood and laughs. 'Finally!' he roars, and throws away his shield.", moves: [
      { v: 'hacks wildly at', d: [10, 15], w: 3, tell: 'Kor stops guarding and starts swinging.' },
      { v: 'roars and charges into', d: [7, 11], w: 2, cond: { id: 'dazed', ch: 0.4 }, tell: 'Kor lowers his head and runs.' },
    ] }] }),
    keth: E({ name: 'Dominus Keth', hp: 66, def: 0.1, icon: 'duelist', mind: true, moves: [
      { v: 'cracks a jewelled whip across', d: [6, 10], w: 3, cond: { id: 'bruised', ch: 0.4 }, tell: 'Keth flicks his wrist, whip hissing.' },
      { v: 'slashes with a hidden dagger at', d: [7, 11], w: 2, tell: "Keth's other hand drifts toward his belt." },
    ] }),
    sunpriest: E({ name: 'Sun-Priest', hp: 38, def: 0.05, icon: 'doctor', mind: true, moves: [
      { v: 'hurls a bolt of sun-fire at', d: [5, 8], w: 3, cond: { id: 'burned', ch: 0.4 }, tell: 'A priest raises a glowing sun-disc.' },
      { v: 'calls a blinding flare over', d: [4, 7], aoe: true, w: 2, cond: { id: 'dazed', ch: 0.4 }, tell: 'A priest chants; the light brightens painfully.' },
    ] }),
    colossus: E({ name: 'Sun-Glass Colossus', hp: 84, def: 0.1, icon: 'golem', moves: [
      { v: 'brings a faceted fist down on', d: [9, 13], w: 3, tell: 'The Colossus raises a glittering fist.' },
      { v: 'focuses a beam of light across', d: [6, 9], aoe: true, w: 2, cond: { id: 'burned', ch: 0.5 }, tell: 'The Colossus tilts, catching the sun.' },
    ] }),
    archon: E({ name: 'Archon Vessarin', hp: 165, def: 0.1, icon: 'voss', mind: true, moves: [
      { v: 'strikes with a lance of sunlight at', d: [8, 12], w: 3, tell: 'The Archon lifts one hand and the sky answers.' },
      { v: 'calls a radiant nova over', d: [6, 10], aoe: true, w: 2, cond: { id: 'burned', ch: 0.4 }, tell: 'Light gathers around the Archon like a held breath.' },
    ], phases: [
      { at: 0.66, text: "'You are very strong,' says the Archon, and for the first time the voice is not amused. The dome overhead begins to blaze.", moves: [
        { v: 'hurls a spear of white fire at', d: [9, 13], w: 3, tell: 'The Archon draws the dome-light into a spear.' },
        { v: 'sweeps a wall of radiance over', d: [7, 11], aoe: true, w: 2, cond: { id: 'burned', ch: 0.5 }, tell: 'The whole dome turns white.' } ] },
      { at: 0.33, text: "The Archon's skin cracks like glaze. Beneath it, something that was never human burns without a flame. 'ENOUGH,' says the sun.", moves: [
        { v: 'rains burning light on', d: [10, 15], w: 3, tell: 'The Archon stops being careful.' },
        { v: 'detonates the dome around', d: [8, 12], aoe: true, w: 2, cond: { id: 'burned', ch: 0.6 }, tell: 'The air hums with unbearable light.' } ] },
    ] }),
    auroth: E({ name: 'Auroth, the Cinder-Mother', hp: 240, def: 0.12, icon: 'dragon', mind: false, boss: true, moves: [
      { v: 'rakes with obsidian claws at', d: [9, 14], w: 3, tell: 'Auroth rears back, claws spread wide.' },
      { v: 'sweeps her tail through', d: [6, 10], aoe: true, w: 2, tell: "Auroth's tail coils behind her like a drawn bow." },
      { v: 'breathes a river of fire over', d: [9, 13], aoe: true, w: 2, cond: { id: 'burned', ch: 0.5 }, tell: "The air around Auroth's jaws shimmers white. A breath is coming." },
    ], phases: [
      { at: 0.75, text: 'Auroth bellows and the cavern answers. Her wings snap open and the heat doubles.' },
      { at: 0.35, text: 'Cracks of molten light race through her scales. She is no longer fighting you. She is fighting the Crown.', moves: [
        { v: 'rakes with obsidian claws at', d: [10, 15], w: 3, tell: 'Auroth thrashes, claws tearing at the stone.' },
        { v: 'breathes a river of fire over', d: [9, 14], aoe: true, w: 3, cond: { id: 'burned', ch: 0.5 }, tell: 'Fire boils behind her teeth.' },
      ] },
    ] }),
  };

  /* default one-liners when a risky choice has no authored outcome text: [success, partial, failure] */
  const generic = {
    force: ['Your strength carries it.', 'It works, but it costs you a bruise.', 'The effort backfires badly.'],
    ranged: ['Your aim is true.', 'The shot lands, though not cleanly.', 'The shot goes wide.'],
    sneak: ['Not a soul notices you.', 'You slip through, but something stirs behind you.', 'A misstep gives you away.'],
    trick: ['The ruse works perfectly.', 'The trick half-works.', 'The deception falls flat.'],
    persuade: ['They listen, and they agree.', 'They bend, but only a little.', 'They will not be moved.'],
    intimidate: ['One hard look settles it.', 'They flinch, but hold their ground.', 'Your threat rings hollow.'],
    magic: ['The power answers cleanly.', 'The spell answers, but frays at the edges.', 'The magic sputters and fails.'],
    heal: ['Your hands are steady and sure.', 'It helps, a little.', 'Nothing you try seems to take.'],
    inspect: ['Every detail clicks into place.', 'You see enough to act on.', 'You miss what matters.'],
    flee: ['You break away clean.', 'You escape, bruised and breathless.', 'You stumble, and the chase tightens.'],
    protect: ['You put yourself exactly where you are needed.', 'You shield them, though it costs you.', 'You are a heartbeat too slow.'],
    endure: ['You grit your teeth and push through.', 'You make it, but it takes a toll.', 'Your strength gives out.'],
  };
  const skillSfx = { force: 'clash', ranged: 'arrow', sneak: 'steps', trick: 'whoosh', intimidate: 'crowd', magic: 'spell', heal: 'heal', flee: 'steps', protect: 'clash' };

  const inspire = {
    names: ['Aldric', 'Mirel', 'Tobin', 'Sera', 'Joss', 'Wren', 'Kestrel', 'Bram', 'Ysolde', 'Corin', 'Maeve', 'Dunstan', 'Linnea', 'Rook', 'Isolt', 'Garrick', 'Thessaly', 'Pip'],
    looks: ['Wind-burned, with a crooked grin and a scar through one eyebrow.', 'Tall and quiet, with ink-stained fingers and tired, kind eyes.', 'Small, quick, and always chewing on a bit of straw.', 'Silver streaks in dark hair, a soldier’s straight back.', 'Freckled, patched cloak, a laugh that arrives before the person.', 'Pale and watchful, rings on every finger, hair tied with a bootlace.'],
    memories: ['the night we hid from the rain in a stranger’s hayloft and ate his apples', 'the harvest fair where you won me a ribbon and then lost it in the river', 'when we stole a rowboat and sang the entire way downstream', 'the winter we shared one coat and called it a plan', 'the hilltop where we watched the old mill burn and never spoke of it again', 'the day I taught you to whistle and you never stopped'],
  };

  /* Balance knobs. Everything numeric that decides "how hard" and "how fast Bond moves" lives here.
     Tuned against tools/playthrough.js (random vs. sensible play). */
  const TUNING = {
    bondGain: 0.45,        // multiplier on every POSITIVE bond change in story data (losses apply in full): closeness is slow to build, quick to lose
    bondStartBase: 6,      // + relationship + how-you-met bonuses
    enemyHp: 1.25,         // multiplier on every enemy's hit points
    enemyDmg: 1.55,        // multiplier on every enemy's damage
    enemyDmgPerLevel: 0.05,// extra enemy damage per chapter after the first
    enemyHit: 0.9,         // chance an enemy attack connects
    falter: 0.12,          // per round, chance a thinking enemy freezes at the sight of a partner with presence (towering/titanic); not in duels, not vs mindless bosses
  };

  RPG.DATA = { TUNING, SKILLS, pronouns, classes, backgrounds, traits, flaws, fears, motives, rels, mets, heights, builds, ages, voices, bodyTables, partnerFixed, conds, items, enemies, generic, skillSfx, inspire };

  /* ---------- setup helpers ---------- */
  const keys = (o) => Object.keys(o);
  function blankChar(isPartner) {
    return { name: '', pro: 'they', cls: 'fighter', bg: 'soldier', height: '', build: '', age: '', voice: '', traits: [], flaw: '', fear: '', mot: '', look: '', ...(isPartner ? { rel: '', met: '', memory: '' } : {}) };
  }
  RPG.blankChar = blankChar;

  function fillChar(c, isPartner, rnd) {
    const D = RPG.DATA, pick = rnd || RPG.pick;
    const out = Object.assign(blankChar(isPartner), c || {});
    out.name = RPG.cleanText(out.name, 24) || pick(D.inspire.names);
    if (!D.pronouns[out.pro]) out.pro = 'they';
    if (!D.classes[out.cls]) out.cls = keys(D.classes)[0];
    if (!D.backgrounds[out.bg]) out.bg = pick(keys(D.backgrounds));
    Object.keys(D.bodyTables).forEach((k) => {
      const t = D.bodyTables[k];
      if (!RPG.bodyAllowed(k, out[k], isPartner)) out[k] = pick(keys(t).filter((v) => !t[v].only)); // special options are never random and never leak to the wrong character
    });
    if (isPartner) Object.keys(RPG.DATA.partnerFixed || {}).forEach((k) => { out[k] = RPG.DATA.partnerFixed[k]; });
    let tr = (out.traits || []).filter((t, i, a) => D.traits[t] && a.indexOf(t) === i).slice(0, 2);
    while (tr.length < 2) { const t = pick(keys(D.traits)); if (!tr.includes(t)) tr.push(t); }
    out.traits = tr;
    if (!D.flaws[out.flaw]) out.flaw = pick(keys(D.flaws));
    if (!D.fears[out.fear]) out.fear = pick(keys(D.fears));
    if (!D.motives[out.mot]) out.mot = pick(keys(D.motives));
    out.look = RPG.cleanText(out.look, 140) || pick(D.inspire.looks);
    if (isPartner) {
      if (!D.rels[out.rel]) out.rel = pick(keys(D.rels));
      if (!D.mets[out.met]) out.met = pick(keys(D.mets));
      out.memory = RPG.cleanText(out.memory, 140) || pick(D.inspire.memories);
    }
    return out;
  }
  RPG.normalizeSetup = (s, rnd) => ({ player: fillChar(s && s.player, false, rnd), partner: fillChar(s && s.partner, true, rnd) });
  RPG.randomSetup = (rnd) => {
    const D = RPG.DATA, pick = rnd || RPG.pick;
    const one = (isP) => ({ name: '', pro: pick(keys(D.pronouns)), cls: pick(keys(D.classes)), bg: pick(keys(D.backgrounds)), traits: [], flaw: '', fear: '', mot: '', look: '', ...(isP ? { rel: '', met: '', memory: '' } : {}) });
    return RPG.normalizeSetup({ player: one(false), partner: one(true) }, rnd);
  };
  /** may this character have this physique value? (`only: 'partner'` options are partner-only) */
  RPG.bodyAllowed = (attr, value, isPartner) => { const o = RPG.DATA.bodyTables[attr][value]; if (isPartner && RPG.DATA.partnerFixed[attr]) return value === RPG.DATA.partnerFixed[attr]; return !!o && (!o.only || (isPartner && o.only === 'partner')); };
  RPG.bodyChoices = (attr, isPartner) => Object.keys(RPG.DATA.bodyTables[attr]).filter((v) => RPG.bodyAllowed(attr, v, isPartner));
  RPG.bodyHp = (o) => RPG.DATA.builds[o.build].hp + RPG.DATA.ages[o.age].hp;
  RPG.startBond = (setup) => RPG.DATA.TUNING.bondStartBase + RPG.DATA.rels[setup.partner.rel].bond + RPG.DATA.mets[setup.partner.met].bond;
})(typeof window !== 'undefined' ? window : globalThis);
