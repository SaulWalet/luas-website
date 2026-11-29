/* Chapter 4 — The Masque of Lanterns. Heist. Flaws, motivations, partner class, fears all matter here. */
(function (g) {
  'use strict';
  g.RPG.addScenes([
    {
      id: 'c4_gates', ch: 4, start: true, bg: 'city', mus: 'tavern', title: 'Veldmere at Midsummer',
      text: `Veldmere at Midsummer is a city that has set itself on fire on purpose. Paper lanterns by the thousand hang across every street. Masked revellers pour along the canals, and music spills from every window. {if:flag:quill_farewell}You carry Quill's last smile with you into the light, and it makes the noise easier to bear.{/if} It is the perfect cover, and the most dangerous place you have ever been. The Ashen Hand's grey cloth appears in the crowd more than once, always at the edge, always watching. {if:height:towering}You stand a head above the whole festival crowd. A mask will not make you anonymous.{elif:height:tall}You are taller than most of the crowd, and a mask only goes so far.{/if}

On a wall, in chalk: a green leaf and an arrow. Corvin's mark. {if:flag:corvin_beaten}He did say he might help, if asked nicely.{elif:flag:corvin_escaped}He knows you are coming. He has left a trail on purpose.{/if} {if:fear:betrayal}You wonder whether following it is wise. You wonder it quite a lot.{/if}`,
      a: { label: `Follow the chalk-marks.`, skill: 'inspect', diff: 0.08, to: 'c4_corvin',
        s: `Leaf after leaf, arrow after arrow, through back-alleys and under bridges. Nobody follows you. Nobody even looks.`, p: `You follow the marks, but a grey cloak lingers at the end of one alley.`, f: `You lose a mark under a revel of streamers. A grey-clad watcher falls in behind you.`, fx_p: { flag: 'tailed' }, fx_f: { flag: 'tailed' } },
      b: [
        { when: 'class:bard', label: `Haggle with a mask-maker in rhyme, and walk away with two masks.`, skill: 'persuade', diff: 0.05, to: 'c4_corvin',
          s: `The mask-maker is so delighted by your doggerel that she gives you the masks for nothing and a third for luck.`, p: `The masks cost you a little more than rhyme.`, f: `The mask-maker is unimpressed, and the masks are very expensive.`, fx_s: { item: 'mask', bond: 1 }, fx_p: { item: 'mask' }, fx_f: {} },
        { when: 'bg:noble|trait:charming', label: `Charm a mask-maker's stall into giving you the best pieces.`, skill: 'persuade', diff: 0.08, to: 'c4_corvin',
          s: `A smile, a compliment, the right coin at the right moment. Two masks of midnight silk are yours.`, p: `The mask-maker sells you adequate masks at an inadequate discount.`, f: `The mask-maker sees through the smile, and charges you triple.`, fx_s: { item: 'mask' }, fx_p: { item: 'mask' }, fx_f: {} },
        { label: `Buy masks from a stall. No one in Veldmere is faceless tonight.`, skill: 'persuade', diff: 0.15, to: 'c4_corvin',
          s: `Two plain black masks, fairly bought. It is all the disguise you need tonight.`, p: `A cheap mask. It will do.`, f: `Every good mask is sold. You settle for a papier-mâché cat.`, fx_s: { item: 'mask' }, fx_p: { item: 'mask' }, fx_f: {} },
      ],
      c: [
        { when: 'bg:hunter|class:ranger', label: `Find the watchers by their stillness.`, skill: 'inspect', diff: 0.1, to: 'c4_corvin',
          s: `In a river of motion, the still ones stand out like stones. You mark three, and weave a path that avoids all of them.`, p: `You spot two watchers, and miss a third.`, f: `You see only crowd.`, fx_s: { flag: 'clean_tail' }, fx_p: { flag: 'tailed' }, fx_f: { flag: 'tailed' } },
        { label: `Check the crowd for Ashen Hand watchers before you go any further.`, skill: 'inspect', diff: 0.15, to: 'c4_corvin',
          s: `You spot them. You lose them. You slip into an alley, unobserved.`, p: `You spot one, and lose him halfway.`, f: `A grey cloak peels off the wall as you pass.`, fx_s: { flag: 'clean_tail' }, fx_p: { flag: 'tailed' }, fx_f: { flag: 'tailed' } },
      ],
    },

    {
      id: 'c4_corvin', ch: 4, bg: 'city', mus: 'tavern', title: 'The Drowned Lantern',
      text: `The back room of the Drowned Lantern smells of lamp oil and hot cheese. Corvin Lark sits among the maps with his boots on a barrel, looking as though he has been expecting you for a week. {if:flag:corvin_beaten}He rubs his ribs theatrically. 'I hold no grudge,' he says. 'I hold several bruises.'{elif:flag:corvin_escaped}'No hard feelings about the roof,' he says. 'You almost had me.'{/if}

'The third shard sits in the Seneschal's chapel vault, under the palace, behind a lock, a warden and a ballroom full of the best people in Veldmere. Tonight is the Masque of Lanterns. Everyone is masked and nobody counts the guests.' He taps the map. 'Three ways in. Through the front door, as guests: you will need manners and masks. Over the roofs by the chapel bell-tower: you will need nerve. Or through the kitchens: you will need friends. Choose.' {if:flag:tailed}Behind you, a grey cloak passes the window. 'And choose quickly,' he adds.{/if}`,
      a: [
        { when: 'bg:noble', label: `Go in as guests. Your family name is a key all by itself.`, skill: 'persuade', diff: 0.05, to: 'c4_masque',
          s: `Corvin raises his glass. 'Of course it is.' By dusk your name is on the guest list, with a plus-one.`, p: `Your name opens most doors, and a forgery opens the rest.`, f: `Your family's name is known, and not in a good way. You are on the list, with a footman watching you.`, fx: { flag: 'route_guest' }, fx_f: { flag: 'watched' } },
        { label: `Go in through the front door, as guests.`, skill: 'persuade', diff: 0.15, mods: [['item:mask', 0.08], ['class:bard', 0.06], ['trait:charming', 0.05]], to: 'c4_masque',
          s: `Forged invitations, borrowed manners, and an astonishing amount of confidence. You glide into the palace unchallenged.`, p: `The invitations pass, but an usher's eyes follow you.`, f: `The usher frowns at the forgery. You are admitted, and followed.`, fx: { flag: 'route_guest' }, fx_f: { flag: 'watched' } },
      ],
      b: { label: `Climb the chapel bell-tower and go in over the roofs.`, skill: 'flee', diff: 0.2, mods: [['fear:heights', -0.12], ['item:rope', 0.08], ['class:rogue', 0.04], ['bg:orphan', 0.04]], to: 'c4_masque',
        s: `Hand over hand, shadow to shadow, you reach the bell-tower hatch with the whole city glowing beneath you.`, p: `You reach the hatch with a slip or two, and a sentry's cry far below.`, f: `You slip near the top. A bell rings, once, and every head in the courtyard turns.`,
        fx: { flag: 'route_roofs' }, fx_p: { hp: -2 }, fx_f: { hp: -4, flag: 'watched' } },
      c: [
        { when: 'bg:orphan|trait:kind|trait:cheerful', label: `Join the kitchen staff. You have always been better with people who work than people who rule.`, skill: 'persuade', diff: 0.05, to: 'c4_masque',
          s: `A word in the right ear, a shared joke, and a cook hands you an apron. By nightfall you are a trusted member of the kitchen, and {partner.name} is carrying a tray of figs.`, p: `The cooks accept you, but warily.`, f: `The head cook decides you are in the way.`, fx: { flag: 'route_kitchen' }, fx_s: { bond: 1 }, fx_f: { flag: 'watched' } },
        { label: `Go in through the kitchens. Servants know everything.`, skill: 'trick', diff: 0.12, to: 'c4_masque',
          s: `Borrowed aprons, a crate of lemons and the right swagger. The kitchen waves you through.`, p: `The kitchen accepts you, with a few too many questions.`, f: `A head cook is not fooled, and tells a guard.`, fx: { flag: 'route_kitchen' }, fx_f: { flag: 'watched' } },
      ],
    },

    {
      id: 'c4_masque', ch: 4, bg: 'castle', mus: 'explore', title: 'The Masque of Lanterns',
      text: `{if:flag:route_guest}The palace ballroom is a cathedral of light. Two thousand candles, a river of silk, an orchestra playing something like laughter made of violins. Every guest wears a mask, and every mask hides a smile that might be a knife.{elif:flag:route_roofs}You drop through the bell-tower hatch into a gallery above the ballroom: a cathedral of light below, a river of silk, an orchestra playing laughter made of violins. No one looks up.{else}The kitchens are a roaring cavern of steam and shouted orders. A cook presses a tray of sugared figs into your hands and points. 'Ballroom. Don't spill.' You push through a swinging door into a cathedral of light, silk and masks.{/if}

At the top of the stair stands a tall figure in a grey veil: Seneschal Voss. His head turns slowly, as if he can feel the shard in your pack like a second heartbeat. {if:flag:watched}He is already looking at you.{/if}

{if:rel:romantic}{partner.name} appears at your elbow in a mask the colour of dusk. 'Dance with me,' {partner.they} murmur{partner.s}. 'It's the best cover in the room, and I need an excuse.' {if:p.height:tall|p.height:towering}{partner.They} {partner.has} to stoop a little to say it in your ear.{elif:p.height:short}{partner.They} {partner.has} to stand on {partner.their} toes to say it in your ear.{/if}{elif:rel:sibling}{partner.name} appears at your elbow, mask askew, and whispers, 'If you laugh, I'll never speak to you again.'{else}{partner.name} appears at your elbow and murmurs, 'The chapel stair is behind the third pillar. We have about a song.'{/if}`,
      a: { label: `Slip away toward the chapel stair while the guests dance.`, skill: 'sneak', diff: 0.18, mods: [['flag:watched', -0.1], ['item:mask', 0.05], ['flag:clean_tail', 0.05], ['flag:tailed', -0.05], ['height:towering', -0.06], ['height:tall', -0.03], ['height:short', 0.03]], to: 'c4_vault',
        s: `A gap in the dancers, a swish of silk, and the stair door is behind you. Nobody noticed. Nobody ever does.`, p: `A servant sees you slip out. You hope he is not the gossiping kind.`, f: `A masked guard's hand falls on your shoulder. 'Wrong way,' he says. You talk your way free, but he remembers your face.`, fx_f: { flag: 'watched' } },
      b: [
        { when: 'rel:romantic', label: `Dance with {partner.name}, and let the dance carry you across the floor.`, skill: 'persuade', diff: 0.1, mods: [['trait:charming', 0.06]], to: 'c4_vault',
          s: `The dance is slow, close, and a great deal more honest than it needs to be. You turn through the crowd, and out of the doorway, and neither of you remembers exactly when.`, p: `You dance well enough, if not unnoticed.`, f: `You dance very badly. It is, at least, memorable.`, fx_s: { bond: 2, log: `Danced with {partner.name} at the Masque of Lanterns.` }, fx_p: { bond: 1 }, fx_f: { bond: 1, flag: 'watched' } },
        { when: 'class:bard', label: `Take the orchestra's lead: a song that draws every eye in the room.`, skill: 'persuade', diff: 0.1, to: 'c4_vault',
          s: `The orchestra yields; the room hushes. You sing, and two thousand guests watch you, which means nobody is watching the stair.`, p: `You sing, and most of the guests listen.`, f: `You sing, and unfortunately recognise Voss's gaze mid-chorus.`, fx_s: { flag: 'distracted' }, fx_p: { flag: 'distracted' }, fx_f: { flag: 'watched' } },
        { label: `Mingle. Gather the guards' rotation from gossip.`, skill: 'persuade', diff: 0.12, to: 'c4_vault',
          s: `Three glasses, three guests, three useful facts. You know exactly when the guards change.`, p: `You learn a little from the gossip, and a little more from the silences.`, f: `You learn the Seneschal's tailor is cheating on his wife. It is not useful.`, fx_s: { flag: 'know_rotation' }, fx_p: { flag: 'know_rotation' }, fx_f: {} },
      ],
      c: [
        { when: 'p.class:mage', label: `Let {partner.name} stage a harmless fountain of sparks while you slip away.`, skill: 'trick', diff: 0.12, to: 'c4_vault',
          s: `A chandelier erupts in rainbow sparks. Two thousand guests applaud. You are through the stair door before the second burst.`, p: `The sparks distract most of the room.`, f: `The sparks fizzle. A footman looks suspicious.`, fx_s: { flag: 'distracted', bond: 1 }, fx_p: { flag: 'distracted' }, fx_f: { flag: 'watched' } },
        { when: 'p.class:bard|p.trait:charming', label: `Let {partner.name} charm the guards at the chapel door.`, skill: 'persuade', diff: 0.12, to: 'c4_vault',
          s: `{partner.name} laughs, flirts and draws a clump of guards into a story so ridiculous that they forget why they were guarding anything.`, p: `{partner.name} keeps the guards busy for a minute.`, f: `The guards are polite, and immune.`, fx_s: { flag: 'distracted', bond: 1 }, fx_p: { flag: 'distracted' }, fx_f: { flag: 'watched' } },
        { when: 'p.class:fighter|p.trait:hotheaded|p.trait:reckless', label: `Let {partner.name} stage a very public, very loud misunderstanding with a footman.`, skill: 'trick', diff: 0.12, to: 'c4_vault',
          s: `A tray goes over, a voice goes up, and the whole room turns to enjoy the argument. You are gone.`, p: `The scene draws a crowd, and a few guards.`, f: `The scene draws the wrong kind of attention.`, fx_s: { flag: 'distracted', bond: 1 }, fx_p: { flag: 'distracted' }, fx_f: { flag: 'watched' } },
        { label: `Let {partner.name} knock over the punch fountain. It will cover a lot.`, skill: 'trick', diff: 0.12, to: 'c4_vault',
          s: `The punch fountain goes over with a thunderous splash, and the room, at once, is delighted. You glide out.`, p: `The fountain splashes half the room. The other half goes on dancing.`, f: `The fountain bounces. A guard looks at {partner.name}, and then at you.`, fx_s: { flag: 'distracted' }, fx_p: { flag: 'distracted' }, fx_f: { flag: 'watched' } },
      ],
      free: {
        persuade: { skill: 'persuade', diff: 0.15, to: 'c4_vault', s: `You charm your way across the room one conversation at a time, and no one notices where the last one ends.`, p: `You charm your way most of the way.`, f: `You charm the wrong person.`, fx_s: { flag: 'know_rotation' }, fx_f: { flag: 'watched' } },
        trick: { skill: 'trick', diff: 0.15, to: 'c4_vault', s: `A well-timed shout of 'Fire!' (a small one, in a bin) and the room is a stampede of silk. You are through the stair door.`, p: `The false alarm distracts most of them.`, f: `The alarm is a joke. A guard laughs, and then pauses.`, fx_s: { flag: 'distracted' }, fx_p: { flag: 'distracted' }, fx_f: { flag: 'watched' } },
        sneak: { skill: 'sneak', diff: 0.18, to: 'c4_vault', s: `You are a shadow among shadows, and the chapel door is open.`, p: `You are mostly a shadow.`, f: `You are mostly a person.`, fx_f: { flag: 'watched' } },
        magic: { skill: 'magic', diff: 0.15, to: 'c4_vault', s: `A subtle glamour settles over you. For a minute, you are one of the furniture.`, p: `The glamour holds for part of the walk.`, f: `The glamour slips.`, fx_s: { flag: 'distracted' }, fx_f: { flag: 'watched' } },
      },
    },

    {
      id: 'c4_vault', ch: 4, bg: 'dungeon', mus: 'tension', title: 'The Chapel Vault', sfx: 'door',
      text: `The chapel vault lies two floors under the ballroom: a round chamber of dark marble, silent as a held breath. In the centre, on a plinth ringed by three interlocking locks, rests the third shard, brighter than either of the others. {if:flaw:greedy}Around it, Voss's plunder from half the realm: gold in drifts, jewels in bowls. Your fingers itch.{/if} {if:fear:betrayal}Corvin slides down the stair rope behind you. You keep him in the corner of your eye.{else}Corvin drops down the stair rope behind you and lands like a cat.{/if}

One lock is a ring of keys, one is a riddle-dial, and one is a weighted plate. 'I could do this in my sleep,' Corvin murmurs. 'Naturally, I would rather not be asleep for it.'`,
      a: [
        { when: 'class:rogue|bg:orphan|item:lockpicks', label: `Work the locks yourself.`, skill: 'trick', diff: 0.15, mods: [['item:lockpicks', 0.08], ['flag:know_rotation', 0.05], ['flag:distracted', 0.05]], to: 'c4_golem', to_s: 'c4_voss',
          s: `The first ring yields, then the second, then the third with a sigh. The shard lifts free in perfect silence.`, p: `You pick two locks cleanly and force the third. The shard comes up with a click that echoes.`, f: `The third lock snaps. Somewhere in the walls, something old begins to wake.`,
          fx_s: { item: 'shard3', flag: 'vault_quiet' }, fx_f: {} },
        { label: `Try the locks, and see what Corvin can add.`, skill: 'trick', diff: 0.22, mods: [['item:lockpicks', 0.08], ['flag:know_rotation', 0.05], ['flag:distracted', 0.05], ['flag:corvin_rapport', 0.06]], to: 'c4_golem', to_s: 'c4_voss',
          s: `Between your fingers and Corvin's running commentary, the rings fall one by one. The shard lifts free in perfect silence.`, p: `The locks yield, one after another, and the last with a click that echoes.`, f: `The third lock snaps. Somewhere in the walls, something old begins to wake.`,
          fx_s: { item: 'shard3', flag: 'vault_quiet' }, fx_f: {} },
      ],
      b: [
        { when: 'class:mage', label: `Dissolve the locks with a precise spell.`, skill: 'magic', diff: 0.18, to: 'c4_golem', to_s: 'c4_voss',
          s: `The rings melt into silver tears, and the shard drifts into your palm, as if it had been waiting for you.`, p: `The locks melt, but the shard shrieks as it leaves its plinth.`, f: `The spell strikes a ward. The vault wakes up, angry.`,
          fx_s: { item: 'shard3', flag: 'vault_quiet' }, fx_f: { cond: 'dazed' } },
        { when: 'bg:scholar|trait:curious', label: `Solve the riddle-dial first. It is just logic.`, skill: 'inspect', diff: 0.15, to: 'c4_golem', to_s: 'c4_voss',
          s: `The riddle is a Lamplighter proverb in disguise. Three symbols, three turns, and the whole ring opens under your fingers like a flower.`, p: `The riddle yields, and Corvin handles the other two.`, f: `The riddle bites back. You pull the dial the wrong way, and the vault stirs.`,
          fx_s: { item: 'shard3', flag: 'vault_quiet' }, fx_p: { flag: 'vault_noisy' }, fx_f: {} },
        { when: 'class:cleric|bg:acolyte', label: `Say the old Lamplighter rite. The vault was built by them.`, skill: 'heal', diff: 0.18, to: 'c4_golem', to_s: 'c4_voss',
          s: `The words come, and the rings, which have not heard them in a century, turn gladly. The shard rises into your hand, warm as a living thing.`, p: `The rings turn slowly, grudgingly. The shard rises.`, f: `The vault knows a false note when it hears one.`,
          fx_s: { item: 'shard3', flag: 'vault_quiet' }, fx_f: {} },
        { when: 'height:short|build:slight', label: `Slip into the narrow ventilation shaft above the plinth, and lift the shard from above.`, skill: 'sneak', diff: 0.18, to: 'c4_golem', to_s: 'c4_voss',
          s: `The shaft was built for a child's shoulders. Yours fit, just. You hang above the plinth by your toes and lift the shard past three locks that never knew you were there.`, p: `You reach the shard, but the shaft hums when you take it.`, f: `You get stuck. Corvin pulls you out by the ankles. The vault is awake.`, fx_s: { item: 'shard3', flag: 'vault_quiet' }, fx_f: {} },
        { label: `Let Corvin do what he does best.`, skill: 'trick', diff: 0.12, to: 'c4_golem', to_s: 'c4_voss',
          s: `Corvin cracks his knuckles, grins, and goes to work. It takes forty seconds. He seems offended it was not longer.`, p: `Corvin gets two rings open and curses at the third.`, f: `The third ring defeats Corvin, for the first time in his life.`,
          fx_s: { item: 'shard3', flag: 'vault_quiet' }, fx_f: {} },
      ],
      c: [
        { when: 'flaw:greedy', label: `Fill your pack from the vault. The shard can wait one minute.`, to: 'c4_golem', s: `The silver, the rubies, the little gold lamps. You fill your pack, and then Corvin's, and the vault's low chime begins, softly, like an indrawn breath.`, fx: { item: ['potion', 'potion'], flag: 'looted_vault', bond: -1 } },
        { label: `Grab the shard and run. No time for finesse.`, skill: 'force', diff: 0.25, to: 'c4_golem', to_s: 'c4_voss',
          s: `Your hand closes on the shard, and the locks, astonished, forget to fire.`, p: `The locks fire, narrowly missing your hand.`, f: `The locks fire. Your hand is not quite fast enough.`,
          fx_s: { item: 'shard3', flag: 'vault_quiet' }, fx_f: { hp: -5 } },
      ],
    },

    {
      id: 'c4_golem', ch: 4, bg: 'dungeon', mus: 'combat', title: 'The Stone Warden', sfx: 'roar',
      text: `The shard lifts from its plinth with a sound like a sigh, and the vault answers. A section of the wall slides aside, and something enormous steps out: the Stone Warden, a guardian of black marble with lamp-fire burning behind its eyes. {if:flag:looted_vault}The weight of your stolen treasure suddenly feels like an accusation.{/if}

Corvin takes a long step back. 'That,' he says, 'was not in the plan.'`,
      combat: {
        enemies: [{ type: 'golem' }, { type: 'guard', when: 'flag:watched' }],
        tactic: [{ when: 'p.build:titanic', label: `{partner.name} lifts a whole slab of the vault wall and brings it down on the Warden.`, skill: 'force', diff: 0.08, one: true, dmg: [24, 34], stun: true, sfx: 'crit', s: `{partner.name} bellows, hauls a slab the size of a door out of the wall, and brings it down on the Stone Warden's head. The vault rings like a bell. Corvin, very quietly, says a prayer.`, p: `The slab lands on the Warden's shoulder, and it staggers.`, f: `The slab slips, and {partner.name} has to hop aside, swearing.` },
          { label: `Lure the Warden into the weighted plate.`, skill: 'trick', diff: 0.15, one: true, dmg: [14, 20], stun: true, s: `The Warden's foot comes down on the plate, and a hidden portcullis drops onto its shoulders with a boom that rattles your teeth.`, p: `The Warden stumbles on the plate, and the portcullis clips it.`, f: `The Warden steps over the plate with horrible grace.` }],
        win: 'c4_voss', lose: 'c4_golem_lost', loseCond: 'bruised',
        winText: `The Stone Warden grinds to a halt, one fist raised, the lamp-fire in its eyes guttering out. Corvin lets out a long breath. 'Right,' he says. 'We'll never speak of that again.' He has not stopped grinning.`,
        winFx: { item: 'shard3', log: `Felled the Stone Warden in the vault beneath Veldmere's palace.` },
        loseText: `A marble fist fills the world. Somewhere beneath the ringing, Corvin shouts something rude, and the shard slides across the floor, away from you, and out of reach.`,
        loseFx: { flag: 'voss_has_shard3' },
      },
    },

    {
      id: 'c4_golem_lost', ch: 4, bg: 'dungeon', mus: 'sad', title: 'Dragged Out',
      text: `You wake in the vault corridor with Corvin hauling you by the collar. A voice you do not know has called the Warden off: a soft, cultured voice, speaking in the dark above you. The shard is gone, carried upstairs on a velvet cushion.

'Don't look at me like that,' Corvin pants. 'I was holding the door.'`,
      a: { label: `Let Corvin help you up the stair.`, to: 'c4_voss', s: `He is lighter than he looks, and stronger. He does not complain.` },
      b: { label: `Look for {partner.name}.`, to: 'c4_voss', s: `{partner.name} is there, white-faced and unhurt, holding your pack. 'I grabbed everything I could,' {partner.they} say{partner.s}.`, fx: { bond: 1 } },
      c: { label: `Drag yourself up. Voss is not far.`, to: 'c4_voss', s: `Each step hurts. Each step is closer.` },
    },

    {
      id: 'c4_voss', ch: 4, bg: 'castle', mus: 'tension', title: 'The Seneschal',
      text: `The vault stair ends in the chapel, a high white room where a single candle burns before the altar of a dead order. Seneschal Ildreth Voss waits in the candle's circle, unhurried, gloved hands folded, grey veil hanging. {if:flag:voss_has_shard3}In his left hand, on a velvet cushion, glows the third shard.{else}He looks at the shard in your hand with an almost tender hunger.{/if}

'You have done admirably,' he says, in a soft, cultured voice. 'Three Lamplighter vaults in a month. I almost wish I had thought to recruit you.' On the altar behind him, on black velvet, lies a circlet of dull iron: the Hollow Crown. 'You have been told the Lamp is a prison, or a lullaby, or a promise. Lies the dead told themselves. There is a creature under that mountain with the power to unmake every war ever fought. The Crown would give that power a single, steady will. Join me. Or at least step aside.'

{if:mot:glory}The offer finds you where you are softest: glory, true glory, the songs, the statues.{elif:mot:wealth}He names a sum. It is a number you have never heard spoken aloud.{elif:mot:revenge}'Someone wronged you once,' he murmurs. 'With the dragon at my back, they would answer for it. All of them.'{elif:mot:knowledge}'Think what she knows,' he says softly. 'Six hundred years of it, in a single mind.'{elif:mot:protect}'No more wars,' he says. 'No more helpless dead. Is that not what you want?'{elif:mot:justice}'Justice,' he says, 'that actually arrives. Think of it.'{elif:mot:freedom}'No more masters,' he says. 'Not for you, not for anyone I rule.'{else}'You could undo whatever haunts you,' he says gently. 'Burn it from the world.'{/if}`,
      a: [
        { when: 'trait:honorable|trait:brave', label: `Refuse, plainly, in front of {partner.name}.`, to: 'c4_chase', s: `'No,' you say, and it comes out steadier than you feel. Voss sighs, softly, like a man whose tailor has failed him. 'Then you are an obstacle.' {partner.name}'s hand finds yours.`, fx: { flag: 'refused_voss', bond: 1, log: `Refused Seneschal Voss's offer to his face.` } },
        { label: `Refuse him.`, to: 'c4_chase', s: `'No,' you say. Voss sighs. 'Then you are an obstacle.'`, fx: { flag: 'refused_voss' } },
      ],
      b: { label: `Pretend to consider his offer, and look for the angle.`, skill: 'trick', diff: 0.22, mods: [['trait:cunning', 0.06], ['class:bard', 0.05], ['trait:honorable', -0.08]], to: 'c4_chase',
        s: `'Tell me more,' you say. He does, a little too pleased with himself. By the end you have learned his whole design: the Lamp's last flicker is the signal, the Crown goes on at the mountain's heart, and the dragon is to be broken like a horse. {partner.name} watches you, expressionless, and slowly begins to understand.`, p: `You learn some of his plan before he grows suspicious.`, f: `Voss tilts his head. 'You are a poor liar,' he says, gently. 'It is endearing.'`,
        fx_s: { flag: 'knows_voss_plan', log: `Played along with Voss, and learned his plan.` }, fx_p: { flag: 'knows_voss_plan' }, fx_f: { cond: 'shaken', bond: -1 } },
      c: [
        { when: 'mot:glory|mot:wealth|mot:revenge', label: `Ask what, exactly, he is offering. Listen to the answer.`, to: 'c4_chase',
          s: `You hear him out. It takes four minutes, and every word of it is exactly what you wanted to hear. {partner.name} says nothing. The silence is a physical thing. 'I think,' says Voss, 'that you will remember this conversation.' You think so too.`, fx: { flag: 'tempted_by_voss', bond: -2, log: `Listened to Voss's offer longer than you should have.` } },
        { label: `Hurl a lantern at him, and run.`, skill: 'trick', diff: 0.2, to: 'c4_chase',
          s: `The lantern bursts against the altar steps in a fan of burning oil. Voss recoils, and for a precious second, the way is clear.`, p: `The lantern clips his sleeve. He brushes it off with distaste.`, f: `He catches the lantern in one gloved hand. 'Dramatic,' he observes.`, fx_s: { flag: 'voss_blinded' }, fx_f: { hp: -4 } },
      ],
      free: {
        attack: { skill: 'force', diff: 0.3, to: 'c4_chase', s: `You lunge, and the point of your weapon reaches the veil before the guards reach you. Voss staggers, and the bells begin.`, p: `You lunge, and nick his sleeve. The bells begin.`, f: `A wall of ash rises. The bells begin.`, fx_s: { flag: 'struck_voss' }, fx_f: { hp: -5 } },
        intimidate: { skill: 'intimidate', diff: 0.3, to: 'c4_chase', s: `Your threat lands. For a moment the veil trembles. Then the bells begin.`, p: `He is amused, and then less so.`, f: `He is not impressed.`, fx_f: {} },
        persuade: { skill: 'persuade', diff: 0.35, to: 'c4_chase', s: `You argue for the Lamp, and the sleeping mother, and the promise. He listens with interest, and takes notes. Then the bells begin.`, p: `He listens with a polite smile. The bells begin.`, f: `He yawns, elegantly. The bells begin.`, fx_s: { flag: 'knows_voss_plan' }, fx_f: {} },
        trick: { skill: 'trick', diff: 0.22, to: 'c4_chase', s: `A smoke-bomb and a short sprint. Voss coughs delicately. The bells begin.`, p: `The smoke buys you a few seconds.`, f: `The smoke puffs pathetically.`, fx_s: { flag: 'voss_blinded' }, fx_f: { hp: -3 } },
      },
    },

    {
      id: 'c4_chase', ch: 4, bg: 'city', mus: 'combat', title: 'Every Bell in Veldmere', sfx: 'crowd',
      text: `Voss lifts one gloved hand, and every bell in the palace begins to ring. 'Pity,' he says, and turns his back as the doors burst open on a tide of masked guards. 'Take them alive. I should like them to see.'

Corvin is already moving. 'This way!' The palace becomes a tumble of corridors, gardens and rooftop terraces, lit by a thousand paper lanterns. {if:fear:heights}The terrace parapet is a narrow ledge over a hundred-foot drop. Of course it is.{elif:fear:water}Your route crosses the palace canal, and you know exactly how deep it is.{elif:fear:fire}Someone has set the lanterns alight. Paper and flame roll down the corridor toward you.{else}A guard loses his helm to a low-hanging lantern, and you cannot help laughing.{/if}`,
      a: { label: `Follow Corvin through the garden maze.`, skill: 'flee', diff: 0.18, mods: [['flag:voss_blinded', 0.1], ['flag:distracted', 0.05], ['fear:water', -0.05]], to: 'c4_after', to_f: 'c4_captured',
        s: `Corvin knows every turning. You burst out of the garden gate into the quiet backstreets, laughing and breathless.`, p: `You make it out, but a halberd nicks your arm.`, f: `The maze has one more turning than Corvin remembered. A wall of guards closes in.`, fx_p: { hp: -4 }, fx_f: { hp: -3 } },
      b: [
        { when: 'class:ranger|class:rogue', label: `Take the high route over the terraces.`, skill: 'flee', diff: 0.2, mods: [['fear:heights', -0.12], ['item:rope', 0.07]], to: 'c4_after', to_f: 'c4_captured',
          s: `Terrace, balustrade, tiled roof. You dance across the palace like a cat, and the guards cannot follow.`, p: `You clear the terraces, if not elegantly.`, f: `A tile gives way. You fall into a pergola, and a ring of spears.`, fx_p: { hp: -3 }, fx_f: { hp: -4 } },
        { when: 'class:mage', label: `Seal the corridor behind you with a wall of force.`, skill: 'magic', diff: 0.18, to: 'c4_after', to_f: 'c4_captured',
          s: `A shimmering wall rises behind you. Guards slam into it, one by one, with satisfying thuds.`, p: `The wall holds for a minute, long enough.`, f: `The wall flickers, and the guards pour through.`, fx_f: { hp: -4, cond: 'dazed' } },
        { when: 'class:fighter|class:cleric', label: `Hold the corridor mouth while the others run.`, skill: 'force', diff: 0.22, to: 'c4_after', to_f: 'c4_captured',
          s: `You plant yourself in the doorway, shield and mace and stubbornness. The guards break on you like waves, and your friends escape.`, p: `You hold long enough, and then run, bruised.`, f: `They are too many. You go down beneath a pile of halberds.`, fx_s: { bond: 1 }, fx_p: { hp: -5 }, fx_f: { hp: -6, cond: 'bruised' } },
        { when: 'build:slight|height:short', label: `Slip through the servants' passage, too narrow for a guard in armour.`, skill: 'sneak', diff: 0.16, to: 'c4_after', to_f: 'c4_captured',
          s: `Behind a tapestry, down a stair no wider than your shoulders. Armour clanks past on the other side of the wall. You come out in the laundry, laughing.`, p: `You make it, though a guard's glove gets a grip on your cloak.`, f: `The passage ends in a locked door. A very large guard is on the other side of it.`, fx_p: { hp: -2 }, fx_f: { hp: -3 } },
        { label: `Dive into the palace canal and swim for it.`, skill: 'endure', diff: 0.2, mods: [['fear:water', -0.15]], to: 'c4_after', to_f: 'c4_captured',
          s: `The canal is cold, black and deep. The guards, in armour, do not follow. You surface two bridges downstream, spluttering.`, p: `You swim through, and surface coughing.`, f: `The canal is deeper than it looked, and colder. A guard fishes you out by the collar.`, fx_p: { hp: -3 }, fx_f: { hp: -4 } },
      ],
      c: { label: `Stay close to {partner.name} and guard {partner.their} back.`, skill: 'protect', diff: 0.15, to: 'c4_after', to_f: 'c4_captured',
        s: `Every guard that gets close is met by your shield, or your shoulder, or your blade. {partner.name} runs, and you run behind, and it works.`, p: `You keep {partner.them} safe, at a price.`, f: `You shield {partner.them}, but not yourself, and the guards close in.`, fx_s: { bond: 1 }, fx_p: { hp: -4 }, fx_f: { hp: -4 } },
    },

    {
      id: 'c4_captured', ch: 4, bg: 'dungeon', mus: 'sad', title: 'A Cell Beneath the Palace',
      onEnter: { lose: 'potion', cond: 'bruised' },
      text: `You wake in a cell beneath the palace with a Veldmere bell tolling the hour overhead. Your pack has been searched. A potion is missing, and one of the guards has taken a fancy to your boots. Through the bars of the high window, a green coat, a grin, and a lockpick.

'I did say I would get you out,' says Corvin, upside-down. {partner.name} is already tapping the other side of the wall: 'Our cell's neighbour has a loose stone. Stop looking at me like that, it's not like I did *nothing*.'`,
      a: { label: `Climb out through the window, with Corvin's help.`, to: 'c4_after', s: `The lock clicks. The bars shift. You haul yourself out over the sill and into the cold air, and dawn is just beginning.` },
      b: { label: `Let {partner.name} pick the loose stone free.`, to: 'c4_after', s: `{partner.name} works the stone free in a minute of tense breathing, and you crawl out through the hole.`, fx: { bond: 1 } },
      c: { label: `Take a breath. Then run.`, to: 'c4_after', s: `You steady yourself, and run. The cell door, left carelessly ajar, does not slow you at all.` },
    },

    {
      id: 'c4_after', ch: 4, bg: 'city', mus: 'sad', title: 'Dawn Over Veldmere', rest: true,
      text: `Dawn finds you on the roof of a bakery, sharing stolen bread. The last of the lanterns gutter out one by one across the city. Corvin sits on the chimney, quiet for once, with his rapier across his knees.

{if:item:shard3}Three shards glow in your pack, warm as sleeping coals.{else}Two shards glow in your pack. The third is in Voss's hands, and you will have to take it back.{/if} {if:flag:tempted_by_voss}You keep hearing Voss's offer in your head, and it is hard to tell whether it is the dread or the music of it that bothers you more.{/if}

'So,' says Corvin at last. 'Highcairn. The Lamp. The dragon.' He looks at the horizon. 'I was a thief for a reason, you know. I do not do *brave*.'`,
      a: { label: `Ask Corvin to come with you to Highcairn.`, skill: 'persuade', diff: 0.15, mods: [['flag:corvin_rapport', 0.1], ['flag:corvin_beaten', 0.08], ['flag:corvin_hostile', -0.1], ['flag:corvin_debt', 0.08]], to: 'c5_ride',
        s: `Corvin looks at the horizon for a long, long time. 'Highcairn,' he says. 'Fine. But I'm charging for the stairs.' It is the nicest thing he has ever said.`, p: `'I'll think about it,' says Corvin. 'Sort of while following you.'`, f: `'I'm a thief,' says Corvin, softly. 'Not a hero. Good luck.' He is gone before the sun clears the rooftops.`,
        fx_s: { flag: 'corvin_ally', log: `Corvin Lark agreed to come to Highcairn.` }, fx_p: { flag: 'corvin_ally' }, fx_f: {} },
      b: { label: `Let him go, with thanks.`, to: 'c5_ride', s: `Corvin blinks. 'No speech? No guilt?' He grins, bows, and drops from the chimney into the street below. 'Don't die!' he calls. 'It would be so awkward.'`, fx: { bond: 1 } },
      c: [
        { when: 'flag:tempted_by_voss', label: `Confess to {partner.name} that Voss's offer tempted you.`, to: 'c5_ride', s: `{partner.name} listens to all of it without interrupting. Then {partner.they} take{partner.s} your hand. 'I know,' {partner.they} say{partner.s}. 'I watched your face. I'm glad you told me.' The weight in your chest eases, a little.`, fx: { bond: 2, log: `Confessed to {partner.name} that Voss's offer tempted you.` } },
        { label: `Sit with {partner.name} while the dawn comes up.`, to: 'c5_ride', s: `Neither of you says much. {partner.name} leans against your shoulder and falls asleep for half an hour. You do not move.`, fx: { bond: 1 } },
      ],
    },
  ]);
})(typeof window !== 'undefined' ? window : globalThis);
