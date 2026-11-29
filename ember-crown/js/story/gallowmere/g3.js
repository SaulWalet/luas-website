/* The Winter Guests of Gallowmere, chapter 3: Cold Hands.
   Suspicion falls on the partner. Fears, flaws, the shared memory and the partner's class now colour the story. */
(function (g) {
  'use strict';
  // the three errands of g3_after, in any order; once all are done the evening begins
  const AFTER_ACT = [['did:g3_surgery&did:g3_wenna&did:g3_lady_ledger', 'g3_supper'], ['', 'g3_after']];

  g.RPG.addScenes([
    {
      id: 'g3_charge', ch: 3, start: true, bg: 'castle', mus: 'tension', title: 'By the Lady\'s Law',
      text: `The third morning is white and dead calm: the blizzard has stopped, and the silence it left behind is worse. You wake to a fist on the door.

Captain Aldane stands in the corridor with six of his men, crossbows loaded and pointed at the floor, very carefully, in the way of men who are not sure the floor is the right place. {if:flag:partner_defended}He has not slept, and the doubt sits in his face like a splinter.{else}He has not slept, and the certainty sits in his face like a stone.{/if}

'By the law of this keep,' he says, 'the one who opened the larder door will be held until the thaw.' He cannot quite bring himself to say the name. He does not need to. {partner.name} sits up in bed and looks at him, and for the first time since you have known {partner.them}, you see {partner.them} decide to be patient.`,
      a: { label: `Go quietly. Let them hold {partner.name} in the cellar. Keep the peace, keep working.`, to: 'g3_cellar',
        s: `{partner.name} gets up, dresses, and goes between the guards without a word, the crossbows following like a tide. You go with {partner.them}. It is the most peaceful arrest in history, and the only reason is that {partner.they} chose it.`, fx: { flag: 'complied', bond: -1 } },
      b: { label: `Ask for until dusk. You will bring proof.`, to: 'g3_parley',
        s: `'Until dusk,' Aldane repeats, as if tasting it. 'Say your piece.'` },
      c: { label: `Refuse. Nobody takes {partner.name} anywhere.`, to: 'g3_aldane',
        s: `You step between the crossbows and the bed. Aldane's face does something complicated. 'I don't want this,' he says, very low. 'But I have my orders.' He draws.`, fx: { flag: 'defied_aldane', bond: 1 } },
    },

    {
      id: 'g3_parley', ch: 3, bg: 'manor', mus: 'tension', title: 'Until Dusk',
      text: `Aldane gives you the corridor and five minutes. He keeps his hand on his sword, and he keeps his men behind him, which is, in a man like him, an enormous concession.

{if:voice:commanding}You have a voice made for rooms like this, and you use it.{else}You find the words slowly, like a hand finding a light-switch in an unfamiliar room.{/if} Behind you, {partner.name} leans against the wall, ankles crossed, looking as harmless as a mountain. {if:flag:partner_forced_door}Aldane's eyes keep going to the ruined larder door, down the corridor, and to {partner.name}'s hands.{/if}`,
      a: [
        { when: 'clues>=2', label: `Lay out what you have found: the poison, the door, the button.`, skill: 'inspect', diff: 0.2, mods: [['flag:clue_ice', -0.08], ['flag:clue_foxglove', -0.05], ['flag:clue_button', -0.05], ['flag:partner_defended', -0.08], ['flag:aldane_wary', -0.04], ['flag:partner_suspected', 0.06]], to_s: 'g3_after', to_p: 'g3_after', to_f: 'g3_aldane',
          s: `You set it out in order, and Aldane, who is not a stupid man, follows every step. When you finish he is silent a long moment. 'A kettle,' he says. 'A *kettle.*' He sheathes the sword with a sound like a man putting down a very heavy bag. 'Dusk,' he says, and means *whatever you need.*`,
          p: `He does not believe all of it. He believes enough. 'Dusk,' he says. 'Not a minute after.'`, f: `'Clever,' he says, 'and it proves nothing.' His hand tightens on the hilt.`,
          fx_s: { flag: 'aldane_ally', bond: 1 }, fx_p: { flag: 'aldane_truce' } },
        { label: `Lay out what you can. You have not much, but you have an honest face.`, skill: 'persuade', diff: 0.34, mods: [['flag:partner_defended', -0.1], ['flag:lady_backing', -0.08], ['flag:aldane_wary', -0.05], ['flag:partner_suspected', 0.06]], to_s: 'g3_after', to_p: 'g3_after', to_f: 'g3_aldane',
          s: `Against all odds, he listens. 'I do not like that you may be right,' he says, and lowers the sword.`, p: `'Until dusk,' he says tightly. 'And she stays where I can see her.'`, f: `'No,' says Aldane, unsheathing. 'I am sorry. I truly am.'`,
          fx_s: { flag: 'aldane_truce' }, fx_p: { flag: 'aldane_truce' } },
      ],
      b: [
        { when: 'class:fighter|bg:soldier|trait:honorable', label: `Speak to him as one soldier to another: you know what an order costs, and so does he.`, skill: 'persuade', diff: 0.2, mods: [['flag:aldane_respects', -0.08], ['flag:aldane_wary', -0.05], ['flag:aldane_cold', 0.08]], to_s: 'g3_after', to_p: 'g3_after', to_f: 'g3_aldane',
          s: `Something in his face loosens, and the old soldier looks out through the captain's eyes. 'Thirty years,' he says, 'and I have never arrested the wrong person. I would like to keep that record.' He sheathes the sword. 'Dusk.'`, p: `'I will think about it,' says Aldane. 'Dusk is a promise of nothing, mind.'`, f: `'An order is an order,' he says, with something like grief. He draws.`,
          fx_s: { flag: 'aldane_ally', bond: 1 }, fx_p: { flag: 'aldane_truce' } },
        { label: `Remind him that the Lady wrote for these two, and that she is still alive to be asked.`, skill: 'persuade', diff: 0.26, mods: [['flag:lady_backing', -0.12], ['flag:aldane_respects', -0.06]], to_s: 'g3_after', to_p: 'g3_after', to_f: 'g3_aldane',
          s: `That lands. Aldane does not like to be reminded who commands the keep. He likes even less to be wrong in front of her. 'Until dusk,' he says. 'And I will tell her myself.'`, p: `'Until dusk,' he says, stiffly.`, f: `'The Lady is ill,' says Aldane, 'and I am responsible for her safety. She will thank me later.' He draws.`,
          fx_s: { flag: 'aldane_truce' }, fx_p: { flag: 'aldane_truce' } },
      ],
      c: { label: `Offer yourself as surety: if {partner.name} runs, you answer for it.`, skill: 'protect', diff: 0.22, mods: [['flag:partner_defended', -0.06], ['trait:brave', -0.04], ['trait:honorable', -0.04]], to_s: 'g3_after', to_p: 'g3_after', to_f: 'g3_aldane',
        s: `Aldane stares at you. 'That is a very expensive offer.' 'I mean it.' 'I can see that.' After a long, strange moment he nods. 'Dusk,' he says. 'And I hold *you.*'`, p: `He accepts, with an ugly look at the two of you. 'Dusk.'`, f: `'Noble,' says Aldane, 'and no use to me.' He draws.`,
        fx_s: { flag: 'aldane_truce', bond: 2 }, fx_p: { flag: 'aldane_truce', bond: 1 } },
      free: {
        persuade: { skill: 'persuade', diff: 0.28, to_s: 'g3_after', to_p: 'g3_after', to_f: 'g3_aldane', s: `He listens. It is enough.`, p: `He listens, and gives you until dusk.`, f: `He does not listen.`, fx_s: { flag: 'aldane_truce' }, fx_p: { flag: 'aldane_truce' } },
        intimidate: { skill: 'intimidate', diff: 0.36, to_s: 'g3_after', to_p: 'g3_after', to_f: 'g3_aldane', s: `{partner.name} straightens off the wall, and Aldane remembers every reason he has to be careful.`, p: `He steps back, only a little.`, f: `Aldane has never backed down from a threat, and he does not now.`, fx_s: { flag: 'aldane_wary' }, fx_p: { flag: 'aldane_wary' } },
        inspect: { skill: 'inspect', diff: 0.24, to_s: 'g3_after', to_p: 'g3_after', to_f: 'g3_aldane', s: `You cite the evidence, point by point.`, p: `You cite what you can.`, f: `You cannot make the evidence stand up.`, fx_s: { flag: 'aldane_truce' }, fx_p: { flag: 'aldane_truce' } },
      },
    },

    {
      id: 'g3_aldane', ch: 3, bg: 'castle', mus: 'combat', title: 'The Captain Draws', sfx: 'clash',
      text: `Aldane does not want this fight, and it shows in every motion. He sets his feet, raises the shield, and says to the corridor in general: 'The first man who fires a bolt in this passage, I will have flogged.' The guards, rather visibly, put their crossbows down.

What follows is not a battle. It is two professionals disagreeing at close quarters, in a corridor, with no one willing to be the first to say stop. {partner.name} takes the first sword-blow on a forearm and says, quite gently, 'Captain,' and Aldane, white-faced, hits {partner.them} again anyway.`,
      combat: {
        enemies: [{ type: 'aldane' }, { type: 'guard' }],
        tactic: [
          { when: 'class:fighter|class:rogue', label: `Slip inside his guard and knock the sword from his hand.`, skill: 'trick', diff: 0.14, one: true, dmg: [12, 18], stun: true, sfx: 'crit', s: `A feint high, a step in, a twist: the sabre clatters across the flags. Aldane looks at his empty hand as if it belonged to someone else.`, p: `You knock the sabre aside, and he recovers it a heartbeat too fast.`, f: `He reads the feint a half-second early.` },
          { label: `{partner.name} catches the shield-arm in one hand and lifts the Captain off his feet.`, skill: 'force', diff: 0.1, one: true, dmg: [12, 18], stun: true, sfx: 'crit', s: `{partner.name} takes hold of Aldane's shield-arm, lifts, and sets the Captain down against the wall as carefully as a sleeping child. 'I am sorry about this,' {partner.they} say{partner.s}. Aldane is too astonished to hit back.`, p: `{partner.name} lifts him half off the floor, loses the grip, and takes a blow for the effort.`, f: `The shield rings on {partner.name}'s head. The Captain does not look pleased with himself.` },
        ],
        win: 'g3_after', lose: 'g3_cellar', loseCond: 'bruised',
        winText: `Aldane slides down the wall, breathing hard, sabre at his feet. He looks at it. He looks at {partner.name}, who has not once, in the whole fight, hit him with anything but an open hand. 'Damn it,' he says, hoarsely. He sounds very tired. 'Damn it all.'`,
        winFx: { flag: 'aldane_beaten' },
        loseText: `The sabre's flat catches you across the temple. The last thing you see is {partner.name} lowering {partner.their} hands, deliberately, to show they are empty, and Aldane's men closing in.`,
        loseFx: { flag: 'locked_up', bond: -1 },
      },
    },

    {
      id: 'g3_cellar', ch: 3, bg: 'dungeon', mus: 'sad', title: 'The Lower Granary',
      onEnter: { clue: 'stores' },
      text: `They put you in the old lower granary, because it has the only door in the keep that locks from outside. It is a huge vaulted cellar, built to hold a winter's grain for the whole valley below. The bins run along the walls in rows, forty of them, oak-bound and numbered.

You count them out of boredom, then out of dread. Eleven are full. Four are half-full. The rest are swept clean, the oak scoured pale, not a husk in the corners, not a mouse-dropping in the dust. Whoever was supposed to be feeding the valley this winter has not been doing it for months. {if:fear:darkness}The lamp they left you gutters, and the dark between the bins presses in. {partner.name} moves a little closer, without a word.{else}{partner.name} runs a thumb along a scoured bin and goes very quiet.{/if}

{if:flag:complied}You went quietly. It is, you suspect, not what anyone expected.{else}You wake with your head ringing and your ribs aching. It is, you suspect, not what anyone expected, either.{/if}`,
      a: { label: `Have {partner.name} take the door off its hinges.`, skill: 'force', diff: 0.08, to: 'g3_after',
        s: `{partner.name} puts one hand on the iron-bound oak and *leans.* The lock shrieks and surrenders. You walk out of the granary into a corridor full of astonished guards, none of whom, you note, raise a crossbow.`, p: `The door takes {partner.name} three heaves and a great deal of language. You walk out, to a corridor of very wary faces.`, f: `The door holds. {partner.name} sits down, calmly, and bangs on it with a flat hand until someone comes.`,
        fx_s: { flag: 'broke_out', bond: 1 }, fx_p: { flag: 'broke_out' }, fx_f: { php: -2 } },
      b: [
        { when: 'class:rogue|bg:orphan', label: `Pick the lock. It is a very old lock, and you are a very old hand.`, skill: 'trick', diff: 0.12, to: 'g3_after',
          s: `Ninety seconds, a bent nail, a muffled oath. The bolt slides home, and you and {partner.name} slip out into the corridor, silent as snowfall.`, p: `The lock fights you for ten minutes, and gives.`, f: `The nail snaps in the lock. You hammer on the door instead, ruefully.`, fx_f: { hp: -1 } },
        { label: `Hammer on the door until someone brings the Lady.`, skill: 'persuade', diff: 0.18, mods: [['flag:lady_backing', -0.12]], to: 'g3_after',
          s: `Hesper, the scullery girl, hears you, goes white, and runs. The Lady arrives within the quarter-hour with a cane and a furious maid. The lock is opened by someone who has had a very bad week. Aldane is not present. He is, you gather, being spoken to.`, p: `Eventually somebody comes. The Lady, when she arrives, is distinctly displeased.`, f: `Nobody comes for a long time. When they do, it is Aldane, and he is ashamed, which is worse than angry.`, fx_s: { flag: 'lady_backing' } },
      ],
      c: { label: `Wait. Think. Whoever sold the keep's grain is bound to be uncomfortable about a locked granary.`, skill: 'inspect', diff: 0.14, to: 'g3_after',
        s: `You sit with your back to a scoured bin and work it through with {partner.name} until the door opens an hour later. Somebody has been selling grain, and it was someone with the keys to a granary, a ledger, and a hand the Lady would trust to sign. The list of such people is not long.`, p: `You think it through, and arrive at nothing firm.`, f: `You think in circles until the lamp gutters.`, fx_s: { flag: 'thought_it_through' } },
      free: {
        attack: { skill: 'force', diff: 0.1, to: 'g3_after', s: `The door yields to an enormous shoulder.`, p: `The door yields eventually.`, f: `The door does not yield.`, fx_s: { flag: 'broke_out' }, fx_p: { flag: 'broke_out' } },
        trick: { skill: 'trick', diff: 0.14, to: 'g3_after', s: `The lock gives up.`, p: `The lock gives up slowly.`, f: `The lock does not.` },
      },
    },

    {
      id: 'g3_after', ch: 3, bg: 'manor', mus: 'tension', title: 'Afternoon',
      text: `{if:flag:aldane_ally}Aldane, to your surprise, walks beside you through the gallery, hands behind his back like a man going to his own sentencing. 'I have been a fool,' he says, to nobody. 'You will have my keys when you need them.'{elif:flag:aldane_truce}Aldane keeps pace three steps behind you for the rest of the afternoon, a living reminder that dusk is a deadline.{elif:flag:aldane_beaten}Aldane limps to the hall with a sullen guard on each arm. He does not look at you. He does not need to; the whole keep is looking at {partner.name}, and the look has changed from fear to something more uncomfortable: respect.{else}You are free, but not forgiven. The keep watches you cross the hall, and does not like what it sees.{/if}

The afternoon is short and cold. There are things to be done before the light goes.`,
      a: [
        { when: 'did:g3_surgery', label: `Leave the surgery alone. It will keep its secrets, or give them up, in its own time.`, to: 'g3_after',
          s: `You pass the north passage and do not turn into it. Somewhere in the keep, a door closes softly.` },
        { label: `Slip into the surgery while the Doctor is with the Lady upstairs.`, to: 'g3_surgery' },
      ],
      b: [
        { when: 'did:g3_wenna', label: `Warm your hands in the hall. The kitchen has said everything it has to say.`, to: 'g3_after',
          s: `The hearth is hot. The hall is full of people not looking at each other. You listen, and do not learn anything new.` },
        { label: `Go back to the kitchen. Wenna has more to say than she said.`, to: 'g3_wenna' },
      ],
      c: [
        { when: 'did:g3_lady_ledger', label: `Take a turn in the gallery and let what you know settle.`, to: 'g3_after',
          s: `The portraits look down their noses, every Gallowmere for six centuries. None of them looks surprised.` },
        { label: `Report to the Lady. She said she wanted to be told.`, to: 'g3_lady_ledger' },
      ],
    },

    {
      id: 'g3_surgery', ch: 3, bg: 'manor', mus: 'tension', title: 'The Surgery', sfx: 'creak',
      text: `The surgery is a narrow, scrubbed room that smells of carbolic and cold iron. Shelves of bottles, labelled in a small, crisp hand. A scrubbed table. A tiled stove, still warm. On the back of the door, on a peg, hangs a grey greatcoat with black horn buttons.

{if:flag:surgery_burning}The stove has been cleaned, and recently. Under the ash-pan, a single fleck of something green clings to the iron.{/if}{if:flag:knows_coat_location} You were told the coat was drying here. It is.{/if}

You have perhaps ten minutes before the Doctor comes back down.`,
      a: [
        { when: 'item:button', label: `Take down the greatcoat. Count the buttons.`, skill: 'inspect', diff: 0.14, mods: [['trait:curious', 0.05], ['trait:patient', 0.05], ['flag:knows_coat_location', 0.06]], to: AFTER_ACT,
          s: `Six buttons on the left side, five on the right. The sixth on the right is black horn with a pewter ring, like the others, but it has been freshly sewn on in thread that does not match: dark brown, not black. You lay the button from Marrick's fist against it. It is the twin of the others.`, p: `One button on the coat looks newer than the others. You cannot be sure.`, f: `Buttons, buttons. They all look the same in this light.`,
          fx_s: { clue: 'coat' }, fx_p: { flag: 'coat_suspicious' } },
        { label: `Take down the greatcoat and look it over.`, skill: 'inspect', diff: 0.2, to: AFTER_ACT,
          s: `One button has been freshly sewn in thread that does not match the rest. Dark brown on black. You wish you had something to compare it with.`, p: `A coat. Buttons. Nothing you can point at.`, f: `A coat is a coat.`, fx_s: { flag: 'coat_suspicious' } },
      ],
      b: [
        { when: 'flag:wenna_key|class:rogue', label: `Go through the cabinets with a very light hand.`, skill: 'sneak', diff: 0.14, mods: [['flag:wenna_key', 0.1], ['class:rogue', 0.06]], to: AFTER_ACT,
          s: `Two rows of blue-waxed bottles, tidy as soldiers. In the third row, a gap with a clean square in the dust where a bottle stood until very recently. And a second, smaller gap, as if one had been taken, and then another. You close the cabinet exactly as you found it.`, p: `Rows of bottles, one gap. You close the cabinet quickly.`, f: `A bottle slips. You catch it, but the clink is loud, and upstairs a door opens.`,
          fx_s: { flag: 'blue_gap' }, fx_p: { flag: 'blue_gap' }, fx_f: { flag: 'brandt_suspicious' } },
        { label: `Check the stock on the shelves against the labels.`, skill: 'inspect', diff: 0.18, to: AFTER_ACT,
          s: `A gap in the third row of blue-waxed bottles: a clean square in the dust where one stood until very recently.`, p: `Rows of bottles. Probably one missing, you think.`, f: `Bottles, labels, Latin.`, fx_s: { flag: 'blue_gap' } },
      ],
      c: { label: `Stand {partner.name} in the passage as a lookout. Nobody gets past that.`, skill: 'protect', diff: 0.1, to: AFTER_ACT,
        s: `{partner.name} fills the north passage from wall to wall. When the Doctor's step sounds on the stair, she takes one look at the passage and finds something to do in the other direction. You finish your search at leisure.`, p: `{partner.name} holds the passage. The Doctor appears, stops, turns round, and goes for a walk. It buys you five minutes.`, f: `{partner.name} is, regrettably, not good at standing around innocently. The Doctor arrives at the passage mouth, takes in the whole picture in a single glance, and says, 'Ah.'`,
        fx_s: { flag: 'search_undisturbed', bond: 1 }, fx_p: { flag: 'search_undisturbed' }, fx_f: { flag: 'brandt_suspicious' } },
    },

    {
      id: 'g3_wenna', ch: 3, bg: 'tavern', mus: 'tavern', title: 'Wenna Again',
      text: `Wenna does not look up when you come in. The dough has been kneaded, floured, and left to rest, which means she has been waiting.

{if:flag:clue_witness}'I told you what I saw,' she says, wiping her hands. 'I've been thinking about it all day. I've something else for you.'{elif:flag:wenna_scared}'Come to hector me again?' she says, but the rolling pin stays on the table, and the ghost of a smile has come back to her mouth.{else}'I've been turning it over,' she says, quietly. 'I was hoping you would come back.'{/if}`,
      a: [
        { when: 'flag:clue_witness', label: `Thank her, and mean it.`, to: AFTER_ACT,
          s: `She presses a small iron key into your palm. 'The surgery's back door,' she says. 'Hesper found it on the kitchen hook and I haven't the heart to ask whose it is. Use it, and I'll say you stole it.' She pauses. 'And eat something, the pair of you.'`, fx: { flag: 'wenna_key', bond: 1 } },
        { label: `Sit down, and ask again, gently, about the night.`, skill: 'persuade', diff: 0.14, mods: [['flag:wenna_friend', -0.1], ['flag:wenna_scared', 0.1]], to: AFTER_ACT,
          s: `She tells it in one breath. 'A light in the north passage, a little before midnight, and the Doctor crossing it with a lantern and a kettle. I thought, she's heating water for the Lady's feet.' Her face crumples. 'I should have said at once.'`, p: `'There was a light,' she says. 'That's all I'll say.'`, f: `Wenna turns back to the dough. You have lost her, for now.`,
          fx_s: { clue: 'witness', flag: 'wenna_friend' }, fx_p: { flag: 'wenna_hint' } },
      ],
      b: { label: `Ask what Marrick was like, before all this.`, skill: 'persuade', diff: 0.1, to: AFTER_ACT,
        s: `'Dry as a biscuit,' Wenna says, fondly. 'But fair. Every Michaelmas he gave the scullions a half-day, and never said a word about it. He wasn't a cruel man. He was only a careful one.' She wipes her eyes with a floury wrist. 'Find who did it. That's all I ask.'`, p: `'A good man,' says Wenna. 'Careful.'`, f: `'Why do you want to know?' says Wenna, and goes back to the dough.`, fx_s: { bond: 1 } },
      c: { label: `Let Hesper bring you some soup, and sit quietly with {partner.name} until someone speaks.`, to: AFTER_ACT,
        s: `Nobody says anything for a quarter of an hour. The soup is good. {partner.name}, to the astonishment of the scullery, quietly asks for seconds, and Hesper, for the first time in three days, laughs.`, fx: { hp: 3, bond: 1 } },
      free: {
        persuade: { skill: 'persuade', diff: 0.14, to: AFTER_ACT, s: `She tells you the whole story.`, p: `She tells you half.`, f: `She tells you nothing.`, fx_s: { clue: 'witness' }, fx_f: { flag: 'wenna_scared' } },
      },
    },

    {
      id: 'g3_lady_ledger', ch: 3, bg: 'manor', mus: 'tension', title: 'The Lady Is Told',
      text: `The Lady is propped against pillows in her sitting-room, a shawl round her shoulders and a cup of something clear untouched at her elbow. She looks older than she did three days ago, and sharper, as if the weakness had burned off everything except the edges.

'Well,' she says. 'Sit. Not you,' she adds to {partner.name}, fondly. 'You will crack the chair.' She folds her hands. 'Tell me what you have found, and do not spare me.'`,
      a: [
        { when: 'item:ledger', label: `Give her Marrick's ledger. Tell her what it says, and what you suspect.`, skill: 'persuade', diff: 0.1, to: AFTER_ACT,
          s: `She reads it all, page after page, with a face of stone. At the last line she closes her eyes. 'Tell her before the thaw,' she reads, very softly. 'He did try.' She is quiet for a long time. 'The hand is not mine. I have not signed a paper since March; my fingers will not close on a pen. Someone has been signing for me.' She opens her eyes. 'But I will not hang anyone on a ledger. Bring me what I cannot doubt.'`,
          p: `She reads, and says nothing. When she looks up, her face has aged. 'Bring me more,' she says.`, f: `She pushes the ledger back across the coverlet. 'I cannot read it,' she says. 'My eyes are not what they were. Come back when you have something I can *hold.*'`,
          fx_s: { flag: 'lady_told', bond: 1 }, fx_p: { flag: 'lady_told' } },
        { label: `Tell her what you have learned so far, as plainly as you can.`, skill: 'persuade', diff: 0.14, to: AFTER_ACT,
          s: `She listens with her eyes closed, nodding at each point as if checking it against something. 'Yes,' she says at the end. 'That is what I feared.' She does not say what.`, p: `She listens, nods, and tells you very little.`, f: `'I am tired,' she says. 'Come back tomorrow.'`, fx_s: { flag: 'lady_told' } },
      ],
      b: { label: `Keep it between you and {partner.name} for now. The fewer who know, the fewer can act on it.`, to: AFTER_ACT,
        s: `You say very little. The Lady watches you, and you are not sure what she sees. 'Prudent,' she says at last. 'Or frightened. I cannot tell, and I am too old to mind.'`, fx: { flag: 'lady_untold' } },
      c: { label: `Ask her to let it be known that she is much worse than she is. Frightened people make mistakes.`, skill: 'trick', diff: 0.22, to: AFTER_ACT,
        s: `The Lady's eyes light up for the first time since you arrived. 'Oh, I *like* that,' she says. 'I shall faint at supper. I was very good at it, once.' She smiles. 'You are rather dangerous, aren't you?'`, p: `The Lady agrees, with reservations. 'I am too old to be a good liar,' she says.`, f: `'No,' says the Lady. 'I will not play at dying. I have been too close to the real thing.'`,
        fx_s: { flag: 'lady_ruse', bond: 1 }, fx_p: { flag: 'lady_ruse' } },
      free: {
        persuade: { skill: 'persuade', diff: 0.14, to: AFTER_ACT, s: `The Lady listens, and trusts you a little more.`, p: `The Lady listens.`, f: `The Lady is tired.`, fx_s: { flag: 'lady_told' } },
        inspect: { skill: 'inspect', diff: 0.14, to: AFTER_ACT, s: `Her hands shake, but her eyes do not. She is not afraid of dying. She is afraid of being wrong.`, p: `She is very tired.`, f: `She is a closed book.` },
      },
    },

    {
      id: 'g3_supper', ch: 3, bg: 'manor', mus: 'combat', title: 'The Cup', sfx: 'sting',
      text: `Dusk, and the great hall, and a long table with seven places. The Lady is brought down in a chair and set at its head, wrapped in her husband's furs. {if:flag:lady_ruse}She has been practising. It is, you think, a rather good performance, and the whole table is watching.{else}She is frail, and exactly as sharp as before.{/if}

The soup is served. Doctor Brandt, as always, tops up the Lady's cup from a small bottle in her bag. The Lady lifts it to her lips, and puts it down. And then, quite suddenly, and with absolutely no performance in it at all, her face goes grey, and her hand opens, and the cup rolls off the table.

'Her heart,' says Doctor Brandt, on her feet already, a dark bottle in her hand. 'Stand back. I have her draught.'`,
      a: { label: `Seize the bottle. {partner.name}: get it out of her hand.`, skill: 'force', diff: 0.1, to: 'g4_hub',
        s: `{partner.name} crosses the floor in two strides and closes a hand round the Doctor's wrist, quite gently, and the bottle comes away. 'Do not give it to her,' you say, and the Doctor, for the first time in your acquaintance, says nothing at all. Wenna, with the presence of mind of a woman used to emergencies, runs for charcoal and hot milk. By midnight, the Lady is asleep.`,
        p: `{partner.name} gets the bottle. The Doctor gets a few ugly words in about *murder by obstruction.* Wenna fetches charcoal. The Lady will live, but it was closer than it should have been.`, f: `The bottle shatters on the flags. The Doctor is furious, and no one can say whether she should be. The Lady is carried upstairs, grey and breathing shallowly.`,
        fx_s: { item: 'vial', clue: 'vial', flag: 'lady_saved', bond: 1 }, fx_p: { item: 'vial', clue: 'vial', flag: 'lady_saved' }, fx_f: { flag: 'lady_weak', cond: 'shaken' } },
      b: [
        { when: 'class:cleric|class:mage|class:bard', label: `Kneel by the Lady and work every bit of healing craft you have.`, skill: 'heal', diff: 0.2, to: 'g4_hub',
          s: `Your hands are steady and your training holds. The Lady's colour returns in slow, ragged pulses. 'Not the draught,' you say, 'not that.' By the time Wenna has found charcoal and milk, the worst is over.`, p: `You keep her breathing until Wenna arrives with charcoal. She lives, and you are shaking.`, f: `You do everything you know, and it is not enough. She is carried upstairs, grey, shallow, barely there.`,
          fx_s: { flag: 'lady_saved', bond: 1 }, fx_p: { flag: 'lady_saved' }, fx_f: { flag: 'lady_weak' } },
        { label: `Kneel by the Lady and keep her breathing while someone fetches help.`, skill: 'heal', diff: 0.3, to: 'g4_hub',
          s: `Against every expectation, it works. She breathes, she rallies, she lives.`, p: `She holds on. Wenna arrives with charcoal and hot milk.`, f: `Your hands are not skilled enough. She is carried upstairs, grey and shallow.`,
          fx_s: { flag: 'lady_saved' }, fx_p: { flag: 'lady_saved' }, fx_f: { flag: 'lady_weak' } },
      ],
      c: { label: `Bellow for Wenna: charcoal, hot milk, quickly. And keep the Doctor's hands away from the Lady.`, skill: 'persuade', diff: 0.16, to: 'g4_hub',
        s: `Wenna is gone before you finish the sentence. Aldane, to your surprise, steps between the Doctor and the Lady's chair. The charcoal comes, the milk goes down, and the Lady gags, retches, and breathes. 'My draught,' says Doctor Brandt, stiffly, 'would have been better.'`, p: `Wenna comes with charcoal. The Lady is saved, by a hair.`, f: `Chaos. The Doctor's draught goes down the Lady's throat before anyone can stop it. She is carried up the stairs, ashen.`,
        fx_s: { flag: 'lady_saved', bond: 1 }, fx_p: { flag: 'lady_saved' }, fx_f: { flag: 'lady_weak', cond: 'shaken' } },
      free: {
        protect: { skill: 'protect', diff: 0.14, to: 'g4_hub', s: `You throw yourself between the Doctor and the Lady. The bottle does not reach her lips.`, p: `You block the bottle, mostly.`, f: `You are too slow.`, fx_s: { flag: 'lady_saved' }, fx_p: { flag: 'lady_saved' }, fx_f: { flag: 'lady_weak' } },
        heal: { skill: 'heal', diff: 0.24, to: 'g4_hub', s: `You do everything right.`, p: `You do most things right.`, f: `You do your best.`, fx_s: { flag: 'lady_saved' }, fx_p: { flag: 'lady_saved' }, fx_f: { flag: 'lady_weak' } },
      },
    },
  ], 'gallowmere');
})(typeof window !== 'undefined' ? window : globalThis);
