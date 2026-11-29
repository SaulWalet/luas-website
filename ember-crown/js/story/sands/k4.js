/* The Crimson Sands, chapter 4: The Champion's Road.
   Motivations, how you met, the partner's traits and the shared memory colour the options; the whole story you have built so far pays off. */
(function (g) {
  'use strict';
  // a fight was lost: Mara's people drag you out, and the story resumes from where you were
  const AFTER_LOSS = [['did:k4_keth', 'k4_orsa'], ['did:k4_kor', 'k4_keth'], ['did:k4_riot', 'k4_kor'], ['did:k4_drake', 'k4_riot'], ['', 'k4_corridors']];

  g.RPG.addScenes([
    {
      id: 'k4_chains', ch: 4, start: true, bg: 'dungeon', mus: 'sad', title: 'Sun-Iron',
      text: `The glass cells under the Archon's box are very clean, very bright, and quite without mercy. They put you in one and {partner.name} in the next, with a pane of sun-glass between you, and the cuffs they fasten on {partner.them} are three times as heavy as yours. Sun-iron, says the guard, who has the grace to look ashamed. It takes the strength out of people. It has never held anyone this large before. He is not at all sure it will.

Through the glass, {partner.name} meets your eyes, and, very slowly, tilts {partner.their} head: *wait.* Beyond the cells, a thin man in crimson silk is pacing, humming, enjoying himself.`,
      a: { label: `Test the cuffs, the hinges, the glass. Every prison has a flaw.`, skill: 'inspect', diff: 0.16, mods: [['class:rogue', -0.08], ['bg:orphan', -0.05], ['trait:cunning', -0.04]], to_s: 'k4_corridors', to_p: 'k4_breakout', to_f: 'k4_breakout',
        s: `The hinge-pin on your cell's door is sun-iron on the outside and common brass on the inside. A twist, a push, a quiet click, and you are free before the guard has finished his rounds. {partner.name}'s grin, through the glass, is a thing of beauty.`, p: `You find the weak hinge, but the noise brings the guards.`, f: `The cuffs hold. The glass hums. Boots on the stair.`, fx_s: { flag: 'quiet_escape' }, fx_f: { hp: -2 } },
      b: { label: `Let Keth gloat. Let him say too much, and listen for what he lets slip.`, skill: 'trick', diff: 0.16, to_s: 'k4_breakout', to_p: 'k4_breakout', to_f: 'k4_breakout',
        s: `Keth, unable to resist an audience, tells you everything: the informant, the timing, and that the Archon has *plans* for {partner.name}, in the Games, that the Dominus has not been told. A flicker of real fear crosses his face. 'She does not share,' he says. 'She never shares.'`, p: `Keth talks, but carefully. He mentions an informant.`, f: `Keth, bored, goes away.`, fx_s: { flag: 'keth_fears_archon', ctr: { allies: 1 } }, fx_p: { flag: 'knows_informant' } },
      c: { label: `Talk to {partner.name} through the glass. Say what you have never said.`, to: 'k4_breakout', s: `You speak, and {partner.name} listens, with a hand flat on the glass. {if:rel:romantic}It is the quietest, truest moment of the whole winter.{elif:rel:sibling}Neither of you has ever been good at this. You are both much better than you thought.{elif:rel:sworn}An oath is only words, until it is tested. This is the testing.{else}It is not a long conversation. It is the one that matters.{/if}`, fx: { bond: 3, flag: 'said_it' } },
      d: { label: `Shout for the Pits. They are three floors up, and they can hear.`, skill: 'persuade', diff: 0.2, to_s: 'k4_corridors', to_p: 'k4_breakout', to_f: 'k4_breakout',
        s: `Your voice goes up through the stone like a bell. Within minutes, there is a crash overhead, a roar, and the sound of a great many boots. The Pits are coming.`, p: `Somebody hears you, faintly. It takes them a while.`, f: `Nobody hears you, except a guard, who is displeased.`, fx_s: { flag: 'pits_came', ctr: { allies: 2 } }, fx_p: { ctr: { allies: 1 } } },
      e: [
        { when: 'p.trait:cunning|p.trait:patient|p.trait:stoic', label: `Wait. {partner.name} is not worried, and {partner.they} {partner.is} rarely wrong.`, to: 'k4_breakout', s: `You wait. At the third watch-change, {partner.name} flexes, very slowly, and the sun-iron cuffs, built for lesser people, begin to creak. 'It takes a while,' {partner.they} murmur{partner.s}. 'But it works.'`, fx: { flag: 'partner_patience', bond: 1 } },
        { when: 'class:mage|class:cleric', label: `Focus on the sun-iron. It was forged under the dome. Perhaps the dome will let go.`, skill: 'magic', diff: 0.18, to_s: 'k4_corridors', to_p: 'k4_breakout', to_f: 'k4_breakout',
          s: `You find the thread in the iron, tug it, and the cuffs fall open with a sigh. The same for {partner.name}'s, though it takes you three tries and a headache.`, p: `The cuffs soften, but the noise of it draws the guards.`, f: `The iron sings in your skull. You flinch.`, fx_s: { flag: 'quiet_escape' }, fx_f: { cond: 'dazed' } },
      ],
    },

    {
      id: 'k4_breakout', ch: 4, bg: 'dungeon', mus: 'combat', title: 'Glass and Iron', sfx: 'clash',
      text: `The sun-iron comes off in the end, one way or another, with a clatter, a shriek of hinges, and a long, rolling curse in {partner.name}'s deepest voice. The guards, hearing it, come on the run: gilded spears, gilded shields, and, at their head, an elite in a plumed helm, a woman with a curved sun-blade who studies the two of you with the quiet attention of a cat.

'You were told to keep still,' she says. 'It would have been so much simpler.'`,
      combat: {
        enemies: [{ type: 'arena_guard' }, { type: 'arena_guard' }, { type: 'elite_guard' }],
        tactic: [
          { when: 'class:mage|class:cleric', label: `Break the glass: a great sheet of it, hung over their heads.`, skill: 'magic', diff: 0.12, dmg: [9, 14], stun: true, sfx: 'spell', s: `The pane shatters in a bright rain, and the guards, caught under it, stagger.`, p: `The glass breaks. Most of it misses.`, f: `The glass hums, and does not break.` },
          { when: 'class:rogue|class:ranger|class:bard', label: `Cut the lamp-chain that holds the cell-block's great sun-lamp. Darkness is a gift.`, skill: 'trick', diff: 0.12, dmg: [9, 13], stun: true, sfx: 'whoosh', s: `Crash, darkness, and a very surprised guard.`, p: `The lamp drops. It clips one.`, f: `The chain holds.` },
          { label: `{partner.name} tears the cell door off its hinges and uses it as a shield, then as a ram.`, skill: 'force', diff: 0.08, dmg: [12, 17], stun: true, sfx: 'crit', s: `A glass-and-iron door, swung like a plank. Guards fly. The elite, to her credit, ducks.`, p: `The door catches two of them.`, f: `The door is heavier than it looks.` },
          { when: 'class:fighter|class:rogue', label: `Take the elite on yourself: disarm the leader, and the rest will falter.`, skill: 'force', diff: 0.16, dmg: [10, 15], stun: true, sfx: 'clash', s: `Blade on blade, a long ugly moment, and then the elite's sword skitters across the floor.`, p: `You turn her blade aside, but she is quick.`, f: `The elite reads you like a book.` },
        ],
        spare: { label: `Hold your blade at the elite's throat. 'Go. Tell them we were never here.'`, sub: 'Show mercy: the fight ends here', text: `The elite looks at you, at the guards on the floor, at {partner.name}. 'I took an oath,' she says, tightly. 'So did you, I hear.' She lowers her sword, one inch, then another. 'The east stair is not watched,' she mutters. 'Go.'`, fx: { ctr: { mercy: 1, allies: 1 }, flag: 'spared_elite' }, to: 'k4_corridors' },
        win: 'k4_corridors', lose: 'k4_lost', loseCond: 'bruised',
        winText: `The elite goes down in a clatter of gilded armour. The cell block is quiet at last, but for the humming of the dome overhead. {partner.name} rubs a wrist where the sun-iron has left a red ring, and looks at you. 'Right,' {partner.they} say{partner.s}. 'Where to?'`,
        winFx: { ctr: { renown: 1 } },
        loseText: `A blade-flat takes you across the temple, and the last thing you see is the elite's plumed helm bending close. 'Pity,' she says.`,
      },
    },

    {
      id: 'k4_corridors', ch: 4, bg: 'dungeon', mus: 'tension', title: 'The Lower City',
      text: `The undercroft of the Crimson Sands is in uproar. Sirens, boots, shouted orders, and, from the stairs above, a faint, growing sound that you know at once: a very large crowd, very angry, and not at the arena. Word has got out, in the way that word does, that the Wall has been taken, and the Pits are in the mood for answers.

Somebody has pressed a plan into your hand: a scrap of paper in a clerk's neat hand, marked *the Armoury*, *the Beast-Pens*, *the Stair to the Sands.* It is not signed. It smells faintly of lemon.`,
      a: { label: `Head for the Armoury. Whatever comes, you will want your own steel.`, to: 'k4_armory', s: `A short run, a locked door, a bent bar. The armoury of the Crimson Sands is the finest in the city, and, tonight, quite unguarded.` },
      b: { label: `Head for the Beast-Pens. The Dominus keeps his worst surprises there.`, skill: 'inspect', diff: 0.14, to: 'k4_traitor', s: `You find the pens by the smell. A great chained shape, under a tarpaulin, breathes slowly. Sheva stands beside it, whip in hand, as if waiting for somebody.`, p: `You find the pens. Something very large is waiting.`, f: `You find the pens, and the pens find you.`, fx_s: { flag: 'saw_drake' } },
      c: { label: `Make for the Stair to the Sands, and find the Pits. The uprising will need someone to lead it.`, skill: 'persuade', diff: 0.14, to: 'k4_traitor', s: `You push through, and the Pits, seeing you, roar. *The Wall! The Wall!* Not at {partner.name}, this time, but at the pair of you. Tazim, grinning, hauls you into a doorway. 'About time,' he says.`, p: `The Pits cheer, raggedly, and make way.`, f: `The Pits, confused, hesitate. Somebody calls your name, uncertainly.`, fx_s: { ctr: { allies: 1, renown: 1 }, flag: 'rejoined_pits' } },
      d: { label: `Find a quiet corner. Think. A rushed plan is worse than none.`, skill: 'inspect', diff: 0.12, to: 'k4_armory', s: `You sit down in a boiler-room, with {partner.name} wedged beside you. It takes ten minutes, and the plan, at the end of it, is clean, simple, and quite possibly suicidal.`, p: `A plan, of a sort, forms.`, f: `Whatever plan you make, the noise outside erases it.`, fx_s: { flag: 'made_plan' } },
      e: { when: 'flag:knows_informant|flag:knows_traitor|flag:suspects_traitor', label: `Go find the one who sold you. Before the night is over, you want a word.`, to: 'k4_traitor', s: `You do not need a plan for this. You need a corridor, and a name.`, fx: { flag: 'hunting_traitor' } },
    },

    {
      id: 'k4_armory', ch: 4, bg: 'castle', mus: 'explore', title: 'The Armoury',
      text: `The armoury is a long vault of racked weapons and gleaming armour, enough to equip an army: gilded helms, sun-blades, great pole-axes, tower shields the size of doors. In the corner, dust-sheeted, stand the champions' arms of a dozen generations. Somewhere above, the uproar rolls on.

{partner.name} wanders the racks with the quiet, hungry look of someone browsing a very good library. 'Oh,' {partner.they} say{partner.s}, softly, and take{partner.s} down a hammer that three men would struggle to lift.`,
      a: { label: `Arm yourself properly: the best shield, the best blade, whatever fits.`, skill: 'inspect', diff: 0.1, to: 'k4_traitor', s: `After a short, careful search, you find a blade that sings in the hand, and a shield that has never been dented. Both fit as if they were waiting.`, p: `A decent blade, a decent shield.`, f: `Everything is too heavy, or too showy.`, fx_s: { flag: 'good_arms', item: 'potion' }, fx_p: { item: 'potion' } },
      b: { label: `Look for supplies: draughts, bandages, anything that keeps people alive.`, skill: 'inspect', diff: 0.1, to: 'k4_traitor', s: `A whole shelf of the Pits' own stores, set aside by the Dominus for the guards. You help yourself, generously.`, p: `A few draughts, a few bandages.`, f: `Somebody has been here already.`, fx_s: { item: 'potion', flag: 'good_supplies' }, fx_p: { item: 'potion' } },
      c: { label: `Let {partner.name} choose first. Nothing in this room has ever been big enough.`, to: 'k4_traitor', s: `{partner.name} lifts the hammer, weighs it, and swings it once, slowly, through the air. The racks around it ring like a struck bell. 'Yes,' {partner.they} say{partner.s}, with great satisfaction. 'This one.'`, fx: { flag: 'partner_hammer', bond: 2 } },
      d: { label: `Hand out weapons to the Pits as they arrive: an uprising needs steel.`, skill: 'persuade', diff: 0.12, to: 'k4_traitor', s: `They come in twos and threes, wild-eyed, and you hand out blades like a quartermaster. By the time the vault is empty, you have, for the first time, an army.`, p: `A few of the Pits arrive. You arm them.`, f: `They are afraid of the guards, and afraid of you.`, fx_s: { ctr: { allies: 2 }, flag: 'armed_pits' }, fx_p: { ctr: { allies: 1 } } },
      e: { when: 'class:mage|class:cleric|class:bard', label: `Look for something enchanted. The Dominus collects, and what he collects, he never uses.`, skill: 'magic', diff: 0.14, to: 'k4_traitor', s: `In a lead-lined chest, a wand of ivory, humming with latent heat. It is no sun-glass. It is a thing of the old magic, from before the dome, and it comes to your hand like a bird.`, p: `A few trinkets, humming faintly.`, f: `The chest bites. Your hand tingles for an hour.`, fx_s: { flag: 'old_wand', item: 'potion' }, fx_f: { cond: 'dazed' } },
    },

    {
      id: 'k4_traitor', ch: 4, bg: 'dungeon', mus: 'tension', title: 'One Eye',
      text: `The one-eyed Ironblood is waiting for you at the foot of the stair, alone, with his sword in its scabbard and his hands open. He does not look surprised. He does not look sorry, either, quite. He looks like a man who has been waiting a long time to say something.

'You will want to hit me,' he says. 'I would rather you heard me first.' His good eye goes to {partner.name}, and away. 'The Dominus has my daughter. In the glass cells, with the others. He said: *the Wall and her companion, for her.* That was the whole of the price.'`,
      a: { label: `Hear him out. Everyone breaks, eventually. It is what you do afterwards that matters.`, skill: 'persuade', diff: 0.1, to: 'k4_drake',
        s: `He tells it all, in a flat, steady voice, and you believe every word. When he finishes, you say: 'Where is she?' He looks at you, astonished. 'Third cell,' he says. 'Third on the left.' 'Then we get her out,' you say. He stares at you. And then, to your surprise, he weeps.`, p: `He tells you most of it. You are not sure you can trust the rest.`, f: `He stops mid-sentence, afraid, and says nothing more.`, fx_s: { flag: 'forgave_traitor', ctr: { allies: 2, mercy: 1 } }, fx_p: { ctr: { allies: 1 } } },
      b: { label: `Hit him. Once, hard, and then hear him out.`, to: 'k4_drake', s: `He goes down, and does not rise at once. When he does, he wipes his mouth and nods. 'Fair,' he says. 'Now: my daughter.' You listen. You do not forgive him. You do, in the end, understand.`, fx: { flag: 'struck_traitor', ctr: { renown: 1 } } },
      c: { label: `Let {partner.name} look at him, and decide.`, skill: 'intimidate', diff: 0.1, to: 'k4_drake', s: `{partner.name} considers the one-eyed man for a long, long time. Then {partner.they} say{partner.s}, quietly, 'Where is the child?' It is not a threat. The Ironblood, stricken, tells {partner.them} everything.`, p: `{partner.name} looks at him. He breaks, in his own time.`, f: `{partner.name} looks, and he stands his ground, grey-faced, ready to be struck.`, fx_s: { flag: 'partner_judged', bond: 1, ctr: { allies: 1 } } },
      d: { label: `Say you do not have time for this. Whatever he has done, there is a rebellion to run.`, to: 'k4_drake', s: `You step past him, and he does not stop you. At the top of the stair, you hear him say, to nobody: 'Thank you.' It is the saddest thing you have ever heard.`, fx: { flag: 'ignored_traitor' } },
      e: { when: 'mot:revenge|mot:justice|flaw:vengeful|trait:hotheaded', label: `Draw your blade. A sold friend is a sold friend, and some debts are paid in steel.`, to: 'k4_drake', s: `The one-eyed man does not defend himself. Your blade stops an inch from his heart. 'Do it,' he says. You find that you cannot. 'Go,' you say, hoarsely. 'Get your child out of the cells.' He goes, and does not look back.`, fx: { flag: 'spared_traitor', ctr: { mercy: 1 } } },
      free: {
        persuade: { skill: 'persuade', diff: 0.12, to: 'k4_drake', s: `He tells you all of it, and you believe him.`, p: `He tells you most of it.`, f: `He clams up.`, fx_s: { flag: 'forgave_traitor', ctr: { allies: 1 } } },
        intimidate: { skill: 'intimidate', diff: 0.12, to: 'k4_drake', s: `He breaks, in his own time.`, p: `He wavers.`, f: `He stands his ground.`, fx_s: { flag: 'partner_judged' } },
        attack: { skill: 'force', diff: 0.16, to: 'k4_drake', s: `You hit him, once, and he lets you.`, p: `He lets you hit him, and says nothing.`, f: `He catches your wrist, gently.`, fx_s: { flag: 'struck_traitor' } },
      },
    },

    {
      id: 'k4_drake', ch: 4, bg: 'lair', mus: 'boss', title: 'The Ash Drake', sfx: 'roar',
      text: `The Beast-Pens are a vast, hot, chained cavern, ringed with cages, and at the heart of it, on a broken floor of scorched flagstones, the Dominus's newest pet: an ash drake, sixty feet from nose to tail, iron-grey and wrong-eyed, shackled with chains the thickness of a man's leg. Sheva stands beside it, whip in hand, a curious expression on her scarred face.

'He told me to meet you here,' she says. 'He told me, once the Pits were quiet, to loose him.' She runs a hand along the drake's flank, almost tenderly. 'I think he is a fool. But he is a fool who feeds me.'`,
      combat: {
        dmgMult: 0.65,
        enemies: [{ type: 'tamer' }, { type: 'drake', frac: 0.85 }],
        tactic: [
          { when: 'class:mage|class:cleric', label: `Burn through the drake's chains with a precisely-aimed fire. Free it, and let it remember who chained it.`, skill: 'magic', diff: 0.16, dmg: [12, 18], stun: true, sfx: 'spell', s: `A line of white fire, a snap of iron, and the drake, freed, turns its enormous head. Not toward you. Toward Sheva.`, p: `One chain parts. The drake roars.`, f: `The chains hold. The drake hisses, enraged.` },
          { when: 'class:rogue|class:ranger|class:bard', label: `Go for Sheva: the tamer is the key. Without her whip, the drake is only a very large animal.`, skill: 'ranged', diff: 0.14, dmg: [10, 15], stun: true, sfx: 'arrow', s: `The whip flies from her hand. The drake, feeling the leash go slack, rears its head.`, p: `You clip her whip-arm. She snarls.`, f: `Sheva ducks, and the drake's tail whips overhead.` },
          { label: `{partner.name} takes hold of the drake's jaws and holds them shut, bodily.`, skill: 'force', diff: 0.12, dmg: [14, 20], stun: true, sfx: 'crit', s: `Jaws like a gatehouse, and a pair of hands that will not let go. The drake thrashes, astonished. Beside it, Sheva swears.`, p: `{partner.name} holds one jaw, and loses the other.`, f: `The drake's tail takes {partner.name} off their feet.` },
          { when: 'class:fighter|class:rogue', label: `Cut the drake's wing-tendon while it is distracted. A grounded drake is half a drake.`, skill: 'trick', diff: 0.16, dmg: [12, 18], stun: true, sfx: 'clash', s: `A tendon parts, and the great wing sags. The drake bellows in pain and fury.`, p: `You nick the tendon. The wing droops.`, f: `The drake turns, and you leap away from a sweep of its tail.` },
        ],
        spare: { label: `Cut the last chain and step back. 'Go. Be what you were meant to be.'`, sub: 'Show mercy: the fight ends here', text: `The drake lowers its head, slowly, and sniffs the air. Then, with a sound like a thunderclap, it breaks through the roof of the Beast-Pens and is gone, a grey shape against the dome-light. Sheva stares after it, tears on her face, and says, very softly: 'Thank you.'`, fx: { ctr: { mercy: 2, renown: 2, allies: 1 }, flag: 'freed_drake' }, to: 'k4_riot' },
        win: 'k4_riot', lose: 'k4_lost', loseCond: 'burned',
        winText: `The drake sinks to the scorched stone, breathing like a bellows, and the fight goes out of it, bit by bit. Sheva falls to her knees beside it, sobbing, and does not look at you. The long chains lie in loops across the floor, and far overhead, the roar of the crowd goes on.`,
        winFx: { ctr: { renown: 3 }, flag: 'beat_drake' },
        loseText: `The fire takes the whole cavern white, and the last thing you hear is {partner.name}'s voice, very loud, calling your name through the roar.`,
      },
    },

    {
      id: 'k4_riot', ch: 4, bg: 'arena', mus: 'combat', title: 'The Sands Burn', sfx: 'crowd',
      text: `You come out onto the Sands at a run, and for a moment you cannot believe your eyes. The arena is full: forty thousand citizens of Karth-Vael, in uproar. Not the old roar: a new one, ragged, furious, that has no rhythm. The Pits have poured up through the champions' gate and met the Archon's guard on the red sand, and the whole arena is a brawl of iron and fists and shouting.

'The Wall!' someone cries. And {partner.name}, beside you, lowers {partner.their} head and walks into the middle of it.`,
      combat: {
        dmgMult: 0.7,
        enemies: [{ type: 'arena_guard' }, { type: 'arena_guard' }, { type: 'elite_guard' }, { type: 'arena_guard', when: '!flag:armed_pits&!flag:pits_came&!flag:pit_rallied' }],
        tactic: [
          { when: 'class:mage|class:cleric|class:bard', label: `Call down the dome-light on the guard line: show the crowd whose sun it is.`, skill: 'magic', diff: 0.12, dmg: [9, 14], stun: true, sfx: 'spell', s: `A column of gold light falls on the sand, and the guards, dazzled, flinch. The crowd, seeing it, roars.`, p: `Light flickers on the sand.`, f: `The dome does not answer.` },
          { when: 'class:rogue|class:ranger|class:fighter', label: `Rally the nearest Ironbloods: a united charge breaks a line better than any one hero.`, skill: 'persuade', diff: 0.12, dmg: [9, 13], stun: true, sfx: 'crowd', s: `A shout, a wave of arms, and a line of Ironbloods hits the guard together. The guard line folds.`, p: `A few of them follow.`, f: `The shout is lost in the din.` },
          { label: `{partner.name} picks up a fallen standard-pole and sweeps the guard line off its feet.`, skill: 'force', diff: 0.08, dmg: [12, 17], stun: true, sfx: 'crit', s: `A line of spears, a pole as long as a mast, and a long, sweeping arc. A dozen guards go down like pins.`, p: `The pole catches the front of the line.`, f: `The pole is lighter than expected. {partner.name} loses the swing.` },
          { when: 'flag:armed_pits|flag:pits_came|flag:pit_rallied|flag:pits_will_follow', label: `Signal the Pits: *now.* Every Ironblood and Free Pit hits the line at once.`, skill: 'persuade', diff: 0.1, dmg: [10, 15], stun: true, sfx: 'clash', s: `A wave of grey and iron crashes down on the guard line, and the whole arena trembles. Tazim, leading the charge, is laughing like a man who has been waiting years for it.`, p: `The Pits surge, if raggedly.`, f: `The charge breaks on the guard's spears.` },
        ],
        spare: { label: `Raise a hand, and shout it across the sand: 'Put down your spears, and go home.'`, sub: 'Show mercy: the fight ends here', text: `A pause, a long breath, and then the guards, one by one, uncertain, lay down their spears. The crowd, seeing it, goes wild. Somebody in a gilded helm, to your astonishment, takes it off and throws it in the sand.`, fx: { ctr: { mercy: 1, renown: 2, allies: 2 }, flag: 'guards_stood_down' }, to: 'k4_kor' },
        win: 'k4_kor', lose: 'k4_lost', loseCond: 'bruised',
        winText: `The guard line breaks. For a moment the whole arena is utterly silent, and then it erupts, a roar that comes up from the sand and the stone and the stands themselves. Overhead, the dome flares, brighter than you have ever seen it, hungry, feeding.`,
        winFx: { ctr: { renown: 3, allies: 1 }, flag: 'won_riot' },
        loseText: `A spear-shaft takes you behind the knee, and the sand slams up. Somewhere very far away {partner.name} is bellowing, and the noise is a comfort.`,
      },
    },

    {
      id: 'k4_kor', ch: 4, bg: 'arena', mus: 'boss', title: 'The Undefeated', sfx: 'clash',
      text: `The riot parts round a single figure walking out onto the sand: a man in black plate, as tall as a door, with a two-handed blade on his shoulder. Kor the Undefeated does not run. He does not shout. He walks to the centre of the arena, as he has done forty-one times, and sets down his shield.

'The card said the third week,' he says. 'I think the card has been rewritten.' {if:flag:kor_ally}His voice is very quiet. 'I asked for something, in the barracks. I did not say what. I will say it now. I cannot put the sword down myself. The Oath will not let me. But I can be beaten. I would be very grateful, if somebody beat me.'{else}'The Archon has asked me to stop you. I cannot refuse. But I would like it to be a fair fight.'{/if}`,
      combat: {
        dmgMult: 0.42,
        enemies: [{ type: 'kor' }], duel: true,
        tactic: [
          { when: 'flag:kor_chained|flag:kor_warned|flag:kor_ally', label: `Call out the way he fights, the way he taught you: the shoulder-drop, the half-step. Use what he gave you.`, skill: 'trick', diff: 0.1, dmg: [12, 18], stun: true, sfx: 'clash', s: `You step inside his guard a half-second early. 'Good,' says Kor, very softly, and takes the blow.`, p: `You anticipate half of it.`, f: `He has learned to fight in a thousand ways. You have learned one.` },
          { when: 'class:mage|class:cleric', label: `Hit him with the old magic, the thing the dome has never touched. It will reach the man under the armour.`, skill: 'magic', diff: 0.16, dmg: [12, 18], stun: true, sfx: 'spell', s: `A bright bolt, and the black plate rings. For a moment something very old and tired looks out through Kor's eyes, and is grateful.`, p: `The bolt glances off his armour.`, f: `The plate drinks the spell.` },
          { when: 'class:rogue|class:ranger|class:bard', label: `Go for the chain-scars on his wrists, where the plate is thinnest.`, skill: 'trick', diff: 0.14, dmg: [10, 16], stun: true, sfx: 'whoosh', s: `A flick, a twist, and Kor's two-hander drops a handspan. 'Neat,' he grunts.`, p: `You find the gap, but he turns.`, f: `He reads it like a book.` },
          { when: 'class:fighter', label: `Meet him on the shield: the oldest answer to the oldest champion.`, skill: 'endure', diff: 0.14, dmg: [10, 15], stun: true, sfx: 'clash', s: `Iron on iron, and a long, grinding stand. When it ends, it is Kor who steps back.`, p: `You hold. Barely.`, f: `Kor's blow takes your shield, and half your arm.` },
        ],
        spare: { label: `Lay your blade across his and say: 'Enough. I will not take your life. I will take your oath.'`, sub: 'Show mercy: the fight ends here', text: `Kor stares at you, a long, long moment. Then, very slowly, he lowers the two-hander into the sand. 'Nobody has ever asked,' he says. 'In nine years.' The black plate, strangely, seems to loosen. 'Take me with you,' he says. 'Wherever it is. I will carry whatever you need.'`, fx: { ctr: { mercy: 2, renown: 3, allies: 2 }, flag: 'kor_joined' }, to: 'k4_keth' },
        win: 'k4_keth', lose: 'k4_lost', loseCond: 'bruised',
        winText: `Kor goes down on one knee in the red sand, his two-hander falling from his hand. For the first time in nine years, he looks like a man. 'Thank you,' he says. It is barely a whisper. 'Thank you.' The crowd, absolutely silent, watches the Undefeated lose, and understands, dimly, that they have seen something very rare.`,
        winFx: { ctr: { renown: 4, allies: 1 }, flag: 'beat_kor' },
        loseText: `Kor's blow comes down like a falling tree, and the sand goes dark. 'I am sorry,' you hear him say, very far away. 'I am so sorry.'`,
      },
    },

    {
      id: 'k4_keth', ch: 4, bg: 'castle', mus: 'combat', title: 'The Dominus\' Last Card', sfx: 'clash',
      text: `Dominus Keth stands in the champions' gate, alone but for two guards, with the jewelled whip in one hand and a dagger in the other, and the look of a man who has never in his life been without an audience, and has just discovered one. Behind him, the arena is a roaring mess. Before him, you. {partner.name}, beside you, sets down a fallen spear, and cracks {partner.their} knuckles.

'I built this,' he says, almost reasonably. 'Twenty years. Every bout, every seat, every roar.' His voice rises. 'Who do you think you are, to take it from me?'`,
      combat: {
        dmgMult: 0.8,
        enemies: [{ type: 'keth' }, { type: 'arena_guard' }, { type: 'arena_guard' }],
        tactic: [
          { when: 'class:mage|class:cleric|class:bard', label: `Turn the dome's light on Keth's silk: let the whole arena see the Dominus in his true colours.`, skill: 'magic', diff: 0.12, dmg: [9, 14], stun: true, sfx: 'spell', s: `A shaft of gold light, and the whole arena sees him: soft, frightened, clutching a whip. The crowd *laughs.* Keth, to his horror, flinches.`, p: `The light catches him. He squints.`, f: `The dome ignores you.` },
          { when: 'class:rogue|class:ranger|class:fighter', label: `Knock the whip from his hand: without it, he is only a man with a knife.`, skill: 'trick', diff: 0.12, dmg: [9, 14], stun: true, sfx: 'whoosh', s: `A flick, a clatter, and the jewelled whip skitters across the sand. Keth stares at his empty hand as if it had betrayed him.`, p: `The whip wavers in his grip.`, f: `He is quicker than he looks.` },
          { label: `{partner.name} walks up to Keth, takes the whip in one hand, and simply stops it.`, skill: 'intimidate', diff: 0.08, dmg: [10, 15], stun: true, sfx: 'crit', s: `The whip cracks, wraps once round a forearm like a tree-trunk, and stops. {partner.name} looks down at it, then at Keth. 'No,' {partner.they} say{partner.s}, gently.`, p: `{partner.name} catches the whip, and Keth, grey, lets go.`, f: `The whip cracks across {partner.their} cheek. {partner.name} does not even blink.` },
          { when: 'flag:keth_fears_archon|flag:keth_afraid_orsa|flag:keth_nervous', label: `Say the name he is afraid of, loudly enough for the whole arena to hear. *Vessarin.*`, skill: 'trick', diff: 0.14, dmg: [8, 12], stun: true, sfx: 'crowd', s: `The Dominus flinches as if struck. 'Do not,' he whispers. 'Do not say it here.' Every guard behind him, uneasy, glances at the dome.`, p: `He turns pale. His guards shift.`, f: `He laughs, and it is a terrible sound.` },
        ],
        spare: { label: `Knock the dagger away and say: 'Go. The Archon will take what is left of you soon enough.'`, sub: 'Show mercy: the fight ends here', text: `Keth sinks to his knees in the sand, whip and dagger lying forgotten. 'She will,' he says, hollowly. 'She will.' For the first time you see not a monster but a very frightened man in expensive clothes. The crowd boos him as he crawls to the gate.`, fx: { ctr: { mercy: 1, renown: 2 }, flag: 'spared_keth' }, to: 'k4_orsa' },
        win: 'k4_orsa', lose: 'k4_lost', loseCond: 'bruised',
        winText: `Dominus Keth goes down on his back in the red sand, and lies there, blinking at the dome. For a moment the arena is silent. Then, one by one, the Pits begin to laugh. It is the cruellest sound you have ever heard, and the most deserved. Keth does not rise.`,
        winFx: { ctr: { renown: 3 }, flag: 'beat_keth' },
        loseText: `A whip-crack, a flash of silver, and the sand comes up. Somewhere, the Dominus is laughing. Somewhere else, {partner.name} is bellowing.`,
      },
    },

    {
      id: 'k4_lost', ch: 4, bg: 'dungeon', mus: 'sad', title: 'Hands in the Dark', rest: true,
      text: `You wake in somebody's arms, with the smell of vinegar and boiled linen in your nose, and a voice in your ear that you know. 'Stay still,' says Mara. 'Stay *still,* you fool.' You are in a cart, in a dark side-passage, with the sound of the uprising muffled overhead. Tazim is driving. {partner.name} is walking behind, one hand on the tailboard, keeping watch over the dark.

'We pulled you out,' says Mara. 'The Pits are holding. For now.' She looks at your face. 'Whatever you were about to do, you may do it in an hour.'`,
      a: { label: `Rest. You have an hour, and Mara has the bandages.`, to: AFTER_LOSS, s: `Mara binds you, {partner.name} watches, and Tazim drives like a man who has never been so happy.`, fx: { hp: 6, bond: 1 } },
      b: { label: `Ask what is happening above. You want to know before you move.`, skill: 'persuade', diff: 0.1, to: AFTER_LOSS, s: `'The Pits hold the Sands,' says Tazim. 'The guard hold the box. Nobody holds the middle.' He grins. 'It is the finest riot I have ever seen.'`, p: `'A riot,' says Tazim.`, f: `'Chaos,' says Mara.`, fx_s: { ctr: { allies: 1 } } },
      c: { label: `Get up. Whatever the plan was, it is still the plan.`, to: AFTER_LOSS, s: `It takes both Mara and {partner.name}. But you stand, and the Pits, seeing it, cheer.`, fx: { ctr: { renown: 1 } } },
      d: { label: `Take {partner.name}'s hand, and say: thank you.`, to: AFTER_LOSS, s: `{partner.They} squeeze{partner.s} your hand, very gently, and say nothing. It does not need saying.`, fx: { bond: 3 } },
    },

    {
      id: 'k4_orsa', ch: 4, bg: 'manor', mus: 'tension', title: 'The Price of Lemons',
      text: `By dawn the riot is over, or has changed into something else. The Pits hold the Sands. The guard hold the palace. Between them is a long, nervous, silent no-man's-land, and the whole city, from the Salt Gate to the glass quarter, is waiting to see what happens next.

Lady Orsa receives you in the empty villa, under the lemon tree, pale and calm and not at all surprised. 'The Games are in three days,' she says. 'Every guard in the city will be on the sand. The heart will be as thinly held as it ever is.' She sets down her cup. 'It is time to decide what we are doing.'`,
      a: { label: `Break the dome. Cut the thread, free the Oaths, end the Boon. Whatever it costs.`, to: 'k5_eve', s: `'Then we are agreed,' says Lady Orsa, and for the first time since you met her, she smiles, a real one. 'It will not be easy. It was never going to be easy.'`, fx: { flag: 'plan_break', ctr: { allies: 1 } } },
      b: { label: `Gather everyone: every Ironblood, every Free Pit, every rebel. The more hands, the safer the heart.`, skill: 'persuade', diff: 0.14, to: 'k5_eve', s: `By nightfall the villa's courtyard is full: retired engineers, laundresses, a whole company of Ironbloods, even a few guards in plain clothes. 'That,' says Lady Orsa, softly, 'is more than I dared hope.'`, p: `A fair crowd gathers.`, f: `A few turn up, nervous.`, fx_s: { ctr: { allies: 2 } }, fx_p: { ctr: { allies: 1 } } },
      c: { label: `Hear her price. Nobody does this for free.`, skill: 'inspect', diff: 0.14, to: 'k5_eve', s: `She is quiet for a moment. 'The city,' she says. 'When the dome falls, I want it to be run by the people who live in it. Not by me. Not by you.' She smiles, tiredly. 'That is the whole price.'`, p: `'A fair city,' she says.`, f: `'We will speak of it after,' she says.`, fx_s: { flag: 'orsa_price_known' } },
      d: { label: `Take a night with {partner.name}. If this is the last quiet one, you want to spend it properly.`, to: 'k5_eve', s: `You sit on the villa roof, under a sky the dome has never quite covered, and talk about nothing. {if:rel:romantic}It is, you think, a very good night to have.{elif:rel:sibling}It is exactly what a sibling is for.{elif:rel:sworn}An oath is a heavy thing. It is lighter, shared.{else}It is a good friend you have, you think. The best.{/if}`, fx: { bond: 3, hp: 5, flag: 'last_quiet_night' } },
      e: { when: 'flag:kor_joined|flag:kor_ally|flag:tazim_friend|flag:forgave_traitor', label: `Bring your friends to the table: Kor, Tazim, Mara. This is not a plan for two.`, to: 'k5_eve', s: `They crowd into the courtyard, one by one, and the Lady, astonished, finds more chairs. 'I have been planning this for twenty years,' she says. 'I never expected a champion at my table.' Kor, gravely, inclines his head.`, fx: { ctr: { allies: 2 }, flag: 'friends_at_table', bond: 1 } },
      free: {
        persuade: { skill: 'persuade', diff: 0.14, to: 'k5_eve', s: `The Lady, to her surprise, is moved.`, p: `She nods, slowly.`, f: `She is tired.`, fx_s: { ctr: { allies: 1 } } },
        inspect: { skill: 'inspect', diff: 0.14, to: 'k5_eve', s: `Behind her calm, a twenty-year plan.`, p: `A glimpse of a plan.`, f: `She is a closed book.`, fx_s: { flag: 'orsa_price_known' } },
      },
    },
  ], 'sands');
})(typeof window !== 'undefined' ? window : globalThis);
