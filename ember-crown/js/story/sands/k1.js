/* The Crimson Sands, chapter 1: Oath of Sand.
   Generic on purpose: class-flavoured options and the partner's presence. Every scene offers at least four options (a-d have defaults, e is an optional extra). */
(function (g) {
  'use strict';
  g.RPG.addScenes([
    {
      id: 'k1_gate', ch: 1, start: true, bg: 'city', mus: 'tension', title: 'The Salt Gate',
      text: `Karth-Vael rises out of the white desert like a wedding cake left in the sun: salt-stone walls, a thousand flat roofs, and over all of it a great dome of glass, catching the evening like a held breath. Beneath the dome, a mile away, a roar goes up and rolls out over the city. The Crimson Sands are open.

The caravan's pay ended at the gate. Your purse ended with it. {partner.name} stands beside you, a head and a half above the crowd, and the crowd is already doing the thing crowds do around {partner.them}: parting. Not everyone parts. A knot of men in leather, with weighted clubs and a cart full of chains, has noticed you, and has noticed that you have noticed.`,
      a: { label: `Walk through the gate with {partner.name} at your shoulder and dare anyone to stop you.`, skill: 'intimidate', diff: 0.1, to: 'k1_snatch',
        s: `The crowd opens like water. The leather-men's grins go very thin, and the youngest of them suddenly remembers he has somewhere else to be.`, p: `Most of them look away. Two of them do not.`, f: `They are paid by the head, and you are very large heads indeed. They spread out, smiling.`,
        fx_s: { flag: 'gate_ready' }, fx_p: { flag: 'gate_ready' } },
      b: [
        { when: 'class:rogue|class:ranger', label: `Slip into the crowd and watch the watchers before they decide.`, skill: 'sneak', diff: 0.14, to: 'k1_snatch',
          s: `You count six of them, mark the cart, and the two who are only pretending to be bystanders. When they close, you are already moving, and so is {partner.name}.`, p: `You spot most of them. It will have to do.`, f: `A hand closes on your shoulder from behind. So much for watching.`, fx_s: { flag: 'gate_ready' }, fx_p: { flag: 'gate_ready' } },
        { label: `Slip a coin to the gate-guard and ask which streets are safe for strangers.`, skill: 'persuade', diff: 0.12, to: 'k1_snatch',
          s: `'Not that one,' he mutters, pocketing the coin, and nods at the leather-men. 'Those are the Levy. They fill the pits for the Dominus. Fight them at the wall, where the crowd can see.'`, p: `'Watch the Levy,' he says, and nothing more.`, f: `He takes the coin and looks at the sky.`, fx_s: { flag: 'gate_ready' }, fx_p: { flag: 'knows_levy' } },
      ],
      c: [
        { when: 'class:mage|class:cleric', label: `Reach out with your senses. Something is humming in that dome.`, skill: 'magic', diff: 0.14, to: 'k1_snatch',
          s: `A vast, slow pulse, like a sleeper's heartbeat, and every roar of the crowd feeds it. You file the feeling away and wonder, uneasily, what exactly is being collected up there.`, p: `A hum, enormous and patient, somewhere overhead.`, f: `The dome rings in your skull like a struck bell.`, fx_s: { flag: 'felt_dome' }, fx_f: { cond: 'dazed' } },
        { when: 'class:bard', label: `Start a loud, merry argument with {partner.name}. Make yourselves the show.`, skill: 'persuade', diff: 0.1, to: 'k1_snatch',
          s: `Within a minute a ring of laughing onlookers has gathered, and three of the leather-men are caught on the wrong side of it. 'Witnesses,' you murmur to {partner.name}, 'work wonders.'`, p: `A small crowd gathers, which at least keeps the men from striking first.`, f: `The crowd does not want a comedy. The leather-men do.`, fx_s: { flag: 'gate_ready' } },
        { label: `Pick a defensible corner against the wall and let them come to you.`, skill: 'inspect', diff: 0.1, to: 'k1_snatch',
          s: `A wall at your back, a barrel at your side, and a good view of every approach. The Levy, seeing it, fan out more carefully than they planned.`, p: `A fair corner. It will do.`, f: `The corner has a drain, and the drain has an odour.`, fx_s: { flag: 'gate_ready' } },
      ],
      d: { label: `Ask a fruit-seller about the Games. A shrewd stall hears everything.`, skill: 'persuade', diff: 0.1, to: 'k1_snatch',
        s: `'Seven bouts, a purse of gold for each, and the Archon's Boon for any pair who win them all,' she says, weighing a melon. 'Mind the Oath, though. Anyone can sign the Sands. Nobody signs them off.'`, p: `'Seven bouts,' she says. 'Mind the Oath.' She will not say more.`, f: `'Buy something or move on,' says the fruit-seller.`,
        fx_s: { flag: 'knows_games' }, fx_p: { flag: 'knows_games' } },
      e: [
        { when: 'class:fighter', label: `Walk straight up to the squad's leader and challenge him, one fighter to another.`, skill: 'force', diff: 0.2, to_s: 'k1_recruiter', to_p: 'k1_snatch', to_f: 'k1_snatch',
          s: `He accepts, which is his mistake. It takes two exchanges. His men, who had expected a long afternoon, watch him sit down in the dust with an expression of dignified surprise, and nobody lays a hand on you.`, p: `He refuses, laughing, and his men close the circle instead.`, f: `He refuses, and his men close the circle with a good deal less laughter.`, fx_s: { ctr: { renown: 1 }, flag: 'gate_ready' } },
      ],
      free: {
        intimidate: { skill: 'intimidate', diff: 0.12, to: 'k1_snatch', s: `They think better of it, mostly.`, p: `Some of them think better of it.`, f: `They do not.`, fx_s: { flag: 'gate_ready' }, fx_p: { flag: 'gate_ready' } },
        persuade: { skill: 'persuade', diff: 0.14, to: 'k1_snatch', s: `A little talk, and the wind changes.`, p: `A little talk, and nobody listens.`, f: `Talk is cheap, and so, in the end, are you.`, fx_s: { flag: 'gate_ready' } },
        inspect: { skill: 'inspect', diff: 0.12, to: 'k1_snatch', s: `You count heads, and exits.`, p: `You count most of them.`, f: `Too many people.`, fx_s: { flag: 'gate_ready' } },
      },
    },

    {
      id: 'k1_snatch', ch: 1, bg: 'city', mus: 'combat', title: 'The Levy', sfx: 'clash',
      text: `The Levy of Karth-Vael has a quota. Every week the pits must hold forty bodies, and strangers at the gate with no friends and empty purses are the cheapest bodies in the city. The leader whistles. Clubs come up, and the net-men fan out along the wall, and a long weighted net unfurls over the cobbles like a net over a very large fish.

'The big one's worth a hundred crowns,' someone says, and {partner.name} turns {partner.their} head, slowly, toward the voice.`,
      combat: {
        dmgMult: 1.25,
        enemies: [{ type: 'slaver' }, { type: 'slaver' }, { type: 'slaver', when: '!flag:gate_ready' }],
        tactic: [
          { when: 'class:mage|class:cleric', label: `Throw a blinding flare into the net-men's faces.`, skill: 'magic', diff: 0.12, dmg: [6, 11], stun: true, sfx: 'spell', s: `Light bursts like a thrown sun. The net-men stagger back, blind and swearing, and the net drops in a heap.`, p: `The flare dazzles half of them.`, f: `You flare too late. They have already looked away.` },
          { when: 'class:rogue|class:ranger|class:bard', label: `Cut the cart's tether so the whole thing rolls into their line.`, skill: 'trick', diff: 0.12, dmg: [8, 12], stun: true, sfx: 'clash', s: `A single stroke, and a cart full of chains takes three men off their feet.`, p: `The cart lurches and clips one of them.`, f: `The tether holds. The cart does not care.` },
          { label: `{partner.name} picks up the net-men's own cart and puts it through the line.`, skill: 'force', diff: 0.06, dmg: [10, 15], stun: true, sfx: 'crit', s: `A loaded cart, a very large person, a very short flight. The Levy scatters like skittles.`, p: `The cart clips them and they scatter, mostly.`, f: `The cart is heavier than it looked. {partner.name} puts it down, politely, on top of nobody.` },
          { when: 'class:fighter', label: `Take the wall at your back and hold the line: let them break on you.`, skill: 'endure', diff: 0.1, dmg: [6, 10], sfx: 'clash', s: `They hit your shield and stop. Behind it, {partner.name} breaks every club that comes round the edge.`, p: `Your line bends but holds.`, f: `Your line bends. Clubs find the gaps.` },
        ],
        spare: { label: `Lower your weapon. 'Go. Tell your captain this isn't worth the trouble.'`, sub: 'Show mercy: the fight ends here', text: `The slaver stares at you, then at the wall, then, very sensibly, runs. His friends follow, tripping over their own net.`, fx: { ctr: { mercy: 1, renown: 1 }, flag: 'spared_slaver' }, to: 'k1_recruiter' },
        win: 'k1_recruiter', lose: 'k1_dragged', loseCond: 'bruised',
        winText: `The last of the Levy goes down, or runs. The crowd that gathered during the fight is not applauding: it is staring, at you, and at {partner.name}, with the particular look of people deciding what you are worth.`,
        winFx: { ctr: { renown: 1 } },
        loseText: `A net drops over you, and the last thing you see is a pair of boots and the glitter of the dome. Somewhere above you, {partner.name} is roaring.`,
        loseFx: { flag: 'dragged_in', bond: -1 },
      },
    },

    {
      id: 'k1_dragged', ch: 1, bg: 'dungeon', mus: 'sad', title: 'The Wrong Side of the Gate', rest: true,
      text: `You wake in a long stone room with a drain down the middle and chains on every wall. Forty or so men and women sit against the stone, watching you come round with the flat interest of people who have seen it before. {partner.name} sits beside you, wrists in sun-iron cuffs, with the sort of expression you have seen on mountains before an avalanche. A guard has stationed himself, very carefully, at the far end of the room.

'The Dominus will want to see you both,' says a woman's dry voice. 'He pays well for ones who don't break.'`,
      a: { label: `Check {partner.name}'s wounds, and your own.`, to: 'k1_oath', s: `Bruises, nothing broken. {partner.name} looks at you, and for the first time since the gate, relaxes.`, fx: { bond: 1 } },
      b: { label: `Ask the woman who she is, and what the Dominus wants.`, to: 'k1_oath', s: `'Mara. I patch what the sand breaks,' she says. 'The Dominus wants fighters. You will find, in a moment, that wanting is not the same as asking.'`, fx: { flag: 'met_mara' } },
      c: { label: `Study the guard, the door, the lock, and the drain.`, to: 'k1_oath', s: `One guard, one door, a lock a child could pick, and the sort of corridor behind it that fills with armed men the moment you try.` },
      d: { label: `Say nothing. Rest. Whatever happens next, you will need your strength.`, to: 'k1_oath', s: `You close your eyes. It is not sleep, but it is close.`, fx: { hp: 4 } },
    },

    {
      id: 'k1_recruiter', ch: 1, bg: 'city', mus: 'tavern', title: 'A Man With a Ledger',
      text: `A man in a crimson coat has been watching from the crowd, a clerk's ledger in one hand and a lacquered stick in the other. He walks across the cobbles as if nobody had ever dared hit him, which is probably true, and stops three paces from {partner.name}. He looks up, a long way.

'Gods,' he says, delighted. 'Dominus Keth will weep. No, don't hit me. I am only the recruiter.' He taps the stick against his teeth. 'There are two ways into the Crimson Sands, friends. The Levy's way, in chains. And mine: a signature, a purse, and a place on the card. You are, if you will forgive me, rather good value.'`,
      a: { label: `Ask what the purse is. And what the signature costs.`, skill: 'inspect', diff: 0.12, to: 'k1_oath',
        s: `'A hundred crowns on signing,' he says. 'Another for each bout. The Boon, for seven in a row. And the signature...' He smiles. 'It is an Oath, of course. You will want to read it.'`, p: `'A hundred crowns,' he says. 'The signature is a formality.'`, f: `'The signature,' he says brightly, 'is a formality.'`,
        fx_s: { flag: 'read_terms' }, fx_p: { flag: 'knows_games' } },
      b: { label: `Tell him you would rather sign than be dragged. Name a higher price.`, skill: 'persuade', diff: 0.18, to: 'k1_oath',
        s: `He sighs happily. 'Two hundred. Done. You are going to make me rich.'`, p: `'A hundred and fifty,' he says, wounded. 'And a good bed.'`, f: `'A hundred,' he says. 'Take it or the Levy will.'`,
        fx_s: { item: 'potion', ctr: { renown: 1 } }, fx_p: { item: 'potion' } },
      c: { label: `Let {partner.name} look at him. See what he does.`, skill: 'intimidate', diff: 0.1, to: 'k1_oath',
        s: `He does not blink, to his credit. 'Yes, yes. Magnificent. Please do not do that again, I am wearing good silk.' He drops his price by twenty crowns and raises his respect by considerably more.`, p: `He swallows, and smiles anyway.`, f: `He is unmoved. He has seen larger, he says. He has not.`, fx_s: { flag: 'clerk_wary', bond: 1 } },
      d: { label: `Take the purse, sign, and ask nothing. You need the money.`, to: 'k1_oath', s: `He grins and presses a purse into your hand. It is heavy. It feels, a little, like a collar.`, fx: { flag: 'signed_blind' } },
      e: { when: 'flag:spared_slaver', label: `Mention that you let the Levy's man walk. Mercy ought to be worth something here.`, to: 'k1_oath', s: `'Mercy,' says the recruiter, as if he had never heard the word said aloud. 'The crowd loves it, in small doses. I will note it.' He writes something in the ledger, and underlines it.`, fx: { ctr: { renown: 1 } } },
      free: {
        persuade: { skill: 'persuade', diff: 0.16, to: 'k1_oath', s: `He sighs, and raises the purse by a third.`, p: `He blinks, and raises it a little.`, f: `He pats the ledger, unmoved.`, fx_s: { ctr: { renown: 1 } } },
        intimidate: { skill: 'intimidate', diff: 0.14, to: 'k1_oath', s: `He remembers his silk, and his manners.`, p: `He swallows, and keeps smiling.`, f: `He has been threatened by better.`, fx_s: { flag: 'clerk_wary' } },
        inspect: { skill: 'inspect', diff: 0.14, to: 'k1_oath', s: `You read the ledger upside down: a list of names, and beside each, a column of figures that does not look like pay.`, p: `You catch a few names.`, f: `Too small a hand.`, fx_s: { flag: 'read_terms' } },
      },
    },

    {
      id: 'k1_oath', ch: 1, bg: 'castle', mus: 'tension', title: 'The Oath of Sand',
      text: `{if:flag:dragged_in}They unlock your chains in a vaulted hall, and tell you that you may either sign or stay chained.{else}The recruiter leads you down a long colonnade into a vaulted hall of pale stone.{/if} At its centre stands a basin of red sand, and over the basin, on a stand of black iron, a scroll of sun-gold that hums softly, as if it were thinking.

'The Oath of Sand,' says a priest in saffron, bored. 'Place a hand on the sand. Speak your name. You are bound to the Games until you win the Boon, or until you cannot be counted among the living. It is a very old working. It is very thorough.' He pauses. 'Nobody has ever been able to leave, unless they were carried.'`,
      a: { label: `Kneel, place your hand on the sand and speak the Oath plainly.`, to: 'k1_pits', s: `The sand is warm. The words go into you like a hook into a fish, painless and entire. {partner.name} kneels beside you, a mountain bowing, and the hall hums.`, fx: { flag: 'oath_plain', bond: 1 } },
      b: { label: `Read the scroll first, every line, before you put a hand near it.`, skill: 'inspect', diff: 0.2, to: 'k1_pits',
        s: `Most of it is boilerplate. But the third clause says the Oath ends 'upon the breaking of the Archon's Boon,' and the Boon, you realise, is not a prize. It is a lock. Whoever holds the Boon holds the Oath, and whoever breaks the dome...`, p: `A line catches your eye: the Oath ends when the Boon is broken. You cannot make out what that means.`, f: `Small print, very small. You give up and sign.`,
        fx_s: { flag: 'oath_loophole' }, fx_p: { flag: 'oath_hint' } },
      c: { label: `Speak the words, but with your teeth clenched and your eyes on the priest.`, to: 'k1_pits', s: `The priest, to your quiet satisfaction, looks away first. The Oath takes you anyway, but you have made a point.`, fx: { flag: 'oath_defiant', ctr: { renown: 1 } } },
      d: { label: `Ask the priest what happens to those who refuse.`, skill: 'persuade', diff: 0.14, to: 'k1_pits',
        s: `'The Levy has a long memory,' he says, then lowers his voice. 'And the Dome does not like waste. There is a pit under the Sands. Nobody who goes into it is ever asked their opinion of the Oath again.' He seems almost sorry.`, p: `'The chains,' he says, shrugging. 'Always the chains.'`, f: `'Sign,' says the priest.`, fx_s: { flag: 'knows_pit' } },
      e: { when: 'class:mage|class:cleric|class:bard', label: `Listen to the Oath hum, and try to feel where it is anchored.`, skill: 'magic', diff: 0.2, to: 'k1_pits',
        s: `The scroll is only the lock. The key is overhead, in the dome, and the dome, you realise, is wired into the Oath like a bell into a rope.`, p: `A vast, distant pulse. The Oath listens to something very far away.`, f: `Whatever you were listening for, it was listening back.`, fx_s: { flag: 'oath_loophole' }, fx_p: { flag: 'oath_hint' }, fx_f: { cond: 'dazed' } },
      free: {
        persuade: { skill: 'persuade', diff: 0.18, to: 'k1_pits', s: `The priest, flustered, admits the Oath has a clause nobody reads.`, p: `He mumbles something about tradition.`, f: `'Place your hand,' says the priest.`, fx_s: { flag: 'oath_hint' } },
        inspect: { skill: 'inspect', diff: 0.2, to: 'k1_pits', s: `The scroll hums, and under the hum you find the loophole.`, p: `You notice the hum has a rhythm.`, f: `It is only gold leaf.`, fx_s: { flag: 'oath_loophole' } },
        intimidate: { skill: 'intimidate', diff: 0.18, to: 'k1_pits', s: `The priest, rattled, hurries the ceremony.`, p: `He glances at the guards.`, f: `The guards glance back.`, fx_s: { flag: 'oath_defiant' } },
      },
    },

    {
      id: 'k1_pits', ch: 1, bg: 'dungeon', mus: 'tavern', title: 'The Pits',
      text: `The gladiators of Karth-Vael live under the stands, in the Pits: a warren of low halls, forges, bath-houses and bunk-rooms that smells of oil, sweat and boiled leather. Three kinds of people live here. The Ironbloods, veterans with scarred hands and long stories, hold the central hall. The Beastmasters keep to the east wing with their cages. And the rest, the Free Pit, are everyone else: debtors, captives, the unlucky, and the very new.

You have been given a bunk, a bowl of stew and a warning. {partner.name} has been given two bunks, pushed together, and a respectful silence.`,
      a: { label: `Sit with the Ironbloods. Veterans know how people die here.`, skill: 'persuade', diff: 0.12, to: 'k1_dogs',
        s: `A one-eyed man slides you a cup. 'Dogs, in the yard, tomorrow,' he says. 'Initiation. They'll throw three at the new ones. Fight clean and nobody laughs. Fight dirty and they laugh anyway, but they buy you a drink after.'`, p: `They talk, but they test you more than they teach you.`, f: `The Ironbloods eye you without warmth. You are, for now, furniture.`, fx_s: { flag: 'iron_friend', ctr: { allies: 1 } }, fx_p: { flag: 'iron_wary' } },
      b: { label: `Ask the healer in the corner, Mara, which of the bunks is safe.`, to: 'k1_dogs', s: `'None of them,' says Mara, dry as the desert. 'But the third from the end has a loose slat. Hide your coin under it, and keep your blade under the other.' She looks at {partner.name}. 'She snores, I assume. Good. It keeps things away.'`, fx: { flag: 'met_mara', ctr: { allies: 1 } } },
      c: [
        { when: 'class:rogue|class:bard', label: `Find the card game. Gamblers always know the gossip.`, skill: 'trick', diff: 0.12, to: 'k1_dogs',
          s: `By midnight you have twelve crowns, a friend named Tazim, and the cheering news that someone in the Pits is selling the odds on you.`, p: `You break even, and learn a little.`, f: `You lose six crowns to a man who is, you suspect, very good indeed.`, fx_s: { flag: 'met_tazim', ctr: { allies: 1 } }, fx_p: { flag: 'met_tazim' } },
        { label: `Wander the Pits. Learn where the doors are, and who watches them.`, skill: 'inspect', diff: 0.12, to: 'k1_dogs',
          s: `Four gates, two stairs, one drain that goes somewhere the guards do not watch. You file it all away.`, p: `You learn two gates and a stair.`, f: `You learn where the guards sleep, and then they wake up.`, fx_s: { flag: 'knows_pits' }, fx_p: { flag: 'knows_pits' } },
      ],
      d: { label: `Stay with {partner.name}. Eat, sleep, and do not make a fuss.`, to: 'k1_dogs', s: `You eat. {partner.name} eats twice. Around you the Pits go on with their business and, for the first time all day, nobody is watching you.`, fx: { hp: 4, bond: 1 } },
      e: { when: 'flag:met_mara|flag:met_tazim', label: `Find a quiet corner and talk to {partner.name} about what you really came here for.`, to: 'k1_dogs',
        s: `{partner.They} listen{partner.s} the whole way through, and when you are done, say{partner.s} only: 'Whatever it is, I am in.' It is the best thing anyone has said to you in a week.`, fx: { bond: 2 } },
      free: {
        persuade: { skill: 'persuade', diff: 0.12, to: 'k1_dogs', s: `You are talking to the Pits like an old friend, and they are talking back.`, p: `A few of them talk.`, f: `Nobody wants a stranger's questions.`, fx_s: { ctr: { allies: 1 } } },
        inspect: { skill: 'inspect', diff: 0.12, to: 'k1_dogs', s: `The Pits reveal themselves in their bunks, their scars, their glances.`, p: `You learn a name or two.`, f: `Too many faces.`, fx_s: { flag: 'knows_pits' } },
        trick: { skill: 'trick', diff: 0.14, to: 'k1_dogs', s: `A little sleight, a little luck, and you leave richer in rumour.`, p: `A little rumour.`, f: `You are caught, and laughed at.`, fx_s: { flag: 'met_tazim' } },
      },
    },

    {
      id: 'k1_dogs', ch: 1, bg: 'dungeon', mus: 'combat', title: 'The Initiation', sfx: 'roar',
      text: `The yard of the Pits is a sunken square of beaten earth with a drain at its centre and benches round three sides. By morning the benches are full: Ironbloods, Free Pit, a few Beastmasters, all of them there to see what the new ones are made of. A gate in the far wall rattles up, and three pit dogs come through it, lean and scarred and trained to the sound of a bell.

'Initiation,' says the one-eyed man, as the bell rings. 'Nobody dies. Mostly.'`,
      combat: {
        enemies: [{ type: 'pit_dog' }, { type: 'pit_dog' }, { type: 'pit_dog' }],
        tactic: [
          { when: 'class:ranger|class:rogue', label: `Put a shot through the lead dog's collar and let the chain-weight spin it.`, skill: 'ranged', diff: 0.1, dmg: [8, 13], stun: true, sfx: 'arrow', s: `The collar parts, and the lead dog tumbles, yelping.`, p: `The shot clips it, and it hesitates.`, f: `The shot skitters off the stone.` },
          { when: 'class:mage|class:cleric|class:bard', label: `Pour a pulse of bright noise across the yard. Dogs hate sudden light and sound.`, skill: 'magic', diff: 0.1, dmg: [6, 11], stun: true, sfx: 'spell', s: `The dogs yelp and cringe, and the benches roar with laughter.`, p: `The pulse rattles two of the three.`, f: `The dogs, trained to bells, are not impressed.` },
          { label: `{partner.name} just stands there, and the dogs, who can count, remember an appointment.`, skill: 'intimidate', diff: 0.05, dmg: [6, 10], stun: true, sfx: 'roar', s: `The largest dog stops mid-charge and sits down. The other two look at it, then at {partner.name}, and decide to sit too. The yard goes absolutely silent, and then absolutely mad with delight.`, p: `Two of the three back away, whining.`, f: `Three dogs take the point. They have been starved for this.` },
          { when: 'class:fighter', label: `Grab the lead dog by the collar and slam it into the others.`, skill: 'force', diff: 0.1, dmg: [8, 13], stun: true, sfx: 'clash', s: `A tangle of fur and teeth, and then an astonished heap of dogs.`, p: `You wrestle it down, and it bites for the privilege.`, f: `The dog is stronger than it looked.` },
        ],
        spare: { label: `Whistle the last dog off. 'Enough. It's only hungry.'`, sub: 'Show mercy: the fight ends here', text: `The dog cocks its head, and lies down. Somewhere on the benches, an Ironblood laughs, softly, and slaps his knee. 'Fed him a mutton bone,' someone says. 'Won him a friend.'`, fx: { ctr: { mercy: 1, renown: 1 }, flag: 'spared_dog' }, to: 'k1_mess' },
        win: 'k1_mess', lose: 'k1_lost', loseCond: 'bruised',
        winText: `The last dog slinks away. The yard erupts, not cruelly, in the way of people who have decided you will do. Someone hands you a cup. Someone else claps {partner.name} on the arm, at the exact height of the shoulder, which is as high as they can reach.`,
        winFx: { ctr: { renown: 1 }, flag: 'passed_initiation' },
        loseText: `The dogs hit you together, and the benches go very quiet. Someone, somewhere, calls the bell.`,
      },
    },

    {
      id: 'k1_lost', ch: 1, bg: 'dungeon', mus: 'sad', title: 'Mara\'s Table', rest: true,
      text: `You wake on Mara's table, with the smell of vinegar and boiled linen in your nose and a very large hand holding your wrist. 'You'll live,' says Mara, who has the voice of someone who has said it ten thousand times. 'Somebody always loses. The Pits only remember if you don't get up.'

{partner.name} has not left the room. {partner.They} {partner.has} been sitting there, quite still, the whole night, and the Pits, you gather, have given the corner a very wide berth.`,
      a: { label: `Get up. It matters that you do.`, to: [['did:k1_first', 'k1_roar'], ['', 'k1_mess']], s: `It takes two tries. Somebody, on the benches, gives you a ragged cheer. It is, you realise, exactly what Mara meant.`, fx: { ctr: { renown: 1 } } },
      b: { label: `Thank Mara, and ask her to teach you what she knows.`, to: [['did:k1_first', 'k1_roar'], ['', 'k1_mess']], s: `'Bring your pride in smaller pieces,' she says. 'And I'll show you how to wrap a rib.' It is the start of something, maybe.`, fx: { flag: 'met_mara', ctr: { allies: 1 } } },
      c: { label: `Rest. Let {partner.name} watch the door.`, to: [['did:k1_first', 'k1_roar'], ['', 'k1_mess']], s: `You sleep as if for the first time in a month.`, fx: { hp: 5, bond: 1 } },
      d: { label: `Curse the arena, the Oath, and the crowd, loudly, to nobody.`, to: [['did:k1_first', 'k1_roar'], ['', 'k1_mess']], s: `Mara lets you finish. 'Better,' she says. 'Keep some for the Dominus.'`, fx: { flag: 'angry' } },
    },

    {
      id: 'k1_mess', ch: 1, bg: 'tavern', mus: 'tavern', title: 'Three Tables',
      text: `The mess hall of the Pits has three long tables, and nobody has ever told you which is yours. At the first, the Ironbloods eat, loud and practised. At the second, the Beastmasters murmur over their stew, with a whip coiled by every plate. At the third, the Free Pit hunch over theirs, and nobody there speaks above a whisper.

A newcomer who sits down at the wrong table gets looks. A newcomer who sits down at the right table gets friends, or enemies. It is not always clear which.`,
      a: { label: `Sit with the Ironbloods. They'll respect that you took the initiation on the chin.`, skill: 'persuade', diff: 0.1, to: 'k1_train',
        s: `The one-eyed man raises a cup. 'Easy, now. There's room.' Within the hour you have been told seven stories, six of them lies.`, p: `They make room, grudgingly.`, f: `They do not make room. You eat standing.`, fx_s: { flag: 'iron_friend', ctr: { allies: 1 } }, fx_p: { flag: 'iron_wary' } },
      b: { label: `Sit with the Free Pit. They are the ones nobody asks.`, skill: 'persuade', diff: 0.1, to: 'k1_train',
        s: `The quiet ones look up, as one, and the youngest, a girl of sixteen, says: 'You're the first to sit here that didn't have to.' By the end of the meal, the Free Pit knows your name.`, p: `A few of them talk. They are wary, but not hostile.`, f: `They stare at their stew until you leave.`, fx_s: { flag: 'free_friend', ctr: { allies: 1 } }, fx_p: { flag: 'free_wary' } },
      c: { label: `Sit with the Beastmasters. A whip-hand's gossip is worth hearing.`, skill: 'trick', diff: 0.16, to: 'k1_train',
        s: `They say little, but a woman with a scarred cheek, Sheva, lets slip that the Dominus is buying a drake for the end of the season. 'A proper one,' she says, almost lovingly. 'Chained, of course.'`, p: `They are careful with their words, but you hear a name: Sheva.`, f: `The Beastmasters smile and say nothing.`, fx_s: { flag: 'knows_drake' }, fx_p: { flag: 'knows_sheva' } },
      d: { label: `Take a bowl and sit alone with {partner.name}. Watch, and say nothing.`, to: 'k1_train', s: `You hear everything, as the unobtrusive do. Three tables, three agendas. And, at the very edge of the hall, a man in crimson who is also watching.`, fx: { flag: 'saw_clerk' } },
      e: { when: 'class:bard|class:rogue', label: `Walk between the tables with a cup, trading a joke for a secret at each.`, skill: 'persuade', diff: 0.14, to: 'k1_train',
        s: `By the third table the whole hall is laughing, and you have the whole hall's secrets in your pocket. The best of them is that the Dominus has a patron called Lady Orsa, who has never been seen at a bout.`, p: `A few good jokes, a few small secrets.`, f: `Nobody laughs. Nobody tells you anything.`, fx_s: { flag: 'heard_orsa', ctr: { renown: 1 } }, fx_p: { flag: 'heard_orsa' } },
      free: {
        persuade: { skill: 'persuade', diff: 0.12, to: 'k1_train', s: `A few kind words and a shared bowl, and the table warms.`, p: `They warm a little.`, f: `They stay cold.`, fx_s: { ctr: { allies: 1 } } },
        inspect: { skill: 'inspect', diff: 0.14, to: 'k1_train', s: `Three tables, three agendas.`, p: `You catch the loudest.`, f: `You catch only noise.`, fx_s: { flag: 'saw_clerk' } },
        trick: { skill: 'trick', diff: 0.16, to: 'k1_train', s: `A lie so small nobody notices it, and a truth you pocket.`, p: `A half-truth.`, f: `Nobody bites.`, fx_s: { flag: 'knows_sheva' } },
      },
    },

    {
      id: 'k1_train', ch: 1, bg: 'dungeon', mus: 'explore', title: 'The Training Yard',
      text: `Dawn, and the Pits' training yard rings like a forge. Ironbloods spar in pairs. A Beastmaster runs a dog through a hoop. A group of the Free Pit practise with wooden swords, badly and bravely. The trainer, a bald, ageless woman named Hesk, walks the rows with a stick, and stops, as everyone must, in front of {partner.name}, whom she studies as one studies a building before a siege.

'Right,' she says. 'Today we find out what you are. Pick a drill.'`,
      a: { label: `Heavy drill: hit the post until the post gives up.`, skill: 'force', diff: 0.1, to: 'k1_keth',
        s: `By noon the post is splinters. Hesk, who has not smiled in ten years, says 'Hm.' It is the nicest thing she has ever said.`, p: `Respectable. The post only cracks.`, f: `You wrench your shoulder. The post is unmoved.`, fx_s: { flag: 'drilled_force', ctr: { renown: 1 } }, fx_f: { hp: -3 } },
      b: { label: `Footwork drill: dodge the sand-bags until you can read them.`, skill: 'flee', diff: 0.12, to: 'k1_keth',
        s: `Twenty rounds, and not a bag lands. 'Slippery,' says Hesk, approvingly. 'Useful, in a fight where the crowd wants you to bleed.'`, p: `You take a few bags to the ribs, and learn.`, f: `The bags have learned you better than you have learned them.`, fx_s: { flag: 'drilled_dodge' }, fx_f: { hp: -3 } },
      c: { label: `Spar with Tazim, the retiarius who keeps a net like a conjuror.`, skill: 'trick', diff: 0.16, to: 'k1_keth',
        s: `He tangles you, laughs, lets you out, tangles you again. By the end you have learned three counters to the net, and made a friend.`, p: `You learn one counter, and lose several layers of pride.`, f: `He wraps you in the net, and leaves you there until lunch.`, fx_s: { flag: 'met_tazim', ctr: { allies: 1 } }, fx_p: { flag: 'met_tazim' } },
      d: { label: `Run the yard with {partner.name}: a joint drill, back to back.`, skill: 'protect', diff: 0.12, to: 'k1_keth',
        s: `Hesk calls it a mess, and a good one. By the end, you and {partner.name} are moving as one, and the whole yard has stopped to watch.`, p: `You find a rhythm, eventually.`, f: `You trip over each other twice. Hesk is impressed by how consistently.`, fx_s: { flag: 'drilled_pair', bond: 2 }, fx_p: { bond: 1 } },
      e: { when: 'class:mage|class:cleric|class:bard', label: `Work through a spell drill, with the old caster who lives in the corner.`, skill: 'magic', diff: 0.14, to: 'k1_keth',
        s: `The old woman, who has not spoken in days, sets you three exercises. By the third, your hands are sparking. 'Good,' she says. 'Now do it bored. That's how you do it in front of a crowd.'`, p: `You get the first exercise, and half the second.`, f: `Your hands spark, and the sparks find your eyebrows.`, fx_s: { flag: 'drilled_magic', ctr: { renown: 1 } }, fx_f: { hp: -2 } },
      free: {
        attack: { skill: 'force', diff: 0.12, to: 'k1_keth', s: `You hammer the post, and Hesk nods.`, p: `You hammer the post, and Hesk sighs.`, f: `You hammer the post, and the post wins.`, fx_s: { flag: 'drilled_force' } },
        inspect: { skill: 'inspect', diff: 0.12, to: 'k1_keth', s: `You watch, and learn, and Hesk notices.`, p: `You watch, and learn a little.`, f: `You watch, and miss everything important.` },
        trick: { skill: 'trick', diff: 0.14, to: 'k1_keth', s: `A few clever moves, and the yard approves.`, p: `A few moves, a few bruises.`, f: `Too clever by half.` },
      },
    },

    {
      id: 'k1_keth', ch: 1, bg: 'castle', mus: 'tension', title: 'Dominus Keth',
      text: `Dominus Keth, master of the Crimson Sands, does not enter a room so much as arrive in it. He is a tall, soft-handed man in crimson silk, with a jewelled whip coiled at his belt and a smile that has been polished for decades. Two guards walk behind him. He walks the line of new gladiators, pausing at each, and each, in turn, wishes he would not.

He stops in front of {partner.name}, and the smile broadens by a full inch. 'Magnificent,' he breathes. 'The crowd will call you *the Wall*. I have a feeling about this one.' He looks at you, for the first time, with the faint annoyance of a man who has noticed an unwanted tail. 'And you are...?'`,
      a: { label: `Introduce yourself with all the respect due a man who owns your Oath. Which is none.`, skill: 'persuade', diff: 0.14, to: 'k1_first',
        s: `He laughs, delighted. 'Spirit! The crowd adores spirit.' He taps your shoulder with the whip-handle, lightly. 'Do not die interestingly. It disrupts the schedule.'`, p: `He nods, and moves on, amused.`, f: `'A pet,' he says, to nobody, and moves on.`, fx_s: { ctr: { renown: 1 } } },
      b: { label: `Say nothing. Meet his eyes. Let him wonder.`, skill: 'intimidate', diff: 0.2, to: 'k1_first',
        s: `The smile twitches. Only for an instant, but you see it. 'Hm,' says Keth. He moves on, a little faster than he came.`, p: `He holds your gaze for a few seconds, and then looks away, pretending not to have.`, f: `He raises one eyebrow, and the guards move a step closer.`, fx_s: { flag: 'keth_wary', ctr: { renown: 1 } }, fx_f: { flag: 'keth_watching' } },
      c: { label: `Ask, as politely as you can, what the Archon's Boon actually is.`, skill: 'inspect', diff: 0.16, to: 'k1_first',
        s: `The smile freezes, for the barest instant. 'The Boon?' he says. 'A gift. Whatever you wish, of course.' He turns the whip-handle in his fingers. 'Though it is, as you will discover, very rarely wished for twice.'`, p: `'A gift,' says Keth. 'Don't trouble yourself with it.'`, f: `'Gladiators do not trouble themselves with theology,' says Keth, coldly.`, fx_s: { flag: 'keth_nervous' } },
      d: { label: `Step aside. Let {partner.name} take the attention. It is what Keth wants.`, to: 'k1_first', s: `Keth walks a slow circle round {partner.name}, speaking to the guards about weight, reach, and ticket sales. {partner.name} stands very still, and your hand, very slowly, finds the hilt of your weapon.`, fx: { flag: 'keth_fixed_on_partner' } },
      e: { when: 'flag:keth_wary|flag:saw_clerk|flag:heard_orsa', label: `Mention, innocently, that you have heard the Lady Orsa takes an interest in newcomers.`, skill: 'trick', diff: 0.2, to: 'k1_first',
        s: `The smile does not so much fade as seize up. 'Lady Orsa,' says Keth. 'How... informed you are.' Something has changed in the way he stands. He is, you realise, afraid of her.`, p: `Keth blinks, and the smile never quite recovers.`, f: `'I do not discuss patrons,' says Keth, very smoothly, and the temperature drops.`, fx_s: { flag: 'keth_afraid_orsa', ctr: { renown: 1 } }, fx_p: { flag: 'keth_afraid_orsa' }, fx_f: { flag: 'keth_watching' } },
      free: {
        persuade: { skill: 'persuade', diff: 0.16, to: 'k1_first', s: `He laughs, delighted, and taps your shoulder with the whip-handle.`, p: `He smiles, thinly.`, f: `He turns away.`, fx_s: { ctr: { renown: 1 } } },
        intimidate: { skill: 'intimidate', diff: 0.2, to: 'k1_first', s: `The smile twitches, once.`, p: `He does not blink, quite.`, f: `He does blink, and smiles about it.`, fx_s: { flag: 'keth_wary' } },
        inspect: { skill: 'inspect', diff: 0.16, to: 'k1_first', s: `The smile is a mask, and you catch the edge of it.`, p: `A flicker of nerves.`, f: `A very good mask.`, fx_s: { flag: 'keth_nervous' } },
      },
    },

    {
      id: 'k1_first', ch: 1, bg: 'arena', mus: 'combat', title: 'The First Bout', sfx: 'crowd',
      text: `The gate rises, and the sound hits you like a wave: forty thousand voices at once, a roar so thick you can feel it on your skin. The Crimson Sands open before you, red and gold under the dome, ringed with stands to the sky, and in the centre, small as a pair of coins, wait two Ironblood veterans in lacquered armour, saluting the box.

'The Wall!' the crowd is chanting. 'THE WALL! THE WALL!' They have named {partner.name} already. {partner.They} {partner.has} not yet drawn a weapon.`,
      combat: {
        enemies: [{ type: 'ironblood' }, { type: 'ironblood' }],
        tactic: [
          { when: 'class:ranger|class:rogue', label: `Skip a dagger off the sand into the veteran's eyes: dirty, and the crowd will love it.`, skill: 'trick', diff: 0.1, dmg: [8, 12], stun: true, sfx: 'whoosh', s: `Sand in the eyes, and a very loud crowd.`, p: `Sand in the eyes, a half-second advantage.`, f: `He turns his head, and the sand goes wide.` },
          { when: 'class:mage|class:cleric', label: `Flash the dome-light into their helmets. The crowd will think it a sign.`, skill: 'magic', diff: 0.12, dmg: [8, 12], stun: true, sfx: 'spell', s: `A column of sunlight drops from the dome onto both veterans. They stagger, blinded.`, p: `One of the veterans staggers.`, f: `The dome does not answer.` },
          { label: `{partner.name} lifts an Ironblood overhead and holds him there, for the crowd.`, skill: 'force', diff: 0.08, dmg: [12, 17], stun: true, sfx: 'crit', s: `Forty thousand voices draw a single breath, then split the air with a roar that rattles the dome.`, p: `{partner.name} lifts him halfway, and the crowd approves.`, f: `The veteran has braced his feet. {partner.name} grunts, and lets go.` },
          { when: 'class:fighter|class:bard', label: `Work the crowd: salute the box, then drive in hard while the veterans salute back.`, skill: 'persuade', diff: 0.1, dmg: [8, 12], stun: true, sfx: 'clash', s: `A flourish, a bow, and two veterans caught mid-salute.`, p: `The veterans catch on, but late.`, f: `Neither of them falls for it.` },
        ],
        spare: { label: `Kneel your blade to the fallen veteran, and let the crowd decide his fate with you.`, sub: 'Show mercy: the fight ends here', text: `The veteran, winded and beaten, looks up at you in astonishment. The crowd, after a moment's uncertainty, gives a roar of approval that would raise the dome. 'Mercy!' they shout. 'MERCY!' It is the first time they have ever done so for a newcomer.`, fx: { ctr: { mercy: 1, renown: 2 }, flag: 'spared_ironblood' }, to: 'k1_roar' },
        win: 'k1_roar', lose: 'k1_lost', loseCond: 'bruised',
        winText: `The last veteran goes down in the red sand, and the Crimson Sands erupt. Nothing you have ever heard prepared you for it: forty thousand people at once, shouting your names. Above you the dome glitters, brighter than before.`,
        winFx: { ctr: { renown: 2 } },
        loseText: `The sand rushes up, and the roar changes pitch. The last thing you hear is the crowd, suddenly, appallingly, quiet.`,
      },
    },

    {
      id: 'k1_roar', ch: 1, bg: 'arena', mus: 'victory', title: 'The Roar',
      text: `They carry you out through the champions' gate, because the Pits insist on it, and the whole undercroft is shouting. Hands thump your back. Somebody presses a cup into yours. Mara checks your ribs without ceremony, while {partner.name} is lifted bodily off the ground by three Ironbloods, one on each arm and a third who has given up and is simply hanging on.

'You were *good,*' says Tazim, dropping beside you. 'Not as good as me. But good.' In the doorway, a man in crimson silk is watching, and his smile has gone very quiet. Far above, the dome glitters, and glitters, and glitters.`,
      a: { label: `Drink with the Pits. Whatever comes next, tonight belongs to the winners.`, to: 'k2_cell', s: `The cup is sour, the laughter is warm, and somewhere, by the third round, you stop being new.`, fx: { ctr: { renown: 1 }, bond: 1, hp: 4 } },
      b: { label: `Slip away to Mara's table. Let her see to your ribs while the crowd is busy.`, to: 'k2_cell', s: `'You're a sensible one,' says Mara, binding the ribs. 'Rare. Stay that way.' She pauses. 'And keep an eye on the dome. It is *very* interested in you.'`, fx: { flag: 'met_mara', hp: 5 } },
      c: { label: `Corner Tazim and ask him everything he knows about the Games.`, skill: 'persuade', diff: 0.12, to: 'k2_cell',
        s: `Tazim is, to his credit, a better gossip than a fighter. By dawn you know the schedule, the factions, the seven bouts, and the dark rumour that nobody who has won the Boon has ever been seen again.`, p: `Tazim talks a great deal and says very little.`, f: `Tazim tells a joke, and a second, and nothing else.`, fx_s: { flag: 'knows_boon_rumour', ctr: { allies: 1 } }, fx_p: { flag: 'met_tazim' } },
      d: { label: `Find {partner.name} in the crowd and walk back to the bunks together, away from the noise.`, to: 'k2_cell', s: `The Pits are very loud behind you. Ahead there is a quiet corridor and an equally quiet person. You do not say much. It is enough.`, fx: { bond: 2 } },
      e: { when: 'flag:keth_nervous|flag:keth_afraid_orsa|flag:keth_wary', label: `Notice who is watching from the doorway, and make sure he knows you noticed.`, to: 'k2_cell', s: `Dominus Keth, caught looking, offers a bow so graceful it ought to be a threat. 'A brilliant start,' he says. 'Do try to keep it up.'`, fx: { flag: 'keth_watching' } },
    },
  ], 'sands');
})(typeof window !== 'undefined' ? window : globalThis);
