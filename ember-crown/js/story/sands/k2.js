/* The Crimson Sands, chapter 2: The Rising.
   Traits, backgrounds and physique start to colour the options. Still at least four options everywhere. */
(function (g) {
  'use strict';
  // a bout was lost: Mara patches you up and the card moves on from where you were
  const AFTER_LOSS = [['did:k2_melee', 'k2_after'], ['did:k2_tazim', 'k2_feast'], ['', 'k2_tazim']];

  g.RPG.addScenes([
    {
      id: 'k2_cell', ch: 2, start: true, bg: 'dungeon', mus: 'explore', title: 'The Card',
      text: `Four bouts on the card for the week, and your name is on all of them. The board outside the mess hall lists the Pits in order of standing, in a clerk's tidy hand, and the Wall, {partner.name}, stands second from the top, below a man called Kor, whom nobody speaks of at table. You are listed beneath {partner.them}, as *the Wall's companion*. It is not a title you would have chosen.

Hesk, the trainer, has given you the day. 'Rest, drill, or poke about,' she says. 'Do not die of boredom. It is the Dominus's favourite way.'`,
      a: { label: `Drill. The card is long, and the bouts are going to get harder.`, skill: 'endure', diff: 0.1, to: 'k2_sabotage',
        s: `Hours of sparring, and Hesk's stick landing on every mistake. By dusk you are bruised, aching, and noticeably better.`, p: `A solid day's work. You ache.`, f: `You overdo it, and pay for it in the evening.`, fx_s: { flag: 'drilled_hard', hp: -2 }, fx_f: { hp: -4 } },
      b: { label: `Go to the market with Mara. The Pits are allowed out, on a long leash.`, to: 'k2_market', s: `The guards at the gate check your Oath-mark, and wave you through. The market, you discover, is as loud as the Sands, and a good deal more cheerful.` },
      c: [
        { when: 'class:rogue|class:ranger', label: `Scout the arena itself while the sand is empty: the gates, the hatches, the dome-stair.`, skill: 'sneak', diff: 0.16, to: 'k2_sabotage',
          s: `Three gates, two hatches, and a narrow stair behind the Archon's box that nobody seems to guard. You file it all away.`, p: `You learn two gates and a hatch before a guard moves you on.`, f: `A guard catches you under the stands and sends you back with a cuff.`, fx_s: { flag: 'scouted_arena' }, fx_p: { flag: 'scouted_arena' } },
        { label: `Wander the Pits and the lower stands. Look for anything strange.`, skill: 'inspect', diff: 0.14, to: 'k2_sabotage',
          s: `Under the lowest tier, a brass pipe as thick as a man's waist runs up into the dome. Something hums in it, steadily, in time with the roar.`, p: `A pipe, a hum. It could be anything.`, f: `Stands, benches, dust.`, fx_s: { flag: 'found_pipe' }, fx_p: { flag: 'found_pipe' } },
      ],
      d: { label: `Rest. Eat. Let {partner.name} win the next argument about portion sizes.`, to: 'k2_sabotage', s: `You sleep until noon, wake to find {partner.name} has already eaten your lunch, and forgive {partner.them}, because you are both laughing.`, fx: { hp: 5, bond: 2 } },
      e: { when: 'flag:met_tazim', label: `Find Tazim. He promised to teach you the net, and he is not a man to forget a debt.`, skill: 'trick', diff: 0.14, to: 'k2_sabotage',
        s: `Tazim, all teeth and elbows, shows you how to read a net from the shoulder. 'The crowd comes for blood,' he says. 'Give them a show, and they will give you your life.'`, p: `Tazim teaches you a trick or two, and a few of his own bad habits.`, f: `Tazim laughs, and lets the net fly. You spend an hour in it.`, fx_s: { flag: 'net_lesson', ctr: { allies: 1 } }, fx_p: { flag: 'net_lesson' } },
    },

    {
      id: 'k2_sabotage', ch: 2, bg: 'dungeon', mus: 'tension', title: 'A Cut Strap',
      text: `The morning of the bout, you find the fault in your gear: a shield-strap, cut three-quarters through, so that it would hold until the first heavy blow and then give. Somebody wanted you to fall in front of forty thousand people, and the stitching is far too neat to be a Pit job. It is a clerk's work. Or a guard's.

{partner.name} turns the strap over in one enormous hand, and says, very quietly: 'Who has been in here?'`,
      a: { label: `Search the bunk-room for who it was: a stray thread, a footprint, anything.`, skill: 'inspect', diff: 0.14, mods: [['trait:curious', -0.05], ['trait:patient', -0.05], ['bg:hunter', -0.05]], to: 'k2_market',
        s: `A fresh boot-print in the oil by the door: crimson-dyed leather, a clerk's soles. Whoever did this wears Dominus Keth's colours, or draws his coin.`, p: `A print, a smudge. Somebody came in with clean boots and left with dirty ones.`, f: `The room has been swept, and recently.`, fx_s: { flag: 'keth_sabotage' }, fx_p: { flag: 'keth_sabotage' } },
      b: { label: `Ask the Pits who has been near. Somebody always sees something.`, skill: 'persuade', diff: 0.14, to: 'k2_market',
        s: `A kitchen-hand whispers that a clerk in crimson was in the barracks before dawn. 'Went straight to your bunk,' she says. 'Straight out again.' She does not ask for payment, but you leave her something anyway.`, p: `Nobody saw anything. A few people look at their shoes.`, f: `The Pits hear that you are asking questions. That, itself, is a message.`, fx_s: { flag: 'keth_sabotage', ctr: { allies: 1 } }, fx_f: { flag: 'pits_wary' } },
      c: { label: `Let {partner.name} carry the shield. A very large person has no use for straps.`, to: 'k2_market', s: `{partner.name} considers the shield, then the strap, and then simply bends the whole thing into a new shape. The bout will be fine. The shield, less so.`, fx: { bond: 1, flag: 'strap_ignored' } },
      d: { label: `Take it to Mara. She has seen the Dominus's work before.`, to: 'k2_market', s: `Mara turns the strap in the light. 'Keth's tailor,' she says, immediately. 'Same crimson thread. Same flourish at the knot. He is trying to be subtle, which is how you know he is frightened.'`, fx: { flag: 'keth_sabotage', ctr: { allies: 1 } } },
      e: { when: 'class:fighter|class:cleric', label: `Mend it yourself, and keep the cut end. It's evidence, of a sort.`, to: 'k2_market', s: `A fresh strap, a careful knot, and the cut end tucked into your boot. Somewhere there is a person who will want to see it.`, fx: { flag: 'kept_strap' } },
    },

    {
      id: 'k2_market', ch: 2, bg: 'city', mus: 'tavern', title: 'The Market of Karth-Vael',
      text: `Karth-Vael's market sprawls across the whole width of the lower city: dyed cloth, spiced meat on skewers, caged birds, glass trinkets, and stalls selling tiny dome-shaped charms that, the vendors insist, bring luck to the Games. Wherever you go, people point, and children run alongside {partner.name}, and old women press oranges into {partner.their} hands with quiet reverence.

Mara walks a half-step behind, haggling over bandages with the air of a general reviewing a siege. 'Take what you need,' she says. 'And watch who is watching.'`,
      a: { label: `Spend your purse on healing draughts and bandages. A bout is only as good as its aftermath.`, to: 'k2_orsa', s: `Mara beams, as far as she is capable of beaming. 'Practical. At last.' You leave with a draught or two, and the quiet feeling of having been wise.`, fx: { item: 'potion' } },
      b: { label: `Talk to the crowd. They love {partner.name}, and love is a currency.`, skill: 'persuade', diff: 0.1, to: 'k2_orsa',
        s: `Within an hour you have three offers of free lodging, a sack of dried fruit, and a rumour that the Dominus's last champion was *taken* by the Archon, and nobody has seen him since.`, p: `A few smiles, a gift or two.`, f: `The crowd is more interested in {partner.name} than in anything you say.`, fx_s: { flag: 'knows_boon_rumour', ctr: { renown: 1 } }, fx_p: { ctr: { renown: 1 } } },
      c: [
        { when: 'class:rogue|class:bard', label: `Work the crowd for a little extra: a purse here, a rumour there.`, skill: 'trick', diff: 0.14, to: 'k2_orsa',
          s: `Light fingers and a winning smile: two purses, one very good rumour. A man in the crowd, paid by someone, has been following you since the gate.`, p: `A purse, no more. Somebody watches you do it.`, f: `A hand closes on your wrist: a street watchman, who does not find you funny.`, fx_s: { item: 'potion', flag: 'followed' }, fx_p: { flag: 'followed' }, fx_f: { hp: -2 } },
        { label: `Look over the charm-sellers. A stall that sells dome-shaped luck must know something about the dome.`, skill: 'inspect', diff: 0.14, to: 'k2_orsa',
          s: `One vendor's charms hum, very faintly, in your pocket. She sells you one at a discount, with a nervous look over her shoulder. 'The Archon likes everyone to have one,' she whispers. 'That is how it knows who is cheering.'`, p: `The charms are glass and tin. You are not sure what else.`, f: `Glass, tin, and a lot of enthusiasm.`, fx_s: { flag: 'has_charm' }, fx_p: { flag: 'has_charm' } },
      ],
      d: { label: `Browse the weapon-stalls, and pick out something that fits {partner.name}'s hand.`, to: 'k2_orsa', s: `After a considerable search, you find a weapon the size of a door-post, which the smith swears was forged for a giant. {partner.name} weighs it, nods, and is, for a moment, genuinely happy.`, fx: { bond: 1, flag: 'partner_weapon' } },
      e: { when: 'flag:followed|flag:keth_sabotage', label: `Turn on whoever is following you, and make them speak.`, skill: 'intimidate', diff: 0.14, to: 'k2_orsa',
        s: `A slight man in a plain coat stammers that he is no spy: he is a messenger. 'My lady wishes to speak with you,' he says. 'Privately. At her villa. She said to say she has an interest in the Wall.'`, p: `He is a messenger, and badly frightened.`, f: `He runs. You catch his sleeve, but not him.`, fx_s: { flag: 'orsa_invited', ctr: { allies: 1 } }, fx_p: { flag: 'orsa_invited' } },
    },

    {
      id: 'k2_orsa', ch: 2, bg: 'manor', mus: 'tension', title: 'The Lady Orsa',
      text: `The villa of Lady Orsa Veyne is a cool, cloistered house at the edge of the glass quarter, all shaded courtyards and silent servants, and the Lady herself is waiting under a lemon tree. She is perhaps fifty, lean and brown, with a soldier's shoulders and the kind of calm that comes from having already decided something.

'I have bought a great many tickets,' she says, 'and for years I have been disappointed. Then you walked in.' She nods at {partner.name}. 'You are what I have been waiting for. You are also, I imagine, wondering why a rich woman wants to be seen with gladiators.'`,
      a: { label: `Ask her straight: what does she want?`, skill: 'persuade', diff: 0.1, to: 'k2_beastpit',
        s: `'The Archon,' she says. 'I want her gone. The dome, the Boon, the Games: none of it is what it seems. I cannot prove it, and I cannot do it alone. But a champion the crowd adores might.' She meets your eyes. 'I am not asking you to decide today.'`, p: `'To change this city,' she says. 'Slowly.' She will say no more yet.`, f: `'Patience,' says Lady Orsa.`, fx_s: { flag: 'orsa_ally', ctr: { allies: 1 } }, fx_p: { flag: 'orsa_hint' } },
      b: { label: `Ask what she knows about the dome.`, skill: 'inspect', diff: 0.14, to: 'k2_beastpit',
        s: `Her smile thins. 'My husband was an engineer on the dome,' she says. 'He died the night it was finished. It does not only collect the roar, you understand. It collects *other* things.' She pauses. 'Find out what, before they choose you.'`, p: `'It collects more than light,' she says.`, f: `'That,' she says, 'is for later.'`, fx_s: { flag: 'dome_secret_hint' }, fx_p: { flag: 'dome_secret_hint' } },
      c: { label: `Tell her you want paying first. Favours cost.`, skill: 'persuade', diff: 0.14, to: 'k2_beastpit',
        s: `She laughs, a short surprised bark. 'Honest. Good.' A purse crosses the table. 'That is for the next bout. The rest depends on how you spend it.'`, p: `'A fair price,' she says, producing a smaller purse.`, f: `'Not yet,' she says, evenly.`, fx_s: { item: 'potion', flag: 'orsa_paid' }, fx_p: { item: 'potion' } },
      d: { label: `Thank her politely, and leave. You don't trust patrons.`, to: 'k2_beastpit', s: `'A wise instinct,' she says, unoffended. 'I will keep a place at my table. You may need it.'`, fx: { flag: 'orsa_rebuffed' } },
      e: { when: 'trait:honorable|trait:kind|mot:justice|mot:protect', label: `Tell her, plainly, that if the city is being harmed, you will help, whatever the Boon.`, to: 'k2_beastpit', s: `For the first time, Lady Orsa's calm cracks. She bows her head, just slightly, like a woman receiving a gift she did not dare ask for. 'Then we are going to get along,' she says.`, fx: { flag: 'orsa_ally', ctr: { allies: 2 }, bond: 1 } },
      free: {
        persuade: { skill: 'persuade', diff: 0.12, to: 'k2_beastpit', s: `She likes your honesty.`, p: `She nods, politely.`, f: `She is a very hard woman to charm.`, fx_s: { flag: 'orsa_ally', ctr: { allies: 1 } } },
        inspect: { skill: 'inspect', diff: 0.14, to: 'k2_beastpit', s: `Behind the calm, a decade of anger.`, p: `A glimpse of something older than patience.`, f: `A closed door.`, fx_s: { flag: 'dome_secret_hint' } },
        trick: { skill: 'trick', diff: 0.18, to: 'k2_beastpit', s: `She sees what you are doing, and is entertained.`, p: `She humours you.`, f: `She is not amused.`, fx_s: { flag: 'orsa_hint' } },
      },
    },

    {
      id: 'k2_beastpit', ch: 2, bg: 'arena', mus: 'combat', title: 'Sheva\'s Cages', sfx: 'roar',
      text: `The second bout is billed as *Beasts of the Sand*, and the crowd is in an unpleasant, joyful mood. Across the arena a portcullis rises, and two sand lions pad out, lean, sun-coloured and utterly unbothered, led by a woman in a leather coat who flicks her whip once, lazily, like a conductor. Sheva, the beast-tamer. She salutes the Dominus's box.

'Pretty things,' she calls across the sand, to {partner.name}. 'Try not to break them.'`,
      combat: {
        enemies: [{ type: 'sand_lion' }, { type: 'sand_lion' }],
        tactic: [
          { when: 'class:ranger|class:rogue', label: `Drop a net-weight onto the lion's back from the rim of the sand-pit.`, skill: 'ranged', diff: 0.12, dmg: [9, 14], stun: true, sfx: 'arrow', s: `The weight drops, the lion folds, and the crowd, charmed, cheers.`, p: `The weight glances off it. It stumbles.`, f: `The lion sidesteps with feline contempt.` },
          { when: 'class:mage|class:cleric|class:bard', label: `Sing, or chant, something deep and slow. Lions, like cats, respond to the lullaby.`, skill: 'persuade', diff: 0.14, dmg: [6, 11], stun: true, sfx: 'spell', s: `One of the lions yawns, and lies down. The other looks at it, betrayed.`, p: `One lion slows, and blinks.`, f: `The lions are not at all sleepy.` },
          { label: `{partner.name} grabs a lion by the scruff and the tail, and throws it into its sister.`, skill: 'force', diff: 0.08, dmg: [11, 16], stun: true, sfx: 'crit', s: `A tangle of golden fur, a stunned silence, and then a roar that makes the Sheva's whip drop.`, p: `A lion goes flying. It lands on its feet, annoyed.`, f: `The lion is surprisingly heavy, and surprisingly angry.` },
          { when: 'class:fighter', label: `Wedge the shield between the lion's jaws and haul it round by the mane.`, skill: 'force', diff: 0.12, dmg: [9, 14], stun: true, sfx: 'clash', s: `The lion's teeth ring on the shield, and you swing it round into the other.`, p: `You wrestle it, and it bites the shield for the privilege.`, f: `The lion rakes you across the arm.` },
        ],
        spare: { label: `Hold up a hand. 'Take them back, Sheva. They've been abused enough.'`, sub: 'Show mercy: the fight ends here', text: `Sheva stares at you, unreadable. Then, slowly, she lowers the whip, and the lions pad back to their cage. The crowd hesitates, and then, very loudly, approves. 'You've made an enemy,' Sheva says softly, as she passes, 'and a friend, I think.'`, fx: { ctr: { mercy: 1, renown: 2 }, flag: 'spared_lions' }, to: 'k2_tazim' },
        win: 'k2_tazim', lose: 'k2_lost', loseCond: 'bruised',
        winText: `The last lion lies down in the sand, panting, defeated and almost relieved. Sheva watches with an unreadable expression, then snaps her fingers, and handlers drag the beasts away. The crowd, which expected blood, finds that it enjoyed the show anyway.`,
        winFx: { ctr: { renown: 1 }, flag: 'beat_beasts' },
        loseText: `The lion hits you like a falling cart. Somewhere beyond the dark, the crowd is groaning in sympathy.`,
      },
    },

    {
      id: 'k2_tazim', ch: 2, bg: 'arena', mus: 'combat', title: 'The Retiarius', sfx: 'clash',
      text: `The third bout is not on the card you were given. A herald announces it from the Dominus's box, in a ringing voice: *a bout of friendship*, between the champions of two houses, for the crowd's amusement. Across the sand, with a trident in one hand and a weighted net in the other, Tazim waves cheerfully, and mouths: *sorry.*

'The Dominus asked me,' he calls, over the roar. 'He does not ask twice.' He sets his feet. 'Make it a good one, my friend.'`,
      combat: {
        dmgMult: 0.6,
        enemies: [{ type: 'tazim' }], duel: true,
        tactic: [
          { when: 'flag:net_lesson|flag:met_tazim', label: `Step inside the net as it flies, the way he taught you, and strike through the weave.`, skill: 'trick', diff: 0.1, dmg: [10, 15], stun: true, sfx: 'clash', s: `The net falls, and you are not under it. Tazim's face, astonished and delighted, is the best thing you see all day.`, p: `The net clips you, but you tear free and land a blow.`, f: `The net takes you. Tazim says 'Sorry,' quite sincerely.` },
          { when: 'class:mage|class:cleric', label: `Burn the net out of the air with a flick of fire.`, skill: 'magic', diff: 0.12, dmg: [8, 13], stun: true, sfx: 'spell', s: `A cloud of burning thread drifts down, and Tazim's trident hangs, for a moment, uncertain.`, p: `Half the net burns. Half doesn't.`, f: `The net, soaked in brine, will not burn.` },
          { when: 'class:rogue|class:ranger|class:bard|class:fighter', label: `Feint low, dive under the trident, and hit him where the armour ends.`, skill: 'trick', diff: 0.14, dmg: [9, 14], stun: true, sfx: 'whoosh', s: `A flick, a dive, a strike. The crowd roars, and Tazim, grinning, takes a step back.`, p: `You find a gap, but he turns it aside.`, f: `He reads the feint a heartbeat early.` },
        ],
        spare: { label: `Lower your blade to Tazim's throat, and then, deliberately, step back. 'You're worth more alive.'`, sub: 'Show mercy: the fight ends here', text: `Tazim stares up at you, breathing hard, then laughs, a great delighted bark, and the crowd laughs with him. 'I yield!' he shouts. 'To the cleverest fool in Karth-Vael!' It is the most popular result the Sands have seen all season.`, fx: { ctr: { mercy: 1, renown: 2, allies: 1 }, flag: 'tazim_friend' }, to: 'k2_feast' },
        win: 'k2_feast', lose: 'k2_lost', loseCond: 'bruised',
        winText: `Tazim goes down in the sand with a surprised laugh, and lies there, arms spread. 'Well fought,' he wheezes. 'That is going to hurt for a week.' The crowd, sure of what it has seen, goes wild.`,
        winFx: { ctr: { renown: 2 }, flag: 'beat_tazim' },
        loseText: `Tazim's net settles over you, soft as a blanket and twice as heavy. 'Sorry,' he says again. The sand tilts. The roar rises.`,
      },
    },

    {
      id: 'k2_feast', ch: 2, bg: 'tavern', mus: 'tavern', title: 'The Victors\' Table',
      text: `Winners at the Crimson Sands eat at the Dominus's long table, under a vaulted ceiling hung with lanterns, and the food is better than the Pits have seen in a year. Ironbloods, Beastmasters and patrons sit side by side, each pretending the others are not there. Dominus Keth sits at the head, resplendent, smiling at everyone and nobody.

{partner.name} has been given a chair built for the occasion, and a plate the size of a wheel. Across the table a very large man in black plate, who has not touched his food, studies {partner.them} with a patient and unfriendly curiosity.`,
      a: { label: `Eat well, and talk to your neighbours. A good table is a good school.`, skill: 'persuade', diff: 0.1, to: 'k2_kor',
        s: `Three hours and a great deal of wine later, you have learned the Beastmasters' grudges, the Ironbloods' loyalties, and the name of the clerk who sells the Dominus his gossip.`, p: `A good dinner, some useful gossip.`, f: `A good dinner, and a bad headache.`, fx_s: { ctr: { renown: 1, allies: 1 } }, fx_f: { hp: -2 } },
      b: { label: `Watch the large man in black plate. Who is he?`, skill: 'inspect', diff: 0.12, to: 'k2_kor',
        s: `Kor the Undefeated, whom nobody at the table will look at. He has not lost in nine years. His hands, you notice, are scarred in a pattern, as if from chains.`, p: `Kor, you gather. The champion. He watches {partner.name}.`, f: `He watches you watching. You look at your plate.`, fx_s: { flag: 'knows_kor' }, fx_p: { flag: 'knows_kor' } },
      c: [
        { when: 'trait:charming|trait:cheerful|class:bard', label: `Stand on the bench and propose a toast to the Wall. Let the crowd of patrons love you.`, skill: 'persuade', diff: 0.1, to: 'k2_kor',
          s: `The table roars. Even Keth, to his visible annoyance, raises a glass. Three patrons ask, afterwards, whether you are for hire.`, p: `A warm round of applause, and a few stiff smiles.`, f: `You trip on the bench. Everyone laughs, which is, you suppose, a kind of toast.`, fx_s: { ctr: { renown: 2 } }, fx_p: { ctr: { renown: 1 } } },
        { label: `Raise a glass to {partner.name} quietly. Let the room notice on its own.`, to: 'k2_kor', s: `{partner.name} looks at you, surprised, then touches the rim of {partner.their} cup to yours. It is a small, quiet moment in a loud, golden room.`, fx: { bond: 2 } },
      ],
      d: { label: `Slip away early. A table like this is a trap; the Pits are safer.`, to: 'k2_kor', s: `You are three corridors away when a guard in crimson steps out of a doorway, notes your face, and steps back in. The table, you realise, has been counting who left.`, fx: { flag: 'left_early' } },
      e: { when: 'flag:orsa_ally|flag:orsa_hint|flag:orsa_paid', label: `Look for Lady Orsa's face in the crowd of patrons. She will want to see how you handle this.`, to: 'k2_kor', s: `She is at the far end, in plain grey among the silks. She does not look at you. A lemon is rolling, slowly, down the table towards your plate. It is, you gather, a message.`, fx: { flag: 'orsa_signal' } },
    },

    {
      id: 'k2_kor', ch: 2, bg: 'tavern', mus: 'tension', title: 'The Undefeated',
      text: `Kor finds you in the corridor, after the feast, in the narrow place where the light from the Dominus's hall dies into the dark of the Pits. He is taller than you expected, and quieter, and his armour makes almost no sound. He does not threaten. That is the worst of it.

'I have fought forty-one bouts here,' he says. 'I have won them all. I have never once wanted to.' His eyes go to {partner.name}, and he nods, once, as if to a rival. 'The card says we meet in the third week. Before that, a word. The Boon is not what the Dominus says. Do not win it.'`,
      a: { label: `Ask what the Boon really is. He has won nine years of them.`, skill: 'persuade', diff: 0.16, to: 'k2_poison',
        s: `'It is a gift,' says Kor, with no expression whatever. 'It is a gift that makes you stop wanting anything else.' He turns away. 'I never went back to ask what it was for.'`, p: `'It takes more than it gives,' says Kor.`, f: `'I have said enough,' says Kor, and is gone.`, fx_s: { flag: 'kor_warned', ctr: { allies: 1 } }, fx_p: { flag: 'kor_warned' } },
      b: { label: `Tell him you do not care what the Dominus says, and that you intend to win.`, to: 'k2_poison', s: `Kor looks at you for a long time. 'Then I will see you in the third week,' he says. He sounds almost sorry.`, fx: { flag: 'kor_rival', ctr: { renown: 1 } } },
      c: { label: `Let {partner.name} answer for you. Silence is the loudest reply.`, skill: 'intimidate', diff: 0.18, to: 'k2_poison',
        s: `{partner.name} steps forward, and Kor, to your astonishment, takes a step back. Not out of fear. Out of respect. 'Hm,' he says. 'Perhaps the card is right.'`, p: `Kor and {partner.name} regard each other for a while, and neither blinks.`, f: `Kor does not move. 'I have been stared at by bigger things,' he says, 'and by worse.'`, fx_s: { flag: 'kor_respects', bond: 1 }, fx_p: { flag: 'kor_rival' } },
      d: { label: `Ask whether he is warning you, or threatening you.`, skill: 'inspect', diff: 0.14, to: 'k2_poison',
        s: `'Warning,' he says, after a long pause. 'I am not permitted to do the other thing until the third week.' He almost smiles. 'It is a very strict card.'`, p: `'Both,' says Kor. 'It is difficult to tell.'`, f: `'Yes,' says Kor.`, fx_s: { flag: 'kor_warned' } },
      e: { when: 'flag:knows_kor|flag:kor_warned', label: `Notice the scars on his wrists. 'You were chained once. Like us.'`, skill: 'persuade', diff: 0.2, to: 'k2_poison',
        s: `For the first time in nine years, Kor is lost for a word. 'Yes,' he says at last, very quietly. 'Like you.' He walks away without saying more, and for a moment looks, you think, like a man who has been seen.`, p: `Kor's jaw tightens. He says nothing.`, f: `'Do not,' says Kor.`, fx_s: { flag: 'kor_chained', ctr: { allies: 1 } } },
      free: {
        persuade: { skill: 'persuade', diff: 0.16, to: 'k2_poison', s: `For a moment, Kor listens.`, p: `He half-listens.`, f: `'Enough,' says Kor.`, fx_s: { flag: 'kor_warned' } },
        intimidate: { skill: 'intimidate', diff: 0.2, to: 'k2_poison', s: `Kor, to your astonishment, steps back.`, p: `He frowns, but does not move.`, f: `He does not move at all.`, fx_s: { flag: 'kor_rival' } },
        inspect: { skill: 'inspect', diff: 0.14, to: 'k2_poison', s: `The scars on his wrists are a chain's, not a blade's.`, p: `A scar, a limp.`, f: `A very big man, closed.`, fx_s: { flag: 'knows_kor' } },
      },
    },

    {
      id: 'k2_poison', ch: 2, bg: 'dungeon', mus: 'tension', title: 'The Wrong Water',
      text: `You wake before dawn with the taste of copper at the back of your throat and a fire in your gut. Across the room, {partner.name} is on one knee, breathing hard, and half the Pits are groaning in their bunks. Somebody has put something in the barracks well. Mara is running down the aisles with a bucket, shouting for charcoal, milk, anything.

'Poison,' she snaps, when she sees you. 'Weak, but they used enough. Somebody wanted the whole Pit sick for the next bout.' Her eyes narrow. 'I need help. *Now.*'`,
      a: { label: `Help Mara dose the sick: charcoal, milk, anything to hand.`, skill: 'heal', diff: 0.14, mods: [['class:cleric', -0.1], ['bg:acolyte', -0.05], ['trait:kind', -0.04]], to: 'k2_melee',
        s: `Two hours of ladling, soothing, holding heads over buckets. By the time the sun clears the dome, nobody has died, and Mara, covered in muck, says: 'I owe you.' It is the first time anyone has said that to you here.`, p: `You help, though you cannot save everyone's night.`, f: `You do your best, and the mess is considerable.`, fx_s: { flag: 'saved_pits', ctr: { allies: 1, renown: 1 } }, fx_p: { flag: 'helped_mara' }, fx_f: { hp: -3 } },
      b: { label: `Find the poisoner. Trace the well, the bucket, the hand.`, skill: 'inspect', diff: 0.16, to: 'k2_melee',
        s: `A smear of crimson wax on the well-cover, a clerk's seal, a stray thread. This was Keth's work, and not subtle. It was, you suspect, never meant to be.`, p: `Something is wrong with the well. You cannot say what.`, f: `The well is clean. The poisoner is cleaner.`, fx_s: { flag: 'keth_poison', ctr: { allies: 1 } }, fx_p: { flag: 'keth_poison' } },
      c: { label: `Get {partner.name} to the healer's table first. Everyone else can wait a minute.`, to: 'k2_melee', s: `You half-carry, half-steer {partner.name} to Mara's cot. 'Idiot,' says {partner.name}, through clenched teeth, in a voice full of affection. 'Worry about the sick ones.'`, fx: { bond: 2, flag: 'tended_partner' } },
      d: { label: `Wake the Ironbloods and the Free Pit. A united Pit can do what a clerk cannot.`, skill: 'persuade', diff: 0.18, to: 'k2_melee',
        s: `Within the quarter-hour the whole undercroft is awake and moving, and for the first time anyone can remember, Ironbloods and Free Pit carry buckets side by side. Mara watches, astonished. 'Well,' she says. 'That has not happened before.'`, p: `The Pit rallies, in the end, a little late.`, f: `Nobody wants to be told what to do by a newcomer, however large.`, fx_s: { flag: 'pit_united', ctr: { allies: 2 } }, fx_p: { ctr: { allies: 1 } } },
      e: { when: 'class:mage|class:cleric|class:bard', label: `Pour what magic you have into the sick: a pulse of warmth, a song, a prayer.`, skill: 'heal', diff: 0.14, to: 'k2_melee',
        s: `The room brightens, the groaning softens, and Mara, for once in her life, looks up from her work to say: 'That helps.'`, p: `It helps a little. You are very tired after.`, f: `Your magic gutters, and you have to sit.`, fx_s: { flag: 'saved_pits', ctr: { allies: 1, renown: 1 } }, fx_p: { flag: 'helped_mara' }, fx_f: { hp: -2 } },
      free: {
        heal: { skill: 'heal', diff: 0.16, to: 'k2_melee', s: `You help where you can.`, p: `You help a little.`, f: `You make things worse.`, fx_s: { flag: 'saved_pits' }, fx_p: { flag: 'helped_mara' } },
        inspect: { skill: 'inspect', diff: 0.18, to: 'k2_melee', s: `You find the trail.`, p: `You find a hint.`, f: `You find nothing.`, fx_s: { flag: 'keth_poison' } },
        persuade: { skill: 'persuade', diff: 0.18, to: 'k2_melee', s: `The Pit listens.`, p: `The Pit listens, partly.`, f: `The Pit does not listen.`, fx_s: { flag: 'pit_united', ctr: { allies: 1 } } },
      },
    },

    {
      id: 'k2_melee', ch: 2, bg: 'arena', mus: 'combat', title: 'The Sick Day Melee', sfx: 'crowd',
      text: `Dominus Keth, informed that the Pits are ill, insists the card go on. *A melee,* the herald announces. *Three against three, for the glory of the Sands.* {if:flag:saved_pits}Half the Pits, whom you nursed through the night, line the rail and shout your name.{else}The Pits, pale and sullen, watch from the rail.{/if}

Across the sand, three armed figures walk out to meet you: two Ironbloods, grey-faced from the same poison, and an Archon's guard in gilded armour, who has not, you notice, been poisoned at all.`,
      combat: {
        dmgMult: 0.85,
        enemies: [{ type: 'ironblood' }, { type: 'ironblood', frac: 0.7 }, { type: 'arena_guard' }],
        tactic: [
          { when: 'flag:keth_poison|flag:keth_sabotage', label: `Point at the guard and shout what he is, to the whole arena.`, skill: 'persuade', diff: 0.12, dmg: [6, 10], stun: true, sfx: 'crowd', s: `'He is the only one who didn't drink the water!' you shout. The stands go very quiet, and the guard, very visibly, falters.`, p: `The crowd mutters. The guard glances round.`, f: `Nobody can hear you over the roar.` },
          { when: 'class:mage|class:cleric|class:bard', label: `Call down a column of sun-light on the melee. The crowd will love it.`, skill: 'magic', diff: 0.14, dmg: [8, 12], stun: true, sfx: 'spell', s: `The dome answers. A column of gold light falls on the sand, and the three of them are blinded.`, p: `Light flickers over the sand. One of them staggers.`, f: `The dome ignores you.` },
          { label: `{partner.name} drives a post out of the arena fence and sweeps all three of them off their feet.`, skill: 'force', diff: 0.08, dmg: [11, 16], stun: true, sfx: 'crit', s: `Post, swing, thud, thud, thud. The crowd erupts as three figures sprawl across the sand.`, p: `The post catches two of them.`, f: `The post splinters, and {partner.name} swears.` },
          { when: 'class:rogue|class:ranger|class:fighter', label: `Skip behind the guard and cut him off from his friends: remove the one with the clean hands.`, skill: 'sneak', diff: 0.14, dmg: [9, 14], stun: true, sfx: 'whoosh', s: `One quick strike, and the Archon's guard folds. The Ironbloods, startled, stop fighting for a heartbeat.`, p: `You clip him, and he turns.`, f: `The guard is faster than he looks.` },
        ],
        spare: { label: `Lay down your blade. 'The poison did this. Not them. I won't finish sick men.'`, sub: 'Show mercy: the fight ends here', text: `The arena, silent, watches you refuse. Then someone in the stands starts to clap, slowly, and then another. By the time you reach the gate, the whole of the Sands is on its feet, and in the Dominus's box, a man in crimson silk has risen very slowly from his seat.`, fx: { ctr: { mercy: 1, renown: 2 }, flag: 'spared_melee' }, to: 'k2_after' },
        win: 'k2_after', lose: 'k2_lost', loseCond: 'bruised',
        winText: `The last of them falls. The crowd, delighted by the unexpected spectacle, breaks into a roar that goes on and on, and in the Dominus's box, a figure in crimson silk very deliberately does not applaud.`,
        winFx: { ctr: { renown: 2 }, flag: 'won_melee' },
        loseText: `The guard's spear takes you in the ribs, and the roar goes thin and distant. Beyond it, as if through water, the sound of {partner.name} bellowing your name.`,
      },
    },

    {
      id: 'k2_lost', ch: 2, bg: 'dungeon', mus: 'sad', title: 'Mara\'s Table, Again', rest: true,
      text: `You wake on Mara's table, again, to the smell of vinegar and the sound of Mara, again, saying 'I told you.' She has not told you. She says it anyway. {partner.name} sits in the corner with a bandaged forearm and a face like thunder, and the Pits, you gather, have decided that the Wall's companion is, after all, a person worth keeping alive.

'The card goes on,' says Mara. 'It always goes on. Get up when you can.'`,
      a: { label: `Get up. Carry on.`, to: AFTER_LOSS, s: `It takes some doing. But you do it, and the Pits, watching, nod.`, fx: { ctr: { renown: 1 } } },
      b: { label: `Ask Mara to teach you how to fall without being hurt.`, to: AFTER_LOSS, s: `'The trick,' says Mara, 'is to fall on the part you can afford to lose.' It is, you think, a very useful sentence.`, fx: { flag: 'met_mara', ctr: { allies: 1 } } },
      c: { label: `Let {partner.name} fuss over you. They need it more than you do.`, to: AFTER_LOSS, s: `{partner.name} straightens your blanket four times. You let them.`, fx: { bond: 2, hp: 4 } },
      d: { label: `Ask the Pit what the crowd said. Reputation is not hurt by one loss, if you handle it.`, skill: 'persuade', diff: 0.16, to: AFTER_LOSS,
        s: `'They loved it,' says an Ironblood, grinning. 'They love a fall. It's the getting up they buy tickets for.'`, p: `Mixed. Some pity, some respect.`, f: `They are tired of you already.`, fx_s: { ctr: { renown: 1 } } },
    },

    {
      id: 'k2_after', ch: 2, bg: 'castle', mus: 'tension', title: 'An Invitation',
      text: `The summons arrives on cream-coloured card, sealed in gold, and carried by a herald so polished he squeaks. *The Archon Vessarin requests the pleasure of the Wall and her companion at the Sun-Box, for the next bout, and for supper.* No Pit gladiator has ever been invited to the Archon's box. Mara reads it twice and then very carefully sets it down, as if it might go off.

'You have a choice,' she says. 'You may go, and you will learn things. Or you may not, and the Dominus will learn, from your absence, that you are afraid.' She shrugs. 'In my experience, it is the same thing either way.'`,
      a: { label: `Accept. If the Archon wants to see you, make her look.`, to: 'k3_box', s: `The herald bows so low his buckles click. 'The Archon will be *delighted,*' he says, in the voice of someone who has told the same lie many times.`, fx: { flag: 'accepted_invitation', ctr: { renown: 1 } } },
      b: { label: `Dress as well as the Pits allow. First impressions are worth a great deal in a palace.`, skill: 'persuade', diff: 0.1, to: 'k3_box',
        s: `A borrowed cloak, a polished blade, and a mirror, courtesy of Tazim. 'You look,' says Tazim, 'like someone who might survive supper.'`, p: `Respectable, in poor light.`, f: `You look as though you tried.`, fx_s: { ctr: { renown: 1 } } },
      c: { label: `Ask Lady Orsa, by messenger, what she makes of it. A friend in the right ear is worth much.`, to: 'k3_box', s: `A reply arrives within the hour, on cheap paper, in a hurried hand: *Go. Watch everything. Eat nothing you haven't seen eaten by another.* It is signed with a very small drawing of a lemon.`, fx: { flag: 'orsa_advice', ctr: { allies: 1 } } },
      d: { label: `Spend the evening with {partner.name}. Whatever the palace holds, it can wait for tomorrow.`, to: 'k3_box', s: `You do nothing important. You talk until the lamps burn low. It is, in its quiet way, exactly what you needed.`, fx: { bond: 2, hp: 4 } },
      e: { when: 'flag:kor_warned|flag:kor_chained', label: `Remember what Kor said about the Boon. Be careful what you accept from the Archon.`, to: 'k3_box', s: `You tuck Kor's warning away like a coin in a boot, for the moment you will need it.`, fx: { flag: 'kor_in_mind' } },
    },
  ], 'sands');
})(typeof window !== 'undefined' ? window : globalThis);
