/* Chapter 3 — The Underhalls. Fears, the shared memory, partner-in-danger. */
(function (g) {
  'use strict';
  g.RPG.addScenes([
    {
      id: 'c3_abbey', ch: 3, start: true, bg: 'mountains', mus: 'tension', title: 'The Abbey of Saint Orrel',
      text: `The Abbey of Saint Orrel is a broken tooth of grey stone against a violet sky. Its roof has fallen in, its bell lies cracked in the grass, and the one surviving window watches the pass like a blind eye. {if:flag:ridge_fast}You arrive with the last of the day's light.{elif:flag:long_way}You arrive in the dusk, and the dusk is not kind.{/if}

Behind the altar, exactly as the old maps promise, a stair descends into black. Cold breath rises from it, carrying the smell of old stone and older oil. {if:fear:darkness}Your heartbeat climbs into your throat. It is only a stair. It is only dark.{elif:fear:undead}Something in that smell reminds you of old graves, and you refuse to think about why.{elif:fear:alone}You think, for no reason at all, of how very far from anyone you are.{/if} {partner.name} is already checking {partner.their} gear. 'Light?' {partner.they} ask{partner.s}.`,
      a: [
        { when: 'item:lantern', label: `Light your hooded lantern and lead the way.`, to: 'c3_ambush', s: `The lantern throws a steady, honest circle of gold. Whatever waits below will have to deal with that.`, fx: { flag: 'lit' } },
        { label: `Light a torch from the pack and lead.`, skill: 'endure', diff: 0.05, to: 'c3_ambush', s: `The torch catches, spits, and burns. It is not much, but it is yours.`, p: `The torch catches on the third try, and burns low.`, f: `The torch refuses to light. You descend with a few coals, and bad temper.`, fx_s: { flag: 'lit' }, fx_p: { flag: 'lit' }, fx_f: {} },
      ],
      b: [
        { when: 'class:mage|class:cleric', label: `Conjure a steady light, with no flame to gutter.`, skill: 'magic', diff: 0.08, mods: [['fear:darkness', -0.08]], to: 'c3_ambush',
          s: `A pale bead of light blooms above your shoulder and follows you down the stair, unwavering.`, p: `The light is dim, but it holds.`, f: `The light sputters out before the first step.`, fx_s: { flag: 'lit' }, fx_p: { flag: 'lit' }, fx_f: {} },
        { when: 'class:ranger|class:rogue', label: `Go in dark and quiet, trusting your senses.`, skill: 'sneak', diff: 0.2, mods: [['fear:darkness', -0.15], ['fear:undead', -0.08]], to: 'c3_ambush', to_s: 'c3_traps',
          s: `You pass the alcoves one by one, breath held, and the dead do not stir. You step off the stair into the corridor beyond, unseen.`, p: `You make half the stair in silence, then a loose stone speaks.`, f: `Your boot comes down on a bone. The echo is very loud.`,
          fx_s: { flag: 'stealth_in' }, fx_f: { hp: -3 } },
        { label: `Descend slowly, one hand on the wall, testing every step.`, skill: 'inspect', diff: 0.12, mods: [['fear:darkness', -0.1]], to: 'c3_ambush',
          s: `Every step is chosen, every handhold earned. You find the stair's hidden alcoves long before they find you.`, p: `You descend carefully, and mostly safely.`, f: `A step crumbles. You catch yourself, scraped and shaky.`, fx_s: { flag: 'lit' }, fx_f: { hp: -3 } },
      ],
      c: [
        { when: 'fear:darkness|fear:alone', label: `Take {partner.name}'s hand and go down together. You do not want to do this alone.`, to: 'c3_ambush', s: `{partner.name} squeezes your fingers. 'Together,' {partner.they} say{partner.s}, and the stair seems a little less deep.`, fx: { bond: 1 } },
        { label: `Leave a marker at the stair-head, in case you must run back.`, skill: 'inspect', diff: 0.05, to: 'c3_ambush', s: `A cairn of three stones, a scratch on the lintel: a trail home in the dark.`, p: `A crooked cairn. It will do.`, f: `The stones will not stack. You give up.`, fx_s: { flag: 'marked_exit' }, fx_p: { flag: 'marked_exit' }, fx_f: {} },
      ],
    },

    {
      id: 'c3_ambush', ch: 3, bg: 'dungeon', mus: 'combat', title: 'The Dead Keep Watch', sfx: 'creak',
      text: `Halfway down the stair, the dust beneath your feet shifts. Something clatters in the dark: bone on stone. The Lamplighters did not leave their dead entirely at rest, or someone has woken them. Skeletons in rotted grey-and-gold tabards pull themselves out of the alcoves, rusted lamp-hooks in their fists. {if:fear:undead}Every instinct you own screams at you to run.{/if}

{partner.name} draws a breath and sets {partner.their} feet. 'Here we go,' {partner.they} say{partner.s}.`,
      combat: {
        enemies: [{ type: 'skeleton' }, { type: 'skeleton' }, { type: 'skeleton', when: '!flag:lit' }],
        tactic: { label: `Topple the old bell-chain onto the stair.`, skill: 'force', diff: 0.15, dmg: [9, 13], stun: true, s: `The chain screams out of its mountings and thunders down the stair, scattering bones like skittles.`, p: `The chain drops. Half of them are caught; the rest are only shaken.`, f: `The chain jams. A skeleton takes advantage of your distraction.` },
        win: 'c3_traps', lose: 'c3_ambush_lost', loseCond: 'dazed',
        winText: `The last skeleton collapses into a heap of rattling bone, and the stair is quiet again, the way a held breath is quiet. {partner.name} wipes a smear of grave-dust from {partner.their} cheek. 'Rude,' {partner.they} mutter{partner.s}.`,
        winFx: { log: `Fought the Lamplighter dead on the stair of Saint Orrel.` },
        loseText: `Bone-fingers close on your ankle. A lamp-hook falls, and the light goes out. {partner.name}'s voice recedes, dragged away down a corridor, or perhaps you are the one being dragged.`,
      },
    },

    {
      id: 'c3_ambush_lost', ch: 3, bg: 'dungeon', mus: 'sad', title: 'The Side Cell',
      text: `You wake on cold flagstones in a side-cell, the door hanging off its hinges. {partner.name} is crouched over you, white-faced and bleeding from a cut lip. The skeletons dragged you here and then simply stopped, strings cut, as if some old ward had shut them off at the threshold of the cell.

'I don't know why they quit,' {partner.they} whisper{partner.s}. 'I'm not going to question it.'`,
      a: { label: `Get up. Keep going.`, to: 'c3_traps', s: `You are stiff and aching, but you walk.` },
      b: { label: `Let {partner.name} check you over.`, to: 'c3_traps', s: `{partner.name} dabs at your scrapes with unsteady hands, and you do the same for {partner.their} lip. For a minute, nobody says anything.`, fx: { bond: 1, hp: 5 } },
      c: [
        { when: 'class:cleric|bg:acolyte', label: `Heal the worst of it with a murmured prayer.`, to: 'c3_traps', s: `Warmth floods your ribs. The bruises don't vanish, but they stop being the only thing you can think about.`, fx: { hp: 8, cure: true } },
        { label: `Gulp down a mouthful of water and rise.`, to: 'c3_traps', s: `Cold water, bitter with mineral. It clears your head, a little.`, fx: { hp: 2 } },
      ],
    },

    {
      id: 'c3_traps', ch: 3, bg: 'dungeon', mus: 'tension', title: 'The Corridor of Questions',
      text: `The corridor beyond is a hundred feet of flagstones, each carved with a tiny lamp. The Lamplighters did not build gentle doors; they built corridors that asked questions. At the far end, a bronze door. Between you and it: pressure plates, scythe-slots in the walls, and the faint smell of old oil on the floor.

{if:flag:stealth_in}You have come this far unseen, which makes the quiet here feel earned, and fragile.{/if} {if:p.class:rogue|p.class:ranger}{partner.name} is already crouched over the first plate, humming softly.{else}{partner.name} steps carefully back from the first plate and looks at you meaningfully.{/if}`,
      a: { label: `Throw rubble ahead and watch what moves.`, skill: 'inspect', diff: 0.1, to: 'c3_lamps',
        s: `A pebble here, a pebble there. You map every plate before you take a step.`, p: `You map most of it. The rest, you guess.`, f: `A pebble triggers a plate. Something whistles past your ear.`, fx_f: { hp: -6 } },
      b: [
        { when: 'class:rogue|bg:orphan', label: `Disarm the plates. This is a puzzle with a lock.`, skill: 'trick', diff: 0.1, to: 'c3_lamps',
          s: `Your picks find the springs, one by one. You leave the blades in their slots, and {partner.name} a little impressed.`, p: `You disarm most of the plates and step over the rest.`, f: `A spring snaps. You feel the breeze of a blade, and that is all that saves your hand.`, fx_s: { bond: 1 }, fx_f: { hp: -6 } },
        { when: 'class:mage', label: `Probe the wards with a delicate spell.`, skill: 'magic', diff: 0.1, to: 'c3_lamps',
          s: `The wards glow under your spell like veins in a leaf. You step from safe plate to safe plate, reading them like a map.`, p: `You read the wards well enough to avoid the worst.`, f: `The spell touches a ward and the ward touches back. A whip of light stings your arm.`, fx_f: { hp: -6, cond: 'dazed' } },
        { when: 'class:fighter|class:cleric', label: `Raise your shield and walk through. The blades can have what they want of it.`, skill: 'endure', diff: 0.18, to: 'c3_lamps',
          s: `The scythes ring off your shield like bells. You walk the corridor in a cloud of sparks and arrive unscathed.`, p: `The scythes find your shield, and sometimes your shoulder.`, f: `One scythe finds the gap between shield and ribs.`, fx_p: { hp: -4 }, fx_f: { hp: -8, cond: 'bruised' } },
        { when: 'height:short|build:slight', label: `You are small enough for the maintenance gaps in the wall. Crawl along them instead.`, skill: 'sneak', diff: 0.1, to: 'c3_lamps',
          s: `Behind the scythe-slots runs a gap no wider than a bookshelf, built for some long-dead lamp-cleaner. You wriggle through it with {partner.name} muttering envy behind you.`, p: `The gap is tighter than it looked, and you leave some skin in it.`, f: `You stick fast halfway, and a scythe sings past an inch from your ear.`, fx_p: { hp: -2 }, fx_f: { hp: -5 } },
        { label: `Test each plate with a tossed pebble, then step where it stayed quiet.`, skill: 'inspect', diff: 0.12, to: 'c3_lamps',
          s: `Slow, careful, and entirely effective.`, p: `Slow and mostly effective.`, f: `A pebble sets off a plate. You dive aside, and the blade misses you narrowly.`, fx_f: { hp: -5 } },
      ],
      c: [
        { when: 'p.build:titanic', label: `Let {partner.name} jam the scythe-slots shut with {partner.their} bare arms while you walk through.`, skill: 'protect', diff: 0.08, to: 'c3_lamps',
          s: `{partner.name} plants both hands in the wall, and the blades, which have cut through a century of lamp-keepers, simply stop. 'Hurry,' {partner.they} say{partner.s} through {partner.their} teeth. 'It *tickles*.'`, p: `The blades slow, shudder, and nick {partner.name}'s forearms before you are through.`, f: `A scythe finds the gap {partner.name} could not cover. It is not a small cut.`, fx_s: { bond: 1 }, fx_p: { php: -3 }, fx_f: { php: -7 } },
        { when: 'p.class:rogue|p.class:ranger|p.class:bard', label: `Let {partner.name} take point. This is exactly {partner.their} kind of work.`, skill: 'inspect', diff: 0.08, to: 'c3_lamps',
          s: `{partner.name} lights up. 'Trust me,' {partner.they} say{partner.s}, and you do. {partner.They} thread the corridor like a needle, and look back at you, delighted.`, p: `{partner.name} finds most of the way, and you cover the rest.`, f: `{partner.name} misjudges a plate. You pull {partner.them} back by the collar.`, fx_s: { bond: 1 }, fx_f: { hp: -3 } },
        { label: `Make a run for it. Speed beats traps.`, skill: 'flee', diff: 0.25, to: 'c3_lamps',
          s: `You and {partner.name} sprint down the corridor in a hail of clicks, whistles and curses. Not one blade touches you.`, p: `You make it, scratched and breathless.`, f: `You make it, but not unscathed.`, fx_p: { hp: -3 }, fx_f: { hp: -7, cond: 'bruised' } },
      ],
      free: {
        inspect: { skill: 'inspect', diff: 0.08, to: 'c3_lamps', s: `You study the floor until it makes sense, then walk through it.`, p: `You study the floor until it mostly makes sense.`, f: `The floor was cleverer than you.`, fx_f: { hp: -5 } },
        trick: { skill: 'trick', diff: 0.12, to: 'c3_lamps', s: `You slot a shim into the nearest slot and jam the whole mechanism.`, p: `You jam the worst of it.`, f: `The shim snaps. The blade does not.`, fx_f: { hp: -6 } },
        magic: { skill: 'magic', diff: 0.12, to: 'c3_lamps', s: `Your spell sketches the corridor in light. You step through the gaps.`, p: `Your spell shows you most of it.`, f: `The wards bite back.`, fx_f: { hp: -6 } },
        flee: { skill: 'flee', diff: 0.25, to: 'c3_lamps', s: `You run, and the corridor lets you.`, p: `You run, and the corridor lets you have a scratch for the privilege.`, f: `The corridor wins, narrowly.`, fx_f: { hp: -7 } },
      },
    },

    {
      id: 'c3_lamps', ch: 3, bg: 'dungeon', mus: 'sad', title: 'The Hall of Lamps',
      text: `The bronze door opens on a vaulted hall lined with a hundred lamps: bronze, glass and clay, each on its own plinth, all of them dark. Each has a plaque. A name, a date, a single line. *Kept the flame at Highcairn, 412.* *Kept the flame through the plague winter.* A memorial as much as a mechanism.

At the far end stands a wide stone basin, its rim carved with Lamplighter script, an inch of old oil in the bottom and a wick floating in it. Beside it, a stone tablet: *Light them in the order of the dead.* {if:flag:knows_pact}You have read enough to guess the shape of the thing: a lullaby, in oil and flame.{/if}`,
      a: { label: `Light the lamps in the order of their dates.`, skill: 'inspect', diff: 0.15, to: 'c3_echo',
        s: `One after another the lamps catch. The oil burns clean and gold, and the hall fills with warm, steady light.`, p: `Most of the lamps catch. A few sulk, but the hall glows.`, f: `Two lamps flare wrongly and spit hot oil.`, fx_s: { flag: 'lamps_lit' }, fx_p: { flag: 'lamps_lit' }, fx_f: { hp: -4 } },
      b: [
        { when: 'class:cleric|bg:acolyte', label: `Pray over each lamp. The Lamplighters' rites are in your bones.`, skill: 'heal', diff: 0.1, to: 'c3_echo',
          s: `The old words rise easily. Lamp by lamp the hall wakes, glowing gently, and something in the stone sighs as though it has been waiting for exactly this.`, p: `You remember most of the rite. The lamps forgive you the rest.`, f: `You forget the third verse, and the lamps remember that you did.`, fx_s: { flag: 'lamps_lit', bond: 1 }, fx_p: { flag: 'lamps_lit' }, fx_f: {} },
        { when: 'class:mage', label: `Light them all at once with a single spell.`, skill: 'magic', diff: 0.15, to: 'c3_echo',
          s: `A ring of fire races around the hall and every lamp catches in the same breath. The effect is shamelessly theatrical.`, p: `Most of them catch. One bursts into flame, and burns brightest of all.`, f: `The spell overshoots. The lamps are lit, but so is your sleeve.`, fx_s: { flag: 'lamps_lit' }, fx_p: { flag: 'lamps_lit' }, fx_f: { hp: -4, flag: 'lamps_lit' } },
        { when: 'trait:curious', label: `Read every plaque before touching anything.`, skill: 'inspect', diff: 0.08, to: 'c3_echo',
          s: `Their stories fill you: a girl who kept the flame alone through a siege, a man who forgot, and died of the shame. You light them all in order, and the room seems to listen.`, p: `You read enough. The lamps light.`, f: `You lose yourself in the plaques, and some lamps go lit and some do not.`, fx_s: { flag: 'lamps_lit', bond: 0 }, fx_p: { flag: 'lamps_lit' }, fx_f: {} },
        { label: `Light the lamps nearest the basin first, and trust your instinct.`, skill: 'inspect', diff: 0.22, to: 'c3_echo',
          s: `Instinct is, apparently, correct. The lamps catch in sequence, as if relieved.`, p: `A few lamps stay dark, but the hall brightens.`, f: `You light them in the wrong order. The hall flares, then sulks.`, fx_s: { flag: 'lamps_lit' }, fx_p: { flag: 'lamps_lit' }, fx_f: { hp: -4 } },
      ],
      c: { label: `Ask {partner.name} to help. Read the plaques aloud together.`, skill: 'inspect', diff: 0.1, to: 'c3_echo',
        s: `You read; {partner.name} lights. Between you the order falls into place, and as each name is spoken the lamp that carries it burns a little brighter.`, p: `Between the two of you, most of the lamps catch.`, f: `You argue over the order. The lamps argue back.`, fx_s: { flag: 'lamps_lit', bond: 1 }, fx_p: { flag: 'lamps_lit' }, fx_f: { hp: -3 } },
      free: {
        inspect: { skill: 'inspect', diff: 0.12, to: 'c3_echo', s: `The order falls into place under your eyes. The lamps catch.`, p: `Most of the lamps catch.`, f: `The wrong lamp flares.`, fx_s: { flag: 'lamps_lit' }, fx_p: { flag: 'lamps_lit' }, fx_f: { hp: -4 } },
        magic: { skill: 'magic', diff: 0.15, to: 'c3_echo', s: `Fire runs the length of the hall, lighting every lamp.`, p: `Most of the lamps catch.`, f: `The fire jumps your sleeve.`, fx_s: { flag: 'lamps_lit' }, fx_p: { flag: 'lamps_lit' }, fx_f: { hp: -4, flag: 'lamps_lit' } },
        heal: { skill: 'heal', diff: 0.12, to: 'c3_echo', s: `You hold your palm over each lamp and breathe warmth into it. They answer.`, p: `Most answer.`, f: `Not one answers.`, fx_s: { flag: 'lamps_lit', bond: 1 }, fx_p: { flag: 'lamps_lit' }, fx_f: {} },
        trick: { skill: 'trick', diff: 0.18, to: 'c3_echo', s: `You pour the oil across all the wicks and strike a single spark. The cheat works.`, p: `The cheat half-works.`, f: `The oil catches in all the wrong places.`, fx_s: { flag: 'lamps_lit' }, fx_p: { flag: 'lamps_lit' }, fx_f: { hp: -5 } },
      },
    },

    {
      id: 'c3_echo', ch: 3, bg: 'dungeon', mus: 'sad', title: 'Brother Quill',
      text: `{if:flag:lamps_lit}Warmth blooms through the hall as the last lamp catches, and a figure steps out of the glow: a stooped, ink-fingered man in a grey-and-gold habit, translucent as breath on glass.{else}The lamps gutter and recover, and from the unsteady light steps a stooped man in grey and gold, translucent as breath on glass, and not entirely sure of you.{/if}

'Brother Quill,' he says, a little formally. 'Archivist of the Vigil. I am, or I was, a good deal more solid.' His gaze settles on you, and then on {partner.name}. 'The lamps show me what burns brightest in those who carry a shard. It is a rude habit. Forgive it.' He smiles faintly at {partner.name}. 'You carry a memory, child. *{partner.sharedMemory}.* The lamp holds it up like a candle. It is the brightest thing in this room.'

{if:rel:romantic}{partner.name} reddens to the ears, and does not take {partner.their} eyes from yours.{elif:rel:sibling}{partner.name} groans, and elbows you. 'Of all the things to say out loud,' {partner.they} mutter{partner.s}.{elif:rel:sworn}{partner.name} touches two fingers to {partner.their} chest, and says nothing. There is nothing that needs saying.{else}{partner.name} looks at you sideways, and you both try not to smile.{/if}`,
      a: { label: `Tell Quill what that memory means to you.`, to: 'c3_dark',
        s: `You say it out loud, awkwardly, and it comes out truer than you meant. Quill nods. 'That,' he says, 'is the sort of thing that relights lamps.' He lays a translucent hand over the shard in your pack. It glows brighter.`,
        fx: { bond: 2, flag: 'quill_blessing', log: `Brother Quill's echo spoke of the memory you share with {partner.name}: "{partner.sharedMemory}".` } },
      b: { label: `Ask what Quill knows about the pact.`, skill: 'persuade', diff: 0.1, to: 'c3_dark',
        s: `'The Lamp is a lullaby,' says Quill. 'We sang it to her, and she let us. I was young. I thought the song was a leash. It was a kindness.' He tells you of the second shard below, and of a darkness that has followed you down.`, p: `Quill speaks of a lullaby, a sleeping mother, a debt of trust. He does not finish the thought.`, f: `Quill frowns. 'It is difficult,' he says. 'I am not as clear as I was.'`,
        fx_s: { flag: 'knows_pact' }, fx_p: { flag: 'knows_pact' }, fx_f: {} },
      c: [
        { when: 'trait:sarcastic|trait:hotheaded', label: `Ask whether he could skip the sentiment and show you the shard.`, skill: 'persuade', diff: 0.15, to: 'c3_dark',
          s: `Quill sniffs. 'Efficient,' he says, with a hint of disapproval, and gives you the directions. {partner.name} sighs, loudly.`, p: `Quill points you onward, a little stiffly.`, f: `Quill folds his hands. 'I think not,' he says.`, fx_s: { bond: -1 }, fx_p: { bond: -1 }, fx_f: { bond: -1 } },
        { label: `Let {partner.name} answer. It is {partner.their} memory too.`, to: 'c3_dark',
          s: `{partner.name} tells it, haltingly at first, then easily, with all the details you always forget. Quill listens as if he were hearing something sacred.`, fx: { bond: 1, flag: 'quill_blessing', log: `Let {partner.name} tell Brother Quill the story of "{partner.sharedMemory}".` } },
      ],
    },

    {
      id: 'c3_dark', ch: 3, bg: 'dungeon', mus: 'tension', title: 'When the Lamps Went Out', sfx: 'drip',
      text: `Quill raises a hand and the lamps gutter all at once. 'They have found us,' he whispers, and his voice is thin with fear. 'I was so very careful.' Darkness drops over the hall like a lid. In it, a whisper moves, and {partner.name}'s lamp goes out in a gasp.

'{player.name}?' {partner.name}'s voice, small and a little too far away. A scrape. A shape long as a doorway sliding across the ceiling, and {partner.name}'s voice cut off.

{if:fear:darkness}Everything you have ever feared lives in this dark. And {partner.name} is in it.{elif:fear:undead}Whatever took {partner.name} is cold and dead and moves like water.{elif:fear:alone}Your breath hitches. You are alone. You are suddenly, utterly alone.{elif:fear:failure}You failed to keep the light. You failed to keep {partner.name} close. The thought is a blade.{else}Cold fury, then.{/if}`,
      a: [
        { when: 'trait:brave|trait:reckless', label: `Charge into the dark after {partner.name}.`, skill: 'protect', diff: 0.18, mods: [['fear:darkness', -0.12]], to: 'c3_shade',
          s: `You do not think. You run, and your hand closes on {partner.their} sleeve before the darkness can finish with {partner.them}. 'You idiot,' {partner.they} gasp{partner.s}. 'You absolute hero.'`, p: `You reach the shade, and {partner.name}, but not before it has had a taste.`, f: `You crash into a pillar in the dark. Somewhere ahead, {partner.name} cries out.`,
          fx_s: { flag: 'rescued_before', bond: 1 }, fx_p: { hp: -3 }, fx_f: { hp: -5 } },
        { when: 'build:muscular|build:broad|height:towering', label: `Charge in and tear the shade's coils apart with your bare hands.`, skill: 'force', diff: 0.22, mods: [['fear:darkness', -0.12]], to: 'c3_shade',
          s: `Your hands close on something that has no right to be solid, and you pull. The dark tears like wet cloth. {partner.name} falls out of it, coughing, and stares at you.`, p: `You wrestle part of the coils loose, and the shade takes a cold bite out of you.`, f: `The coils slide through your fingers like smoke, and the shade has a good laugh.`, fx_s: { flag: 'rescued_before', bond: 1 }, fx_p: { hp: -3 }, fx_f: { hp: -5 } },
        { label: `Run toward {partner.name}'s last cry.`, skill: 'protect', diff: 0.28, mods: [['fear:darkness', -0.12]], to: 'c3_shade',
          s: `You run into the dark, and you find {partner.them} by sheer stubbornness.`, p: `You find the shade, and {partner.name} in its coils.`, f: `You run into the dark and straight into the shade.`,
          fx_s: { flag: 'rescued_before' }, fx_f: { hp: -5 } },
      ],
      b: [
        { when: 'flag:quill_blessing', label: `Hold up the shard. Let it burn with the memory Quill showed you.`, to: 'c3_shade',
          s: `The shard flares like a small sun. The shade shrieks and recoils, and {partner.name} drops out of its grip into your arms, coughing and alive. 'Warm,' {partner.they} whisper{partner.s}. 'It was so cold.'`, fx: { flag: 'rescued_before', bond: 1 } },
        { label: `Raise the shard high, and hope sunstone can cut this dark.`, skill: 'magic', diff: 0.3, to: 'c3_shade',
          s: `The shard blazes. The shade recoils, and {partner.name} spills free.`, p: `The shard flares, brightly enough to see the shade.`, f: `The shard flickers, and is almost swallowed.`, fx_s: { flag: 'rescued_before' }, fx_f: {} },
      ],
      c: { label: `Call {partner.name}'s name, and listen for the answer.`, skill: 'inspect', diff: 0.2, mods: [['flag:quill_blessing', 0.15], ['rel:romantic', 0.05]], to: 'c3_shade',
        s: `You shout the memory back at {partner.them}, every ridiculous detail: '*{partner.sharedMemory}!*' And, from the dark, a ragged laugh, a voice that has found a direction to follow. You are across the hall in four steps, and {partner.name} is in your arms.`,
        p: `You call, and a faint answer comes. You find {partner.them} in the shade's coils.`, f: `You call, and the dark swallows your voice whole.`,
        fx_s: { flag: 'rescued_before', bond: 2, log: `Shouted a shared memory into the dark to find {partner.name}: it worked.` }, fx_f: {} },
      free: {
        magic: { skill: 'magic', diff: 0.22, to: 'c3_shade', s: `Light, a burst of it, and in the burst you see {partner.name} and the thing that holds {partner.them}. You are there in two strides.`, p: `Your spell shows you the shade, if not the way to {partner.name}.`, f: `Your light dies as soon as it flares.`, fx_s: { flag: 'rescued_before' }, fx_f: {} },
        inspect: { skill: 'inspect', diff: 0.2, to: 'c3_shade', s: `You close your eyes, and listen, and *hear* the dark: the drip of water, the rasp of the shade, {partner.name}'s breath. You follow it.`, p: `You find the shade by its cold.`, f: `You hear only your own pulse.`, fx_s: { flag: 'rescued_before' }, fx_f: {} },
        attack: { skill: 'force', diff: 0.28, to: 'c3_shade', s: `You swing at the shape in the dark. It shrieks, and loosens.`, p: `You hit something. It hits back.`, f: `You hit a pillar.`, fx_s: { flag: 'rescued_before' }, fx_p: { hp: -3 }, fx_f: { hp: -5 } },
      },
    },

    {
      id: 'c3_shade', ch: 3, bg: 'dungeon', mus: 'combat', title: 'The Gloom Shade', sfx: 'roar',
      text: `{if:flag:rescued_before}{partner.name} is free, shaking and furious, but the shade is between you and the vault, a thing like the memory of a drowned man, long fingers trailing frost.{elif:p.build:titanic}{partner.name} has torn the coils apart with both hands, and stands in the wreckage of them, furious. The shade, a thing like the memory of a drowned man, hangs between you and the vault with its long fingers trailing frost.{else}The darkness takes shape: a Gloom Shade, a thing like the memory of a drowned man, long fingers trailing frost. It has {partner.name} wrapped in its coils, held above the stone, and it turns its hollow face toward the shard in your pack and *hungers*.{/if}`,
      combat: {
        enemies: [{ type: 'shade' }, { type: 'skeleton', when: '!flag:quill_blessing' }],
        partnerDown: '!flag:rescued_before&!p.build:titanic',
        tactic: { label: `Smash the nearest lamp. Fire is light, and light hurts it.`, skill: 'force', diff: 0.1, one: true, dmg: [10, 15], stun: true, s: `The lamp shatters. Burning oil splashes the shade, which shrieks and recoils.`, p: `The oil splashes only half of it. The shade hisses.`, f: `The lamp bounces, and rolls away unbroken.` },
        win: 'c3_vault', lose: 'c3_shade_lost', loseCond: 'gloom',
        winText: `The shade unravels into threads of cold that drift upward and go out. In the silence, {partner.name}'s breathing is the loudest sound in the world. 'Don't,' {partner.they} whisper{partner.s}, 'do that again.' {if:rel:romantic}You hold each other a little longer than the moment needs.{/if}`,
        winFx: { log: `Drove off the Gloom Shade in the Hall of Lamps.` },
        loseText: `The shade's cold pours into your chest, and the light of the shard stutters out. The last sound you hear is {partner.name} screaming your name.`,
      },
    },

    {
      id: 'c3_shade_lost', ch: 3, bg: 'dungeon', mus: 'sad', title: 'The Vigil Relit',
      text: `You come to in quiet. The lamps burn gently, and Brother Quill's echo kneels beside you, translucent hands pressed to your brow, warmth you do not deserve flowing into you. {partner.name} is alive, shaking, and furious at someone: the shade, you, the dark.

'It fled when Quill lit the Vigil again,' {partner.they} say{partner.s}. 'It will be back.' {partner.They} {partner.is} holding your hand very tightly.`,
      a: { label: `Thank Quill, and mean it.`, to: 'c3_vault', s: `'It is what I am for,' says Quill, softly. 'Go. Take the shard. Quickly.'` },
      b: { label: `Ask {partner.name} what happened.`, to: 'c3_vault', s: `'You went down,' {partner.they} say{partner.s}. 'I thought... I didn't think. I just held on.' Neither of you says anything else.`, fx: { bond: 1 } },
      c: { label: `Get up. There is no time.`, to: 'c3_vault', s: `You stand, shakily. {partner.name} is at your elbow in an instant, and does not let go.` },
    },

    {
      id: 'c3_vault', ch: 3, bg: 'dungeon', mus: 'sad', title: 'The Reliquary of Saint Orrel',
      onEnter: { flag: 'knows_pact' },
      text: `Beyond the Hall, the passage opens into a round chamber, low and cold, where on a plinth of black stone under a bell of old glass rests the second shard. It is brighter than the first, and humming. Around it lies a hoard: golden lamp-chains, jewelled snuffers, silver coin, centuries of the Lamplighters' tithes.

Carved around the plinth is the inscription Quill spoke of: *The Lamp does not bind the Mother. It feeds her sleep. When the Lamp dies, she wakes. If she wakes bound, she burns. If she wakes free...* The rest has been scratched out. {if:fear:failure}You read it twice, and your stomach turns over. The weight of it is a stone in your chest.{/if}`,
      a: [
        { when: 'trait:honorable|trait:kind', label: `Take only the shard, and leave the hoard to the dead.`, to: 'c3_collapse', s: `The shard goes into your pack, and you leave the silver untouched. {partner.name} touches your arm, wordlessly.`, fx: { item: 'shard2', flag: 'left_hoard', bond: 1, log: `Left the Lamplighters' hoard untouched in the reliquary.` } },
        { label: `Take the shard, and a little of the hoard. The dead have no use for it.`, to: 'c3_collapse', s: `The shard goes into your pack, and a silvered blade that was too fine to leave. {partner.name} frowns, but says nothing.`, fx: { item: ['shard2', 'silvered'], flag: 'took_hoard' } },
      ],
      b: { label: `Read the rest of the inscription. Someone scratched it out for a reason.`, skill: 'inspect', diff: 0.2, mods: [['class:mage', 0.06], ['bg:scholar', 0.08], ['trait:curious', 0.05]], to: 'c3_collapse',
        s: `The scratches are not random; they are an erasure with a pattern, and you read what was scratched: *If she wakes free, she remembers who kept faith.* You take the shard, and a long, slow breath.`, p: `You catch *remembers* and *kept faith* before the scratches defeat you. You take the shard.`, f: `The scratches are only scratches. You take the shard and go.`,
        fx: { item: 'shard2' }, fx_s: { flag: 'knows_free_ending', log: `Deciphered the scratched inscription: *If she wakes free, she remembers who kept faith.*` }, fx_p: { flag: 'knows_free_ending' }, fx_f: {} },
      c: { label: `Take the shard and ask {partner.name} what {partner.they} think the Lamp was for.`, to: 'c3_collapse', s: `'A promise,' says {partner.name} slowly. 'Not a cage. A promise somebody forgot to keep.' You look at the shard in your hand differently after that.`, fx: { item: 'shard2', bond: 1, flag: 'knows_free_ending' } },
      free: {
        inspect: { skill: 'inspect', diff: 0.2, to: 'c3_collapse', s: `You trace the scratched letters with a fingertip and read what hides under them: *If she wakes free, she remembers who kept faith.* You pocket the shard.`, p: `You catch *remembers* and *faith.* You pocket the shard.`, f: `Nothing. You pocket the shard.`, fx: { item: 'shard2' }, fx_s: { flag: 'knows_free_ending' }, fx_f: {} },
      },
    },

    {
      id: 'c3_collapse', ch: 3, bg: 'dungeon', mus: 'combat', title: 'The Vigil Falls', sfx: 'roar',
      text: `The moment the shard leaves its plinth, the Underhalls stir. A deep groan runs through the stone like something old drawing breath, and dust sifts from the ceiling. {if:flag:took_hoard}The hoard shifts; a golden lamp-chain slithers off its pile with a sound like a warning.{/if}

'Run!' says Quill's echo, thin and urgent. 'The Vigil was built to fall when the shards are taken. Up! The stair!' Slabs drop behind you. Ahead, the stair is a ladder of crumbling stone, and {partner.name} is already scrambling. {if:flag:marked_exit}Your marker at the stair-head is a pale star in the dark.{/if}`,
      a: { label: `Run for the stair at full speed.`, skill: 'flee', diff: 0.22, mods: [['flag:took_hoard', -0.1], ['fear:darkness', -0.08], ['flag:marked_exit', 0.1], ['flag:lit', 0.05]], to: 'c4_gates',
        s: `You tumble out of the stairwell into the starlit ruin of the nave, three heartbeats ahead of a river of stone.`, p: `You make it out, but a falling slab clips your shoulder.`, f: `The stair collapses under you. You and {partner.name} claw your way out with torn hands.`,
        fx_p: { hp: -3 }, fx_f: { hp: -8, cond: 'bruised' } },
      b: [
        { when: 'item:rope', label: `Throw the silk rope up the shaft and climb.`, skill: 'flee', diff: 0.14, to: 'c4_gates',
          s: `The rope catches on a beam. You haul {partner.name} up, then yourself, as the stair beneath you turns to dust.`, p: `The rope holds, mostly. A slab clips your boot.`, f: `The rope snaps on the third pull. You scrabble up the rest.`, fx_p: { hp: -3 }, fx_f: { hp: -7 } },
        { when: 'class:mage', label: `Hold the ceiling with a ward of force, for just a few heartbeats.`, skill: 'magic', diff: 0.2, to: 'c4_gates',
          s: `A dome of pale light flares above the stair. Stone strikes it and slides off. You walk out under it, hair on end.`, p: `The ward flickers. You run the last stretch beneath it.`, f: `The ward collapses, and you with it.`, fx_f: { hp: -7, cond: 'dazed' } },
        { when: 'class:cleric', label: `Call a column of light to hold the ceiling.`, skill: 'magic', diff: 0.22, to: 'c4_gates',
          s: `Warm light fills the stairwell. The rubble hesitates, as if embarrassed, and you pass.`, p: `The light holds for half the stair.`, f: `The light flickers, and the roof falls.`, fx_f: { hp: -7, cond: 'dazed' } },
        { when: 'p.build:titanic', label: `Let {partner.name} brace the collapsing stair on {partner.their} shoulders while you climb past.`, skill: 'protect', diff: 0.12, to: 'c4_gates',
          s: `{partner.name} sets {partner.their} back against the falling ceiling and *pushes*. Stone groans, and holds. You climb past. {partner.They} follow{partner.s} last, with half the stair still on {partner.their} shoulders, and throw{partner.s} it down behind you.`, p: `{partner.name} holds the ceiling until you are through, then comes out limping and swearing.`, f: `The ceiling wins by an inch. {partner.name} drags you both out of the dust.`, fx_s: { bond: 1 }, fx_p: { php: -4 }, fx_f: { php: -8, hp: -3 } },
        { when: 'build:muscular|build:broad', label: `Shoulder the falling slab and hold it for a few heartbeats.`, skill: 'endure', diff: 0.2, mods: [['flag:took_hoard', -0.06]], to: 'c4_gates',
          s: `The slab comes down across your shoulders and you *hold* it. Something in your back says no; you say it louder. {partner.name} scrambles under you and out.`, p: `You hold it long enough. Then it drops, and for a moment you are underneath it.`, f: `It is far heavier than it looks.`, fx_s: { bond: 1 }, fx_p: { hp: -4 }, fx_f: { hp: -8, cond: 'bruised' } },
        { label: `Take {partner.name}'s hand and run together.`, skill: 'protect', diff: 0.18, to: 'c4_gates',
          s: `You pull {partner.them} over the gaps and around the falling slabs, and neither of you lets go once.`, p: `You lose your grip once, and find it again.`, f: `You lose each other's hands, and each other, for one terrible moment, and find them again at the top.`,
          fx_s: { bond: 1 }, fx_p: { hp: -2 }, fx_f: { hp: -6, cond: 'bruised' } },
      ],
      c: [
        { when: 'trait:kind|trait:honorable', label: `Turn back for Quill, even though he is only an echo.`, to: 'c4_gates',
          s: `You turn, and the echo smiles with infinite gentleness. 'I am the Vigil,' he says. 'I will hold it as long as I can. Go on, child.' He raises his translucent hands. The ceiling stops. For three breaths it does not fall. You run.`, fx: { hp: -5, bond: 1, flag: 'quill_farewell', log: `Turned back for Quill's echo. He held the roof until you were out.` } },
        { label: `Salute the old archivist and run.`, skill: 'flee', diff: 0.22, to: 'c4_gates',
          s: `Quill's echo returns the salute, his smile fading into the dust as the hall comes down behind you.`, p: `You run, with the salute still lingering behind you.`, f: `You run, stumbling, and the salute is lost in the roar.`, fx_p: { hp: -3 }, fx_f: { hp: -7 } },
      ],
    },
  ]);
})(typeof window !== 'undefined' ? window : globalThis);
