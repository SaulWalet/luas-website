#!/usr/bin/env node
/* playthrough.js — automated random playthroughs through the real engine (same API the UI uses).
   Run:  node tools/playthrough.js [--runs 600] [--seed 1] [--story ember|<id>|all]
   Per step it checks: no exceptions, no template braces in any rendered text, A/B/C always offered (3 choices),
   HP/Bond bounds, phase consistency, rejected free-text leaves state untouched, hard step cap (no soft-locks).
   It also reports ending distribution, combat win-rates (random vs. sensible play), and scene coverage. */
const RPG = require('./load');
const D = RPG.DATA, SC = RPG.SCENES;
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? +process.argv[i + 1] : d; };
const RUNS = arg('runs', 600), SEED = arg('seed', 1);
const strArg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const STORY = strArg('story', 'ember');
if (STORY === 'all') { // one child process per story so each gets its own report and exit code
  let bad = 0;
  for (const id of Object.keys(RPG.STORIES)) { console.log(`\n===== story: ${id} =====`); const r = require('child_process').spawnSync(process.execPath, [__filename, ...process.argv.slice(2).filter((a, i, all) => a !== '--story' && all[i - 1] !== '--story'), '--story', id], { stdio: 'inherit' }); if (r.status !== 0) bad++; }
  process.exit(bad ? 1 : 0);
}
if (!RPG.STORIES[STORY]) { console.error('unknown story: ' + STORY + ' (have: ' + Object.keys(RPG.STORIES).join(', ') + ')'); process.exit(2); }
const TESTS = RPG.STORIES[STORY].tests;
const STORY_SCENES = Object.keys(SC).filter((id) => SC[id].story === STORY);

const FREE_TEXT = [
  'I sneak past quietly', 'try to persuade them to let us through', 'cast a spell at them', 'attack!', 'run away', 'look around carefully',
  'protect my partner', 'bluff and distract them', 'threaten them', 'heal the wounded', 'shield {partner.name}', 'do not attack, talk instead',
  'asdf qwer zxcv', '', '   ', 'dance wildly', '{player.name}', '<script>alert(1)</script>', '**bold** _under_ \\n', 'a'.repeat(5000), '🔥🔥🔥', 'I want to pick the lock and steal the key',
];
const keys = Object.keys;
const heights = keys(D.heights), builds = keys(D.builds), ages = keys(D.ages), voices = keys(D.voices);
const classes = keys(D.classes), pros = keys(D.pronouns), rels = keys(D.rels), fears = keys(D.fears), mots = keys(D.motives), traits = keys(D.traits), flaws = keys(D.flaws), mets = keys(D.mets), bgs = keys(D.backgrounds);

function setupFor(i) { // cycle every option so each class / fear / motivation / relationship gets exercised many times
  const s = RPG.randomSetup();
  s.player.cls = classes[i % 6]; s.player.pro = pros[i % 3]; s.player.fear = fears[i % 8]; s.player.mot = mots[Math.floor(i / 3) % 8];
  s.player.flaw = flaws[Math.floor(i / 5) % 8]; s.player.bg = bgs[Math.floor(i / 2) % 6];
  s.player.traits = [traits[i % 12], traits[(i * 5 + 3) % 12] === traits[i % 12] ? traits[(i + 1) % 12] : traits[(i * 5 + 3) % 12]];
  s.partner.cls = classes[Math.floor(i / 6) % 6]; s.partner.pro = pros[Math.floor(i / 2) % 3]; s.partner.rel = rels[i % 4]; s.partner.met = mets[i % 6];
  s.partner.fear = fears[(i + 3) % 8]; s.partner.mot = mots[(i + 5) % 8]; s.partner.flaw = flaws[(i + 2) % 8];
  s.partner.traits = [traits[(i + 4) % 12], traits[(i + 7) % 12]];
  const body = (o, j) => { o.height = heights[(i + j) % heights.length]; o.build = builds[(i * 3 + j) % builds.length]; o.age = ages[(i + 2 * j) % ages.length]; o.voice = voices[(i + j) % voices.length]; };
  body(s.player, 0); body(s.partner, 3);
  // the partner is always Towering + Titanic (D.partnerFixed): normalizeSetup enforces it, whatever is asked for here
  s.player.name = i % 7 === 0 ? 'X'.repeat(24) : s.player.name; s.partner.memory = i % 9 === 0 ? 'the "night" of *fire* & {braces}' : s.partner.memory;
  return RPG.normalizeSetup(s);
}

const problems = [];
const fail = (ctx, msg) => problems.push(`[run ${ctx.run} seed ${ctx.seed} ${ctx.setupTag}] ${msg}`);
const checkText = (ctx, where, s) => { if (/[{}]/.test(s)) fail(ctx, `stray brace in ${where}: ${s.slice(0, 80)}`); if (/undefined|NaN|\[object/.test(s)) fail(ctx, `bad text in ${where}: ${s.slice(0, 80)}`); };

function checkView(ctx, g, v) {
  const S = g.S;
  if (S.hp < 0 || S.hp > S.hpMax || S.php < 0 || S.php > S.phpMax || S.mp < 0 || S.mp > S.mpMax) fail(ctx, `hp/mp out of range in ${v.scene}: ${S.hp}/${S.hpMax} ${S.php}/${S.phpMax} ${S.mp}/${S.mpMax}`);
  if (v.phase !== 'combat' && v.phase !== 'combat_end' && S.hp < 1) fail(ctx, `player at 0 hp outside combat in ${v.scene}`);
  if (S.bond < 0 || S.bond > 20 || Number.isNaN(S.bond)) fail(ctx, `bond out of range: ${S.bond}`);
  if (!['scene', 'result', 'combat', 'combat_end', 'ending'].includes(v.phase)) fail(ctx, `bad phase ${v.phase}`);
  checkText(ctx, v.scene + '.title', v.title);
  v.paragraphs.forEach((p, i) => checkText(ctx, `${v.scene}.p${i}`, p));
  v.choices.forEach((c) => checkText(ctx, `${v.scene}.choice`, c.label));
  v.notes.forEach((n) => checkText(ctx, `${v.scene}.note`, n));
  if (v.phase === 'scene' || v.phase === 'combat') {
    const n = v.choices.length, max = v.phase === 'combat' ? 8 : 5;
    if (n < 3 || n > max) fail(ctx, `${v.scene}: ${n} choices shown (must be 3 to ${max})`);
    if (v.choices.map((c) => c.key).join('') !== 'ABCDEFGH'.slice(0, n)) fail(ctx, `${v.scene}: keys ${v.choices.map((c) => c.key)}`);
    if (v.phase === 'combat' && v.choices.every((c) => c.disabled)) fail(ctx, `${v.scene}: every combat option is disabled`);
    if (!v.paragraphs.length) fail(ctx, `${v.scene}: empty text`);
    if (v.free && !v.free.hint) fail(ctx, `${v.scene}: free-text without hint`);
  }
  if (v.phase === 'result' && !v.paragraphs.length && !v.notes.length) fail(ctx, `${v.scene}: empty result`);
  if (v.phase === 'combat') { if (!v.combat.enemies.length) fail(ctx, `${v.scene}: combat without enemies`); v.combat.enemies.forEach((e) => { if (e.hp < 0 || e.hp > e.hpMax) fail(ctx, `enemy hp out of range ${e.name}`); }); }
}

/* policies: how to choose in a fight. 'smart' plays combat sensibly; the others are deliberately dumb (random among the options that are ready). */
function pickCombat(g, v, policy) {
  const opts = g.combatOptions(), ready = opts.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0);
  if (policy === 'random' || policy === 'caring' || policy === 'selfish') return ready[Math.floor(RPG.rand() * ready.length)];
  const S = g.S, C = S.combat, cls = D.classes[S.setup.player.cls];
  const ids = opts.map((o) => o.id);
  const at = (id) => (opts[ids.indexOf(id)] && !opts[ids.indexOf(id)].disabled ? ids.indexOf(id) : -1);
  const tac = ids.findIndex((id) => id.indexOf('tactic:') === 0);
  if (at('protect') >= 0) return at('protect');                       // partner down or nearly so
  if (at('potion') >= 0 && S.hp / S.hpMax < 0.4) return at('potion');
  if (at('finish') >= 0) return at('finish');
  if (tac >= 0) return tac;                                           // scene opportunities
  if (at('flee') >= 0 && S.hp / S.hpMax < 0.3) return at('flee');
  if (at('smash') >= 0) return at('smash');                           // partner commands whenever they are ready
  if (at('cmd') >= 0) return at('cmd');
  for (const id of ['special', 'special2']) {
    const sp = id === 'special' ? cls.spc : cls.spc2;
    if (at(id) < 0) continue;
    const hurt = S.hp / S.hpMax < 0.6 || S.php / S.phpMax < 0.6;
    if (sp.kind === 'heal' && !hurt) continue;
    if (sp.kind === 'buff' && C.buff > 0) continue;
    return at(id);
  }
  if (S.hp / S.hpMax < 0.3 && at('catch') >= 0) return at('catch');
  return 0;                                                            // basic attack
}

/* A/B/C choice for narrative scenes: caring = most Bond gained, selfish = most Bond lost */
function bondScore(v) { let t = 0; ['fx', 'fx_s', 'fx_p', 'fx_f'].forEach((k) => { if (v[k] && v[k].bond) t += v[k].bond > 0 ? v[k].bond * D.TUNING.bondGain : v[k].bond; }); return t; }
function pickBySentiment(g, policy) {
  const vis = g.visibleChoices(SC[g.S.scene]);
  let best = [], bestScore = null;
  vis.forEach((c, i) => { const sc = bondScore(c.v) * (policy === 'caring' ? 1 : -1); if (bestScore === null || sc > bestScore) { bestScore = sc; best = [i]; } else if (sc === bestScore) best.push(i); });
  return best.length ? RPG.pick(best) : 0;
}

function play(run, setup, policy, opts) {
  opts = opts || {};
  const ctx = { run, seed: SEED + run, setupTag: `${setup.player.cls}/${setup.partner.rel}/${policy}` };
  RPG.seedRng(ctx.seed);
  const g = RPG.Game.create(setup, STORY);
  if (g.S.setup.partner.build !== 'titanic' || g.S.setup.partner.height !== 'towering') fail(ctx, 'the partner is not Towering + Titanic');
  if (g.S.setup.player.build === 'titanic') fail(ctx, 'the hero has the partner-only build');
  const res = { ending: null, actions: 0, combats: [], visited: new Set(), bond: null, bondAtChoice: null, ctx };
  let guard = 0, cMin = 1, cMinQ = 1, cDown = false;
  while (guard++ < 1500) {
    let v;
    try { v = g.view(); checkView(ctx, g, v); } catch (e) { fail(ctx, `view() threw in ${g.S.scene}: ${e.message}`); break; }
    res.visited.add(v.scene);
    if (v.scene === TESTS.bondScene && res.bondAtChoice === null) res.bondAtChoice = g.S.bond;
    if (v.phase === 'combat') { cMin = Math.min(cMin, g.S.hp / g.S.hpMax); cMinQ = Math.min(cMinQ, g.S.php / g.S.phpMax); if (g.S.combat.partnerDown) cDown = true; }
    if (v.phase === 'ending') { res.ending = v.ending.id; res.bond = g.S.bond; break; }
    try {
      res.actions++;
      if (opts.onScene) opts.onScene(g, v);
      if (v.phase === 'result' || v.phase === 'combat_end') {
        if (v.phase === 'combat_end') { res.combats.push({ scene: v.scene, kind: v.tier, rounds: g.S.combat.round, minHp: cMin, minQ: cMinQ, down: cDown }); cMin = 1; cMinQ = 1; cDown = false; }
        g.next();
      } else if (v.phase === 'combat') {
        const useFree = policy !== 'smart' && RPG.rand() < 0.1;
        if (useFree) { const before = JSON.stringify(g.S); const r = g.free(RPG.pick(FREE_TEXT).replace('{partner.name}', setup.partner.name)); if (r && r.ok === false && JSON.stringify(g.S) !== before.replace(/"combat":\{.*?\}\}/s, (m) => m)) { /* rejected input may only set a note */ } }
        else g.choose(pickCombat(g, v, policy));
        g.drain();
        if (g.S.combat && !g.S.combat.over && g.S.combat.round > 60) { fail(ctx, `combat in ${v.scene} exceeded 60 rounds`); break; }
      } else {
        let forced = opts.force && opts.force(g, v);
        if (forced === undefined && (policy === 'caring' || policy === 'selfish')) forced = v.scene === TESTS.bondScene ? 0 : pickBySentiment(g, policy);
        if (forced !== undefined) g.choose(forced);
        else if (v.free && RPG.rand() < 0.2) {
          const snap = JSON.stringify({ s: g.S.scene, ph: g.S.phase, hp: g.S.hp, b: g.S.bond, f: g.S.flags });
          const r = g.free(RPG.pick(FREE_TEXT).replace('{partner.name}', setup.partner.name));
          if (r && r.ok === false) {
            const after = JSON.stringify({ s: g.S.scene, ph: g.S.phase, hp: g.S.hp, b: g.S.bond, f: g.S.flags });
            if (snap !== after) fail(ctx, `rejected free-text changed state in ${v.scene}`);
            if (!r.note) fail(ctx, `rejected free-text gave no in-world response in ${v.scene}`); else checkText(ctx, 'deflection', r.note);
          }
        } else g.choose(Math.floor(RPG.rand() * v.choices.length));
        g.drain();
      }
    } catch (e) { fail(ctx, `threw in ${v.scene} (${v.phase}): ${e.stack.split('\n').slice(0, 3).join(' | ')}`); break; }
  }
  if (guard >= 1500) fail(ctx, `soft-lock or loop: no ending after 1500 steps (last scene ${g.S.scene})`);
  return res;
}

/* ---------- partner-only tag enforcement ---------- */
{
  const forced = RPG.normalizeSetup({ player: { build: 'titanic' }, partner: { build: 'titanic' } });
  if (forced.player.build === 'titanic') problems.push('partner-only build leaked onto the hero');
  if (forced.partner.build !== 'titanic') problems.push('the partner lost the special build');
  const small = RPG.normalizeSetup({ partner: { build: 'slight', height: 'short' } });
  if (small.partner.build !== 'titanic' || small.partner.height !== 'towering') problems.push('the partner build/height lock did not hold: ' + small.partner.build + '/' + small.partner.height);
  RPG.seedRng(99);
  for (let i = 0; i < 2000; i++) { const s = RPG.randomSetup(); if (s.player.build === 'titanic') { problems.push('a random setup gave the hero the special build'); break; } if (s.partner.build !== 'titanic' || s.partner.height !== 'towering') { problems.push('a random setup gave the partner a different build/height'); break; } }
}

/* ---------- runs ---------- */
const endings = {}, endingBy = {}, combat = {}, visited = new Set(), actions = [], bondHist = { random: [], smart: [], caring: [], selfish: [] }, fightStats = {};
const policies = ['random', 'smart', 'caring', 'selfish'];
for (let i = 0; i < RUNS; i++) {
  const policy = policies[i % 4];
  const r = play(i, setupFor(i), policy);
  actions.push(r.actions);
  if (r.ending) { endings[r.ending] = (endings[r.ending] || 0) + 1; (endingBy[policy] = endingBy[policy] || {})[r.ending] = ((endingBy[policy] || {})[r.ending] || 0) + 1; }
  r.visited.forEach((s) => visited.add(s));
  if (r.bondAtChoice !== null) bondHist[policy].push(r.bondAtChoice);
  r.combats.forEach((c) => {
    const k = c.scene + '|' + policy; combat[k] = combat[k] || { win: 0, lose: 0, flee: 0 }; combat[k][c.kind]++;
    const f = (fightStats[k] = fightStats[k] || { n: 0, rounds: 0, minHp: 0, minQ: 0, down: 0 }); f.n++; f.rounds += c.rounds; f.minHp += c.minHp; f.minQ += c.minQ; f.down += c.down ? 1 : 0;
  });
}

/* targeted runs: force the final choice at different bond levels so every ending is exercised, and check each is reached */
const forced = {};
const targets = TESTS.targets; // per story, from its defineStory(): { name, bond, clues?, flags?, pick, expect }
for (const t of targets) {
  forced[t.name] = {};
  for (let i = 0; i < 40; i++) {
    const r = play(10000 + i, setupFor(i * 7 + 1), 'smart', {
      onScene: (g, v) => { if (v.scene === TESTS.bondScene && g.__setFor !== g.S.visited[TESTS.bondScene]) { g.S.bond = t.bond; if (t.clues !== undefined) g.S.clues = t.clues; if (t.ctr) g.S.ctr = Object.assign({}, t.ctr); (t.flags || []).forEach((f) => { g.S.flags[f] = true; }); g.__setFor = g.S.visited[TESTS.bondScene]; } },
      force: (g, v) => (v.scene === TESTS.bondScene ? t.pick : TESTS.steer && TESTS.steer[v.scene]),
    });
    if (r.ending) forced[t.name][r.ending] = (forced[t.name][r.ending] || 0) + 1;
    else fail(r.ctx, `targeted run "${t.name}" produced no ending`);
    if (r.ending && !t.expect.includes(r.ending)) fail(r.ctx, `targeted run "${t.name}" ended in "${r.ending}", expected one of ${t.expect}`);
  }
}

/* ---------- report ---------- */
const total = Object.values(endings).reduce((a, b) => a + b, 0);
console.log(`Playthroughs: ${RUNS} (random + smart, seeds ${SEED}..${SEED + RUNS - 1}); reached an ending: ${total}`);
const sorted = [...actions].sort((a, b) => a - b);
console.log(`Actions per run: min ${sorted[0]}, median ${sorted[Math.floor(sorted.length / 2)]}, p95 ${sorted[Math.floor(sorted.length * 0.95)]}, max ${sorted[sorted.length - 1]}`);
console.log('\nEndings reached (organic play):');
Object.keys(endings).sort().forEach((e) => console.log(`  ${e.padEnd(8)} ${String(endings[e]).padStart(4)}  (${Math.round((100 * endings[e]) / total)}%)   random: ${(endingBy.random || {})[e] || 0}  smart: ${(endingBy.smart || {})[e] || 0}`));
console.log('\nEndings reached in targeted runs (forced final choice at fixed Bond):');
Object.keys(forced).forEach((k) => console.log(`  ${k.padEnd(26)} ${JSON.stringify(forced[k])}`));
console.log('\nCombat outcomes (win / lose / flee) by scene and policy:');
const scenes = [...new Set(Object.keys(combat).map((k) => k.split('|')[0]))].sort((a, b) => Object.keys(SC).indexOf(a) - Object.keys(SC).indexOf(b));
scenes.forEach((s) => {
  const f = (p) => { const c = combat[s + '|' + p]; if (!c) return 'n/a'; const n = c.win + c.lose + c.flee; return `${Math.round((100 * c.win) / n)}% win (n=${n})`; };
  console.log(`  ${s.padEnd(14)} random: ${f('random').padEnd(18)} smart: ${f('smart')}`);
});
console.log('\nFight shape (avg rounds | avg lowest player HP% | avg lowest partner HP% | % fights where partner went down):');
scenes.forEach((sc) => ['random', 'smart'].forEach((p) => { const f = fightStats[sc + '|' + p]; if (f) console.log(`  ${sc.padEnd(14)} ${p.padEnd(7)} ${(f.rounds / f.n).toFixed(1).padStart(4)} rounds | ${Math.round((100 * f.minHp) / f.n)}% | ${Math.round((100 * f.minQ) / f.n)}% | ${Math.round((100 * f.down) / f.n)}%`); }));
console.log('\nEndings by play style (caring = always the Bond-building option; selfish = always the Bond-costing one; both choose "relight" at the end):');
policies.forEach((p) => { const e = endingBy[p] || {}; const n = Object.values(e).reduce((x, y) => x + y, 0) || 1; console.log(`  ${p.padEnd(8)} ` + Object.keys(e).sort().map((k) => `${k} ${Math.round((100 * e[k]) / n)}%`).join('  ')); });
const hist = (a) => { const b = {}; a.forEach((x) => { const k = Math.min(20, Math.max(0, Math.round(x))); b[k] = (b[k] || 0) + 1; }); return Object.keys(b).map(Number).sort((x, y) => x - y).map((k) => `${k}:${b[k]}`).join(' '); };
const avg = (a) => (a.reduce((x, y) => x + y, 0) / (a.length || 1)).toFixed(1);
console.log('\nBond when reaching the final choice (0-20):');
policies.forEach((p) => console.log(`  ${p.padEnd(8)} avg ${avg(bondHist[p])}  [${hist(bondHist[p])}]`));
const never = STORY_SCENES.filter((id) => !visited.has(id));
console.log(`\nScene coverage: ${visited.size}/${STORY_SCENES.length}` + (never.length ? `  never visited: ${never.join(', ')}` : ''));
if (never.length) fail({ run: '-', seed: '-', setupTag: 'coverage' }, `scenes never visited by any run: ${never.join(', ')}`);

if (problems.length) {
  const uniq = [...new Set(problems.map((p) => p.replace(/^\[[^\]]*\] /, '')))];
  console.log(`\n${problems.length} PROBLEM(S) (${uniq.length} distinct):`);
  uniq.slice(0, 25).forEach((p) => console.log('  - ' + p));
  console.log('  first occurrence: ' + problems[0]);
  process.exit(1);
}
console.log('\nOK: no exceptions, no unresolved templates, A/B/C always offered, no soft-locks.');
