/* ui.js — all DOM: title, character creation, game screen, typewriter, combat animation, journal, settings, keyboard. */
(function (g) {
  'use strict';
  const RPG = g.RPG, D = RPG.DATA, doc = g.document;
  const UI = (RPG.UI = { errors: [] });
  const $ = (s, r) => (r || doc).querySelector(s);
  const esc = RPG.escapeHtml, mk = RPG.markup;
  const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------------------------------------------------------------- settings */
  const SKEY = 'emberCrown.settings.v1';
  const SPEEDS = { slow: 26, normal: 62, fast: 150, instant: Infinity };
  let settings = { music: 0.6, sfx: 0.8, mute: false, speed: 'normal' };
  try { Object.assign(settings, JSON.parse(localStorage.getItem(SKEY) || '{}')); } catch (e) { /* storage unavailable */ }
  const saveSettings = () => { try { localStorage.setItem(SKEY, JSON.stringify(settings)); } catch (e) { /* ignore */ } };
  UI.settings = settings;

  /* ---------------------------------------------------------------- state */
  let game = null, screen = 'title', busy = false, typing = null, choicesShown = false, shownKey = null, modalEl = null, lastView = null, chapterSkip = null;
  UI.game = () => game;
  UI.state = () => ({ screen, busy, typing: !!typing, choicesShown, modal: !!modalEl });

  function showScreen(name) {
    screen = name;
    ['title', 'create', 'game'].forEach((n) => $('#screen-' + n).classList.toggle('active', n === name));
  }
  function toast(msg) {
    if ([...$('#toasts').children].some((c) => c.textContent === msg)) return;
    const t = doc.createElement('div'); t.className = 'toast'; t.textContent = msg; $('#toasts').appendChild(t); setTimeout(() => t.remove(), 3300);
  }
  const sfx = (n) => RPG.Audio.sfx(n);

  /* ---------------------------------------------------------------- chips / small builders */
  function chipGroup(opts) {
    const wrap = doc.createElement('div'); wrap.className = 'chips'; wrap.setAttribute('role', opts.max > 1 ? 'group' : 'radiogroup');
    let sel = opts.values ? opts.values.slice() : opts.value ? [opts.value] : [];
    const btns = opts.options.map((o) => {
      const b = doc.createElement('button'); b.type = 'button'; b.className = 'chip' + (o.cls ? ' ' + o.cls : ''); b.dataset.v = o.v; b.title = o.tip || '';
      b.innerHTML = esc(o.label) + (o.sub ? ` <small>${esc(o.sub)}</small>` : '');
      b.setAttribute('aria-pressed', sel.includes(o.v) ? 'true' : 'false');
      b.addEventListener('click', () => {
        sfx('click');
        if (opts.max > 1) { if (sel.includes(o.v)) sel = sel.filter((x) => x !== o.v); else if (sel.length < opts.max) sel.push(o.v); else { sel.shift(); sel.push(o.v); } }
        else sel = [o.v];
        btns.forEach((x) => x.setAttribute('aria-pressed', sel.includes(x.dataset.v) ? 'true' : 'false'));
        opts.onChange(opts.max > 1 ? sel.slice() : sel[0]);
      });
      wrap.appendChild(b); return b;
    });
    return wrap;
  }
  const field = (label, content, hint) => { const f = doc.createElement('div'); f.className = 'field'; const l = doc.createElement('div'); l.className = 'lbl'; l.textContent = label; f.appendChild(l); f.appendChild(content); if (hint) { const h = doc.createElement('div'); h.className = 'hint'; h.textContent = hint; f.appendChild(h); } return f; };
  // physique options for this character: partner-only ones (e.g. build:titanic) are simply not offered to the hero
  const bodyOpts = (attr, isP) => RPG.bodyChoices(attr, isP).map((k) => ({ v: k, label: D.bodyTables[attr][k].name, tip: D.bodyTables[attr][k].blurb, cls: D.bodyTables[attr][k].only ? 'special' : '' }));
  const optsOf = (tbl, sub) => Object.keys(tbl).map((k) => ({ v: k, label: tbl[k].name || tbl[k].label, tip: tbl[k].blurb || '', sub: sub ? sub(tbl[k]) : '' }));

  /* ================================================================ TITLE */
  function buildTitle() {
    const stories = Object.keys(RPG.STORIES), saved = RPG.Game.hasSave() ? RPG.Game.load() : null;
    const foot = stories.map((id) => `${RPG.STORIES[id].short || RPG.STORIES[id].title}: ${RPG.endingsSeen(id).length}/${RPG.STORIES[id].endings}`).join(' · ');
    $('#screen-title').innerHTML = `
      <h1><small>A TALE OF DRAGONS &amp; LAMPLIGHT</small>Embers of the<br>Hollow Crown</h1>
      <p class="tag">A fantasy adventure for two. You and the one beside you must carry three shards of sunstone to a dying Lamp, before the dragon beneath the mountain wakes.</p>
      <div class="title-btns">
        <button class="btn primary" id="btn-begin">Begin your adventure</button>
        ${stories.filter((id) => id !== 'ember').map((id) => `<button class="btn" id="btn-begin-${id}" data-story="${id}">New tale: ${esc(RPG.STORIES[id].title)}</button><div class="tale-blurb">${esc(RPG.STORIES[id].blurb)}</div>`).join('')}
        ${RPG.Game.hasSave() ? `<button class="btn" id="btn-continue">Continue${saved ? ' — ' + esc(RPG.STORIES[saved.S.story].title) : ''}</button>` : ''}
        <button class="btn small" id="btn-settings">Settings</button>
      </div>
      <div class="title-foot">Endings discovered — ${esc(foot)} &nbsp;·&nbsp; Keys: A–E or 1–5 to choose (A–H in fights), T to type your own action, Space to skip text</div>`;
    $('#btn-begin').addEventListener('click', () => { unlockAudio(); sfx('click'); startCreation('ember'); });
    $('#screen-title').querySelectorAll('[data-story]').forEach((b) => b.addEventListener('click', () => { unlockAudio(); sfx('click'); startCreation(b.dataset.story); }));
    const c = $('#btn-continue'); if (c) c.addEventListener('click', () => { unlockAudio(); sfx('click'); const gm = RPG.Game.load(); if (gm) { game = gm; enterGame(false); } else toast('That save could not be read.'); });
    $('#btn-settings').addEventListener('click', () => { unlockAudio(); openSettings(); });
    RPG.Visuals.setBg('mountains');
  }
  function unlockAudio() {
    const ok = RPG.Audio.unlock(); RPG.Audio.setSettings(settings);
    if (ok) { if (screen === 'game' && lastView) applySceneAV(lastView); else { RPG.Audio.music('explore'); RPG.Audio.ambience('mountains'); } }
  }

  /* ================================================================ CHARACTER CREATION */
  let draft = null, step = 0;
  function startCreation(storyId) {
    draft = { story: storyId || 'ember', player: RPG.blankChar(false), partner: RPG.blankChar(true) };
    Object.assign(draft.partner, D.partnerFixed); // locked: the partner is always Towering and Titanic
    draft.player.pro = ''; draft.partner.pro = ''; draft.player.cls = ''; draft.partner.cls = ''; draft.player.bg = ''; draft.partner.bg = '';
    step = 0; showScreen('create'); renderCreate(); RPG.Visuals.setBg('tavern'); RPG.Audio.music('tavern'); RPG.Audio.ambience('tavern');
  }
  const missing = (c, isP) => {
    const m = [];
    if (!c.name.trim()) m.push('a name'); if (!c.pro) m.push('pronouns'); if (!c.cls) m.push('a class'); if (!c.bg) m.push('a background');
    if (!c.height) m.push('a height'); if (!c.build) m.push('a build'); if (!c.age) m.push('an age'); if (!c.voice) m.push('a voice');
    if (c.traits.length !== 2) m.push('exactly two traits'); if (!c.flaw) m.push('a flaw'); if (!c.fear) m.push('a fear'); if (!c.mot) m.push('a motivation');
    if (isP) { if (!c.rel) m.push('a relationship'); if (!c.met) m.push('how you met'); }
    return m;
  };
  function randomize(c, isP) {
    const r = RPG.randomSetup(), src = isP ? r.partner : r.player;
    Object.assign(c, JSON.parse(JSON.stringify(src)));
  }
  function renderCreate() {
    const root = $('#screen-create'), who = step === 0 ? 'player' : step === 1 ? 'partner' : null;
    root.innerHTML = ''; const card = doc.createElement('div'); card.className = 'create parch'; root.appendChild(card);
    const steps = doc.createElement('div'); steps.className = 'steps';
    ['Your hero', 'Your companion', 'Set forth'].forEach((s, i) => { const b = doc.createElement('button'); b.type = 'button'; b.className = 'step' + (i === step ? ' on' : '') + (i < step ? ' done' : ''); b.textContent = s; b.addEventListener('click', () => { if (i < step || (i === 1 && !missing(draft.player, false).length) || (i === 2 && !missing(draft.player, false).length && !missing(draft.partner, true).length)) { step = i; renderCreate(); } }); steps.appendChild(b); });
    card.appendChild(steps);
    const err = doc.createElement('div'); err.className = 'err'; err.setAttribute('role', 'alert');
    const body = who ? charForm(who) : reviewPane(); card.appendChild(body); card.appendChild(err);
    body.addEventListener('click', () => { err.textContent = ''; }); body.addEventListener('input', () => { err.textContent = ''; }); // only the form, not the footer buttons
    const foot = doc.createElement('div'); foot.className = 'create-foot';
    const left = doc.createElement('div'); left.className = 'row';
    const back = doc.createElement('button'); back.type = 'button'; back.className = 'btn small'; back.textContent = step === 0 ? '‹ Title' : '‹ Back'; back.addEventListener('click', () => { sfx('click'); if (step === 0) { showScreen('title'); buildTitle(); } else { step--; renderCreate(); } }); left.appendChild(back);
    if (who) { const rnd = doc.createElement('button'); rnd.type = 'button'; rnd.className = 'btn small'; rnd.textContent = '🎲 Randomise this character'; rnd.addEventListener('click', () => { sfx('click'); randomize(draft[who], who === 'partner'); renderCreate(); }); left.appendChild(rnd); }
    const next = doc.createElement('button'); next.type = 'button'; next.className = 'btn primary'; next.id = 'btn-next';
    next.textContent = step === 2 ? 'Set forth ›' : 'Next ›';
    next.addEventListener('click', () => {
      if (who) { const m = missing(draft[who], who === 'partner'); if (m.length) { err.textContent = 'Still needed: ' + m.join(', ') + '.'; sfx('miss'); return; } sfx('click'); step++; renderCreate(); root.scrollTop = 0; }
      else { sfx('sting'); beginGame(); }
    });
    foot.appendChild(left); foot.appendChild(next); card.appendChild(foot);
  }
  function charForm(who) {
    const c = draft[who], isP = who === 'partner', form = doc.createElement('div'); form.style.display = 'contents';
    const h = doc.createElement('h2'); h.textContent = isP ? 'Who stands beside you?' : 'Who are you?'; form.appendChild(h);
    const prev = doc.createElement('div'); prev.className = 'preview';
    const updatePreview = () => {
      prev.innerHTML = (c.cls ? RPG.Portraits.emblem(c.cls, 52, c.name) : '<div style="width:52px;height:52px"></div>') + `<div><div class="pn">${esc(c.name || '…')}</div><div class="ps">${esc([c.pro && D.pronouns[c.pro].label, c.cls && D.classes[c.cls].name, c.bg && D.backgrounds[c.bg].name, c.height && D.heights[c.height].name.toLowerCase(), c.build && D.builds[c.build].name.toLowerCase()].filter(Boolean).join(' · ') || 'Choose a class, background and traits')}</div></div>`;
    };
    updatePreview();
    form.appendChild(prev);
    const nameIn = doc.createElement('input'); nameIn.type = 'text'; nameIn.maxLength = 24; nameIn.value = c.name; nameIn.placeholder = isP ? 'Their name' : 'Your name'; nameIn.setAttribute('aria-label', 'Name'); nameIn.autocomplete = 'off';
    nameIn.addEventListener('input', () => { c.name = RPG.cleanText(nameIn.value, 24); updatePreview(); });
    const dice = doc.createElement('button'); dice.type = 'button'; dice.className = 'btn small'; dice.textContent = '🎲'; dice.title = 'Random name'; dice.addEventListener('click', () => { c.name = RPG.pick(D.inspire.names); nameIn.value = c.name; updatePreview(); sfx('click'); });
    const nameRow = doc.createElement('div'); nameRow.className = 'row'; nameRow.style.flexWrap = 'nowrap'; nameRow.appendChild(nameIn); nameRow.appendChild(dice);
    const g2 = doc.createElement('div'); g2.className = 'grid2';
    g2.appendChild(field('Name', nameRow));
    g2.appendChild(field('Pronouns', chipGroup({ options: Object.keys(D.pronouns).map((k) => ({ v: k, label: D.pronouns[k].label })), value: c.pro, onChange: (v) => { c.pro = v; updatePreview(); } })));
    form.appendChild(g2);
    const clsWrap = doc.createElement('div'); clsWrap.className = 'classes';
    Object.keys(D.classes).forEach((k) => { const b = doc.createElement('button'); b.type = 'button'; b.className = 'cls'; b.dataset.v = k; b.setAttribute('aria-pressed', c.cls === k ? 'true' : 'false'); b.innerHTML = RPG.Portraits.emblem(k, 44, c.name || k) + `<div><b>${esc(D.classes[k].name)}</b><span>${esc(D.classes[k].blurb)}</span></div>`; b.addEventListener('click', () => { sfx('click'); c.cls = k; clsWrap.querySelectorAll('.cls').forEach((x) => x.setAttribute('aria-pressed', x.dataset.v === k ? 'true' : 'false')); updatePreview(); }); clsWrap.appendChild(b); });
    form.appendChild(field('Class', clsWrap));
    form.appendChild(field('Background', chipGroup({ options: optsOf(D.backgrounds), value: c.bg, onChange: (v) => { c.bg = v; updatePreview(); } })));
    const gb = doc.createElement('div'); gb.className = 'grid2';
    const lockedField = (attr) => { const d = doc.createElement('div'); d.className = 'chips'; d.innerHTML = `<span class="chip special locked" aria-pressed="true" title="Fixed for your partner">${esc(D.bodyTables[attr][D.partnerFixed[attr]].name)}</span><span class="hint">Fixed: your partner is always the tallest and strongest in any room.</span>`; return d; };
    const fixedAttr = (attr) => isP && D.partnerFixed[attr];
    gb.appendChild(field('Height', fixedAttr('height') ? lockedField('height') : chipGroup({ options: bodyOpts('height', isP), value: c.height, onChange: (v) => { c.height = v; updatePreview(); } })));
    gb.appendChild(field('Build', fixedAttr('build') ? lockedField('build') : chipGroup({ options: bodyOpts('build', isP), value: c.build, onChange: (v) => { c.build = v; updatePreview(); } })));
    gb.appendChild(field('Age', chipGroup({ options: bodyOpts('age', isP), value: c.age, onChange: (v) => { c.age = v; } })));
    gb.appendChild(field('Voice', chipGroup({ options: bodyOpts('voice', isP), value: c.voice, onChange: (v) => { c.voice = v; } })));
    form.appendChild(gb);
    const bodyHint = doc.createElement('div'); bodyHint.className = 'hint'; bodyHint.textContent = 'Your body quietly nudges your odds (a broad frame hits harder but cannot hide; a slight one slips through gaps) and unlocks a few options.'; form.appendChild(bodyHint);
    const tHint = doc.createElement('span');
    const traitsGroup = chipGroup({ options: optsOf(D.traits), values: c.traits, max: 2, onChange: (v) => { c.traits = v; tHint.textContent = `${v.length}/2 chosen`; } });
    const tf = field('Personality: choose two', traitsGroup, 'Traits colour your options and your odds.'); form.appendChild(tf);
    tHint.textContent = `${c.traits.length}/2 chosen`; tf.querySelector('.lbl').appendChild(tHint); tHint.style.marginLeft = '8px'; tHint.style.opacity = '.7';
    const g3 = doc.createElement('div'); g3.className = 'grid2';
    g3.appendChild(field('Flaw', chipGroup({ options: optsOf(D.flaws), value: c.flaw, onChange: (v) => { c.flaw = v; } })));
    g3.appendChild(field('Greatest fear', chipGroup({ options: optsOf(D.fears), value: c.fear, onChange: (v) => { c.fear = v; } })));
    form.appendChild(g3);
    form.appendChild(field('Motivation', chipGroup({ options: optsOf(D.motives), value: c.mot, onChange: (v) => { c.mot = v; } })));
    if (isP) {
      const g4 = doc.createElement('div'); g4.className = 'grid2';
      g4.appendChild(field('To you, they are your…', chipGroup({ options: optsOf(D.rels), value: c.rel, onChange: (v) => { c.rel = v; } })));
      g4.appendChild(field('How you met', chipGroup({ options: optsOf(D.mets), value: c.met, onChange: (v) => { c.met = v; } })));
      form.appendChild(g4);
    }
    const mkText = (key, ph, ins, lbl, hint, max) => {
      const ta = doc.createElement('textarea'); ta.maxLength = max; ta.rows = 2; ta.value = c[key]; ta.placeholder = ph; ta.setAttribute('aria-label', lbl);
      ta.addEventListener('input', () => { c[key] = RPG.cleanText(ta.value, max); });
      const b = doc.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = '✨ Inspire me'; b.addEventListener('click', () => { c[key] = RPG.pick(D.inspire[ins]); ta.value = c[key]; sfx('click'); });
      const w = doc.createElement('div'); w.className = 'row'; w.style.flexWrap = 'nowrap'; w.style.alignItems = 'flex-start'; w.appendChild(ta); w.appendChild(b);
      return field(lbl, w, hint);
    };
    form.appendChild(mkText('look', 'Wind-burned, with a crooked grin and a scar through one eyebrow.', 'looks', 'Appearance (free text)', 'Quoted back in the story as flavour. Leave blank for a surprise.', 140));
    if (isP) form.appendChild(mkText('memory', 'the night we hid from the rain in a stranger’s hayloft', 'memories', 'A shared memory (free text)', 'Finish the sentence: “Remember…”. It may matter more than you expect.', 140));
    return form;
  }
  function tagList(c, isP) {
    const t = [`class:${c.cls}`, `bg:${c.bg}`, `height:${c.height}`, `build:${c.build}`, `age:${c.age}`, `voice:${c.voice}`, ...c.traits.map((x) => `trait:${x}`), `flaw:${c.flaw}`, `fear:${c.fear}`, `mot:${c.mot}`, `pro:${c.pro}`];
    if (isP) t.push(`rel:${c.rel}`, `met:${c.met}`);
    return t;
  }
  function reviewPane() {
    const wrap = doc.createElement('div'); wrap.style.display = 'contents';
    const h = doc.createElement('h2'); h.textContent = 'Ready to set forth?'; wrap.appendChild(h);
    const norm = RPG.normalizeSetup(draft), rv = doc.createElement('div'); rv.className = 'review';
    const card = (c, isP) => `<div class="rcard"><div class="row" style="flex-wrap:nowrap">${RPG.Portraits.emblem(c.cls, 56, c.name)}<div><h3>${esc(c.name)}</h3>${esc(D.pronouns[c.pro].label)} · ${esc(D.classes[c.cls].name)} · ${esc(D.backgrounds[c.bg].name)}</div></div>
      <div>${esc(D.heights[c.height].name)}, ${esc(D.builds[c.build].name.toLowerCase())} build, ${esc(D.ages[c.age].name.toLowerCase())}, ${esc(D.voices[c.voice].name.toLowerCase())} voice.<br>Traits: ${c.traits.map((x) => esc(D.traits[x].name)).join(', ')}.<br>Flaw: ${esc(D.flaws[c.flaw].name)} · Fear: ${esc(D.fears[c.fear].name)} · Wants to: ${esc(D.motives[c.mot].phrase)}.</div>
      ${isP ? `<div>${esc(D.rels[c.rel].name)}; you ${esc(D.mets[c.met].phrase)}.<br><em>“Remember ${esc(c.memory)}.”</em></div>` : ''}
      <div><em>${esc(c.look)}</em></div><div class="tags">${tagList(c, isP).map((t) => `<code>${esc(t)}</code>`).join('')}</div></div>`;
    rv.innerHTML = card(norm.player, false) + card(norm.partner, true); wrap.appendChild(rv);
    const note = doc.createElement('div'); note.className = 'hint'; note.style.fontStyle = 'italic'; note.textContent = 'Those tags are what the story reads. Your free-text lines are only ever quoted back as flavour.'; wrap.appendChild(note);
    return wrap;
  }
  function beginGame() {
    try {
      RPG.Game.clearSave(); game = RPG.Game.create(draft, draft.story); enterGame(true);
    } catch (e) { UI.errors.push(String(e.stack || e)); toast('Something went wrong starting the game.'); }
  }

  /* ================================================================ GAME SCREEN */
  function buildGameDom() {
    $('#screen-game').innerHTML = `
      <div id="hud">
        <div class="party">
          <div class="card" id="card-p"></div><div class="card" id="card-q"></div>
        </div>
        <div class="hudbtns"><button class="ibtn" id="btn-journal" title="Journal (J)" aria-label="Journal">📖</button><button class="ibtn" id="btn-menu" title="Menu (Esc)" aria-label="Menu">☰</button></div>
      </div>
      <div id="enemies"></div>
      <div style="flex:1 1 auto;min-height:0"></div>
      <main id="panel" class="parch">
        <div id="scene-title"><span></span><small></small></div>
        <div id="text" aria-live="polite"></div>
        <div id="notes"></div>
        <div id="note"></div>
        <div class="clog" id="clog" hidden></div>
        <div id="choices"></div>
        <form id="free" class="free" hidden autocomplete="off"><span class="key">T</span><input type="text" id="free-input" maxlength="120" aria-label="Describe your own action" placeholder="Or describe your own action…"><button class="btn small" type="submit">Act</button></form>
        <div id="hint" class="hintline"></div>
      </main>`;
    $('#btn-journal').addEventListener('click', () => { sfx('click'); openJournal(); });
    $('#btn-menu').addEventListener('click', () => { sfx('click'); openMenu(); });
    $('#panel').addEventListener('click', (e) => { if (typing && !e.target.closest('button,input,form')) typing.skip(); });
    $('#free').addEventListener('submit', (e) => { e.preventDefault(); const inp = $('#free-input'), txt = inp.value; if (!txt.trim()) { toast('Describe what you try, for example: sneak past, persuade them, cast a spell.'); return; } if (busy) return; inp.value = ''; inp.blur(); act(() => game.free(txt)); });
  }
  function cardHtml(p, isP) {
    return `${RPG.Portraits.emblem(p.cls, 44, p.name)}<div class="meta"><div class="nm"><b style="font-weight:600;overflow:hidden;text-overflow:ellipsis">${esc(p.name)}</b><span>${esc(D.classes[p.cls].name)}</span></div>
      <div class="bar ${isP ? 'q' : ''}" data-bar="hp"><div class="trail"></div><div class="fill"></div></div>
      <div class="hpnum"><span data-t="hp"></span>${isP ? '' : `<span data-t="mp"></span>`}</div>
      ${isP ? '' : '<div class="bar sm ' + (p.resName === 'Mana' ? 'mp' : 'st') + '" data-bar="mp"><div class="trail"></div><div class="fill"></div></div>'}
      <div class="condchips" data-conds></div></div>`;
  }
  function setBar(card, name, cur, max, instant) {
    const bar = card.querySelector(`[data-bar="${name}"]`); if (!bar) return;
    const pct = Math.max(0, Math.min(100, (100 * cur) / max)), fill = bar.querySelector('.fill'), trail = bar.querySelector('.trail');
    const old = parseFloat(bar.dataset.pct || '100'); bar.dataset.pct = pct;
    fill.style.width = pct + '%';
    if (instant || pct >= old) { trail.style.transition = 'none'; trail.style.width = pct + '%'; void trail.offsetWidth; trail.style.transition = ''; } else trail.style.width = pct + '%';
    bar.setAttribute('role', 'progressbar'); bar.setAttribute('aria-valuenow', Math.round(cur)); bar.setAttribute('aria-valuemax', Math.round(max));
  }
  let cardsFor = null;
  function updateHud(party, instant) {
    const cp = $('#card-p'), cq = $('#card-q'), key = party.p.name + party.p.cls + party.q.name + party.q.cls;
    if (cardsFor !== key) { cp.innerHTML = cardHtml(party.p, false); cq.innerHTML = cardHtml(party.q, true); cardsFor = key; instant = true; }
    setBar(cp, 'hp', party.p.hp, party.p.hpMax, instant); setBar(cp, 'mp', party.p.mp, party.p.mpMax, instant); setBar(cq, 'hp', party.q.hp, party.q.hpMax, instant);
    cp.querySelector('[data-t="hp"]').textContent = `${Math.round(party.p.hp)}/${party.p.hpMax} HP`; cp.querySelector('[data-t="mp"]').textContent = `${Math.round(party.p.mp)} ${party.p.resName.slice(0, 2).toLowerCase() === 'ma' ? 'MP' : 'ST'}`;
    cq.querySelector('[data-t="hp"]').textContent = party.q.down ? 'Down!' : `${Math.round(party.q.hp)}/${party.q.hpMax} HP`;
    cq.classList.toggle('down', !!party.q.down);
    [[cp, party.p], [cq, party.q]].forEach(([c, p]) => { c.querySelector('[data-conds]').innerHTML = p.conds.map((x) => `<span class="cond" title="${esc(x.desc)}">${esc(x.name)}</span>`).join(''); });
  }
  function renderEnemies(v) {
    const box = $('#enemies');
    if (!v.combat) { box.innerHTML = ''; return; }
    const key = v.scene + ':' + v.combat.enemies.map((e) => e.i).join(',');
    if (box.dataset.key !== key) {
      box.dataset.key = key;
      box.innerHTML = v.combat.enemies.map((e) => `<div class="foe" data-who="e${e.i}">${RPG.Portraits.enemy(e.icon, 52)}<div class="nm">${esc(e.name)}</div><div class="bar" data-bar="hp"><div class="trail"></div><div class="fill"></div></div></div>`).join('');
    }
    v.combat.enemies.forEach((e) => { const f = box.querySelector(`[data-who="e${e.i}"]`); if (!f) return; setBar(f, 'hp', e.hp, e.hpMax, false); f.classList.toggle('dead', e.hp <= 0); f.classList.toggle('stun', e.stun && e.hp > 0); });
  }
  function applySceneAV(v) {
    RPG.Visuals.setBg(v.bg); RPG.Visuals.setBattle(v.battle); RPG.Audio.ambience(v.bg); RPG.Audio.music(v.mus);
  }

  /* ---------------------------------------------------------------- typewriter */
  function typeInto(container, paras, onDone) {
    container.innerHTML = paras.map((p) => `<p>${mk(p)}</p>`).join('');
    const cps = SPEEDS[settings.speed] || SPEEDS.normal;
    if (!isFinite(cps)) { onDone(); return null; }
    // The whole text is laid out from the start (unrevealed part is visibility:hidden), so the panel never jumps in size while typing.
    const walker = doc.createTreeWalker(container, 4), nodes = []; let n;
    while ((n = walker.nextNode())) nodes.push({ n, full: n.nodeValue });
    nodes.forEach((x) => { x.rest = doc.createElement('span'); x.rest.style.visibility = 'hidden'; x.rest.textContent = x.full; x.n.nodeValue = ''; x.n.parentNode.insertBefore(x.rest, x.n.nextSibling); });
    const total = nodes.reduce((a, x) => a + x.full.length, 0), start = g.performance.now(); let raf = 0, finished = false;
    const finish = () => { if (finished) return; finished = true; cancelAnimationFrame(raf); nodes.forEach((x) => { x.n.nodeValue = x.full; x.rest.remove(); }); typing = null; onDone(); };
    const tick = (now) => {
      if (finished) return;
      let shown = Math.floor(((now - start) / 1000) * cps);
      if (shown >= total) return finish();
      let cursorEl = null;
      for (const x of nodes) { const k = Math.max(0, Math.min(x.full.length, shown)); x.n.nodeValue = x.full.slice(0, k); x.rest.textContent = x.full.slice(k); if (!cursorEl && k < x.full.length) cursorEl = x.rest; shown -= x.full.length; }
      const panel = $('#panel'); if (cursorEl) { const y = cursorEl.offsetTop; if (y > panel.scrollTop + panel.clientHeight - 60) panel.scrollTop = y - panel.clientHeight + 90; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return { skip: finish };
  }

  /* ---------------------------------------------------------------- rendering a view */
  function render() {
    if (!game) return;
    const v = game.view(); lastView = v;
    applySceneAV(v); updateHud(v.party, false); renderEnemies(v);
    const S = game.S, key = [v.phase, v.scene, S.steps, v.phase === 'result' || v.phase === 'combat_end' ? v.paragraphs.join('').length : ''].join(':');
    $('#scene-title span').textContent = v.title;
    $('#scene-title small').textContent = `${ROMAN[v.ch] ? 'Chapter ' + ROMAN[v.ch] : ''}`;
    const text = $('#text'), clog = $('#clog');
    text.className = v.phase === 'result' || v.phase === 'combat_end' ? 'tier-' + v.tier : '';
    $('#notes').innerHTML = (v.notes || []).map((n) => `<span>${esc(n)}</span>`).join('');
    $('#note').textContent = v.note || '';
    if (typing) { typing.skip(); }
    if (key !== shownKey) {
      shownKey = key; choicesShown = false; $('#choices').innerHTML = ''; $('#free').hidden = true; $('#hint').textContent = '';
      if (v.phase === 'combat') { clog.hidden = false; clog.innerHTML = ''; } else clog.hidden = true;
      const paras = v.phase === 'ending' ? v.paragraphs : v.paragraphs;
      typing = typeInto(text, paras, () => { typing = null; showChoices(v); });
      if (!typing) showChoices(v);
    } else showChoices(v);
  }
  function combatLogView(v) {
    const clog = $('#clog'); if (!v.combat) return;
    clog.querySelectorAll('.threat').forEach((x) => x.remove());
    if (v.combat.threat) { const d = doc.createElement('div'); d.className = 'threat'; d.textContent = '⚠ ' + v.combat.threat; clog.appendChild(d); }
    if (v.combat.survive !== null && v.combat.survive !== undefined) { const d = doc.createElement('div'); d.textContent = `Hold out for ${v.combat.survive} more round${v.combat.survive === 1 ? '' : 's'}.`; d.className = 'threat'; d.style.color = '#6b3f12'; clog.appendChild(d); }
    clog.scrollTop = clog.scrollHeight;
  }
  function showChoices(v) {
    choicesShown = true;
    const box = $('#choices'), freeF = $('#free'), hint = $('#hint');
    box.innerHTML = '';
    if (v.phase === 'combat') combatLogView(v);
    if (v.phase === 'result' || v.phase === 'combat_end') {
      const b = doc.createElement('button'); b.className = 'choice cont'; b.type = 'button'; b.dataset.k = 'cont'; b.textContent = v.phase === 'combat_end' && v.tier === 'lose' ? 'Continue ▸ (a setback, not the end)' : 'Continue ▸';
      b.addEventListener('click', () => { sfx('click'); act(() => game.next()); }); box.appendChild(b); freeF.hidden = true; hint.textContent = '';
    } else if (v.phase === 'ending') {
      renderEnding(v);
    } else {
      box.classList.toggle('combat', v.phase === 'combat');
      v.choices.forEach((c, i) => {
        const b = doc.createElement('button'); b.className = 'choice' + (c.disabled ? ' off' : ''); b.type = 'button'; b.dataset.i = i; if (c.disabled) b.setAttribute('aria-disabled', 'true');
        b.innerHTML = `<span class="key">${c.key}</span><span>${c.badge ? `<span class="badge">${esc(c.badge)}</span>` : ''}${esc(c.label)}${c.sub ? `<span class="sub">${esc(c.sub)}</span>` : ''}</span>`;
        b.addEventListener('click', () => { if (c.disabled) { toast('Not ready yet.'); return; } sfx('click'); act(() => game.choose(i)); });
        box.appendChild(b);
      });
      freeF.hidden = !v.free;
      hint.textContent = v.free ? 'Anything works, in your own words. Ideas: ' + v.free.hint : '';
      const inp = $('#free-input'); if (v.free) inp.placeholder = 'Or describe your own action… (T)';
    }
    const panel = $('#panel'); panel.scrollTop = panel.scrollHeight;
  }
  function renderEnding(v) {
    const e = v.ending, box = $('#choices');
    $('#free').hidden = true; $('#hint').textContent = '';
    const head = doc.createElement('div'); head.className = 'ending-head'; head.innerHTML = `<small>THE END</small><h2>${esc(e.title)}</h2>`;
    box.appendChild(head);
    const st = doc.createElement('div'); st.className = 'ending-stats'; st.textContent = `Your bond with ${game.S.setup.partner.name} was ${e.bond}. You saw ${e.scenes} scenes. Endings discovered: ${e.seen.length} of ${e.total}.`; box.appendChild(st);
    const row = doc.createElement('div'); row.className = 'endrow';
    const mkb = (t, fn, cls) => { const b = doc.createElement('button'); b.type = 'button'; b.className = 'btn ' + (cls || ''); b.textContent = t; b.addEventListener('click', () => { sfx('click'); fn(); }); row.appendChild(b); };
    mkb('Play again', () => { startCreation(game.S.story); }, 'primary'); mkb('Journal', openJournal);
    const cps = Object.keys(game.S.checkpoints); if (cps.length) mkb('Replay a chapter', openMenu);
    mkb('Title', () => { RPG.Audio.music('explore'); showScreen('title'); buildTitle(); });
    box.appendChild(row);
    sfx(e.tone === 'victory' ? 'victory' : e.tone === 'sad' ? 'defeat' : 'roar');
  }

  /* ---------------------------------------------------------------- acting and animating events */
  async function act(fn) {
    if (busy || !game) return;
    busy = true; $('#choices').querySelectorAll('button').forEach((b) => { b.disabled = true; });
    try {
      const before = game.S.phase;
      if (before === 'combat') $('#clog').innerHTML = '';
      fn();
      await playEvents(game.drain());
    } catch (e) { UI.errors.push(String(e.stack || e)); toast('Something went wrong. Your progress is saved.'); }
    finally { busy = false; render(); }
  }
  const instantish = () => !isFinite(SPEEDS[settings.speed]);
  function whoEl(who) { return who === 'p' ? $('#card-p') : who === 'q' ? $('#card-q') : $(`#enemies [data-who="${who}"]`); }
  function floatNum(el, text, cls) { if (!el) return; const f = doc.createElement('div'); f.className = 'float ' + (cls || ''); f.textContent = text; el.appendChild(f); setTimeout(() => f.remove(), 1200); }
  async function playEvents(events) {
    for (const ev of events) {
      switch (ev.k) {
        case 'sfx': sfx(ev.n); break;
        case 'note': break;
        case 'log': { const clog = $('#clog'); if (!clog.hidden) { const d = doc.createElement('div'); d.textContent = ev.t; clog.appendChild(d); clog.scrollTop = clog.scrollHeight; await wait(instantish() ? 90 : 430); } break; }
        case 'dmg': {
          const el = whoEl(ev.who);
          if (el) { el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); floatNum(el, '−' + ev.n, ev.crit ? 'crit' : ''); const bar = el; setBar(bar, 'hp', ev.hp, ev.hpMax, false); if (ev.who === 'p') { $('#card-p [data-t="hp"]').textContent = `${Math.round(ev.hp)}/${ev.hpMax} HP`; } }
          if (ev.who === 'p' || ev.who === 'q') { RPG.Visuals.shake(ev.n > 10 ? 1.5 : 1); RPG.Visuals.flash('rgba(160,0,0,.28)'); } else if (ev.crit) RPG.Visuals.shake(0.8);
          await wait(instantish() ? 40 : 150); break;
        }
        case 'heal': { const el = whoEl(ev.who); if (el) { floatNum(el, '+' + ev.n, 'heal'); setBar(el, 'hp', ev.hp, ev.hpMax, false); } RPG.Visuals.flash('rgba(120,255,160,.15)'); break; }
        case 'down': { const el = whoEl(ev.who); if (el) { el.classList.add(ev.who === 'q' ? 'down' : 'dead'); } break; }
        case 'phase': RPG.Visuals.shake(2); RPG.Visuals.flash('rgba(255,140,40,.35)'); await wait(instantish() ? 60 : 350); break;
        case 'cond': if (ev.who === 'p') { const c = D.conds[ev.id]; toast(`${c.name}: ${c.desc.toLowerCase().replace(/\.$/, '')} (until you rest)`); } break;
        case 'level': sfx('sting'); toast(`Level up! You are stronger (level ${ev.level}).`); break;
        case 'chapter': await showChapterCard(ev.ch, ev.title); break;
        case 'combatEnd': await wait(instantish() ? 30 : 250); break;
        default: break;
      }
    }
  }
  function showChapterCard(ch, title) {
    return new Promise((resolve) => {
      const card = $('#chapter-card'); card.innerHTML = `<div><div class="n">CHAPTER ${ROMAN[ch] || ch}</div><h2>${esc(title)}</h2><p>${ch === 1 ? 'Rain, firelight and a stranger at the door.' : 'Tap or press a key to continue.'}</p></div>`;
      card.classList.add('show'); sfx('bell');
      let done = false; const end = () => { if (done) return; done = true; card.classList.remove('show'); chapterSkip = null; setTimeout(resolve, instantish() ? 50 : 900); };
      chapterSkip = end; card.addEventListener('click', end, { once: true }); setTimeout(end, instantish() ? 400 : 2800);
    });
  }

  function enterGame(fresh) {
    if (!doc.getElementById('panel')) buildGameDom();
    cardsFor = null; shownKey = null; $('#enemies').dataset.key = ''; showScreen('game');
    unlockAudioSilent();
    const first = game.drain();
    const v = game.view(); lastView = v; applySceneAV(v);
    updateHud(v.party, true);
    (async () => { busy = true; try { if (fresh || first.some((e) => e.k === 'chapter')) await playEvents(first.filter((e) => e.k === 'chapter')); } finally { busy = false; render(); } })();
  }
  function unlockAudioSilent() { RPG.Audio.unlock(); RPG.Audio.setSettings(settings); }

  /* ================================================================ MODALS */
  function closeModal() { if (!modalEl) return; modalEl.remove(); modalEl = null; $('#modal-root').innerHTML = ''; }
  function openModal(title, bodyHtml, onMount) {
    closeModal();
    const m = doc.createElement('div'); m.className = 'modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', title);
    m.innerHTML = `<div class="box parch"><button class="btn small close" type="button">Close ✕</button><h2>${esc(title)}</h2>${bodyHtml}</div>`;
    m.addEventListener('mousedown', (e) => { if (e.target === m) closeModal(); });
    m.querySelector('.close').addEventListener('click', () => { sfx('click'); closeModal(); });
    $('#modal-root').appendChild(m); modalEl = m; if (onMount) onMount(m);
    const f = m.querySelector('.close'); if (f) f.focus();
  }
  function openJournal() {
    if (!game) { toast('Start an adventure first.'); return; }
    const j = game.journalData();
    const person = (p, isP) => `<div class="pcard">${RPG.Portraits.emblem(p.cls, 54, p.name)}<div><b>${esc(p.name)}</b> (${esc(p.pro)}), ${esc(p.clsName)}, ${esc(p.bg)}<br>${esc(p.body)}<br>${esc(p.traits.join(' & '))}. Flaw: ${esc(p.flaw)}. Fear: ${esc(p.fear)}. Drive: ${esc(p.mot)}.${isP ? `<br>${esc(p.rel)}; you ${esc(p.metPhrase)}.<br><em>“Remember ${esc(p.memory)}.”</em>` : ''}<br><em>${esc(p.look)}</em></div></div>`;
    const pv = j.party, cond = (c) => c.length ? c.map((x) => `<li><b>${esc(x.name)}</b>: ${esc(x.desc)} Fades in a few scenes, or after a rest.</li>`).join('') : '';
    const condHtml = cond(pv.p.conds) + cond(pv.q.conds.map((x) => ({ ...x, name: j.partner.name + ': ' + x.name })));
    openModal('Journal', `<div><b>${esc(j.story)}</b><br>Chapter ${ROMAN[j.ch]}: ${esc(j.chapterTitle)} · Level ${pv.level}</div>${j.counters.length ? `<h3>Standing</h3><ul class="loglist">${j.counters.map((c) => `<li><b>${esc(c.name)}</b>: ${c.n}</li>`).join('')}</ul>` : ''}${j.clueList.length ? `<h3>Clues</h3><ul class="loglist">${j.clueList.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}
      <h3>The party</h3>${person(j.player, false)}${person(j.partner, true)}
      <h3>Conditions</h3>${condHtml ? `<ul class="loglist">${condHtml}</ul>` : '<div>None. You feel well enough.</div>'}
      <h3>Pack</h3>${j.items.length ? `<ul class="loglist">${j.items.map((i) => `<li><b>${esc(i.name)}</b>: ${esc(i.desc)}</li>`).join('')}</ul>` : '<div>Nothing of note.</div>'}
      <h3>Key choices &amp; moments</h3>${j.log.length ? `<ul class="loglist">${j.log.map((l) => `<li>${esc(l.t)}</li>`).join('')}</ul>` : '<div>Your story is just beginning.</div>'}`);
  }
  function openSettings() {
    openModal('Settings', `
      <div class="slider"><label for="s-music">Music</label><input id="s-music" type="range" min="0" max="100" value="${Math.round(settings.music * 100)}"><output id="o-music">${Math.round(settings.music * 100)}</output></div>
      <div class="slider"><label for="s-sfx">Effects</label><input id="s-sfx" type="range" min="0" max="100" value="${Math.round(settings.sfx * 100)}"><output id="o-sfx">${Math.round(settings.sfx * 100)}</output></div>
      <div class="slider"><label for="s-mute">Mute all</label><input id="s-mute" type="checkbox" ${settings.mute ? 'checked' : ''}><span></span></div>
      <h3>Text speed</h3><div class="seg" id="seg-speed"></div>
      <p style="font-size:.85rem;opacity:.8">Click the text or press Space to skip the typewriter at any time.</p>`, (m) => {
      const upd = () => { RPG.Audio.setSettings(settings); saveSettings(); };
      m.querySelector('#s-music').addEventListener('input', (e) => { settings.music = e.target.value / 100; m.querySelector('#o-music').textContent = e.target.value; upd(); });
      m.querySelector('#s-sfx').addEventListener('input', (e) => { settings.sfx = e.target.value / 100; m.querySelector('#o-sfx').textContent = e.target.value; upd(); });
      m.querySelector('#s-sfx').addEventListener('change', () => sfx('hit'));
      m.querySelector('#s-mute').addEventListener('change', (e) => { settings.mute = e.target.checked; upd(); });
      m.querySelector('#seg-speed').appendChild(chipGroup({ options: [['slow', 'Slow'], ['normal', 'Normal'], ['fast', 'Fast'], ['instant', 'Instant']].map(([v, label]) => ({ v, label })), value: settings.speed, onChange: (v) => { settings.speed = v; upd(); } }));
    });
  }
  function openMenu() {
    const cps = game ? Object.keys(game.S.checkpoints).map(Number).sort((a, b) => a - b) : [];
    openModal('Menu', `<div class="menu-list">
      <button class="btn" data-m="resume">Resume</button><button class="btn" data-m="journal">Journal</button><button class="btn" data-m="settings">Settings</button>
      ${cps.length ? '<h3>Restart from a chapter checkpoint</h3>' + cps.map((c) => `<button class="btn" data-cp="${c}">Chapter ${ROMAN[c]}: ${esc(RPG.STORIES[game.S.story].chapters[c].title)}</button>`).join('') : ''}
      <button class="btn" data-m="title">Save &amp; return to title</button></div>
      <p style="font-size:.82rem;opacity:.75">The game saves automatically at every scene. A checkpoint is stored at the start of each chapter.</p>`, (m) => {
      m.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-m],button[data-cp]'); if (!b) return; sfx('click');
        if (b.dataset.cp) { if (game.restoreCheckpoint(+b.dataset.cp)) { closeModal(); shownKey = null; cardsFor = null; $('#enemies').dataset.key = ''; if (screen !== 'game') showScreen('game'); render(); toast('Returned to the start of chapter ' + ROMAN[+b.dataset.cp] + '.'); } return; }
        const k = b.dataset.m;
        if (k === 'resume') closeModal(); else if (k === 'journal') openJournal(); else if (k === 'settings') openSettings();
        else if (k === 'title') { closeModal(); game && game.save(); showScreen('title'); buildTitle(); }
      });
    });
  }

  /* ================================================================ KEYBOARD */
  doc.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (chapterSkip && (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape')) { chapterSkip(); e.preventDefault(); return; }
    const tag = e.target && e.target.tagName;
    if (modalEl) { if (e.key === 'Escape') { closeModal(); e.preventDefault(); } return; }
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') { if (e.key === 'Escape') e.target.blur(); return; }
    if (screen !== 'game' || !game) return;
    const k = e.key.toLowerCase();
    if (k === 'escape' || k === 'm') { openMenu(); e.preventDefault(); return; }   // the menu is always reachable, even mid-typewriter
    if (k === 'j') { openJournal(); e.preventDefault(); return; }
    if (typing && (k === ' ' || k === 'enter' || (k.length === 1 && 'abcdefgh12345678t/'.includes(k)))) { typing.skip(); e.preventDefault(); return; }
    if (busy || !choicesShown) return;
    const cont = $('#choices .cont');
    if (cont && (k === 'enter' || k === ' ' || k === 'a' || k === '1')) { cont.click(); e.preventDefault(); return; }
    const idx = k.length === 1 && 'abcdefgh'.includes(k) ? 'abcdefgh'.indexOf(k) : k.length === 1 && '12345678'.includes(k) ? +k - 1 : undefined;
    if (idx !== undefined) { const b = $(`#choices .choice[data-i="${idx}"]`); if (b) { b.click(); e.preventDefault(); } return; }
    if ((k === 't' || k === '/') && !$('#free').hidden) { $('#free-input').focus(); e.preventDefault(); }
  });
  g.addEventListener('error', (e) => UI.errors.push('window.onerror: ' + e.message));
  g.addEventListener('unhandledrejection', (e) => UI.errors.push('unhandledrejection: ' + (e.reason && e.reason.message || e.reason)));

  /* ================================================================ BOOT */
  UI.init = () => {
    RPG.Visuals.init({ stage: $('#stage'), a: $('#bgA'), b: $('#bgB'), vignette: $('#vignette'), flash: $('#flash') });
    RPG.Audio.setSettings(settings);
    buildTitle();
    // first user gesture anywhere also unlocks audio (autoplay policy)
    const once = () => { RPG.Audio.unlock(); RPG.Audio.setSettings(settings); if (screen === 'title' || screen === 'create') { RPG.Audio.music(screen === 'create' ? 'tavern' : 'explore'); } doc.removeEventListener('pointerdown', once, true); };
    doc.addEventListener('pointerdown', once, true);
  };
  UI.openJournal = openJournal; UI.openSettings = openSettings; UI.openMenu = openMenu; UI.closeModal = closeModal; UI.act = act;
})(typeof window !== 'undefined' ? window : globalThis);
