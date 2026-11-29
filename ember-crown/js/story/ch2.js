/* Chapter 2 — The Warden's Errand. Hub + rival. Adds traits, background and relationship to the mix. */
(function (g) {
  'use strict';
  g.RPG.addScenes([
    {
      id: 'c2_warden', ch: 2, start: true, bg: 'castle', mus: 'explore', title: `The Warden's Hall`,
      text: `The Warden's hall is a long, cold room hung with the banners of an order that has not flown them in a century. Tamsin Ketterick stands at the far end with her back to the fire: iron-haired, straight as a spear, with the careful stillness of someone who has not slept properly in years. She takes the shard from your hand, looks at it for a long moment, and closes her eyes.

'Edric Vance,' she says. 'My courier. My friend.' {if:flag:last_rite}You tell her of the last rite you spoke. Her jaw works once; she says nothing, but her hand rests a moment on your shoulder.{elif:flag:courier_heard}You tell her what he said before he died. She nods slowly.{/if}

She unrolls a map across the table. 'Beneath Cinderspire sleeps Auroth, the Cinder-Mother. For six hundred years the Undying Lamp has kept her sleeping. Now it gutters. Three sunstone shards can relight it. You carry one. The second lies in the Underhalls beneath the Abbey of Saint Orrel. The third is held by the Ashen Hand and by their master, Seneschal Ildreth Voss.' {if:class:fighter}Her eyes sweep over your arms and your stance. 'A sword arm. Good. I have too few.'{elif:class:rogue}Her eyes slide to your fingers and linger. 'A light-fingered one. Better.'{elif:class:ranger}Her eyes find the bow across your back. 'Someone who reads trails. Better still.'{elif:class:mage}'A mage,' she says. 'The Lamplighters would have wept for joy.'{elif:class:cleric}'A cleric. The Lamp still answers prayer, sometimes.'{else}'A bard. Of all the things I expected, that was not one. I like it.'{/if}`,
      a: [
        { when: 'trait:honorable', label: `Give your word: you will see it through, or die trying.`, to: 'c2_market', s: `Tamsin studies you, and some of the weariness leaves her shoulders. She presses a signet ring into your palm. 'Then you carry my word as well.'`, fx: { item: 'signet', flag: 'sworn', bond: 1 } },
        { label: `Swear to carry the shards to the Lamp.`, to: 'c2_market', s: `'Swear it to the mountain,' says Tamsin dryly, 'not to me.' But she presses a signet ring into your palm all the same.`, fx: { item: 'signet', flag: 'sworn' } },
      ],
      b: [
        { when: 'flag:knows_pact_hint', label: `Ask her about the pact. An old hermit told you to.`, skill: 'persuade', diff: 0.15, to: 'c2_market',
          s: `Tamsin sets down her cup very carefully. 'Pell,' she says. 'Of course he did.' Then, quietly, the truth: the Lamp is no prison. The Lamplighters and the dragon struck a bargain. While the Lamp burns, Auroth sleeps, and guards the realm. 'The Ashen Hand wants her awake, and bound.'`,
          p: `'Pell talks too much,' Tamsin says, then half-answers. A bargain, a sleeping guardian, a flame to keep her so. She will say no more.`, f: `Tamsin's face closes. 'Another time,' she says, and means never.`,
          fx_s: { flag: 'knows_pact', log: `Warden Tamsin admitted the Lamp is a pact with the dragon, not a prison.` }, fx_p: { flag: 'knows_pact' }, fx_f: {} },
        { when: 'class:mage|bg:scholar|trait:curious', label: `Ask to see the Lamplighters' records. Someone must have written down how this works.`, skill: 'inspect', diff: 0.12, to: 'c2_market',
          s: `Tamsin hesitates, then hands you a cracked ledger. Between inventory lists you find it: a clause, in careful script. *The Lamp is the dragon's lullaby. Let it die and she wakes. Let her wake bound and she burns the world.*`, p: `The records are in worse shape than the Warden admitted, but a line catches: the Lamp keeps something asleep.`, f: `Water has taken most of the ink. Nothing useful survives.`,
          fx_s: { flag: 'knows_pact', log: `Found the clause in the Lamplighters' ledger: the Lamp is the dragon's lullaby.` }, fx_f: {} },
        { label: `Ask what Voss wants with a sleeping dragon.`, skill: 'inspect', diff: 0.12, to: 'c2_market',
          s: `'A crown,' says Tamsin. 'The Hollow Crown of the Lantern Queens. It can bind a waking dragon to a single will. Voss would be king of every road under that mountain.'`, p: `'Power,' says Tamsin. 'He has always wanted power. A crown is the old way.'`, f: `Tamsin only looks at you. 'If I knew that,' she says, 'I would sleep better.'`,
          fx_s: { flag: 'knows_crown' }, fx_p: { flag: 'knows_crown' }, fx_f: {} },
      ],
      c: [
        { when: 'bg:noble', label: `Invoke your family name for supplies and a letter of passage.`, skill: 'persuade', diff: 0.08, to: 'c2_market',
          s: `'Your family's seal opens doors in Veldmere,' Tamsin muses. 'Useful.' She hands over a full set of supplies, and a sealed letter you may find a use for.`, p: `Tamsin raises an eyebrow, but the supplies arrive.`, f: `'Your name is nothing here,' she says. 'Your sword, perhaps.'`,
          fx_s: { item: ['potion', 'potion'] }, fx_p: { item: 'potion' }, fx_f: {} },
        { label: `Ask for supplies: potions, rope, a warm bed.`, skill: 'persuade', diff: 0.05, to: 'c2_market',
          s: `'Done,' says Tamsin, relieved to be asked something she can answer. A quartermaster presents two potions and a smile.`, p: `One potion and an apologetic shrug from the quartermaster.`, f: `The quartermaster has nothing to spare. 'It's a siege year,' he mutters.`,
          fx_s: { item: ['potion', 'potion'] }, fx_p: { item: 'potion' }, fx_f: {} },
      ],
    },

    {
      id: 'c2_market', ch: 2, bg: 'city', mus: 'tavern', title: 'Lanterns and Little Lies',
      text: `Night in Highcairn means lanterns in every window and a market that never quite closes. You have until dawn before the mountain road, and the Warden has given you leave to prepare.

{if:rel:romantic}{partner.name} is already at a stall, bargaining over a tiny carved wooden lantern. 'For luck,' {partner.they} say{partner.s}, pressing it into your palm. It is absurd and perfect.{elif:rel:sibling}{partner.name} is eating a skewer of something and handing you the stick, which has the other half of the bad idea on it.{elif:rel:sworn}{partner.name} walks half a pace behind your shoulder, as {partner.they} always {partner.has} done, watching the crowd for you.{else}{partner.name} drifts along beside you, eyes bright, buying nothing and enjoying everything.{/if}`,
      a: [
        { when: 'class:cleric|bg:acolyte', label: `Trade your healing skill to the apothecary for supplies.`, skill: 'heal', diff: 0.05, to: 'c2_corvin',
          s: `You set a child's broken wrist while the apothecary watches. He pays you in potions and a long, searching look.`, p: `You do what you can. The apothecary pays you fairly.`, f: `The apothecary frowns at your work. 'Some other time.'`,
          fx_s: { item: ['potion', 'potion'], bond: 0 }, fx_p: { item: 'potion' }, fx_f: {} },
        { label: `Visit the apothecary for potions and salves.`, skill: 'persuade', diff: 0.1, to: 'c2_corvin',
          s: `A few friendly words, a fair price, and two bottles that glow gently in the dark.`, p: `The apothecary is stingy but fair. One potion.`, f: `The apothecary has nothing for strangers. You leave with a sticky cough drop.`,
          fx_s: { item: ['potion', 'potion'] }, fx_p: { item: 'potion' }, fx_f: {} },
      ],
      b: [
        { when: 'bg:orphan|class:rogue', label: `Slip into the back alleys. You know this kind of market.`, skill: 'trick', diff: 0.1, to: 'c2_corvin',
          s: `Three turnings and a password you didn't know you remembered, and a fence hands you good lockpicks and a coil of silk rope without a word of haggling.`, p: `The fence likes you, but not that much. Lockpicks, and a long look.`, f: `You emerge with a knot of rope and a gift for being overcharged.`,
          fx_s: { item: ['lockpicks', 'rope'] }, fx_p: { item: 'lockpicks' }, fx_f: { item: 'rope' } },
        { label: `Ask a stallholder who sells rope, picks and such.`, skill: 'persuade', diff: 0.15, to: 'c2_corvin',
          s: `The stallholder glances left, then right, and produces a coil of silk rope and a set of lockpicks from under a counter.`, p: `A coil of rope is the best you can get.`, f: `You leave with nothing but an apology and a sharp elbow.`,
          fx_s: { item: ['rope', 'lockpicks'] }, fx_p: { item: 'rope' }, fx_f: {} },
      ],
      c: [
        { when: 'bg:noble', label: `Use your family seal to open the old scribe's locked archive.`, skill: 'persuade', diff: 0.05, to: 'c2_corvin',
          s: `The scribe actually bows. The Abbey map is yours, and so is a lantern from the scribe's own desk.`, p: `The scribe grumbles, but the map is yours.`, f: `The scribe is unimpressed by any seal he can't eat.`,
          fx_s: { item: ['map', 'lantern'], flag: 'knows_abbey' }, fx_p: { item: 'map', flag: 'knows_abbey' }, fx_f: {} },
        { when: 'class:mage|bg:scholar|trait:curious', label: `Find the old scribe who keeps the Abbey's maps.`, skill: 'inspect', diff: 0.08, to: 'c2_corvin',
          s: `The scribe lights up like a lamp. He gives you the map and two hours of unsolicited footnotes, which turn out to be useful.`, p: `The scribe shares the map, and a few footnotes you only half follow.`, f: `The scribe is out. You leave a note and a hole in your evening.`,
          fx_s: { item: 'map', flag: 'knows_abbey' }, fx_p: { item: 'map' }, fx_f: {} },
        { label: `Visit the old scribe who keeps the Abbey's maps.`, skill: 'inspect', diff: 0.15, to: 'c2_corvin',
          s: `The scribe produces a map and a lantern, grumbling about visitors who ask for things at night.`, p: `The scribe lets you copy part of a map before bed.`, f: `The scribe is asleep. You tiptoe out.`,
          fx_s: { item: ['map', 'lantern'], flag: 'knows_abbey' }, fx_p: { item: 'map' }, fx_f: {} },
      ],
    },

    {
      id: 'c2_corvin', ch: 2, bg: 'city', mus: 'tavern', title: 'A Man in a Green Coat',
      text: `A man in a green coat has been following you since the apothecary. When you stop to confront him he simply sits down across from you at a wine-stall and smiles like the sun coming out.

'Corvin Lark. At your service, and at nobody else's if I can help it.' Lean, quick, with a rapier worn like a rumour and eyes that are counting your pockets. {if:height:towering|height:tall}He has to tilt his head back to meet your eye, and does it with great dignity.{elif:height:short}He looks down at you from a clear head's height, and visibly enjoys it.{/if} {if:p.build:titanic}Then he notices {partner.name}'s arms, glances at his own rapier, and then at the nearest exit.{/if} 'That little sunrise you carry. I would pay a thousand crowns for it. Cash. Tonight.'

{if:p.flaw:distrustful}{partner.name}'s hand drifts to {partner.their} weapon.{elif:p.trait:charming}{partner.name} smiles back, a little too readily.{else}{partner.name} watches him with narrowed eyes.{/if} 'Funny thing,' Corvin adds. 'Seneschal Voss is offering two thousand.'`,
      a: { label: `Decline politely.`, skill: 'persuade', diff: 0.05, to: 'c2_theft',
        s: `Corvin bows with a flourish. 'The offer stands until it doesn't,' he says, and leaves you a drink you did not order.`, p: `'Pity,' says Corvin. He watches your pack as he rises.`, f: `'Pity,' says Corvin, and his eyes go to the shard, not to you.`,
        fx_s: { flag: 'corvin_rapport' }, fx_f: {} },
      b: [
        { when: 'trait:charming|class:bard', label: `Charm him back. A man this slippery is better as a friend.`, skill: 'persuade', diff: 0.12, to: 'c2_theft',
          s: `You trade three of his own compliments back at him, improved. He laughs, delighted. 'I may regret not robbing you,' he says.`, p: `He grins. You may have made a friend, or at least a more polite enemy.`, f: `He bows, amused. 'Charming,' he says, and means 'predictable.'`,
          fx_s: { flag: 'corvin_rapport' }, fx_f: {} },
        { when: 'trait:cunning|class:rogue', label: `Tell him a convincing lie: the shard is a fake.`, skill: 'trick', diff: 0.18, to: 'c2_theft',
          s: `'A fake,' he says slowly. He looks at the shard, at you, at the shard. 'Of course it is.' He has bought it entirely, and it shows.`, p: `He frowns. He is not sure.`, f: `He laughs out loud. 'Oh, that's lovely. No.'`,
          fx_s: { flag: 'corvin_fooled' }, fx_f: { flag: 'corvin_amused' } },
        { label: `Ask what he really wants.`, skill: 'inspect', diff: 0.1, to: 'c2_theft',
          s: `Under the swagger you see it: debt, old and heavy. 'I owe the wrong people,' he admits, 'and the shard could pay it.' He did not mean to say so much.`, p: `You catch the edge of something: a debt, a threat, a man running from his own past.`, f: `He is a very good liar. You learn nothing at all.`,
          fx_s: { flag: 'corvin_debt' }, fx_f: {} },
      ],
      c: [
        { when: 'trait:hotheaded|trait:sarcastic|class:fighter', label: `Tell him to take his offer, and the ground beneath it, elsewhere.`, skill: 'intimidate', diff: 0.15, to: 'c2_theft',
          s: `He blinks. For a heartbeat the smile slips and something sharper shows. 'Noted,' he says, softly.`, p: `He rises with a bow. 'Noted,' he says, and the smile is back too fast.`, f: `He laughs. 'Charming,' he says, and rises.`,
          fx_s: { flag: 'corvin_hostile' }, fx_p: { flag: 'corvin_hostile' }, fx_f: {} },
        { label: `Keep a hand on your pack and watch him go.`, to: 'c2_theft', s: `He leaves with a wink at {partner.name} and not a glance at your pack, which is somehow worse.` },
      ],
      free: {
        persuade: { skill: 'persuade', diff: 0.1, to: 'c2_theft', s: `You parry his charm with your own. He laughs and tips his hat. 'Another time, then.'`, p: `He grins and says nothing at all.`, f: `He is unmoved, and quietly amused.`, fx_s: { flag: 'corvin_rapport' }, fx_f: {} },
        intimidate: { skill: 'intimidate', diff: 0.2, to: 'c2_theft', s: `Your words land like stones. He stops smiling. 'That,' he says, 'was unnecessary.'`, p: `He bows with a trace of mockery.`, f: `He laughs, delighted, and leaves.`, fx_s: { flag: 'corvin_hostile' }, fx_p: { flag: 'corvin_hostile' }, fx_f: {} },
        trick: { skill: 'trick', diff: 0.2, to: 'c2_theft', s: `A flawless bluff. He swallows it whole.`, p: `He half believes you, and half doesn't.`, f: `'Cute,' he says.`, fx_s: { flag: 'corvin_fooled' }, fx_f: {} },
        inspect: { skill: 'inspect', diff: 0.1, to: 'c2_theft', s: `You catch the debt behind the grin.`, p: `Something is wrong with him, you think. Something old.`, f: `You learn what colour he is wearing.`, fx_s: { flag: 'corvin_debt' }, fx_f: {} },
      },
    },

    {
      id: 'c2_theft', ch: 2, bg: 'city', mus: 'tension', title: 'Missing', sfx: 'creak',
      onEnter: { lose: 'shard1' },
      text: `Midnight at the inn. You wake to no sound, no motion, only the sense of something absent. Your hand goes to your pack.

The shard is gone.

There is a note on your pillow in an elegant hand: *Sorry. Truly. Someone has to eat. C.* {partner.name} is already at the window, pointing. A figure in a green coat, silhouetted for a heartbeat against the moon, bounds across the rooftops of Highcairn. {if:flag:corvin_hostile}You had half expected this.{elif:flag:corvin_fooled}You almost laugh: he stole it *because* you said it was a fake.{elif:flag:corvin_rapport}You feel absurdly betrayed, for someone who knew better.{/if}`,
      a: { label: `Go out the window after him.`, skill: 'flee', diff: 0.2, to: 'c2_roofs',
        s: `You land on the slates running, and gain on him before he realises.`, p: `You land badly, but you land running.`, f: `You slip on the wet slates and slide a full storey before an eave catches you.`,
        fx_s: { flag: 'head_start' }, fx_f: { hp: -6, cond: 'bruised' } },
      b: [
        { when: 'class:ranger|bg:hunter', label: `Track him by the scuff-marks on the rooftops and cut him off.`, skill: 'inspect', diff: 0.12, to: 'c2_roofs',
          s: `Wet tiles tell you everything: his stride, his line, his next three jumps. You take the shortcut and arrive ahead of him.`, p: `You find his trail, if not his destination.`, f: `You trace the wrong tracks and lose ground.`, fx_s: { flag: 'cutoff' }, fx_p: { flag: 'head_start' }, fx_f: {} },
        { when: 'class:rogue|bg:orphan', label: `Take the alleys. You know how thieves think.`, skill: 'sneak', diff: 0.12, to: 'c2_roofs',
          s: `Thieves like straight lines and high places. You go low and sideways, and come up beside him.`, p: `You guess his route, mostly.`, f: `The alleys are dead ends tonight.`, fx_s: { flag: 'cutoff' }, fx_p: { flag: 'head_start' }, fx_f: {} },
        { when: 'class:mage', label: `Hang a tracking light on the thief and follow it.`, skill: 'magic', diff: 0.12, to: 'c2_roofs',
          s: `A pale spark settles on his shoulder and stays there. You could follow it blind.`, p: `The spark clings for a few seconds, enough.`, f: `The spark pops harmlessly in the air.`, fx_s: { flag: 'cutoff' }, fx_p: { flag: 'head_start' }, fx_f: {} },
        { label: `Wake the sentries and raise the alarm.`, skill: 'persuade', diff: 0.1, to: 'c2_roofs',
          s: `Highcairn's watch swarms the rooftops. Corvin's escape just got a good deal more complicated.`, p: `A few sentries stagger awake and help.`, f: `The sentries are slow, and grumpy.`, fx_s: { flag: 'guards_help' }, fx_p: { flag: 'guards_help' }, fx_f: {} },
      ],
      c: { label: `Follow {partner.name}'s lead. {partner.They} {partner.has} a plan.`, skill: 'trick', diff: 0.15, to: 'c2_roofs',
        s: `{partner.name} knows exactly the chimney to climb and exactly the gap to leap. You cannot decide whether to be proud or alarmed.`, p: `{partner.name} improvises, and mostly it works.`, f: `{partner.name} improvises, and mostly it does not.`,
        fx_s: { flag: 'head_start', bond: 1 }, fx_f: { bond: 0 } },
    },

    {
      id: 'c2_roofs', ch: 2, bg: 'city', mus: 'combat', title: 'Over the Slates',
      text: `Highcairn by night is a staircase of rooftops. Corvin runs like water, over tiles slick with dew, across alleys that open like mouths, past laundry lines and chimney stacks. {if:p.build:titanic}The tiles crack under {partner.name}'s every stride, and a surprising amount of roof follows you across the city. {/if}{partner.name} is a step behind you, then half a step, then a heartbeat, as {partner.their} boot skids on a loose tile and {partner.they} go{partner.es} sliding toward the edge.

Corvin pauses on the next ridge, a dark shape grinning at you across the gap. He raises two fingers in salute. The shard glints in his other hand.`,
      a: { label: `Catch {partner.name} first.`, skill: 'protect', diff: 0.18, to: 'c2_duel',
        s: `You throw yourself flat and catch {partner.their} wrist at the eave. {partner.They} dangle{partner.s} for one long breath, then you haul. Corvin gets a head start. You do not care.`, p: `You catch {partner.them}, but you both nearly go over. Corvin laughs from the ridge.`, f: `You catch {partner.them} by the cloak. It tears, and you both slam onto a lower roof together, bruised and breathless.`,
        fx_s: { bond: 2, flag: 'saved_roof' }, fx_p: { bond: 1, hp: -3 }, fx_f: { hp: -5, php: -5, cond: 'bruised' } },
      b: { label: `Don't stop. {partner.name} can catch up.`, skill: 'flee', diff: 0.15, to: 'c2_duel',
        s: `You leap the gap and gain on Corvin hard. Behind you, {partner.name} grabs a gutter and hauls {partner.themself} up, furious.`, p: `You cross, and gain a little, but {partner.name}'s cry follows you across the rooftops.`, f: `You misjudge the jump and clatter into a chimney. {partner.name} slides off the edge onto a lower roof, and does not look pleased.`,
        fx_s: { flag: 'cornered_corvin', bond: -1 }, fx_p: { bond: -1 }, fx_f: { bond: -2, hp: -4, php: -6 } },
      c: [
        { when: 'class:ranger', label: `Shoot the washing-line anchor and drop a sheet over him.`, skill: 'ranged', diff: 0.2, to: 'c2_duel',
          s: `Your arrow slices the line. A hundred feet of wet linen drops on Corvin like a sail. He curses richly, entangled.`, p: `The line parts, but the sheet only half covers him.`, f: `The arrow skips off a chimney pot. Corvin laughs.`, fx_s: { flag: 'cornered_corvin' }, fx_f: {} },
        { when: 'class:rogue|bg:orphan', label: `Cut across the chimney stacks. He won't expect it.`, skill: 'flee', diff: 0.18, to: 'c2_duel',
          s: `Three stacks, a gutter, and a leap you will not tell anyone about. You land in front of him.`, p: `You land behind him, but close.`, f: `A chimney pot gives way beneath your hand.`, fx_s: { flag: 'cornered_corvin' }, fx_p: { flag: 'cornered_corvin' } },
        { when: 'class:mage', label: `Cast a feather-fall and make a very short leap very long.`, skill: 'magic', diff: 0.15, to: 'c2_duel',
          s: `The air catches you like a hand. You float across the gap with {partner.name} on your tail, and land before him.`, p: `The spell catches you half-way. You land hard, but you land.`, f: `The spell flutters. You do not fall far, thankfully.`, fx_s: { flag: 'cornered_corvin' } },
        { when: 'build:muscular|build:broad', label: `Rip a loose roof-beam free and drop it across the gap as a bridge.`, skill: 'force', diff: 0.15, to: 'c2_duel',
          s: `The beam comes out of its mortar with a groan of old wood, and you slam it across the gap. Corvin stares at it. 'Oh, come *on*,' he calls.`, p: `The beam comes free, but lands crooked. You cross it on all fours.`, f: `The beam is bedded deeper than it looks. You wrench your back for nothing.`, fx_s: { flag: 'cornered_corvin' } },
        { label: `Take the leap. All of it.`, skill: 'flee', diff: 0.22, to: 'c2_duel',
          s: `You clear the gap by an inch, which is as good as a mile.`, p: `You clear the gap, and your landing is not graceful.`, f: `You catch the far edge by your fingers and haul yourself up, bleeding.`, fx_s: { flag: 'cornered_corvin' } },
      ],
      free: {
        trick: { skill: 'trick', diff: 0.2, to: 'c2_duel', s: `You shout that the guards have him surrounded. He glances over his shoulder: half a second, and it is enough.`, p: `He hesitates, briefly.`, f: `He laughs and does not look back.`, fx_s: { flag: 'cornered_corvin' }, fx_f: {} },
        persuade: { skill: 'persuade', diff: 0.28, to: 'c2_duel', s: `You call out an offer, and he pauses to bargain. It is enough.`, p: `He grins, but slows.`, f: `'Later!' he cries.`, fx_s: { flag: 'cornered_corvin' }, fx_f: {} },
        protect: { skill: 'protect', diff: 0.15, to: 'c2_duel', s: `You catch {partner.name} before {partner.they} fall{partner.s}. {partner.They} {partner.is} shaking, but safe.`, p: `You catch {partner.them}, but it costs you.`, f: `You catch {partner.them}, barely, and both of you come down hard.`, fx_s: { bond: 2, flag: 'saved_roof' }, fx_p: { bond: 1, hp: -3 }, fx_f: { hp: -5, php: -5 } },
      },
    },

    {
      id: 'c2_duel', ch: 2, bg: 'city', mus: 'combat', title: 'A Duel on the Slates', sfx: 'clash',
      text: `Corvin stops on a broad, flat roof beneath a stuttering lantern, turns, and draws. The rapier sings. {if:flag:corvin_hostile}'You really should not have threatened me,' he says. 'It makes this so much less friendly.'{elif:flag:corvin_rapport}'I'm genuinely sorry about this,' he says, and sounds as if he means it.{else}'You really shouldn't have followed,' he says, almost sadly.{/if}

{partner.name} lands behind you, panting, and understands at once: this one is yours. {partner.They} step{partner.s} back and draw a ring of silence around the two of you.`,
      combat: {
        duel: true,
        enemies: [{ type: 'duelist', when: 'flag:cornered_corvin', frac: 0.8 }, { type: 'duelist', when: '!flag:cornered_corvin' }],
        tactic: { label: `Knock his lantern into his face.`, skill: 'force', diff: 0.15, one: true, dmg: [8, 12], stun: true, s: `The lantern bursts against his collar in a spray of burning oil. He yelps, and his guard goes wide.`, p: `The lantern clips his shoulder. He swears, but keeps his feet.`, f: `Corvin ducks beneath it with a bow.` },
        win: 'c2_quarrel', lose: 'c2_duel_lost',
        winText: `Corvin's rapier skitters across the tiles. He sits down heavily, laughing, one hand pressed to his ribs. 'Fine. Fine! You win. Take your sunrise.' He tosses the shard into your palm. 'In my defence, I really did need the money.'`,
        winFx: { item: 'shard1', flag: ['corvin_beaten'], log: `Beat Corvin Lark in a duel on the rooftops of Highcairn.` },
        loseText: `Corvin's pommel finds your temple and the stars come out early. Through the ringing you hear {partner.name} shouting, and the thump of boots as the night-watch finally arrives. When your eyes uncross the roof is empty.`,
        loseFx: { flag: 'corvin_escaped' },
      },
    },

    {
      id: 'c2_duel_lost', ch: 2, bg: 'castle', mus: 'sad', title: 'The Infirmary', rest: true,
      onEnter: { item: 'shard1', flag: 'corvin_escaped' },
      text: `Dawn, and the Warden's infirmary. {partner.name} sits at your bedside with a scowl and a bowl of broth.

The night-watch found the shard on the roof where Corvin dropped it in his flight. 'He didn't want to keep it,' Tamsin says grimly, from the doorway. 'He wanted to learn what it was worth, and to whom.' She does not say he will be back. She does not need to.`,
      a: { label: `Rest and recover.`, to: 'c2_quarrel', s: `Hours pass in warm blankets and bitter broth. The aches fade.` },
      b: { label: `Ask Tamsin what Corvin knew.`, skill: 'inspect', diff: 0.1, to: 'c2_quarrel', s: `'Enough,' she says. 'And too much of it is true.' She tells you the third shard is in Veldmere, and Corvin has been there.`, p: `'Too much,' says Tamsin, and nothing more.`, f: `Tamsin only shakes her head.`, fx_s: { flag: 'knows_veldmere' }, fx_f: {} },
      c: { label: `Vow to beat him next time.`, to: 'c2_quarrel', s: `{partner.name} snorts. 'You can start by eating the broth.'`, fx: { bond: 1 } },
    },

    {
      id: 'c2_quarrel', ch: 2, bg: 'castle', mus: 'sad', title: 'What Was Left Unsaid',
      text: `{if:flag:corvin_beaten}Corvin lingers on the stairs outside the Warden's hall, bruised and unembarrassed. 'The third shard is in Veldmere,' he says to no one in particular. 'In the Seneschal's own vault, behind a lock I could open in my sleep. If someone were to ask nicely, I might even do it.' He winks at {partner.name} and is gone.{else}Corvin is gone, and Highcairn's watch has closed ranks to say they never saw him.{/if}

The corridor outside the Warden's hall is narrow and cold, and {partner.name} picks it to say what {partner.they} {partner.has} been holding in. {if:p.flaw:distrustful}'We can't trust a word that man says,'{elif:p.trait:kind|p.trait:cheerful}'He didn't have to give it back,'{elif:p.trait:hotheaded|p.trait:reckless}'We should find him and finish this,'{elif:p.trait:cunning}'A thief who works for himself can be bought,'{else}'I don't like where this is heading,'{/if} {partner.they} say{partner.s}. 'And I don't like how you charged across those roofs.' {if:flag:cornered_corvin}{if:!flag:saved_roof}'You didn't even turn around,' {partner.name} adds, very quietly. 'I was falling.'{/if}{/if}`,
      a: { label: `Apologise, and mean it.`, to: 'c2_road', s: `{partner.name}'s shoulders ease. 'I know you do,' {partner.they} say{partner.s}, and some of the tightness in the corridor goes with it.`, fx: { bond: 1, log: `Quarrelled with {partner.name} in the corridor outside the Warden's hall, and made it right.` } },
      b: [
        { when: 'trait:hotheaded|trait:stoic', label: `Dig in. You are right, and you both know it.`, skill: 'persuade', diff: 0.28, to: 'c2_road',
          s: `{partner.name} stares at you, then lets out a long breath. 'Fine. But I'm saying it now: this is how we get hurt.'`, p: `{partner.name} bites back a retort. The silence is not comfortable.`, f: `'I can't talk to you when you're like this,' {partner.name} says, and walks away.`,
          fx_s: { bond: -1 }, fx_p: { bond: -1 }, fx_f: { bond: -2, flag: 'partner_sulks' } },
        { label: `Stand your ground. The mission comes first.`, skill: 'persuade', diff: 0.2, to: 'c2_road',
          s: `{partner.name} nods, slowly, grudgingly. 'The mission. Fine. But we talk about this afterwards.'`, p: `{partner.name} bites back whatever {partner.they} were going to say. The silence has teeth.`, f: `'Right,' says {partner.name}, in a tone that closes the subject and also something else.`,
          fx_p: { bond: -1 }, fx_f: { bond: -2, flag: 'partner_sulks' } },
      ],
      c: [
        { when: 'rel:romantic', label: `Take {partner.their} hand and say it plainly: you were afraid, too.`, to: 'c2_road', s: `{partner.name} goes very still. Then {partner.they} squeeze{partner.s} your hand, hard. 'Next time, be afraid *with* me,' {partner.they} say{partner.s}, and that is that.`, fx: { bond: 2, log: `Admitted to {partner.name} that you were afraid, too.` } },
        { when: 'rel:sibling', label: `Remind {partner.name} who taught whom to climb in the first place.`, to: 'c2_road', s: `'You did not teach me to climb,' says {partner.name}, 'you taught me to fall.' But {partner.they} {partner.is} grinning, and the argument is over.`, fx: { bond: 1 } },
        { label: `Suggest a compromise: use Corvin's lead only if the Warden vouches for him.`, skill: 'persuade', diff: 0.12, to: 'c2_road', s: `{partner.name} considers this, and then, with relief, nods. 'That I can live with.'`, p: `{partner.name} agrees, half-heartedly.`, f: `'That's just a nicer way of ignoring me,' says {partner.name}.`, fx_s: { bond: 1, flag: 'corvin_lead' }, fx_p: { flag: 'corvin_lead' }, fx_f: { bond: -1 } },
      ],
    },

    {
      id: 'c2_road', ch: 2, bg: 'mountains', mus: 'explore', title: 'The Frostgate Pass',
      text: `The road to the Abbey of Saint Orrel climbs through Frostgate pass, three days of switchbacks above the treeline where the wind carries needles of ice. Behind you Highcairn shrinks to a scatter of lights. Ahead, the white shoulders of the mountains.

By the second morning the path has narrowed to a ledge, and the wind has teeth. {if:flag:partner_sulks}{partner.name} walks a careful ten paces ahead, not looking back.{else}{partner.name} stamps {partner.their} boots, blows on {partner.their} fingers, and tries to look as though {partner.they} {partner.is} not freezing.{/if}`,
      a: { label: `Keep to the exposed ridge: faster, but the wind bites.`, skill: 'endure', diff: 0.2, to: 'c3_abbey',
        s: `You grit your teeth and push through. The wind bites, but you arrive with half a day to spare.`, p: `You arrive stiff and half-frozen, but on time.`, f: `The wind takes your breath, and your fingers.`, fx_s: { flag: 'ridge_fast' }, fx_f: { cond: 'frostbitten', hp: -3 } },
      b: [
        { when: 'bg:hunter|class:ranger', label: `Read the snow and find the old shepherds' track.`, skill: 'inspect', diff: 0.1, to: 'c3_abbey',
          s: `Snow tells stories to those who listen. You find a sheltered path no one has walked in years, and arrive rested.`, p: `You find part of the track, and make decent time.`, f: `The track fades into drift. You backtrack.`, fx_s: { flag: 'ridge_fast', bond: 1 }, fx_f: {} },
        { when: 'class:mage', label: `Warm the air around you both with a small spell.`, skill: 'magic', diff: 0.12, to: 'c3_abbey',
          s: `A shell of gentle warmth surrounds you. Snow melts to rain around your shoulders. {partner.name} sighs with pleasure.`, p: `The warmth holds for hours, not days.`, f: `The spell sputters. You are cold, and tired.`, fx_s: { bond: 1 }, fx_f: {} },
        { label: `Follow the valley floor, the long way round.`, skill: 'endure', diff: 0.1, to: 'c3_abbey',
          s: `The long way is a long way, but a safe one. You arrive tired but whole.`, p: `The valley is slow, and mean with its mud. You arrive late.`, f: `The valley is a bog. You arrive late and filthy.`, fx_s: { flag: 'long_way' }, fx_p: { flag: 'long_way' }, fx_f: { flag: 'long_way', hp: -3 } },
      ],
      c: [
        { when: 'rel:romantic|rel:sibling', label: `Share a cloak, and a little warmth, against the cold.`, to: 'c3_abbey', s: `The two of you walk the ledge pressed together under one cloak, cold forgotten for a little while.`, fx: { bond: 1 } },
        { label: `Take the lead and break trail for {partner.name}.`, skill: 'endure', diff: 0.15, to: 'c3_abbey',
          s: `You plough ahead through the drifts, and {partner.name} follows in your footprints, grateful and not saying so.`, p: `You break trail through most of it, then let {partner.name} take a turn.`, f: `You tire quickly. {partner.name} steps in, wordless, and takes the lead.`, fx_s: { bond: 1 }, fx_f: {} },
      ],
    },
  ]);
})(typeof window !== 'undefined' ? window : globalThis);
