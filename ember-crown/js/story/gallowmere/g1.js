/* The Winter Guests of Gallowmere, chapter 1: The Closed Road.
   Mostly generic on purpose: class-flavoured options, names, and the partner's presence. Personalisation ramps up from chapter 2. */
(function (g) {
  'use strict';
  g.RPG.addScenes([
    {
      id: 'g1_road', ch: 1, start: true, bg: 'blizzard', mus: 'explore', title: 'The Greywether Road',
      text: `The blizzard has walked beside you since noon. You stopped trying to feel your face an hour ago. {partner.name} breaks the trail ahead, a dark shape wider than the doorway of any inn you have ever argued your way into, and the snow simply gives way in front of {partner.them}.

In your coat is the letter that brought you up into the Greywether peaks. *Come before the solstice. Someone in my house means to kill me, and the road closes behind every guest. Bring the one who frightens people by standing still. Ysolde, Lady of Gallowmere.* You have read it so often that the fold has gone soft.

Far ahead, through the white, a single window glows.`,
      a: [
        { when: 'class:ranger', label: `Read the snow. Wolves do not follow a blizzard for fun.`, skill: 'inspect', diff: 0.1, to: 'g1_drift',
          s: `Tracks, old and many, circling the road a long stone's throw out. Not following. *Herding.* You keep it to yourself for now.`, p: `Tracks, somewhere out in the white. You are almost sure.`, f: `The snow has buried every mark. You see only snow.`, fx_s: { flag: 'wolves_warned' } },
        { label: `Reread the letter and the hand it is written in.`, skill: 'inspect', diff: 0.1, to: 'g1_drift',
          s: `Under the signature, pressed so lightly it is almost not there: *Marrick the steward will meet you. Trust him with your coats and nothing else. I am an old woman, forgive my fears.* A joke, surely.`, p: `You find a second line, too faint to read, and one name in it: Marrick.`, f: `The ink has bled in the damp. It says what it said before.`, fx_s: { flag: 'letter_read' } },
      ],
      b: [
        { when: 'class:mage|class:cleric', label: `Reach out with your senses. Something is humming ahead.`, skill: 'magic', diff: 0.12, to: 'g1_drift',
          s: `Wards, old and strong, woven round the keep like a net of cold light. You file the feeling away.`, p: `A hum, like a held note, somewhere ahead.`, f: `The cold has got into your senses along with everything else.`, fx_s: { flag: 'wards_felt' } },
        { label: `Pull your collar up and keep your eyes on the window.`, to: 'g1_drift', s: `One foot, then the other. The window does not seem to get any closer, and then, all at once, it does.` },
      ],
      c: { label: `Close the gap to {partner.name} and walk in {partner.their} lee.`, to: 'g1_drift',
        s: `{partner.They} glance{partner.s} back, say{partner.s} nothing, and shift{partner.s} half a pace to the left. The wind drops by half. {if:rel:romantic}It is the most romantic thing anyone has done for you this winter.{else}It is the best idea anyone has had all day.{/if}`, fx: { bond: 1 } },
    },

    {
      id: 'g1_drift', ch: 1, bg: 'blizzard', mus: 'tension', title: 'The Drift',
      text: `Where the road should bend toward the keep, the mountain has simply come down across it: a bank of packed snow and splintered pine twice your height. Behind you, thin and patient, a wolf howls. Then another answers from the other side.

{partner.name} studies the bank, then you, with the look of someone who has already decided.`,
      a: { label: `Let {partner.name} do it. Stand back.`, skill: 'force', diff: 0.06, to: 'g1_gate',
        s: `{partner.name} sets both shoulders to the bank and walks forward. The drift does not so much break as retire. A path opens, wide enough for a cart, and somewhere behind you the wolf stops howling as if it has been told something.`,
        p: `It takes {partner.name} three tries and a shout. The path is narrow, but it is a path.`, f: `The bank shifts and buries {partner.name} to the waist. You dig {partner.them} out with your hands. {partner.They} {partner.is} furious, and not with you.`,
        fx_s: { bond: 1, flag: 'cleared_drift' }, fx_f: { php: -3 } },
      b: [
        { when: 'class:ranger|class:rogue', label: `Find the firm line: dig where the pines held the snow.`, skill: 'inspect', diff: 0.14, to: 'g1_gate',
          s: `The pines held a shelf under the snow. You tunnel through it in twenty minutes and lead {partner.name} after you, and for once the big one has to stoop.`, p: `You find a way through, a long, wet, cold one.`, f: `The shelf gives. You come out of the drift soaked and shaking.`, fx_p: { hp: -2 }, fx_f: { hp: -3, cond: 'frostbitten' } },
        { label: `Dig a tunnel, the slow way.`, skill: 'endure', diff: 0.2, to: 'g1_gate',
          s: `An hour of it, and your arms burn, but the tunnel holds.`, p: `You break through exhausted and half-frozen.`, f: `The tunnel caves twice. You get through the third time, blue-lipped.`, fx_p: { hp: -3 }, fx_f: { hp: -4, cond: 'frostbitten' } },
      ],
      c: { label: `Climb the cornice above the drift and drop down the far side.`, skill: 'flee', diff: 0.26, mods: [['class:rogue', 0.06], ['class:ranger', 0.04]], to: 'g1_gate',
        s: `Hands, knees, nerve. You drop into the road ahead of the drift and wave. {partner.name} has already gone through it and is waiting, looking mildly insulted.`, p: `You make it over with a few bruises and your pride in the snow behind you.`, f: `The cornice breaks. You fall a long way into something soft and cold.`, fx_p: { hp: -2 }, fx_f: { hp: -5, cond: 'frostbitten' } },
    },

    {
      id: 'g1_gate', ch: 1, bg: 'castle', mus: 'tension', title: 'The Postern', sfx: 'door',
      text: `Gallowmere Keep squats on a spur above a frozen tarn: grey towers with white shoulders, every window shuttered but one. The postern opens before you knock. Six crossbows come up with it.

'Hold,' says the man behind them. Captain Aldane has the face of a gate that has never once been opened for convenience. His eyes go to your papers, then to {partner.name}, then up. And up. 'The Lady wrote of a guest,' he says. 'She did not write of... that.'

Behind him, nine ward-lamps burn along the curtain wall, steady and green, humming like a held note.`,
      a: { label: `Show the Lady's letter and wait.`, skill: 'persuade', diff: 0.1, to: 'g1_hall',
        s: `He reads it twice, jaw working. 'Her hand,' he admits. The crossbows lower, one at a time. 'The road is shut behind you. Remember that you came in. Not that you were let.'`,
        p: `He reads it three times and lowers the crossbows grudgingly. 'You will be watched.'`, f: `'Letters can be forged,' he says, but the Lady's maid arrives, breathless, and vouches for you. The Captain does not forgive being overruled.`,
        fx_s: { flag: 'aldane_respects' }, fx_f: { flag: 'aldane_cold' } },
      b: [
        { when: 'class:fighter|class:bard', label: `Meet him as a professional. Ask about his watch rotation.`, skill: 'persuade', diff: 0.1, to: 'g1_hall',
          s: `Nothing opens a gate like being asked how it is guarded. He talks for a full minute, then catches himself and glares. 'Inside,' he says, and almost smiles.`, p: `He answers, gruffly, and lets you in.`, f: `'Do not mistake courtesy for weakness,' he says, and lets you in anyway, annoyed.`, fx_s: { flag: 'aldane_respects' }, fx_f: { flag: 'aldane_cold' } },
        { label: `Say nothing, and let {partner.name} step forward into the lamplight.`, skill: 'intimidate', diff: 0.04, to: 'g1_hall',
          s: `{partner.name} stops one pace from the Captain, close enough to read the stitching on his collar, and says nothing at all. The crossbowmen find urgent reasons to look at their boots. 'The Lady,' says Aldane, in a different voice, 'is expecting you.'`,
          p: `Aldane holds his ground, barely. A crossbow rattles somewhere behind him. 'Inside,' he says, tightly.`, f: `Aldane does not move. Aldane, you realise, has been looking at things that frighten him for forty years, and has made a habit of not stepping back. 'Inside,' he says. 'Slowly.'`,
          fx_s: { flag: 'aldane_wary', bond: 1 }, fx_f: { flag: 'aldane_cold' } },
      ],
      c: { label: `Ask about the ward-lamps. Green is a strange colour for a flame.`, skill: 'inspect', diff: 0.12, to: 'g1_hall',
        s: `'Ward-lamps,' says Aldane, surprised into answering. 'Wolves hate the light. Nine of them on the curtain wall, a working older than the keep. While they burn, nothing with teeth comes through.' He looks as if he regrets saying so.`,
        p: `'They keep the wolves off,' he says shortly, and stops.`, f: `'Mind your own business,' says Aldane, 'and your wide friend's.'`, fx_s: { flag: 'knows_wards' } },
      free: {
        persuade: { skill: 'persuade', diff: 0.12, to: 'g1_hall', s: `Your words land. The crossbows lower, one at a time.`, p: `It is enough, just.`, f: `It is not enough, but the Lady's maid arrives, and it no longer matters.`, fx_s: { flag: 'aldane_respects' }, fx_f: { flag: 'aldane_cold' } },
        intimidate: { skill: 'intimidate', diff: 0.1, to: 'g1_hall', s: `{partner.name} shifts {partner.their} weight, and so does everyone else.`, p: `Aldane stays where he is. Barely.`, f: `Aldane has seen worse than you, and says so.`, fx_s: { flag: 'aldane_wary' }, fx_f: { flag: 'aldane_cold' } },
        inspect: { skill: 'inspect', diff: 0.12, to: 'g1_hall', s: `You count nine lamps, six men, one captain who is more afraid than he looks.`, p: `You count the lamps and little else.`, f: `The snow makes it impossible to see anything.`, fx_s: { flag: 'knows_wards' } },
      },
    },

    {
      id: 'g1_hall', ch: 1, bg: 'manor', mus: 'tavern', title: 'The Great Hall',
      text: `The great hall of Gallowmere is warm in the way of rooms that have been warm for six hundred years: smoke-dark beams, a hearth you could stable a horse in, the smell of onions and old wax. Five people turn to look at you, and it is remarkable how many of them find something else to look at the moment they see {partner.name}.

Marrick the steward, dry and neat, with a ring of keys at his belt, takes your coats himself. Doctor Brandt, small and sharp, grey-gloved, shakes your hand and holds it a beat too long, taking your pulse without asking. By the door, her grey greatcoat hangs on a peg, black horn buttons with pewter rings. A lean young man in a hunting coat, Perrin, the Lady's nephew, lifts a glass to you without getting up. Wenna the cook leans out of the kitchen door with a ladle and an open face.

And on the stairs, one hand on the banister and one on a cane: the Lady Ysolde. Seventy, slight as a bird, with eyes that have never been surprised.

'You came,' she says. 'Good. And you brought {partner.them}. *Better.*'`,
      a: { label: `Let Marrick take your coats, and ask what a steward fears most in winter.`, skill: 'persuade', diff: 0.1, to: 'g1_lady',
        s: `Marrick's dry mouth twitches. 'Empty larders,' he says. 'Arithmetic that does not come out.' He glances up the stairs. 'Tomorrow, perhaps, I shall be able to say more.'`, p: `'Wood and flour,' says Marrick. 'In that order.' He is thinking of something else.`, f: `'Cold feet,' says Marrick, and turns away with your coats.`,
        fx_s: { flag: 'marrick_trusts' } },
      b: { label: `Take the Doctor's hand, and her measure.`, skill: 'inspect', diff: 0.1, to: 'g1_lady',
        s: `Quick eyes, careful hands, a physician's economy in everything. She is polite, and a little too interested in what you eat and how you sleep. She also wears a surgery key on a blue ribbon, and the buttons on her greatcoat match, all six of them.`,
        p: `Brisk, precise, a little too interested in your health. You cannot tell why that bothers you.`, f: `She is charming and tells you nothing. You came away with the sense of having been checked for flaws.` },
      c: { label: `Drift to the kitchen door. The cook looks like she tells the truth.`, skill: 'persuade', diff: 0.08, to: 'g1_lady',
        s: `Wenna presses a hot pasty into each of your hands before you have said a word. 'Two days of snow and no one's happy,' she says, 'but I'll feed anyone who's civil.' She looks {partner.name} up and down. 'Twice, in your case.'`,
        p: `Wenna talks about the weather and the state of her oven, which is a start.`, f: `'Mind the flour,' says Wenna, brisk and busy.`, fx_s: { flag: 'wenna_friend', bond: 1 } },
    },

    {
      id: 'g1_lady', ch: 1, bg: 'manor', mus: 'tension', title: 'The Lady Speaks',
      text: `The Lady Ysolde receives you in her sitting-room, a small, hot, over-furnished place that smells of camphor. 'Sit,' she tells you. 'Not you,' she tells {partner.name}. 'You would break the chair. Stand by the fire. It needs the company.'

She folds her hands on her cane. 'I am old and my heart is bad and I am not stupid. The winter stores are wrong. Marrick found it, and he will lay the books before me at dawn, and I would like him alive to do it. Someone in this house wants me quiet, and the nearest door to quiet is the tincture I take at night. I have stopped taking it. I have not said why. Not to anyone.'

'I cannot tell you who,' she says. 'I can tell you the road is shut, the wards are old, and I have nine days.'`,
      a: { label: `Swear to keep Marrick alive tonight.`, to: 'g1_dinner',
        s: `The Lady's eyes soften by a fraction of a degree. 'Good. Then take this.' She presses a fur-lined cloak into your arms. 'It was my husband's. It will keep the winter out.'`, fx: { bond: 1, flag: 'sworn_guard', item: 'furs' } },
      b: { label: `Ask her what exactly is in the tincture, and who handles it.`, skill: 'inspect', diff: 0.1, to: 'g1_dinner',
        s: `'Foxglove,' she says. 'Brandt makes it, and seals every bottle of mine in green wax, the house colour. Her own surgery stock is sealed in blue. Wenna carries the bottle, Marrick holds the cabinet key. In nine years nobody has ever misused it. Nobody has ever needed to.'`,
        p: `'Foxglove,' she says. 'Made by Brandt. Carried by Wenna. That is all there is to it.'`, f: `'A heart tincture,' she says. 'You are tiring me.'`, fx_s: { flag: 'knows_wax' } },
      c: { label: `Tell her plainly that a name would help.`, skill: 'persuade', diff: 0.22, to: 'g1_dinner',
        s: `The Lady looks at you for a long time. 'If I had a name,' she says, 'I would not have needed a stranger. Watch their hands. People lie with faces. They are worse with hands.'`, p: `'I have suspicions, not names,' she says. 'And I will not hang anyone on suspicion.'`, f: `'No,' says the Lady. That is the whole of the answer.`, fx_s: { bond: 1 } },
      free: {
        persuade: { skill: 'persuade', diff: 0.16, to: 'g1_dinner', s: `The Lady listens, and relaxes by the width of a sigh.`, p: `The Lady listens, noncommittal.`, f: `The Lady listens without hearing.`, fx_s: { bond: 1 } },
        inspect: { skill: 'inspect', diff: 0.14, to: 'g1_dinner', s: `Her hands shake, her eyes do not. She is more afraid of the people she loves than the ones she does not.`, p: `She is very tired, and very frightened.`, f: `She is a very good liar, you decide, or an honest one.` },
      },
    },

    {
      id: 'g1_dinner', ch: 1, bg: 'manor', mus: 'tavern', title: 'A Quiet Dinner',
      text: `Dinner at Gallowmere is served at a table built for twenty and set for six. The soup is excellent. The conversation is not.

Perrin has been drinking since the hall, and Marrick has been counting every glass. 'You might,' Perrin says to the steward, quite pleasantly, 'try not to look like a bailiff.' 'I shall look like what I am,' says Marrick, 'at dawn, when I lay the winter books before the Lady. Then we shall all know the arithmetic.' Nobody speaks. Doctor Brandt reaches across and tops up the Lady's cup, murmuring about her heart. The Lady puts her hand over the rim without looking. Captain Aldane eats like a man defusing something.

{partner.name} has not touched the soup. {partner.They} {partner.is} watching the room.`,
      a: { label: `Watch hands, not faces. The Lady's advice.`, skill: 'inspect', diff: 0.12, to: 'g1_night',
        s: `Perrin's hands shake with drink and worse. Aldane's are steady and clenched. The Doctor's are very still, and very clean, and when Marrick says the word *arithmetic* the left one tightens on the jug.`, p: `Perrin's hands shake. Aldane's clench. Someone else's goes tight, but you look away a moment too soon.`, f: `Hands, hands. A wine glass. A spoon. Nothing.`, fx_s: { flag: 'saw_brandt_flinch' } },
      b: [
        { when: 'class:bard|class:rogue', label: `Draw Perrin out. A drunk young man is a library with the doors open.`, skill: 'persuade', diff: 0.1, to: 'g1_night',
          s: `Three stories and a toast later, Perrin is telling you about the money he owes, the people he owes it to, and how Marrick said no to the next loan. 'Not that I would ever,' he adds, laughing too loudly. 'Not *ever.*'`, p: `Perrin tells you he is in debt, and that Marrick has been strict. The rest is wine.`, f: `Perrin tells a joke you have heard before, and slides, laughing, under the table.`, fx_s: { flag: 'perrin_debt' } },
        { label: `Strike up conversation with the Captain, who is too quiet.`, skill: 'persuade', diff: 0.16, to: 'g1_night',
          s: `Aldane thaws by one degree. 'Marrick doesn't like me,' he says. 'He wants my wages cut. I don't like him. I would still not put a knife in a man at dinner.' It is the longest thing he has said.`, p: `Aldane grunts about wages and about the steward's cleverness.`, f: `Aldane eats in silence, and stays silent after.`, fx_s: { flag: 'aldane_wage' } },
      ],
      c: { label: `Stay close to Marrick. You have given your word, or you mean to.`, skill: 'protect', diff: 0.1, to: 'g1_night',
        s: `You sit next to him, and {partner.name} takes the chair behind. Marrick glances from one of you to the other, and for the first time all evening his dry face relaxes. 'You are very reassuring,' he says to {partner.name}. 'It must be exhausting.'`, p: `Marrick tolerates your presence, politely, and flinches once when a door slams.`, f: `Marrick moves seats twice to get away from your hovering.`, fx_s: { bond: 1, flag: 'marrick_trusts' } },
      free: {
        trick: { skill: 'trick', diff: 0.16, to: 'g1_night', s: `You knock a glass; every eye goes to the spill, and yours go to every face.`, p: `A fine distraction, a poor harvest.`, f: `You knock the glass over and look like a fool.`, fx_s: { flag: 'saw_brandt_flinch' } },
        intimidate: { skill: 'intimidate', diff: 0.18, to: 'g1_night', s: `You stare around the table until someone looks away. Several people do.`, p: `Most of the table finds its soup interesting.`, f: `Nobody is impressed.` },
        inspect: { skill: 'inspect', diff: 0.12, to: 'g1_night', s: `Hands, faces, who looks at whom. You collect a great deal, none of it proof.`, p: `You collect a few looks, no more.`, f: `The soup is very hot, and it distracts you.` },
      },
    },

    {
      id: 'g1_night', ch: 1, bg: 'manor', mus: 'tension', title: 'The Long Night',
      text: `By ten the keep has gone to bed, or pretends to. The wind has found the shutters. The Lady's door has a bolt on the inside, and you heard it slide home. Marrick's counting-house, at the end of a long cold gallery, still has a line of lamplight under its door.

You promised to keep watch. The question is where.`,
      a: { label: `Sit in the gallery outside the counting-house, where the steward works.`, to: 'g1_wolves',
        s: `Marrick's lamp burns until almost midnight. At ten, Wenna passes with a tray, a nightcap for the steward, steaming. 'He won't sleep otherwise,' she says. At eleven, you hear him humming. At midnight, the wards go out.`, fx: { flag: 'watch_marrick' } },
      b: { label: `Walk the curtain wall with Captain Aldane's sentries.`, to: 'g1_wolves',
        s: `The wall is cold enough to hurt. The ward-lamps hum below you, nine green stars. The sentries tell you, unprompted, that the Captain has been jumpy all week. At midnight, the first lamp gutters, then the second.`, fx: { flag: 'watch_wall' } },
      c: { label: `Rest with {partner.name} in the hall, by the last of the fire. You will hear anything that matters.`, to: 'g1_wolves',
        s: `You sit with your back against {partner.name}'s side and the fire on your face, and talk about nothing for an hour, and it is the first time the keep has felt like anything but a trap. At midnight, every lamp in the courtyard goes dark at once.`, fx: { bond: 1, hp: 3, flag: 'rested_together' } },
    },

    {
      id: 'g1_wolves', ch: 1, bg: 'blizzard', mus: 'combat', title: 'Teeth in the Dark', sfx: 'roar',
      text: `The ward-lamps die one by one, as if a hand were running along the wall pinching out wicks. The humming stops. In the silence there is only the blizzard and, much closer than it ought to be, the scrape of claws on the courtyard stones.

They come in through the broken postern: grey, lean, silent, and not afraid. The pack that has followed you all day has been waiting for exactly this. Across the courtyard, doors bang open and half the keep stumbles out into the snow in nightclothes. {partner.name} is already moving.`,
      combat: {
        enemies: [{ type: 'wolf' }, { type: 'wolf' }, { type: 'wolf' }],
        tactic: [
          { when: 'class:ranger', label: `Put an arrow through the lead wolf before it reaches the steps.`, skill: 'ranged', diff: 0.08, one: true, dmg: [10, 16], stun: true, sfx: 'arrow', s: `The lead wolf drops mid-stride, and the pack falters.`, p: `The arrow grazes it; it yelps and swerves.`, f: `The arrow skims off the ice.` },
          { label: `{partner.name} drags the broken postern across the gap and sits against it.`, skill: 'force', diff: 0.05, one: true, dmg: [10, 16], stun: true, sfx: 'crit', s: `A door that took four men to hang goes across the gap like a bedsheet. {partner.name} sits against it. Two wolves hit it, bounce, and discover a sudden interest in the far side of the mountain.`, p: `{partner.name} gets the door most of the way across, and takes a bite on the arm for the privilege.`, f: `The hinge gives. The door falls. {partner.name} falls with it, swearing.` },
        ],
        win: 'g1_aftermath', lose: 'g1_wolves_lost', loseCond: 'bruised',
        winText: `The last wolf slinks away into the white. The courtyard is full of breath and ragged cursing. Aldane's sentries are bleeding, but alive. {partner.name} stands in the gap with a wolf's jaw hanging from {partner.their} sleeve, and no one, you notice, says a word.`,
        loseText: `A weight hits your back. The stars go out, and the last thing you hear is {partner.name}'s voice, very loud, and very far away.`,
      },
    },

    {
      id: 'g1_wolves_lost', ch: 1, bg: 'manor', mus: 'sad', title: 'Dragged Inside', rest: true,
      text: `You wake by the hearth in the great hall with your boots off and your ribs bound. The fire is high. Somebody has put a cup of something hot in your hands. Across the room, {partner.name} sits against the wall with a mauled sleeve and the expression of someone who would very much like to be asked how long ago it was.

'Hours,' says Wenna, from the kitchen door. '{partner.They} dragged you in by the collar and held the door till the Captain's men drove them off.' She pauses. 'Don't tell {partner.them} I said so.' {partner.name} does not look up. {partner.They} {partner.is} listening anyway.`,
      a: { label: `Thank {partner.name}. Properly, this time.`, to: 'g1_aftermath', s: `{partner.They} wave{partner.s} it off, and then, when you do not stop, put{partner.s} a hand on your shoulder, briefly, with great care.`, fx: { bond: 2 } },
      b: { label: `Ask Wenna what happened to the ward-lamps.`, to: 'g1_aftermath', s: `'Doused,' she says. 'Every one. Water, not wind. The wicks were wet. Don't ask me who.'`, fx: { flag: 'lamps_doused' } },
      c: { label: `Stand up, wince, and go find out what you missed.`, to: 'g1_aftermath', s: `You do not do it gracefully. But you do it.` },
    },

    {
      id: 'g1_aftermath', ch: 1, bg: 'blizzard', mus: 'tension', title: 'Roll Call',
      text: `Dawn comes up grey and violent over the tarn. The courtyard is littered with trampled snow, broken lamps and a single dead wolf. Captain Aldane walks the line of the household with a lantern, counting. Perrin, wrapped in a blanket and shaking. Doctor Brandt, hair undone, with a bag at her feet and blood on her gloves from tending a sentry. Wenna with a poker. The Lady at an upper window, grey-faced.

'Nine lamps,' Aldane says, very quietly. 'Every one doused by hand. Someone in this keep wanted the wolves in.' His eyes go round the courtyard and stop. 'Where,' he says, 'is the steward?'

Before anyone can answer, a scream comes from inside the keep: thin, high, and terribly short.`,
      a: { label: `Run for the scream.`, to: 'g2_scream', s: `You and {partner.name} hit the doors at the same moment, and for once {partner.they} {partner.is} slower.`, fx: { flag: 'ran_first' } },
      b: { label: `Look at the nearest ward-lamp first. Water, or wind?`, skill: 'inspect', diff: 0.1, to: 'g2_scream',
        s: `The wick is wet to the root, and there is a faint rime of frost on the glass where something cold was poured in. You put it in your pocket. You hear the second scream as you start to run.`, p: `The wick is wet. That is all you take with you.`, f: `A lamp is a lamp. You run.`, fx_s: { flag: 'lamp_wet' } },
      c: { label: `Put {partner.name} between the Lady's window and the courtyard, and then run.`, to: 'g2_scream', s: `{partner.name} plants {partner.themself} in the doorway beneath the Lady's window and nods you on. 'Go,' {partner.they} say{partner.s}. 'I have the stairs.'`, fx: { bond: 1 } },
    },
  ], 'gallowmere');
})(typeof window !== 'undefined' ? window : globalThis);
