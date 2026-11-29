/* intent.js — keyword / synonym matcher for the free-text "D" option. No AI: just word lists, phrases and simple negation. */
(function (g) {
  'use strict';
  const RPG = g.RPG;

  const INTENTS = ['attack', 'sneak', 'persuade', 'intimidate', 'magic', 'heal', 'flee', 'protect', 'inspect', 'trick'];

  // Entries are prefixes ("persuad" matches persuade/persuading). A leading "=" means an exact word (optionally +s/ed/ing).
  const WORDS = {
    attack: 'attack hit strik struck stab slash kill shoot swing =charge smash punch kick slay arrow bash duel cleav slic impal blast =fight fought =cut hack =stomp ambush assault lunge',
    sneak: 'sneak creep stealth tiptoe =hide hid =slip shadow =quiet silent =crawl lurk infiltrat',
    persuade: 'persuad convinc negotiat bargain plead =beg =talk =speak =reason =ask flatter charm bribe appeal diplomat =sing =smile reassur compromis =trade =offer',
    intimidate: 'intimidat threat scare menac bully growl demand =yell =shout =glare frighten terrif =warn',
    magic: 'cast spell magic arcan fireball conjur enchant =ward illus lightning frost mystic incant sorcer wizard =rune levitat =summon',
    heal: 'heal bandag cure pray potion mend =tend treat bless restor medic =drink revive',
    flee: 'flee escape retreat =run =dash withdraw =bail =leave =bolt scatter =vanish',
    protect: 'protect shield guard defend cover shelter rescue =save =block',
    inspect: 'look search inspect examin investigat study =read listen =check observ =scan survey =scout analyz analys =peer =notice =watch =sniff =feel =identify',
    trick: 'trick lie lied deceiv bluff distract feign pretend disguis =con decoy pickpocket lockpick =steal cheat =fool mislead =pick =swap =forge =stall =divert',
  };
  const PHRASES = {
    flee: [/fall back/, /get away/, /back (off|away)/, /make a break/, /run (away|off)/],
    protect: [/in front of/, /stand between/, /take the (hit|blow)/],
    sneak: [/stay (low|hidden|quiet)/, /sneak (past|by|around)/],
    inspect: [/take a closer look/, /have a look/],
    persuade: [/talk (to|with)/, /make a deal/],
    trick: [/pick (the|a) lock/, /create a distraction/],
    heal: [/first aid/, /patch (up|them)/],
    attack: [/go for the/, /charge (in|at|them)/],
  };
  const NEG = new Set(['dont', 'not', 'never', 'no', 'without', 'wont', 'cant', 'cannot', 'refuse', 'avoid']);

  const matchers = {};
  for (const k of INTENTS) {
    matchers[k] = WORDS[k].split(/\s+/).map((w) => (w[0] === '=' ? new RegExp('^' + w.slice(1) + '(s|es|ed|ing)?$') : new RegExp('^' + w)));
  }

  const LABELS = { attack: 'attack', sneak: 'sneak', persuade: 'persuade', intimidate: 'intimidate', magic: 'cast a spell', heal: 'heal', flee: 'flee', protect: 'protect', inspect: 'look closer', trick: 'trick' };

  function normalize(text) {
    return String(text || '').toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }

  /** returns {intent, scores} or null when nothing matched */
  function match(text, opts) {
    opts = opts || {};
    const norm = normalize(text);
    if (!norm) return null;
    const toks = norm.split(' ');
    const scores = {};
    INTENTS.forEach((k) => (scores[k] = 0));
    toks.forEach((t, i) => {
      const negated = (toks[i - 1] && NEG.has(toks[i - 1])) || (toks[i - 2] && NEG.has(toks[i - 2]) && toks[i - 1] !== 'and');
      if (negated) return;
      for (const k of INTENTS) if (matchers[k].some((re) => re.test(t))) scores[k] += 1;
    });
    for (const k of INTENTS) for (const re of PHRASES[k] || []) if (re.test(norm)) scores[k] += 1.5;
    // "help/save {partner}" counts as protecting them
    const pn = normalize(opts.partnerName || '');
    if (pn && (' ' + norm + ' ').includes(' ' + pn + ' ') && /\b(help|save|rescue|shield|cover|guard|defend|protect|carry|pull)/.test(norm)) scores.protect += 2;
    let best = null;
    for (const k of INTENTS) if (scores[k] > 0 && (best === null || scores[k] > scores[best])) best = k;
    return best ? { intent: best, scores } : null;
  }

  RPG.Intent = { INTENTS, LABELS, match, normalize };
})(typeof window !== 'undefined' ? window : globalThis);
