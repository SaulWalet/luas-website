/* Chapter 6 — The Cinder-Mother. Boss fight, fear payoff, final choice, five endings. Everything is personalised. */
(function (g) {
  'use strict';
  const RELIGHT_MODS = [['bond>=14', 0.15], ['bond>=10', 0.1], ['bond<8', -0.1], ['flag:knows_free_ending', 0.08], ['flag:quill_blessing', 0.08], ['flag:warm_memory', 0.05], ['flag:promised_auroth', 0.12], ['flag:fear_conquered', 0.05], ['flag:left_hoard', 0.04], ['flag:took_hoard', -0.04], ['flag:confessed', 0.04]];
  const RELIGHT_ROUTE = { to_s: [['bond>=10', 'end_dawn'], ['', 'end_embers']], to_p: [['bond>=7', 'end_embers'], ['', 'end_parting']], to_f: [['bond>=9', 'end_embers'], ['', 'end_parting']], to: 'end_embers' };

  g.RPG.addScenes([
    {
      id: 'c6_ascent', ch: 6, start: true, bg: 'mountains', mus: 'tension', title: 'The Door of Black Glass',
      text: `The Lamp-stair ends at a door of black glass set into the mountain's flank. Heat rolls out of the seams like breath. Beyond it: the Lamp, the Crown, and the thing that sleeps, or does not sleep, below. A {player.bg} and a {partner.bg} at the door of a dragon. The old songs would have laughed. {if:age:elder}Nine hundred steps have left your knees with strong opinions.{elif:age:young}You took the last of the stairs two at a time, and are only now out of breath.{/if}

{partner.name} takes {partner.their} place beside you. 'Whatever happens,' {partner.they} say{partner.s}, 'I came here to {partner.motivation}, and I'm not leaving without trying.' {if:flag:promised_tamsin}You promised Tamsin you would come back with the Lamp relit.{/if} {if:flag:quill_farewell}Quill held the roof for you. You carry that.{/if} {if:flag:saw_voss_lights}Voss is already inside; you saw his torches climbing.{/if} {if:flag:confessed}The thing you finally said to {partner.name} in the storm sits easy between you now.{/if} {if:flag:corvin_ally}Corvin, behind you, checks his rapier three times.{/if}`,
      a: { label: `Take a quiet moment with {partner.name} before the door.`, to: 'c6_lair', s: `No words, this time. A hand on a shoulder, a forehead against yours for a breath. Then {partner.they} nod{partner.s}, and so do you.`, fx: { bond: 1, flag: 'ready_together' } },
      b: [
        { when: 'class:ranger|bg:hunter', label: `Read the heat-shimmer and the drag-marks on the stone.`, skill: 'inspect', diff: 0.15, to: 'c6_lair',
          s: `The scrape-marks tell you everything: where she lies, how she turns, and the cracked scale beneath her jaw where something old once struck her.`, p: `You learn something of how she moves.`, f: `The marks tell you only that she is very large.`, fx_s: { flag: 'scale_weak' }, fx_f: {} },
        { when: 'class:mage|bg:scholar|trait:curious', label: `Study the glass of the door. Lamplighter work should have a secret.`, skill: 'inspect', diff: 0.15, to: 'c6_lair',
          s: `The glass is etched with a spiral of script. Read from the outside in, it is a lullaby. Read from the inside out, it is a warning: *She is weakest at the throat, where the first Lamp-keeper's spear went in.*`, p: `The script is half lullaby, half warning. You catch the word *throat*.`, f: `The script defeats you.`, fx_s: { flag: 'scale_weak' }, fx_f: {} },
        { label: `Study the door, and what you can hear through it.`, skill: 'inspect', diff: 0.2, to: 'c6_lair', s: `Through the glass: the slow thunder of something enormous breathing. You learn her rhythm.`, p: `Breathing, slow and vast.`, f: `A hum, and nothing more.`, fx_s: { flag: 'scale_weak' }, fx_f: {} },
      ],
      c: [
        { when: 'trait:reckless|trait:brave', label: `Kick the door open. Let them know you have arrived.`, skill: 'force', diff: 0.15, to: 'c6_lair', s: `The glass door goes in with a crash that rattles the mountain. Whatever waits within, you have taken the initiative.`, p: `The door crashes open, and so, unfortunately, does your shoulder.`, f: `The door does not move. You do, backwards.`, fx_s: { flag: 'first_strike' }, fx_p: { hp: -3 }, fx_f: { hp: -5 } },
        { when: 'item:charm', label: `Take out Pell's lantern-charm. Hold on to its warmth.`, to: 'c6_lair', s: `The tiny brass lantern is warm in your fist. 'For when the dark gets personal,' you whisper. The dark is about to.`, fx: { hp: 4 } },
        { label: `Steel yourself. Breathe in. Breathe out.`, to: 'c6_lair', s: `Three long breaths. You are as ready as you are ever going to be.`, fx: { hp: 3 } },
      ],
    },

    {
      id: 'c6_lair', ch: 6, bg: 'lair', mus: 'boss', title: 'The Cinder-Mother', sfx: 'roar',
      text: `The door opens on a cavern the size of a cathedral, red with heat. A river of molten rock curls across the floor, and around it lie hills of gold heaped with the armour and crowns of kings who never learned. At the centre, on a basalt dais, a basin of cold stone holds the Undying Lamp: a single flame, small as a fingertip, guttering.

Voss stands beside it, veil thrown back, the Hollow Crown in his hands. {if:flag:voss_has_shard3}The third shard glints in a clasp at his throat.{/if} 'You are very persistent,' he says, almost fondly. 'Tamsin always said so.' Behind him, in the vast dark beyond the lamp-light, something enormous opens its eyes. They are the colour of ash. The Crown settles on his brow, and the dragon rises, and the cavern shudders with her breath.

'Auroth,' says Voss. 'Kill them.' {if:fear:fire}The heat finds every fear of fire you ever had, and sits down in the middle of them.{elif:fear:failure}You are, you realise, exactly as late as you always feared you would be.{/if}`,
      a: [
        { when: 'class:fighter|trait:brave|trait:reckless|build:muscular|height:towering', label: `Charge straight at Voss before the dragon fully wakes.`, skill: 'force', diff: 0.28, mods: [['flag:first_strike', 0.1]], to: 'c6_dragon',
          s: `You cross the gold-hills at a dead run and hit Voss's guard so hard that the Crown wobbles on his brow. Auroth's rise falters. It is the opening you needed.`, p: `You reach Voss, and trade a blow, before the dragon's shadow falls across you.`, f: `The dragon's tail sweeps the floor. You meet it, and the floor, in that order.`, fx_s: { flag: 'first_strike' }, fx_f: { hp: -8, cond: 'bruised' } },
        { when: 'class:ranger', label: `Loose an arrow at the Crown. If it falls, she may break free.`, skill: 'ranged', diff: 0.25, to: 'c6_dragon', s: `The arrow flies true and strikes the Crown with a ring like a struck bell. Voss reels. The dragon's eyes flicker, from ash to amber and back again.`, p: `The arrow glances off the iron. It stings him, at least.`, f: `The arrow skitters off a gold-hill.`, fx_s: { flag: 'first_strike' }, fx_f: {} },
        { when: 'class:mage', label: `Throw every spell you have at the dragon's eyes.`, skill: 'magic', diff: 0.22, to: 'c6_dragon', s: `Light, fire and a sound like a scream blast across the cavern. Auroth rears back, blinded, and her roar goes up an octave.`, p: `The dragon flinches, momentarily.`, f: `The dragon's scales drink your spell like water.`, fx_s: { flag: 'first_strike' }, fx_f: { hp: -4, cond: 'dazed' } },
        { label: `Dive behind a gold-hill and study the dragon for an opening.`, skill: 'inspect', diff: 0.12, to: 'c6_dragon', s: `Behind a heap of coin you watch her move: the arc of the wing, the weight of the tail, a cracked scale at the root of her throat.`, p: `You learn how she turns her head.`, f: `The gold-hill shifts. You get a face full of coin.`, fx_s: { flag: 'scale_weak' }, fx_f: { hp: -3 } },
      ],
      b: { label: `Look for a weakness in her scales.`, skill: 'inspect', diff: 0.15, mods: [['trait:curious', 0.05], ['bg:hunter', 0.05], ['flag:scale_weak', 0.1]], to: 'c6_dragon',
        s: `There. Under her jaw, a scale cracked long ago and never healed, where an old spear once went in. Hold that thought.`, p: `You see something, a lighter patch, a seam.`, f: `She is a wall of scale and fire. You see no weakness.`, fx_s: { flag: 'scale_weak' }, fx_f: {} },
      c: [
        { when: 'p.build:titanic', label: `Let {partner.name} take the dragon's first charge on {partner.their} shoulders, and strike while Auroth is stopped.`, skill: 'protect', diff: 0.15, to: 'c6_dragon', s: `Auroth's lunge meets {partner.name}'s raised arms. The cavern floor skids; {partner.name} skids with it, for three full strides, and then *stops*. The dragon, astonished, stops too. You have never been so grateful for anyone's biceps.`, p: `{partner.name} turns the charge aside, though it costs {partner.them} a few ribs' worth of breath.`, f: `The charge is bigger than even {partner.name}. You both go down, but {partner.name} goes down *under* it, and nobody is crushed.`, fx_s: { bond: 1, flag: 'first_strike' }, fx_p: { php: -5, bond: 1 }, fx_f: { php: -8, hp: -3, cond: 'burned' } },
        { label: `Stay with {partner.name} and shield {partner.them} from the first breath.`, skill: 'protect', diff: 0.18, to: 'c6_dragon',
        s: `You throw your whole body between {partner.them} and the wall of fire. It goes over you like a wave, and you come out of it singed and alive. {partner.name} is shouting your name, and meaning every letter.`, p: `The fire clips your shoulder, and spares {partner.name}.`, f: `The fire takes you both, a little.`, fx_s: { bond: 1, flag: 'ready_together' }, fx_p: { hp: -5, bond: 1 }, fx_f: { hp: -6, php: -4, cond: 'burned' } },
      ],
      free: {
        attack: { skill: 'force', diff: 0.25, to: 'c6_dragon', s: `You roar and run at the nearest enemy, which is, as it happens, enormous. Voss flinches. It is a start.`, p: `You land a blow on Voss's guard.`, f: `The dragon's tail stops you cold.`, fx_s: { flag: 'first_strike' }, fx_f: { hp: -6 } },
        magic: { skill: 'magic', diff: 0.22, to: 'c6_dragon', s: `Light blooms in your palm, and strikes the dragon's eyes.`, p: `The spell glances off her scales.`, f: `The spell sputters out in the heat.`, fx_s: { flag: 'first_strike' }, fx_f: { cond: 'dazed' } },
        inspect: { skill: 'inspect', diff: 0.12, to: 'c6_dragon', s: `Under her jaw: a cracked scale, old and unhealed.`, p: `A seam, a patch, something.`, f: `Only scale and fire.`, fx_s: { flag: 'scale_weak' }, fx_f: {} },
        protect: { skill: 'protect', diff: 0.18, to: 'c6_dragon', s: `You place yourself in front of {partner.name}, and the first breath breaks on your shield.`, p: `The breath clips you.`, f: `The breath takes you both.`, fx_s: { bond: 1, flag: 'ready_together' }, fx_p: { hp: -5, bond: 1 }, fx_f: { hp: -6, php: -4, cond: 'burned' } },
      },
    },

    {
      id: 'c6_dragon', ch: 6, bg: 'lair', mus: 'boss', title: 'The Cinder-Mother Wakes', sfx: 'roar',
      text: `Auroth is a mountain with a heartbeat. Every wingbeat flattens the gold, every breath turns the air to a blast-furnace. Her eyes, ash-white, find you across the floor, and Voss's voice drives her on: 'Burn them. *Burn them.*'

{partner.name} sets {partner.their} feet beside yours. {if:flag:ready_together}You do not need to look at each other to know what the other will do.{else}'Together,' {partner.they} breathe{partner.s}, and you both move.{/if}`,
      combat: {
        enemies: [{ type: 'auroth', frac: 0.9, when: 'flag:first_strike' }, { type: 'auroth', when: '!flag:first_strike' }],
        stopAt: 0.5, mus: 'boss',
        tactic: [
          { when: 'p.build:titanic', label: `{partner.name} seizes a foreclaw and hauls the dragon's head down to where you can reach it.`, skill: 'force', diff: 0.12, one: true, dmg: [26, 36], stun: true, sfx: 'crit', s: `{partner.name} gets both arms around a claw as thick as a tree, plants {partner.their} feet, and *heaves*. Auroth's great head comes down with a roar of astonishment, straight into the line of your blow.`, p: `{partner.name} drags the claw sideways. It is not much, but nobody has done it to her in six centuries.`, f: `The claw rips free, and {partner.name} lands on {partner.their} back with a boom.` },
          { when: 'flag:scale_weak', label: `Strike the cracked scale beneath her jaw.`, skill: 'force', diff: 0.12, mods: [['class:ranger', 0.05], ['class:rogue', 0.05]], one: true, dmg: [30, 42], stun: true, sfx: 'crit', s: `Your blow finds the old wound exactly. Auroth shrieks, a sound like a hundred bells cracking, and rears back, stunned.`, p: `You clip the seam, and she snarls, hurt.`, f: `She twists away at the last instant.` },
          { label: `Raise the shards high. Their light makes her flinch.`, skill: 'magic', diff: 0.2, one: true, dmg: [16, 24], stun: true, sfx: 'spell', s: `The three shards blaze in your pack and the cavern floods with sunrise. Auroth recoils, shielding her eyes with a wing.`, p: `The light flares, and flickers. She hesitates.`, f: `The light gutters out in the heat.` },
        ],
        win: 'c6_speaks', lose: 'c6_dragon_lost', loseCond: 'burned',
        winText: `Auroth rears back, a wall of scale and fury, and then the shards in your pack flare like three small suns. The dragon halts, mid-roar. The ash-white leaves her eyes like frost off a window. For the first time in six hundred years, the Cinder-Mother sees clearly.

Voss screams, 'Do not stop!' and the Crown on his brow *tightens*.`,
        winFx: { flag: 'dragon_won', log: `Fought Auroth to a standstill, and the shards broke the Crown's hold on her.` },
        loseText: `Fire. White, enormous, endless. The world goes out like a snuffed lamp.`,
      },
    },

    {
      id: 'c6_dragon_lost', ch: 6, bg: 'lair', mus: 'sad', title: 'The Light in the Pack',
      text: `You wake, though you cannot say after how long, on the cavern floor with ash in your teeth. The fire never finished with you. At the last, the three shards in your pack blazed like three small suns, and the dragon recoiled, and stopped.

Above you, Auroth's eyes are clear. {partner.name} is crouched beside you, singed and shaking. Somewhere behind the dragon, Voss is screaming at the Crown.`,
      a: { label: `Stand up.`, to: 'c6_speaks', s: `You stand. Everything hurts. Everything is still there.` },
      b: { label: `Find {partner.name}'s hand.`, to: 'c6_speaks', s: `{partner.name}'s fingers lock around yours, tight. 'Don't do that again,' {partner.they} say{partner.s}.`, fx: { bond: 1 } },
      c: [
        { when: 'class:cleric|bg:acolyte', label: `Heal the worst of the burns before you do anything else.`, to: 'c6_speaks', s: `Warmth pours into your ribs, and {partner.name}'s. The worst of the pain, at least, unclenches.`, fx: { hp: 10, php: 8, cure: true } },
        { label: `Drink a mouthful of water, and wait for your head to clear.`, to: 'c6_speaks', s: `Cold water. It does very little, and very much.`, fx: { hp: 3 } },
      ],
    },

    {
      id: 'c6_speaks', ch: 6, bg: 'lair', mus: 'sad', title: 'The Lullaby',
      onEnter: { hp: 18, php: 18, mp: 12 },
      text: `The shard-light washes over you both, mending a little of what the fire undid.

'*Lamplighter-kin.*' The voice is not heard so much as felt, in the stones, in the bones of your teeth. Auroth's great head lowers until one amber eye fills half the cavern. 'You carry my lullaby.'

Voss staggers; the Crown on his brow blazes. 'Be *still*!' and the dragon trembles, bound and unbound at once.

'Six hundred years ago,' she says, slowly, each word costing her, 'a queen made a bargain with me. I would sleep, and guard her people; she would keep the flame. We kept faith, she and I. Her children did not. The Lamp is dying. When it dies, I wake, and the Crown, which was made for a better purpose, compels me. I will burn what I love.' {if:flag:knows_pact}It matches everything you have learned: the clause, the inscription, Tamsin's reluctant honesty.{else}It lands like a stone in still water. The Lamp was never a prison.{/if}

'You can end this three ways. Light the Lamp, and I will sleep again, and keep faith as I swore to. Break me, and the Lamp stays dead, and the Crown dies with me. Or take the Crown from that man's head, and bind me yourself.' Her eye does not leave you. 'I would rather die.'`,
      a: [
        { when: 'trait:honorable|trait:kind', label: `Promise her, aloud, that you will keep faith as the Lamplighters did.`, to: 'c6_voss', s: `'I will,' you say, and your voice carries to the back of the cavern. 'I swear it on the Lamp.' Auroth closes her eyes, slowly, as if a very old weight has been lifted. 'Then I will hold on,' she says. 'Go.'`, fx: { flag: 'promised_auroth', bond: 1, log: `Promised Auroth aloud that you would keep faith.` } },
        { label: `Ask her if she can resist the Crown a little longer.`, skill: 'persuade', diff: 0.15, mods: [['flag:knows_free_ending', 0.1], ['flag:quill_blessing', 0.06]], to: 'c6_voss',
          s: `Auroth shudders, and nods, once. 'Not long. But for you, a little.' Something in her eyes holds.`, p: `Auroth hesitates, trembling. 'A moment,' she says. 'No more.'`, f: `'I cannot,' she whispers. 'I am sorry.'`, fx_s: { flag: 'promised_auroth' }, fx_f: {} },
      ],
      b: { label: `Ask {partner.name} what {partner.they} think.`, to: 'c6_voss',
        s: `{partner.name} looks at the dragon for a long time. {if:p.trait:kind|p.trait:cheerful}'Light the Lamp,' {partner.they} say{partner.s}, quietly. 'She is not the monster. He is.'{elif:p.trait:hotheaded|p.trait:reckless}'Break the thing that's hurting her,' {partner.they} growl{partner.s}, meaning the Crown, and Voss.{elif:p.trait:cunning|p.trait:curious}'Whatever we do, we do it knowing exactly what it costs,' {partner.they} say{partner.s}. 'No one gets a free ending.'{else}'Whatever you choose,' {partner.they} say{partner.s}, 'I'm with you.'{/if} Their hand finds yours.`, fx: { bond: 1 } },
      c: { label: `Look to Voss. The Crown is what binds her. End it.`, to: 'c6_voss', s: `You turn on him, and for a heartbeat, so does the whole cavern.` },
      free: {
        persuade: { skill: 'persuade', diff: 0.15, mods: [['flag:knows_free_ending', 0.1]], to: 'c6_voss', s: `You tell Auroth what you have come to do. She listens, and something in her eyes steadies.`, p: `She listens, though the Crown is loud in her.`, f: `She cannot hear you through the Crown.`, fx_s: { flag: 'promised_auroth' }, fx_f: {} },
        inspect: { skill: 'inspect', diff: 0.1, to: 'c6_voss', s: `You study the Crown on Voss's brow, a ring of dull iron with a dozen hairline seams. They glow when she resists.`, p: `You see cracks in the Crown.`, f: `Iron. Heat. Nothing more.`, fx_s: { flag: 'crown_seams' }, fx_f: {} },
        attack: { to: 'c6_voss', s: `You turn on Voss, weapon raised, and the cavern turns with you.` },
        heal: { skill: 'heal', diff: 0.2, to: 'c6_voss', s: `You lay a hand on the great scales of her flank and call on every kindness you know. She shudders, and draws a longer breath.`, p: `She breathes a little more easily.`, f: `Her scales are too hot to touch.`, fx_s: { flag: 'promised_auroth', bond: 1 }, fx_f: { hp: -3 } },
      },
    },

    {
      id: 'c6_voss', ch: 6, bg: 'lair', mus: 'boss', title: 'The Seneschal', sfx: 'clash',
      text: `Voss tears the veil from his face. {if:flag:tempted_by_voss}'You wanted it,' he says, looking straight at you. 'I could see. Do not pretend you did not.' It is a barb, and it lands, because it is not entirely false.{else}'You do not understand what you have done,' he says, trembling with fury. 'I would have *saved* them.'{/if} The Crown blazes on his brow, and cinders swirl up around him like a living cloak.

Behind him, Auroth strains against the Crown's tether, and does not move.`,
      combat: {
        enemies: [{ type: 'voss' }],
        tactic: { label: `Strike the Crown from his brow.`, skill: 'ranged', diff: 0.2, mods: [['flag:crown_seams', 0.1], ['class:ranger', 0.04], ['class:rogue', 0.04]], one: true, dmg: [22, 30], stun: true, sfx: 'crit', s: `Your blow lands squarely on the Crown, and it shrieks like glass. Voss reels, clutching at his brow. His guard is wide open.`, p: `You clip the Crown, and a hairline crack races along the iron.`, f: `Voss's ash-cloak turns the blow.` },
        win: 'c6_fear', lose: 'c6_voss_lost', loseCond: 'burned',
        winText: `Voss goes to one knee. The Crown slides from his cracked brow and rings on the gold, and the dragon draws a breath that shakes the cavern. 'It was never about the Lamp,' he whispers, almost to himself, and then he crumbles, slowly, into ash, and the ash drifts away on the hot wind. At his throat, the third shard rolls free.`,
        winFx: { item: 'shard3', flag: 'voss_dead', log: `Defeated Seneschal Voss at the foot of the Lamp.` },
        loseText: `Voss's whip of ash takes you across the chest, and the cavern tilts. You hear {partner.name} shout. You hear the dragon roar. You hear nothing else.`,
      },
    },

    {
      id: 'c6_voss_lost', ch: 6, bg: 'lair', mus: 'sad', title: 'What the Dragon Would Not Do',
      onEnter: { item: 'shard3', flag: 'voss_dead' },
      text: `You come to beneath a gold-hill with your ears ringing. Voss stands over you, the Crown blazing, raising a hand of cinders for the killing stroke. And Auroth moves.

She does it slowly, as if through deep water, shaking, every muscle fighting the Crown: one great sweep of her tail. Voss goes off the dais and into the molten river without a sound. A thread of ash lifts from the lava, and is gone. The Crown, cracked, rolls to your feet. {partner.name}, bleeding, is already pulling you upright. The third shard glints in the gold where Voss fell.

'*Even bound,*' says Auroth, in a voice like distant thunder, 'I would not let him kill the one who carried my lullaby.'`,
      a: { label: `Get up, and pick up the shard.`, to: 'c6_fear', s: `The third shard is hot and heavy and impossibly bright. All three, at last, in your pack.` },
      b: { label: `Look at {partner.name}.`, to: 'c6_fear', s: `{partner.name} is breathing hard, eyes huge. 'We nearly lost,' {partner.they} whisper{partner.s}. 'We nearly lost *you*.'`, fx: { bond: 1 } },
      c: { label: `Thank Auroth, aloud.`, to: 'c6_fear', s: `The dragon dips her great head, a mountain bowing. 'It is I who thank you,' she says. 'Now finish what you started.'`, fx: { flag: 'promised_auroth' } },
    },

    {
      id: 'c6_fear', ch: 6, bg: 'lair', mus: 'sad', title: 'What She Smells on You',
      onEnter: { hp: 28, php: 28, mp: 30, cure: true },
      text: `The cavern is very quiet. Auroth lowers her head, and her breath is a warm wind that closes the worst of your wounds. 'I smell it on you,' she says, not unkindly. 'The thing you are most afraid of. Fear is how the Crown held me. It finds the loose thread in a heart and pulls. Tell me, small one: what does it pull in you?'

{if:fear:fire}The heat stops being heat and becomes every fire you ever feared: the one in your dreams, the one in your past, the one in the dragon's throat.{elif:fear:darkness}The Lamp's tiny flame gutters, and the dark leans in from every direction, patient, familiar.{elif:fear:water}The molten river becomes, in your mind, a flood. Black water closes over your head, and you cannot breathe.{elif:fear:heights}The ledge beneath you is suddenly very narrow, and the drop beyond it very far.{elif:fear:alone}Everyone you love is suddenly, silently gone. The cavern is endless, empty, and so very quiet.{elif:fear:betrayal}Every smile you have ever trusted turns, one by one, into a stranger's.{elif:fear:undead}The gold-hills seem to stir. Old crowns lift on old, dead faces.{else}You see yourself arriving too late, as you always fear, the Lamp going out beneath your hand, and everyone you love along with it.{/if}`,
      a: { label: `Face it. Name it out loud.`, skill: 'endure', diff: 0.2, mods: [['flag:quill_blessing', 0.08], ['flag:warm_memory', 0.08], ['flag:shared_motive', 0.05], ['item:charm', 0.05], ['flag:ready_together', 0.05]], to: 'c6_choice',
        s: `'{player.Fear},' you say aloud, and it is only a word, a very small word, in a very large cavern. The fear does not vanish, but it shrinks to fit the room.`, p: `You name it. It trembles in you, but you hold your ground.`, f: `You try to say it, and cannot. {partner.name} says it for you, quietly, and the fear loosens.`,
        fx_s: { flag: 'fear_conquered', bond: 1, log: `Named your fear of {player.fear} aloud in front of the dragon.` }, fx_p: { flag: 'fear_conquered' }, fx_f: { bond: 1, cond: 'shaken' } },
      b: { label: `Reach for {partner.name}, and let {partner.them} hold the other end of it.`, to: 'c6_choice', s: `You say nothing. You simply take {partner.their} hand, and {partner.name} holds on so hard that your fingers go white, and you realise the fear has nowhere to stand, with the two of you in the way.`, fx: { bond: 2, flag: 'fear_shared' } },
      c: [
        { when: 'mot:protect|mot:redemption|mot:justice|mot:freedom|mot:knowledge', label: `Remember why you came: to {player.motivation}.`, skill: 'endure', diff: 0.15, mods: [['flag:shared_motive', 0.08]], to: 'c6_choice',
          s: `'I came here to {player.motivation},' you say, and it steadies you like a hand between the shoulder-blades. The fear is still there. It is no longer in charge.`, p: `You hold the thought, and the fear loosens.`, f: `The thought flickers. {partner.name} puts a steadying hand on your arm.`, fx_s: { flag: 'fear_conquered', bond: 1 }, fx_p: { flag: 'fear_conquered' }, fx_f: { bond: 1 } },
        { label: `Look at the Lamp, and walk toward it.`, skill: 'endure', diff: 0.2, to: 'c6_choice', s: `Step. Step. Step. The flame is very small, and very warm, and each step makes it bigger.`, p: `You walk, shaking. You reach it.`, f: `You stumble, and {partner.name} catches you before you fall.`, fx_s: { flag: 'fear_conquered' }, fx_p: { flag: 'fear_conquered' }, fx_f: { bond: 1 } },
      ],
    },

    {
      id: 'c6_choice', ch: 6, bg: 'lair', mus: 'sad', title: 'Three Doors',
      text: `The cavern is almost still. Voss is a scatter of ash. The Hollow Crown lies on the gold, cracked but humming. Auroth has settled, wings folded like a mountain's shadow, and watches you with amber eyes. The Lamp's flame is a bead of orange no bigger than a seed. You have three shards in your pack, and one chance.

{partner.name} stands beside you, and {partner.their} hand brushes yours. {if:flag:highcairn_held}Through the glass door, far below, the beacon of Highcairn still burns.{/if} {if:flag:promised_tamsin}You promised Tamsin.{/if} {if:flag:promised_auroth}You promised Auroth, aloud.{/if}

{if:flaw:proud}Your pride insists you could wear the Crown and remain yourself.{elif:flaw:greedy}Behind you the gold-hills glitter. You do not look. You do not look *quite* hard enough.{elif:flaw:stubborn}Your stubbornness has already decided, and is waiting for you to catch up.{elif:flaw:distrustful}You do not trust the dragon. You do not trust the Lamp. You trust, with some effort, {partner.name}.{elif:flaw:secretive}There are things you have never told {partner.name}. This room feels like the place for them.{elif:flaw:vengeful}Vengeance whispers that she is a dragon, and dragons have burned worse than you.{elif:flaw:vain}Vanity imagines the statues and the songs, and is not entirely quiet.{else}Your trusting heart is the part of you most likely to be right, and most likely to be broken.{/if}

{if:mot:glory}The songs would call you dragon-slayer, if you chose it.{elif:mot:protect}Every instinct you have says: do whatever keeps them all safe.{elif:mot:revenge}The score you came to settle is settled. What do you do with the rest of the day?{elif:mot:knowledge}All the answers are here, if you choose well.{else}The shape of your whole life is in this room.{/if}`,
      a: [
        { when: 'bond<5', label: `Ask {partner.name} to stand with you at the Lamp. {partner.Their} silence is an answer.`, to: 'end_parting',
          s: `{partner.name} looks at the Lamp, and then at you, and shakes {partner.their} head, very slowly. 'I can't,' {partner.they} say{partner.s}. 'Not like this. I'm sorry.'`, fx: { flag: 'partner_refused' } },
        { when: 'class:cleric|bg:acolyte', label: `Kneel at the basin and speak the Lamplighters' rite, with {partner.name}'s hand in yours.`, skill: 'heal', diff: 0.12, mods: RELIGHT_MODS, ...RELIGHT_ROUTE,
          s: `The old words rise, and the shards answer. One by one, they catch.`, p: `The words come, and the shards catch, though not all at once.`, f: `The words stumble, and the shards sulk.`, fx_f: {} },
        { when: 'class:bard', label: `Sing the lullaby. You have heard it enough times now to know the tune.`, skill: 'persuade', diff: 0.12, mods: RELIGHT_MODS, ...RELIGHT_ROUTE,
          s: `You sing, and the cavern listens. {partner.name} finds the harmony without being asked. The shards catch, one by one.`, p: `You sing, and the shards catch, though not all at once.`, f: `Your voice cracks in the heat. The shards flicker.`, fx_f: {} },
        { label: `Place the three shards in the basin, and relight the Lamp, together.`, skill: 'heal', diff: 0.15, mods: RELIGHT_MODS, ...RELIGHT_ROUTE,
          s: `One shard, two, three. The flame leans toward them like a flower toward the sun. {partner.name}'s hand closes over yours on the last.`, p: `You place the shards. They catch, slowly, after a long, anxious silence.`, f: `You place the shards. They flicker, and almost go out.`, fx_f: {} },
      ],
      b: [
        { when: 'trait:hotheaded|mot:revenge|mot:glory', label: `Finish the dragon. Let the songs say what they will.`, to: 'c6_slay', s: `You turn from the Lamp, and the cavern holds its breath. 'So,' says Auroth, softly, rising. 'Then it is that.'`, fx: { flag: 'chose_slay' } },
        { label: `Finish the dragon. The Lamp is nearly dead, and she is a danger to everyone.`, to: 'c6_slay', s: `You turn from the Lamp, and the cavern holds its breath. 'So,' says Auroth, softly, rising. 'Then it is that.'`, fx: { flag: 'chose_slay' } },
      ],
      c: [
        { when: 'flag:tempted_by_voss', label: `Take up the Hollow Crown. You knew you would.`, to: 'end_crown', s: `The iron is warm in your hands, and your fingers know the shape of it already.`, fx: { flag: 'took_crown' } },
        { when: 'mot:justice|mot:protect', label: `Take up the Crown, and use it *well*.`, to: 'end_crown', s: `Somebody has to hold this. Better someone who knows what it costs.`, fx: { flag: 'took_crown' } },
        { label: `Take up the Hollow Crown.`, to: 'end_crown', s: `The iron is warm in your hands. It hums, softly, like a thing that has been waiting.`, fx: { flag: 'took_crown' } },
      ],
      free: {
        persuade: { skill: 'persuade', diff: 0.2, mods: [['flag:promised_auroth', 0.15], ['flag:knows_free_ending', 0.1], ['bond>=10', 0.08]], to: 'end_embers', to_s: [['bond>=10', 'end_dawn'], ['', 'end_embers']], to_f: 'end_embers', s: `You speak to Auroth, plainly, as one keeper of an oath to another, and she listens.`, p: `You speak, and she listens, though the Crown's whisper is still in her.`, f: `You speak, and the Crown is louder.`, fx_f: {} },
        heal: { skill: 'heal', diff: 0.15, mods: RELIGHT_MODS, ...RELIGHT_ROUTE, s: `You place the shards, one by one, and the flame leans toward them.`, p: `You place the shards, and they catch, slowly.`, f: `You place the shards. They flicker.`, fx_f: {} },
        magic: { skill: 'magic', diff: 0.15, mods: RELIGHT_MODS, ...RELIGHT_ROUTE, s: `You call on the shards' light, and the flame answers.`, p: `The flame answers, slowly.`, f: `The flame flickers.`, fx_f: {} },
        attack: { to: 'c6_slay', s: `You turn on the dragon, and she rises to meet you.`, fx: { flag: 'chose_slay' } },
        inspect: { to: 'c6_choice', s: `You study the Lamp, and the basin, and the old Lamplighter script on its rim: *Kept faith, kept the flame.* It is not a spell. It is a promise, and promises need two people.`, fx: { flag: 'knows_free_ending' } },
      },
    },

    {
      id: 'c6_slay', ch: 6, bg: 'lair', mus: 'boss', title: 'The Last Blow', sfx: 'roar',
      text: `Auroth rises, mountain-sized, and does not once try to flee. She fights, because even the oldest oath does not ask you to die for nothing, and because the Crown still hums on the gold behind her. Her voice rolls through the cavern. 'I kept faith,' she says. 'I kept it for six hundred years. Make it count.'

{partner.name} draws a long, uneven breath. {if:flag:left_partner}{partner.They} {partner.has} not forgiven you yet. {partner.They} {partner.is} here anyway.{else}'Whatever you choose,' {partner.they} say{partner.s}, 'I'm with you.'{/if}`,
      combat: {
        enemies: [{ type: 'auroth', frac: 0.5 }],
        tactic: { when: 'item:silvered|flag:scale_weak', label: `Drive your blade through the cracked scale at her throat.`, skill: 'force', diff: 0.15, one: true, dmg: [32, 44], stun: true, sfx: 'crit', s: `The blade bites to the hilt. Auroth's roar goes on and on, and the mountain shakes.`, p: `The blade finds the seam, and bites.`, f: `She shifts, and the seam is gone.` },
        win: 'end_slayer', lose: 'c6_slay_lost', loseCond: 'burned',
        winText: `The last blow lands. Auroth settles like a mountain settling, and her clear eyes find yours. 'I kept faith,' she says. Then the light in her goes out, slowly, and the last bead of the Lamp goes out with it.`,
        winFx: { flag: 'slew_auroth', log: `Slew Auroth, the Cinder-Mother.` },
        loseText: `She does not strike you down. She lowers her head, and the cavern fills with white fire, and then, very gently, with nothing at all.`,
      },
    },

    {
      id: 'c6_slay_lost', ch: 6, bg: 'lair', mus: 'sad', title: 'Choose Again', rest: true,
      text: `You wake in the dark, a long time later. Auroth has not killed you. She sits at the edge of the Lamp-light with her great head on her claws, and her eyes are not angry. They are tired.

'Child,' she says, very gently. 'Choose again.'`,
      a: { label: `Stand, shaking, and look at the Lamp.`, to: 'c6_choice', s: `The little flame is still there. It is smaller than before.` },
      b: { label: `Look at {partner.name}.`, to: 'c6_choice', s: `{partner.name} is bruised, and shaking, and not looking away. 'I'd follow you anywhere,' {partner.they} whisper{partner.s}. 'Just. Not into that. Not again.'`, fx: { bond: -1 } },
      c: { label: `Say nothing. Bow your head to her.`, to: 'c6_choice', s: `Auroth inclines her great head. It is not forgiveness. It is something like patience.`, fx: { flag: 'promised_auroth' } },
    },

    /* ============================ ENDINGS ============================ */
    {
      id: 'end_dawn', ch: 6, bg: 'mountains', mus: 'victory', title: 'The Lamp Relit', ending: { id: 'dawn', title: 'The Lamp Relit', tone: 'victory' },
      text: `You place the three shards in the basin, one by one. They do not so much burn as *remember*. Gold light climbs the cavern walls, turning the molten river amber and the gold-hills to honey, and the whole vast room to the inside of a lantern. Auroth lowers her head and begins, very softly, to hum. It is a lullaby, and you know it, from somewhere deeper than memory.

{if:flag:promised_auroth}'You kept your word,' she says. 'Few do.'{else}'You came back,' she says. 'None of them ever did.'{/if} Her eyes close. The ash falls from her scales like snow, and she is only a mountain, sleeping. The Hollow Crown, cracked down its length, dissolves into dust on the wind.

{if:rel:romantic}{partner.name} looks at you the way {partner.they} did on a rainy night in a tavern, a hundred years ago, last month, and you know exactly what the next forty years will look like. They will be loud, and cluttered, and warm.{elif:rel:sibling}'You're insufferable,' says {partner.name}, 'and I'd have followed you anywhere.' You elbow {partner.them}, and neither of you lets go.{elif:rel:sworn}'Sworn,' says {partner.name}, quietly. 'Always.' It is the oldest word you share, and the truest.{else}'Best idea you ever had,' says {partner.name}, 'and I have heard some bad ones.'{/if}

{partner.name} still brings up *{partner.sharedMemory}* whenever you claim to be too tired for anything. It works every time. {if:p.build:titanic}{partner.name} personally widens the Lamp-house door-frames, and nobody argues.{/if}

**Epilogue.** A portrait hangs in the new Lamp-house: you, *{player.look}*, beside {partner.name}, *{partner.look}*. Beneath it, in a line you did not approve: *the two who once {partner.met}.* {if:flag:highcairn_held}Highcairn still stands. {elif:flag:wall_held}Highcairn was battered, and is mending. {else}Highcairn burned, and is being rebuilt. {/if}{if:flag:promised_tamsin}Tamsin Ketterick kept her door shut for three days, and is not above saying she told you so.{else}The Warden's banner, newly dyed, hangs once more in her hall.{/if} {if:flag:corvin_ally}Corvin Lark is rumoured to be running the best tavern in Veldmere. He swears he is retired. He is lying, and it shows in the lock on his cellar door.{/if} {if:flag:quill_farewell}Somewhere in the Underhalls, a lamp that was dark for a century burns again. Quill's echo is a little more solid, and has opinions about the archive.{/if}

{if:mot:protect}You did what you set out to do: you kept them safe, and you go on doing it, quietly, at the Lamp's gate.{elif:mot:glory}They do sing about you, though it is *The Lamplighters Return* and not *The Dragonslayer*, and you find, to your surprise, that you prefer it.{elif:mot:wealth}You are not rich. You are, however, never going to be hungry again, and the roof of the new Lamp-house is yours.{elif:mot:knowledge}Auroth, awake once a century to tend the flame, answers questions. You have a great many.{elif:mot:redemption}The old mistake is still there. But it is smaller now, next to the light.{elif:mot:justice}The Ashen Hand's remnants answer to the new Lamplighters' courts. It is slow, careful justice, and it lasts.{elif:mot:freedom}You answer to no master. You answer, instead, to a flame, and find that you chose it.{else}The old score is settled, in a way you did not expect, and you slept for two days after.{/if} {if:flag:fear_conquered}You never fear {player.fear} quite the way you did, after that night.{/if} {if:age:elder}You are old by then, and the youngest Lamplighters still cannot keep up with you on the stair.{elif:age:young}You have a very long life of tending a flame ahead of you and, for once, you are looking forward to it.{/if}

*The Lamp burns. The dragon sleeps. And two friends, or more than friends, walk down the mountain together into the morning.*`,
    },

    {
      id: 'end_embers', ch: 6, bg: 'mountains', mus: 'sad', title: 'Embers Remain', ending: { id: 'embers', title: 'Embers Remain', tone: 'sad' },
      text: `The shards catch, slowly, grudgingly, like cold hands finding warmth. The flame in the basin grows from a seed to a spark to a small, steady flame. It is not the Lamp it was. But it burns.

'It will need tending,' says Auroth, closing her eyes. The ash falls from her like snow. 'Every night, forever. A flame kept by one hand will gutter. A flame kept by two... will do.' The Hollow Crown, cracked down its length, rolls from the gold into the river of fire and is gone.

{if:rel:romantic}{partner.name} lets out a long, shaky breath, and rests {partner.their} forehead on yours. 'We did it,' {partner.they} whisper{partner.s}. 'Mostly.' The 'mostly' sits between you, small and bright and unspoken.{elif:rel:sibling}'We did it,' says {partner.name}. 'Mostly.' You both look at the flame, which is a good deal smaller than you hoped.{elif:rel:sworn}'Sworn,' says {partner.name}, and the word is steadier than {partner.their} voice.{else}'We did it,' says {partner.name}. 'Mostly. I will take mostly.'{/if}

**Epilogue.** The Lamplighters are reborn that winter: a handful of tired volunteers in grey and gold at Highcairn. {if:flag:highcairn_held}Tamsin Ketterick takes the first oath, and administers the second.{else}The new Warden is young, and frightened, and exactly the right age.{/if} You and {partner.name} tend the flame in rotation, one a week, for forty years. On the coldest nights you tell each other the story of *{partner.sharedMemory}*, to stay awake, and it gets better every time. {if:p.build:titanic}{partner.name} carries the winter's firewood up the mountain alone, two stacks at a time, and refuses to be thanked.{/if} {if:flag:left_partner}You and {partner.name} are never quite as close as you were before the siege. You are never very far.{elif:flag:confessed}You and {partner.name} are, in the end, exactly what you said you would be in a blizzard, once.{else}Some days the work is dull, and some days it is the best thing you have ever done, and on the very best days, you do it together.{/if} {if:flag:corvin_ally}Corvin visits at Midsummer, with stories, and very good wine.{/if}

{if:mot:protect}It is not the ending you wanted. But the flame burns, and the folk below sleep, and that was the thing you swore to.{elif:mot:glory}No one sings about the keepers. You find, with some surprise, that you do not mind.{elif:mot:revenge}The old score is settled. It was never going to feel the way you thought.{else}It is not what you expected. It is something. It is enough.{/if}

*The embers remain. So do you.*`,
    },

    {
      id: 'end_slayer', ch: 6, bg: 'mountains', mus: 'victory', title: 'The Dragonslayer', ending: { id: 'slayer', title: 'The Dragonslayer', tone: 'victory' },
      text: `The cavern is very quiet. The last bead of the Lamp has gone out, and the first cold wind you have felt in a month drifts through the black glass door. The Hollow Crown, with nothing left to command, lies on the gold, humming itself to silence. Without the Lamp, without the dragon, the mountain is only a mountain.

{partner.name} stands beside you, silent. {if:bond>=12}{partner.They} take{partner.s} your hand anyway, and say nothing, and that is almost enough.{elif:bond>=7}{partner.They} stand{partner.s} close, but not touching. There is a distance between you that was not there on the stair.{else}{partner.They} stand{partner.s} apart from you, and do not look.{/if}

**Epilogue.** The songs come before you do. {if:build:muscular|build:broad}The sculptor of your statue does not have to exaggerate.{elif:build:slight|build:lean}The sculptor of your statue makes you twice as broad as you are. You let it stand.{/if} {if:p.build:titanic}The sculptor of {partner.name}'s statue simply gave up and carved a mountain.{/if} *The Dragonslayer of Cinderspire.* The Ashen Hand is broken; the realm is safe; and the first hard winter that comes down from the dead mountain is the longest anyone remembers. {if:flag:promised_auroth}You broke a promise, in that cavern. You will never be able to forget exactly whose.{/if} {if:flag:highcairn_held}Highcairn holds, and sends you a letter. It does not say *thank you*.{else}Highcairn, mending, sends you a letter. It does not say *thank you*.{/if} {if:flag:corvin_ally}Corvin drinks to your health, loudly, and does not quite meet your eye.{/if}

{if:mot:glory}They name streets for you, and statues, and the songs are very good. It is everything you wanted. It tastes of ash.{elif:mot:protect}You protected them. Winter is long, and you spend it building granaries, and wondering whether there was a way that did not need the dragon dead.{elif:mot:revenge}The score is settled. You feel nothing at all, and then everything, and then a long, quiet tiredness.{elif:mot:wealth}The reward is considerable. You count it every night, and do not enjoy it.{else}You did what you came to do. It does not feel like what you thought.{/if} {if:fear:alone}The thing you feared is not far off, in the quiet rooms of a statue's house.{/if}

*The Lamp is dark. The dragon is dead. And the songs, to your lasting surprise, are not very kind.*`,
    },

    {
      id: 'end_crown', ch: 6, bg: 'lair', mus: 'tension', title: 'The Hollow Crown', ending: { id: 'crown', title: 'The Hollow Crown', tone: 'dark' },
      text: `The iron is warm, and light, and wrong. It settles on your brow like it has always belonged there, and the whole world goes quiet and bright. Auroth's eyes meet yours, ash-white again, and she bows her great head. You feel it, her will, her sorrow, six hundred years of memory, folded into your own, like a letter in a pocket.

'I would rather die,' she says, in a voice that is no longer hers. She does not seem to mind that it is yours.

{if:bond>=11}{partner.name} does not run. {partner.They} kneel{partner.s}, with tears running down {partner.their} face, and say{partner.s} your name, once, as one says the name of someone drowning. You do not hear it properly.{elif:bond>=6}{partner.name} looks at you for a long, long moment, and then turns and walks, very slowly, toward the door. You think: *I could stop {partner.them}.* And you could.{else}{partner.name} is already gone. You did not notice {partner.them} go.{/if}

**Epilogue.** You rule well, at first. The roads are safe; the harvests are good; the Ashen Hand's remnants kneel, or are not. {if:flag:tempted_by_voss}Voss would have been proud. That is the worst of it.{/if} {if:fear:alone}Everyone in the realm obeys you. No one tells you the truth. The thing you feared has come, and it is wearing a crown.{elif:fear:betrayal}No one betrays you. No one dares. You find that you miss it.{elif:fear:failure}You cannot fail, with Auroth at your back. You never fail again. You are so very far from anything you wanted.{else}You are feared, and obeyed, and not once contradicted.{/if} {if:mot:protect}You protect everyone, completely. They are not allowed to leave.{elif:mot:freedom}You answer to no master, and have none to answer to, and the crown has taken the question away.{elif:mot:justice}Justice, in your realm, is perfect and swift and entirely yours.{else}You have what you wanted, in the end.{/if}

*Some nights, in the long hours, you hear a lullaby from beneath the mountain. You do not remember the words. You know, somehow, that you once did.*`,
    },

    {
      id: 'end_parting', ch: 6, bg: 'mountains', mus: 'sad', title: 'Two Roads', ending: { id: 'parting', title: 'Two Roads', tone: 'sad' },
      text: `The shards flicker in the basin, and will not catch. They need two hands, and two hearts, and you have, in this moment, only yours. {if:flag:partner_refused}{partner.name} has stepped back from the Lamp. {partner.They} {partner.has} not said a word.{else}The light gutters.{/if}

Auroth watches, ash-white fading from her eyes, and she does not rise. 'I am free of the Crown,' she says, to no one, quietly. 'I do not think I need the lullaby anymore. I do not think I can forgive it, but I do not want to burn what I love.' She turns her great head toward the dark, and settles. 'I will sleep. For a time. For as long as I remember kindness.' She does not say how long that will be.

The Lamp does not go out. It does not catch. It sits in its basin, a spark, a promise, a debt. {partner.name} looks at you for a long moment. {if:rel:romantic}'I love you,' {partner.they} say{partner.s}. 'I don't think that's enough. Not today.'{elif:rel:sibling}'You're my family,' says {partner.name}. 'That's not the same as being my friend. Not right now.'{elif:rel:sworn}'I swore to you,' says {partner.name}. 'I'm releasing myself from it. I'm sorry.'{else}'I don't think I know you,' {partner.name} says. 'Maybe I never did.'{/if}

**Epilogue.** You go down the mountain by one road, and {partner.name} by another. You will remember {partner.them} the way you first saw {partner.them}: *{partner.look}* You keep *{partner.sharedMemory}* in a pocket of your mind, and do not take it out. {if:flag:highcairn_held}Highcairn still stands, and will need keepers.{else}Highcairn, in its ruin, will need keepers.{/if} The Lamplighters are reborn that winter, slowly, because someone must do it. {if:flag:corvin_ally}Corvin comes with a letter from {partner.name}, three years on. It is short. It is kind. It says: *Maybe.*{else}A letter comes, in the third year, from {partner.name}. It says: *Maybe.*{/if}

{if:mot:protect}You still protect people. You do it alone, and it is not the same.{elif:mot:glory}The songs are about the mountain, and not about you. The mountain does not hold your hand.{elif:mot:revenge}The old score is settled. It brought you nothing at all.{else}You did what you came to do, in a way. You will go on trying to do it, in other ways, for a long time.{/if}

*A road can fork. A road can also bend back.*`,
    },
  ]);
})(typeof window !== 'undefined' ? window : globalThis);
