/* The Winter Guests of Gallowmere, chapter 2: The Cold Larder.
   Personalisation starts here: traits, backgrounds and physique colour the options; the partner's presence changes how people talk. */
(function (g) {
  'use strict';
  // after each interview: back to the hub, unless all three have been held
  const AFTER_Q = [['did:g2_q_perrin&did:g2_q_staff&did:g2_q_brandt', 'g2_night'], ['', 'g2_hub']];

  g.RPG.addScenes([
    {
      id: 'g2_scream', ch: 2, start: true, bg: 'dungeon', mus: 'tension', title: 'The Frozen Door', sfx: 'door',
      text: `The scream came from the north passage, past the surgery, where the keep's cold larder cuts into the rock. Hesper, the scullery girl, is on her knees on the flagstones with both hands over her mouth. Through the little iron grate at the foot of the larder door, in the blue dark, you can see a hand lying palm-up, with frost on its fingers.

The door is shut. Not locked: *shut*, as if it had grown into the frame. Its iron bar sits in the brackets, and white ice has crept out of the jamb like candle-wax. Behind you, boots on stone: Aldane, Doctor Brandt, Perrin, and Wenna, breathless, all stopping at once at the sight.

'Open it,' says Aldane, and, because nobody moves, he looks at {partner.name}.`,
      a: { label: `Let {partner.name} take the door.`, skill: 'force', diff: 0.1, to: 'g2_body',
        s: `{partner.name} gets two fingers behind the bar and *pulls*. The ice shrieks, the frame groans, and the door comes away in a shower of white. Nobody says anything. Nobody has to.`,
        p: `It takes everything {partner.they} {partner.has}. The door tears open, frame cracked, bar ruined, and {partner.name} is breathing hard.`, f: `The ice wins the first time, and the second. On the third, something in the frame gives with a crack like a gunshot, and the door falls inward.`,
        fx_s: { flag: 'partner_forced_door' }, fx_p: { flag: 'partner_forced_door' }, fx_f: { flag: 'partner_forced_door', php: -2 } },
      b: { label: `Stop. Look at the jamb before anyone touches it.`, skill: 'inspect', diff: 0.12, mods: [['class:rogue', 0.05], ['class:ranger', 0.03]], to: 'g2_body',
        s: `Ice, laid thick *into* the jamb from the inner edge outward, in the long scalloped pattern water makes when it is poured slowly from a spout. The door was not barred by a strong arm. It was barred by patience and something with a spout. A moment later {partner.name} opens it anyway, and the splintering frame is the only sound.`,
        p: `The ice in the jamb looks wrong, though you cannot say why. Then {partner.name} breaks it.`, f: `Ice is ice. {partner.name} opens the door while you are still squinting.`,
        fx_s: { clue: 'ice', flag: 'partner_forced_door' }, fx_p: { flag: 'partner_forced_door' }, fx_f: { flag: 'partner_forced_door' } },
      c: [
        { when: 'class:mage', label: `Warm the jamb with a spell until the ice lets go.`, skill: 'magic', diff: 0.16, to: 'g2_body',
          s: `Steam pours from the crack and the ice runs in sheets. The door sighs open on its own, bar unbent, frame whole. Beneath your spell you notice the shape the ice took when it formed: poured, not frozen by chance.`,
          p: `The ice yields, slowly. The door opens, with one hinge ruined.`, f: `Your spell fizzles against ice that wants to stay. {partner.name} has to finish the job.`,
          fx_s: { clue: 'ice', flag: 'door_gentle' }, fx_p: { flag: 'door_gentle' }, fx_f: { flag: 'partner_forced_door' } },
        { when: 'class:rogue|class:ranger', label: `Chip the ice from the bolt-seat with a knife and work the bar loose.`, skill: 'trick', diff: 0.18, to: 'g2_body',
          s: `Twenty minutes of careful work in a cold passage, with Aldane breathing down your neck. The bar comes free, the door opens unbent, and you saw how thickly the ice was laid on the inside of the jamb: poured, not frozen by chance.`,
          p: `The bar comes loose, and the door opens, scarred but whole.`, f: `The knife snaps. {partner.name} loses patience, politely.`,
          fx_s: { clue: 'ice', flag: 'door_gentle' }, fx_p: { flag: 'door_gentle' }, fx_f: { flag: 'partner_forced_door' } },
        { label: `Send Hesper for a kettle of hot water. Patience beats a crowbar.`, to: 'g2_body',
          s: `Hesper runs. The kettle comes, steaming. A slow, careful pour along the jamb and the door gives up its grip, whole and unbent, to the sound of Aldane clearing his throat in a way that says he would have preferred violence.`, fx: { flag: 'door_gentle' } },
      ],
      free: {
        attack: { skill: 'force', diff: 0.14, to: 'g2_body', s: `You heave. The door heaves back, and then gives.`, p: `The door comes open, a little at a time.`, f: `You put your shoulder out. {partner.name} finishes it.`, fx_s: { flag: 'partner_forced_door' }, fx_p: { flag: 'partner_forced_door' }, fx_f: { flag: 'partner_forced_door', hp: -2 } },
        inspect: { skill: 'inspect', diff: 0.12, to: 'g2_body', s: `You find the pour-marks in the ice. Then the door opens.`, p: `Something about the ice is wrong. Then the door opens.`, f: `Ice. White. Cold. Open.`, fx_s: { clue: 'ice', flag: 'partner_forced_door' }, fx_p: { flag: 'partner_forced_door' }, fx_f: { flag: 'partner_forced_door' } },
        magic: { skill: 'magic', diff: 0.16, to: 'g2_body', s: `Heat, and the ice runs. The door opens unbent.`, p: `The ice softens. The door opens.`, f: `The ice does not care.`, fx_s: { flag: 'door_gentle', clue: 'ice' }, fx_p: { flag: 'door_gentle' }, fx_f: { flag: 'partner_forced_door' } },
      },
    },

    {
      id: 'g2_body', ch: 2, bg: 'dungeon', mus: 'sad', title: 'What the Cold Kept',
      text: `The larder is a long vault of shelves and hanging game, glazed with rime. Marrick sits against the far wall as if he had stopped there to rest: in his shirtsleeves, his good coat folded neatly on a shelf beside him, his lips the colour of a slate. His right hand is clenched into a fist on his knee. His eyes are open.

{if:flag:partner_forced_door}Behind you {partner.name} stands very still in the ruined doorway, and you can feel the whole passage looking at {partner.them}, and then at the door.{else}Behind you, nobody speaks. The passage is very quiet.{/if} Aldane is the first to find his voice. 'Nobody touches anything,' he says. Nobody moves. You are the only ones he has said it to.`,
      a: [
        { when: 'class:cleric|class:mage', label: `Kneel and examine the body. The dead have manners, if you ask them properly.`, skill: 'heal', diff: 0.08, to: 'g2_counting',
          s: `Blue lips, pinprick-then-wide pupils, a faint bitter-sweet breath on cold lips. Not violence. A slow poison, taken in a draught. Foxglove, you are nearly certain, in a dose that was not meant to heal.`, p: `He died of something taken, not something done. You cannot be sure what.`, f: `There is a sweetness on his breath. You cannot name it.`, fx_s: { clue: 'foxglove' } },
        { label: `Kneel and examine the body. Lips, eyes, breath.`, skill: 'inspect', diff: 0.14, to: 'g2_counting',
          s: `Blue lips, wide pupils, a faint bitter-sweet breath on cold lips. No wounds. No bruises. A poison, then, and you have smelled that sweetness before: the Lady's tincture. Foxglove, taken in a dose that was not meant to heal.`, p: `There is no wound on him. Something sweet lingers on his breath. You cannot place it.`, f: `He is cold, and dead, and silent about the cause.`, fx_s: { clue: 'foxglove' } },
      ],
      b: { label: `Pry open the dead man's fist, one finger at a time.`, skill: 'trick', diff: 0.1, to: 'g2_counting',
        s: `Something small and hard, clamped so tight it has left a print in his palm: a dark horn button with a pewter ring. Torn from a coat, and by someone who did not notice. You tuck it into your pocket, where it feels heavier than it should.`, p: `The fingers give at last. A button, dark horn, with a metal ring; you almost drop it in the cold.`, f: `The cold has set him like iron. You cannot open the hand without breaking it, and you will not.`,
        fx_s: { item: 'button', clue: 'button' }, fx_p: { item: 'button', clue: 'button' } },
      c: { label: `Study the larder itself: the floor, the walls, and where the passage leads.`, skill: 'inspect', diff: 0.12, to: 'g2_counting',
        s: `Marrick walked here, or was dragged on his own coat: two long scuffs in the rime, from the doorway to the wall. A damp ring on the flags beside the door, long since frozen, the size of a kettle's base. And the passage behind you runs from the surgery door to here, and nowhere else.`, p: `Scuff marks on the floor, a frozen puddle by the door. It tells you something, though not enough.`, f: `The cold has erased everything but the dead.`,
        fx_s: { flag: 'surgery_passage', clue: 'ice' } },
      free: {
        inspect: { skill: 'inspect', diff: 0.12, to: 'g2_counting', s: `You find the scuff marks, the damp ring by the door, the passage that ends here.`, p: `A frozen puddle. A scuffed floor.`, f: `The cold has erased everything but the dead.`, fx_s: { flag: 'surgery_passage', clue: 'ice' } },
        heal: { skill: 'heal', diff: 0.08, to: 'g2_counting', s: `Blue lips, wide pupils, a bitter-sweet breath. Foxglove.`, p: `A poison, you think.`, f: `You cannot tell what killed him.`, fx_s: { clue: 'foxglove' } },
      },
    },

    {
      id: 'g2_counting', ch: 2, bg: 'manor', mus: 'tension', title: "Marrick's Counting-House",
      text: `The steward's counting-house is a narrow, tidy room that smells of ink and tallow. Columns of figures in a precise hand. A shelf of ledgers. An empty cup, rimmed with milk-skin, on the corner of the desk. The bolt on the door is drawn back, and the lamp is cold.

You have, Aldane has told you in a voice like grinding stone, one hour before he seals the room. If Marrick had a secret, it will be in this room, and well hidden.`,
      a: { label: `Search the desk methodically: drawers, undersides, the backs of the shelves.`, skill: 'inspect', diff: 0.16, mods: [['trait:curious', 0.06], ['trait:patient', 0.06], ['bg:scholar', 0.05]], to: 'g2_hall',
        s: `The bottom drawer is shallower than the top. A false base, and under it a small, battered ledger that does not match the rest. Page after page of the winter stores, *sold*, all autumn, to the Salt Guild factor, on receipts signed *for the Lady*, in a hand that is not hers, and not Marrick's. The last line: *Tell her before the thaw.*`,
        p: `You find the false drawer, but the ledger inside has been half-torn. What is left shows stores sold, and no more.`, f: `Drawers, shelves, dust. If there is a secret here, it is better hidden than you are searching.`,
        fx_s: { item: 'ledger', clue: 'ledger' }, fx_p: { clue: 'ledger' } },
      b: { label: `Look at the empty cup on the desk.`, skill: 'inspect', diff: 0.1, to: 'g2_hall',
        s: `Milk, honey, brandy, and under them a bitter sweetness that clings to the china. Foxglove, in the cup, after the cup was poured. Whoever did it stood in this room, or sent the poison here.`, p: `The cup smells of honey and something else. The something else lingers in your nose.`, f: `A cup. A milk-skin. That is all.`,
        fx_s: { clue: 'foxglove' }, fx_p: { clue: 'foxglove' } },
      c: { label: `Let {partner.name} lift the desk. Marrick had a lock for everything.`, skill: 'force', diff: 0.06, to: 'g2_hall',
        s: `{partner.name} takes the desk in both hands and sets it aside as if moving a chair. Under it, the floor boards are loose. Under *them*, a small, battered ledger: the winter stores, sold all autumn to the Salt Guild factor, on receipts signed *for the Lady* in a hand that is not hers. The last line: *Tell her before the thaw.* Aldane will be furious about the desk.`,
        p: `The desk goes over with a crash that will be heard in every room of the keep. Under it, something half-wrapped in oilcloth: part of a ledger, most of it torn.`, f: `The desk splinters. The floor beneath is solid. Aldane, in the doorway, says nothing in a very loud voice.`,
        fx_s: { item: 'ledger', clue: 'ledger', flag: 'smashed_desk' }, fx_p: { clue: 'ledger', flag: 'smashed_desk' }, fx_f: { flag: 'smashed_desk' } },
      free: {
        inspect: { skill: 'inspect', diff: 0.14, to: 'g2_hall', s: `You find the false-bottomed drawer and the ledger under it.`, p: `A hidden compartment, half-emptied.`, f: `Dust, ink and cold.`, fx_s: { item: 'ledger', clue: 'ledger' }, fx_p: { clue: 'ledger' } },
        trick: { skill: 'trick', diff: 0.18, to: 'g2_hall', s: `You work the old trick of tapping for hollow wood. The false base rings, and gives up its ledger.`, p: `A hollow sound, a half-torn page.`, f: `Solid wood.`, fx_s: { item: 'ledger', clue: 'ledger' }, fx_p: { clue: 'ledger' } },
      },
    },

    {
      id: 'g2_hall', ch: 2, bg: 'manor', mus: 'tension', title: 'The Household Gathers',
      text: `By noon the whole household has been brought to the great hall, and nobody has been offered anything to eat. Aldane stands before the fire with his hands behind his back. 'Marrick is dead,' he says. 'The larder door was sealed so hard it took one person in this keep to open it. Whoever sealed it, or *knew* it was sealed, knew exactly where the body would be found.'

He does not look at {partner.name}. It is the loudest thing he has ever done. 'I am not accusing anyone,' he says. Perrin, very quickly, says: 'Of course not. But who else could have *carried* him?' Wenna crosses herself. The Lady, from her chair, says nothing at all.

{partner.name} stays absolutely still, and in the silence you can hear the fire.`,
      a: [
        { when: 'flag:clue_ice', label: `Lay out what the ice shows: nobody barred that door by strength.`, skill: 'persuade', diff: 0.08, to: 'g2_hub',
          s: `You describe the long pour-marks, the damp ring, the scalloped glaze. Aldane listens, scowling harder, and the scowl is slowly replaced by something worse: doubt. 'A kettle,' he says. 'You are telling me a *kettle*.' Perrin laughs, thinly, and stops.`, p: `Aldane listens, unconvinced, but the others are listening too, and some of them look at the door instead of at {partner.name}.`, f: `'Pretty,' says Aldane, 'and no proof.'`,
          fx_s: { flag: 'partner_defended', bond: 1 }, fx_p: { flag: 'partner_defended' }, fx_f: { flag: 'partner_suspected' } },
        { when: 'trait:honorable|trait:brave|mot:justice|mot:protect', label: `Stand up and answer for {partner.name}: whoever did this, it was not them.`, skill: 'persuade', diff: 0.2, to: 'g2_hub',
          s: `You say it plainly, with your whole chest, and it lands. Aldane's jaw works. 'A strong word,' he says. 'I will hold you to it.'`, p: `The room hears you, and does not agree.`, f: `Your voice cracks across a silence that does not care.`,
          fx_s: { flag: 'partner_defended', bond: 2 }, fx_p: { flag: 'partner_suspected', bond: 1 }, fx_f: { flag: 'partner_suspected' } },
        { label: `Argue that whoever found a body is the least likely to have made it.`, skill: 'persuade', diff: 0.24, to: 'g2_hub',
          s: `A good argument, well made. Aldane does not agree with it, but he cannot refute it, and that is enough for now.`, p: `A good argument. A cold room.`, f: `'Very neat,' says Perrin. 'Very convenient.'`,
          fx_s: { flag: 'partner_defended' }, fx_f: { flag: 'partner_suspected' } },
      ],
      b: { label: `Let {partner.name} answer for {partner.themself}. Say nothing.`, skill: 'intimidate', diff: 0.1, to: 'g2_hub',
        s: `{partner.name} turns {partner.their} head by exactly the width of a thought and looks at Aldane. The Captain was a soldier for thirty years, and he does not step back. He does not speak either. After a very long time, he looks at the fire instead, and the room lets out its breath. 'No accusations,' he mutters. 'For now.'`,
        p: `{partner.name} says one calm sentence. It is the right one. Aldane does not argue, and does not forgive.`, f: `{partner.name} opens {partner.their} mouth, and Perrin flinches so hard he knocks over a chair. Everyone looks at the chair, then at {partner.name}. It does not help.`,
        fx_s: { flag: 'aldane_wary', bond: 1 }, fx_p: { flag: 'partner_suspected' }, fx_f: { flag: 'partner_suspected' } },
      c: { label: `Turn to the Lady. It is her keep, and her word.`, skill: 'persuade', diff: 0.1, to: 'g2_hub',
        s: `The Lady lifts her cane and sets its tip on the flagstone, once. 'Captain,' she says, 'the person who traversed a blizzard at my invitation will be afforded the courtesy of my house. You will find me another suspect or another word for it. These two will look into Marrick's death, with my authority, until the road reopens.' Nobody argues with a cane that has the whole keep behind it.`,
        p: `'Enough,' says the Lady. 'They will look. And they will be left alone while they do it.' It is something.`, f: `'Captain,' says the Lady, tiredly, 'do as you think best.' It is not the answer you hoped for.`,
        fx_s: { flag: 'lady_backing', bond: 1 }, fx_f: { flag: 'partner_suspected' } },
      free: {
        persuade: { skill: 'persuade', diff: 0.18, to: 'g2_hub', s: `Your words land, and the hall exhales.`, p: `Your words land halfway.`, f: `Your words land on stone.`, fx_s: { flag: 'partner_defended' }, fx_f: { flag: 'partner_suspected' } },
        intimidate: { skill: 'intimidate', diff: 0.14, to: 'g2_hub', s: `{partner.name} unfolds a little, and so does the argument.`, p: `The room goes quiet, and stays suspicious.`, f: `It is not a good moment to look threatening.`, fx_s: { flag: 'aldane_wary' }, fx_f: { flag: 'partner_suspected' } },
        protect: { skill: 'protect', diff: 0.16, to: 'g2_hub', s: `You step in front of {partner.name}. It does not make you taller, but it makes you matter.`, p: `You stand your ground. The room notes it.`, f: `Nobody takes you seriously.`, fx_s: { flag: 'partner_defended', bond: 2 }, fx_f: { flag: 'partner_suspected' } },
      },
    },

    {
      id: 'g2_hub', ch: 2, bg: 'manor', mus: 'tension', title: 'Questions',
      text: `Aldane gives you until dusk. The Lady gives you the run of the keep. Between them, the household has retreated to its corners like a tide going out: Perrin to the library with a bottle, Wenna to her kitchen, Doctor Brandt to the surgery. The snow is still coming down, thick as a curtain, and the road is shut for days yet.

{if:clues>=3}You are beginning to see the outline of something, though it will not hold together yet.{else}You have a corpse, a button, a closed door and nine days. It is not nothing, but it is close.{/if}

Who first?`,
      a: [
        { when: 'did:g2_q_perrin', label: `Go over what you have with {partner.name}, quietly, in the corner by the fire.`, to: 'g2_hub',
          s: `{partner.name} lays it out in six blunt words. You find yourself agreeing. The fire pops. The snow goes on falling.` },
        { label: `Find Perrin in the library. He is the one who was shouting at Marrick.`, to: 'g2_q_perrin' },
      ],
      b: [
        { when: 'did:g2_q_staff', label: `Sit by the hearth and think. Something is out of place and you cannot tell what.`, to: 'g2_hub',
          s: `The hearth warms your hands, and the same sentence keeps returning to you: *someone in my house.* Not *someone in my keep.* Someone close.` },
        { label: `Visit the kitchen. Cooks hear everything.`, to: 'g2_q_staff' },
      ],
      c: [
        { when: 'did:g2_q_brandt', label: `Stay out of the doctor's way for now, and take a turn through the gallery.`, to: 'g2_hub',
          s: `The gallery is a long, cold avenue of portraits, every Gallowmere for six hundred years, all looking down their noses. None of them has anything useful to say.` },
        { label: `Call on Doctor Brandt. A physician's opinion is evidence, of a sort.`, to: 'g2_q_brandt' },
      ],
    },

    {
      id: 'g2_q_perrin', ch: 2, bg: 'manor', mus: 'tension', title: 'The Heir',
      text: `Perrin Gallowmere is sprawled in a window seat with a bottle at his elbow and a hunting coat thrown over his knees. He is twenty-seven, handsome in a ruined way, and visibly working out whether to be charming or frightened. When {partner.name} comes in behind you, he picks frightened. He is almost relieved to.

'It was a stupid argument,' he says, before you have asked. 'About money. Marrick said no. He always said no.'`,
      a: [
        { when: 'trait:kind|trait:charming|trait:cheerful', label: `Sit beside him. Let him talk, and do not hurry him.`, skill: 'persuade', diff: 0.08, to: AFTER_Q,
          s: `It comes out in a rush: the cards, the factor from the Salt Guild who will not wait, the loan Marrick refused on the stairs. 'I was in the stables at midnight,' he finishes, miserable. 'Asleep in the hay. Ask the groom. I didn't touch him. I couldn't.' He is, you think, telling the truth. {if:flag:perrin_debt}You had it from him last night, half in jest. It is no joke now.{/if}`,
          p: `He tells you he is in debt and that Marrick would not help. The rest is bottle.`, f: `'Why are you being kind to me?' he says suspiciously, and closes up.`,
          fx_s: { flag: 'perrin_alibi', bond: 1 }, fx_p: { flag: 'perrin_debt' } },
        { label: `Pull up a chair and ask him, plainly, where he was at midnight.`, skill: 'persuade', diff: 0.16, to: AFTER_Q,
          s: `'In the stables,' he says, pale. 'Drunk. The groom put a blanket over me.' It is a bad alibi, and probably a true one.`, p: `'Out. Somewhere. I don't remember.' He looks worse than he sounds.`, f: `'I will not be interrogated,' he says, 'in my own house, by a pair of hired boots,' and the interview is over.`,
          fx_s: { flag: 'perrin_alibi' }, fx_p: { flag: 'perrin_debt' } },
      ],
      b: { label: `Let {partner.name} sit down opposite him, and say nothing.`, skill: 'intimidate', diff: 0.06, to: AFTER_Q,
        s: `The silence lasts nine seconds. 'Fine,' Perrin says, in a voice an octave too high. 'Fine! I was drunk, I was running, I had a horse saddled in the stable at midnight and then I saw a lantern, a lantern, in the north passage, someone going toward the surgery, I didn't see who, and I was *very drunk,* and I came back to bed and I did NOT touch Marrick!' He is sobbing. {partner.name} has not moved.`,
        p: `He talks, quickly, and not very coherently. He saw a light in the north passage at midnight. He cannot say whose.`, f: `Perrin faints. Or something very close to it. Wenna has to be called to bring him round, and glares at you both.`,
        fx_s: { flag: 'perrin_saw_lantern', bond: 0 }, fx_p: { flag: 'perrin_saw_lantern' }, fx_f: { flag: 'perrin_scared' } },
      c: [
        { when: 'item:button', label: `Ask to look at his hunting coat, and compare it with the button in your pocket.`, skill: 'inspect', diff: 0.1, to: AFTER_Q,
          s: `Antler buttons, brown, pitted, six of them, none missing. The one in your pocket is black horn with a pewter ring: nothing like. Perrin's coat did not lose a button last night. 'Is that what he was holding?' Perrin asks, staring. 'Good God. It isn't mine.'`, p: `Brown antler buttons, six of them. Not quite like the dark one in your pocket.`, f: `Buttons, buttons. They all look alike to you in the dim light.`,
          fx_s: { flag: 'perrin_cleared' }, fx_p: { flag: 'perrin_cleared' } },
        { label: `Look around the library for anything he has been hiding.`, skill: 'inspect', diff: 0.14, to: AFTER_Q,
          s: `Under the window seat, a leather folder of IOUs, all to the Salt Guild factor, all unpaid. Every one of them is dated *before* the winter stores began to disappear. He has been broke for years. He did not need the winter stores. He needed a miracle.`, p: `A folder of IOUs. Perrin is deep in debt, and not at all subtle about it.`, f: `A library is a bad place to look for secrets: there are so many books.`,
          fx_s: { flag: 'perrin_debt' }, fx_p: { flag: 'perrin_debt' } },
      ],
      free: {
        persuade: { skill: 'persuade', diff: 0.14, to: AFTER_Q, s: `Perrin deflates, bottle-first, and tells you the story.`, p: `Perrin tells half a story.`, f: `Perrin tells you to go to hell.`, fx_s: { flag: 'perrin_alibi' }, fx_p: { flag: 'perrin_debt' } },
        intimidate: { skill: 'intimidate', diff: 0.1, to: AFTER_Q, s: `Perrin folds like a deck of cards.`, p: `Perrin tells you a few things, very fast.`, f: `Perrin passes out.`, fx_s: { flag: 'perrin_saw_lantern' }, fx_f: { flag: 'perrin_scared' } },
        inspect: { skill: 'inspect', diff: 0.14, to: AFTER_Q, s: `He sweats. He drinks. He looks everywhere but at you. A coward, you decide, not a killer.`, p: `A frightened man.`, f: `You learn nothing.`, fx_s: { flag: 'perrin_debt' } },
      },
    },

    {
      id: 'g2_q_staff', ch: 2, bg: 'tavern', mus: 'tavern', title: 'The Kitchen',
      text: `The kitchen is the only room in Gallowmere that smells like a home. Copper pans, a long scarred table, a fire that is never allowed to go out. Wenna is kneading dough with a violence that would frighten bread. Hesper sits at the end of the table with her knees drawn up, red-eyed.

'I made that cup,' Wenna says, without being asked. 'Milk, honey, a splash of brandy. I tasted it myself, the way I always do. I carried it up on the tray at ten. I *left it*, poor man, on his desk.' She wipes her eyes with a floury wrist. 'If there was a bad thing in it, it went in after me.'`,
      a: [
        { when: 'trait:kind|trait:cheerful|bg:acolyte|class:cleric', label: `Take Hesper's hands, then Wenna's. Neither of them has done anything wrong.`, skill: 'persuade', diff: 0.08, to: AFTER_Q,
          s: `Wenna's shoulders let go. 'There was a light,' she says, low. 'About midnight, before the wolves. I came down to bank the fire and saw the Doctor crossing the north passage with a lantern and a *kettle.* I thought, she's heating water for the Lady's feet, they're always cold, poor lamb. I didn't think. I didn't think a *thing,* until this morning.'`,
          p: `Wenna tells you she saw a light in the north passage around midnight, but cannot say whose, and she looks away as she says it.`, f: `Wenna dries her eyes and goes back to the dough, closed as a clam.`,
          fx_s: { clue: 'witness', flag: 'wenna_friend', bond: 1 }, fx_p: { flag: 'wenna_hint' } },
        { label: `Sit across from them both, and ask gently what they saw.`, skill: 'persuade', diff: 0.14, to: AFTER_Q,
          s: `A pause, a pan set down. 'There was a light,' Wenna says, 'about midnight, in the north passage. The Doctor, with a lantern and a kettle. I thought she was heating water for the Lady's feet.' She looks at you, frightened. 'I thought nothing of it.'`,
          p: `'There was a light,' says Wenna. 'In the passage. That's all I'll say.'`, f: `'I don't know anything,' says Wenna, in the voice of someone who does.`,
          fx_s: { clue: 'witness', flag: 'wenna_friend' }, fx_p: { flag: 'wenna_hint' } },
      ],
      b: { label: `Let {partner.name} take a seat at the table, and look at them.`, skill: 'intimidate', diff: 0.2, to: AFTER_Q,
        s: `Wenna, to your astonishment, says, 'Well, sit, then,' and puts a mug of something hot in front of {partner.name}. 'You'll frighten the milk.' She talks, and she is not cowed, but she is practical. 'Light in the north passage, midnight. The Doctor, with a kettle.'`,
        p: `Wenna sets down her rolling pin, very slowly, and says she has nothing to add.`, f: `Hesper bursts into tears, and Wenna rounds on you both with the rolling pin. 'Out,' she says. 'OUT.' You go.`,
        fx_s: { clue: 'witness', bond: 1 }, fx_p: { flag: 'wenna_scared' }, fx_f: { flag: 'wenna_scared' } },
      c: { label: `Ask about the cup, the tray, and who had the run of the kitchen.`, skill: 'inspect', diff: 0.12, to: AFTER_Q,
        s: `Wenna sets it out: the tray in the kitchen at half past nine, nobody near it. Up the north stair by quarter to ten. Left on the desk at ten. 'The only thing that wasn't mine in that cup,' she says, 'was whatever went in afterwards. The tincture bottles are kept in the Lady's cabinet. Green wax. Marrick has the key.' She hesitates. 'And the Doctor has her own stock. Blue wax. She'd never confuse them.'`,
        p: `Wenna describes the evening's tray. The cup was clean when it left her hands, she says, and you believe her.`, f: `'Mind the pastry,' says Wenna, and goes back to work.`,
        fx_s: { flag: 'knows_wax', clue: 'foxglove' }, fx_p: { flag: 'wenna_cup' } },
      free: {
        persuade: { skill: 'persuade', diff: 0.14, to: AFTER_Q, s: `Wenna talks, and the whole evening comes out.`, p: `Wenna talks a little.`, f: `Wenna clams up.`, fx_s: { clue: 'witness', flag: 'wenna_friend' }, fx_f: { flag: 'wenna_scared' } },
        inspect: { skill: 'inspect', diff: 0.12, to: AFTER_Q, s: `A kitchen tells you a great deal: who is owed what, who slept, who ate. You leave knowing more about the household than you wanted.`, p: `You learn a little about the household.`, f: `You learn the price of flour.`, fx_s: { flag: 'wenna_cup' } },
      },
    },

    {
      id: 'g2_q_brandt', ch: 2, bg: 'manor', mus: 'tension', title: 'The Physician',
      text: `Doctor Brandt receives you in the library with the composure of a woman who has delivered bad news for thirty years and has never once been rattled by the delivery. She wears a grey wool coat buttoned to the throat and her blue-ribboned surgery key at her collar. She sets down her cup before she speaks. 'Of course,' she says. 'Ask what you like.'

'Foxglove, you say. Poor Marrick had a weak heart. I warned him about the cold. But of course the Lady's tincture is foxglove, and any fool might have left a bottle on a desk.' She smiles at {partner.name} with polite interest. 'You are very tall,' she says. 'I have always wondered what it is to be so entirely unafraid of cold.'`,
      a: { label: `Ask about the foxglove: who makes it, how it is kept, and how it is sealed.`, skill: 'inspect', diff: 0.12, to: AFTER_Q,
        s: `She answers like a book. 'I make the Lady's tincture myself and seal each bottle in green wax, the house colour. My own surgery stock I seal in blue, so that I never confuse them.' She spreads her gloved hands. 'A little care saves a great deal of grief. Anyone could take a green bottle.'`,
        p: `She answers precisely, smoothly, and with very little detail.`, f: `She answers a question you did not ask, very well.`, fx_s: { flag: 'knows_wax' } },
      b: { label: `Notice what she is wearing. And what she is not.`, skill: 'inspect', diff: 0.14, to: AFTER_Q,
        s: `Yesterday she wore a grey greatcoat with black horn buttons, rings of pewter. Today she wears a grey wool coat buttoned to the throat. 'My greatcoat is drying in the surgery,' she says, catching your glance, lightly. 'The wolves, you know. Blood.' It is the only moment she has looked at you directly.`,
        p: `She is wearing a different coat today. You note it, and are not sure why.`, f: `You are too busy watching her hands to see what she is wearing.`, fx_s: { flag: 'knows_coat_location' }, fx_p: { flag: 'knows_coat_location' } },
      c: { label: `Let {partner.name} stand behind her chair while you talk.`, skill: 'intimidate', diff: 0.24, to: AFTER_Q,
        s: `Her hands, you notice, do not shake. Her voice does not shake either. But she takes a very long time to lift her cup, and sets it down without drinking. 'You are *very* big,' she says, almost to herself. And then, to you, with a small, tight smile: 'I assure you, it makes no difference.'`,
        p: `She does not flinch. She is very polite about not flinching.`, f: `'Do not try that on me,' she says, quite gently, and the interview is over.`,
        fx_s: { flag: 'saw_brandt_flinch' } },
      free: {
        persuade: { skill: 'persuade', diff: 0.18, to: AFTER_Q, s: `She answers every question, well, and warmly. A little too warmly.`, p: `She answers most of them.`, f: `She answers none of them, but charmingly.`, fx_s: { flag: 'knows_wax' } },
        inspect: { skill: 'inspect', diff: 0.14, to: AFTER_Q, s: `She is in perfect control. The control is the only thing about her that does not feel natural.`, p: `You find nothing, and are not sure it is nothing.`, f: `A woman in a grey coat. Pleasant. Careful.`, fx_s: { flag: 'knows_coat_location' } },
      },
    },

    {
      id: 'g2_night', ch: 2, bg: 'manor', mus: 'tension', title: 'The Second Night',
      text: `Night closes over Gallowmere early. The wind has found a new key and plays it on every shutter. Aldane has doubled the watch on the curtain wall and relit the ward-lamps, one by one, with his own hands. The household has locked itself into its rooms, and you can hear the bolts go home all along the corridor.

You and {partner.name} sit by the guttering fire. Through the arrow-slit you can see the north passage, and the surgery's one lit window. And, somewhere below, a door opens and closes, softly, a person who does not want to be heard.`,
      a: { label: `Follow the soft footsteps.`, skill: 'sneak', diff: 0.22, mods: [['class:rogue', 0.08], ['class:ranger', 0.05], ['height:short', 0.05]], to: 'g3_charge',
        s: `You trail Perrin from the library to the stables, a bottle in one hand and a satchel in the other, saddling a horse in the dark. By the time he turns around, {partner.name} has quietly taken the bridle from his hand. 'Where were you going?' you ask. He sags. 'Anywhere,' he says. 'Out of the snow, out of my debts, away from all of you.'`,
        p: `You follow, but not quietly. Perrin hears you at the stable door and bolts back to the keep, white-faced.`, f: `You walk into a bucket. Perrin vanishes into the dark, and you collect only bruises.`,
        fx_s: { flag: 'perrin_caught', bond: 1 }, fx_f: { hp: -2 } },
      b: { label: `Watch the surgery window from the arrow-slit, and note who goes in and out.`, skill: 'inspect', diff: 0.14, to: 'g3_charge',
        s: `The surgery lamp burns until well past midnight. A figure bends over the stove, feeding it. Something small and thick burns green at the edges. Whatever the Doctor is destroying, she has taken her time about it.`, p: `The lamp burns late. A shape moves behind the curtain.`, f: `The window gives you nothing but a blur of lamplight.`,
        fx_s: { flag: 'surgery_burning' }, fx_p: { flag: 'surgery_burning' } },
      c: { label: `Sleep. Whatever tomorrow brings, it will go better with an hour's rest.`, to: 'g3_charge',
        s: `You sleep, a little, with {partner.name} between you and the door, a mountain with an arm over you. You wake once, and {partner.they} {partner.is} awake and watching the dark. 'Sleep,' {partner.they} say{partner.s}. You do.`, fx: { hp: 4, bond: 1, flag: 'slept_well' } },
    },
  ], 'gallowmere');
})(typeof window !== 'undefined' ? window : globalThis);
