#!/usr/bin/env node
/* validate.js — static checks on the story graph.
   Run:  node tools/validate.js [--story <id>|all] [--selftest]     (default: every story, one report each; --selftest uses the first story)
   Checks: scene targets exist, no dead ends, endings reachable, every scene reaches an ending, every slot has a default,
   condition atoms valid, flags used are set somewhere, template variables resolve for many character setups,
   plus a personalisation-density report per chapter. Exit code 1 on any error. */
const RPG = require('./load');
const D = RPG.DATA, TPL = RPG.template, SC = RPG.SCENES;
const SELFTEST = process.argv.includes('--selftest');
const si = process.argv.indexOf('--story');
const STORY = si > 0 ? process.argv[si + 1] : SELFTEST ? 'ember' : 'all';
if (STORY === 'all') { // one child process per story: independent reports and exit codes
  let bad = 0;
  for (const id of Object.keys(RPG.STORIES)) { console.log(`\n===== story: ${id} =====`); const r = require('child_process').spawnSync(process.execPath, [__filename, '--story', id], { stdio: 'inherit' }); if (r.status !== 0) bad++; }
  process.exit(bad ? 1 : 0);
}
if (!RPG.STORIES[STORY]) { console.error('unknown story: ' + STORY + ' (have: ' + Object.keys(RPG.STORIES).join(', ') + ')'); process.exit(2); }
const STORYDEF = RPG.STORIES[STORY];
const CHAPS = Object.keys(STORYDEF.chapters).map(Number).sort((a, b) => a - b), FIRST = CHAPS[0], LAST = CHAPS[CHAPS.length - 1];
if (SELFTEST) {
  /* inject known-bad scenes; every defect below MUST be reported, otherwise the validator is not doing its job */
  RPG.addScenes([
    { id: 'zz_bad_target', ch: 1, bg: 'forest', mus: 'explore', title: 't', text: 'x', a: { label: 'a', to: 'nowhere_scene' }, b: { label: 'b', to: 'c1_gate' }, c: { label: 'c', to: 'c1_gate' } },
    { id: 'zz_dead_end', ch: 1, bg: 'forest', mus: 'explore', title: 't', text: 'x', a: { label: 'a' }, b: { label: 'b', to: 'c1_gate' }, c: { label: 'c', to: 'c1_gate' } },
    { id: 'zz_bad_var', ch: 1, bg: 'forest', mus: 'explore', title: 't', text: 'Hello {player.nmae} and {partner.sharedMemry}', a: { label: 'a', to: 'c1_gate' }, b: { label: 'b', to: 'c1_gate' }, c: { label: 'c', to: 'c1_gate' } },
    { id: 'zz_no_default', ch: 1, bg: 'forest', mus: 'explore', title: 't', text: 'x', a: { when: 'class:rogue', label: 'a', to: 'c1_gate' }, b: { label: 'b', to: 'c1_gate' }, c: { label: 'c', to: 'c1_gate' } },
    { id: 'zz_bad_tag', ch: 1, bg: 'forest', mus: 'explore', title: 't', text: '{if:class:wizard}x{/if}{if:flag:never_set}y{/if}', a: { label: 'a', to: 'c1_gate' }, b: { label: 'b', to: 'c1_gate' }, c: { label: 'c', to: 'c1_gate' } },
    { id: 'zz_player_titan', ch: 1, bg: 'forest', mus: 'explore', title: 't', text: '{if:build:titanic}the hero cannot be titanic{/if}', a: { label: 'a', to: 'c1_gate' }, b: { label: 'b', to: 'c1_gate' }, c: { label: 'c', to: 'c1_gate' } },
    { id: 'zz_unclosed', ch: 1, bg: 'forest', mus: 'explore', title: 't', text: '{if:class:rogue}never closed', a: { label: 'a', to: 'c1_gate' }, b: { label: 'b', to: 'c1_gate' }, c: { label: 'c', to: 'c1_gate' } },
    { id: 'zz_two_choices', ch: 1, bg: 'forest', mus: 'explore', title: 't', text: 'x', a: { label: 'a', to: 'c1_gate' }, b: { label: 'b', to: 'c1_gate' } },
    { id: 'zz_loop_a', ch: 1, bg: 'forest', mus: 'explore', title: 't', text: 'x', a: { label: 'a', to: 'zz_loop_b' }, b: { label: 'b', to: 'zz_loop_b' }, c: { label: 'c', to: 'zz_loop_b' } },
    { id: 'zz_loop_b', ch: 1, bg: 'forest', mus: 'explore', title: 't', text: 'x', a: { label: 'a', to: 'zz_loop_a' }, b: { label: 'b', to: 'zz_loop_a' }, c: { label: 'c', to: 'zz_loop_a' } },
  ]);
}
const errors = [], warns = [];
const err = (m) => errors.push(m);
const warn = (m) => warns.push(m);
const ids = Object.keys(SC).filter((id) => SC[id].story === STORY); // this story's scenes only; a target in another story is an error (checked below)
if (!ids.length) err(`story "${STORY}" has no scenes`);
if (!STORYDEF.title || !STORYDEF.start) err('defineStory needs a title and a start scene');

const BG = ['forest', 'tavern', 'village', 'dungeon', 'mountains', 'castle', 'city', 'lair', 'siege', 'arena', 'manor'];
const MUS = ['explore', 'tavern', 'tension', 'combat', 'boss', 'sad', 'victory'];
const FX_KEYS = ['bond', 'hp', 'php', 'mp', 'cond', 'pcond', 'cure', 'rest', 'flag', 'unflag', 'item', 'lose', 'log', 'clue', 'ctr'];
const scan = (str) => { try { return TPL.scan(str); } catch (e) { return { vars: [], conds: [] }; } }; // never crash the report on a broken template
const arr = (x) => (x === undefined || x === null ? [] : Array.isArray(x) ? x : [x]);

/* ---------- catalogue of valid tags / flags ---------- */
const tagSet = new Set();
for (const px of ['', 'p.']) {
  Object.keys(D.classes).forEach((k) => tagSet.add(px + 'class:' + k));
  Object.keys(D.backgrounds).forEach((k) => tagSet.add(px + 'bg:' + k));
  Object.keys(D.traits).forEach((k) => tagSet.add(px + 'trait:' + k));
  Object.keys(D.flaws).forEach((k) => tagSet.add(px + 'flaw:' + k));
  Object.keys(D.fears).forEach((k) => tagSet.add(px + 'fear:' + k));
  Object.keys(D.motives).forEach((k) => tagSet.add(px + 'mot:' + k));
  Object.keys(D.pronouns).forEach((k) => tagSet.add(px + 'pro:' + k));
  tagSet.add(px + 'caster');
  Object.keys(D.bodyTables).forEach((t) => Object.keys(D.bodyTables[t]).forEach((k) => { const only = D.bodyTables[t][k].only; if (only && (only === 'partner') !== (px === 'p.')) return; if (px === 'p.' && D.partnerFixed[t] && D.partnerFixed[t] !== k) return; tagSet.add(px + t + ':' + k); })); // partner-only tags exist only with the p. prefix; the partner's fixed attributes (height, build) have ONE value, so a test for any other value is dead code and reported as an unknown tag
}
Object.keys(D.rels).forEach((k) => tagSet.add('rel:' + k));
Object.keys(D.mets).forEach((k) => tagSet.add('met:' + k));

/* ---------- collect every variant, string and route in a scene ---------- */
function variantsOf(sc) {
  const out = [];
  ['a', 'b', 'c', 'd', 'e'].forEach((k) => arr(sc[k]).forEach((v, i, a) => out.push({ v, where: `${sc.id}.${k}[${i}]`, slot: k, last: i === a.length - 1, free: false })));
  Object.keys(sc.free || {}).filter((k) => k !== 'hint').forEach((k) => out.push({ v: sc.free[k], where: `${sc.id}.free.${k}`, free: true, intent: k }));
  return out;
}
function routesOf(v) {
  const r = [];
  ['to', 'to_s', 'to_p', 'to_f'].forEach((k) => { if (v[k] !== undefined) r.push([k, v[k]]); });
  return r;
}
function targetsOf(route) {
  if (Array.isArray(route)) return route.map((p) => p[1]);
  return [route];
}
function fxList(v) { return ['fx', 'fx_s', 'fx_p', 'fx_f'].filter((k) => v[k]).map((k) => v[k]); }

const flagsSet = new Set();
ids.map((id) => SC[id]).forEach((sc) => {
  const grab = (fx) => { if (fx) { arr(fx.flag).forEach((f) => flagsSet.add(f)); arr(fx.clue).forEach((c) => flagsSet.add('clue_' + c)); } };
  grab(sc.onEnter);
  variantsOf(sc).forEach(({ v }) => fxList(v).forEach(grab));
  if (sc.combat) { grab(sc.combat.winFx); grab(sc.combat.loseFx); grab(sc.combat.fleeFx); grab(sc.combat.spare && sc.combat.spare.fx); }
});

/* The partner's height and build are fixed (D.partnerFixed), so a condition on them is a constant. A branch whose condition is ALWAYS true
   silently hides everything after it ("first match wins"), which is how one partner-only option could mask every other player option.
   alwaysTrue() tries every combination of the other atoms; conditions that do not involve a fixed attribute are never reported. */
const FIXED_ALL = new Set(), FIXED_TRUE = new Set();
Object.keys(D.partnerFixed).forEach((t) => Object.keys(D.bodyTables[t]).forEach((k) => { FIXED_ALL.add('p.' + t + ':' + k); if (D.partnerFixed[t] === k) FIXED_TRUE.add('p.' + t + ':' + k); }));
function alwaysTrue(expr) {
  const atoms = [...new Set(TPL.condAtoms(expr))];
  if (!atoms.some((a) => FIXED_ALL.has(a))) return false;
  const unk = atoms.filter((a) => !FIXED_ALL.has(a)); if (unk.length > 8) return false;
  for (let m = 0; m < (1 << unk.length); m++) {
    const val = {}; unk.forEach((a, i) => { val[a] = !!((m >> i) & 1); });
    if (!TPL.evalCond(expr, { test: (a) => (FIXED_ALL.has(a) ? FIXED_TRUE.has(a) : val[a]) })) return false;
  }
  return true;
}
function maskedBranches(str) { // {if:A}..{elif:B}..{else}..{/if}: anything after an always-true branch can never show
  const re = /\{(\/if|else|(?:if|elif):[^{}]+)\}/g, stack = [], out = []; let m;
  while ((m = re.exec(str))) {
    const t = m[1], top = stack[stack.length - 1];
    if (t.startsWith('if:')) stack.push({ on: alwaysTrue(t.slice(3)) });
    else if (t.startsWith('elif:')) { if (top && top.on) out.push(t); else if (top && alwaysTrue(t.slice(5))) top.on = true; }
    else if (t === 'else') { if (top && top.on) out.push('{else}'); }
    else stack.pop();
  }
  return out;
}

function checkAtom(a, where) {
  if (/^(bond|hp|php|mp|level|ch|clues)(>=|<=|>|<|=)-?\d+$/.test(a)) return;
  { const m = a.match(/^([a-z_]+)(>=|<=|>|<|=)-?\d+$/); if (m && STORYDEF.counters[m[1]]) return; }
  const i = a.indexOf(':');
  if (i > 0) {
    const k = a.slice(0, i), val = a.slice(i + 1);
    if (k === 'flag') { if (!flagsSet.has(val)) err(`${where}: condition uses flag "${val}" that is never set`); return; }
    if (k === 'item') { if (!D.items[val]) err(`${where}: unknown item "${val}"`); return; }
    if (k === 'cond' || k === 'pcond') { if (!D.conds[val]) err(`${where}: unknown condition "${val}"`); return; }
    if (k === 'did') { if (!SC[val]) err(`${where}: did: unknown scene "${val}"`); return; }
  }
  if (!tagSet.has(a)) err(`${where}: unknown tag/atom "${a}"`);
}
function checkCond(expr, where) { TPL.condAtoms(expr).forEach((a) => checkAtom(a, where)); }

function checkFx(fx, where) {
  Object.keys(fx).forEach((k) => { if (!FX_KEYS.includes(k)) err(`${where}: unknown fx key "${k}"`); });
  arr(fx.item).concat(arr(fx.lose)).forEach((i) => { if (!D.items[i]) err(`${where}: unknown item "${i}"`); });
  arr(fx.cond).concat(arr(fx.pcond)).forEach((c) => { if (!D.conds[c]) err(`${where}: unknown condition "${c}"`); });
  arr(fx.unflag).forEach((f) => { if (!flagsSet.has(f)) warn(`${where}: unflag of never-set flag "${f}"`); });
  Object.keys(fx.ctr || {}).forEach((k) => { if (!STORYDEF.counters[k]) err(`${where}: counter "${k}" is not defined in this story's counters`); if (typeof fx.ctr[k] !== 'number') err(`${where}: counter "${k}" needs a number`); });
  arr(fx.clue).forEach((c) => { if (!STORYDEF.clues[c]) err(`${where}: clue "${c}" is not defined in this story's clues`); });
}

/* all templated strings in a scene, with a label for error messages */
function stringsOf(sc) {
  const out = [];
  const add = (s, w) => { if (typeof s === 'string') out.push([s, w]); else if (Array.isArray(s)) s.forEach((x, i) => add(x, w + '#' + i)); };
  add(sc.text, sc.id + '.text'); add(sc.title, sc.id + '.title');
  if (sc.ending) add(sc.ending.title, sc.id + '.ending.title');
  const fxStr = (fx, w) => { if (fx && fx.log) add(fx.log, w + '.log'); };
  fxStr(sc.onEnter, sc.id + '.onEnter');
  variantsOf(sc).forEach(({ v, where, free }) => {
    if (!free) add(v.label, where + '.label');
    ['s', 'p', 'f'].forEach((k) => add(v[k], where + '.' + k));
    ['fx', 'fx_s', 'fx_p', 'fx_f'].forEach((k) => fxStr(v[k], where + '.' + k));
  });
  if (sc.combat) {
    const c = sc.combat;
    ['winText', 'loseText', 'fleeText'].forEach((k) => add(c[k], sc.id + '.combat.' + k));
    ['winFx', 'loseFx', 'fleeFx'].forEach((k) => fxStr(c[k], sc.id + '.combat.' + k));
    arr(c.tactic).forEach((t, i) => ['label', 's', 'p', 'f'].forEach((k) => add(t[k], `${sc.id}.combat.tactic[${i}].${k}`)));
  }
  return out;
}

/* ---------- structural checks ---------- */
const edges = {}; // id -> [targets]
for (const id of ids) {
  const sc = SC[id];
  const w = id;
  if (sc.id !== id) err(`${w}: id mismatch`);
  if (!CHAPS.includes(sc.ch)) err(`${w}: chapter ${sc.ch} has no title in this story's defineStory chapters`);
  if (!BG.includes(sc.bg)) err(`${w}: unknown bg "${sc.bg}"`);
  if (!MUS.includes(sc.mus)) err(`${w}: unknown mus "${sc.mus}"`);
  if (!sc.title) err(`${w}: missing title`);
  if (!sc.text) err(`${w}: missing text`);
  edges[id] = [];
  const isEnding = !!sc.ending, isCombat = !!sc.combat;
  if (sc.onEnter) checkFx(sc.onEnter, w + '.onEnter');

  if (isEnding) {
    if (['a', 'b', 'c', 'free', 'combat'].some((k) => sc[k])) err(`${w}: ending scene must not have choices or combat`);
  } else if (isCombat) {
    const c = sc.combat;
    if (!c.enemies || !c.enemies.length) err(`${w}: combat without enemies`);
    arr(c.enemies).forEach((e) => { if (!D.enemies[e.type]) err(`${w}: unknown enemy "${e.type}"`); if (e.when) checkCond(e.when, w + '.combat.enemies'); });
    ['win', 'lose'].forEach((k) => { if (!c[k]) err(`${w}: combat missing "${k}"`); });
    ['win', 'lose', 'flee'].forEach((k) => { if (c[k]) targetsOf(c[k]).forEach((t) => edges[id].push(t)); });
    if (c.partnerDown && c.partnerDown !== true) checkCond(c.partnerDown, w + '.combat.partnerDown');
    if (c.spare) { if (!c.spare.text) warn(`${w}: combat.spare has no text`); if (c.spare.to) targetsOf(c.spare.to).forEach((t) => edges[id].push(t)); if (c.spare.fx) checkFx(c.spare.fx, w + '.combat.spare.fx'); }
    arr(c.tactic).forEach((t, i, all) => { if (t.when) checkCond(t.when, `${w}.combat.tactic[${i}]`); if (t.skill && !D.SKILLS.includes(t.skill)) err(`${w}: tactic skill "${t.skill}"`); (t.mods || []).forEach(([c2]) => checkCond(c2, w + '.tactic.mods')); });
    ['winFx', 'loseFx', 'fleeFx'].forEach((k) => c[k] && checkFx(c[k], `${w}.combat.${k}`));
    if (c.stopAt && c.survive) warn(`${w}: both stopAt and survive set`);
    if (['a', 'b', 'c'].some((k) => sc[k])) err(`${w}: combat scene should not also define a/b/c`);
  } else {
    ['a', 'b', 'c'].forEach((k) => { if (!sc[k]) err(`${w}: missing slot "${k}" (every scene needs A, B and C)`); });
    if (sc.e && !sc.d) err(`${w}: slot "e" without slot "d"`);
    const nSlots = ['a', 'b', 'c', 'd', 'e'].filter((k) => sc[k]).length;
    if (STORYDEF.minChoices && nSlots < STORYDEF.minChoices) err(`${w}: only ${nSlots} choice slots (this story wants at least ${STORYDEF.minChoices})`);
  }

  for (const { v, where, slot, last, free, intent } of variantsOf(sc)) {
    if (!free && !v.label) err(`${where}: missing label`);
    if (!free && last && v.when && 'abcde'.slice(0, Math.max(3, STORYDEF.minChoices || 3)).includes(slot)) err(`${where}: last variant of a slot must have no "when" (needs a default)`); // d and e are optional extras: all of their variants may be conditional
    if (v.when) checkCond(v.when, where + '.when');
    if (!free && !last && v.when && alwaysTrue(v.when)) err(`${where}: condition "${v.when}" is always true (the partner is fixed), so it hides every later variant of this slot`);
    if (free && !RPG.Intent.LABELS[intent]) err(`${where}: "${intent}" is not a known intent`);
    if (v.skill && !D.SKILLS.includes(v.skill)) err(`${where}: unknown skill "${v.skill}"`);
    if (v.diff !== undefined && !(v.diff >= -0.2 && v.diff <= 0.6)) err(`${where}: odd diff ${v.diff}`);
    (v.mods || []).forEach((m) => { if (!Array.isArray(m) || typeof m[1] !== 'number') err(`${where}: bad mods entry`); else checkCond(m[0], where + '.mods'); });
    fxList(v).forEach((fx) => checkFx(fx, where));
    const tiers = v.skill ? ['s', 'p', 'f'] : ['s'];
    for (const t of tiers) {
      const r = v['to_' + t] !== undefined ? v['to_' + t] : v.to;
      if (r === undefined) err(`${where}: no destination for tier "${t}"`);
    }
    for (const [k, r] of routesOf(v)) {
      if (Array.isArray(r)) {
        r.forEach(([c, tgt], i) => { if (c && alwaysTrue(c) && i < r.length - 1) err(`${where}.${k}[${i}]: route condition "${c}" is always true, later routes are unreachable`); if (c) checkCond(c, `${where}.${k}[${i}]`); if (!c && i !== r.length - 1) err(`${where}.${k}: default route must be last`); });
        if (r[r.length - 1][0]) err(`${where}.${k}: conditional route has no default`);
      }
      targetsOf(r).forEach((t) => edges[id].push(t));
    }
    if (!v.skill && (v.to_s || v.to_p || v.to_f)) warn(`${where}: tier routes on a choice with no skill are ignored`);
  }
  edges[id].forEach((t) => { if (!SC[t]) err(`${w}: target scene "${t}" does not exist`); else if (SC[t].story !== STORY) err(`${w}: target scene "${t}" belongs to another story (${SC[t].story})`); });
  if (!isEnding && edges[id].length === 0) err(`${w}: dead end (no outgoing edges)`);
}

/* ---------- reachability ---------- */
const start = STORYDEF.start;
if (!SC[start] || SC[start].story !== STORY) err(`start scene "${start}" does not exist in this story`);
const seen = new Set([start]);
const q = [start];
while (q.length) { const x = q.shift(); (edges[x] || []).forEach((t) => { if (SC[t] && !seen.has(t)) { seen.add(t); q.push(t); } }); }
ids.forEach((id) => { if (!seen.has(id)) err(`${id}: unreachable from ${start}`); });
const endings = ids.filter((id) => SC[id].ending);
if (endings.length < 3) err(`only ${endings.length} endings (need 3+)`);
if (endings.length !== STORYDEF.endings) err(`defineStory says ${STORYDEF.endings} endings but the story has ${endings.length}`);
if (new Set(endings.map((e) => SC[e].ending.id)).size !== endings.length) err('two endings share the same ending.id');
if (!SC[start] || !SC[start].start) warn('the start scene should have start:true (chapter title card + checkpoint)');
CHAPS.forEach((c) => { if (!ids.some((id) => SC[id].ch === c && SC[id].start)) err(`chapter ${c} has no scene with start:true (checkpoint)`); });
Object.keys(STORYDEF.clues).forEach((k) => { if (!flagsSet.has('clue_' + k)) warn(`clue "${k}" is defined but no scene grants it`); });
endings.forEach((id) => { if (!seen.has(id)) err(`ending ${id} is not reachable`); });
const rev = {}; ids.forEach((id) => (rev[id] = []));
ids.forEach((id) => (edges[id] || []).forEach((t) => SC[t] && rev[t].push(id)));
const canEnd = new Set(endings); const q2 = [...endings];
while (q2.length) { const x = q2.shift(); rev[x].forEach((p) => { if (!canEnd.has(p)) { canEnd.add(p); q2.push(p); } }); }
ids.forEach((id) => { if (!canEnd.has(id)) err(`${id}: cannot reach any ending (dead loop)`); });

/* ---------- templates: syntax, conditions, and variables for many character setups ---------- */
RPG.seedRng(12345);
const games = [];
const classes = Object.keys(D.classes), pros = Object.keys(D.pronouns), rels = Object.keys(D.rels);
for (let i = 0; i < 48; i++) {
  const s = RPG.randomSetup();
  s.player.cls = classes[i % classes.length]; s.player.pro = pros[i % pros.length]; s.partner.pro = pros[(i + 1) % pros.length]; s.partner.rel = rels[i % rels.length];
  // cycle every physique value (so every {if:height:...} / build / age / voice branch is rendered)
  Object.keys(D.bodyTables).forEach((k, j) => { const pl = RPG.bodyChoices(k, false), pa = RPG.bodyChoices(k, true); s.player[k] = pl[(i + j) % pl.length]; s.partner[k] = pa[(i + 2 * j + 1) % pa.length]; }); // the partner's height/build offer a single value
  games.push(RPG.Game.create(s, STORY));
}
let rendered = 0;
for (const id of ids) {
  for (const [str, where] of stringsOf(SC[id])) {
    try { TPL.check(str); } catch (e) { err(`${where}: template syntax: ${e.message}`); continue; }
    const sc = scan(str);
    sc.conds.forEach((c) => checkCond(c, where + ' {if:}'));
    maskedBranches(str).forEach((b) => err(`${where}: ${b} can never show, because an earlier branch of the same {if:} chain is always true (the partner is fixed)`));
    for (const g of games) {
      const miss = [];
      const out = g.t(str, miss);
      rendered++;
      if (miss.length) { err(`${where}: unresolved variable(s) {${[...new Set(miss)].join('}, {')}}`); break; }
      if (/[{}]/.test(out)) { err(`${where}: stray brace in output: ${out.slice(0, 80)}`); break; }
    }
  }
}

/* ---------- personalisation density ----------
   class    = class-flavoured options (wanted from chapter 1)
   identity = background, traits, flaw, fear, motivation, relationship, how-you-met, shared memory, partner traits, free-text quotes
   history  = flags/items set in an EARLIER chapter (a real "past choices" callback); same-chapter flags count as local state */
const flagFirstCh = {};
ids.forEach((id) => {
  const sc = SC[id];
  const note = (fx) => fx && arr(fx.flag).forEach((f) => { if (!(f in flagFirstCh) || sc.ch < flagFirstCh[f]) flagFirstCh[f] = sc.ch; });
  note(sc.onEnter);
  variantsOf(sc).forEach(({ v }) => fxList(v).forEach(note));
  if (sc.combat) { note(sc.combat.winFx); note(sc.combat.loseFx); note(sc.combat.fleeFx); note(sc.combat.spare && sc.combat.spare.fx); }
});
const stats = {};
for (const c of CHAPS) stats[c] = { scenes: 0, cls: 0, ident: 0, hist: 0, local: 0, withDeep: 0, dims: new Set() };
const kindOf = (a, ch) => {
  if (/^(p\.)?class:|^(p\.)?caster$/.test(a)) return ['cls', 'class'];
  if (/^flag:/.test(a)) return flagFirstCh[a.slice(5)] < ch ? ['hist', 'past choices'] : ['local', null];
  if (/^(item|cond|pcond|did):/.test(a)) return ['local', null];
  if (/^(bond|hp|php|mp|level|ch)/.test(a)) return ['hist', 'bond'];
  if (/^p\./.test(a)) return ['ident', 'partner traits'];
  const k = a.split(':')[0];
  return ['ident', { bg: 'background', trait: 'traits', flaw: 'flaw', fear: 'fear', mot: 'motivation', rel: 'relationship', met: 'how you met', pro: 'pronouns' }[k] || k];
};
const varKind = (v) => (/\.(class)$/i.test(v) ? ['cls', 'class'] : /sharedMemory/.test(v) ? ['ident', 'shared memory'] : /\.fear$/i.test(v) ? ['ident', 'fear'] : /motivation/.test(v) ? ['ident', 'motivation'] : /\.met$/.test(v) ? ['ident', 'how you met'] : /\.rel$/.test(v) ? ['ident', 'relationship'] : /\.(trait1|trait2)$/.test(v) ? ['ident', 'traits'] : /\.flaw$/.test(v) ? ['ident', 'flaw'] : /\.look$/.test(v) ? ['ident', 'appearance'] : /\.bg$/.test(v) ? ['ident', 'background'] : /\.(height|build|age|voice)$/.test(v) ? ['ident', 'physique'] : null);
for (const id of ids) {
  const sc = SC[id], st = stats[sc.ch];
  const c = { cls: 0, ident: 0, hist: 0, local: 0 };
  const count = (expr) => TPL.condAtoms(expr).forEach((a) => { const [k, d] = kindOf(a, sc.ch); c[k]++; if (d) st.dims.add(d); });
  stringsOf(sc).forEach(([str]) => { const r = scan(str); r.conds.forEach(count); r.vars.forEach((v) => { const k = varKind(v); if (k) { c[k[0]]++; st.dims.add(k[1]); } }); });
  variantsOf(sc).forEach(({ v }) => {
    if (v.when) count(v.when);
    (v.mods || []).forEach(([c2]) => count(c2));
    ['to', 'to_s', 'to_p', 'to_f'].forEach((k) => { if (Array.isArray(v[k])) v[k].forEach((p) => p[0] && count(p[0])); });
  });
  if (sc.combat) { arr(sc.combat.tactic).forEach((t) => t.when && count(t.when)); arr(sc.combat.enemies).forEach((e) => e.when && count(e.when)); }
  st.scenes++; st.cls += c.cls; st.ident += c.ident; st.hist += c.hist; st.local += c.local; if (c.ident + c.hist > 0) st.withDeep++;
}

/* ---------- report ---------- */
const combats = ids.filter((id) => SC[id].combat).length;
const frees = ids.filter((id) => SC[id].free).length;
const variants = ids.reduce((n, id) => n + variantsOf(SC[id]).length, 0);
console.log(`Scenes: ${ids.length}  | endings: ${endings.length} (${endings.map((e) => SC[e].ending.id).join(', ')})  | combats: ${combats}  | scenes with free-text (D): ${frees}  | choice variants: ${variants}`);
console.log(`Story: ${STORYDEF.title}  | chapters: ` + CHAPS.map((c) => `${c}:${stats[c].scenes}`).join('  '));
console.log(`Template strings rendered across ${games.length} setups: ${rendered}`);
console.log('\nPersonalisation per chapter (references per scene):');
console.log('  ch  scenes  class-options  identity  past-choices  local-state   scenes with identity/past-choice refs');
const deepAvg = {};
for (const c of CHAPS) {
  const st = stats[c], n = st.scenes; deepAvg[c] = (st.ident + st.hist) / n;
  console.log(`  ${c}   ${String(n).padStart(3)}     ${(st.cls / n).toFixed(2).padStart(6)}        ${(st.ident / n).toFixed(2).padStart(6)}     ${(st.hist / n).toFixed(2).padStart(6)}        ${(st.local / n).toFixed(2).padStart(6)}        ${Math.round((100 * st.withDeep) / n)}%`);
}
console.log('\nIdentity / past-choice dimensions in use per chapter [new in that chapter]:');
const everSeen = new Set();
for (const c of CHAPS) {
  const dims = [...stats[c].dims].filter((d) => d !== 'class'); const fresh = dims.filter((d) => !everSeen.has(d)); dims.forEach((d) => everSeen.add(d));
  console.log(`  ch${c}: ${String(dims.length).padStart(2)}` + (fresh.length ? `  [new: ${fresh.join(', ')}]` : ''));
  stats[c].nd = dims.length;
}
if (deepAvg[LAST] < deepAvg[FIRST] * 3) err(`personalisation must ramp: identity+history refs/scene ch${FIRST}=${deepAvg[FIRST].toFixed(2)} ch${LAST}=${deepAvg[LAST].toFixed(2)} (need last >= 3x first)`);
if (stats[FIRST].nd > 2) err(`chapter ${FIRST} should be mostly generic: it uses ${stats[FIRST].nd} identity dimensions (max 2)`);
if (stats[LAST].nd < 9) err(`chapter ${LAST} should use at least 9 identity/past-choice dimensions (has ${stats[LAST].nd})`);
for (let k = 1; k < CHAPS.length; k++) { const c = CHAPS[k], p = CHAPS[k - 1]; if (deepAvg[c] < deepAvg[p] * 0.85) warn(`personalisation dips from ch${p} (${deepAvg[p].toFixed(2)}) to ch${c} (${deepAvg[c].toFixed(2)})`); }
if (CHAPS.length > 1 && deepAvg[CHAPS[1]] <= deepAvg[FIRST]) err(`chapter ${CHAPS[1]} should be more personalised than chapter ${FIRST}`);

warns.forEach((w) => console.log('  warn: ' + w));
if (errors.length) { console.log(`\n${errors.length} ERROR(S):`); errors.forEach((e) => console.log('  - ' + e)); process.exit(1); }
console.log('\nOK: story graph is valid.');
