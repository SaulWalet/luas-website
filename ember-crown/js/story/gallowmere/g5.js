/* The Winter Guests of Gallowmere, chapter 5: The Reckoning at Dawn.
   Everything you did now matters: clues found, people trusted, the partner's standing, the bond. Five endings. */
(function (g) {
  'use strict';
  // the accusation: enough proof wins outright, some proof needs a final push, none loses the room
  const NAME_HER = [['clues>=5', 'g5_proof'], ['clues>=3', 'g5_pressed'], ['', 'g5_cleared']];
  // after the confession: how close you and your partner still are decides the ending
  const AFTER_CONFESSION = [['bond>=12', 'end_thaw'], ['', 'end_verdict']];

  g.RPG.addScenes([
    {
      id: 'g5_gather', ch: 5, start: true, bg: 'manor', mus: 'tension', title: 'The Reading',
      text: `Dawn. The great hall of Gallowmere, every candle lit, every bench full. The household has come to hear the books read and a name said, and has dressed for it, as people do for a hanging or a wedding. Perrin, in a borrowed coat, grey with sleeplessness. Wenna, with her hands knotted in her apron. Hesper at her elbow. Captain Aldane at the door, sabre sheathed, face like a locked chest. {if:flag:lady_weak}The Lady has been carried down in a chair, wrapped in furs, her skin the colour of candle-wax.{else}The Lady sits at the head of the table, small and straight and iron-eyed, her cane across her knees.{/if}

And Doctor Brandt, in her grey wool coat, buttoned to the throat, hands folded. She looks entirely at ease. She nods to you, as to a colleague.

'We are met,' says the Lady, 'to say what happened to my steward.' She looks at you. 'You have had four days. Speak.'`,
      a: { label: `Stand, and speak. You are {player.name}, and you have a case to make.`, to: 'g5_accuse',
        s: `{if:voice:commanding}Your voice fills the hall without effort, and the hall falls silent.{elif:voice:soft}You speak softly, and the whole room leans in to hear you.{elif:voice:rasping}Your rasping voice carries to the back of the hall, and nobody breathes.{elif:voice:warm}Your warm voice settles over the room like a hand on a shoulder.{else}You speak plainly, and people listen.{/if}`,
      },
      b: { label: `Let {partner.name} stand beside you. Say nothing, until the room has had time to look.`, to: 'g5_accuse',
        s: `{partner.name} rises, and keeps rising, until the hall has to tilt its head back to see. The silence is not fear. It is the other thing, the one people feel in the presence of a lighthouse. In the corner, you see the Doctor's hands, for the first time, move.`, fx: { flag: 'presence_used', bond: 1 } },
      c: [
        { when: 'flag:aldane_ally|flag:aldane_truce', label: `Ask Captain Aldane to speak first. He has earned the right to be heard.`, to: 'g5_accuse',
          s: `Aldane steps forward, and the room goes quiet, because they have never seen him do it unasked. 'I was wrong,' he says. 'I arrested the wrong person, once. I will not stand by while it is done twice.' It is not a long speech, and not a graceful one, and it counts for more than either.`, fx: { flag: 'aldane_spoke', bond: 1 } },
        { label: `Look round the room, one face at a time, before you open your mouth.`, to: 'g5_accuse',
          s: `Perrin looks away. Wenna does not. Aldane's face is a locked chest. The Doctor meets your eyes and does not blink. You note it all, and you start.` },
      ],
    },

    {
      id: 'g5_accuse', ch: 5, bg: 'manor', mus: 'tension', title: 'A Name',
      text: `The room waits. You have a corpse, a closed door, a dead man's fist, and four days of snow behind your eyes. {if:clues>=6}You have, you think, nearly all of it.{elif:clues>=4}You have most of it, and the gaps are small.{elif:clues>=2}You have pieces, and not yet the whole.{else}You have far less than you had hoped.{/if}

{if:mot:justice}You have wanted, all your life, to see wrongdoers answer for their deeds. This is the moment.{elif:mot:protect}You came to protect the helpless, and tonight the helpless are in this room.{elif:mot:revenge}Somebody wanted a dead man silent. You intend to make them regret it.{elif:mot:knowledge}You came to uncover what the world hides. It has hidden a great deal here.{elif:mot:wealth}There is a velvet bag of gold in this keep with your name on it, if you wanted it. {if:flag:bribed}You took it.{else}You did not.{/if}{else}You came because the Lady asked. You stay because you cannot leave.{/if} {partner.name} stands at your shoulder. {if:flag:partner_suspected}{partner.They} {partner.has} been called a murderer in this hall, once. {partner.They} do{partner.es} not look at anyone.{else}{partner.They} {partner.is} the steadiest thing in the room.{/if}

'Well?' says the Lady, very quietly. 'Who?'`,
      a: { label: `Name the physician. Doctor Brandt.`, to: NAME_HER,
        s: `The words fall into the silence like stones into a well, and you hear them land.` },
      b: [
        { when: 'flag:perrin_debt', label: `Name Perrin Gallowmere: the debts, the quarrel, the flight in the night.`, to: 'g5_wrong', s: `Perrin goes white. 'No,' he says. 'No, no.'` },
        { when: 'flag:aldane_cold|flag:aldane_wage', label: `Name Captain Aldane: the keys, the quarrel over wages, the night on the wall.`, to: 'g5_wrong', s: `Aldane does not move. 'I see,' he says, very evenly.` },
        { label: `Name Wenna the cook. She carried the cup.`, to: 'g5_wrong', s: `Wenna drops her apron. Hesper screams.` },
      ],
      c: [
        { when: 'flag:bribed', label: `Say nothing. The Doctor's silver has already spoken for you.`, to: 'g5_silence', s: `Your mouth is dry. {partner.name} does not look at you.`, fx: { bond: -2 } },
        { label: `Say you are not certain yet, and ask the Lady for more time.`, to: 'g5_cleared', s: `The Lady's face does not change. The Doctor's does, very slightly. It is relief.`, fx: { flag: 'stalled' } },
      ],
    },

    {
      id: 'g5_proof', ch: 5, bg: 'manor', mus: 'boss', title: 'Everything in Order',
      text: `You lay it out in order, as you would for a court, and the hall hears every word.

{if:flag:clue_foxglove}Marrick did not die of cold. He died of foxglove, in a dose no physician gives, in a cup that left Wenna's hands clean.{/if} {if:flag:clue_ice}The larder was not barred by a strong arm. The door was frozen shut with water poured from a spout, patiently, by someone with a kettle and no strength to spare. Nobody in this keep who was ever seen to lift a thing is the one you want.{/if} {if:flag:clue_button}You hold up the button from the dead man's fist: black horn, pewter ring. {if:flag:clue_coat}You lay it beside the one on the Doctor's greatcoat, freshly sewn in brown thread on a black coat, and the match is exact.{/if}{/if} {if:flag:clue_vial}The bottle from the ice-house: blue wax, the surgery's, not the Lady's green.{/if} {if:flag:clue_witness}Wenna, white and shaking, stands and says what she saw: a lantern and a kettle in the north passage, near midnight, carried by the Doctor.{/if} {if:flag:clue_ledger}And Marrick's own ledger: the winter stores sold off all autumn, on receipts signed *for the Lady* in a hand that is not hers.{/if} {if:flag:clue_stores}The granary stands half empty. The valley will starve by February.{/if} {if:flag:brandt_slip}And you repeat, word for word, what the Doctor said to you in the gallery at midnight.{/if}

The silence that follows is not a long one. It ends when the Doctor stands.`,
      a: { label: `Meet her eyes. Say it again, plainly: 'You killed him.'`, to: 'g5_fight',
        s: `Doctor Brandt looks at you for a long time. Then she looks at the Lady, who has not moved. Then, with an odd, tidy dignity, she unbuttons her gloves, finger by finger, and lays them on the table. 'I did it for this keep,' she says. 'All of it.' And she reaches into her coat.`, fx: { flag: 'proof_given' } },
      b: { label: `Step in front of the Lady, before the Doctor can reach her.`, to: 'g5_fight', s: `You move before you think. {partner.name} moves with you, and there is a brief and extraordinary moment when the Doctor discovers how much room a very large person can take up in a hall.`, fx: { flag: 'proof_given', bond: 1 } },
      c: { label: `Nod to Aldane. Let the hall see who is on the right side of the door.`, to: 'g5_fight', s: `Aldane draws the sabre at last, and the whole hall hears it clear its scabbard. The Doctor smiles, thinly. 'Such a lot of steel,' she says, 'for a woman with a kettle.'`, fx: { flag: 'proof_given' } },
    },

    {
      id: 'g5_pressed', ch: 5, bg: 'manor', mus: 'tension', title: 'Not Quite Enough',
      text: `You lay out what you have, and it is good, and it is not quite enough. You can see it in the faces: Perrin's, hopeful; Wenna's, torn; Aldane's, unreadable; the Lady's, heavy-lidded and listening. The Doctor stands very still, with her hands folded, and lets you finish.

'A kettle,' she says gently. 'A button. A bottle. All very suggestive, and all very circumstantial.' She looks round the room. 'I wonder, does anyone here truly believe I would harm a patient?'

It is the moment. You have one chance to tip the hall.`,
      a: [
        { when: 'flag:brandt_slip', label: `Repeat what she told you in the gallery, word for word, in front of everyone.`, skill: 'persuade', diff: 0.1, to_s: 'g5_fight', to_p: 'g5_fight', to_f: 'g5_cleared',
          s: `The Doctor goes grey. 'I said that,' she says slowly, 'in private. To a person who offered me a hearing.' She looks, quite suddenly, tired. 'Yes. All right.' She unbuttons her gloves.`, p: `A hush, and half a nod. It is enough to move her, though not to break her.`, f: `'A private conversation,' says the Doctor, 'and a very imaginative memory.' The hall exhales, uncertain.`, fx_s: { flag: 'proof_given' }, fx_p: { flag: 'proof_given' } },
        { when: 'flag:clue_witness|flag:clue_ice', label: `Press on the kettle and the lantern: one witness, one door, one night.`, skill: 'persuade', diff: 0.22, mods: [['flag:wenna_friend', -0.06], ['flag:aldane_spoke', -0.06], ['flag:presence_used', -0.04], ['flag:case_rehearsed', -0.05]], to_s: 'g5_fight', to_p: 'g5_fight', to_f: 'g5_cleared',
          s: `You fit the pieces together out loud, and halfway through you see Aldane's eyes narrow, and Wenna's go wide. 'The kettle,' says Wenna, in a small voice. 'I *said.*' The hall turns. The Doctor's mask, at last, slips.`, p: `It lands, if not cleanly. The Doctor's eyes go to the door, then to {partner.name}, and she does not run.`, f: `'Very pretty,' says the Doctor. 'Very theatrical.' The room is not convinced either way.`, fx_s: { flag: 'proof_given' }, fx_p: { flag: 'proof_given' } },
        { label: `Make your case again, from the beginning, more slowly.`, skill: 'persuade', diff: 0.34, mods: [['flag:aldane_spoke', -0.06], ['flag:lady_told', -0.06], ['trait:charming', -0.05], ['voice:commanding', -0.05]], to_s: 'g5_fight', to_p: 'g5_fight', to_f: 'g5_cleared',
          s: `It is a better speech the second time. Somewhere in the middle, you notice that the Doctor has stopped smiling.`, p: `A fraction better. The room leans, but only a little.`, f: `The room is tired of you.`, fx_s: { flag: 'proof_given' }, fx_p: { flag: 'proof_given' } },
      ],
      b: { label: `Let {partner.name} step out from behind you, and stand across the table from the Doctor, quite still.`, skill: 'intimidate', diff: 0.2, mods: [['flag:presence_used', 0.04], ['flag:brandt_shaken', -0.08], ['trait:stoic', -0.03]], to_s: 'g5_fight', to_p: 'g5_fight', to_f: 'g5_cleared',
        s: `{partner.name} does nothing at all, and does it magnificently. The Doctor has faced down fevers, plagues and bad news for thirty years. She has never been looked at like this. Her composure goes, bit by bit, like a coat coming off. 'Take it away,' she says, hoarsely. 'Take it *away.*'`, p: `The Doctor holds, for a long time, and then, very slightly, breaks. It is not a confession. It is a flinch.`, f: `'How theatrical,' says the Doctor, steadily, though her knuckles are white. 'I am not afraid of you.' She may even mean it.`,
        fx_s: { flag: 'proof_given', bond: 1 }, fx_p: { flag: 'proof_given' } },
      c: { label: `Lay down the button, the vial, anything you have, on the table in front of the Lady. Let her judge.`, skill: 'inspect', diff: 0.24, mods: [['flag:lady_told', -0.1], ['item:button', -0.05], ['item:vial', -0.05], ['item:ledger', -0.05]], to_s: 'g5_fight', to_p: 'g5_fight', to_f: 'g5_cleared',
        s: `The Lady looks at each in turn. Her fingers move over the button, the vial, the half-burned receipt. When she looks up, her face is very old, and very clear. 'Ysolde Gallowmere,' she says, 'has been a fool for a very long time.' The Doctor stiffens.`, p: `The Lady studies it all. 'It is not nothing,' she says, in a terrible voice. 'It is not enough, but it is not nothing.'`, f: `'Pretty trinkets,' says the Lady, tiredly. 'I am sorry. I needed more.'`, fx_s: { flag: 'proof_given' }, fx_p: { flag: 'proof_given' } },
    },

    {
      id: 'g5_fight', ch: 5, bg: 'manor', mus: 'boss', title: 'For This Keep', sfx: 'clash',
      text: `What comes out of the Doctor's coat is not a pistol. It is a long, thin, ugly blade, a surgeon's, and a small glass flask stoppered in blue wax. 'I buried the children,' she says, and her voice has gone strange and level. 'Every winter. Every single one. I will not bury them for a *ledger.*'

The hall erupts. Benches go over. Wenna drags Hesper under the table. Perrin makes a sound like a kicked dog. The Lady does not move at all. And the Doctor, small and grey and terrible, comes round the table with the knife held low, and the flask in the other hand, towards the one person in the room who can prove it.`,
      combat: {
        enemies: [{ type: 'brandt' }],
        tactic: [
          { when: 'flag:aldane_ally|flag:aldane_spoke', label: `Aldane drives his shield into her knife-arm and pins it against the table.`, skill: 'force', diff: 0.1, one: true, dmg: [14, 20], stun: true, sfx: 'clash', s: `The Captain moves with a soldier's speed, and the knife hits the flagstones. 'I have you,' he grunts. 'Do what you need to.'`, p: `Aldane catches her arm, and she drives an elbow into his ribs, but the knife is loosened.`, f: `She twists clear of the Captain's shield, and he is left clutching at air.` },
          { label: `{partner.name} takes the knife-arm in one hand, and the flask in the other, and holds both.`, skill: 'force', diff: 0.08, one: true, dmg: [14, 20], stun: true, sfx: 'crit', s: `{partner.name} closes a hand round her wrist and a second round the flask, quite delicately, as one might take a toy from a child. The Doctor, for the first time in the whole four days, screams.`, p: `{partner.name} gets the knife-hand and loses the flask, which shatters on the flags in a hiss of caustic vapour.`, f: `She slips the grip, slashes, and cuts {partner.name}'s forearm to the bone.` },
        ],
        win: 'g5_confession', lose: 'g5_lost', loseCond: 'burned',
        winText: `The knife rings on the flags. The Doctor falls to her knees in the middle of the hall, small and old, with her hands open on her thighs, and the whole of Gallowmere looks down at her. Nobody says a word. Aldane takes the flask very carefully from {partner.name}'s hand.`,
        winFx: { flag: 'brandt_caught' },
        loseText: `The flask bursts at your feet. The room turns white, then red, then goes out like a lamp.`,
      },
    },

    {
      id: 'g5_lost', ch: 5, bg: 'manor', mus: 'sad', title: 'Smoke and Salt', rest: true,
      text: `You wake on a bench in the great hall with a wet cloth on your face and the smell of caustic salts in your throat. {partner.name} is crouched beside you, one forearm bandaged, the other hand gentle on your shoulder. 'You are all right,' {partner.they} say{partner.s}. 'You are all right.'

The Doctor has not run. She stands in the middle of the hall, hemmed in by Aldane and three of his guards, with her knife on the flags and her chin up, as if everything that has happened were something she had planned. The Lady's voice, from the head of the table, is quite calm. 'Again,' she says. 'When you are ready.'`,
      a: { label: `Get up. Finish it.`, to: 'g5_fight', s: `Your head spins. Your hands are steady. You stand.`, fx: { flag: 'second_try' } },
      b: { label: `Let {partner.name} help you up, and take the first step together.`, to: 'g5_fight', s: `{partner.name} lifts you as if you were a coat, and sets you on your feet, and does not let go until you are steady.`, fx: { bond: 1, flag: 'second_try' } },
      c: { label: `Breathe. Count to ten. Then finish it.`, to: 'g5_fight', s: `Ten. Nine. Eight. You do not quite reach one.`, fx: { flag: 'second_try' } },
    },

    {
      id: 'g5_confession', ch: 5, bg: 'manor', mus: 'sad', title: 'For the Valley',
      text: `They sit her in a chair by the fire, because she is old, and because nobody quite knows what else to do. For a long time she says nothing. Then, to the fire, in a flat voice, she tells it.

'The Lady's husband left a debt. The Salt Guild would have taken the keep at midsummer. I sold the grain to buy a year. Only a year. By spring I would have put it right.' She turns her bare hands over. 'Marrick found the books. He would not wait. He would not even wait a *week.* I thought: one night. One night, and I could have saved everyone.' Her mouth twists. 'I have never killed anything in my life. I have only ever tried to keep things alive. It is a surprising thing to learn about yourself.'

{if:flag:lady_weak}The Lady, from her chair, has not taken her eyes off the Doctor once. 'Mirelle,' she says. 'Mirelle. I would have given you the keep.'{else}The Lady looks at her, and the old, iron face is grey with grief. 'Mirelle,' she says. 'I would have given you the keep, if you had only asked.'{/if}`,
      a: { label: `Say nothing. Let her have her moment.`, to: AFTER_CONFESSION, s: `The fire pops. The snow, outside, has stopped.`, fx: { flag: 'let_her_speak' } },
      b: { label: `Ask the Lady what is to be done. It is her keep, and her friend.`, to: AFTER_CONFESSION, s: `'The assize,' says the Lady, after a long time. 'In spring. And a letter to the valley, to say what it was, and who.' It is neither mercy nor cruelty. It is, perhaps, justice.`, fx: { flag: 'lady_decides', bond: 1 } },
      c: { label: `Tell her you are sorry, and that it was not for nothing. The valley will be fed.`, to: AFTER_CONFESSION, s: `She looks up at you, and for an instant she is only a tired old woman who wanted something very badly. 'Thank you,' she says. It is the only word she speaks for the rest of the day.`, fx: { flag: 'showed_mercy', bond: 1 } },
    },

    {
      id: 'g5_cleared', ch: 5, bg: 'manor', mus: 'sad', title: 'Reasonable Doubt',
      text: `{if:flag:stalled}You ask for more time, and the Lady, after a long silence, gives it. It is the worst thing you could have done.{else}You name her, and it is not enough, and you can feel it go wrong in the room like a stair that is not there.{/if}

The Doctor rises. She is entirely calm. 'I have served this house for thirty years,' she says. 'I have sat at every deathbed it has had. I am sorry that the grief of this week has made you see murderers in every kindness.' She turns to the hall. 'I forgive you. I forgive you both.' She looks at {partner.name}, gently. 'Even you.'

Nobody says anything, and the not-saying turns, slowly, from silence into a verdict. Aldane's eyes go to the floor. Wenna looks at her hands. The Lady, who asked you here because she was afraid, does not look at anyone. When the road opens, two days later, nobody comes to see you off.`,
      a: { label: `Go. There is nothing else you can do here.`, to: 'end_unproven', s: `You pack in silence. {partner.name} carries both bags, without being asked.` },
      b: { label: `Go, but keep the button, the vial, and every scrap you found. One day, somebody will ask.`, to: 'end_unproven', s: `You pack in silence, and wrap the evidence in oilcloth, and say nothing to anyone.`, fx: { flag: 'kept_evidence' } },
      c: { label: `Go, and make sure the Lady, at least, has your direction.`, to: 'end_unproven', s: `You leave a folded note on her pillow with an address in the lowlands. It is not much of a lifeline. It is what you have.`, fx: { flag: 'left_address' } },
    },

    {
      id: 'g5_wrong', ch: 5, bg: 'manor', mus: 'tension', title: 'The Wrong Name',
      text: `{if:flag:perrin_debt}Perrin Gallowmere.{elif:flag:aldane_cold|flag:aldane_wage}Captain Aldane.{else}Wenna the cook.{/if} You say the name, and the room turns. It is a terrible thing to watch: a household remembering that it has been afraid for four days, and being offered, at last, someone to be afraid *of.*

{if:flag:perrin_debt}Perrin tries to speak. His voice cracks, and nobody waits to hear what he says. The debts, the quarrel, the flight in the night: every pebble you pointed to is a stone in somebody's hand.{elif:flag:aldane_cold|flag:aldane_wage}Aldane lowers his sabre onto the table, hilt first, and says only, 'I see.' His guards do not know whose order to follow. For a moment the keep hangs on the edge of something very ugly.{else}Wenna drops her apron. Hesper screams. And a roomful of people who have eaten her bread for a decade cannot, for a moment, decide whom to believe.{/if}

Across the hall, Doctor Brandt looks down at her folded hands, and lets out, very quietly, a long, long breath.`,
      a: { label: `Realise, too late, what you have done.`, to: 'end_wrongrope', s: `Your mouth goes dry. {partner.name} puts a hand on your shoulder, and it is not a comfort.` },
      b: { label: `Try to take it back. It is too late.`, to: 'end_wrongrope', s: `You open your mouth, and nothing you say can be heard over the noise.` },
      c: { label: `Stand your ground. You have said it. You cannot unsay it.`, to: 'end_wrongrope', s: `The only thing worse than being wrong is being wrong *loudly.* You find, to your shame, that you are doing both.` },
    },

    {
      id: 'g5_silence', ch: 5, bg: 'manor', mus: 'sad', title: 'What the Silver Bought',
      text: `You say nothing. You stand in the great hall of Gallowmere with a velvet bag in your coat pocket, and you say nothing at all, and the silence stretches.

The Lady waits. The household waits. Aldane waits, with his hand on his sabre. And at the back of the hall, Doctor Brandt, in her grey coat, lets her eyes close for one second, and opens them again, and does not smile, because she is too well-bred to.

{partner.name} has not moved. {partner.They} {partner.is} looking at you, and {partner.their} face is quite empty, which is how you know that it is not.`,
      a: { label: `Say it was a misunderstanding, and that you were mistaken to come.`, to: 'end_silence', s: `The words are small, and they taste of metal.` },
      b: { label: `Look at the floor. Let it end.`, to: 'end_silence', s: `The floor has a long, pale grain. You study it for a very long time.` },
      c: { label: `Open your mouth. Close it. Say nothing.`, to: 'end_silence', s: `The moment goes by. You feel it go.` },
    },

    {
      id: 'end_thaw', ch: 5, bg: 'mountains', mus: 'victory', title: 'The Thaw', ending: { id: 'thaw', title: 'The Thaw', tone: 'victory' },
      text: `The thaw comes on the sixth morning, all at once: a drip, then a trickle, then the whole mountain running with water and light. The ward-lamps are put out, because there is no longer anything to ward against. The road opens down the valley like a ribbon unrolled.

Doctor Brandt goes down it first, in a closed cart, with Aldane riding beside her and the Lady's letter in his coat. {if:flag:showed_mercy}She asked to speak to you before she left, and said only *the children,* and you said *I will see to it,* and meant it.{elif:flag:lady_decides}The assize will sit in spring. The Lady will give evidence herself, in a chair, in furs, and nobody will dare look at her.{else}The keep does not watch her go. It is too busy doing arithmetic.{/if} The Salt Guild's factor is sent a very short letter. The valley is fed, by hand, from the keep's own pantry, a sack at a time, until the first green.

{if:flag:partner_defended}Nobody in Gallowmere now speaks of {partner.name} as anything but *the one who held the door.*{else}Nobody in Gallowmere will say aloud that they were afraid of {partner.name}. Hesper will say it for them, loudly, to anyone who asks, and then add that she has never felt safer in her life.{/if} Wenna presses a pasty into each of your hands, twice, and weeps on {partner.name}'s sleeve. Perrin, stone-cold sober and shaking, offers to learn the accounts. Aldane, at the gate, says, 'If you ever need a keep.' He stops. 'You have one.'

{if:rel:romantic}You walk down the thawing road hand in hand, {partner.name}'s shadow stretching a good deal longer than yours, and you think of {partner.met}, and how far the two of you have come since.{elif:rel:sibling}You walk down the thawing road in step, the way you have done since you were small, and {partner.name} says, without looking at you, 'You were right.' You treasure it. You will bring it up for years.{elif:rel:sworn}You walk down the thawing road shoulder to shoulder, as you have since the day you swore it, and neither of you says what you both are thinking, which is that it has never been more true.{else}You walk down the thawing road side by side, and for the first time in four days you let yourself laugh, and {partner.name} laughs with you, because there is nothing else in the world to do.{/if} {if:flag:talked_it_out}On the last night, you talked about what you would do if you were wrong. You were not. It still mattered.{/if}

*{partner.sharedMemory}.* You think of it at the bottom of the pass, and {partner.name} begins, quite unprompted, to tell the story. {if:flag:lady_saved}Behind you, in a high window, a small grey-haired woman lifts her cane in salute.{/if}

*The Thaw.* The valley will eat. The keep will mend. And the Greywether road, which closes every winter behind every guest, will open, in spring, to anyone who needs it.`,
    },

    {
      id: 'end_verdict', ch: 5, bg: 'mountains', mus: 'sad', title: 'A Hard Peace', ending: { id: 'verdict', title: 'A Hard Peace', tone: 'sad' },
      text: `The assize will sit in spring. The Doctor goes down the thawing road in a closed cart, with Aldane riding beside her, and nobody in Gallowmere comes out to watch. The keep is saved, in the narrow sense that it will still be standing in a month. The valley will be fed, in the narrow sense that someone will count the sacks. It is a hard peace, and a cold one, and all of you know it.

{if:flag:partner_suspected}Nobody has quite forgotten that, for two days, they believed the worst of {partner.name}. They are very polite about it. It is the politeness of people who cannot look you in the eye.{else}The household is kind. It is the kindness of people who are, privately, a little afraid.{/if} Wenna presses a pasty into your hand. Perrin shakes it, once, and lets go. Aldane says, 'You were right,' and cannot meet your eyes.

You and {partner.name} go down the road together, and it is very quiet. {if:rel:romantic}You are not quite touching. You were, once, a hundred miles ago.{elif:rel:sibling}{partner.name} walks a step behind, which is not how you do it, and neither of you says so.{elif:rel:sworn}The oath is still there. It feels, today, like a thing carried rather than a thing shared.{else}The silence between you is the kind that used to be easy.{/if} Something in the last four days has cost more than either of you will say aloud: {if:flag:complied}a surrender in a cold passage, perhaps, or {/if}{if:flag:partner_suspected}a suspicion that never quite lifted, perhaps, or {/if}just the plain, grinding weight of having been right at a price.

{if:fear:alone}You were afraid, once, of being left alone. You are not alone. It does not, today, feel as different as it should.{elif:fear:failure}You did not fail. You will think about that for a long time, trying to believe it.{else}The snow runs off the road in little streams, and you walk through it.{/if}

*A Hard Peace.* Justice, of a sort. A road home. And, perhaps, in time, the other thing.`,
    },

    {
      id: 'end_unproven', ch: 5, bg: 'blizzard', mus: 'sad', title: 'Unproven', ending: { id: 'unproven', title: 'Unproven', tone: 'sad' },
      text: `The road opens on the sixth day. Nobody comes to see you off. The great gates of Gallowmere stand half-open on a courtyard of old snow, and the ward-lamps are dark, and you walk out between them with {partner.name} at your shoulder and a feeling in your chest like a bell with no clapper.

Doctor Brandt remains, as she has always remained: the physician, the almoner, the one who sits at every bedside. The winter stores are, you hear, 'misplaced,' and it will be a hard February in the valley. The Lady, you gather, does not leave her room. {if:flag:left_address}You left her your address. Nothing has come yet.{/if}

{if:flag:kept_evidence}You have kept the button, the vial, every scrap, wrapped in oilcloth at the bottom of your pack. Someday somebody will ask. You will be ready.{else}You tell yourself there was nothing more you could have done. You almost believe it.{/if} {if:flag:partner_suspected}{partner.name} says nothing of the days they were looked at in that hall, and you say nothing either, and the nothing sits between you like a third traveller.{else}{partner.name} says nothing, and keeps pace, and now and then, without a word, puts a hand on your shoulder.{/if}

{if:mot:justice}You wanted, all your life, to see wrongdoers answer for their deeds. It is not this day.{elif:mot:revenge}Somebody walked free, and you let them. You will not forget it.{elif:mot:protect}You came to protect the helpless. You could not, and the helpless are in a valley, in February, with half a granary.{else}You came because someone asked. It was not enough, in the end, to have been asked.{/if}

*Unproven.* The snow will melt. The truth, you think, is a thing that keeps.`,
    },

    {
      id: 'end_wrongrope', ch: 5, bg: 'blizzard', mus: 'tension', title: 'The Wrong Rope', ending: { id: 'wrongrope', title: 'The Wrong Rope', tone: 'dark' },
      text: `{if:flag:perrin_debt}Perrin is taken down the thawing road in irons, white-faced, still protesting. He will be heard at the assize in spring. Nobody in the lowlands, you are told, is very interested in a gambler's account of himself.{elif:flag:aldane_cold|flag:aldane_wage}Aldane is relieved of his sword and his keys, and sits in the guardroom for six days with his hands between his knees, saying nothing. When the road opens, two of his own men take him down it. He does not look back at the keep.{else}Wenna is taken down the road in a cart, still clutching a rolling pin, which nobody has had the heart to take from her. Hesper runs after it for half a mile, screaming.{/if}

Doctor Brandt remains. She holds the Lady's hand through the whole week, and does not once mention your name.

You hear, in the spring, from a carter who came up the valley road: the assize found the evidence 'sufficient,' and the matter is closed. The winter stores of Gallowmere are a story told in lowland taverns, with a different ending every time. {if:flag:partner_defended}{partner.name} does not speak of it. {partner.They} {partner.has} not forgotten what it is to be looked at like a murderer in a hall, and what it is to look at someone else the same way.{else}{partner.name} does not speak of it for a very long time, and when {partner.they} do, it is very quietly, and it is not a reproach, and it would be easier if it were.{/if}

{if:flaw:proud}Pride, they say, goes before a fall. It is a long way down.{elif:flaw:stubborn}You held your ground, as you always do. For once, you wish you had not.{elif:flaw:vain}You wanted so badly to be the one with the answer.{elif:flaw:naive}You believed that the plainest answer must be the true one.{elif:flaw:vengeful}You wanted someone to pay. Someone did.{else}You were so sure.{/if}

*The Wrong Rope.* You will carry it, quietly, for the rest of your life.`,
    },

    {
      id: 'end_silence', ch: 5, bg: 'blizzard', mus: 'tension', title: 'The Quiet Winter', ending: { id: 'silence', title: 'The Quiet Winter', tone: 'dark' },
      text: `The road opens on the sixth day. You ride down it with a velvet bag in your coat, and you do not look back. The gold is heavy. It is heavier, you find, with every mile.

Nobody in Gallowmere is told. Doctor Brandt remains, the physician and the almoner, with her blue wax and her kettle and her careful hands, and the winter stores stay 'misplaced.' The Lady dies in March. {if:flag:lady_weak}It is her heart, they say, and nobody asks any further.{else}It is her heart, they say, and the physician is at her bedside, and nobody asks any further.{/if}

{partner.name} rides beside you, and says almost nothing. Once, at the top of the pass, {partner.they} stop{partner.s} and look{partner.s} back at the keep, tiny and grey on its spur above the white tarn. {if:rel:romantic}Then {partner.they} look{partner.s} at you, and it is not anger, which would be easier; it is a kind of grief.{elif:rel:sibling}Then {partner.they} look{partner.s} at you, as {partner.they} did when you were small and had done something unforgivable and been forgiven anyway, and you realise, with a flinch, that you do not know if it will happen this time.{elif:rel:sworn}Then {partner.they} touch{partner.es} two fingers to {partner.their} chest, the old sign of your oath, and do not wait for you to return it.{else}Then {partner.they} look{partner.s} at you, steadily, for a long time.{/if}

{if:mot:wealth}You wanted never to go hungry or poor again. You will not. You will think, every winter, of the valley.{elif:flaw:greedy}Greed is a patient thing, and it has been very patient with you.{else}You tell yourself you needed the money. It is nearly true.{/if} The gold is spent by midsummer. The thing it bought is not.

*The Quiet Winter.* The road will close again, behind someone else.`,
    },
  ], 'gallowmere');
})(typeof window !== 'undefined' ? window : globalThis);
