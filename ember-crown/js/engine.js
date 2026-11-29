/* engine.js — game state, hidden-probability resolution, combat, save/load. DOM-free (runs in Node for tests). */
(function (g) {
  'use strict';
  const RPG = g.RPG, D = RPG.DATA, TPL = RPG.template;
  const SCENES = (RPG.SCENES = RPG.SCENES || {});
  /* A story is a set of scenes tagged with a story id plus metadata. Define it first, then register its scenes: RPG.addScenes(list, 'storyId'). */
  RPG.STORIES = RPG.STORIES || {};
  RPG.defineStory = (def) => { RPG.STORIES[def.id] = Object.assign({ chapters: {}, clues: {}, endings: 0, blurb: '', tests: {} }, def); };
  RPG.addScenes = (list, story) => list.forEach((s) => { if (SCENES[s.id]) throw new Error('Duplicate scene id: ' + s.id); s.story = story || 'ember'; SCENES[s.id] = s; });

  const SAVE_KEY = 'emberCrown.save.v1', ENDINGS_KEY = 'emberCrown.endings.v1', SAVE_VERSION = 1;
  const CASTERS = ['mage', 'cleric', 'bard'];
  const FLAW_MOD = { proud: { persuade: -0.03 }, distrustful: { persuade: -0.03 }, stubborn: { flee: -0.03 }, vain: { sneak: -0.03 }, naive: { trick: -0.03 }, greedy: {}, secretive: {}, vengeful: {} };
  const clamp = RPG.clamp, rint = RPG.rint;
  const store = () => { try { return typeof localStorage !== 'undefined' ? localStorage : null; } catch (e) { return null; } };

  // endings are stored as plain ids for the first story (older saves) and as "story:id" for the others
  const rawEndings = () => { try { return JSON.parse(store().getItem(ENDINGS_KEY) || '[]'); } catch (e) { return []; } };
  RPG.endingsSeen = (story) => { const st = story || 'ember'; return rawEndings().filter((k) => (st === 'ember' ? !k.includes(':') : k.startsWith(st + ':'))).map((k) => k.replace(/^[^:]*:/, '')); };
  RPG.recordEnding = (id, story) => { try { const key = !story || story === 'ember' ? id : story + ':' + id, s = rawEndings(); if (!s.includes(key)) { s.push(key); store().setItem(ENDINGS_KEY, JSON.stringify(s)); } } catch (e) { /* storage unavailable */ } };

  function buildTags(setup) {
    const t = new Set();
    const add = (px, o) => {
      t.add(px + 'class:' + o.cls); t.add(px + 'bg:' + o.bg); o.traits.forEach((x) => t.add(px + 'trait:' + x));
      t.add(px + 'flaw:' + o.flaw); t.add(px + 'fear:' + o.fear); t.add(px + 'mot:' + o.mot); t.add(px + 'pro:' + o.pro);
      Object.keys(D.bodyTables).forEach((k) => { if (o[k]) t.add(px + k + ':' + o[k]); });
      if (CASTERS.includes(o.cls)) t.add(px + 'caster');
    };
    add('', setup.player); add('p.', setup.partner);
    t.add('rel:' + setup.partner.rel); t.add('met:' + setup.partner.met);
    return t;
  }
  RPG.buildTags = buildTags;

  class Game {
    constructor(S) {
      this.S = S;
      if (!S.story) S.story = 'ember';
      if (S.clues === undefined) S.clues = 0;
      // saves made before the physique tags existed get neutral defaults
      ['player', 'partner'].forEach((w) => { const o = S.setup[w], def = { height: 'average', build: 'medium', age: 'adult', voice: 'plain' }; Object.keys(def).forEach((k) => { if (!RPG.bodyAllowed(k, o[k], w === 'partner')) o[k] = def[k]; }); });
      Object.assign(S.setup.partner, D.partnerFixed); // the partner's height and build are fixed
      this.tags = buildTags(S.setup);
      this.events = [];
      this.notes = [];
      this.note = null;
      this.ctx = { v: (n) => this.varLookup(n), test: (a) => this.test(a) };
    }

    /* ---------- creation / persistence ---------- */
    static create(rawSetup, storyId) {
      const story = RPG.STORIES[storyId || 'ember'];
      if (!story) throw new Error('Unknown story ' + storyId);
      const setup = RPG.normalizeSetup(rawSetup);
      const cls = D.classes[setup.player.cls], pcls = D.classes[setup.partner.cls];
      const hp0 = cls.hp + RPG.bodyHp(setup.player), php0 = pcls.hp + RPG.bodyHp(setup.partner);
      const S = {
        v: SAVE_VERSION, story: story.id, clues: 0, setup, ch: 1, level: 1, scene: null, phase: 'scene',
        hp: hp0, hpMax: hp0, mp: cls.res.max, mpMax: cls.res.max, php: php0, phpMax: php0,
        conds: [], pconds: [], bond: RPG.startBond(setup), flags: {}, items: { potion: 1 }, journal: [], visited: {},
        checkpoints: {}, combat: null, pending: null, ending: null, steps: 0,
      };
      const game = new Game(S);
      game.enter(story.start);
      return game;
    }
    static load() {
      try {
        const ls = store(); if (!ls) return null;
        const raw = ls.getItem(SAVE_KEY); if (!raw) return null;
        const S = JSON.parse(raw);
        if (S && !S.story) S.story = 'ember'; // saves from before there were several stories
        if (!S || S.v !== SAVE_VERSION || !SCENES[S.scene] || !RPG.STORIES[S.story]) return null;
        return new Game(S);
      } catch (e) { return null; }
    }
    static hasSave() { const ls = store(); try { return !!(ls && ls.getItem(SAVE_KEY)); } catch (e) { return false; } }
    static clearSave() { try { store().removeItem(SAVE_KEY); } catch (e) { /* ignore */ } }
    save() { try { const ls = store(); if (ls) ls.setItem(SAVE_KEY, JSON.stringify(this.S)); } catch (e) { /* ignore */ } }
    restoreCheckpoint(ch) {
      const cp = this.S.checkpoints[ch]; if (!cp) return false;
      const keep = this.S.checkpoints;
      this.S = JSON.parse(JSON.stringify(cp)); this.S.checkpoints = keep;
      this.tags = buildTags(this.S.setup); this.events = []; this.notes = []; this.note = null;
      this.emit('scene', { id: this.S.scene }); this.save();
      return true;
    }

    addBond(n) { const T = D.TUNING; this.S.bond = clamp(this.S.bond + (n > 0 ? n * T.bondGain : n), 0, 20); }
    emit(k, data) { this.events.push(Object.assign({ k }, data || {})); }
    drain() { const e = this.events; this.events = []; return e; }

    /* ---------- templating / conditions ---------- */
    t(str, miss) { try { return TPL.render(str, this.ctx, miss); } catch (e) { return String(str); } }
    varLookup(name) {
      const parts = name.split('.');
      let key = parts[parts.length - 1], cap = false;
      if (/^[A-Z]/.test(key)) { cap = true; key = key[0].toLowerCase() + key.slice(1); parts[parts.length - 1] = key; }
      const who = parts[0];
      if ((who !== 'player' && who !== 'partner') || parts.length !== 2) return undefined;
      const o = this.S.setup[who], pr = D.pronouns[o.pro];
      let val;
      if (key !== 'label' && Object.prototype.hasOwnProperty.call(pr, key)) val = pr[key];
      else switch (key) {
        case 'name': val = o.name; break;
        case 'class': val = D.classes[o.cls].name.toLowerCase(); break;
        case 'bg': val = D.backgrounds[o.bg].phrase; break;
        case 'trait1': val = D.traits[o.traits[0]].name.toLowerCase(); break;
        case 'trait2': val = D.traits[o.traits[1]].name.toLowerCase(); break;
        case 'flaw': val = D.flaws[o.flaw].phrase; break;
        case 'fear': val = D.fears[o.fear].phrase; break;
        case 'height': case 'build': case 'age': case 'voice': val = D.bodyTables[key][o[key]].phrase; break;
        case 'motivation': val = D.motives[o.mot].phrase; break;
        case 'look': val = o.look; break;
        case 'rel': if (who === 'partner') val = D.rels[o.rel].phrase; break;
        case 'met': if (who === 'partner') val = D.mets[o.met].phrase; break;
        case 'sharedMemory': if (who === 'partner') val = o.memory; break;
        default: val = undefined;
      }
      if (val === undefined) return undefined;
      return cap ? RPG.cap(val) : val;
    }
    test(atom) {
      const S = this.S;
      let m = atom.match(/^(bond|hp|php|mp|level|ch|clues)(>=|<=|>|<|=)(-?\d+)$/);
      if (m) {
        const pct = (a, b) => (100 * a) / b;
        const v = { bond: S.bond, hp: pct(S.hp, S.hpMax), php: pct(S.php, S.phpMax), mp: pct(S.mp, S.mpMax), level: S.level, ch: S.ch, clues: S.clues || 0 }[m[1]];
        const n = +m[3];
        switch (m[2]) { case '>=': return v >= n; case '<=': return v <= n; case '>': return v > n; case '<': return v < n; default: return v === n; }
      }
      const i = atom.indexOf(':');
      if (i > 0) {
        const k = atom.slice(0, i), val = atom.slice(i + 1);
        if (k === 'flag') return !!S.flags[val];
        if (k === 'item') return (S.items[val] || 0) > 0;
        if (k === 'cond') return S.conds.some((c) => c.id === val);
        if (k === 'pcond') return S.pconds.some((c) => c.id === val);
        if (k === 'did') return !!S.visited[val];
      }
      return this.tags.has(atom);
    }
    cond(expr) { return TPL.evalCond(expr, this.ctx); }
    route(to) {
      if (Array.isArray(to)) { for (const [c, target] of to) if (!c || this.cond(c)) return target; return undefined; }
      return to;
    }
    paras(txt) {
      const raw = Array.isArray(txt) ? txt.join('\n\n') : txt || '';
      return this.t(raw).split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
    }
    pname() { return this.S.setup.partner.name; }
    partnerAura() { const p = this.S.setup.partner; return Object.keys(D.bodyTables).some((k) => D.bodyTables[k][p[k]].aura); }
    chTitle(ch) { const st = RPG.STORIES[this.S.story]; return ((st && st.chapters[ch]) || {}).title || ''; }

    /* ---------- hidden probabilities ---------- */
    skillBonus(skill) {
      const S = this.S, su = S.setup;
      let b = 0;
      const add = (o) => { if (o && o[skill]) b += o[skill]; };
      add(D.classes[su.player.cls].skills); add(D.backgrounds[su.player.bg].skills);
      su.player.traits.forEach((t) => add(D.traits[t].skills));
      Object.keys(D.bodyTables).forEach((k) => add(D.bodyTables[k][su.player[k]].skills));
      add(FLAW_MOD[su.player.flaw]);
      for (const id in S.items) if (S.items[id] > 0) add(D.items[id].bonus);
      let pa = (D.classes[su.partner.cls].skills[skill] || 0) + (D.backgrounds[su.partner.bg].skills[skill] || 0) * 0.5;
      su.partner.traits.forEach((t) => { pa += (D.traits[t].skills[skill] || 0) * 0.5; });
      Object.keys(D.bodyTables).forEach((k) => { pa += (D.bodyTables[k][su.partner[k]].skills[skill] || 0) * 0.5; });
      if (S.combat && S.combat.partnerDown) pa = 0;
      b += pa * 0.3 * (0.6 + S.bond * 0.04);
      if (!(S.combat && S.combat.partnerDown)) Object.keys(D.bodyTables).forEach((k) => { const a = D.bodyTables[k][su.partner[k]].aura; if (a && a[skill]) b += a[skill]; }); // the partner's presence
      return Math.min(b, 0.45);
    }
    condPen(skill) {
      let p = 0;
      for (const c of this.S.conds) { const d = D.conds[c.id]; if (d && d.skills.includes(skill)) p += d.pen; }
      return Math.min(p, 0.3);
    }
    chance(skill, diff, mods) {
      let p = 0.55 + this.skillBonus(skill) - (diff === undefined ? 0.15 : diff) - this.condPen(skill);
      if (mods) for (const [c, d] of mods) if (this.cond(c)) p += d;
      return clamp(p, 0.08, 0.93);
    }
    tier(p) { const r = RPG.rand(); if (r < p) return 's'; if (r < p + (1 - p) * 0.6) return 'p'; return 'f'; }

    /* ---------- state mutation ---------- */
    changeHp(who, delta, inCombat) {
      const S = this.S, k = who === 'p' ? 'hp' : 'php', mx = who === 'p' ? S.hpMax : S.phpMax;
      const before = S[k];
      S[k] = Math.round(clamp(before + delta, inCombat ? 0 : 1, mx));
      return S[k] - before;
    }
    addCond(who, id) {
      const list = who === 'p' ? this.S.conds : this.S.pconds, def = D.conds[id];
      if (!def) throw new Error('Unknown condition ' + id);
      const ex = list.find((c) => c.id === id);
      if (ex) { ex.left = def.left; return; }
      list.push({ id, left: def.left });
      this.notes.push(`${who === 'p' ? '' : this.pname() + ': '}${def.name}`);
      this.emit('cond', { who, id });
    }
    rest() {
      const S = this.S;
      S.hp = Math.min(S.hpMax, S.hp + Math.ceil(S.hpMax * 0.7)); S.php = Math.min(S.phpMax, S.php + Math.ceil(S.phpMax * 0.7));
      S.mp = S.mpMax; S.conds = []; S.pconds = [];
      this.notes.push('You rest. Wounds close and aches fade.');
      this.emit('sfx', { n: 'heal' });
    }
    applyFx(fx) {
      if (!fx) return;
      const S = this.S, arr = (x) => (Array.isArray(x) ? x : [x]);
      if (fx.bond) this.addBond(fx.bond);
      if (fx.hp) { const d = this.changeHp('p', fx.hp, false); if (d) { this.notes.push(`${d > 0 ? '+' : '−'}${Math.abs(d)} HP`); this.emit('sfx', { n: d < 0 ? 'hit' : 'heal' }); } }
      if (fx.php) { const d = this.changeHp('q', fx.php, false); if (d) this.notes.push(`${this.pname()}: ${d > 0 ? '+' : '−'}${Math.abs(d)} HP`); }
      if (fx.mp) S.mp = clamp(S.mp + fx.mp, 0, S.mpMax);
      if (fx.cond) arr(fx.cond).forEach((c) => this.addCond('p', c));
      if (fx.pcond) arr(fx.pcond).forEach((c) => this.addCond('q', c));
      if (fx.cure) { S.conds = []; S.pconds = []; this.notes.push('Your aches ease.'); }
      if (fx.rest) this.rest();
      if (fx.flag) arr(fx.flag).forEach((f) => { S.flags[f] = true; });
      if (fx.clue) arr(fx.clue).forEach((c) => { const f = 'clue_' + c; if (S.flags[f]) return; S.flags[f] = true; S.clues = (S.clues || 0) + 1; const t = RPG.STORIES[S.story].clues[c]; this.notes.push('Clue: ' + (t || c)); this.emit('sfx', { n: 'bell' }); });
      if (fx.unflag) arr(fx.unflag).forEach((f) => { delete S.flags[f]; });
      if (fx.item) arr(fx.item).forEach((i) => {
        if (!D.items[i]) throw new Error('Unknown item ' + i);
        if (D.items[i].key && S.items[i] > 0) return; // key items are unique
        S.items[i] = (S.items[i] || 0) + 1; this.notes.push('Gained: ' + D.items[i].name); this.emit('sfx', { n: 'pickup' });
      });
      if (fx.lose) arr(fx.lose).forEach((i) => { if (S.items[i] > 0) { S.items[i]--; this.notes.push('Lost: ' + D.items[i].name); } });
      if (fx.log) S.journal.push({ ch: S.ch, t: this.t(fx.log) });
    }

    /* ---------- scene flow ---------- */
    enter(id) {
      const S = this.S, sc = SCENES[id];
      if (!sc) throw new Error('Unknown scene: ' + id);
      S.scene = id; S.visited[id] = (S.visited[id] || 0) + 1; S.steps++;
      S.pending = null; this.note = null; this.notes = [];
      if (sc.start) {
        if (sc.ch > S.level) {
          S.level = sc.ch; S.hpMax += 6; S.phpMax += 6; S.mpMax += 2;
          S.hp = Math.min(S.hpMax, S.hp + Math.ceil(S.hpMax * 0.4)); S.php = Math.min(S.phpMax, S.php + Math.ceil(S.phpMax * 0.4)); S.mp = S.mpMax;
          this.emit('level', { level: S.level });
        }
        S.ch = sc.ch;
        this.emit('chapter', { ch: sc.ch, title: this.chTitle(sc.ch) });
      } else {
        S.conds = S.conds.filter((c) => --c.left > 0); S.pconds = S.pconds.filter((c) => --c.left > 0);
      }
      if (sc.onEnter) this.applyFx(sc.onEnter);
      if (sc.rest) this.rest();
      if (sc.sfx) this.emit('sfx', { n: sc.sfx });
      if (sc.ending) {
        S.phase = 'ending'; S.ending = { id: sc.ending.id || sc.id, title: sc.ending.title };
        RPG.recordEnding(S.ending.id, S.story);
      } else if (sc.combat) { S.phase = 'combat'; this.setupCombat(sc); }
      else S.phase = 'scene';
      if (sc.start) { const copy = JSON.parse(JSON.stringify(S)); delete copy.checkpoints; S.checkpoints[sc.ch] = copy; }
      this.emit('scene', { id });
      this.save();
    }

    badgeFor(when) {
      if (!when) return '';
      for (const a of TPL.condAtoms(when)) {
        if (!this.test(a)) continue;
        const [k, v] = a.split(':');
        if (k === 'class') return D.classes[v].name;
        if (k === 'trait') return D.traits[v].name;
        if (k === 'bg') return D.backgrounds[v].name;
        if (k === 'fear') return 'Fear';
        if (k === 'mot') return 'Motivation';
        if (k === 'flaw') return 'Flaw';
        if (k.startsWith('p.')) return this.pname(); // options that depend on the partner are badged with their name
        if (k === 'rel') return 'Bond';
      }
      return '';
    }
    visibleChoices(sc) {
      const out = [];
      ['a', 'b', 'c'].forEach((k, i) => {
        const slot = sc[k]; if (!slot) return;
        const arr = Array.isArray(slot) ? slot : [slot];
        const v = arr.find((x) => !x.when || this.cond(x.when));
        if (v) out.push({ key: 'ABC'[i], v, label: this.t(v.label), badge: v.badge !== undefined ? v.badge : this.badgeFor(v.when) });
      });
      return out;
    }

    choose(i) {
      const S = this.S;
      if (S.phase === 'combat') return this.combatChoose(i);
      if (S.phase !== 'scene') return false;
      const sc = SCENES[S.scene], c = this.visibleChoices(sc)[i];
      if (!c) return false;
      this.resolve(c.v);
      return true;
    }
    next() {
      const S = this.S;
      if ((S.phase === 'result' || S.phase === 'combat_end') && S.pending) { this.enter(S.pending.to); return true; }
      return false;
    }

    resolve(v) {
      const S = this.S;
      let key = 's';
      if (v.skill) key = this.tier(this.chance(v.skill, v.diff, v.mods));
      let text = v[key];
      if (text === undefined && v.skill) text = D.generic[v.skill][{ s: 0, p: 1, f: 2 }[key]];
      if (text === undefined) text = v.s;
      this.notes = [];
      this.applyFx(v.fx);
      if (v['fx_' + key]) this.applyFx(v['fx_' + key]);
      else if (key === 'f' && v.skill) this.applyFx({ hp: -4 });
      if (v.skill) {
        if (key !== 'f' && D.skillSfx[v.skill]) this.emit('sfx', { n: D.skillSfx[v.skill] });
        else if (key === 'f') this.emit('sfx', { n: 'miss' });
      }
      const to = this.route(v['to_' + key] !== undefined ? v['to_' + key] : v.to);
      if (!to) throw new Error('No destination from scene ' + S.scene);
      const out = text ? this.t(text) : '';
      if (!out && !this.notes.length) { this.enter(to); return; }
      S.pending = { to, text: out, tier: key, notes: this.notes.slice() };
      S.phase = 'result';
      this.save();
    }

    deflect(kind, sc) {
      const lines = {
        unknown: ['You open your mouth, then think better of it. Whatever that was, the world has no answer for it.', 'Nothing about that plan survives contact with the moment. You think again.', 'The thought slips away like smoke. Better to choose something the moment allows.'],
        nocast: ['You reach for a power you have never had. Your fingers close on nothing.'],
        noflee: ['There is nowhere to run. Not here, not now.'],
        other: ['You weigh the idea, but nothing here gives it purchase. Something else, then.'],
      };
      this.note = RPG.pick(lines[kind] || lines.other);
      this.emit('note', { t: this.note });
      return { ok: false, note: this.note };
    }
    freeKeys(sc) { return Object.keys(sc.free || {}).filter((k) => k !== 'hint' && RPG.Intent.LABELS[k]); }
    free(text) {
      const S = this.S;
      this.note = null;
      if (S.phase === 'combat') return this.combatFree(text);
      if (S.phase !== 'scene') return { ok: false };
      const sc = SCENES[S.scene];
      if (!sc.free) return { ok: false };
      const m = RPG.Intent.match(text, { partnerName: this.pname() });
      if (!m) return this.deflect('unknown', sc);
      if (m.intent === 'magic' && !CASTERS.includes(S.setup.player.cls)) return this.deflect('nocast', sc);
      const v = sc.free[m.intent];
      if (!v || (v.when && !this.cond(v.when))) return this.deflect('other', sc);
      this.resolve(v);
      return { ok: true, intent: m.intent };
    }

    /* ---------- views for the UI ---------- */
    partyView() {
      const S = this.S, su = S.setup, C = S.combat;
      const cv = (list) => list.map((c) => ({ id: c.id, name: D.conds[c.id].name, desc: D.conds[c.id].desc, left: c.left }));
      return {
        p: { name: su.player.name, cls: su.player.cls, pro: su.player.pro, hp: S.hp, hpMax: S.hpMax, mp: S.mp, mpMax: S.mpMax, resName: D.classes[su.player.cls].res.name, conds: cv(S.conds) },
        q: { name: su.partner.name, cls: su.partner.cls, pro: su.partner.pro, hp: S.php, hpMax: S.phpMax, down: !!(C && C.partnerDown && S.phase === 'combat'), conds: cv(S.pconds) },
        level: S.level,
      };
    }
    view() {
      const S = this.S, sc = SCENES[S.scene];
      const v = { phase: S.phase, scene: sc.id, ch: S.ch, chapterTitle: this.chTitle(S.ch), title: this.t(sc.title || ''), bg: sc.bg, mus: sc.mus, party: this.partyView(), notes: this.notes.slice(), note: this.note, battle: false, choices: [], free: null, paragraphs: [] };
      switch (S.phase) {
        case 'scene':
          v.paragraphs = this.paras(sc.text);
          v.choices = this.visibleChoices(sc).map((c) => ({ key: c.key, label: c.label, badge: c.badge }));
          if (sc.free) { const ks = this.freeKeys(sc).filter((k) => k !== 'magic' || CASTERS.includes(S.setup.player.cls)); v.free = { hint: sc.free.hint || ks.map((k) => RPG.Intent.LABELS[k]).join(' · ') }; }
          break;
        case 'result': v.paragraphs = this.paras(S.pending.text); v.tier = S.pending.tier; v.notes = S.pending.notes.slice(); break;
        case 'combat': {
          const C = S.combat, cc = sc.combat;
          v.battle = true; v.paragraphs = this.paras(sc.text); v.mus = cc.mus || 'combat';
          v.combat = { round: C.round, enemies: C.enemies.map((e) => ({ i: e.i, name: e.name, icon: e.icon, hp: e.hp, hpMax: e.hpMax, stun: e.stun > 0 })), threat: C.threat, log: C.log.slice(), partnerDown: C.partnerDown, survive: cc.survive ? Math.max(0, cc.survive - C.round + 1) : null, canFlee: !!cc.flee };
          v.choices = this.combatOptions().map((o, i) => ({ key: 'ABC'[i], label: o.label, sub: o.sub || '', badge: o.badge || '' }));
          v.free = { hint: 'attack · trick · protect · heal' + (cc.flee ? ' · flee' : '') };
          break;
        }
        case 'combat_end': v.paragraphs = this.paras(S.pending.text); v.tier = S.pending.tier; v.notes = S.pending.notes.slice(); v.mus = S.pending.tier === 'win' ? 'victory' : S.pending.tier === 'lose' ? 'sad' : sc.mus; break;
        case 'ending': v.paragraphs = this.paras(sc.text); v.ending = { id: S.ending.id, title: S.ending.title, tone: sc.ending.tone || 'victory', bond: this.bondWord(), scenes: Object.keys(S.visited).length, seen: RPG.endingsSeen(S.story), total: RPG.STORIES[S.story].endings }; break;
        default: break;
      }
      return v;
    }
    bondWord() { const b = this.S.bond; return b >= 14 ? 'unbreakable' : b >= 10 ? 'strong' : b >= 6 ? 'steady, but tested' : 'strained'; }
    journalData() {
      const S = this.S, su = S.setup;
      const who = (o, isP) => ({ name: o.name, pro: D.pronouns[o.pro].label, cls: o.cls, clsName: D.classes[o.cls].name, bg: D.backgrounds[o.bg].name, body: `${D.heights[o.height].name} · ${D.builds[o.build].name} build · ${D.ages[o.age].name} · ${D.voices[o.voice].name} voice`, traits: o.traits.map((t) => D.traits[t].name), flaw: D.flaws[o.flaw].name, fear: D.fears[o.fear].name, mot: D.motives[o.mot].name, look: o.look, ...(isP ? { rel: D.rels[o.rel].name, met: D.mets[o.met].name, metPhrase: D.mets[o.met].phrase, memory: o.memory } : {}) });
      return {
        player: who(su.player, false), partner: who(su.partner, true), party: this.partyView(), ch: S.ch, chapterTitle: this.chTitle(S.ch), story: RPG.STORIES[S.story].title,
        clueList: Object.keys(S.flags).filter((f) => f.indexOf('clue_') === 0).map((f) => RPG.STORIES[S.story].clues[f.slice(5)] || f.slice(5)),
        items: Object.keys(S.items).filter((i) => S.items[i] > 0).map((i) => ({ name: D.items[i].name + (S.items[i] > 1 ? ' ×' + S.items[i] : ''), desc: D.items[i].desc })),
        log: S.journal.slice(), checkpoints: Object.keys(S.checkpoints).map(Number).sort((a, b) => a - b),
      };
    }

    /* ======================= COMBAT ======================= */
    setupCombat(sc) {
      const c = sc.combat, S = this.S, enemies = [];
      let n = 0;
      for (const e of c.enemies) {
        if (e.when && !this.cond(e.when)) continue;
        const def = D.enemies[e.type];
        const hpMax = Math.round(def.hp * (e.hp || 1) * D.TUNING.enemyHp);
        enemies.push({ i: n++, type: e.type, name: e.name || def.name, icon: def.icon, hpMax, hp: e.frac ? Math.max(1, Math.round(hpMax * e.frac)) : hpMax, stun: 0, plan: null, ph: 0 });
      }
      // phases already crossed by a partial-health start do not replay their narration
      enemies.forEach((en) => { const def = D.enemies[en.type]; (def.phases || []).forEach((ph, i) => { if (en.hp / en.hpMax <= ph.at) en.ph = i + 1; }); });
      const pdown = !!c.partnerDown && (c.partnerDown === true || this.cond(c.partnerDown));
      S.combat = { enemies, round: 1, buff: 0, debuff: 0, weak: false, open: false, tacticUsed: false, guard: false, cover: false, partnerDown: pdown, helped: false, over: null, log: [], threat: '' };
      this.plan();
    }
    movesFor(en) {
      const def = D.enemies[en.type];
      let moves = def.moves;
      (def.phases || []).forEach((ph, i) => { if (ph.moves && en.ph > i) moves = ph.moves; });
      return moves;
    }
    plan() {
      const C = this.S.combat; let best = null;
      for (const en of C.enemies) {
        if (en.hp <= 0) { en.plan = null; continue; }
        const moves = this.movesFor(en);
        const total = moves.reduce((s, m) => s + (m.w || 1), 0);
        let r = RPG.rand() * total, m = moves[0];
        for (const mv of moves) { r -= mv.w || 1; if (r <= 0) { m = mv; break; } }
        en.plan = m;
        const score = ((m.d[0] + m.d[1]) / 2) * (m.aoe ? 1.6 : 1);
        if (en.stun <= 0 && (!best || score > best.score)) best = { score, tell: m.tell || `${en.name} readies an attack.` };
      }
      C.threat = best ? best.tell : '';
    }
    frontEnemy() { return this.S.combat.enemies.find((e) => e.hp > 0); }
    alive() { return this.S.combat.enemies.filter((e) => e.hp > 0); }
    enemyFrac() { const e = this.S.combat.enemies; return e.reduce((s, x) => s + x.hp, 0) / e.reduce((s, x) => s + x.hpMax, 0); }
    foesBeaten() {
      const cc = SCENES[this.S.scene].combat;
      return this.alive().length === 0 || (cc.stopAt && this.enemyFrac() <= cc.stopAt);
    }
    lvlMult() { return 1 + 0.05 * (this.S.level - 1); }
    clog(text) { this.S.combat.log.push(text); this.emit('log', { t: text }); }
    cls() { return D.classes[this.S.setup.player.cls]; }
    fmt(line, e) { return line.replace('{e}', e).replace('{p}', this.pname()); }
    tactic() {
      const tc = SCENES[this.S.scene].combat.tactic; if (!tc) return null;
      const arr = Array.isArray(tc) ? tc : [tc];
      return arr.find((x) => !x.when || this.cond(x.when)) || null;
    }

    combatOptions() {
      const S = this.S, C = S.combat, cls = this.cls(), cc = SCENES[S.scene].combat, opts = [];
      const has = (t) => this.tags.has(t), pn = this.pname();
      opts.push({ id: 'attack', label: cls.atk.label, sub: cls.atk.sub });
      if (S.mp >= cls.spc.cost) opts.push({ id: 'special', label: cls.spc.label, sub: `${cls.spc.sub} · ${cls.spc.cost} ${cls.res.name.toLowerCase()}` });
      else opts.push({ id: 'catch', label: 'Catch your breath', sub: `Guard and regain ${cls.res.name.toLowerCase()}` });
      const tac = this.tactic();
      if (C.partnerDown) opts.push({ id: 'protect', label: `Pull ${pn} back to their feet`, sub: 'Revive your partner', badge: pn });
      else if (tac && !C.tacticUsed) opts.push({ id: 'tactic', label: this.t(tac.label), sub: tac.sub || 'Once per fight', badge: tac.badge === undefined ? 'Opportunity' : tac.badge });
      else if (S.php / S.phpMax < 0.35) opts.push({ id: 'protect', label: `Shield ${pn}`, sub: 'Take the hits meant for them', badge: pn });
      else if (S.hp / S.hpMax < 0.4 && S.items.potion > 0) opts.push({ id: 'potion', label: 'Drink a healing draught', sub: 'Restore health' });
      else if (cc.flee && S.hp / S.hpMax < 0.3) opts.push({ id: 'flee', label: 'Break away and run', sub: 'Escape the fight' });
      else if (has('trait:reckless')) opts.push({ id: 'bold', label: 'Throw caution away', sub: 'Hit harder, take a knock', badge: 'Reckless' });
      else if (has('trait:brave')) opts.push({ id: 'bold', label: 'Charge in boldly', sub: 'Hit harder, take a knock', badge: 'Brave' });
      else if (has('trait:cunning') || has('trait:sarcastic')) opts.push({ id: 'trick', label: 'Feint and distract', sub: 'Open a gap in its guard', badge: has('trait:cunning') ? 'Cunning' : 'Sarcastic' });
      else if (has('trait:curious') || has('trait:patient')) opts.push({ id: 'inspect', label: 'Study its weakness', sub: 'Your next blows hit harder', badge: has('trait:curious') ? 'Curious' : 'Patient' });
      else opts.push({ id: 'guard', label: 'Guard', sub: 'Halve damage, regain a little' });
      return opts;
    }
    combatChoose(i) {
      const o = this.combatOptions()[i];
      if (!o || this.S.combat.over) return false;
      this.combatRound(o.id);
      return true;
    }
    combatFree(text) {
      const S = this.S, cls = this.cls(), cc = SCENES[S.scene].combat;
      const m = RPG.Intent.match(text, { partnerName: this.pname() });
      if (!m) return this.deflect('unknown');
      let a;
      switch (m.intent) {
        case 'attack': a = 'attack'; break;
        case 'magic': if (!CASTERS.includes(S.setup.player.cls)) return this.deflect('nocast'); a = S.mp >= cls.spc.cost ? 'special' : 'catch'; break;
        case 'heal': a = cls.spc.kind === 'heal' && S.mp >= cls.spc.cost ? 'special' : S.items.potion > 0 ? 'potion' : 'bind'; break;
        case 'protect': a = 'protect'; break;
        case 'flee': if (!cc.flee) return this.deflect('noflee'); a = 'flee'; break;
        case 'trick': case 'sneak': a = 'trick'; break;
        case 'intimidate': a = 'intimidate'; break;
        case 'inspect': a = 'inspect'; break;
        default: return this.deflect('other');
      }
      this.combatRound(a);
      return { ok: true, intent: m.intent };
    }

    strike(target, move, mult, o) {
      const S = this.S, C = S.combat, def = D.enemies[target.type];
      o = o || {};
      const p = clamp(0.8 + this.skillBonus(move.skill) * 0.6 - (move.pierce || o.pierce ? 0 : def.def) - this.condPen(move.skill) * 0.8 + (C.open ? 0.12 : 0), 0.35, 0.96);
      const tier = this.tier(p);
      const line = this.fmt(RPG.pick(move.lines), target.name);
      if (tier === 'f') { this.clog(`${line}, but it goes wide.`); this.emit('sfx', { n: 'miss' }); return 0; }
      let dmg = RPG.rrange(move.dmg || this.cls().atk.dmg) * mult * this.lvlMult() * (C.buff > 0 ? 1.3 : 1) * (C.weak ? 1.25 : 1);
      let crit = false;
      if (tier === 's' && RPG.rand() < 0.12 + (this.tags.has('trait:reckless') ? 0.06 : 0) + (C.open ? 0.25 : 0)) { crit = true; dmg *= 1.6; }
      if (tier === 'p') dmg *= 0.5;
      this.hitEnemy(target, dmg, { crit, text: line + (tier === 'p' ? ', a glancing blow' : crit ? ', a crushing hit' : ''), sfx: o.sfx });
      return dmg;
    }
    hitEnemy(en, dmg, o) {
      o = o || {};
      dmg = Math.max(1, Math.round(dmg));
      en.hp = Math.max(0, en.hp - dmg);
      this.clog(o.text + '.');
      this.emit('dmg', { who: 'e' + en.i, n: dmg, hp: en.hp, hpMax: en.hpMax, crit: !!o.crit });
      this.emit('sfx', { n: o.sfx || (o.crit ? 'crit' : 'hit') });
      if (en.hp <= 0) { this.emit('down', { who: 'e' + en.i }); this.clog(`${en.name} goes down.`); return; }
      const def = D.enemies[en.type];
      (def.phases || []).forEach((ph, i) => {
        if (en.ph <= i && en.hp / en.hpMax <= ph.at) { en.ph = i + 1; this.clog(ph.text); this.emit('phase', { who: 'e' + en.i }); this.emit('sfx', { n: 'roar' }); }
      });
    }
    healWho(who, n) {
      const d = this.changeHp(who, n, true);
      this.emit('heal', { who, n: d, hp: who === 'p' ? this.S.hp : this.S.php, hpMax: who === 'p' ? this.S.hpMax : this.S.phpMax });
      return d;
    }

    playerAct(a) {
      const S = this.S, C = S.combat, cls = this.cls(), pn = this.pname();
      const t = this.frontEnemy();
      switch (a) {
        case 'attack': this.strike(t, cls.atk, 1, { sfx: cls.atk.skill === 'ranged' ? 'arrow' : cls.atk.skill === 'magic' ? 'spell' : null }); break;
        case 'special': {
          const sp = cls.spc; S.mp -= sp.cost;
          if (sp.kind === 'dmg') {
            if (sp.aoeMany && this.alive().length > 1) { this.emit('sfx', { n: 'spell' }); this.alive().forEach((e) => this.strike(e, Object.assign({}, cls.atk, { lines: sp.lines }), sp.mult * 0.62, { sfx: 'spell' })); }
            else this.strike(t, Object.assign({}, cls.atk, { lines: sp.lines, skill: sp.skill }), sp.mult * (C.open ? 1.15 : 1), { sfx: sp.skill === 'magic' ? 'spell' : 'crit' });
          } else if (sp.kind === 'pierce') this.strike(t, Object.assign({}, cls.atk, { lines: sp.lines }), sp.mult, { pierce: true, sfx: 'arrow' });
          else if (sp.kind === 'stun') {
            const d = this.strike(t, Object.assign({}, cls.atk, { lines: sp.lines }), sp.mult, { sfx: 'clash' });
            if (d && t.hp > 0 && RPG.rand() < 0.7) { t.stun = 1; this.clog(`${t.name} staggers, dazed.`); }
          } else if (sp.kind === 'heal') {
            this.clog(sp.lines[0] + '.'); this.emit('sfx', { n: 'heal' });
            this.healWho('p', Math.round(RPG.rint(12, 16) * this.lvlMult()));
            if (C.partnerDown) { C.partnerDown = false; S.php = Math.max(1, Math.ceil(S.phpMax * 0.25)); this.emit('heal', { who: 'q', n: S.php, hp: S.php, hpMax: S.phpMax }); this.clog(`${pn} stirs and rises.`); }
            else this.healWho('q', Math.round(RPG.rint(14, 18) * this.lvlMult()));
          } else if (sp.kind === 'buff') {
            C.buff = 3; C.debuff = 3; this.clog(sp.lines[0] + '. Allies strike harder; foes falter.'); this.emit('sfx', { n: 'heal' });
          }
          break;
        }
        case 'catch': S.mp = Math.min(S.mpMax, S.mp + 10); C.guard = true; this.clog('You catch your breath behind a raised guard.'); break;
        case 'guard': C.guard = true; S.mp = Math.min(S.mpMax, S.mp + 6); this.clog('You brace and guard, watching for the next blow.'); break;
        case 'bind': this.clog('You press a bandage to the worst of it.'); this.healWho('p', 8); this.emit('sfx', { n: 'heal' }); break;
        case 'potion': if (S.items.potion > 0) { S.items.potion--; this.clog('You gulp a healing draught. Warmth floods your limbs.'); this.healWho('p', 28); this.emit('sfx', { n: 'heal' }); } else this.clog('Your pack holds no draught.'); break;
        case 'bold': {
          const d = this.strike(t, cls.atk, 1.5, { sfx: 'crit' });
          const recoil = rint(3, 5); const dd = this.changeHp('p', -recoil, true);
          this.clog(d ? 'Your reckless blow leaves you open.' : 'You overreach and stumble.'); this.emit('dmg', { who: 'p', n: -dd, hp: S.hp, hpMax: S.hpMax });
          break;
        }
        case 'protect': {
          if (C.partnerDown) {
            const tier = this.tier(clamp(0.62 + this.skillBonus('protect') - this.condPen('protect'), 0.3, 0.92));
            if (tier === 'f') { this.clog(`You reach ${pn}, but the fight drags you away.`); }
            else {
              C.partnerDown = false; S.php = Math.max(1, Math.ceil(S.phpMax * (tier === 's' ? 0.35 : 0.2)));
              this.clog(`You haul ${pn} up and shove a hand into theirs. ${RPG.cap(D.pronouns[S.setup.partner.pro].they)} ${D.pronouns[S.setup.partner.pro].is} back in the fight.`);
              this.emit('heal', { who: 'q', n: S.php, hp: S.php, hpMax: S.phpMax }); this.emit('sfx', { n: 'heal' });
              if (!C.helped) { C.helped = true; this.addBond(1); }
            }
          } else {
            C.cover = true; this.clog(`You throw yourself between ${pn} and the enemy.`); this.emit('sfx', { n: 'clash' });
            if (!C.helped && S.php / S.phpMax < 0.5) { C.helped = true; this.addBond(1); }
          }
          break;
        }
        case 'trick': {
          const tier = this.tier(clamp(0.58 + this.skillBonus('trick') - 0.1 - this.condPen('trick'), 0.12, 0.92));
          if (tier === 's') { t.stun = 1; C.open = true; this.clog(`You feint, and ${t.name} bites on it. A gap opens.`); }
          else if (tier === 'p') { C.open = true; this.clog(`${t.name}'s guard wavers for a heartbeat.`); }
          else this.clog(`${t.name} sees through the feint.`);
          this.emit('sfx', { n: 'whoosh' }); break;
        }
        case 'inspect': {
          const tier = this.tier(clamp(0.6 + this.skillBonus('inspect') - 0.1 - this.condPen('inspect'), 0.15, 0.93));
          if (tier === 's') { C.weak = true; this.clog('You spot a seam in its defences. Your blows will find it.'); }
          else if (tier === 'p') { C.open = true; this.clog('You catch a pattern in its movements.'); }
          else this.clog('You look, and see nothing useful.');
          break;
        }
        case 'intimidate': {
          if (!D.enemies[t.type].mind) { this.clog(`${t.name} does not care. It cannot.`); break; }
          const tier = this.tier(clamp(0.55 + this.skillBonus('intimidate') - 0.12 - this.condPen('intimidate'), 0.12, 0.9));
          if (tier === 's') { C.debuff = 3; this.clog('You roar a promise of pain. Their swings turn wild and hesitant.'); this.emit('sfx', { n: 'crowd' }); }
          else if (tier === 'p') { C.debuff = 1; this.clog('Your glare lands. For a moment.'); }
          else this.clog('They laugh at the threat.');
          break;
        }
        case 'tactic': {
          const tac = this.tactic(); C.tacticUsed = true;
          const tier = this.tier(this.chance(tac.skill || 'force', tac.diff === undefined ? 0.12 : tac.diff, tac.mods));
          const txt = tac[tier] !== undefined ? this.t(tac[tier]) : { s: 'It works better than you dared hope.', p: 'It works, but only in part.', f: 'It fails, and the enemy presses in.' }[tier];
          this.clog(txt);
          if (tier !== 'f') {
            const dmg = RPG.rrange(tac.dmg || [10, 16]) * (tier === 'p' ? 0.5 : 1);
            (tac.one ? [t] : this.alive()).forEach((e) => { this.hitEnemy(e, dmg, { text: `${e.name} is caught in it`, sfx: tac.sfx || 'crit' }); if (tac.stun && tier === 's' && e.hp > 0) e.stun = 1; });
          } else this.emit('sfx', { n: 'miss' });
          break;
        }
        case 'flee': {
          const p = clamp(0.5 + this.skillBonus('flee') - this.condPen('flee') - 0.05 * this.alive().length, 0.2, 0.9);
          if (RPG.rand() < p) { this.clog('You break away and run.'); this.finishCombat('flee'); return; }
          this.clog('You try to break away, but they cut you off.');
          break;
        }
        default: throw new Error('Unknown combat action ' + a);
      }
    }

    partnerAct() {
      const S = this.S, C = S.combat, cc = SCENES[S.scene].combat, su = S.setup.partner, pc = D.classes[su.cls];
      if (cc.duel || C.partnerDown || S.php <= 0) return;
      const pn = su.name, t = this.frontEnemy(); if (!t) return;
      const scale = (0.8 + S.bond / 40) * this.lvlMult() * (D.builds[su.build].dmg || 1) * (S.pconds.some((c) => c.id === 'bruised') ? 0.88 : 1) * (C.buff > 0 ? 1.3 : 1);
      if (RPG.rand() > 0.86) { this.clog(`${pn} swings at ${t.name} and misses.`); return; }
      const line = (k) => this.fmt(RPG.pick(pc.partner.lines), t.name);
      const low = (S.hp / S.hpMax < 0.5 || S.php / S.phpMax < 0.5);
      if (su.cls === 'cleric' && low && RPG.rand() < 0.7) {
        const who = S.hp / S.hpMax <= S.php / S.phpMax ? 'p' : 'q';
        this.clog(`${pn} murmurs a prayer; warm light settles over ${who === 'p' ? 'you' : 'themself'}.`); this.emit('sfx', { n: 'heal' });
        this.healWho(who, Math.round(RPG.rint(12, 16) * scale)); return;
      }
      if (su.cls === 'bard' && C.buff <= 0 && RPG.rand() < 0.4) { C.buff = 2; this.clog(`${pn} strikes up a bold refrain. Your blows land harder.`); this.emit('sfx', { n: 'heal' }); return; }
      let dmg = RPG.rrange(pc.partner.dmg) * scale;
      if (su.cls === 'rogue' && (C.open || t.stun > 0)) dmg *= 1.4;
      if (su.cls === 'mage' && this.alive().length > 1 && RPG.rand() < 0.3) {
        this.clog(`${pn} unleashes a crackling arc that leaps between the foes.`); this.emit('sfx', { n: 'spell' });
        this.alive().forEach((e) => this.hitEnemy(e, dmg * 0.6, { text: `The arc scorches ${e.name}`, sfx: 'spell' })); return;
      }
      this.hitEnemy(t, dmg, { text: line(), sfx: su.cls === 'ranger' ? 'arrow' : su.cls === 'mage' ? 'spell' : null });
    }

    enemyAct() {
      const S = this.S, C = S.combat, cc = SCENES[S.scene].combat, pn = this.pname();
      for (const en of C.enemies) {
        if (en.hp <= 0) continue;
        if (en.stun > 0) { en.stun--; this.clog(`${en.name} reels, losing its turn.`); continue; }
        if (!cc.duel && !C.partnerDown && S.php > 0 && D.enemies[en.type].mind && this.partnerAura() && RPG.rand() < D.TUNING.falter) { this.clog(`${en.name} looks up at ${pn}, and up, and forgets what it was about to do.`); continue; }
        const m = en.plan; if (!m) continue;
        const partnerIn = !C.partnerDown && S.php > 0 && !cc.duel;
        const T = D.TUNING, base = RPG.rrange(m.d) * T.enemyDmg * (1 + T.enemyDmgPerLevel * (S.level - 1)) * (C.debuff > 0 ? 0.7 : 1);
        let targets = m.aoe ? (partnerIn ? ['p', 'q'] : ['p']) : [partnerIn && RPG.rand() < 0.38 ? 'q' : 'p'];
        const label = m.aoe ? (partnerIn ? 'you both' : 'you') : targets[0] === 'p' ? 'you' : pn;
        if (!m.aoe && targets[0] === 'q' && C.cover) { targets = ['p']; this.clog(`${en.name} ${m.v} ${pn}, but you take the blow instead.`); }
        else this.clog(`${en.name} ${m.v} ${label}.`);
        for (const who of targets) {
          if (RPG.rand() > T.enemyHit) { this.clog(who === 'p' ? 'The blow misses you.' : `The blow misses ${pn}.`); continue; }
          let dmg = base;
          if (who === 'p' && C.guard) dmg *= 0.5;
          if (who === 'p' && C.cover) dmg *= 0.8;
          dmg = Math.max(1, Math.round(dmg));
          const d = this.changeHp(who, -dmg, true);
          this.emit('dmg', { who, n: -d, hp: who === 'p' ? S.hp : S.php, hpMax: who === 'p' ? S.hpMax : S.phpMax });
          this.emit('sfx', { n: 'hit' });
          if (m.cond && RPG.rand() < m.cond.ch) { const before = this.notes.length; this.addCond(who, m.cond.id); this.notes.length = before; }
          if (S.hp <= 0) return;
        }
        if (S.php <= 0 && !C.partnerDown) { C.partnerDown = true; this.clog(`${pn} goes down!`); this.emit('down', { who: 'q' }); }
      }
    }

    combatRound(action) {
      const S = this.S, C = S.combat, cc = SCENES[S.scene].combat, cls = this.cls();
      if (!C || C.over) return;
      C.log = []; C.guard = false; C.cover = false; this.notes = []; this.note = null;
      this.playerAct(action);
      if (C.over) return;
      if (this.foesBeaten()) return this.finishCombat('win');
      this.partnerAct();
      if (this.foesBeaten()) return this.finishCombat('win');
      this.enemyAct();
      if (S.hp <= 0) return this.finishCombat('lose');
      if (S.php <= 0 && !C.partnerDown) { C.partnerDown = true; this.clog(`${this.pname()} goes down!`); this.emit('down', { who: 'q' }); }
      C.round++;
      if (cc.survive && C.round > cc.survive) return this.finishCombat('win');
      S.mp = Math.min(S.mpMax, S.mp + cls.res.regen);
      if (C.buff > 0) C.buff--; if (C.debuff > 0) C.debuff--;
      this.plan();
      this.save();
    }

    finishCombat(kind) {
      const S = this.S, C = S.combat, cc = SCENES[S.scene].combat;
      C.over = kind; this.notes = [];
      let to, text;
      if (kind === 'win') {
        to = this.route(cc.win);
        text = cc.winText || 'The last foe falls. Silence settles, and ragged breathing is the only sound.';
        S.hp = Math.min(S.hpMax, S.hp + Math.ceil(S.hpMax * 0.15));
        S.php = Math.min(S.phpMax, Math.max(S.php, C.partnerDown ? Math.ceil(S.phpMax * 0.3) : 1) + Math.ceil(S.phpMax * 0.15));
        S.mp = Math.min(S.mpMax, S.mp + Math.ceil(S.mpMax * 0.5));
        this.emit('sfx', { n: 'victory' });
        if (cc.winFx) this.applyFx(cc.winFx);
      } else if (kind === 'lose') {
        to = this.route(cc.lose);
        text = cc.loseText || 'Darkness takes you before the last blow lands.';
        S.hp = Math.ceil(S.hpMax * 0.4); S.php = Math.max(Math.ceil(S.phpMax * 0.4), S.php);
        this.addCond('p', cc.loseCond || 'bruised');
        this.emit('sfx', { n: 'defeat' });
        if (cc.loseFx) this.applyFx(cc.loseFx);
      } else {
        to = this.route(cc.flee);
        text = cc.fleeText || 'You tear free and run, lungs burning, the sounds of the fight fading behind you.';
        S.hp = Math.max(1, S.hp - 6); this.notes.push('−6 HP');
        if (cc.fleeFx) this.applyFx(cc.fleeFx);
      }
      if (!to) throw new Error('Combat in ' + S.scene + ' has no destination for ' + kind);
      S.pending = { to, text: this.t(text), tier: kind, notes: this.notes.slice() };
      S.phase = 'combat_end';
      this.emit('combatEnd', { kind });
      this.save();
    }
  }

  RPG.Game = Game;
})(typeof window !== 'undefined' ? window : globalThis);
