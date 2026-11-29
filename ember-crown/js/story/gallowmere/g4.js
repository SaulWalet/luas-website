/* The Winter Guests of Gallowmere, chapter 4: The Frozen Tarn.
   The partner's size is a strength and, on thin ice, a limit. Motivations, how you met and the partner's traits colour the options. */
(function (g) {
  'use strict';
  // three places to search, in any order; once all are done the trail leads across the ice
  const AFTER_LOC = [['did:g4_greenhouse&did:g4_icehouse&did:g4_chapel', 'g4_tarn'], ['', 'g4_hub']];

  g.RPG.addScenes([
    {
      id: 'g4_hub', ch: 4, start: true, bg: 'blizzard', mus: 'explore', title: 'Four Days of Snow',
      text: `{if:flag:lady_weak}The Lady has not left her bed since the supper. She sleeps, mostly. When she wakes she asks, in a voice like paper, whether you have found it yet.{else}The Lady is up, pale, with a stick in each hand and an iron will, and she is giving orders again. She is, you gather, enjoying it.{/if}

The fourth morning dawns clear and brutally bright. The ward-lamps stand dark in the daylight. Smoke goes straight up from every chimney. The road, you are told, will be passable in three days, perhaps two, and then the household will scatter, and whatever was done here will go with them.

{if:flag:aldane_ally}Captain Aldane waits at the foot of the stairs with his hat in his hands. 'Tell me where to dig,' he says.{else}You have three places left to look, and not much time.{/if}`,
      a: [
        { when: 'did:g4_greenhouse', label: `Leave the glasshouse. You have seen what it has to give.`, to: 'g4_hub',
          s: `Fogged glass, green leaves, a brass tap dripping. You stand in the cold and run through what the plants told you, again.` },
        { label: `Search the glasshouse behind the kitchen, where the Lady's foxglove is grown.`, to: 'g4_greenhouse' },
      ],
      b: [
        { when: 'did:g4_icehouse', label: `Warm your hands in the kitchen. The ice-house can wait.`, to: 'g4_hub',
          s: `Wenna has hot bread and nothing to say. It is, in its way, a relief.` },
        { label: `Descend into the ice-house, where the keep's waste is dumped and the cold keeps everything.`, to: 'g4_icehouse' },
      ],
      c: [
        { when: 'did:g4_chapel', label: `Walk the cloister with {partner.name} and let the quiet settle.`, to: 'g4_hub',
          s: `The cloister is white and silent. {partner.name} walks slowly, hands behind {partner.their} back, a mountain taking a constitutional.` },
        { label: `Look in the keep's chapel. Marrick sat there every evening, Hesper says.`, to: 'g4_chapel' },
      ],
    },

    {
      id: 'g4_greenhouse', ch: 4, bg: 'forest', mus: 'explore', title: 'The Glasshouse',
      text: `The glasshouse leans against the kitchen wall like a drunk against a friend. Inside it is shockingly warm and green after the white of the yard: beds of foxglove forced into bloom in the dead of winter, purple bells nodding on their stems. A potting bench. A brass tap. A shelf of seed-tins labelled in a small, crisp hand.

{partner.name} has to stoop at the door, and stoops again for every beam. The glass rings faintly in {partner.their} wake. {if:p.trait:cheerful|p.trait:charming}{partner.They} {partner.has} the grace to look apologetic.{else}{partner.They} {partner.is} very careful where {partner.they} put {partner.their} elbows.{/if}`,
      a: { label: `Go through the notebook on the bench: dosages, dates, the Lady's name at the top of each page.`, skill: 'inspect', diff: 0.14, mods: [['bg:scholar', 0.06], ['trait:curious', 0.05], ['mot:knowledge', 0.05]], to: AFTER_LOC,
        s: `Neat, clinical, damning only to someone who knows what to look for. A column of doses, graduated week by week; the Lady's weight; and then, on the last page, in the same careful hand, a table headed *lethal threshold, adult male, 12 stone.* A physician's note, you tell yourself. Physicians keep such notes. Marrick weighed twelve stone.`,
        p: `A tidy record of foxglove doses. There is a page you cannot read, because someone has torn it out.`, f: `Columns of figures, Latin, and a pressed flower. If it means anything, it is above your head.`,
        fx_s: { clue: 'foxglove', flag: 'brandt_notes' }, fx_p: { flag: 'brandt_notes' } },
      b: { label: `Look for anything that does not belong: footprints, scraps, a missing tool.`, skill: 'inspect', diff: 0.12, to: AFTER_LOC,
        s: `On the potting bench, behind a pile of clay pots, stands a blue enamel kettle with a long, thin spout, a physician's kettle, the kind used for steam-inhalations. The spout is coated white with fresh limescale, and when you tilt it, the last of the water runs out ice-cold. It has been used, and not for tea.`,
        p: `A kettle, a bench, a drip. The kettle has been used recently, you think.`, f: `The glasshouse tells you nothing but that foxglove prefers a warm bed.`,
        fx_s: { clue: 'ice', flag: 'kettle_found' }, fx_p: { flag: 'kettle_found' } },
      c: { label: `Dig in the freshly turned bed at the back. Someone has been burying something.`, skill: 'force', diff: 0.16, to: AFTER_LOC,
        s: `{partner.name} takes the spade out of your hands, apologetically, and the bed goes over in three scoops. Under it, wrapped in oilcloth, lies a torn-out page from the notebook: the dosage table, with a note in the margin in the same crisp hand: *Nightcap. Ten o'clock. Hope the old man's heart is as bad as he says.*`,
        p: `{partner.name} digs. Under the roots, a scrap of oilcloth, empty. Whatever was here has been moved.`, f: `The bed is full of foxglove roots and little else. You apologise to the plants.`,
        fx_s: { flag: 'brandt_notes', clue: 'foxglove' }, fx_p: { flag: 'brandt_notes' } },
      free: {
        inspect: { skill: 'inspect', diff: 0.12, to: AFTER_LOC, s: `Notebook, kettle, bench. The truth is in the details.`, p: `A few details, nothing firm.`, f: `Nothing.`, fx_s: { flag: 'brandt_notes' } },
        attack: { skill: 'force', diff: 0.14, to: AFTER_LOC, s: `Under the flowerbed, a page.`, p: `Nothing under the flowerbed.`, f: `You wreck a flowerbed.`, fx_s: { flag: 'brandt_notes', clue: 'foxglove' } },
      },
    },

    {
      id: 'g4_icehouse', ch: 4, bg: 'dungeon', mus: 'tension', title: 'The Ice-House',
      text: `The ice-house is a domed brick pit dug into the north bank, where the keep stores ice cut from the tarn in January. A narrow shaft, a ladder, and below it a cold so complete that your lungs hurt. It is where the keep drops everything it cannot burn and does not want found.

{partner.name} puts a boot on the top rung, tests it, and withdraws it with great dignity. 'I will hold the rope,' {partner.they} say{partner.s}. It is the only reasonable thing to say; the shaft is a third of {partner.their} width. You go down alone, with a lantern and a line round your waist, and the rope pays out above you like the spine of a very patient animal.`,
      a: { label: `Search the sawdust beneath the ice-blocks, where small things disappear.`, skill: 'endure', diff: 0.2, mods: [['item:furs', -0.08], ['trait:stoic', -0.05], ['fear:darkness', 0.08]], to: AFTER_LOC,
        s: `Your fingers are numb. Your lantern is guttering. But beneath a layer of sodden sawdust, in the hollow behind the third block, you find a small glass bottle with an empty cork and a blue wax seal: the surgery's colour, not the Lady's green. The label has been scraped off. The glass smells, faintly, of something sweet and bitter.`,
        p: `You find a small glass bottle, and lose feeling in two fingers. The wax on its neck is blue.`, f: `The cold gets to you before you find anything. {partner.name} hauls you up bodily, blue-lipped.`,
        fx_s: { item: 'vial', clue: 'vial' }, fx_p: { item: 'vial', clue: 'vial', cond: 'frostbitten' }, fx_f: { hp: -4, cond: 'frostbitten' } },
      b: { label: `Study the ice-blocks and the tally-board on the wall: what came in, and what went out.`, skill: 'inspect', diff: 0.14, to: AFTER_LOC,
        s: `The ice-house has its own tally, kept in Marrick's small neat hand: venison, mutton, butter, all marked *in* in October, and marked *out* in rapid succession, long before the first snow. The ice-house was emptied of meat for the winter by someone who told the keep it was being *sent to the valley.* It was not sent to the valley. The valley, you suspect, never saw it.`,
        p: `Marrick's tally-board shows far more going out than coming in.`, f: `Numbers, chalk, cold.`, fx_s: { clue: 'stores' }, fx_p: { flag: 'tally_seen' } },
      c: { label: `Let {partner.name} lower you the rest of the way, and haul on the rope while you swing the lantern into the corners.`, skill: 'flee', diff: 0.14, to: AFTER_LOC,
        s: `You swing like a pendulum in the cold dark, and the lantern finds it: a glass bottle with a blue wax seal, nudged into a crevice between two blocks. {partner.name} lifts you, and the rope, and the whole business, up the shaft in one steady pull. 'Found something?' {partner.they} ask{partner.s}. 'Maybe,' you say, through chattering teeth.`,
        p: `The lantern shows you something small and dark. By the time you reach it, you are too cold to feel your fingers.`, f: `The rope swings. The lantern goes out. {partner.name} pulls you up and says nothing, with enormous tact.`,
        fx_s: { item: 'vial', clue: 'vial' }, fx_p: { item: 'vial', clue: 'vial', cond: 'frostbitten' }, fx_f: { hp: -3 } },
      free: {
        inspect: { skill: 'inspect', diff: 0.14, to: AFTER_LOC, s: `A bottle, tucked into a crevice between two blocks.`, p: `Something small, in the dark.`, f: `Only ice.`, fx_s: { item: 'vial', clue: 'vial' }, fx_p: { clue: 'vial' } },
      },
    },

    {
      id: 'g4_chapel', ch: 4, bg: 'manor', mus: 'sad', title: 'The Chapel',
      text: `The Gallowmere chapel is a small stone room with a barrel vault, six pews, and an altar with a faded cloth. A single red lamp burns under the east window. In the second pew, on the right, someone has worn a shallow hollow in the oak, the kind that forms over twenty years of one man sitting in exactly the same place.

Marrick's pew. {partner.name} stands in the doorway, since the pews were built for smaller people, and does not come further in. {if:p.class:cleric|p.class:bard}{partner.They} {partner.has} the look of someone who has sung in rooms like this.{else}{partner.They} seem{partner.s} to feel it is not the place for boots.{/if}`,
      a: { label: `Search Marrick's pew: the hymnals, the cushion, the underside of the shelf.`, skill: 'inspect', diff: 0.14, to: AFTER_LOC,
        s: `Behind the third hymnal, in the shelf's cavity, lies a folded paper in Marrick's precise hand, dated the night he died. *If I do not wake, ask Wenna what she saw at midnight. The Doctor holds the almoner's keys, and the Doctor's seal is blue. The books are behind the third panel in the counting-house. Tell the Lady. Tell her I tried.*`,
        p: `Behind a hymnal, a folded paper, half-eaten by damp. You can read *Wenna* and *blue.*`, f: `Hymnals, dust, and a lot of prayers for a dry roof.`,
        fx_s: { flag: 'marrick_note', clue: 'witness' }, fx_p: { flag: 'marrick_note' } },
      b: { label: `Look under the altar cloth. People hide things where they feel safest.`, skill: 'inspect', diff: 0.18, mods: [['class:cleric', 0.06], ['bg:acolyte', 0.06]], to: AFTER_LOC,
        s: `Under the cloth, a small oilcloth packet. In it, a bundle of receipts bearing a blue wax seal, a cup and a pair of crossed keys, each one marking a sale of winter stores to the Salt Guild factor, each one signed *for the Lady.* Marrick must have been copying them, one by one.`,
        p: `Under the cloth, a few receipts. The seal on them is blue. The rest is smeared.`, f: `The cloth is clean. The altar is bare. You feel slightly embarrassed.`,
        fx_s: { clue: 'ledger', flag: 'blue_receipts' }, fx_p: { flag: 'blue_receipts' } },
      c: { label: `Light a candle, sit in the pew, and let {partner.name} sit with you, for a moment, in the quiet.`, to: AFTER_LOC,
        s: `You sit. {partner.name} sits beside you, on the floor, because the pew is not an option. For a long time neither of you says anything. Then {partner.name} says, very quietly, 'Do you remember *{partner.sharedMemory}*?' You do. It helps more than it should.`, fx: { hp: 3, bond: 2 } },
      free: {
        inspect: { skill: 'inspect', diff: 0.14, to: AFTER_LOC, s: `A note behind a hymnal.`, p: `A half-ruined note.`, f: `Nothing.`, fx_s: { flag: 'marrick_note', clue: 'witness' }, fx_p: { flag: 'marrick_note' } },
        magic: { skill: 'magic', diff: 0.2, to: AFTER_LOC, s: `A flicker: the paper behind the hymnal, hidden from the eye.`, p: `A hint of something hidden.`, f: `A candle-flame, nothing more.`, fx_s: { flag: 'marrick_note', clue: 'witness' }, fx_p: { flag: 'marrick_note' } },
      },
    },

    {
      id: 'g4_tarn', ch: 4, bg: 'blizzard', mus: 'tension', title: 'The Frozen Tarn',
      text: `Aldane's sentries found the tracks at first light: the long, parallel scores of a sledge, running across the frozen tarn from the keep's back gate to the old boathouse on the far shore, and back again. A sledge that was loaded going out and light coming home. 'Somebody's been carrying things to the boathouse all winter,' he says. 'I'd like to know what.'

The tarn is two hundred yards of grey-green ice. It sings under the wind, a long, low note, like a bow drawn across a bass string. {partner.name} stands at the shore and looks at it for a long time. 'No,' {partner.they} say{partner.s}, with finality. 'Not that way.'`,
      a: { label: `Rig a drag-sledge, spread the load, and have {partner.name} cross last, on {partner.their} belly.`, skill: 'endure', diff: 0.14, to: 'g4_wolves',
        s: `It takes half an hour and every plank in the boat-shed. {partner.name} crosses the whole width of the tarn on hands and knees, on a raft of lashed timber, with the ice groaning under every handspan. It is not graceful. It is the single bravest thing you have ever seen. On the far shore, {partner.they} lie{partner.s} face-down in the snow for a minute, and then laugh{partner.s} out loud.`,
        p: `The ice cracks twice under the raft, but holds. {partner.name} reaches the far shore white-faced and shaking.`, f: `A long crack runs across the ice behind you. {partner.name} goes in to the thigh, and you drag {partner.them} out between you, soaked and swearing.`,
        fx_s: { bond: 2, flag: 'crossed_together' }, fx_p: { bond: 1, flag: 'crossed_together' }, fx_f: { php: -4, flag: 'crossed_together' } },
      b: { label: `Run it. A light person on ice crosses fast, and the others go round by the shore.`, skill: 'flee', diff: 0.22, mods: [['height:short', 0.05], ['build:slight', 0.05], ['build:lean', 0.03], ['build:broad', -0.05], ['build:muscular', -0.04]], to: 'g4_wolves',
        s: `You skim the ice at a dead run, hearing it sing and shift beneath you, and reach the far shore before you have time to be frightened. {partner.name} and Aldane's men follow round the headland an hour later, resentful and out of breath.`,
        p: `You make it across with the ice cracking twice behind you. You do not look back.`, f: `The ice drops away under one foot. You go in to the knee, then the waist, and scrabble out, frozen and humiliated.`, fx_p: { hp: -2 }, fx_f: { hp: -4, cond: 'frostbitten' } },
      c: { label: `Take the long way round by the shore: slower, but dry.`, skill: 'endure', diff: 0.18, to: 'g4_wolves',
        s: `Three hours in knee-deep drifts, along a shoreline that was never meant for walkers. You arrive at the boathouse exhausted and dry, to the evident surprise of the wolves, who had not expected company this soon.`, p: `Three hours of misery. You arrive spent.`, f: `Four hours, a lost boot, and a fall into a snowbank. You arrive frozen and hobbling.`, fx_p: { hp: -2 }, fx_f: { hp: -3, cond: 'frostbitten' } },
      free: {
        flee: { skill: 'flee', diff: 0.22, to: 'g4_wolves', s: `You run, the ice sings, you arrive.`, p: `You run, the ice cracks, you arrive.`, f: `You run, and go in.`, fx_f: { hp: -4, cond: 'frostbitten' } },
      },
    },

    {
      id: 'g4_wolves', ch: 4, bg: 'blizzard', mus: 'combat', title: 'The Pack Returns', sfx: 'roar',
      text: `The boathouse door is open, banging on its hinges in the wind. Around it, in a half-circle in the snow, stand the wolves: a pack you recognise by the scars on the lead one's muzzle. They have been waiting, with the dreadful patience of hungry things, for exactly this: strangers, alone, a long way from a ward-lamp.

{partner.name} steps forward and puts {partner.themself} in front of you, and for a moment, the pack halts. The lead wolf's ears go flat. It is, you think, the first creature in its life to have looked up at something that looked back.`,
      combat: {
        enemies: [{ type: 'wolf' }, { type: 'wolf' }, { type: 'wolf' }, { type: 'wolf' }],
        survive: 5,
        tactic: [
          { when: 'class:mage|class:cleric', label: `Light the whole shoreline with a burst of fire, and let the pack remember what fire is.`, skill: 'magic', diff: 0.12, dmg: [8, 14], stun: true, sfx: 'spell', s: `The snow goes orange. The wolves scatter, snarling, and for a precious few seconds the shoreline belongs to you.`, p: `Fire licks the snow. The wolves back off, grudgingly.`, f: `The wind eats the flame before it grows.` },
          { label: `{partner.name} roars, once, an honest, bone-shaking roar. The pack flinches as one.`, skill: 'intimidate', diff: 0.06, dmg: [8, 14], stun: true, sfx: 'roar', s: `The sound rolls across the tarn and comes back doubled. Two of the three wolves bolt for the trees. The third, the lead one, holds its ground for three heartbeats, and then follows them.`, p: `The pack falters. The lead wolf does not.`, f: `The wolves are hungry enough to be brave.` },
        ],
        win: 'g4_boathouse', lose: 'g4_wolves_lost', loseCond: 'frostbitten',
        winText: `Dawn is a long way off, but the wolves have remembered they have other places to be. The last grey shadow slips into the trees. {partner.name} sits down in the snow with a wolf's teeth-marks in {partner.their} sleeve and the look of someone who has had quite enough of mountain animals.`,
        loseText: `The pack closes in, and you go down under a weight of fur and cold. The last thing you hear is {partner.name}, very loud, and then the wind drowns even that.`,
      },
    },

    {
      id: 'g4_wolves_lost', ch: 4, bg: 'dungeon', mus: 'sad', title: 'Fire in the Boathouse', rest: true,
      text: `You wake in the boathouse with a fire at your feet, lit in an old oil-drum, and your boots drying on its rim. {partner.name} sits against the wall with a ragged blanket over {partner.their} shoulders, watching the door like a dog that has lost a fight and does not intend to lose another.

'They went,' {partner.they} say{partner.s}, 'eventually.' You do not ask how. {partner.They} {partner.has} the look of someone who has said a few unflattering things to a pack of wolves at some length. 'Eat something,' {partner.they} add{partner.s}, and hand{partner.s} you half a cold pasty with great ceremony.`,
      a: { label: `Eat. Thank {partner.name}. Then get on with it.`, to: 'g4_boathouse', s: `It is the best cold pasty of your life.`, fx: { bond: 1 } },
      b: { label: `Ask {partner.name} what {partner.they} {partner.was} thinking, standing alone against a pack.`, to: 'g4_boathouse', s: `'That you were behind me,' {partner.they} say{partner.s}. It is not an answer. It is, you realise, the entire answer.`, fx: { bond: 2 } },
      c: { label: `Warm your hands and plan the next hour.`, to: 'g4_boathouse', s: `The fire is good. The plan is short.` },
    },

    {
      id: 'g4_boathouse', ch: 4, bg: 'dungeon', mus: 'tension', title: 'The Old Boathouse',
      text: `The boathouse is a long, low shed on rotting piles, with a slipway full of ice and the ribs of a boat nobody has launched in twenty years. Someone has been using it. The cobwebs are broken at the door. A lean-to stove has been lit, and recently. A sledge stands against the back wall, its runners glossy from use.

And in the stove, under a drift of ash, lie the charred remains of a bundle of papers. Most of it is cinders. But a few sheets have lain at the bottom of the stove, protected by the heap above, and have only browned.`,
      a: { label: `Lift out the survivors, one by one, and read them.`, skill: 'inspect', diff: 0.14, mods: [['trait:patient', 0.05], ['bg:scholar', 0.05]], to: 'g4_bribe',
        s: `Receipts. A dozen, half-burned, each marking a sale of the keep's winter stores to the Salt Guild factor, each stamped with a blue wax seal, a cup and a pair of crossed keys, each signed *for the Lady,* in a small, crisp hand you have seen, in a notebook, on a bench, in a glasshouse. Whoever kept the almoner's keys was the only one who could have sold the stores.`,
        p: `You rescue three sheets. Blue wax. Receipts. Part of a signature.`, f: `The paper crumbles to ash in your fingers, and with it, whatever the stove was hiding.`,
        fx_s: { clue: 'stores', flag: 'blue_receipts' }, fx_p: { flag: 'blue_receipts' } },
      b: { label: `Look over the sledge and the stove. Who has been here, and how often?`, skill: 'inspect', diff: 0.12, to: 'g4_bribe',
        s: `Two sets of footprints, one booted, one in a neat, narrow, indoor shoe, a shoe made for wooden floors and hearth-rugs, not for snow. The narrow prints go between the sledge and the stove and back, many times, and are very small. Whoever has been doing this has been doing it by themselves, on a sledge, and did not have the strength to do it quickly.`,
        p: `Two sets of tracks: one booted, one smaller.`, f: `Footprints, many and muddled.`, fx_s: { flag: 'small_prints' }, fx_p: { flag: 'small_prints' } },
      c: { label: `Take the sledge. If Aldane wants proof, here is the proof of a long winter's work.`, to: 'g4_bribe',
        s: `{partner.name} drags the sledge back across the ice behind {partner.them} like a toy. Aldane meets you at the north gate, takes one look at it, and says nothing for a very long time.`, fx: { flag: 'sledge_taken', bond: 1 } },
      free: {
        inspect: { skill: 'inspect', diff: 0.14, to: 'g4_bribe', s: `Receipts, tracks, ash.`, p: `A little, nothing more.`, f: `Ash.`, fx_s: { clue: 'stores', flag: 'blue_receipts' } },
      },
    },

    {
      id: 'g4_bribe', ch: 4, bg: 'manor', mus: 'tension', title: 'An Offer in the Gallery',
      text: `It is past midnight when you return. The keep is silent. The gallery of portraits is lit by a single lamp, and in the pool of its light, seated on a bench with her hands folded and a small velvet bag in her lap, sits Doctor Brandt.

'I wondered when you would be back,' she says. {if:flag:brandt_suspicious}Her voice is very even. 'I notice my surgery has been disturbed. I am not a woman who minds a search. I am a woman who minds *clumsiness.*'{else}Her voice is very even. 'You have been working hard, and I admire hard work.'{/if} She does not rise. 'I thought we might talk, as sensible people.'

She puts the velvet bag on the bench between you. It clinks. 'Do you know what a winter without stores does to a valley?' she says. 'I do. I have buried the children. Sit down.'`,
      a: [
        { when: 'mot:wealth|flaw:greedy', label: `Open the bag. Listen. It is, after all, a great deal of money.`, to: 'g4_eve',
          s: `A hundred gold crowns, and a note of hand against the Lady's silver. 'I never touched a hair of that old man's head,' she says, smoothly. 'But a truth may be told badly or well, and a keep may be saved or lost. Be sensible.' You count it twice. {partner.name} watches you count it, and says nothing, and the nothing is worse than a word.`, fx: { flag: 'bribed', bond: -2 } },
        { label: `Slide the bag back across the bench. 'No.'`, to: 'g4_eve',
          s: `She takes the bag back without a flicker. 'A pity,' she says, mildly. 'A very great pity.' She rises, and looks, for a moment, genuinely sorry. 'Goodnight.' You do not sleep.`, fx: { flag: 'refused_bribe', bond: 1 } },
      ],
      b: { label: `Smile, and play along. Say you might be persuaded, and let her talk.`, skill: 'trick', diff: 0.26, mods: [['trait:cunning', -0.06], ['trait:charming', -0.05], ['class:bard', -0.05], ['class:rogue', -0.04], ['flag:brandt_suspicious', 0.1]], to: 'g4_eve',
        s: `She takes the bait in the end, as clever people sometimes do, by being too clever. 'The old man was going to read the books to the Lady,' she says, softly. 'A week more and I could have put it all right. He would not wait a week.' She stops. Her eyes have gone very still. 'I should not have said that.' 'No,' you say. 'You should not.' She smiles, thinly. 'Prove it.'`,
        p: `She says a little more than she meant to, and a good deal less than you would like.`, f: `'You are a very poor liar,' says the Doctor, gently, and takes her bag, and leaves.`,
        fx_s: { flag: 'brandt_slip', bond: 1 }, fx_p: { flag: 'brandt_hint' } },
      c: { label: `Tell her what you think she is, to her face, and watch what she does.`, skill: 'intimidate', diff: 0.28, mods: [['trait:honorable', -0.05], ['mot:justice', -0.06], ['voice:commanding', -0.05]], to: 'g4_eve',
        s: `She does not flinch, quite. But her hands, which have been still the whole evening, tighten on the velvet. 'Very bold,' she says. 'Very loud. And very, very short of proof.' She rises. 'Dawn, then,' she says. 'We shall see who is believed.'`, p: `She listens, thin-lipped, and leaves without a word.`, f: `'How tiresome,' says Doctor Brandt, and walks away.`,
        fx_s: { flag: 'brandt_shaken' }, fx_p: { flag: 'brandt_hint' } },
      free: {
        trick: { skill: 'trick', diff: 0.28, to: 'g4_eve', s: `You nod, and hum, and she tells you more than she meant to.`, p: `She tells you a little.`, f: `She sees through it.`, fx_s: { flag: 'brandt_slip' }, fx_p: { flag: 'brandt_hint' } },
        persuade: { skill: 'persuade', diff: 0.3, to: 'g4_eve', s: `She wavers, for an instant, and a very little of the truth slips out.`, p: `She tells you nothing, but her eyes tell you something.`, f: `She smiles and leaves.`, fx_s: { flag: 'brandt_slip' }, fx_p: { flag: 'brandt_hint' } },
      },
    },

    {
      id: 'g4_eve', ch: 4, bg: 'manor', mus: 'sad', title: 'The Last Night',
      text: `You do not sleep. Nobody in Gallowmere does. The Lady has sent word through Hesper, who delivers it in a whisper, wide-eyed: at dawn, in the great hall, with the whole household present, the books will be read and a name will be said. 'Whatever you have,' the message ends, 'bring it. Whatever you do not have, find.'

You and {partner.name} sit up in the cold window-seat of your room, a blanket across both your knees. The tarn is a long grey blade under the moon. {if:rel:romantic}{partner.They} {partner.has} an arm round you, the kind of arm that has stopped needing to ask.{elif:rel:sibling}{partner.They} {partner.has} been awake as long as you have, and neither of you has said so.{elif:rel:sworn}{partner.They} sit{partner.s} very straight beside you, the way you did at the start of every watch you ever took together.{else}{partner.They} {partner.has} been quiet for an hour, which, for {partner.them}, is a speech.{/if}

You came here because someone asked. You have stayed because you *could.* {if:fear:alone}The thought of losing the one person who has stood beside you through all this settles in your chest like a stone.{elif:fear:failure}If you are wrong tomorrow, someone innocent will pay for it, and you will have to live with having been so sure.{elif:fear:betrayal}Somebody in this keep smiled at you across a dinner-table and meant nothing by it. The memory is a splinter.{else}Every shadow on the wall looks like a witness.{/if}`,
      a: { label: `Go over the whole case with {partner.name}, slowly, from the first letter to the last button.`, skill: 'inspect', diff: 0.1, mods: [['trait:curious', -0.05], ['trait:patient', -0.05], ['bg:scholar', -0.05]], to: 'g5_gather',
        s: `You lay it out between you in the dark, thread by thread, and {partner.name} asks the question you had not thought to ask, and then another. By two in the morning the shape of it is clear, and so are the gaps. 'We know what we can prove,' {partner.they} say{partner.s}. 'That is enough to be going on with.'`,
        p: `You go over it twice. The shape is clearer, but not whole.`, f: `You go over it in circles until the candle burns down.`,
        fx_s: { flag: 'case_rehearsed', bond: 1 }, fx_p: { flag: 'case_rehearsed' } },
      b: { label: `Talk about what you will do if you are wrong, or if the keep does not believe you.`, to: 'g5_gather',
        s: `'Then we are wrong,' {partner.name} says, after a long while. 'And we say so. And we try again.' It is not comfort. It is something better. You think of {partner.met}, and of how you came through that, and you sleep, at last, for an hour, with your head on a shoulder like a hill.`, fx: { bond: 2, hp: 3, flag: 'talked_it_out' } },
      c: { label: `Wake Aldane, Wenna and Perrin, one by one, and make sure they will be in the hall and will listen.`, skill: 'persuade', diff: 0.16, mods: [['flag:aldane_ally', -0.08], ['flag:wenna_friend', -0.06], ['flag:perrin_cleared', -0.04], ['flag:perrin_caught', -0.05]], to: 'g5_gather',
        s: `It takes the better part of the night. Aldane agrees at once, gruffly. Wenna wipes her hands and says she will say what she saw, to anyone, to the King. Even Perrin, very pale, nods. 'I was a fool,' he mumbles. 'Let me be a useful one.' You return to your room with the first grey light.`,
        p: `Aldane and Wenna agree. Perrin hides in his bedclothes. Two out of three is more than you feared.`, f: `Nobody wants to be woken, and nobody wants to be involved.`,
        fx_s: { flag: 'allies_rallied', bond: 1 }, fx_p: { flag: 'allies_rallied' } },
    },
  ], 'gallowmere');
})(typeof window !== 'undefined' ? window : globalThis);
