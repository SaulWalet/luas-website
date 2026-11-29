/* Chapter 1 — The Courier of Marrowbrook. Mostly generic: class-flavoured options, names and pronouns. */
(function (g) {
  'use strict';
  g.RPG.addScenes([
    {
      id: 'c1_tavern', ch: 1, start: true, bg: 'tavern', mus: 'tavern', title: 'The Sleeping Stag',
      text: `Rain needles the shutters of the Sleeping Stag, and the whole of Marrowbrook seems to have crowded inside to escape it. The hearth throws honey-coloured light across wet cloaks and stained tables. Near the fire, a travelling bard is murdering a ballad about a hero who never existed.

{partner.name} slides onto the bench beside you with two bowls of stew. {if:rel:romantic}{partner.They} sit{partner.s} close enough that {partner.their} shoulder warms yours, and neither of you moves away.{elif:rel:sibling}{partner.They} steal{partner.s} the bigger heel of bread before you can object, exactly as always.{elif:rel:sworn}{partner.They} touch{partner.es} two fingers to {partner.their} chest, the old sign of your oath, and you return it without thinking.{else}{partner.They} {partner.is} grinning, a sure sign that {partner.they} {partner.has} opinions about the singer.{/if}

You are {player.name}, and tonight is the first quiet evening in a month. It will not last.`,
      a: { label: `Listen to the bard. Even bad ballads hide a grain of truth.`, skill: 'inspect', diff: 0.1, to: 'c1_courier',
        s: `Between verses you catch it: an old tale of a **Lamp** burning under a mountain, and a dragon that sleeps for as long as the flame lives. The bard sings it as legend. The way the old woman beside you crosses herself says otherwise.`,
        p: `You catch pieces: a lamp, a mountain, something sleeping. The rest drowns in applause.`, f: `The song is as hollow as the singer. You learn nothing but a few bad rhymes.`,
        fx_s: { flag: 'lore_lamp', log: `Heard the legend of the Undying Lamp in the Sleeping Stag.` }, fx_f: {} },
      b: [
        { when: 'class:bard', label: `Borrow the bard's lute and show the room how it's done.`, skill: 'persuade', diff: 0.05, to: 'c1_courier',
          s: `The room goes quiet, then roars. Hobb the innkeeper wipes his eyes and sends a free flagon your way. By the final chorus half the tavern would follow you anywhere.`,
          p: `You make it most of the way through before the lute-strings give out. The applause is generous.`,
          f: `A string snaps and takes a tooth of your dignity with it. {partner.name} politely pretends not to know you.`, fx_s: { flag: 'crowd_friend', bond: 1 }, fx_f: {} },
        { when: 'class:fighter', label: `Accept the blacksmith's arm-wrestling challenge.`, skill: 'force', diff: 0.1, to: 'c1_courier',
          s: `The blacksmith's knuckles hit the table with a bang. The tavern erupts, and Hobb slides you a bowl of the good stew.`,
          p: `A long, shaking draw. You lose by a whisker, and the blacksmith buys you a drink for the effort.`, f: `Your wrist folds like wet paper. The room cheers the blacksmith, and you.`, fx_s: { flag: 'crowd_friend' }, fx_f: {} },
        { when: 'class:rogue|class:ranger', label: `Watch the card game by the window, and the purses of those playing it.`, skill: 'trick', diff: 0.12, to: 'c1_courier',
          s: `You lift a silver coin and, more usefully, a rumour: masked riders passed through at dusk and did not stop for ale.`, p: `You catch half a rumour about riders on the road before a card player eyes you narrowly.`,
          f: `A hand clamps your wrist. 'Looking for something?' You smile your way out of it.`, fx_s: { flag: 'hobb_warned' }, fx_f: {} },
        { when: 'class:mage|class:cleric', label: `Share a quiet word with the old woman by the fire. She keeps staring at your hands.`, skill: 'inspect', diff: 0.1, to: 'c1_courier',
          s: `'You carry a lamp-light in you,' she murmurs, 'or you will soon.' She will say no more, but you leave with the sense of having been weighed.`, p: `She mutters about lamps and mountains. It could be wisdom; it could be the cider.`, f: `She sleeps mid-sentence, snoring gently.`, fx_s: { flag: 'lore_lamp' }, fx_f: {} },
        { label: `Chat with Hobb the innkeeper while he refills your mug.`, skill: 'persuade', diff: 0.05, to: 'c1_courier',
          s: `Hobb leans in. 'Riders passed through at dusk. Masked. Didn't stop for ale. I don't trust folk who skip ale.'`, p: `Hobb talks about the weather, the price of barley, and his bad knee. Somewhere in there, a mention of 'strangers on the road.'`,
          f: `Hobb is busy. You get a grunt, and a half-filled mug.`, fx_s: { flag: 'hobb_warned' }, fx_f: {} },
      ],
      c: [
        { label: `Sit back with {partner.name} and let the evening be quiet.`, to: 'c1_courier', s: `{partner.name} tells the worst joke you've heard all year, and you laugh until your ribs ache. For a few minutes the world is small and safe.`, fx: { bond: 1 } },
      ],
    },

    {
      id: 'c1_courier', ch: 1, bg: 'tavern', mus: 'tension', title: 'A Stranger in the Rain', sfx: 'door',
      onEnter: { item: 'shard1', log: `A dying Lamplighter courier pressed a glowing sunstone shard into your hand.` },
      text: `The door bursts open on a gust of wind and rain. A man stumbles in, cloak black with water and something darker. A black-fletched arrow juts from his back. He makes it three steps before his knees give way.

'The Lamp,' he gasps, as the room falls silent. He wears the grey-and-gold badge of the Lamplighters, an order everyone thought dead a century ago. 'Highcairn. The Warden. They're coming for the shard...'

{partner.name} is already moving. The man's fist closes around your wrist and presses something warm into your palm: a sliver of amber stone, glowing faintly, like a coal remembering fire. 'Don't let the Ashen Hand—'

His grip goes slack.`,
      a: { label: `Check the courier. Perhaps he can still be saved.`, skill: 'heal', diff: 0.25, to: 'c1_riders',
        s: `Your hands find the wound, and you coax a breath from him, enough for two more sentences. 'Three shards. The Warden knows.' Then peace takes him.`,
        p: `You slow the bleeding, but not enough. He whispers one word, 'Highcairn,' and nothing more.`, f: `There is too much blood. He is gone before you have decided where to press.`,
        fx_s: { flag: 'courier_heard' }, fx_f: {} },
      b: [
        { when: 'class:ranger|class:rogue', label: `Study the arrow. Whoever shot it left a signature.`, skill: 'inspect', diff: 0.1, to: 'c1_riders',
          s: `Black fletching, red thread at the nock: the mark of the Ashen Hand's riders. You will know it when you see it again.`, p: `Black fletching, certainly. Beyond that, the arrow keeps its secrets.`, f: `Just an arrow. Your fingers come away red and no wiser.`, fx_s: { flag: 'knows_riders' }, fx_f: {} },
        { when: 'class:cleric', label: `Say the Lamplighter's last rite over him.`, to: 'c1_riders',
          s: `The old words come easily. {partner.name} bows {partner.their} head. Something warm in the shard answers, as though listening.`, fx: { bond: 1, flag: 'last_rite' } },
        { when: 'class:mage', label: `Examine the shard before anything else.`, skill: 'inspect', diff: 0.1, to: 'c1_riders',
          s: `Sunstone, the mineral Lamplighters once used to carry light itself, and it is tuned to something far away to the north.`, p: `Sunstone, you think. Beyond that it hums, and the hum means something you cannot yet read.`, f: `The shard is warm and beautiful and utterly unhelpful.`, fx_s: { flag: 'knows_shard' }, fx_f: {} },
        { label: `Take the satchel as well as the shard. He would want it used.`, to: 'c1_riders',
          s: `The satchel holds a Lamplighter's badge and a sealed letter, soaked past reading. You keep both.`, fx: { flag: 'badge' } },
      ],
      c: { label: `Bar the door. Whoever did this is not far behind.`, skill: 'force', diff: 0.12, to: 'c1_riders',
        s: `The bar drops with a boom, and {partner.name} drags a table across it. You buy yourselves seconds, and seconds are everything.`,
        p: `The bar falls, but the wood is old and the door shudders. It will not hold long.`, f: `The bar is warped and will not seat. In the yard outside, hooves.`,
        fx_s: { flag: 'barred' }, fx_p: { flag: 'barred' }, fx_f: {} },
    },

    {
      id: 'c1_riders', ch: 1, bg: 'tavern', mus: 'tension', title: 'The Calm Voice',
      text: `Torchlight slides across the shutters. Hooves, a dozen at least, and the creak of leather. A voice outside, calm as a priest: 'The courier carried something that belongs to us. Send it out and no one need be hurt.'

Hobb shrinks behind the bar, and the crowd shrinks with him. Masked figures in ash-grey cloth are already filing past the windows. Three at the front door; more at the back. {if:flag:barred}The barred door buys you a breath.{else}The front door is already shuddering.{/if}

{partner.name} looks at you and nods once: {partner.they} {partner.is} with you, whatever you choose.`,
      a: { label: `Fight them here, with the hearth at your back.`, to: 'c1_inn_fight', fx: { flag: 'fought_inn' } },
      b: { label: `Slip out through the kitchen with {partner.name}.`, skill: 'sneak', diff: 0.18, to: 'c1_forest', to_f: 'c1_inn_fight',
        s: `Hobb's cellar hatch leads to a root tunnel, which comes up in the orchard. Behind you the Ashen Hand are still politely waiting at the front door.`,
        p: `You make it out, but a crate clatters and a rider's head turns. 'There!' You run.`,
        f: `The kitchen door opens on a masked face. 'Evening,' says the rider, and draws.`,
        fx_s: { flag: 'fled_clean' }, fx_p: { hp: -3, flag: 'hunted_close' }, fx_f: {} },
      c: [
        { when: 'class:mage', label: `Hurl a flash of light into the doorway.`, skill: 'magic', diff: 0.12, to: 'c1_inn_fight',
          s: `White fire bursts across the doorway. Two riders stagger back, blind. There are fewer left to fight.`, p: `The flash catches one rider squarely. The others squint, cursing.`, f: `The light fizzles to a candle flicker, and gets you noticed.`,
          fx_s: { flag: 'stunned_riders' }, fx_p: { flag: 'stunned_riders' }, fx_f: {} },
        { when: 'class:rogue', label: `Snuff the lanterns and turn the room into a trap.`, skill: 'trick', diff: 0.12, to: 'c1_inn_fight',
          s: `Darkness drops on the room like a blanket. You know where every table stands; they do not. The first rider through the door finds a leg across his shins.`, p: `Most of the lanterns go out. The rest are enough to see by.`, f: `You knock over a lantern. Hot oil, and no help at all.`,
          fx_s: { flag: 'stunned_riders' }, fx_p: { flag: 'stunned_riders' }, fx_f: { hp: -3 } },
        { when: 'class:bard', label: `Call out that the Duke's guard is on the road. Bluff them.`, skill: 'trick', diff: 0.22, to: 'c1_inn_fight', to_s: 'c1_forest',
          s: `A beat of silence outside. 'Ride,' says the calm voice. 'We will find them elsewhere.' Hooves recede into the rain. Your knees are not quite steady.`, p: `Confusion outside. Two riders hesitate, and that is all you needed.`, f: `'The Duke's guard,' the calm voice repeats. 'Is in Veldmere, a week away. Try again.'`,
          fx_s: { flag: 'bluffed' }, fx_p: { flag: 'stunned_riders' }, fx_f: {} },
        { label: `Overturn a table as a barricade and brace it.`, skill: 'force', diff: 0.12, to: 'c1_inn_fight',
          s: `The table lands hard and splinters one cutthroat's shin as he comes through. The barricade holds.`, p: `The table lands crooked, but it forces them to come at you one at a time.`, f: `The table is heavier than it looks. You wrench your shoulder.`, fx_s: { flag: 'stunned_riders' }, fx_p: { flag: 'stunned_riders' }, fx_f: { hp: -3 } },
      ],
      free: {
        persuade: { skill: 'persuade', diff: 0.3, to: 'c1_inn_fight', to_s: 'c1_forest', s: `You call out terms. The calm voice 'considers' them, and while it does you vanish through the kitchen.`, p: `The talk buys a few seconds. You spend them well.`, f: `'A fine speech,' says the voice. 'Now the door.'`, fx_p: { flag: 'stunned_riders' }, fx_f: {} },
        intimidate: { skill: 'intimidate', diff: 0.28, to: 'c1_inn_fight', s: `You promise the doorway something awful. For a long second, nobody comes through it.`, p: `Your threat lands on one rider's nerves, if not the rest.`, f: `Laughter, and then the door.`, fx_s: { flag: 'stunned_riders' }, fx_p: { flag: 'stunned_riders' }, fx_f: {} },
        magic: { skill: 'magic', diff: 0.12, to: 'c1_inn_fight', s: `Your spell blasts light across the doorway. The riders reel.`, p: `Your spell sputters, but gives them pause.`, f: `Nothing answers.`, fx_s: { flag: 'stunned_riders' }, fx_p: { flag: 'stunned_riders' }, fx_f: {} },
        trick: { skill: 'trick', diff: 0.25, to: 'c1_inn_fight', to_s: 'c1_forest', s: `Your ruse works so well that you are in the orchard before anyone realises.`, p: `The ruse costs them a few seconds.`, f: `They are not fooled.`, fx_p: { flag: 'stunned_riders' }, fx_f: {} },
        flee: { skill: 'flee', diff: 0.25, to: 'c1_forest', to_f: 'c1_inn_fight', s: `You are through the kitchen and into the dark before the first rider crosses the threshold.`, p: `You make it out with a rider's torch at your back.`, f: `The kitchen door is blocked. You turn and draw.`, fx_p: { flag: 'hunted_close' }, fx_f: {} },
        inspect: { to: 'c1_inn_fight', s: `You scan the riders and the room, and spot the one with a captain's cord on his arm. You will remember that.`, fx: { flag: 'knows_captain' } },
      },
    },

    {
      id: 'c1_inn_fight', ch: 1, bg: 'tavern', mus: 'combat', title: 'Steel in the Stag', sfx: 'clash',
      text: `The front door explodes inward. Steel rings, benches skid, a tray of tankards goes up like startled birds, and the Sleeping Stag becomes a battlefield.`,
      combat: {
        dmgMult: 1.25,
        enemies: [{ type: 'cutthroat' }, { type: 'cutthroat' }, { type: 'cutthroat', when: '!flag:stunned_riders&!flag:barred' }],
        win: 'c1_forest', lose: 'c1_inn_lost',
        tactic: { label: `Kick the hearth-log into their feet.`, skill: 'force', diff: 0.1, dmg: [8, 12], stun: true, s: `A spray of embers and burning wood scatters across the floorboards. The cutthroats howl and stagger.`, p: `The log rolls. One cutthroat hops clear; the others are not so quick.`, f: `The log rolls to a halt against a table leg, hissing.` },
        winText: `The last cutthroat folds over a bench and does not rise. The tavern is a ruin of splinters and spilled ale. Hobb peeks out from behind the bar. 'You owe me for the stools,' he whispers, and then, to everyone's surprise, laughs. There is no time to celebrate: a second party's hoofbeats sound on the road. It is time to leave Marrowbrook.`,
        winFx: { flag: 'inn_won', log: `Fought off the Ashen Hand in the Sleeping Stag.` },
        loseText: `A cutthroat's boot finds your ribs. The floor tilts, and the world goes dark at the edges. You hear {partner.name} shouting your name. Then you hear nothing at all.`,
        loseFx: { flag: 'inn_lost' },
      },
    },

    {
      id: 'c1_inn_lost', ch: 1, bg: 'tavern', mus: 'sad', title: 'The Barn Behind the Inn',
      text: `You wake to the smell of hay and horse. The barn behind the inn. Hobb's thin face hovers above you, and {partner.name} is wringing out a cloth with shaking hands. Your ribs ache.

The Ashen Hand searched the courier's body, found nothing, and rode off to look elsewhere. The shard is still in your fist; you don't remember closing it. 'They'll be back by dawn with more,' Hobb says. 'Take my back path. Go.'`,
      a: { label: `Take Hobb's back path into the woods.`, to: 'c1_forest' },
      b: { label: `Let {partner.name} patch you up first.`, to: 'c1_forest', s: `{partner.name} works in silence, jaw tight. 'You scared me,' {partner.they} mutter{partner.s}, and neither of you says more.`, fx: { bond: 1, hp: 6 } },
      c: [
        { when: 'class:cleric', label: `Heal yourself with a prayer.`, to: 'c1_forest', s: `The prayer is half-remembered and half-wishful, and warmth floods you anyway.`, fx: { hp: 10, cure: true } },
        { label: `Gulp a mouthful of Hobb's brandy and grit your teeth.`, to: 'c1_forest', s: `The brandy burns all the way down, and the ache dulls to something you can walk on.`, fx: { hp: 3 } },
      ],
    },

    {
      id: 'c1_forest', ch: 1, bg: 'forest', mus: 'tension', title: 'The Greywillow Wood',
      text: `{if:flag:inn_won}You leave Marrowbrook with the smell of smoke and spilled ale in your clothes.{elif:flag:inn_lost}Hobb's back path is narrow and slick, and every step hurts.{elif:flag:bluffed}The riders have gone, but not far, and not for long.{else}You break out of the orchard into the dark with your pulse hammering.{/if} The Greywillow Wood closes around you, huge and black and dripping.

Behind you, hooves. Not the dozen from the inn: a hunting party, spread wide, torches bobbing between the trunks like falling stars. They are quick, and they know these woods better than you do. {if:flag:hunted_close}One of them saw you leave. They are closer than you would like.{/if}

{partner.name} tugs your sleeve and points. A deer-trail to the left, a gully full of brambles to the right, the open ride of the old road ahead: fast, but exposed.`,
      a: { label: `Take the deer-trail.`, skill: 'flee', diff: 0.15, to: 'c1_ravine',
        s: `The trail is narrow but clear, and you run it like water down a gutter.`, p: `You make good time, but the brambles take their toll.`,
        f: `A root catches your foot and you go down hard. By the time you are up, the torches are very close.`,
        fx_s: { flag: 'lost_riders' }, fx_p: { hp: -3 }, fx_f: { hp: -5, cond: 'bruised' } },
      b: [
        { when: 'class:ranger', label: `Read the forest, and lead them in circles.`, skill: 'inspect', diff: 0.1, to: 'c1_ravine',
          s: `Moss, broken twigs, the wind on your cheek. You lay a false trail, double back through a stream, and the torches scatter in the wrong direction.`, p: `You lose most of them. One keeps coming.`, f: `You misread a track and nearly run into a rider. You back away, heart pounding.`,
          fx_s: { flag: 'lost_riders' }, fx_f: { hp: -3 } },
        { when: 'class:rogue', label: `Scatter a false trail and vanish into the underbrush.`, skill: 'trick', diff: 0.12, to: 'c1_ravine',
          s: `A dropped glove here, a snapped twig there. The hunters follow them with great confidence in precisely the wrong direction.`, p: `The false trail works on half of them.`, f: `A hunter sees you drop the glove. 'There!'`, fx_s: { flag: 'lost_riders' }, fx_f: { hp: -3 } },
        { when: 'class:mage', label: `Spin a fog of cold mist between the trees.`, skill: 'magic', diff: 0.15, to: 'c1_ravine',
          s: `The mist pours between the trunks like milk. The torches turn into hazy smudges, then into nothing.`, p: `The mist thickens enough to slow them, but not to stop them.`, f: `The spell frays into a cold drizzle. You are only wetter.`,
          fx_s: { flag: 'lost_riders' }, fx_f: {} },
        { label: `Push through the gully, brambles and all.`, skill: 'endure', diff: 0.2, to: 'c1_ravine',
          s: `The brambles tear at you, but they tear at the riders' horses even worse. They turn back.`, p: `You emerge scratched and furious, with a head start.`, f: `The gully is deeper than it looked. You emerge bruised, torn, and not alone.`,
          fx_s: { flag: 'lost_riders' }, fx_p: { hp: -3 }, fx_f: { hp: -5, cond: 'bruised' } },
      ],
      c: [
        { when: 'class:fighter', label: `Turn and charge their lead rider before the others arrive.`, skill: 'force', diff: 0.25, to: 'c1_ravine',
          s: `Your charge unhorses him in a tangle of hooves. The others hesitate, rattled, and you vanish into the dark before they remember to be brave.`, p: `You knock the lead rider from the saddle but take a cut doing it.`, f: `The rider's horse rears. You eat a hoof, and run.`,
          fx_s: { flag: 'lost_riders', bond: -1 }, fx_p: { hp: -4 }, fx_f: { hp: -7, cond: 'bruised' } },
        { label: `Race down the open road.`, skill: 'flee', diff: 0.28, to: 'c1_ravine',
          s: `You hit the road at full sprint and gain a hundred yards before they know it.`, p: `An arrow whistles past your ear. You keep running.`, f: `An arrow punches through your cloak and into meat.`,
          fx_s: { flag: 'lost_riders' }, fx_p: { hp: -4 }, fx_f: { hp: -7, cond: 'bruised' } },
      ],
    },

    {
      id: 'c1_ravine', ch: 1, bg: 'forest', mus: 'tension', title: 'The Rope Bridge',
      text: `The trail ends at a ravine. Fifty feet of nothing, white water roaring at the bottom, and a rope bridge older than your grandmother sagging across it. {partner.name} is already testing the first plank.

Behind you, the torches. {if:flag:lost_riders}Distant now, but coming.{else}Close. Very close.{/if}`,
      a: { label: `Cross at a run, {partner.name} first.`, skill: 'flee', diff: 0.15, to: 'c1_camp',
        s: `The bridge sways and groans and holds. On the far side you both collapse in the ferns, laughing from sheer nerves.`, p: `A plank cracks under your boot, and you drop to one knee with your heart in your mouth. You make it, shaking.`,
        f: `A plank gives way. You catch the ropes, barely, and haul yourself up with raw hands and rawer nerves.`, fx_s: { bond: 1 }, fx_f: { hp: -6, cond: 'bruised' } },
      b: [
        { when: 'class:ranger|class:fighter', label: `Cross, then cut the ropes before anyone follows.`, skill: 'force', diff: 0.15, to: 'c1_camp',
          s: `The ropes part in two strokes, and the old bridge folds into the mist. The riders arrive to find nothing but a roaring gap.`, p: `You cut one rope, then the other, and the bridge sags away just as a rider sets foot on it. He scrambles back.`, f: `The ropes are tougher than they look. You saw until your arms burn, and by then the riders have found another way around.`,
          fx_s: { flag: 'cut_bridge' }, fx_p: { flag: 'cut_bridge' }, fx_f: {} },
        { label: `Hide in the shadow beneath the bridge.`, skill: 'sneak', diff: 0.22, to: 'c1_camp',
          s: `You press into the rock under the bridge, breath held, as boots thunder overhead and fade.`, p: `You get under the bridge, but a loose stone falls, and a rider pauses overhead. Eventually he moves on.`, f: `Your foothold crumbles. You and {partner.name} scrabble up the far side with raw hands, and nobody is fooled.`,
          fx_p: { hp: -2 }, fx_f: { hp: -5, cond: 'bruised' } },
      ],
      c: [
        { when: 'class:mage|class:rogue', label: `Loosen the planks so the next rider through takes a fall.`, skill: 'trick', diff: 0.18, to: 'c1_camp',
          s: `The first rider onto the bridge discovers the gap in the planks the hard way. The others decide that they are not that curious about you after all.`, p: `You loosen a few planks. Enough to slow them. Not enough to stop them.`, f: `A plank comes away in your hand and takes a piece of your balance with it.`, fx_s: { flag: 'cut_bridge' }, fx_f: { hp: -4 } },
        { label: `Make a stand at the bridge's mouth.`, skill: 'force', diff: 0.25, to: 'c1_camp',
          s: `You hold the narrow mouth of the bridge. One rider goes into the ravine, and the rest lose their enthusiasm.`, p: `You hold them long enough for {partner.name} to cross and cut the far rope.`, f: `They are too many. You tumble back across the bridge with the whole crowd at your heels.`,
          fx_s: { flag: 'cut_bridge' }, fx_p: { hp: -4, flag: 'cut_bridge' }, fx_f: { hp: -6, cond: 'bruised' } },
      ],
    },

    {
      id: 'c1_camp', ch: 1, bg: 'forest', mus: 'explore', title: 'A Hollow Beneath the Oak', rest: true,
      text: `You finally stop in a hollow beneath a fallen oak, where the rain has not reached and the ground is almost dry. No fire; too risky. {partner.name} shares the last of Hobb's bread, and the shard glows between you like a small sleeping star.

For a while neither of you speaks. The woods tick and drip.

'Do you remember,' {partner.name} says at last, 'when we {partner.met}?'`,
      a: { label: `Remember it together.`, to: 'c1_pell', s: `You trade the story back and forth, correcting each other's details, until the tension in both of you unwinds. By the end {partner.name} is laughing quietly into {partner.their} sleeve.`, fx: { bond: 1, log: `Shared a quiet night in the woods and remembered how you and {partner.name} first met.` } },
      b: { label: `Take first watch while {partner.name} sleeps.`, skill: 'inspect', diff: 0.1, to: 'c1_pell',
        s: `From the oak's shadow you notice what you would have missed otherwise: cabin-smoke to the north, and an old pilgrim path leading toward it.`, p: `You see smoke, maybe, a long way off. Or fog.`, f: `You watch the dark until your eyes ache, and see only dark.`, fx_s: { flag: 'saw_smoke' }, fx_f: {} },
      c: [
        { when: 'class:bard', label: `Hum a low tune for {partner.name} to fall asleep to.`, to: 'c1_pell', s: `The tune is one you have not sung in years. {partner.name} is asleep before the second verse, and you sing on, softly, for yourself.`, fx: { bond: 1 } },
        { when: 'class:mage|class:cleric', label: `Weave a small warding circle around the hollow.`, skill: 'magic', diff: 0.1, to: 'c1_pell',
          s: `A hush of pale light settles over the hollow. You sleep without dreams.`, p: `The ward holds for part of the night. You wake once, uneasy, and weave it again.`, f: `The ward flickers out. You sleep light, and wake stiff.`, fx_s: { flag: 'warded' }, fx_f: {} },
        { label: `Ask {partner.name} what {partner.they} think the shard is.`, to: 'c1_pell', s: `'Trouble,' says {partner.name}, and that is the only answer either of you has.` },
      ],
    },

    {
      id: 'c1_pell', ch: 1, bg: 'forest', mus: 'explore', title: 'The Man with the Daylight Lantern',
      text: `Dawn finds you at the edge of a clearing where a bent old man is tending a lantern that has no business burning in daylight. He sets it down as you approach, studies the shard in your hand, and sighs like a man whose worst news has just arrived.

'Pell,' he says. 'Lamplighter, once. Hermit, now. You carry one of the three. I would say congratulations, but I know what it costs.'

He nods toward the mountains where, impossibly far off, a ribbon of smoke rises from a fortress built into the slope. Highcairn. 'The Lamp is dying. When it goes out, something that sleeps under that mountain wakes up.' He holds out a small brass charm. 'Take this. You'll need it.'`,
      a: { label: `Accept the charm and thank him properly.`, to: 'c1_gate', s: `Pell closes your fingers around a brass lantern no bigger than a thumb. It is warm. 'For when the dark gets personal,' he says.`, fx: { item: 'charm' } },
      b: { label: `Press him for what sleeps under the mountain.`, skill: 'persuade', diff: 0.15, to: 'c1_gate',
        s: `Pell hesitates. 'A mother,' he says. 'Not an enemy. Not exactly. Ask the Warden about the pact. If she is honest.' He gives you the charm too.`, p: `He says only: 'Ask the Warden about the pact.' He gives you the charm and shuts his mouth like a trap.`, f: `'The dead should keep their secrets,' he says, and presses the charm into your hand to end the matter.`,
        fx_s: { item: 'charm', flag: 'knows_pact_hint' }, fx_p: { item: 'charm' }, fx_f: { item: 'charm' } },
      c: [
        { when: 'class:cleric|class:bard', label: `Offer Pell your bread and your company before you go.`, to: 'c1_gate',
          s: `He eats like a man who has not in days. Afterward he gives you the charm and a blessing, and speaks with more warmth: 'The Lamp was never meant to be a prison. Remember that.'`, fx: { item: 'charm', flag: 'knows_pact_hint', bond: 1 } },
        { label: `Ask which road to Highcairn is safest.`, skill: 'inspect', diff: 0.1, to: 'c1_gate',
          s: `He draws it in the dirt with a stick: the old quarry track, no patrols, no riders. You take the charm and go.`, p: `He mutters something about the quarry road and presses the charm on you.`, f: `He says only 'uphill' and presses the charm on you.`,
          fx_s: { flag: 'quarry_path', item: 'charm' }, fx_p: { item: 'charm' }, fx_f: { item: 'charm' } },
      ],
      free: {
        persuade: { skill: 'persuade', diff: 0.12, to: 'c1_gate', s: `Pell warms to you. 'Mind the pact,' he says. 'Mind the pact, and the Warden's honesty.' He gives you the charm.`, p: `Pell nods, tight-lipped, and gives you the charm.`, f: `Pell sighs, and gives you the charm anyway.`, fx_s: { item: 'charm', flag: 'knows_pact_hint' }, fx_p: { item: 'charm' }, fx_f: { item: 'charm' } },
        inspect: { skill: 'inspect', diff: 0.1, to: 'c1_gate', s: `You study the lantern. It burns with no oil, and a tiny ring of lamplighter's script runs around its base: *Keep the flame, keep the peace.* Pell gives you the charm.`, p: `The lantern burns with no oil. Pell gives you the charm.`, f: `Pell gives you the charm and steers you out.`, fx_s: { item: 'charm', flag: 'knows_pact_hint' }, fx_p: { item: 'charm' }, fx_f: { item: 'charm' } },
        intimidate: { skill: 'intimidate', diff: 0.35, to: 'c1_gate', s: `Pell blinks. 'I was frightened of better,' he says, and tells you a little just to be rid of you. He gives you the charm.`, p: `Pell raises a bushy brow, and gives you the charm.`, f: `Pell chuckles. 'I have seen dragons, child.' He gives you the charm and shoos you off.`, fx_s: { item: 'charm', flag: 'knows_pact_hint' }, fx_p: { item: 'charm' }, fx_f: { item: 'charm', bond: -1 } },
      },
    },

    {
      id: 'c1_gate', ch: 1, bg: 'castle', mus: 'explore', title: 'The Gates of Highcairn',
      text: `By dusk you reach Highcairn: a fortress-town stacked up the mountainside in tiers of grey stone and amber windows, with Cinderspire rising behind it like a black tooth. Smoke, lantern-light, and the sound of bells.

At the gate two sentries cross halberds. 'Name and business,' says the elder of them. Then he notices the shard glowing faintly in your hand, and adds, much more quietly, 'Oh. Oh no. Wait here.'

{partner.name} leans close. 'Whatever this is, it just got a lot bigger than a courier's errand.'`,
      a: { label: `Show the shard openly and ask for Warden Tamsin.`, skill: 'persuade', diff: 0.05, to: 'c2_warden', s: `The sentries exchange glances, and the gate opens before you finish the sentence.`, p: `They hold their halberds a little longer than necessary, then wave you through.`, f: `They ask for your weapons. {partner.name} hands over a few, with a look.`, fx_s: { flag: 'gate_goodwill' }, fx_f: {} },
      b: [
        { when: 'class:fighter', label: `Salute the sentries, soldier to soldier.`, skill: 'persuade', diff: 0.05, to: 'c2_warden', s: `The elder sentry's back straightens before he knows it. 'Right this way, sir. Madam. Whichever you prefer.'`, p: `The elder sentry gives you a nod that is almost respect.`, f: `The sentry squints. 'You hold that shield wrong,' he says, but lets you in.`, fx_s: { flag: 'gate_goodwill' }, fx_f: {} },
        { label: `Say nothing and let the sentries decide.`, to: 'c2_warden', s: `They decide quickly: an escort of four, and no chance to run. Your hands stay visible.` },
      ],
      c: { label: `Let {partner.name} do the talking.`, to: 'c2_warden', s: `{partner.name} smiles, and has the sentries laughing in four sentences. By the fifth, you are through.`, fx: { bond: 1, flag: 'gate_goodwill' } },
    },
  ]);
})(typeof window !== 'undefined' ? window : globalThis);
