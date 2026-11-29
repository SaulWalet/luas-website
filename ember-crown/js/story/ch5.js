/* Chapter 5 — The Siege of Highcairn. Past choices, bond, partner traits and motivations drive the scenes. */
(function (g) {
  'use strict';
  g.RPG.addScenes([
    {
      id: 'c5_ride', ch: 5, start: true, bg: 'mountains', mus: 'tension', title: 'The Grey Ring',
      text: `The road back from Veldmere takes five hard days, and you spend them looking over your shoulder. On the fifth, you crest the last ridge above Highcairn and see the smoke. The Ashen Hand's host has surrounded the fortress-town in a ring of grey: siege towers, rams, a sea of banners marked with a black hand on ash. {if:flag:corvin_ally}Corvin whistles low. 'Well. That is a lot of people with strong opinions.'{/if}

{if:flag:knows_voss_plan}You remember Voss's plan. This siege is not about Highcairn. It is about the stair beneath it, and the Lamp at the top.{else}Whatever this siege is about, it is not about Highcairn.{/if} From the gate-tower, a signal lamp flickers: three short, one long. *Come. Now.*`,
      a: { label: `Slip through the besiegers' lines at dusk.`, skill: 'sneak', diff: 0.22, mods: [['trait:patient', 0.06], ['bg:orphan', 0.04], ['flag:corvin_ally', 0.05]], to: 'c5_walls',
        s: `Between watch-fires, behind a ram, through a gap in the picket-lines: you cross the whole Ashen camp unseen and tap the postern gate.`, p: `You make it across, though a sentry's cry follows you to the gate.`, f: `A picket sees you. You make the gate with arrows in your shadow.`,
        fx_p: { hp: -3 }, fx_f: { hp: -6, flag: 'hunted' } },
      b: [
        { when: 'class:ranger|bg:hunter', label: `Take the goat-path up the cliffs behind the keep.`, skill: 'inspect', diff: 0.14, to: 'c5_walls',
          s: `A hunter's eye picks out the old goat-path in the gloom. You climb it in an hour and come over the wall like ghosts.`, p: `The path is steep, and half-washed away. You arrive scratched but whole.`, f: `The path ends in a cliff. You climb it anyway.`, fx_p: { hp: -3 }, fx_f: { hp: -6, cond: 'bruised' } },
        { when: 'class:mage', label: `Cloak the whole slope in fog with a single sustained spell.`, skill: 'magic', diff: 0.18, to: 'c5_walls',
          s: `Fog pours over the hillside like a flood of milk. The Ashen Hand stumble about in it, swearing, as you stroll up to the gate.`, p: `The fog thins halfway, but not before you are through the lines.`, f: `The fog drifts the wrong way, and settles on the Ashen camp... and then on you.`, fx_p: { hp: -2 }, fx_f: { hp: -4, cond: 'dazed' } },
        { when: 'flag:corvin_ally', label: `Let Corvin guide you through. He has been in worse camps.`, skill: 'trick', diff: 0.1, to: 'c5_walls',
          s: `Corvin goes first, whistling, and the pickets wave him through as one of their own. You trail him like a pair of very quiet sheep.`, p: `Corvin gets you most of the way, and talks you through the rest.`, f: `Corvin gets you into the camp, and the camp, to Corvin's honest surprise, gets you out.`, fx_s: { bond: 1 }, fx_f: { hp: -4 } },
        { label: `Charge the weakest section and trust the gate to open.`, skill: 'force', diff: 0.28, to: 'c5_walls',
          s: `You hit the line like a battering ram. By the time they work out what has happened, the postern is closing behind you.`, p: `You break through, with a few cuts to show for it.`, f: `You break through, barely, leaving a trail of blood.`, fx_p: { hp: -5 }, fx_f: { hp: -8, cond: 'bruised' } },
      ],
      c: [
        { when: 'trait:patient|trait:cunning', label: `Wait for the dawn mist and slip through then.`, skill: 'sneak', diff: 0.12, to: 'c5_walls',
          s: `Dawn mist rolls up the valley as if on cue. You step through the Ashen picket-lines like a pair of ghosts at breakfast.`, p: `The mist helps, mostly.`, f: `The mist lifts early.`, fx_f: { hp: -4 } },
        { label: `Answer the signal and trust the Warden to open the gate.`, to: 'c5_walls', s: `You light your lantern in answer, three short, one long. Within a minute the postern gate swings open, and a voice hisses: 'Run!' You run.`, fx: { hp: -2 } },
      ],
    },

    {
      id: 'c5_walls', ch: 5, bg: 'siege', mus: 'combat', title: 'The Wall Must Hold', sfx: 'crowd',
      text: `Highcairn's walls are a ruin of ladders and smoke. Tamsin Ketterick stands on the gate-tower in a dented helm, voice raw, directing archers with a bloodied sword. 'You're late, and I could kiss you,' she shouts. 'Listen. The Hand wants the Lamplighter stair beneath the keep. It climbs to the Lamp. I need the wall held until moonrise. Then you go down the stair with every shard you have, and I shut the door behind you.'

{if:item:shard3}She sees three shards glowing in your pack and goes very still. 'Gods,' she whispers. 'You did it.'{else}She sees only two. 'Voss has the third. Then we will take it from him.'{/if} {if:flag:sworn}She touches the signet ring on your finger, and nods once.{/if} Siege machines grind forward. The first grapnels bite the parapet.`,
      a: [
        { when: 'class:ranger|bg:hunter', label: `Take the best bow on the wall, and the best spot to use it.`, to: 'c5_fight', s: `Tamsin hands you her own longbow without comment. Below, a siege-tower's crew look up and suddenly do not want to be tall.`, fx: { flag: 'role_archer' } },
        { label: `Man the wall with the archers.`, to: 'c5_fight', s: `You take your place at the crenellations beside a dozen exhausted archers, and begin to pick targets.`, fx: { flag: 'role_archer' } },
      ],
      b: { label: `Lead a sortie to burn the siege towers.`, skill: 'trick', diff: 0.2, mods: [['class:rogue', 0.05], ['bg:orphan', 0.04], ['flag:corvin_ally', 0.08]], to: 'c5_fight',
        s: `Two barrels of lamp-oil, a sally-port, and ten minutes of terrifying fun. The first tower goes up like a bonfire. The brute that was meant to lead the next wave is left standing in the ashes.`, p: `You burn one tower, and take a bruise on the way back.`, f: `The sortie is a disaster. You limp back with half your people.`,
        fx_s: { flag: 'role_sortie' }, fx_p: { flag: 'role_sortie', hp: -3 }, fx_f: { hp: -6 } },
      c: [
        { when: 'class:cleric|bg:acolyte', label: `Turn the courtyard into a field hospital and hold the line from the middle of it.`, to: 'c5_fight', s: `You turn a stable into a sanctuary, lay hands on the worst of the wounded, and the defenders, bolstered, fight like demons.`, fx: { flag: 'role_healer', hp: -2 } },
        { label: `Tend the wounded and hold the line.`, to: 'c5_fight', s: `You move through the wounded with a flask and clean bandages, and the line steadies behind you.`, fx: { flag: 'role_healer' } },
      ],
    },

    {
      id: 'c5_fight', ch: 5, bg: 'siege', mus: 'combat', title: 'Hold Until Moonrise', sfx: 'clash',
      text: `The Ashen Hand come over the wall like water over a weir. Ladders thump down, grapnels bite, and the dark between the walls is full of spear-points and screaming. {if:flag:role_sortie}Behind them, a tower burns like a torch.{/if} {partner.name} stands at your shoulder, bloody-handed and grim. 'Moonrise,' {partner.they} grit{partner.s}. 'Just till moonrise.'`,
      combat: {
        enemies: [{ type: 'ash_soldier' }, { type: 'ash_soldier' }, { type: 'brute', when: '!flag:role_sortie' }],
        survive: 7,
        tactic: [
          { when: 'p.build:titanic', label: `{partner.name} wrenches a whole section of battlement free and drops it on the ladders.`, skill: 'force', diff: 0.05, dmg: [16, 24], stun: true, s: `A section of parapet, cart-sized, leaves the wall and lands on four ladders at once. For a moment nobody on either side moves. Then the defenders cheer so loudly that it hurts.`, p: `The stone takes two ladders and half a siege tower.`, f: `The stone lands in the courtyard. {partner.name} apologises to the courtyard.` },
          { when: 'flag:role_archer', label: `Order a volley onto the ladders.`, skill: 'ranged', diff: 0.1, dmg: [10, 15], stun: true, s: `A hundred arrows blot out the torchlight. Ladders empty like shaken sacks.`, p: `The volley thins the ladders, if it does not clear them.`, f: `The volley ripples wide, and the climbers cheer.` },
          { when: 'flag:role_sortie', label: `Hurl a burning barrel off the wall.`, skill: 'force', diff: 0.1, dmg: [10, 15], stun: true, s: `The barrel strikes the foot of the ladders and bursts. Fire licks up the wood, and the climbers fall.`, p: `The barrel bursts, but half the ladder-men are quick.`, f: `The barrel rolls off at an angle, harmlessly.` },
          { label: `Rally the defenders to heave the ladders off the wall.`, skill: 'persuade', diff: 0.12, dmg: [10, 15], stun: true, s: `A shout, a surge, a dozen pairs of hands on a dozen ladders. They all go over at once.`, p: `Most of the ladders go over. The rest hold.`, f: `The defenders hesitate, and the moment is lost.` },
        ],
        win: 'c5_partner', lose: 'c5_fight_lost', loseCond: 'burned',
        winText: `The assault breaks on the wall like a wave on a rock. The last grapnel is cut, and the besiegers fall back in a roar of smoke and swearing. The moon, at last, clears the eastern ridge. Across the courtyard, someone is cheering, and someone is crying. {partner.name} is not among those standing.`,
        winFx: { flag: 'wall_held', log: `Held the wall of Highcairn until moonrise.` },
        loseText: `The wall goes in a roar of splinters. A spear-butt takes you across the temple, and the last thing you see is the moon rising red through smoke.`,
        loseFx: { flag: 'outer_wall_lost' },
      },
    },

    {
      id: 'c5_fight_lost', ch: 5, bg: 'castle', mus: 'sad', title: 'The Cellar of the Keep',
      text: `You wake in the keep's cellar, in the dark, smelling smoke. Somebody has dragged you down here. Corvin, if he is with you, or a Highcairn sergeant, or Tamsin herself, none of whom want to say. The outer wall is lost. The keep is holding, barely. Above you, the booms of the ram.

'The moon is up,' says someone. 'It's time.' {partner.name} is somewhere in the dark, breathing hard.`,
      a: { label: `Get up. It is time.`, to: 'c5_partner', s: `You stand, with one hand on the wall, and the cellar spins and then settles.` },
      b: { label: `Find {partner.name}.`, to: 'c5_partner', s: `{partner.name} is huddled against a barrel at the foot of the stair, and glares at you the moment you find {partner.them}. 'Don't do that again,' {partner.they} say{partner.s}, and you nod.`, fx: { bond: 1 } },
      c: { label: `Ask what happened to the wall.`, to: 'c5_partner', s: `'It fell,' says the sergeant, with more calm than he feels. 'We are still here.'` },
    },

    {
      id: 'c5_partner', ch: 5, bg: 'siege', mus: 'sad', title: 'The Foot of the Wall',
      onEnter: { php: -16, pcond: 'burned' },
      text: `{partner.name} lies against a barrel at the foot of the wall, one hand pressed to {partner.their} side, breath wet and shallow. A burning arrow, a bad angle. {if:p.flaw:stubborn|p.trait:brave|p.trait:hotheaded}{partner.They} {partner.is} trying to stand, and failing, and refusing to stop trying.{else}{partner.They} {partner.is} pale and quiet, which is far worse.{/if}

A runner skids to a halt beside you, soot-faced. 'The gate's going! The Warden wants the shards at the stair *now*. Leave the wounded to the healers!'

{partner.name} grips your sleeve. 'Go. I'll be fine, I'll...' 'Don't you dare finish that sentence,' you say. {if:mot:protect}Everything you have ever sworn to protect narrows to one pair of hands.{elif:mot:glory}There is glory at the gate. There is also {partner.name}.{elif:mot:redemption}You have failed someone before. You will not do it again.{elif:mot:revenge}The Hand did this. They will answer for it. Later.{elif:mot:justice}Justice can wait a minute. This cannot.{/if}`,
      a: [
        { when: 'p.build:titanic', label: `Get {partner.their} arm over your shoulders and down the stair, one step at a time. Nobody is carrying {partner.name}.`, to: 'c5_tamsin', s: `It takes both of you, a great deal of swearing, and half a banister. 'If you say anything about my weight,' {partner.name} grits, 'I will sit down on you.' You say nothing. You do not even smile. Much.`, fx: { bond: 2, hp: -2, flag: 'stayed_with_partner', log: `Helped {partner.name} down the stair while the gate of Highcairn fell.` } },
        { when: 'build:muscular|build:broad|build:athletic', label: `Sweep {partner.name} up into your arms and carry {partner.them} the whole way yourself.`, to: 'c5_tamsin', s: `You lift {partner.them} as if {partner.they} {partner.was} made of straw. Behind you the gate shudders, and falls. In front of you: a cellar door, a healer, and {partner.name}'s arm around your neck. 'You are *very* strong,' {partner.they} murmur{partner.s}, 'and *very* stupid. My idiot.'`, fx: { bond: 2, flag: 'stayed_with_partner', log: `Carried {partner.name} to the healers while the gate of Highcairn fell.` } },
        { label: `Carry {partner.name} to the healers yourself. Whatever else falls, falls.`, to: 'c5_tamsin', s: `You gather {partner.them} up and run. Behind you the gate shudders, and falls. In front of you, a cellar door, a healer, and {partner.name}'s hand in yours. 'You idiot,' {partner.they} whisper{partner.s}. 'My idiot.'`, fx: { bond: 2, hp: -3, flag: 'stayed_with_partner', log: `Carried {partner.name} to the healers while the gate of Highcairn fell.` } },
      ],
      b: [
        { when: 'class:cleric|bg:acolyte', label: `Pour everything into a healing prayer. Quickly, then go.`, skill: 'heal', diff: 0.1, to: 'c5_tamsin',
          s: `The words, the warmth, the whole of your faith in one long breath. The wound knits. {partner.name} sits up, wide-eyed, with colour in {partner.their} cheeks.`, p: `The wound closes, mostly. {partner.name} can stand.`, f: `The prayer falters. {partner.name} manages a thin smile. 'Next time,' {partner.they} whisper{partner.s}.`,
          fx_s: { php: 18, bond: 1 }, fx_p: { php: 10 }, fx_f: { php: 4 } },
        { label: `Treat {partner.name} as best you can, quickly, and go.`, skill: 'heal', diff: 0.22, to: 'c5_tamsin',
          s: `You press the bandage down, bind the burn, and talk the whole time. {partner.name} is on {partner.their} feet by the end of it, grey-faced and furious at everyone, including death.`, p: `You bind the wound. It will do, for now.`, f: `Your hands shake. {partner.name} takes over, with a pained smile.`,
          fx_s: { php: 14, bond: 1 }, fx_p: { php: 8 }, fx_f: { php: 3 } },
      ],
      c: [
        { when: 'trait:stoic|trait:honorable|trait:brave', label: `Leave {partner.name} with the healers and hold the gate.`, skill: 'protect', diff: 0.2, to: 'c5_tamsin',
          s: `You kiss {partner.their} forehead, or squeeze {partner.their} hand, and walk to the gate. When the ram next comes through, you are there. The gate holds a little longer.`, p: `You hold the gate for a few minutes, and then fall back.`, f: `The gate is lost before you reach it.`,
          fx_s: { bond: -1, flag: 'left_partner', hp: -4 }, fx_p: { bond: -1, flag: 'left_partner', hp: -5 }, fx_f: { bond: -1, flag: 'left_partner', hp: -6 } },
        { label: `Trust the healers. Go to the stair.`, to: 'c5_tamsin', s: `You hand {partner.name} over to the sergeant and turn away. It is the hardest thing you have done in months.`, fx: { bond: -1, flag: 'left_partner' } },
      ],
    },

    {
      id: 'c5_tamsin', ch: 5, bg: 'dungeon', mus: 'sad', title: 'The Stair-Door',
      text: `The stair-door is in the keep's lowest cellar: a plain oak door behind a barrel-wall Tamsin has had moved, with a brass lamp above it burning as the old Lamplighter lamps burned. Above you, the ram booms, and the keep shivers with each blow.

'The stair climbs nine hundred steps to the Lamp,' says Tamsin. She has blood on her face and does not seem to know it. 'I will hold the door as long as I can, and then I will hold it longer.' {if:flag:sworn}'You swore it to the mountain,' she adds. 'Now keep it.'{/if} {if:flag:corvin_ally}Corvin, to everyone's astonishment, salutes her, and receives a thin smile.{/if} {if:flag:left_partner}{partner.name} is here, grey with pain and refusing to look at you. {else}{partner.name} stands beside you, steady for the first time in an hour.{/if}`,
      a: [
        { when: 'trait:honorable|trait:brave', label: `Stay and fight beside her. She cannot hold the door alone.`, to: 'c5_tunnel', s: `'No,' says Tamsin, sharply, and for the first time her voice cracks. 'The Warden of Highcairn orders you to go. I kept faith with Edric. Let me keep it with you.' You go, and it is the worst thing you have ever done.`, fx: { bond: 0, flag: 'tamsin_order', log: `Wanted to stay and fight beside Tamsin. She ordered you away.` } },
        { label: `Say nothing. Salute her, and go.`, to: 'c5_tunnel', s: `Tamsin returns the salute. Her hand does not shake. 'Light the Lamp,' she says. 'And be kind to her. Whatever she is.'` },
      ],
      b: { label: `Promise to come back, with the Lamp relit.`, to: 'c5_tunnel', s: `'That,' says Tamsin, 'is the best thing anyone has said to me in a year.' She presses your hand, once, and lets go.`, fx: { flag: 'promised_tamsin', bond: 0, log: `Promised Tamsin you would return with the Lamp relit.` } },
      c: [
        { when: 'class:mage', label: `Raise an illusory second army on the ridge, and draw the host away from the keep.`, skill: 'magic', diff: 0.2, mods: [['flag:wall_held', 0.05]], to: 'c5_tunnel',
          s: `You set your whole will to it. Above the keep, torches bloom along the ridge: a whole army, standing in perfect silence. The Ashen host hesitates, and the ram goes quiet.`, p: `The illusion lasts a few minutes, enough to confuse them.`, f: `The illusion flickers out almost at once.`, fx_s: { flag: 'highcairn_held' }, fx_p: { flag: 'highcairn_held' }, fx_f: {} },
        { label: `Offer a trick to delay them: false lights on the walls and a feint at the postern.`, skill: 'trick', diff: 0.22, mods: [['flag:role_sortie', 0.08], ['flag:corvin_ally', 0.1], ['flag:wall_held', 0.05], ['trait:cunning', 0.05]], to: 'c5_tunnel',
          s: `Tamsin hears you out, grim at first, then something very like a smile. 'It might work,' she says. 'It's absurd enough.' It does work.`, p: `The trick buys the keep an hour.`, f: `The trick is too thin. Tamsin thanks you anyway.`, fx_s: { flag: 'highcairn_held' }, fx_p: { flag: 'highcairn_held' }, fx_f: {} },
      ],
      free: {
        persuade: { skill: 'persuade', diff: 0.3, to: 'c5_tunnel', s: `You beg her to come with you. Tamsin smiles, and for a second she looks twenty years younger. 'I am the Warden,' she says. 'You go, and I'll keep the door.'`, p: `She shakes her head, kindly.`, f: `'No,' says Tamsin, gently.`, fx: { flag: 'tamsin_order' }, fx_f: {} },
        trick: { skill: 'trick', diff: 0.22, to: 'c5_tunnel', s: `False lights, a feint, and a drum on the wrong wall. The ram goes quiet.`, p: `The trick buys you an hour.`, f: `The trick is too thin.`, fx_s: { flag: 'highcairn_held' }, fx_p: { flag: 'highcairn_held' }, fx_f: {} },
        heal: { skill: 'heal', diff: 0.12, to: 'c5_tunnel', s: `You bind Tamsin's wounds before she can protest. 'Stubborn,' she says, softly. 'Thank you.'`, p: `You bind what you can.`, f: `She waves you off.`, fx_s: { flag: 'tamsin_healed', bond: 0 }, fx_f: {} },
      },
    },

    {
      id: 'c5_tunnel', ch: 5, bg: 'dungeon', mus: 'combat', title: 'Nine Hundred Steps', sfx: 'door',
      text: `The door shuts behind you with a sound like a coffin lid. The stair spirals up into the mountain, nine hundred steps of Lamplighter stonework, lit by old lamp-niches that flare, one by one, as you pass. Behind you the door booms. Splinters. Then boots. 'They found the stair!' someone shouts, far below.

{if:flag:left_partner}{partner.name} catches up behind you at the first landing, grey with pain and anger. 'We will discuss this,' {partner.they} say{partner.s}, through gritted teeth.{/if}`,
      a: { label: `Run. All nine hundred steps, if you must.`, skill: 'flee', diff: 0.22, mods: [['flag:highcairn_held', 0.08], ['flag:corvin_ally', 0.05], ['cond:bruised', -0.03]], to: 'c5_pass',
        s: `You take the steps two at a time, and the lamps flare to welcome you. The boots fade behind you into the dark.`, p: `You stay ahead of them, but a thrown spear grazes your arm.`, f: `You stumble, and they gain on you before you find your legs again.`, fx_p: { hp: -3 }, fx_f: { hp: -6 } },
      b: [
        { when: 'class:ranger', label: `Pick them off from the switchbacks as they climb.`, skill: 'ranged', diff: 0.2, to: 'c5_pass',
          s: `Switchback after switchback, and every landing is a little ambush. The pursuers learn quickly, and stop.`, p: `You thin their ranks, but not enough.`, f: `They are quicker than you thought.`, fx_p: { hp: -3 }, fx_f: { hp: -5 } },
        { when: 'class:fighter', label: `Hold a landing. They can only come at you two abreast.`, skill: 'force', diff: 0.22, to: 'c5_pass',
          s: `The landing is two paces wide, and you are all of it. The first four go down the stair the hard way. The others lose their appetite.`, p: `You hold a while, then fall back.`, f: `They push you off the landing.`, fx_p: { hp: -4 }, fx_f: { hp: -7, cond: 'bruised' } },
        { when: 'class:mage', label: `Collapse the stair behind you.`, skill: 'magic', diff: 0.22, to: 'c5_pass',
          s: `A blast of force, a roar of falling rock, and a great grey cloud. Behind you, a hundred soldiers consider their options.`, p: `The stair partly collapses. It is enough.`, f: `The blast catches you as well as the stair.`, fx_f: { hp: -6, cond: 'dazed' } },
        { when: 'class:rogue|class:bard', label: `Spike the steps and snuff the lamps. Let the dark do the work.`, skill: 'trick', diff: 0.2, to: 'c5_pass',
          s: `Caltrops and darkness make a very effective rear-guard.`, p: `Some of them stumble. Most do not.`, f: `The caltrops catch your own heel.`, fx_f: { hp: -5 } },
        { label: `Drag a broken statue across the stair.`, skill: 'force', diff: 0.15, to: 'c5_pass',
          s: `The statue goes over with a satisfying crash. The stair is blocked, and the pursuers have a great deal of arguing ahead.`, p: `The statue half-blocks the stair.`, f: `The statue crushes your foot, and does not block the stair.`, fx_f: { hp: -6, cond: 'bruised' } },
      ],
      c: { label: `Take {partner.name}'s arm and help {partner.them} up the stair.`, skill: 'protect', diff: 0.15, mods: [['cond:bruised', -0.03], ['build:muscular', 0.06], ['build:broad', 0.05], ['build:slight', -0.05], ['age:elder', -0.04], ['p.build:titanic', -0.08]], to: 'c5_pass',
        s: `You take most of {partner.their} weight. {partner.name} leans, silent, and says nothing about it. It is the most honest conversation you have had in a day.`, p: `You carry {partner.them} when you must, and run when you can.`, f: `You both stumble, and a spear scrapes the stone by your head.`, fx_s: { bond: 1 }, fx_p: { hp: -3 }, fx_f: { hp: -5 } },
    },

    {
      id: 'c5_pass', ch: 5, bg: 'mountains', mus: 'tension', title: 'The Teeth of the Storm',
      text: `You emerge onto the shoulder of Cinderspire in the teeth of a blizzard. The wind is a living thing, and it hates you. Somewhere above, beyond the cloud, is the Lamp-stair: another thousand feet of rock and ice.

{if:fear:alone}You can barely see {partner.name}, three paces ahead. The snow could take {partner.them} in a heartbeat. Your breath comes thin.{elif:fear:water}Snow, you remind yourself, is just water that has not decided yet.{elif:fear:failure}If you fail here, there is no one to catch you.{else}The cold is a physical weight, and the only plan is to keep moving.{/if}`,
      a: { label: `Follow the ridge, hand over hand.`, skill: 'endure', diff: 0.2, to: 'c5_memory',
        s: `Your hands burn with cold and your lungs with thin air, but the ridge holds. You come down the far side with your fingers still attached.`, p: `You cross, fingers numb.`, f: `You cross, and the wind takes your breath and your fingers.`, fx_f: { cond: 'frostbitten', hp: -4 } },
      b: [
        { when: 'class:ranger|bg:hunter', label: `Read the storm and find the sheltered side of the spur.`, skill: 'inspect', diff: 0.12, to: 'c5_memory',
          s: `Wind has a grain, like wood. You find the lee, and walk it. The worst of the storm roars past a few feet away.`, p: `You find a decent lee, for a while.`, f: `The lee turns out to be a trap of drifted snow.`, fx_f: { hp: -4, cond: 'frostbitten' } },
        { when: 'class:mage', label: `Warm the air around you both with a sustained spell.`, skill: 'magic', diff: 0.15, to: 'c5_memory',
          s: `A shell of warm air surrounds you, and the blizzard slides past it like water around a stone. {partner.name} sighs and does not say thank you, because it is not needed.`, p: `The shell holds, in patches.`, f: `The spell gutters. You are colder than before.`, fx_s: { bond: 1 }, fx_f: { hp: -3 } },
        { when: 'trait:patient', label: `Shelter in a cave and wait out the worst. Storms end.`, skill: 'endure', diff: 0.1, to: 'c5_memory',
          s: `An hour, and then another. The storm is patient; you are more patient. It lifts, finally, and the stars come out.`, p: `Long, cold hours, and then relief.`, f: `The cave is a draughty one. You sleep poorly.`, fx_f: { hp: -3 } },
        { label: `Push through with your head down.`, skill: 'endure', diff: 0.22, to: 'c5_memory',
          s: `Step. Step. Step. Somewhere in the blind white you stop counting.`, p: `You make it, numb to the elbows.`, f: `You make it, barely, and not without damage.`, fx_f: { hp: -5, cond: 'frostbitten' } },
      ],
      c: [
        { when: 'item:charm', label: `Take out Pell's lantern-charm. Its warmth steadies you both.`, to: 'c5_memory', s: `The little brass lantern glows in your fist like a coal. Its warmth is not much, but it is enough. 'For when the dark gets personal,' you murmur. {partner.name} laughs, once, into the wind.`, fx: { bond: 1 } },
        { label: `Keep talking, so neither of you falls asleep.`, skill: 'endure', diff: 0.12, to: 'c5_memory', s: `You talk about everything and nothing. Bad inns, worse songs. Somewhere in the white, {partner.name} starts laughing, and does not stop.`, p: `You keep each other awake, mostly.`, f: `You both drift for a while, and wake with a shock.`, fx_s: { bond: 1 }, fx_f: { hp: -3 } },
      ],
    },

    {
      id: 'c5_memory', ch: 5, bg: 'mountains', mus: 'sad', title: 'Something to Hold On To',
      text: `The cold finds you in a crevice below the Lamp-stair, with no shelter but each other. {partner.name}'s lips are blue, and {partner.their} voice is a thread. 'Tell me something,' {partner.they} whisper{partner.s}. 'Anything. So I don't sleep.'

The shards pulse dimly in your pack, as if they are listening. The storm roars. {if:flag:quill_blessing}You remember what Brother Quill showed you: the brightest thing in the lamp-hall.{/if} And you remember it, all of it: *{partner.sharedMemory}.*`,
      a: { label: `Tell the story of that memory, every detail, and make {partner.name} laugh.`, skill: 'persuade', diff: 0.1, mods: [['flag:quill_blessing', 0.1], ['rel:romantic', 0.05], ['class:bard', 0.08]], to: 'c5_camp',
        s: `You tell it badly and tenderly, with all the details you swore you'd forgotten. By the end {partner.name} is laughing, and the colour is coming back into {partner.their} face. The shards flare, softly, in your pack.`, p: `You tell it. {partner.name} smiles, and holds on.`, f: `Your voice breaks halfway. {partner.name} finishes it for you, in a whisper.`,
        fx_s: { bond: 2, php: 8, flag: 'warm_memory', log: `Told {partner.name} the story of "{partner.sharedMemory}" to keep them awake in the blizzard.` }, fx_p: { bond: 1, php: 4 }, fx_f: { bond: 1 } },
      b: [
        { when: 'rel:romantic', label: `Hold {partner.name} against you and say the thing you have never said.`, to: 'c5_camp', s: `You say it. It is not elegant. {partner.name} is very quiet for a long moment, and then {partner.their} cold fingers find yours. 'I know,' {partner.they} whisper{partner.s}. 'I always knew. It's good to hear.'`, fx: { bond: 2, php: 6, flag: 'confessed', log: `Said what you had never said to {partner.name}, in the blizzard.` } },
        { when: 'rel:sibling', label: `Tell {partner.name} that you did not drag {partner.them} this far to lose {partner.them} to a bit of snow.`, to: 'c5_camp', s: `'Bossy,' {partner.name} breathes, and the ghost of a grin returns. 'You always were.' You pull the cloak tighter around {partner.them}, and do not let go.`, fx: { bond: 2, php: 6 } },
        { when: 'rel:sworn', label: `Speak the words of your oath, quietly, one at a time.`, to: 'c5_camp', s: `The old words. Every syllable of them. {partner.name} mouths them with you, eyes shut, and somewhere around the third line the shaking stops.`, fx: { bond: 2, php: 6 } },
        { label: `Sing the stupidest song you both know, as quietly as the storm will let you.`, to: 'c5_camp', s: `It is a terrible song. The verses get worse. By the end {partner.name} is wheezing with laughter and demanding the next one.`, fx: { bond: 2, php: 6 } },
      ],
      c: [
        { when: 'class:cleric|class:mage', label: `Use the shards' warmth to hold off the cold.`, skill: 'magic', diff: 0.18, to: 'c5_camp',
          s: `You draw the three shards together and call on the light in them. A bubble of summer blooms around the two of you, soft and golden. The snow, offended, goes elsewhere.`, p: `The shards flare, then sulk. It is enough.`, f: `The shards flicker. Warmth, but not enough.`, fx_s: { hp: 6, php: 8, cure: true, bond: 1 }, fx_p: { hp: 3, php: 4 }, fx_f: {} },
        { label: `Share the last of your food, and your cloak.`, to: 'c5_camp', s: `It is not much. But it is something to hold on to, and so you hold on.`, fx: { bond: 1, php: 4 } },
      ],
    },

    {
      id: 'c5_camp', ch: 5, bg: 'mountains', mus: 'sad', title: 'The Last Night', rest: true,
      text: `You find a shelf of rock above the cloudline, where the wind cannot reach, and the stars are very bright. Far below, a pillar of smoke is rising from where Highcairn lies. {if:flag:highcairn_held}Hours later, a lantern blinks from the keep tower: three short, one long. *Holding.*{else}The signal lamp on the keep tower does not answer.{/if}

{if:flag:corvin_ally}Corvin has caught up, somehow, with a coil of rope and a very unconvincing air of having been brave. 'Don't say it,' he says. 'Just don't.'{/if} Above you, a mile of dark rock, and behind it, the Lamp.

'What happens after?' {partner.name} says quietly. 'If we win.'`,
      a: { label: `Tell {partner.name} what you really want, after.`, to: 'c6_ascent', s: `You tell {partner.them} that when this is done, you mean to {player.motivation}. It sounds smaller out loud, and truer. {partner.name} listens to all of it, and says only: 'Good. That's worth climbing a mountain for.'`, fx: { bond: 1, flag: 'shared_motive' } },
      b: { label: `Ask {partner.name} what {partner.they} want.`, to: 'c6_ascent', s: `{partner.name} thinks for a long time. 'I want to {partner.motivation},' {partner.they} say{partner.s}, at last. 'And I want you there when I do.' You do not trust your voice, so you nod.`, fx: { bond: 1, flag: 'shared_motive' } },
      c: [
        { when: 'flag:corvin_ally', label: `Sit with Corvin. He has not made a joke in an hour.`, to: 'c6_ascent', s: `'I owed a man a great deal of money,' Corvin says, to the stars. 'The man is dead now. I'm just... not used to being free of it.' He laughs, once, and it is not a joke. 'Well. I'm here, aren't I?'`, fx: { flag: 'corvin_confided', bond: 0 } },
        { when: 'trait:stoic|trait:patient', label: `Keep watch. The dark will not wait for you to be ready.`, skill: 'inspect', diff: 0.1, to: 'c6_ascent', s: `High above, between the stars, a thread of torches is climbing the mountain: Voss, ahead of you, far ahead. You are not too late. Not yet.`, p: `Far above, a flicker of fire. Torches, or stars.`, f: `You watch the dark and the dark watches back.`, fx_s: { flag: 'saw_voss_lights' }, fx_f: {} },
        { label: `Sleep. You will need it.`, to: 'c6_ascent', s: `For once, nothing wakes you. {partner.name}'s head is on your shoulder, and the shards pulse, slow and steady, like a heartbeat.` },
      ],
    },
  ]);
})(typeof window !== 'undefined' ? window : globalThis);
