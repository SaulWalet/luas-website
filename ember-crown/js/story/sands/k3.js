/* The Crimson Sands, chapter 3: Blood and Favour.
   Fears, flaws, the shared memory and the partner's class now colour the story; the dome's secret comes out. */
(function (g) {
  'use strict';
  // a bout was lost: Mara patches you up and the story resumes from where you were
  const AFTER_LOSS = [['did:k3_minotaur', 'k3_cell2'], ['did:k3_priests', 'k3_secret'], ['did:k3_guard', 'k3_machine'], ['', 'k3_cellars']];

  g.RPG.addScenes([
    {
      id: 'k3_box', ch: 3, start: true, bg: 'manor', mus: 'tension', title: 'The Sun-Box',
      text: `The Archon's box hangs over the Crimson Sands like a lantern, a chamber of gold and glass cooled by hidden fans, with a window that looks down on the whole arena. Archon Vessarin receives you standing. She is tall and slender and ageless, with skin the colour of burnished copper and eyes the exact amber of the dome at sunset. She smiles, and the smile seems entirely real.

'The Wall,' she says, with delight. 'And the one who stays beside her. I have watched you from this window every week, and I have never been so fond of a pair of strangers.' She gestures at a table laid for three. {if:flag:orsa_advice}You remember the Lady's note: eat nothing you have not seen eaten by another.{else}The food looks very good.{/if}`,
      a: { label: `Eat what she eats, drink what she drinks. Watch her do it first.`, skill: 'inspect', diff: 0.12, to: 'k3_scorpion',
        s: `She eats like a woman who has never needed to. The wine, you notice, goes down her throat without a flicker. Her pulse, where her sleeve rides up, is not that of a human heart: slow, patient, vast.`, p: `She eats a little. You see no harm in the table.`, f: `The Archon eats with perfect, charming grace, and tells you nothing.`, fx_s: { flag: 'saw_archon_pulse' } },
      b: { label: `Be gracious, and let her talk. Powerful people love an audience.`, skill: 'persuade', diff: 0.14, to: 'k3_scorpion',
        s: `She talks, and talks, and by the end of the course has told you, quite lightly, that she has been Archon for three hundred years. 'The city is very good at forgetting,' she says. 'It is one of its charms.'`, p: `A pleasant supper, a few small confidences.`, f: `A pleasant supper, and not a single thing learned.`, fx_s: { flag: 'archon_old' }, fx_p: { ctr: { renown: 1 } } },
      c: { label: `Let {partner.name} take the seat opposite her, and say nothing. See how she looks at {partner.them}.`, skill: 'intimidate', diff: 0.18, to: 'k3_scorpion',
        s: `The Archon looks at {partner.name} for a long moment, and her smile does not change, but the light in the box dims, very slightly, as if something under the glass had leaned in to look. 'Remarkable,' she murmurs. 'You are quite unlike the others.'`, p: `The Archon regards {partner.name} with polite fascination.`, f: `The Archon, unmoved, asks if {partner.they} would like more bread.`, fx_s: { flag: 'archon_interested', bond: 1 } },
      d: { label: `Compliment the dome. Ask her how it was made.`, skill: 'persuade', diff: 0.16, to: 'k3_scorpion',
        s: `'Ah,' says the Archon, eyes lighting, 'my husband and I.' The light flickers. 'He never saw it finished.' She changes the subject, with the exquisite lightness of someone changing a bandage. 'More wine?'`, p: `'A very long story,' she says. 'Another time.'`, f: `'A great many people made it,' she says. 'Most of them are gone.'`, fx_s: { flag: 'dome_secret_hint' }, fx_p: { flag: 'dome_secret_hint' } },
      e: [
        { when: 'flag:kor_in_mind|flag:kor_warned', label: `Mention Kor. Casually. 'Is it true the champion has not lost in nine years?'`, skill: 'trick', diff: 0.16, to: 'k3_scorpion',
          s: `'Dear Kor,' says the Archon, and something moves very briefly behind her eyes. 'He is my best. My first. My favourite.' She sets down her cup. 'He wished, once, for peace. I gave it to him.' She smiles. It is not quite a smile.`, p: `'Kor is very loyal,' says the Archon.`, f: `'Kor,' says the Archon, 'does not discuss his work.'`, fx_s: { flag: 'archon_kor_hint' } },
        { when: 'class:mage|class:cleric', label: `Quietly feel the air around the table. Something in this room is very, very old.`, skill: 'magic', diff: 0.18, to: 'k3_scorpion',
          s: `The Archon is not a woman. She is a kind of lamp, a hollow made to hold a vast and burning thing, and the dome is the rest of her.`, p: `A wrongness in the room, vast, but hard to place.`, f: `You feel something look back. You stop.`, fx_s: { flag: 'felt_archon' }, fx_f: { cond: 'dazed' } },
      ],
      free: {
        persuade: { skill: 'persuade', diff: 0.16, to: 'k3_scorpion', s: `She is charmed, or pretends to be.`, p: `She is amused.`, f: `She is bored.`, fx_s: { flag: 'archon_old' } },
        inspect: { skill: 'inspect', diff: 0.14, to: 'k3_scorpion', s: `You notice more than she wants.`, p: `You notice a little.`, f: `She is a closed book.`, fx_s: { flag: 'saw_archon_pulse' } },
      },
    },

    {
      id: 'k3_scorpion', ch: 3, bg: 'arena', mus: 'combat', title: 'The Glass Scorpion', sfx: 'roar',
      text: `The fifth bout is billed as the *Scorpion of the Sun-Marsh*, and when the great gate opens, the crowd draws one collective breath. The thing that scuttles out is the size of a small cart, pale gold in the dome-light, with claws like shears and a tail curled high above its back. Its shell flashes in the sun. It is, you realise, very hard to look at.

{if:fear:alone}You are suddenly, intensely glad of {partner.name}'s presence at your shoulder.{elif:fear:darkness}The glare is the opposite of what you fear, and still, your skin crawls.{else}The crowd is howling its approval.{/if}`,
      combat: {
        dmgMult: 1.9,
        enemies: [{ type: 'scorpion', hp: 1.5 }],
        tactic: [
          { when: 'class:mage|class:cleric', label: `Bend the dome-light into the scorpion's eyes. Its own shell is a mirror.`, skill: 'magic', diff: 0.12, dmg: [10, 15], stun: true, sfx: 'spell', s: `A shaft of sun, thrown back from its own armour. The scorpion rears, blinded, and the crowd gasps.`, p: `The light finds one eye.`, f: `The shell scatters the light into nothing.` },
          { when: 'class:ranger|class:rogue', label: `Aim for the soft joint at the tail-root, where the shell is thinnest.`, skill: 'ranged', diff: 0.14, dmg: [11, 16], stun: true, sfx: 'arrow', s: `A perfect shot through the joint, and the tail drops, twitching.`, p: `You clip the joint. The tail jerks.`, f: `The scorpion shifts, and the shot rings off its shell.` },
          { label: `{partner.name} grips both claws and holds them wide, like a man holding open a gate.`, skill: 'force', diff: 0.1, dmg: [10, 15], stun: true, sfx: 'crit', s: `Claws locked wide, the scorpion struggles, scrabbling. 'Now,' says {partner.name}, through clenched teeth. 'Please.'`, p: `{partner.name} holds one claw, and the other nicks {partner.their} arm.`, f: `The claws slip, and {partner.name} says something unfit for a family arena.` },
          { when: 'class:fighter|class:bard', label: `Draw it onto the sun-glass rim, where the heat-pipe crosses the sand, and let it burn.`, skill: 'trick', diff: 0.14, dmg: [9, 14], stun: true, sfx: 'whoosh', s: `The scorpion scuttles across the pipe, and a hiss of steam sends it reeling.`, p: `The scorpion steps wide of the pipe.`, f: `The scorpion ignores the pipe, and you.` },
        ],
        spare: { label: `Raise a hand to the box. 'Enough. It's only a creature.'`, sub: 'Show mercy: the fight ends here', text: `The crowd hesitates. Then the Archon, from her glass box, lifts one finger, and the handlers come to lead the beast gently out. 'How kind,' says a voice, in your head, quite clearly. 'How *very* kind.'`, fx: { ctr: { mercy: 1, renown: 1 }, flag: 'spared_scorpion' }, to: 'k3_cellars' },
        win: 'k3_cellars', lose: 'k3_lost', loseCond: 'dazed',
        winText: `The scorpion folds, clicks once, and goes still. The crowd goes wild, and in the glass box, the Archon claps three times, slowly and with great enjoyment. 'Splendid,' you hear, from nowhere at all. 'Do it again.'`,
        winFx: { ctr: { renown: 2 }, flag: 'beat_scorpion' },
        loseText: `The stinger takes you in the shoulder, and the sun goes strange and green. {partner.name}'s hands, enormous, close round your shoulders.`,
      },
    },

    {
      id: 'k3_cellars', ch: 3, bg: 'dungeon', mus: 'tension', title: 'Under the Sand',
      text: `Beneath the Crimson Sands runs a second city: a labyrinth of cellars, cisterns and machine-rooms, lit by cold sun-lamps that never go out. The brass pipe you noticed in the lower stands runs through it, thick as a man's waist, and everywhere the pipes converge, they hum. At night, when the Pits are asleep, the tunnels belong to the guards, and a very few clerks, and whatever it is that the dome is for.

{partner.name} stoops beneath a lintel, and the whole low corridor seems to hold its breath.`,
      a: { label: `Follow the brass pipe. It has to lead somewhere.`, skill: 'sneak', diff: 0.18, mods: [['class:rogue', -0.08], ['class:ranger', -0.05], ['height:short', -0.04], ['build:slight', -0.04]], to_s: 'k3_machine', to_p: 'k3_guard', to_f: 'k3_guard',
        s: `Three corridors, a stair, a cistern full of humming water. You and {partner.name} slip past two guards and into a long, vaulted chamber at the pipe's end.`, p: `You follow it well, but not quietly. Boots are coming.`, f: `A guard turns a corner, and stops, and says, 'Oh.'`, fx_f: { hp: -2 } },
      b: { label: `Let {partner.name} lead. Nobody stops the Wall.`, skill: 'intimidate', diff: 0.14, to_s: 'k3_machine', to_p: 'k3_machine', to_f: 'k3_guard',
        s: `Two guards, one corridor. {partner.name} walks straight at them, and they step aside in a manner that suggests they have suddenly remembered something about their pensions.`, p: `A guard turns pale, and stands aside, while his partner goes for help.`, f: `The guards, to your dismay, have been promised a bonus.`, fx_s: { flag: 'bluffed_guards' } },
      c: { label: `Hide, and wait. Somebody always comes to the pipes at night, and they always know the way.`, skill: 'inspect', diff: 0.14, to_s: 'k3_machine', to_p: 'k3_machine', to_f: 'k3_guard',
        s: `At midnight a clerk comes, with a key, and a lamp, and unlocks a door behind a stack of crates. You follow, silent as a thought.`, p: `A clerk passes. You follow, a little late, and you slip in just before the door closes.`, f: `The clerk comes, sees your boot under the crate, and calls for help.`, fx_s: { flag: 'tailed_clerk' } },
      d: { label: `Find another way: a drain, a cistern, a gap in the wall.`, skill: 'flee', diff: 0.16, to_s: 'k3_machine', to_p: 'k3_machine', to_f: 'k3_guard',
        s: `A low culvert, a long crawl, a grate that gives under {partner.name}'s hands with a shriek you are very glad nobody heard. You emerge, filthy, in the chamber at the pipe's end.`, p: `A long, wet crawl. You emerge bruised and filthy.`, f: `The culvert is a dead end, and the guards, drawn by the noise, are now on the other side of it.`, fx_p: { hp: -2 }, fx_f: { hp: -3 } },
      e: [
        { when: 'class:mage|class:cleric|class:bard', label: `Trace the hum with your senses. The pipes can't hide what is flowing through them.`, skill: 'magic', diff: 0.16, to_s: 'k3_machine', to_p: 'k3_machine', to_f: 'k3_guard',
          s: `It is not light that flows through the pipes. It is *life*: warm, bright, and taken. You follow it, like a river, through three turnings, to its source.`, p: `A faint warmth in the brass. You follow it, hesitantly.`, f: `The pipes whisper something in your head. You flinch, and a guard hears.`, fx_s: { flag: 'felt_dome_life' }, fx_p: { flag: 'felt_dome_life' } },
        { when: 'flag:scouted_arena|flag:found_pipe|flag:orsa_ally', label: `Use what you already know: the stair behind the Archon's box, the hatch under the third tier.`, to: 'k3_machine', s: `You have done your homework. A short, quiet climb, a hatch, a corridor, and you are in the machine-hall before the guards have finished their cards.`, fx: { flag: 'used_knowledge' } },
      ],
    },

    {
      id: 'k3_guard', ch: 3, bg: 'dungeon', mus: 'combat', title: 'The Night Watch', sfx: 'clash',
      text: `They come from two sides, in good order, with gilded spears and shields: the Archon's own guard, not Keth's. They have been told to keep the cellars empty of anyone who does not belong, and they do not intend to ask twice. A sergeant takes a step forward. 'Gladiators,' he says, almost sadly. 'You are not permitted below the sand.'

{partner.name} sets {partner.their} shoulders against the wall of the tunnel. 'We will be quick,' {partner.they} say{partner.s}, 'if they are.'`,
      combat: {
        enemies: [{ type: 'arena_guard' }, { type: 'arena_guard' }, { type: 'arena_guard', when: '!flag:bluffed_guards' }],
        tactic: [
          { when: 'class:mage|class:cleric|class:bard', label: `Burst a sun-lamp overhead. In a narrow tunnel, light is a weapon.`, skill: 'magic', diff: 0.12, dmg: [8, 12], stun: true, sfx: 'spell', s: `A sun-lamp bursts like a thrown star, and the spearmen stagger, blinded.`, p: `A lamp flares. Two of them blink.`, f: `The lamp does not obey.` },
          { when: 'class:rogue|class:ranger', label: `Cut the lamp-chain over their heads: the whole row of them is in the dark.`, skill: 'trick', diff: 0.12, dmg: [8, 12], stun: true, sfx: 'whoosh', s: `Chain, crash, darkness. The guards fumble, and you are very much not.`, p: `The lamp falls. It clips one.`, f: `The chain holds. You have wasted a knife.` },
          { label: `{partner.name} braces against the tunnel walls and drives the whole line backwards, like a plough.`, skill: 'force', diff: 0.08, dmg: [10, 15], stun: true, sfx: 'crit', s: `A wall of gilded spears hits a wall of shoulder. The wall of shoulder wins.`, p: `The line buckles. It does not break.`, f: `A spear glances off {partner.name}'s ribs.` },
          { when: 'class:fighter', label: `Take the tunnel mouth. They can only come at you two at a time.`, skill: 'endure', diff: 0.1, dmg: [7, 11], sfx: 'clash', s: `Two at a time is a fight you can win all night.`, p: `You hold, though it costs you.`, f: `They break your line, narrowly.` },
        ],
        spare: { label: `Lower your weapon. 'We were never here. Neither were you.'`, sub: 'Show mercy: the fight ends here', text: `The sergeant, shaking, looks at his three fallen men, then at {partner.name}. 'I have not seen you,' he says, very carefully. 'I will say so, if I am asked.' It is, you suspect, the nearest thing to courage the tunnel has ever offered.`, fx: { ctr: { mercy: 1 }, flag: 'spared_guards' }, to: 'k3_machine' },
        win: 'k3_machine', lose: 'k3_lost', loseCond: 'bruised',
        winText: `The last guard goes down in a clatter of gilded armour. In the silence, the pipes go on humming. You and {partner.name} look at each other, then at the corridor ahead, and do not speak of what you both feel: that the hum has noticed.`,
        winFx: { flag: 'fought_guards' },
        loseText: `A spear-butt takes you behind the ear. The last thing you hear is a very large person, very quietly, giving the guards a final warning.`,
      },
    },

    {
      id: 'k3_machine', ch: 3, bg: 'castle', mus: 'tension', title: 'The Heart of the Dome',
      text: `The chamber at the end of the pipes is the largest room you have ever seen under the ground: a vault the size of a cathedral, its roof lost in a haze of white light. In the centre of the floor stands a colossal machine of brass and crystal, a thing like a clock the size of a house, turning very slowly, humming. Pipes run into it from every side. And from the crystal at its heart, a thin, constant thread of gold rises up, through a hole in the vault, into the dome.

Two priests in saffron stand before it with their backs to you, reading from a scroll in a language you almost recognise.`,
      a: { label: `Read the engraved plates on the machine. Every clockwork has a manual.`, skill: 'inspect', diff: 0.18, mods: [['bg:scholar', -0.08], ['trait:curious', -0.06], ['class:mage', -0.05]], to_s: 'k3_secret', to_p: 'k3_secret', to_f: 'k3_priests',
        s: `The brass plates are engraved in a script you almost know, and the meaning arrives in your mind like a wave. *Bloodlust, hope and terror, gathered. The fed lives, drawn. The Oath, the thread.* Then, at the bottom: *The Boon: one champion consumed per century, to renew the Archon.*`, p: `You read half the plates before one of the priests turns round. The meaning is still plain enough.`, f: `The script resists you. A priest hears the scrape of your boot.`, fx_s: { flag: 'knows_truth' }, fx_p: { flag: 'knows_truth' } },
      b: { label: `Step out and confront them. They are only two, and unarmed.`, skill: 'intimidate', diff: 0.16, to_s: 'k3_secret', to_p: 'k3_priests', to_f: 'k3_priests',
        s: `The priests drop the scroll, white-faced. 'Please,' says the elder. 'You do not understand.' 'No,' you say. 'Explain.' And, shakily, he does.`, p: `The priests stare at you. The younger one reaches for his sun-disc.`, f: `'Intruders,' the elder says, quite calmly, 'in the heart.' Light gathers.`, fx_s: { flag: 'priests_talk' } },
      c: { label: `Strike first. If the machine is the problem, the machine's keepers are the first step.`, to: 'k3_priests', s: `You draw, and the priests turn, and the light in the room goes from gold to white.`, fx: { flag: 'attacked_priests' } },
      d: { label: `Let {partner.name} step into the light. See what the machine makes of a very large person.`, skill: 'protect', diff: 0.14, to_s: 'k3_secret', to_p: 'k3_secret', to_f: 'k3_priests',
        s: `{partner.name} walks into the light, and the thread of gold bends, very slightly, toward {partner.them}. The younger priest, awed, drops his scroll. 'It *knows* you,' he whispers. 'It has never done that.'`, p: `The thread flickers, and the priests murmur.`, f: `The light bites {partner.name}'s hand. Both priests cry out.`, fx_s: { flag: 'machine_knows_partner', bond: 1 }, fx_f: { php: -4 } },
      e: [
        { when: 'flag:felt_dome_life|flag:felt_archon|flag:oath_loophole', label: `Hold a hand to the crystal, and feel the thread. Find where the Oath is knotted into it.`, skill: 'magic', diff: 0.18, to_s: 'k3_secret', to_p: 'k3_secret', to_f: 'k3_priests',
          s: `Under your fingers, the thread is a rope of a thousand lives, and tied into it, like a knot into a skein, a thousand small bright Oaths, yours and {partner.name}'s among them. One pull, you think. One cut.`, p: `The thread hums under your fingers, enormous and patient.`, f: `The thread burns. You jerk back, and the priests turn.`, fx_s: { flag: 'knows_truth', ctr: { renown: 1 } }, fx_p: { flag: 'knows_truth' }, fx_f: { cond: 'dazed' } },
        { label: `Slip behind the machine and watch what the priests do. Learn first, strike later.`, skill: 'sneak', diff: 0.16, to_s: 'k3_secret', to_p: 'k3_secret', to_f: 'k3_priests',
          s: `Behind the brass, you hear the whole liturgy. *Take the lives. Keep the Archon.* It is a prayer you will not forget.`, p: `You hear half the liturgy, and enough of the rest.`, f: `A priest finds you, mid-word.`, fx_s: { flag: 'knows_truth' }, fx_p: { flag: 'knows_truth' } },
      ],
      free: {
        inspect: { skill: 'inspect', diff: 0.2, to_s: 'k3_secret', to_p: 'k3_secret', to_f: 'k3_priests', s: `You read the plates, and the whole terrible meaning arrives at once.`, p: `You read half, and guess the rest.`, f: `A priest hears you.`, fx_s: { flag: 'knows_truth' }, fx_p: { flag: 'knows_truth' } },
        intimidate: { skill: 'intimidate', diff: 0.18, to_s: 'k3_secret', to_p: 'k3_priests', to_f: 'k3_priests', s: `The priests drop the scroll, and talk.`, p: `The younger priest reaches for his sun-disc.`, f: `Light gathers.`, fx_s: { flag: 'priests_talk' } },
        attack: { skill: 'force', diff: 0.14, to: 'k3_priests', s: `You draw, and the light goes white.`, p: `You draw, and the light goes white.`, f: `You draw, and the light goes white.`, fx_s: { flag: 'attacked_priests' } },
      },
    },

    {
      id: 'k3_priests', ch: 3, bg: 'castle', mus: 'combat', title: 'The Sun-Priests', sfx: 'spell',
      text: `The priests are not fighters, and that makes them more dangerous, not less: they have the machine behind them, and the machine answers when they call. Sun-discs flare in their hands, and the white light in the chamber thickens like cream. 'Sacrilege,' says the elder, very quietly. 'Three hundred years, and nobody has ever once reached the heart.'

Somewhere above, very faintly, the roar of the crowd goes on and on, and the thread of gold in the machine pulses with every beat of it.`,
      combat: {
        enemies: [{ type: 'sunpriest' }, { type: 'sunpriest' }],
        tactic: [
          { when: 'class:mage|class:cleric', label: `Turn the machine's thread against them: knot it, and let the light do the work.`, skill: 'magic', diff: 0.14, dmg: [10, 15], stun: true, sfx: 'spell', s: `The thread snaps like a whip, and both priests are flung across the floor.`, p: `The thread twitches, and clips one of them.`, f: `The thread refuses you. The priests chant, grimly.` },
          { when: 'class:rogue|class:ranger|class:bard', label: `Knock the sun-disc from the elder's hand: it focuses his light.`, skill: 'trick', diff: 0.12, dmg: [8, 12], stun: true, sfx: 'whoosh', s: `The disc rolls, ringing, across the stone. The elder's light gutters out.`, p: `The disc wobbles in his grip.`, f: `He holds the disc in both hands, white-faced.` },
          { label: `{partner.name} hurls a loose brass plate across the chamber: it clangs off both priests at once.`, skill: 'force', diff: 0.08, dmg: [10, 15], stun: true, sfx: 'crit', s: `The plate takes them both off their feet, and the machine rings like a bell.`, p: `The plate clips the elder.`, f: `The plate misses. The machine hums angrily.` },
          { when: 'class:fighter|class:rogue', label: `Charge through the glare, shield up, before they finish the chant.`, skill: 'endure', diff: 0.12, dmg: [8, 12], stun: true, sfx: 'clash', s: `Light breaks over your shield like surf. You hit the priests like a wall.`, p: `The glare burns you, but you reach them.`, f: `The glare drives you back.` },
        ],
        spare: { label: `Lower your blade. 'You were told the Boon was a gift. You were lied to as well.'`, sub: 'Show mercy: the fight ends here', text: `The elder priest sinks to his knees, staring at you. 'We were told,' he says. 'We were told that it saved the city.' His voice breaks. 'Tell me it does not.' You tell him. He weeps.`, fx: { ctr: { mercy: 1, allies: 1 }, flag: 'priest_turned' }, to: 'k3_secret' },
        win: 'k3_secret', lose: 'k3_lost', loseCond: 'burned',
        winText: `The younger priest falls, and the elder, burned and shaking, slumps against the machine. In the sudden quiet, the pulse of the thread slows, very slightly, like a heartbeat at a stranger's touch.`,
        winFx: { flag: 'beat_priests' },
        loseText: `The light closes over you like a hand. The last thing you hear is the elder priest murmuring a prayer for your soul, with what sounds like real regret.`,
      },
    },

    {
      id: 'k3_secret', ch: 3, bg: 'castle', mus: 'sad', title: 'What the Dome Is For',
      text: `You learn it all, one way or another, in that vast humming chamber. The dome is not a roof. It is a heart. Every bout in the Crimson Sands feeds it: the fear, the hope, the roar, the blood. And the Oath of Sand is a thread, running from every gladiator in the Pits to the crystal, drawing a little of their life with every fight. The Archon is not a woman who rules a city. She is a hunger that rules it, and the Boon, the great prize, is what she gives to the strongest: *a place in the machine.* Kor wished for peace. He has been given it, very thoroughly.

{if:flag:machine_knows_partner}The thread of gold still leans, faintly, toward {partner.name}.{else}Somewhere far above, the crowd roars, and the thread brightens.{/if}`,
      a: { label: `Swear you will break the dome. No champion should ever be fed to that thing again.`, to: 'k3_rebels', s: `You say it aloud, in the humming dark, and the thread pulses once, as if it had heard. {partner.name}'s hand closes on your shoulder. 'Together,' {partner.they} say{partner.s}. 'All the way.'`, fx: { flag: 'swore_break_dome', bond: 2, ctr: { renown: 1 } } },
      b: { label: `Ask the machine's keepers, or its stones, what would happen if the thread were cut.`, skill: 'inspect', diff: 0.16, to: 'k3_rebels',
        s: `'The Oath ends,' whispers the elder priest. 'Every one. And the dome...' He swallows. 'The dome would break. The Archon with it, I think, or what holds her.' He looks up. 'It would be a very great deal of glass.'`, p: `'It would end,' says the priest. 'All of it.'`, f: `The priest is too frightened to say.`, fx_s: { flag: 'knows_oath_cut', ctr: { allies: 1 } }, fx_p: { flag: 'knows_oath_cut' } },
      c: { label: `Take a moment. Walk away from the machine and sit down, with {partner.name}, and breathe.`, to: 'k3_rebels', s: `You sit on the cold flagstones, in the light of the machine, and {partner.name} sits beside you. 'We cannot walk away from this,' {partner.they} say{partner.s}, after a long time. 'Can we?' 'No,' you say. It is, oddly, a comfort.`, fx: { hp: 3, bond: 2 } },
      d: { label: `Think about the Boon, and what you might wish for, if you won. Be honest.`, skill: 'persuade', diff: 0.14, to: 'k3_rebels',
        s: `A very long moment passes. 'I would wish,' you say at last, 'for the thing I have always wished for.' You tell {partner.name}. {partner.They} {partner.is} quiet. Then {partner.they} say{partner.s}: 'That is not a wish the Archon can grant.'`, p: `You think about it for a long time. You tell no one.`, f: `You do not know, and that is worse.`, fx_s: { flag: 'honest_wish', bond: 1 } },
      e: [
        { when: 'mot:revenge|mot:justice|mot:protect|mot:freedom', label: `Let the old anger rise. This is exactly what you have always been looking for.`, to: 'k3_rebels', s: `It is a strange, bright feeling, like finding the door you have always been looking for, and finding it open. 'I know what I am for,' you say to the empty vault. 'Now.'`, fx: { flag: 'found_purpose', ctr: { renown: 1 } } },
        { label: `Look at the crystal. Think about what could be done to it, and by whom.`, skill: 'inspect', diff: 0.14, to: 'k3_rebels', s: `The crystal is flawless, save for one small crack, low on the east face. A single strong blow in the right place might do it. Might.`, p: `A seam, a flaw, perhaps.`, f: `It looks very solid.`, fx_s: { flag: 'found_crack' }, fx_p: { flag: 'found_crack' } },
      ],
    },

    {
      id: 'k3_rebels', ch: 3, bg: 'manor', mus: 'tension', title: 'The Lemon Tree',
      text: `The villa of Lady Orsa Veyne, at midnight, is a very different place. The silent servants are gone. In their place, in the shaded courtyard under the lemon tree, sit a dozen figures in plain grey: a retired engineer, a laundress, a pair of ex-guards, two priests who left the order, an Ironblood whose scar you recognise from the Pits. The Lady stands at the head, a candle on the table before her.

'You have been to the heart,' she says. {if:flag:knows_truth}'And you know.'{else}'And you have seen it.'{/if} 'Good. Then we need not pretend. We have been waiting a long time for someone who could reach it.'`,
      a: { label: `Tell them everything you saw. A rebellion should know the truth of the thing it means to break.`, skill: 'persuade', diff: 0.12, to: 'k3_minotaur',
        s: `You speak for half an hour, and nobody interrupts. When you finish, the laundress is crying, and the engineer has put down his pen. 'Then it is true,' says the Lady. 'My husband was right.' She looks round the table. 'Who is with them?'`, p: `They listen, and most of them agree.`, f: `They listen. It is not enough, for some.`, fx_s: { flag: 'rebels_trust', ctr: { allies: 2, renown: 1 } }, fx_p: { ctr: { allies: 1 } } },
      b: { label: `Offer {partner.name} as the rebellion's champion. The crowd already follows the Wall.`, skill: 'persuade', diff: 0.14, to: 'k3_minotaur',
        s: `A long silence, and then the Ironblood says, quietly, 'She is the only one I'd follow into that dome.' Heads nod. {partner.name}, to your surprise, does not argue. 'If they will have me,' {partner.they} say{partner.s}.`, p: `The rebels consider it, uneasily.`, f: `'A symbol,' says the engineer. 'Not a general.'`, fx_s: { flag: 'partner_champion', ctr: { allies: 2 }, bond: 1 }, fx_p: { ctr: { allies: 1 } } },
      c: { label: `Ask for a plan. Rebellions without plans are only riots.`, skill: 'inspect', diff: 0.14, to: 'k3_minotaur',
        s: `The engineer unrolls a plan on the table: the dome, the heart, the stairs. 'On the night of the Archon's Games,' he says, 'every guard in the city will be in the stands. The heart will be thinly held. If somebody could reach it, and cut the thread...' He looks at you.`, p: `The engineer sketches a plan in broad strokes.`, f: `'Soon,' says the engineer. 'Soon.'`, fx_s: { flag: 'has_plan', ctr: { allies: 1 } }, fx_p: { flag: 'has_plan' } },
      d: { label: `Say you will think about it. You came for information, not commitment.`, to: 'k3_minotaur', s: `'Naturally,' says Lady Orsa, without reproach. 'Think. But think fast.'`, fx: { flag: 'rebels_undecided' } },
      e: { when: 'flag:tazim_friend|flag:iron_friend|flag:free_friend|flag:pit_united', label: `Say that the Pits would follow, if asked. Tazim, the Ironbloods, the Free Pit: all of them.`, skill: 'persuade', diff: 0.12, to: 'k3_minotaur',
        s: `'The Pits,' says the Ironblood, slowly, and then, with a rare smile: 'Yes. They would.' Around the table, a murmur: *Oh, they would. They would.*`, p: `The rebels like the thought, but they have doubts.`, f: `'The Pits are the Dominus's,' says someone. 'We cannot count on them.'`, fx_s: { flag: 'pits_will_follow', ctr: { allies: 2 } }, fx_p: { ctr: { allies: 1 } } },
      free: {
        persuade: { skill: 'persuade', diff: 0.12, to: 'k3_minotaur', s: `They listen, and nod, and some of them lean in.`, p: `Most of them listen.`, f: `They are tired of promises.`, fx_s: { ctr: { allies: 1 } } },
        inspect: { skill: 'inspect', diff: 0.14, to: 'k3_minotaur', s: `You study the faces, and the plan, and the gaps.`, p: `A few gaps.`, f: `Too many people.`, fx_s: { flag: 'has_plan' } },
      },
    },

    {
      id: 'k3_minotaur', ch: 3, bg: 'arena', mus: 'boss', title: 'The Minotaur', sfx: 'roar',
      text: `The card says *a special bout*, and the herald's voice is hushed in a way you have not heard before. The great gate in the far wall, the one that has never opened since you arrived, grinds upward. The crowd, forty thousand strong, goes entirely silent.

The thing that comes out of the dark is nine feet tall. It is a man's body and a bull's head, black with old scars, dragging a chain in one fist and a broken stake in the other. It does not look at the crowd. It looks at {partner.name}. Somebody in the Dominus's box laughs, a tiny, clear, delighted laugh. {if:flag:keth_afraid_orsa}Keth, you realise, has been waiting for this a long time.{else}Keth, you realise, has chosen this one himself.{/if}`,
      combat: {
        dmgMult: 0.85,
        enemies: [{ type: 'minotaur' }],
        tactic: [
          { when: 'class:mage|class:cleric|class:bard', label: `Pour sun-light into its eyes. A beast kept in darkness for years will not stand the glare.`, skill: 'magic', diff: 0.14, dmg: [12, 18], stun: true, sfx: 'spell', s: `The Minotaur bellows, hands over its eyes, staggering. The crowd, finding its voice, roars.`, p: `The light stings it. It shakes its head.`, f: `The Minotaur, half blind already, does not care.` },
          { when: 'class:rogue|class:ranger', label: `Cut the old chain-link where it bites into its wrist. The chain is half its weight.`, skill: 'trick', diff: 0.14, dmg: [10, 16], stun: true, sfx: 'whoosh', s: `The chain parts, the weight drops, and the Minotaur, with a rumbling sigh, is suddenly very much quicker.`, p: `A link snaps. The Minotaur stumbles.`, f: `The Minotaur swings the chain, and you leap, sprawling.` },
          { label: `{partner.name} meets the charge head-on, catches both horns, and holds.`, skill: 'protect', diff: 0.12, dmg: [14, 20], stun: true, sfx: 'crit', s: `Horns, hands, and the long scream of boots on sand. {partner.name} does not give an inch. The Minotaur, astonished, looks down. For the first time in years, something has *stopped* it.`, p: `{partner.name} slows the charge, though not without a bruise.`, f: `The horns glance off {partner.their} ribs, and {partner.name} goes down, roaring.` },
          { when: 'class:fighter|class:rogue|class:ranger', label: `Draw it onto the cracked stake-post and let it impale its own horn.`, skill: 'trick', diff: 0.16, dmg: [12, 18], stun: true, sfx: 'clash', s: `A horn drives into the rotten post and sticks. The Minotaur howls.`, p: `The horn glances, and cracks.`, f: `The Minotaur sees the post, and turns aside.` },
        ],
        spare: { label: `Put down your weapon. 'It's a prisoner, like us. I won't be the one.'`, sub: 'Show mercy: the fight ends here', text: `The Minotaur sways, one horn cracked, and looks at you with a pair of strangely human eyes. It does not charge. It slowly, carefully, kneels, as if it had not done so for a very long time. The crowd, in dead silence, watches the monster yield to the mercy of strangers. Then, from the stands, a single voice begins to chant your name.`, fx: { ctr: { mercy: 2, renown: 3, allies: 1 }, flag: 'spared_minotaur' }, to: 'k3_cell2' },
        win: 'k3_cell2', lose: 'k3_lost', loseCond: 'bruised',
        winText: `The Minotaur goes down on one knee, and then the other, and then, with a long, shuddering sigh, onto its side, in the red sand. The crowd, silent, then unsure, then roaring, rises to its feet as one. In the Dominus's box, a man in crimson stares, white-faced, at what you have done.`,
        winFx: { ctr: { renown: 3 }, flag: 'beat_minotaur' },
        loseText: `The horn takes you under the ribs, and the world goes up like a thrown coin. The last thing you hear is {partner.name}'s voice, very close, saying a word you have never heard {partner.them} use.`,
      },
    },

    {
      id: 'k3_lost', ch: 3, bg: 'dungeon', mus: 'sad', title: 'Under Mara\'s Lamp', rest: true,
      text: `Mara's lamp swims into focus, and Mara behind it, grim as a grave-digger. 'Alive,' she says. 'Barely. You are going to have a lot of bruises, and one very large friend who will not stop apologising.' {partner.name} is, indeed, sitting by the cot, looking hollowed out. 'I should have been quicker,' {partner.they} say{partner.s}. 'No,' you say. 'You were exactly as quick as you needed to be.'

The Pits, you gather, are talking. Whatever they are saying, they are saying it very quietly, which is new.`,
      a: { label: `Rest. Let Mara and {partner.name} fuss. You've earned it.`, to: AFTER_LOSS, s: `You sleep, and nobody wakes you until it is time.`, fx: { hp: 5, bond: 1 } },
      b: { label: `Ask Mara what the Pits are saying.`, skill: 'persuade', diff: 0.12, to: AFTER_LOSS, s: `'That you are the first in a generation to ask the right questions,' says Mara, drily. 'And the first to get dragged back to my table for it.' She almost smiles.`, p: `'Rumours,' says Mara.`, f: `'Rest,' says Mara.`, fx_s: { ctr: { allies: 1 } } },
      c: { label: `Get up. There is still a thing to be done.`, to: AFTER_LOSS, s: `It is not graceful. But you do it.`, fx: { ctr: { renown: 1 } } },
      d: { label: `Tell {partner.name} it was not their fault. Say it until they believe it.`, to: AFTER_LOSS, s: `It takes a long time. But by the time Mara has changed your dressings, {partner.name} has stopped apologising, and started, very softly, to laugh.`, fx: { bond: 2 } },
    },

    {
      id: 'k3_cell2', ch: 3, bg: 'dungeon', mus: 'tension', title: 'The Long Night',
      text: `Midnight in the Pits. A single lamp burns at the end of the barracks, and in its light, a group of figures sits round a wooden table: Mara, Tazim, Hesk the trainer, the one-eyed Ironblood, and, a little apart, a very large man in black plate, whom you did not expect to see.

'He came an hour ago,' says Mara, quietly. 'He would not say why.' Kor does not look up. His hands, folded on the table, are scarred in a pattern, as if from chains. 'I have fought for the Dominus for nine years,' he says. 'I came to say that I am tired.'`,
      a: { label: `Tell them all of it: the dome, the thread, the Boon. They have the right to know.`, skill: 'persuade', diff: 0.12, to: 'k3_betray',
        s: `Nobody speaks until you finish. Then Kor, with his eyes closed, says: 'I knew. I think I always knew.' It is the first thing like warmth you have ever heard in his voice. Tazim has gone very pale, for once in his life without a joke.`, p: `They listen. Not all of them believe it.`, f: `They stare at you in silence, and some of them, quietly, edge away.`, fx_s: { flag: 'pits_told', ctr: { allies: 2 } }, fx_p: { ctr: { allies: 1 } } },
      b: { label: `Tell only the ones you trust. Some of the table you do not trust at all.`, skill: 'inspect', diff: 0.14, to: 'k3_betray',
        s: `You watch each face as you speak. Kor, Mara, Tazim: honest. The one-eyed Ironblood: a muscle in his jaw jumps, when you mention Lady Orsa. You file it away, uneasily.`, p: `You choose your words carefully. It is not clear how much anyone believes.`, f: `You choose, and are not sure you chose well.`, fx_s: { flag: 'suspects_traitor' } },
      c: { label: `Ask Kor, directly, what he wants.`, skill: 'persuade', diff: 0.16, to: 'k3_betray',
        s: `'To stop,' says Kor, simply. 'To be allowed to put down the sword. To walk outside the walls of this city and lie in the grass, and not be hungry for anything, ever again.' He opens his eyes. They are wet. 'I would like it very much, if you could arrange that.'`, p: `'To rest,' says Kor.`, f: `'I do not know,' says Kor. 'I have not wanted anything in nine years.'`, fx_s: { flag: 'kor_ally', ctr: { allies: 2 } }, fx_p: { ctr: { allies: 1 } } },
      d: { label: `Sit with {partner.name} apart from the table, and say nothing for a while.`, to: 'k3_betray', s: `The table's murmur fades to a hum. {partner.name} leans against your shoulder, a huge, warm, careful weight. 'Whatever it is,' {partner.they} whisper{partner.s}, 'I would rather do it with you.'`, fx: { bond: 3, hp: 4 } },
      e: { when: 'class:bard|class:rogue|trait:charming|trait:cheerful', label: `Lighten the room, a little. People who are afraid need laughter more than speeches.`, skill: 'persuade', diff: 0.12, to: 'k3_betray',
        s: `A joke, a story, a silly song, and by the third verse, even Kor's mouth has twitched. 'That,' says Tazim, wiping his eyes, 'is the best medicine I have had in a month.'`, p: `A little laughter, quickly gone.`, f: `The room, not in the mood, is polite.`, fx_s: { flag: 'pits_warmed', bond: 1, ctr: { allies: 1 } } },
    },

    {
      id: 'k3_betray', ch: 3, bg: 'dungeon', mus: 'tension', title: 'The Knock at Dawn',
      text: `They come at dawn, the way they always do, with boots and torches and a crashing of the barracks door. It takes only a moment for you to understand what is happening: a dozen of the Archon's own guard, gilded and silent, fill the aisles, and at their head, with a ledger and a very small smile, stands Dominus Keth.

'I have had a most interesting night,' he says. 'A most *informative* night. It seems a certain lemon-scented lady has been hosting gatherings.' His eyes find {partner.name}. 'And a certain Wall has been invited.' He lifts one finger, and the guards fan out. 'Somebody in this room, my friends, is very fond of money.'`,
      a: { label: `Stand beside {partner.name} and face the guards. If they want you, they will have to take you.`, to: 'k4_chains', s: `Every Ironblood in the aisle rises, slowly, to stand with you. Kor, last, a wall of black plate. The guards hesitate. Then Keth snaps his fingers, and they do not.`, fx: { flag: 'stood_together', bond: 2, ctr: { renown: 1 } } },
      b: { label: `Look for the traitor. Somebody sold you, and their face will tell you who.`, skill: 'inspect', diff: 0.14, to: 'k4_chains',
        s: `Not one face, but a single, slight shift in a single stance: the one-eyed Ironblood, who has not looked at Keth, or at you, or at anyone, since the doors opened. You say nothing. You will not forget.`, p: `You catch a flicker in the crowd, but cannot say whose.`, f: `The faces blur. Everyone looks guilty.`, fx_s: { flag: 'knows_traitor' }, fx_p: { flag: 'suspects_traitor' } },
      c: { label: `Run. Whatever Keth knows, he does not know where you will go.`, skill: 'flee', diff: 0.28, to: 'k4_chains',
        s: `You make it as far as the second corridor. Then a dozen hands close round you, and the guards, to their credit, are gentler than you expected.`, p: `You make it three steps.`, f: `You make it one.`, fx_f: { hp: -3 } },
      d: { label: `Say nothing. Meet Keth's eyes. Let the Pits see you do it.`, skill: 'intimidate', diff: 0.18, to: 'k4_chains',
        s: `For a long moment nobody breathes. Keth's smile slips by a quarter-inch. 'Remarkable,' he says. 'But no.' The guards close round, and you let them, with your head up, and the Pits, watching, see that you are not afraid.`, p: `Keth holds your gaze. The smile, for once, does not reach his eyes.`, f: `'How tiresome,' says Keth.`, fx_s: { ctr: { renown: 1, allies: 1 } } },
      e: { when: 'flag:pits_will_follow|flag:pit_united|flag:kor_ally', label: `Call to the Pits. Remind them what they have done, together, when it mattered.`, skill: 'persuade', diff: 0.18, to: 'k4_chains',
        s: `A single voice, then ten, then the whole barracks: *the Wall! the Wall!* Not for you, not quite. For something else. Keth, to his astonishment, finds the guards uneasy, and his smile, for the first time, a little thin.`, p: `A few voices answer. It is not enough to stop the guards, but it is something.`, f: `Nobody answers. Perhaps they are afraid.`, fx_s: { ctr: { allies: 1, renown: 2 }, flag: 'pit_rallied' }, fx_p: { ctr: { allies: 1 } } },
    },
  ], 'sands');
})(typeof window !== 'undefined' ? window : globalThis);
