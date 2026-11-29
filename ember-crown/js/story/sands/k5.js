/* The Crimson Sands, chapter 5: The Last Bout.
   Everything you did now matters: allies, mercy, renown, the bond, the friends you made and the enemies you spared. Five endings. */
(function (g) {
  'use strict';
  // a fight was lost: try again, from the beginning of that fight (or yield, in k5_lost)
  const RETRY = [['did:k5_archon', 'k5_archon'], ['did:k5_colossus', 'k5_colossus'], ['', 'k5_melee']];

  g.RPG.addScenes([
    {
      id: 'k5_eve', ch: 5, start: true, bg: 'manor', mus: 'sad', title: 'The Eve of the Games',
      text: `The night before the Archon's Games is the quietest Karth-Vael has ever known. The riot has ebbed into a watchful truce. The guard hold the palace, and the Pits hold the lower stands, and every lamp in the glass quarter burns late. Overhead, the great dome glows with a soft, even, patient light, brighter than it has been in a year. It is, you realise, waiting.

Tomorrow the whole city will pour into the Crimson Sands to see the greatest bout of the generation, and tomorrow, somewhere beneath the stands, a small group of people will try to end three hundred years. {partner.name} sits beside you on the villa roof, the stars through the glass in every direction, {partner.their} huge hands loosely clasped, saying nothing.`,
      a: { label: `Say what you have never said. If tomorrow goes badly, you want it said.`, skill: 'persuade', diff: 0.1, to: 'k5_parade',
        s: `It takes a long time, and you do not say it well. {partner.name} listens, entire, the way {partner.they} always do. When you finish, {partner.they} are quiet for a long moment, and then {partner.they} say{partner.s}, simply: 'I know. I have known since {partner.met}.' It is the whole of the answer, and it is more than enough.`, p: `You say a little. {partner.name} understands more than you said.`, f: `You cannot find the words. {partner.name} nods, as if you had.`, fx_s: { bond: 4, flag: 'said_everything' }, fx_p: { bond: 2 }, fx_f: { bond: 1 } },
      b: { label: `Go over the plan one last time with Lady Orsa and the rebels. A rebellion is only as good as its last checking.`, skill: 'inspect', diff: 0.12, to: 'k5_parade',
        s: `You walk the plan from the first stair to the last, and by the end, three small errors are found and mended, and the engineer is almost smiling. 'It will do,' he says. 'It might even work.'`, p: `A few details are tightened. The rest is trust.`, f: `The plan, you realise, is mostly hope.`, fx_s: { flag: 'plan_checked', ctr: { allies: 1 } } },
      c: { label: `Sit with Mara, Tazim and the Pits one more time. If this is a farewell, make it a good one.`, to: 'k5_parade', s: `Tazim, to nobody's surprise, produces a bottle. Mara pretends not to see it. Somewhere in the second hour, the Ironbloods start to sing, badly, and the Free Pit, who have never sung anywhere, join in. You will remember it for a long time.`, fx: { bond: 1, hp: 5, ctr: { allies: 1 }, flag: 'pit_farewell' } },
      d: { label: `Be alone with it for a while. Whatever you are afraid of, look it in the face.`, skill: 'endure', diff: 0.12, to: 'k5_parade',
        s: `{if:fear:alone}You have always been afraid of being left behind. Tonight you are not. {partner.name} is a hundred paces away, and you are quite sure that, wherever tomorrow goes, you will not be alone in it.{elif:fear:failure}You have always feared the moment you let down the people who trust you. Tonight, you think, you would rather fail trying than succeed in doing nothing.{elif:fear:heights}The dome is very high. You look up at it, steadily, and find that it is only glass.{elif:fear:darkness}Tomorrow, you will go into the dark under the Sands. You decide you can.{elif:fear:fire}The Archon's weapon is light and fire. You think of that, carefully, and put it down.{elif:fear:water}Whatever tomorrow is, it is not drowning. That helps, oddly.{elif:fear:undead}Dead things are only dead. The Archon is something stranger, and you are not afraid of her yet.{else}You look the thing in the face. It is only a thing.{/if}`, p: `You get through the night, more or less.`, f: `You do not sleep.`, fx_s: { hp: 5, flag: 'faced_fear' }, fx_p: { hp: 2 } },
      e: [
        { when: 'flag:said_it|flag:last_quiet_night|flag:drilled_pair', label: `You and {partner.name} have been here before: the same quiet, the same stars. Say nothing, and watch the dome.`, to: 'k5_parade', s: `You sit shoulder to shoulder, as you have all winter, and the dome pulses overhead like a sleeping thing. 'Whatever happens,' {partner.name} says at last, 'I would do it all again.' You say so too. It is the truest thing either of you has said.`, fx: { bond: 3, flag: 'quiet_eve' } },
        { when: 'class:mage|class:cleric|class:bard', label: `Spend the night working: refine the one spell you will need when you reach the heart.`, skill: 'magic', diff: 0.14, to: 'k5_parade', s: `Hours of quiet, careful effort, and by dawn your hands are steady and the working is as clean as a bell. You are tired, but you are ready.`, p: `You refine it, partway.`, f: `You work, and sleep at the table.`, fx_s: { flag: 'spell_ready', hp: 2 } },
      ],
    },

    {
      id: 'k5_parade', ch: 5, bg: 'arena', mus: 'victory', title: 'The Games Begin', sfx: 'crowd',
      text: `The gates of the Crimson Sands open at noon, and forty thousand people pour into the stands. Banners snap in the wind, trumpets sound, and the great dome overhead blazes with gold. This is the Archon's festival, the greatest of the year, and the whole of Karth-Vael has come to see it. {if:flag:won_riot}You, in particular, they have come to see. The riot has made you into something the city does not have a word for.{else}You are not sure what the city thinks of you. It is about to tell you.{/if}

The herald's voice rolls over the Sands. *The Wall,* he cries, *and her companion!* And the roar, when it comes, is not quite the roar you remember. It is deeper, and rougher, and more frightened, and it is for you.`,
      a: { label: `Walk out with {partner.name} at your side, heads up, and let the crowd decide what you are.`, skill: 'persuade', diff: 0.1, mods: [['flag:won_riot', -0.06], ['flag:beat_kor', -0.05], ['flag:beat_keth', -0.05]], to: 'k5_melee',
        s: `The roar rises, and rises, and does not stop. Somewhere in the stands, someone begins a chant, and it spreads like fire, and by the time you reach the centre of the sand, forty thousand voices are shouting a single word: *FREE.*`, p: `The crowd roars. It is divided, but it roars.`, f: `The roar is thin and uncertain. The crowd is waiting.`, fx_s: { ctr: { renown: 2, allies: 1 }, flag: 'crowd_with_you' }, fx_p: { ctr: { renown: 1 } } },
      b: { label: `Let {partner.name} walk first. The Wall does not need an introduction.`, skill: 'intimidate', diff: 0.08, to: 'k5_melee',
        s: `{partner.name} steps onto the sand, and the noise stops, as if a hand had closed on the throat of the stadium. Then it comes back, doubled, and in the Archon's box, a figure in amber turns very slowly to look.`, p: `{partner.name} steps out, and the crowd roars. The Archon's guards shift.`, f: `The roar is loud, but it is not at all unified.`, fx_s: { flag: 'wall_leads', ctr: { renown: 2 }, bond: 1 }, fx_p: { ctr: { renown: 1 } } },
      c: { label: `Raise your hands to the crowd, and speak: tell them what the dome is.`, skill: 'persuade', diff: 0.22, to: 'k5_melee',
        s: `The roar fades, and fades, and in the sudden hush your voice carries to the highest tier. You tell them. For a long, long moment nobody moves. Then, from the lowest benches, a single voice: *We know.* And another. And another. They have always known. They were only waiting for someone to say it.`, p: `Half the crowd hears you. The other half does not believe you.`, f: `Your voice is lost in the din. Perhaps it is as well.`, fx_s: { ctr: { renown: 3, allies: 2 }, flag: 'told_the_crowd' }, fx_p: { ctr: { renown: 1, allies: 1 } } },
      d: { label: `Say nothing. Salute the Archon's box, and wait.`, to: 'k5_melee', s: `Overhead, in the glass box, the Archon bows, very slightly. It is, you realise, a bow between equals, and you are not at all sure you like it.`, fx: { flag: 'saluted_archon' } },
      e: { when: 'class:bard|trait:charming|trait:cheerful', label: `Give them a show. The crowd has bought a tournament; give them a legend.`, skill: 'persuade', diff: 0.12, to: 'k5_melee', s: `A bow, a flourish, a wink at the third tier, and the crowd is yours. 'The crowd will follow a good showman anywhere,' Tazim once told you. 'Even into the dark.'`, p: `A good show, a good cheer.`, f: `You trip over your own cloak. They love it anyway.`, fx_s: { ctr: { renown: 3 } }, fx_p: { ctr: { renown: 1 } } },
    },

    {
      id: 'k5_melee', ch: 5, bg: 'arena', mus: 'combat', title: 'The Opening Melee', sfx: 'clash',
      text: `The Archon's Games open, as they always do, with a melee. A great gate rises, and out of it march a dozen of the Sun-Guard, in gold, in perfect step: elite guards with curved blades, tower shields and the glittering impassivity of soldiers who have never once been told they might lose. Their captain salutes the Archon's box. Then she turns, and salutes you, with careful, exact respect.

'My orders,' she says, 'are to stop you from reaching the stair.' Her eyes go to the south end of the arena, where a narrow door stands half-hidden in the stonework. 'I should say I would very much prefer not to.'`,
      combat: {
        dmgMult: 0.7,
        enemies: [{ type: 'elite_guard' }, { type: 'elite_guard' }, { type: 'arena_guard' }, { type: 'arena_guard', when: '!flag:armed_pits&!flag:crowd_with_you&!flag:told_the_crowd' }],
        tactic: [
          { when: 'flag:crowd_with_you|flag:told_the_crowd|flag:wall_leads', label: `Lift a hand to the stands, and let forty thousand voices say what the guard are afraid of: *Free.*`, skill: 'persuade', diff: 0.1, dmg: [10, 15], stun: true, sfx: 'crowd', s: `The roar breaks over the sand like a wave, and the Sun-Guard, who have never in their lives been shouted at by a whole city, falter.`, p: `The crowd roars. The guard hesitate.`, f: `The crowd, uncertain, holds its breath.` },
          { when: 'class:mage|class:cleric|class:bard', label: `Throw the dome's own light back at the Sun-Guard: they have been bathed in it all their lives, and they have never once been burned by it.`, skill: 'magic', diff: 0.14, dmg: [10, 15], stun: true, sfx: 'spell', s: `Gold fire falls on the line, and the guards, who have never known it to hurt, stagger.`, p: `The light stings them, a little.`, f: `The light does not care whose it is.` },
          { label: `{partner.name} picks up a Sun-Guard shield in each hand, and walks into the line, like a door through a hedge.`, skill: 'force', diff: 0.08, dmg: [12, 17], stun: true, sfx: 'crit', s: `Gold armour ringing off gold shield, and a line of the Archon's best folding like grass. The captain's helm rolls across the sand, and she, laughing, lets it.`, p: `The line buckles in the middle.`, f: `The Sun-Guard hold, for a moment.` },
          { when: 'class:fighter|class:rogue|class:ranger', label: `Break the line at the hinge: the captain's shield, the weak point between her and the next.`, skill: 'trick', diff: 0.14, dmg: [10, 15], stun: true, sfx: 'clash', s: `A feint, a step, a strike, and the captain's shield drops. The whole line wobbles.`, p: `You find the gap. She seals it.`, f: `She reads you, and the line holds.` },
        ],
        spare: { label: `Lower your blade. 'Captain, you do not want this. Neither do they. Stand aside, and let us do what must be done.'`, sub: 'Show mercy: the fight ends here', text: `The captain looks at you for a long moment. Then, without a word, she steps back, and lifts her sword, and the Sun-Guard, in perfect step, step aside. 'I did not see you,' she says. 'I will say so, if I am asked.' The stair door stands open.`, fx: { ctr: { mercy: 1, allies: 1, renown: 2 }, flag: 'guard_captain_yielded' }, to: 'k5_stair' },
        win: 'k5_stair', lose: 'k5_lost', loseCond: 'bruised',
        winText: `The last Sun-Guard goes down. The captain, flat on her back on the red sand, takes off her helm and looks up at the dome, and smiles, faintly, and says: 'Go on. I should not like to be the one who stopped you.' In the stands, forty thousand people roar your names. The stair door stands open.`,
        winFx: { ctr: { renown: 2 }, flag: 'beat_sunguard' },
        loseText: `A gold shield takes you full in the chest. The sand tilts. The roar goes dim, and then, very far away, you hear the captain's voice: 'Take them below.'`,
      },
    },

    {
      id: 'k5_stair', ch: 5, bg: 'castle', mus: 'tension', title: 'The Stair to the Heart',
      text: `The narrow stair spirals up into the dome's own scaffolding, a lattice of brass and glass beams so fine that, from below, the dome looks like a single sheet. From inside, it is a cathedral of light: every beam hums, and between the beams the gold threads run, up and out, from the crowd to the crystal at the apex. Far below, the Sands are a red coin, and the roar a murmur.

Behind you on the stair come your friends, as many of them as the rebellion could spare. {if:flag:friends_at_table}Kor, a black wall in the dark. Tazim, whistling softly. Mara, with her bag.{elif:flag:kor_joined}Kor, a black wall in the dark.{elif:flag:tazim_friend}Tazim, whistling softly, a net over his shoulder.{else}A scatter of Pits and rebels, each with a weapon and a very small hope.{/if} The stair does not go all the way. Overhead, at the last turning, a vast, faceted figure of glass stands in the way.`,
      a: { label: `Send your friends ahead to hold the lower doors. You and {partner.name} will go on alone.`, to: 'k5_colossus', s: `One by one they peel away, and the sound of their going is the loneliest sound you have ever heard. 'Go,' says Tazim, at the last turning. 'We will hold. We are rather good at it.' You go.`, fx: { flag: 'friends_hold_doors', bond: 1 } },
      b: { label: `Keep everyone together. If this is a fight, it is the whole Pit's fight.`, to: 'k5_colossus', s: `You go up in a body, and the glass stairs ring with the weight of you. It is not stealthy. It is not safe. It is, you think, exactly right.`, fx: { flag: 'went_together', ctr: { allies: 1 } } },
      c: { label: `Scout ahead first, alone. Learn how the Colossus moves before anyone fights it.`, skill: 'sneak', diff: 0.18, to: 'k5_colossus', s: `The Colossus does not see well. It hears, and it feels the vibration of every step through the glass. By the time you creep back, you know how to move on the beams, and which ones will bear a very large person.`, p: `You learn something of its movement.`, f: `You learn that it hears very well indeed.`, fx_s: { flag: 'scouted_colossus' }, fx_p: { flag: 'scouted_colossus' }, fx_f: { hp: -2 } },
      d: { label: `Stop on the stair, one hand on the cold brass, and breathe. This is the last place to be afraid.`, to: 'k5_colossus', s: `It does not help much. {partner.name}'s hand, on your shoulder, helps a good deal more.`, fx: { hp: 3, bond: 1 } },
      e: { when: 'class:mage|class:cleric|flag:oath_loophole|flag:knows_truth', label: `Press a palm to the thread. Feel where, exactly, the Oath is knotted into the crystal.`, skill: 'magic', diff: 0.16, to: 'k5_colossus', s: `The thread hums under your hand, and your Oath, and {partner.name}'s, and a thousand others, are wound into it like bright beads. You find the knot. One pull. One cut. You know where it is.`, p: `A thousand bright, tangled threads. You cannot untangle them yet.`, f: `The thread burns. You jerk back.`, fx_s: { flag: 'found_knot' }, fx_p: { flag: 'found_knot' }, fx_f: { cond: 'dazed' } },
    },

    {
      id: 'k5_colossus', ch: 5, bg: 'castle', mus: 'boss', title: 'The Sun-Glass Colossus', sfx: 'roar',
      text: `It stands in the stair like a god in a doorway: eighteen feet of faceted crystal, with a body of fused glass and a face that is only a blank, gleaming oval, catching the light of every beam and throwing it, in hard white fans, across the whole stairwell. It has been standing here since the dome was finished. It has never once moved. When it does, the whole stair shudders.

'It was made to stop anyone reaching the heart,' says the engineer, very quietly, behind you. 'It has never been tested.' {partner.name} cracks {partner.their} knuckles, one by one, and the Colossus, slowly, turns its head.`,
      combat: {
        enemies: [{ type: 'colossus' }],
        tactic: [
          { when: 'flag:scouted_colossus|class:rogue|class:ranger', label: `Slip along the weakest beam, behind the Colossus's shoulder, and strike the seam where the glass fuses.`, skill: 'sneak', diff: 0.14, dmg: [14, 20], stun: true, sfx: 'whoosh', s: `A flick, a crack, a long, bright splinter. The Colossus, astonished, stops.`, p: `You find the seam. It turns, ponderously.`, f: `The beam sways under you.` },
          { when: 'class:mage|class:cleric|flag:found_knot', label: `Turn the dome's own thread on the Colossus. It was fed by the same light. Cut the feed.`, skill: 'magic', diff: 0.14, dmg: [14, 20], stun: true, sfx: 'spell', s: `A tug on the thread, and the light in the Colossus flickers, stutters, and dims. It sways like a drunk.`, p: `The light flickers. The Colossus staggers.`, f: `The thread bites back.` },
          { label: `{partner.name} lowers a shoulder, plants both feet on the stair, and *shoves.* A thing of glass can be pushed, even a huge one.`, skill: 'force', diff: 0.1, dmg: [16, 22], stun: true, sfx: 'crit', s: `A groan of glass, a long, shuddering scream, and the Colossus, eighteen feet of crystal, goes backwards down three steps.`, p: `The Colossus slides a step. {partner.name} grunts.`, f: `The Colossus does not budge.` },
          { when: 'flag:kor_joined|flag:kor_ally|flag:friends_at_table', label: `Kor strides past you and brings his two-hander down on the Colossus's knee, once, with all nine years of weariness.`, skill: 'force', diff: 0.08, dmg: [14, 20], stun: true, sfx: 'clash', s: `The knee cracks, and the Colossus drops, a ton of glass folding on itself. Kor does not say anything. He does not need to.`, p: `Kor's blow cracks the glass. The Colossus staggers.`, f: `The blade rings off the crystal.` },
        ],
        spare: { label: `Hold up a hand to the Colossus. 'You were made to guard. We are not your enemy. Step aside.'`, sub: 'Show mercy: the fight ends here', text: `The blank, bright face tilts, and for a moment there is no sound at all in the stairwell. Then the Colossus, with a long glassy sigh, folds to its knees and sits, hands in lap, like a very large and very patient child. 'It remembers,' whispers the engineer. 'Somebody built it to listen.'`, fx: { ctr: { mercy: 1, renown: 1 }, flag: 'colossus_yielded' }, to: 'k5_heart' },
        win: 'k5_heart', lose: 'k5_lost', loseCond: 'burned',
        winText: `The Colossus breaks apart in a long, ringing cascade, and the stairwell fills with falling light, a thousand tiny rainbows. Beyond it, the last turning of the stair rises, plain and bare, to a door of beaten gold.`,
        winFx: { ctr: { renown: 2 }, flag: 'beat_colossus' },
        loseText: `A fan of white light burns across you, and the stair tilts. The last thing you hear is the engineer, calling for somebody to pull you back.`,
      },
    },

    {
      id: 'k5_heart', ch: 5, bg: 'castle', mus: 'tension', title: 'The Heart',
      text: `The door of beaten gold opens, and the Heart of the Dome lies before you: a round chamber, white with light, the vast crystal at its centre as tall as a house, humming with a low, steady, ravenous music. Every thread of gold that runs through the dome runs into it. Every Oath in the city is knotted into it. In its heart, small and dark and curled like a seed, something moves.

And before the crystal, in a simple robe of amber silk, with her hands folded, stands Archon Vessarin, quite unarmed, waiting for you with every sign of pleasure. 'You came,' she says. 'Of course you did. You are exactly what I hoped you would be.'`,
      a: { label: `Look at the crystal, and the thing in it. Find out what you are dealing with.`, skill: 'inspect', diff: 0.14, to: 'k5_vessarin', s: `A seed of black fire, tiny and ancient, wrapped in a husk of gold. It is not her. It is *under* her. Whatever Vessarin is, she is a vessel, and the thing in the crystal is what the vessel is for.`, p: `Something small and dark, in the crystal. It watches.`, f: `The light is too bright to look at.`, fx_s: { flag: 'saw_seed' }, fx_p: { flag: 'saw_seed' } },
      b: { label: `Ask her, directly, why she did it.`, skill: 'persuade', diff: 0.14, to: 'k5_vessarin', s: `'Because it was *hungry,*' says the Archon, simply. 'Because it would have eaten the whole valley, if I had not fed it a little at a time. I gave it what it wanted, in measures, in a festival, in a game, and nobody ever had to know.' She tilts her head. 'It was kinder, you know. In the end.'`, p: `'Because I could,' she says. It is not the whole answer.`, f: `'You would not understand,' she says.`, fx_s: { flag: 'archon_explained' }, fx_p: { flag: 'archon_explained' } },
      c: { label: `Let {partner.name} step forward. Whatever the Archon wants, she wants {partner.them}.`, skill: 'intimidate', diff: 0.14, to: 'k5_vessarin', s: `{partner.name} walks into the white light, and the Archon, for the first time, takes a step back. 'You see?' she says, to nobody. 'I told you. *Look* at her.' The thread of gold leans, very slightly, toward {partner.name}, like a flower to the sun.`, p: `{partner.name} steps forward, and the Archon watches with a hungry look.`, f: `{partner.name} steps forward, and the light flinches away. The Archon smiles.`, fx_s: { flag: 'archon_wants_partner', bond: 1 } },
      d: { label: `Check the chamber. Doors, stairs, exits: whatever it takes to get everyone out.`, skill: 'inspect', diff: 0.12, to: 'k5_vessarin', s: `Two doors, one drop, and a narrow ledge round the crystal's base that leads, through a hatch, out onto the outside of the dome itself. A long way down, and a good deal of glass. But a way.`, p: `Two ways out, perhaps.`, f: `The light is blinding.`, fx_s: { flag: 'knows_exit' }, fx_p: { flag: 'knows_exit' } },
      e: { when: 'flag:knows_truth|flag:oath_loophole|flag:found_knot|flag:found_crack', label: `Walk straight to the crystal and set a hand on the flaw you found. She does not stop you. Why not?`, skill: 'magic', diff: 0.18, to: 'k5_vessarin', s: `The crack runs deeper than you thought. Under your fingers the crystal hums, rises, *leans.* The Archon, watching, does not say anything at all.`, p: `A hairline, humming faintly.`, f: `The crystal sears your palm.`, fx_s: { flag: 'touched_crack' }, fx_p: { flag: 'touched_crack' }, fx_f: { hp: -3 } },
      free: {
        inspect: { skill: 'inspect', diff: 0.14, to: 'k5_vessarin', s: `You see the seed of black fire, small and ancient.`, p: `Something small and dark watches.`, f: `The light is blinding.`, fx_s: { flag: 'saw_seed' } },
        persuade: { skill: 'persuade', diff: 0.14, to: 'k5_vessarin', s: `She tells you why, and a little of the truth.`, p: `She says a little.`, f: `'You would not understand,' she says.`, fx_s: { flag: 'archon_explained' } },
        intimidate: { skill: 'intimidate', diff: 0.2, to: 'k5_vessarin', s: `For a moment, the Archon's smile slips.`, p: `She raises an eyebrow.`, f: `She laughs.`, fx_s: { flag: 'archon_wary' } },
      },
    },

    {
      id: 'k5_vessarin', ch: 5, bg: 'castle', mus: 'sad', title: 'The Offer',
      text: `'I will tell you what I am offering,' says Archon Vessarin, quite gently, 'because you have earned it.' The light in the chamber softens. 'Not the Boon. The Boon is for the strong who do not ask. You asked. You, who spared the Minotaur and the guard; you, who stood on the sand and told forty thousand people the truth.' She smiles. 'I have not had anyone like you in three hundred years.'

'Stand with me. Share the crown. The city is a poor, frightened, hungry thing, and it needs a keeper who loves it. Not a feeder.' She holds out a hand. 'With a champion at my side who has *chosen* it, the thing in the crystal would eat less. I think. I think I could do it, with you.' Her eyes go, very briefly, to {partner.name}. 'And I would give you anything. *Anything.*'`,
      a: { label: `Refuse. Whatever she is offering, it is the same old hunger, in better clothes. Draw your weapon.`, to: 'k5_archon', s: `'A pity,' says Vessarin, and lowers her hand. 'A great pity.' The robe of amber silk falls open on a light too bright to look at, and the chamber, the crystal, the whole dome rings like a struck bell.`, fx: { flag: 'refused_archon' } },
      b: { label: `Take her hand. Maybe she is right. Maybe a keeper who loves the city is better than a revolution that burns it.`, to: 'end_champion', s: `Her hand is warm, and very light. 'Thank you,' says the Archon, and means it. Behind you, {partner.name} says nothing at all, and the silence is the heaviest thing you have ever heard.`, fx: { flag: 'took_hand', bond: -4 } },
      c: { label: `Take {partner.name}'s hand and walk away. Whatever is right, you cannot do it, and you will not watch.`, to: 'end_escape', s: `'Wait,' says the Archon, and for the first time you hear a thread of fear in her voice. 'Wait. You do not understand. If you leave, *it* will wake.' You do not turn round. {partner.name}'s hand, huge and warm, is the only thing in the room that is not afraid.`, fx: { flag: 'walked_away' } },
      d: { label: `Ask what she would give. Learn what she fears losing, before you answer.`, skill: 'trick', diff: 0.18, mods: [['trait:cunning', -0.06], ['class:bard', -0.06], ['flag:archon_explained', -0.06]], to: 'k5_archon',
        s: `'Anything,' she says again, rapt, and too fast, and you hear it: she is afraid, not of you, but of the dark thing in the crystal that she has been feeding for three hundred years. She wants a *champion* because she can no longer hold it alone. You let her see you have understood.`, p: `She promises you the world. You learn she is more afraid than she looks.`, f: `'Everything,' she says, vaguely, smiling.`, fx_s: { flag: 'archon_weak', ctr: { renown: 1 } }, fx_p: { flag: 'archon_weak' } },
      e: { when: 'allies>=3', label: `Raise the signal. Every friend you have made is waiting for it, on every stair of the dome.`, to: 'k5_archon', s: `A bright flare of your own light, out of the heart's one window, and far below, in the stands, on the stairs, in the streets, a roar answers: the whole city, standing up. The Archon's face, for the first time, is entirely without amusement.`, fx: { flag: 'rebellion_signalled', ctr: { renown: 2 } } },
      free: {
        attack: { skill: 'force', diff: 0.18, to: 'k5_archon', s: `You draw, and the chamber rings.`, p: `You draw, and the chamber rings.`, f: `You draw, and the chamber rings.`, fx_s: { flag: 'refused_archon' } },
        trick: { skill: 'trick', diff: 0.2, to: 'k5_archon', s: `She shows her fear, and you see it.`, p: `She shows a little of it.`, f: `She shows nothing.`, fx_s: { flag: 'archon_weak' } },
        persuade: { skill: 'persuade', diff: 0.22, to: 'k5_archon', s: `She hesitates, and you see it.`, p: `She hesitates, briefly.`, f: `She smiles, patiently.`, fx_s: { flag: 'archon_weak' } },
      },
    },

    {
      id: 'k5_archon', ch: 5, bg: 'castle', mus: 'boss', title: 'The Archon Vessarin', sfx: 'roar',
      text: `The robe falls away, and she is not a woman any more, or not only. She is a figure of beaten gold and burning amber, twice a person's height, with a face that is still, horribly, kind. The crystal behind her blazes, the thread of the dome blooms into a hundred spears of light, and the air in the chamber turns to fire.

'I am sorry,' says Archon Vessarin, quite sincerely. 'I did hope you would choose otherwise.' And she lifts one hand, and the dome lifts with it.

{partner.name} steps in front of you, and plants {partner.their} feet.`,
      combat: {
        enemies: [{ type: 'archon', frac: 0.85, when: 'flag:rebellion_signalled|flag:archon_weak' }, { type: 'archon', when: '!flag:rebellion_signalled&!flag:archon_weak' }],
        tactic: [
          { when: 'flag:found_knot|flag:touched_crack|flag:oath_loophole|flag:knows_oath_cut|flag:found_crack', label: `Strike the flaw you found in the crystal: the knot, the crack, the loose end of the Oath.`, skill: 'force', diff: 0.1, dmg: [24, 32], stun: true, sfx: 'crit', s: `A single bright note, like a struck bell, and a hairline crack races up the crystal. The Archon *screams.* It is not entirely her voice.`, p: `The crystal rings, and the Archon staggers.`, f: `The flaw is deeper than you could reach.` },
          { label: `{partner.name} catches the Archon's spear of light in both hands and *bends* it, and drives it back into the crystal.`, skill: 'force', diff: 0.12, dmg: [18, 26], stun: true, sfx: 'crit', s: `Light, hands, a long, bright shriek, and the spear folds. {partner.name}'s arms are smoking, and {partner.they} do not let go. The Archon, astonished, stops.`, p: `{partner.name} bends the spear half-way, and takes a burn for it.`, f: `The spear goes through {partner.their} guard, and {partner.name} staggers.` },
          { when: 'flag:crowd_with_you|flag:told_the_crowd|allies>=3', label: `Let the city roar. The dome feeds on it, and tonight, for the first time, it is the wrong roar.`, skill: 'persuade', diff: 0.1, dmg: [16, 24], stun: true, sfx: 'crowd', s: `Far below, forty thousand voices rise together, and the dome, hearing a chant it was never built for, shudders. *FREE,* says the whole city. And the Archon, for one instant, falters.`, p: `The roar swells, uneven. The dome flickers.`, f: `The roar is lost in the hum.` },
          { when: 'flag:kor_joined|flag:kor_ally|flag:friends_at_table', label: `Kor steps up beside you, and brings the two-hander down on the Archon's crown of light.`, skill: 'force', diff: 0.08, dmg: [16, 24], stun: true, sfx: 'clash', s: `Black steel on burning gold, and nine years of weariness behind it. The Archon cries out, and Kor, with a long sigh, steps back. 'There,' he says. 'I wished for that, once.'`, p: `Kor's blow glances off her crown.`, f: `Kor is flung back.` },
          { when: 'class:mage|class:cleric|class:bard', label: `Turn the dome's own light on her: take her spears, and hurl them back.`, skill: 'magic', diff: 0.16, dmg: [16, 24], stun: true, sfx: 'spell', s: `The thread bends to your hand for one dizzying second, and a hundred spears of light turn, in perfect formation, on their maker.`, p: `You turn a few spears. The rest burn.`, f: `The light burns your hand.` },
        ],
        spare: { label: `Lower your blade. 'You were a keeper, once. Be one now. Let the city go.'`, sub: 'Show mercy: the fight ends here', text: `The Archon, a figure of fading gold, stares at you for a long moment. Then, with a sound like a very old, very tired sigh, she kneels on the glass floor, and the light in the chamber dims by half. 'I did not know,' she whispers, 'that anyone could ask.' Behind her, in the crystal, the black seed stirs, and listens.`, fx: { ctr: { mercy: 3, renown: 3 }, flag: 'spared_archon' }, to: 'k5_choice' },
        win: 'k5_choice', lose: 'k5_lost', loseCond: 'burned',
        winText: `The Archon goes down on one knee, and then the other, and the burning gold fades from her, layer by layer, until she is only a tall, tired woman in a ruined amber robe. The light in the chamber is very low. Behind her, in the crystal, the black seed stirs, waking, and the dome begins, very softly, to sing.`,
        winFx: { ctr: { renown: 4 }, flag: 'beat_archon' },
        loseText: `A spear of white fire takes you full in the chest, and the world turns gold, and then very quiet. The last thing you hear is {partner.name}, bellowing your name, from a very long way away.`,
      },
    },

    {
      id: 'k5_choice', ch: 5, bg: 'castle', mus: 'sad', title: 'What Remains',
      text: `The heart of the dome is nearly dark now. The Archon kneels in the broken amber of her robe, and the thing in the crystal, small and black and patient, is listening. Every thread of gold in the dome trembles, and every Oath in the city, yours and {partner.name}'s among them, hums in the dark like a held note.

Far below, the whole city waits. The Pits wait on the stairs, and the Sun-Guard wait on the sand, and Lady Orsa waits in her courtyard under the lemon tree. {partner.name} stands beside you, one arm burned raw, the other hand gentle on your shoulder, saying nothing. It is yours to decide. It always was.`,
      a: { label: `Shatter the dome. Cut the thread, free every Oath, and let the whole thing fall.`, to: [['allies>=3&renown>=2', 'end_liberator'], ['bond>=10', 'end_martyr'], ['', 'end_chained']],
        s: `You set your hand on the crystal, and {partner.name}'s hand on yours, and for one bright moment the whole dome sings. Then the note breaks, and the world turns to light.` },
      b: { label: `Take the Archon's place. The city needs a keeper, and you could be a better one.`, to: 'end_champion', s: `The black seed turns, very slowly, in the crystal, and looks at you. It is not unkind. It is only very, very hungry.`, fx: { flag: 'took_crown', bond: -3 } },
      c: { label: `Take {partner.name}'s hand, and walk out. You have done enough.`, to: 'end_escape', s: `The stairs go down and down. You do not look back. Behind you, the dome hums, quietly, in the dark.`, fx: { flag: 'walked_out' } },
      d: { label: `Do nothing. You have nothing left to give. Let whatever comes, come.`, to: 'end_chained', s: `You sit down, in the broken light, and {partner.name} sits beside you. Neither of you has the strength to stand.`, fx: { flag: 'gave_up' } },
      e: { when: 'mercy>=2', label: `Spare her, and bind her to a new Oath: that she will never feed on the city again.`, to: [['allies>=2', 'end_liberator'], ['', 'end_escape']], s: `'You would trust me?' whispers the Archon. 'No,' you say. 'But I would trust the Oath. And the city.' She bows her head. It is the first honest gesture of her life.`, fx: { flag: 'rebound_archon' } },
    },

    {
      id: 'k5_lost', ch: 5, bg: 'dungeon', mus: 'sad', title: 'Under the Glass', rest: true,
      text: `You wake somewhere very cold, with the taste of ash in your mouth and the chime of a thousand glass beams in your ears. {partner.name} is crouched beside you, one hand on your forehead, the other braced against a wall. 'Easy,' {partner.they} murmur{partner.s}. 'We are out of it. For the moment.' Somewhere above you, the dome hums, and the Archon waits.

A voice, tired and familiar, says from the dark: 'You could stop here. Nobody would blame you.' It is Mara. She holds a flask out to you. 'Or you could go back up. Your choice, as it has always been.'`,
      a: { label: `Drink, get up, and go back. You are not finished.`, to: RETRY, s: `The draught burns, and then warms, and then you are on your feet. {partner.name} offers an arm. You take it.`, fx: { hp: 6, bond: 1 } },
      b: { label: `Rest a little longer. Let {partner.name} dress your wounds. Then go back.`, to: RETRY, s: `{partner.name}'s hands, huge and astonishingly careful, bind your side and then your arm. 'Better,' {partner.they} say{partner.s}, at last. 'Now we try again.'`, fx: { hp: 8, bond: 2 } },
      c: { label: `Ask Mara what she saw up there. A second look is worth something.`, skill: 'inspect', diff: 0.1, to: RETRY, s: `'The Archon favours her left,' says Mara, drily. 'And the Sun-Guard hold the east door a heartbeat too long. I have patched a great many people in the pit. I have learned to notice.'`, p: `'Be careful,' says Mara. 'That is all I have.'`, f: `'I was not looking,' says Mara. 'I was bandaging.'`, fx_s: { flag: 'mara_tip', hp: 3 } },
      d: { label: `Lay down your arms. You have done what you could, and it was not enough.`, to: 'end_chained', s: `Mara closes her eyes. 'Then I am sorry,' she says. {partner.name}, beside you, says nothing at all.`, fx: { flag: 'yielded' } },
    },

    {
      id: 'end_liberator', ch: 5, bg: 'mountains', mus: 'victory', title: 'The Dome Falls', ending: { id: 'liberator', title: 'The Dome Falls', tone: 'victory' },
      text: `The dome does not shatter. It sings. A long, clear, rising note, higher and higher, until every pane of glass in the city rings with it, and then, all at once, the thread snaps, and a hundred thousand tiny pieces of light fall like snow over Karth-Vael. Every Oath in the city lets go at once: you feel it in your chest, like a breath held for a year. The roar of the crowd, which has fed the dome for three hundred years, rises one last time, and is *free,* and it is the most wonderful sound you have ever heard.

Kor, in the lower stands, sits down on the red sand, takes off his helm, and lies back in the glass-snow, laughing. Tazim cartwheels, badly. Mara, for the first time in anyone's memory, weeps. {if:flag:forgave_traitor}The one-eyed Ironblood is on his knees beside a small girl in a grey shift, who is holding his face in both hands.{/if} {if:flag:spared_archon|flag:rebound_archon}The Archon, who is not what she was, walks out of the ruins in a plain grey robe and is, you are told, never seen to use a mirror again.{/if}

Lady Orsa's council sits in the empty arena, and for a month argues every night until dawn. The Crimson Sands become a market. The Pits, in time, become a school. The Sun-Guard, the ones who stayed, learn, with enormous embarrassment, how to garden.

{if:rel:romantic}You and {partner.name} walk out of the Salt Gate on a bright morning, hand in hand, with nothing but each other and a very large hammer. You have no plan. You have never been happier.{elif:rel:sibling}You and {partner.name} walk out through the Salt Gate, bickering, as you always have, about who carries the bags. Neither of you means a word of it.{elif:rel:sworn}An oath is only as strong as the ones who keep it. You and {partner.name} walk out through the Salt Gate, and neither of you needs to say a word.{else}You and {partner.name} walk out through the Salt Gate side by side, and for the first time in your lives, nobody is watching.{/if} {if:flag:said_everything}You said everything, the night before. You have not had to say it again.{/if} {if:mot:freedom}You wanted to answer to no master. You have done it, and for the first time you understand that freedom is a thing you share.{elif:mot:justice}You wanted to see wrongdoers answer for their deeds. You have seen it, and it was not a punishment at all. It was an ending.{elif:mot:protect}You wanted to protect those who could not protect themselves. A whole city, as it turns out, is a very large number.{elif:mot:glory}You wanted to be remembered in song. They are already writing it. It is, you suspect, too long and slightly inaccurate. You do not mind.{else}Whatever you were looking for, you found it, though not where you thought.{/if}

*{partner.sharedMemory}.* {partner.name} brings it up, on the first night out on the salt-road, when the stars are very bright and nothing overhead has ever fed on anyone. And you laugh, and keep laughing, until the dark stops mattering.

*The Dome Falls.* Karth-Vael will remember it for a thousand years. The Wall, they will say, was not the tallest person in the arena. It was the one who stood up.`,
    },

    {
      id: 'end_martyr', ch: 5, bg: 'mountains', mus: 'sad', title: 'A Legend in Glass', ending: { id: 'martyr', title: 'A Legend in Glass', tone: 'sad' },
      text: `The dome comes down in a single, glorious, terrible collapse. You feel the Oaths go, one after another, like cut ropes, and you hear, far below, the whole city draw breath. But the thread, in breaking, takes everything it holds with it, and the crystal at the heart, burning white, begins to fall toward the Sands, onto the Pits, onto the stands, onto the rebels who are cheering on the stairs.

{partner.name} does not hesitate. {partner.They} {partner.has} never hesitated. {partner.They} put{partner.s} both enormous hands against the falling crystal, and *hold,* and the whole city, looking up, sees two small figures at the top of a falling sky, and one of them holding it up. You are beside {partner.them}. You would not be anywhere else. {if:flag:said_everything}You said everything, the night before. It is a good thing, you think, as the light closes over you both.{/if}

They find the two of you, three days later, under the glass, alive, hardly. The healers, led by a furious Mara, work for a week. Kor sits by your bed and says nothing for hours, and it is the kindest thing anyone has ever done for you.

Karth-Vael is free. The Oaths are gone, the Boon is gone, the Archon is a rumour. {if:flag:forgave_traitor}A one-eyed man and a grey-clad girl bring you soup every day.{/if} But you and {partner.name} do not stay. The city, you gather, has a statue planned, and you cannot bear it. Instead you go out through the Salt Gate in the early morning, leaning on each other, an arm over a shoulder, moving very slowly.

{if:rel:romantic}You will be, the rest of your days, each other's walking stick.{elif:rel:sibling}You will be, the rest of your days, each other's worst critic and best crutch.{elif:rel:sworn}You will keep the oath, the rest of your days, one slow step at a time.{else}You will be, the rest of your days, the one person who knows what the other carried.{/if} Each winter, on the anniversary, someone leaves a lemon at the foot of the broken dome. Nobody knows who. It is always fresh.

*A Legend in Glass.* They say the Wall held up the sky for a night. It is perfectly true. It is also, you think, only the half of it.`,
    },

    {
      id: 'end_champion', ch: 5, bg: 'arena', mus: 'tension', title: 'The Crown of Sand', ending: { id: 'champion', title: 'The Crown of Sand', tone: 'dark' },
      text: `The crown is lighter than you expected, a circlet of beaten gold with a single burning stone, and it sits on your brow as if it had always belonged there. The Archon, smiling, steps back. In the crystal, the black seed turns, once, pleased. Overhead, the dome glows, brighter than it has in a hundred years.

For a year, it is wonderful. The festival grows. The Pits are fed. The Boon, which you rename, is given only to those who ask for it with open eyes, and the dome, which has been fed in measures, is quiet. The city, you tell yourself, has never been safer. Nobody has to be fed to it who has not chosen it, and few, you tell yourself, have chosen it badly.

{partner.name} leaves in the second winter. {if:rel:romantic}There is no quarrel. There is only a morning when {partner.their} side of the bed is cold, and a note, in a very large hand, that says: *I loved you. I could not watch.*{elif:rel:sibling}There is no quarrel. There is only a morning when the breakfast table is set for one, and a note, in a very large hand, that says: *You were my brother, once. I am so sorry.*{elif:rel:sworn}There is no quarrel. There is only a morning when the oath-mark on your wrist is quiet, and a note: *An oath is only as good as the cause. I cannot keep this one.*{else}There is no quarrel. There is only a morning when the guards report that the Wall has gone through the Salt Gate, and has not come back.{/if} {if:flag:took_hand}You took her hand, in the heart of the dome. You think of that, in the long evenings, more than you would like.{/if}

You do not call after {partner.them}. You find, to your horror, that you do not want to. You find that you do not want much of anything, now, and that it does not trouble you. In the Sun-Box, in the evenings, you sit beside the Archon, and the two of you watch the Sands. It is very peaceful. It is, you realise, what Kor wanted, once, and was given.

{if:flaw:proud}Pride goes before a fall. It is, you find, an extremely comfortable chair.{elif:flaw:greedy}You wanted everything. You have it. It is, you find, remarkably little.{elif:flaw:vain}You are loved by forty thousand people. They are, you notice, not looking at your face.{elif:flaw:naive}You believed you could keep the hunger small. It has not, quite, been small.{else}You tell yourself you did it for the city. You tell yourself so, often.{/if}

*The Crown of Sand.* The Games go on. They always do. In the stands, if you look, there is a child who sometimes looks up at the dome and whispers a word you can almost hear. It is *free.* You pretend you did not hear it.`,
    },

    {
      id: 'end_escape', ch: 5, bg: 'mountains', mus: 'sad', title: 'The Long Road Out', ending: { id: 'escape', title: 'The Long Road Out', tone: 'sad' },
      text: `The salt-road is a white ribbon under a white sky, and you and {partner.name} walk it for three days without a word. Behind you, very faint, the dome glitters on the horizon, and every night it is a little dimmer, and every night you tell yourselves it is only the distance.

{if:flag:walked_away|flag:walked_out}You walked out of the heart with the Archon behind you, pleading. You did not turn round.{/if} The Oath, which should have held you to the Games, holds you, you find, only loosely, like a very old rumour. {if:flag:oath_loophole}You read the clause, in the first hall. You knew. It did not fix everything, but it let you go.{else}It lets you go, after a while, for reasons you never quite understand.{/if}

You hear, a month later, from a carter at a roadside well, that Karth-Vael is *quiet.* That the Games have been cancelled. That the Archon has not been seen. That a woman called Orsa is holding councils in the arena, and that nobody is quite sure what is going on, only that something has changed. You buy the man a drink, and say nothing, and go on.

{if:rel:romantic}You walk hand in hand, but the silence between you is a long one. You are free. You are not at all sure what you have left behind.{elif:rel:sibling}You and {partner.name} walk shoulder to shoulder, and neither of you says what you are both thinking. It is a heavy silence. It is also a loyal one.{elif:rel:sworn}An oath is a heavy thing to carry out of a burning house. You carry it anyway.{else}You walk side by side, and the road, for once, is quiet.{/if} {if:flag:forgave_traitor|flag:kor_joined|flag:friends_at_table}You think of the ones you left: the Ironblood's daughter, Kor's quiet voice, Mara's flask. You hope. It is all you have.{/if} {if:fear:alone}You were always afraid of being alone. You are not. It is some comfort, on the long road.{elif:fear:failure}You did not fail. You did not quite succeed. It is a place you will spend a long time in.{else}It is a long road, and a quiet one, and it is yours.{/if}

*The Long Road Out.* Somewhere behind you, in a city of glass, a very large and very hungry thing sleeps on. You hope, with all your heart, that somebody else is brave enough. You hope that one day, it will be you.`,
    },

    {
      id: 'end_chained', ch: 5, bg: 'dungeon', mus: 'tension', title: 'Chained to the Sun', ending: { id: 'chained', title: 'Chained to the Sun', tone: 'dark' },
      text: `The Oath of Sand holds, in the end, because nobody breaks it. The Archon's guards come for you, and for {partner.name}, and they are gentler than you expect. They are, you gather, under orders to keep the two of you alive.

They return you to the Pits. The glass cells are very clean. The sun-iron cuffs are, this time, fitted by a priest who whispers an apology. {partner.name}'s are three times as heavy as yours, and {partner.they} do not complain. {if:flag:gave_up|flag:yielded}You laid down your arms, in the heart of the dome. You think of it, in the long hours, a good deal.{/if}

The Boon is announced for the end of the season. It will go to the Wall. The crowd, who loved you, roars when they are told, and does not ask what it means. {if:flag:forgave_traitor}The one-eyed Ironblood looks at you through the bars, a long, long moment, and says nothing at all.{/if} {if:flag:kor_joined|flag:kor_ally}Kor, across the corridor, closes his eyes, and says, softly: 'I am sorry. I told you not to win.'{/if}

{if:rel:romantic}{partner.name} puts one huge hand flat against the glass between your cells. You put yours against it. It is not much. It is all there is.{elif:rel:sibling}{partner.name} knocks, twice, on the wall between your cells, the old signal from when you were small. You knock back. It is all there is.{elif:rel:sworn}{partner.name} touches two fingers to {partner.their} chest, the old sign of your oath. You return it, through the glass. It is all there is.{else}{partner.name} looks at you through the glass, and nods, once, steadily. It is all there is.{/if} {if:mot:freedom}You wanted to answer to no master. You answer now to the sun.{elif:mot:justice}You wanted wrongdoers to answer for their deeds. You wonder, in the long dark, who this one is.{elif:mot:revenge}You wanted to settle an old score. It has settled you.{else}You wanted something, once. You cannot quite recall what it was.{/if}

Somewhere above, the dome hums, patient and bright. Somewhere, a lemon tree, in a villa, in a quarter of glass, drops fruit on the flagstones, and nobody picks it up. And in the Pits, a small, steady, stubborn voice, a very young one, is singing a song with one word in it.

*Chained to the Sun.* It is not the end. In Karth-Vael, nothing ever quite is.`,
    },
  ], 'sands');
})(typeof window !== 'undefined' ? window : globalThis);
