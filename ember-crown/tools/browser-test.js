#!/usr/bin/env node
/* browser-test.js — end-to-end test in real Chromium (Playwright), opening index.html over file://.
   Run:  node tools/browser-test.js [--shots <dir>] [--steps 400]
   Checks: zero console errors/warnings/failed requests; character creation through the real UI (incl. validation);
   keyboard play (A/B/C, Space, D); typed action; a full automated playthrough to an ending; save + Continue after reload;
   mobile layout (no horizontal scroll, choices on screen); every background draws; every music track + SFX renders offline
   with finite, non-silent, non-clipping output. */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const SHOTS = arg('shots', null), MAXSTEPS = +arg('steps', 420);
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html');
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const problems = [], notes = [];
const fail = (m) => problems.push(m);
const check = (cond, msg) => { if (!cond) fail(msg); return cond; };

async function newPage(browser, viewport, extra) {
  const ctx = await browser.newContext(Object.assign({ viewport, deviceScaleFactor: 1 }, extra || {}));
  await ctx.addInitScript(() => { try { localStorage.setItem('emberCrown.settings.v1', JSON.stringify({ music: 0.5, sfx: 0.5, mute: false, speed: 'instant' })); } catch (e) { /* ignore */ } });
  const page = await ctx.newPage(); page.__errs = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') page.__errs.push(`[console.${m.type()}] ${m.text()}`); });
  page.on('pageerror', (e) => page.__errs.push('[pageerror] ' + e.message));
  page.on('requestfailed', (r) => page.__errs.push('[requestfailed] ' + r.url()));
  page.on('response', (r) => { if (r.status() >= 400) page.__errs.push(`[http ${r.status()}] ${r.url()}`); });
  return page;
}
const shot = async (page, name) => { if (SHOTS) { await page.waitForTimeout(450); await page.screenshot({ path: path.join(SHOTS, name + '.png') }); } };
const state = (page) => page.evaluate(() => { const g = RPG.UI.game(); return { ui: RPG.UI.state(), phase: g && g.S.phase, scene: g && g.S.scene, bg: g && RPG.SCENES[g.S.scene].bg, ch: g && g.S.ch, hp: g && g.S.hp }; });
async function waitChoices(page, timeout) {
  const t0 = Date.now();
  while (Date.now() - t0 < (timeout || 15000)) { const s = await state(page); if (s.ui.choicesShown && !s.ui.busy && !s.ui.typing) return s; await page.waitForTimeout(25); }
  return null;
}

/* click through the creation UI like a player */
async function createCharactersViaUI(page) {
  await page.click('#btn-begin');
  await page.waitForSelector('#screen-create.active');
  // validation: Next with nothing chosen must be refused with a visible message
  await page.fill('input[type=text]', '');
  await page.click('#btn-next');
  const firstErr = await page.textContent('.err');
  check(firstErr.includes('Still needed') && firstErr.includes('a height') && firstErr.includes('a build'), 'creation: empty hero was not rejected with a message naming the missing physique fields: ' + firstErr);
  await page.fill('input[type=text]', 'Mira');
  await page.click('.chip:has-text("she / her")'); await page.click('.cls:has-text("Rogue")'); await page.click('.chip:has-text("Street Orphan")');
  await page.click('.chip:text-is("Tall")'); await page.click('.chip:text-is("Athletic")'); await page.click('.chip:text-is("Adult")'); await page.click('.chip:text-is("Warm")');
  await page.click('.chip:has-text("Cunning")'); await page.click('.chip:has-text("Reckless")'); await page.click('.chip:has-text("Pride")');
  await page.click('.chip:has-text("Fire")'); await page.click('.chip:has-text("Protect the helpless")');
  await page.fill('textarea >> nth=0', 'Wind-burned, with a crooked grin and a scar through one eyebrow.');
  check((await page.locator('.chip:text-is("Titanic")').count()) === 0, 'creation: the HERO form offers the partner-only Titanic build'); // checked on the hero screen, before moving on
  await shot(page, '02-create-hero');
  await page.click('#btn-next');
  await page.waitForSelector('h2:has-text("Who stands beside you")');
  await page.click('button:has-text("Randomise this character")');
  await page.fill('input[type=text]', 'Bram');
  await page.click('.chip:has-text("he / him")'); await page.click('.chip:has-text("Romantic partner")'); await page.click('.chip:has-text("Pulled each other")');
  // the partner's height and build are LOCKED (always Towering + Titanic): shown as fixed chips, no other choice offered
  check((await page.locator('.chip.locked:text-is("Titanic")').count()) === 1 && (await page.locator('.chip.locked:text-is("Towering")').count()) === 1, 'creation: the partner form does not show the locked Towering + Titanic chips');
  check((await page.locator('.chip:text-is("Slight"), .chip:text-is("Short"), .chip:text-is("Average")').count()) === 0, 'creation: the partner form still offers other height/build values');
  await page.fill('textarea >> nth=1', 'the night we hid from the rain in a stranger hayloft');
  await shot(page, '03-create-partner');
  await page.click('#btn-next');
  await page.waitForSelector('.review');
  const reviewText = await page.textContent('.review');
  check(reviewText.includes('class:rogue') && reviewText.includes('trait:cunning') && reviewText.includes('fear:fire') && reviewText.includes('rel:romantic') && reviewText.includes('height:tall') && reviewText.includes('build:athletic') && reviewText.includes('age:adult') && reviewText.includes('voice:warm'), 'review pane does not show the structured tags');
  const heroTags = await page.locator('.rcard').nth(0).locator('.tags').textContent(), partnerTags = await page.locator('.rcard').nth(1).locator('.tags').textContent();
  check(partnerTags.includes('build:titanic') && partnerTags.includes('height:towering'), 'review: the partner card lacks build:titanic / height:towering: ' + partnerTags);
  check(!heroTags.includes('titanic') && !heroTags.includes('towering'), 'review: the hero card carries a partner-only/locked tag: ' + heroTags); // this hero picked Tall + Athletic
  await shot(page, '04-create-review');
  await page.click('#btn-next');
}

async function autoplay(page, label, opts) {
  opts = opts || {};
  const seenBg = new Set(), seenPhase = new Set(); let freeTried = false, steps = 0, lastScene = null, stuck = 0;
  while (steps++ < MAXSTEPS) {
    const s = await waitChoices(page, 20000);
    if (!s) { fail(`${label}: UI never became interactive (last scene ${lastScene})`); break; }
    if (s.phase === 'ending') break;
    if (s.scene === lastScene && s.phase === 'scene') { if (++stuck > 40) { fail(`${label}: stuck in ${s.scene}`); break; } } else stuck = 0;
    lastScene = s.scene;
    if (SHOTS && opts.shots) {
      if (!seenBg.has(s.bg)) { seenBg.add(s.bg); await page.waitForTimeout(2100); await shot(page, `bg-${s.bg}-${s.scene}`); }
      if (!seenPhase.has(s.phase) && ['combat', 'result', 'combat_end'].includes(s.phase)) { seenPhase.add(s.phase); await shot(page, `phase-${s.phase}-${s.scene}`); }
    }
    if (s.phase === 'result' || s.phase === 'combat_end') { await page.keyboard.press('Enter'); continue; }
    const hasFree = await page.evaluate(() => !document.getElementById('free').hidden);
    if (hasFree && !freeTried && opts.typeAction) {
      freeTried = true;
      await page.keyboard.press('t');
      const focused = await page.evaluate(() => document.activeElement && document.activeElement.id);
      check(focused === 'free-input', `${label}: pressing T did not focus the free-text input (focus on "${focused}")`);
      await page.fill('#free-input', 'qwerty blorp nonsense');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(150);
      const note = await page.textContent('#note');
      check(note && note.length > 10, `${label}: gibberish free text got no in-world response`);
      check((await state(page)).scene === s.scene, `${label}: gibberish free text moved the story`);
      await shot(page, '05-free-text-deflection');
      await page.fill('#free-input', 'I try to sneak past quietly'); await page.keyboard.press('Enter');
      await page.waitForTimeout(200);
      continue;
    }
    const key = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', '1', '2', '3', '4'][Math.floor(Math.random() * 12)]; // keys beyond the visible options are simply ignored
    await page.keyboard.press(key);
  }
  return steps;
}

(async () => {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });

  /* ---------------- 1. desktop: title -> creation -> full playthrough -> ending ---------------- */
  let page = await newPage(browser, { width: 1280, height: 800 });
  await page.goto(URL); await page.waitForSelector('#btn-begin');
  await shot(page, '01-title');
  check(await page.evaluate(() => typeof RPG === 'object' && !!RPG.SCENES.c1_tavern), 'game scripts did not load over file://');
  await createCharactersViaUI(page);
  await page.waitForSelector('#chapter-card.show', { timeout: 5000 }).catch(() => fail('chapter title card never appeared'));
  await page.click('#chapter-card').catch(() => {});
  let s = await waitChoices(page); check(!!s, 'first scene never showed choices');
  await shot(page, '06-first-scene');
  // choices: exactly A, B, C visible with keys
  const keys = await page.$$eval('#choices .choice .key', (els) => els.map((e) => e.textContent).join(''));
  check(keys === 'ABC', `first scene shows choice keys "${keys}"`);
  // typewriter: with speed=instant the text is complete immediately; verify journal opens and shows tags
  await page.keyboard.press('j'); await page.waitForSelector('.modal');
  const jt = await page.textContent('.modal');
  check(jt.includes('Mira') && jt.includes('Bram') && jt.includes('hayloft'), 'journal does not show the party / shared memory');
  await shot(page, '07-journal'); await page.keyboard.press('Escape'); await page.waitForSelector('.modal', { state: 'detached' });
  // settings open + sliders
  await page.click('#btn-menu'); await page.click('button[data-m=settings]'); await page.waitForSelector('#s-music');
  await shot(page, '08-settings'); await page.keyboard.press('Escape');
  const steps = await autoplay(page, 'desktop run', { shots: true, typeAction: true });
  s = await state(page);
  check(s.phase === 'ending', `desktop run did not reach an ending in ${steps} steps (scene ${s.scene})`);
  if (s.phase === 'ending') { notes.push(`desktop run reached ending in ${steps} UI actions: ${await page.evaluate(() => RPG.UI.game().S.ending.title)}`); await page.waitForTimeout(300); await shot(page, '09-ending'); }

  /* ---------------- 2. save + Continue after reload ---------------- */
  // Persistence check. Headless Chromium over file:// occasionally shows a STALE localStorage view right after page.reload() (seen in ~1 of 3 full runs;
  // a fresh navigation always shows the full save, same byte size). So: try reload first, note the artefact, then require the save via a fresh navigation.
  const preReload = await page.evaluate(() => ({ phase: RPG.UI.game().S.phase, scene: RPG.UI.game().S.scene, size: (localStorage.getItem('emberCrown.save.v1') || '').length }));
  check(preReload.size > 1000, 'no autosave present before reload');
  await page.reload();
  let gotContinue = await page.waitForSelector('#btn-continue', { timeout: 4000 }).then(() => true, () => false);
  if (!gotContinue) {
    notes.push('headless Chromium showed no save right after page.reload() (stale storage view, not data loss); verifying with a fresh navigation');
    await page.goto(URL); gotContinue = await page.waitForSelector('#btn-continue', { timeout: 8000 }).then(() => true, () => false);
  }
  if (!gotContinue) {
    const diag = await page.evaluate(() => ({ keys: Object.keys(localStorage), saveLen: (localStorage.getItem('emberCrown.save.v1') || '').length }));
    fail('Continue button missing even after a fresh navigation. before: ' + JSON.stringify(preReload) + ' after: ' + JSON.stringify(diag) + ' page errors: ' + JSON.stringify(page.__errs.slice(0, 5)));
    await browser.close(); console.log('\n' + problems.length + ' PROBLEM(S):'); problems.forEach((p) => console.log('  - ' + p)); process.exit(1);
  }
  await page.click('#btn-continue');
  await page.waitForFunction(() => RPG.UI.game() && RPG.UI.state().screen === 'game', null, { timeout: 5000 }).catch(() => fail('Continue did not open the game'));
  const afterContinue = await page.evaluate(() => RPG.UI.game().S.phase);
  check(afterContinue === 'ending', `Continue after an ending restored phase "${afterContinue}"`);
  // restart a chapter from the menu
  await page.keyboard.press('Escape'); await page.waitForSelector('.modal');
  await page.click('button[data-cp="3"]'); await page.waitForTimeout(400);
  s = await state(page); check(s.ch === 3 && s.scene === 'c3_abbey', `chapter checkpoint restore went to ${s.scene} (ch ${s.ch})`);
  await shot(page, '10-after-checkpoint');
  check((await page.evaluate(() => RPG.UI.errors.concat(RPG.Visuals.errors))).length === 0, 'UI/Visuals recorded internal errors: ' + JSON.stringify(await page.evaluate(() => RPG.UI.errors.concat(RPG.Visuals.errors))));
  const desktopErrs = page.__errs.slice();

  /* ---------------- 3. audio: offline render every cue and measure ---------------- */
  const audio = await page.evaluate(async () => { const out = []; for (const n of RPG.Audio.trackNames) out.push(Object.assign({ kind: 'music' }, await RPG.Audio.__render('music', n, 24))); for (const n of RPG.Audio.sfxNames) out.push(Object.assign({ kind: 'sfx' }, await RPG.Audio.__render('sfx', n, 3))); return out; });
  console.log('\nAudio (offline render through the master compressor): name, peak, rms');
  audio.forEach((a) => { console.log(`  ${a.kind.padEnd(5)} ${a.name.padEnd(8)} peak ${String(a.peak).padEnd(6)} rms ${a.rms}`); check(!a.nan, `audio ${a.name}: NaN/Infinity in output`); check(a.peak > (a.kind === 'sfx' ? 0.06 : 0.02), `audio ${a.name}: too quiet to hear (peak ${a.peak})`); check(a.peak <= 1.0, `audio ${a.name}: clips (peak ${a.peak})`); if (a.kind === 'music') check(a.rms > 0.004, `audio ${a.name}: very quiet (rms ${a.rms})`); });
  const vis = await page.evaluate(() => RPG.Visuals.__drawAll());
  check(vis.length === 0, 'background renderers threw: ' + vis.join('; '));
  const fps = await page.evaluate(async () => { const f0 = RPG.Visuals.frames; await new Promise((r) => setTimeout(r, 1500)); return (RPG.Visuals.frames - f0) / 1.5; });
  notes.push(`background animation: ~${fps.toFixed(0)} fps in headless Chromium (software rendering)`);
  await page.context().close();

  /* ---------------- 3b. typewriter (normal speed), skip keys, context-aware music, settings, file override ---------------- */
  {
    const ctx2 = await browser.newContext({ viewport: { width: 1100, height: 760 } });
    const p2 = await ctx2.newPage(); p2.__errs = [];
    p2.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') p2.__errs.push(`[console.${m.type()}] ${m.text()}`); });
    p2.on('pageerror', (e) => p2.__errs.push('[pageerror] ' + e.message));
    await p2.goto(URL); await p2.waitForSelector('#btn-begin'); await p2.click('#btn-begin');
    check((await p2.evaluate(() => RPG.Audio.ready() && RPG.Audio.state())) === 'running', 'AudioContext is not running after the first click ("Begin your adventure")');
    for (let i = 0; i < 2; i++) { await p2.click('button:has-text("Randomise this character")'); await p2.click('#btn-next'); }
    await p2.click('#btn-next'); await p2.waitForSelector('#chapter-card.show'); await p2.keyboard.press('Space');
    await p2.waitForFunction(() => document.querySelectorAll('#text p').length > 0, null, { timeout: 8000 });
    await p2.waitForTimeout(350);
    const mid = await p2.evaluate(() => ({ typing: RPG.UI.state().typing, choices: document.querySelectorAll('#choices .choice').length, shown: document.getElementById('text').innerText.length })); // innerText ignores the hidden (not yet typed) part
    check(mid.typing && mid.choices === 0, `typewriter: expected text still typing and no choices yet, got ${JSON.stringify(mid)}`);
    const h0 = await p2.evaluate(() => document.getElementById('panel').getBoundingClientRect().height); await p2.waitForTimeout(400);
    const h1 = await p2.evaluate(() => document.getElementById('panel').getBoundingClientRect().height);
    check(Math.abs(h1 - h0) < 3, `typewriter: panel height changed while typing (${h0} -> ${h1})`);
    await p2.keyboard.press('Space'); await p2.waitForTimeout(120);
    const done = await p2.evaluate(() => ({ typing: RPG.UI.state().typing, choices: document.querySelectorAll('#choices .choice').length, full: document.getElementById('text').innerText.length }));
    check(!done.typing && done.choices === 3 && done.full > mid.shown, `typewriter skip (Space) failed: ${JSON.stringify(done)}`);
    check((await p2.evaluate(() => RPG.Audio.current().music)) === 'tavern', 'music for the tavern scene was not "tavern": ' + (await p2.evaluate(() => JSON.stringify(RPG.Audio.current()))));
    // pressing A while text is typing first skips, then a second press chooses
    await p2.evaluate(() => { const g = RPG.UI.game(); g.S.scene && 0; });
    await p2.keyboard.press('a'); await p2.waitForTimeout(500);
    await p2.waitForFunction(() => RPG.UI.game().S.scene !== 'c1_tavern' || RPG.UI.game().S.phase !== 'scene', null, { timeout: 8000 }).catch(() => fail('pressing A on a visible choice did not advance'));
    // context-aware music: jump into a fight and a boss scene via the engine and check the cue
    const cues = await p2.evaluate(async () => { const g = RPG.UI.game(), out = {}; for (const id of ['c1_inn_fight', 'c6_lair', 'c3_echo', 'c1_gate']) { g.enter(id); RPG.UI.act(() => {}); await new Promise((r) => setTimeout(r, 400)); out[id] = RPG.Audio.current().music; } return out; });
    check(cues.c1_inn_fight === 'combat' && cues.c6_lair === 'boss' && cues.c3_echo === 'sad' && cues.c1_gate === 'explore', 'context-aware music cues wrong: ' + JSON.stringify(cues));
    notes.push('music follows the scene: ' + JSON.stringify(cues));
    // settings: sliders / mute / speed persist
    await p2.keyboard.press('Escape'); await p2.waitForSelector('.modal'); await p2.click('button[data-m=settings]'); await p2.waitForSelector('#s-music');
    await p2.$eval('#s-music', (el) => { el.value = 20; el.dispatchEvent(new Event('input', { bubbles: true })); });
    await p2.$eval('#s-sfx', (el) => { el.value = 35; el.dispatchEvent(new Event('input', { bubbles: true })); });
    await p2.click('#s-mute'); await p2.click('.chip:has-text("Fast")');
    const saved = await p2.evaluate(() => JSON.parse(localStorage.getItem('emberCrown.settings.v1')));
    check(saved.music === 0.2 && saved.sfx === 0.35 && saved.mute === true && saved.speed === 'fast', 'settings were not saved: ' + JSON.stringify(saved));
    check((await p2.evaluate(() => RPG.Audio.settings.mute)) === true, 'mute did not reach the audio engine');
    // audio-file override (cue map): a listed, loadable file is played instead of the synth; a broken one falls back to synth
    await p2.keyboard.press('Escape');
    const wav = path.join(require('os').tmpdir(), 'ember-test-tone.wav');
    { const sr = 8000, n = sr * 2, buf = Buffer.alloc(44 + n * 2); buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(sr, 24); buf.writeUInt32LE(sr * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 2, 40); for (let i = 0; i < n; i++) buf.writeInt16LE(Math.round(Math.sin(i / 8) * 3000), 44 + i * 2); fs.writeFileSync(wav, buf); }
    const ov = await p2.evaluate(async (file) => { RPG.audioFiles.music.sad = 'file://' + file; RPG.Audio.music('victory'); await new Promise((r) => setTimeout(r, 300)); RPG.Audio.music('sad'); await new Promise((r) => setTimeout(r, 900)); const a = RPG.Audio.current(); return a; }, wav);
    check(ov.music === 'sad' && ov.file === true, 'audio file override was not used: ' + JSON.stringify(ov));
    const fb = await p2.evaluate(async () => { RPG.audioFiles.music.tension = 'file:///nonexistent/never.mp3'; RPG.Audio.music('tension'); await new Promise((r) => setTimeout(r, 1500)); return RPG.Audio.current(); });
    check(fb.music === 'tension' && fb.file === false, 'broken audio file did not fall back to the synth: ' + JSON.stringify(fb));
    notes.push('cue map: listed file plays (' + JSON.stringify(ov) + '), missing file falls back to synth (' + JSON.stringify(fb) + ')');
    const e2 = p2.__errs.filter((e) => !/never\.mp3|nonexistent|ERR_FILE_NOT_FOUND|Failed to load resource/.test(e)); // the deliberately broken path is expected to log once
    e2.forEach((e) => fail('browser(typewriter run): ' + e));
    await ctx2.close();
  }

  /* ---------------- 3c. second story: chosen on the title screen, played to an ending in the real browser ---------------- */
  {
    const p3 = await newPage(browser, { width: 1280, height: 800 });
    await p3.goto(URL); await p3.waitForSelector('#btn-begin');
    check((await p3.locator('#btn-begin-gallowmere').count()) === 1, 'title: no button for the second story');
    await p3.click('#btn-begin-gallowmere'); await p3.waitForSelector('#screen-create.active');
    for (let i = 0; i < 2; i++) {
      await p3.click('button:has-text("Randomise this character")');
      if (i === 1) check((await p3.locator('.chip.locked').count()) === 2, 'story 2: the partner form does not show the two locked chips');
      await p3.click('#btn-next'); await p3.waitForTimeout(120);
    }
    await p3.waitForSelector('.review'); await p3.click('#btn-next');
    await p3.waitForSelector('#chapter-card.show', { timeout: 5000 }).catch(() => fail('story 2: chapter title card never appeared'));
    await p3.click('#chapter-card').catch(() => {});
    const st2 = await p3.evaluate(() => ({ story: RPG.UI.game().S.story, scene: RPG.UI.game().S.scene, pb: RPG.UI.game().S.setup.partner.build, ph: RPG.UI.game().S.setup.partner.height }));
    check(st2.story === 'gallowmere' && st2.scene === 'g1_road', 'story 2: wrong story/scene after starting: ' + JSON.stringify(st2));
    check(st2.pb === 'titanic' && st2.ph === 'towering', 'story 2: the partner is not Towering + Titanic: ' + JSON.stringify(st2));
    const steps3 = await autoplay(p3, 'story 2', { shots: true, typeAction: true });
    const fin = await p3.evaluate(() => { const g = RPG.UI.game(); return { phase: g.S.phase, ending: g.S.ending && g.S.ending.id, clues: g.S.clues, seen: RPG.endingsSeen('gallowmere') }; });
    check(fin.phase === 'ending' && fin.seen.includes(fin.ending), 'story 2: no ending recorded: ' + JSON.stringify(fin));
    await p3.keyboard.press('j'); await p3.waitForSelector('.modal');
    const jt = await p3.textContent('.modal');
    check(jt.includes('The Winter Guests of Gallowmere') && (fin.clues === 0 || jt.includes('Clues')), 'story 2: journal lacks the story title / clue list');
    await p3.keyboard.press('Escape');
    notes.push(`story 2 reached ending "${fin.ending}" in ${steps3} UI actions with ${fin.clues} clues`);
    check((await p3.evaluate(() => RPG.UI.errors.concat(RPG.Visuals.errors))).length === 0, 'story 2: UI/Visuals recorded internal errors');
    p3.__errs.forEach((e) => fail('story 2: ' + e));
    await p3.context().close();
  }

  /* ---------------- 4. mobile layout ---------------- */
  page = await newPage(browser, { width: 390, height: 844 }, { isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await page.goto(URL); await page.waitForSelector('#btn-begin'); await shot(page, 'm1-title');
  await page.tap('#btn-begin'); await page.waitForSelector('#screen-create.active');
  const noHScroll = async (label) => { const o = await page.evaluate(() => { const rootW = document.documentElement.scrollWidth; const screenEl = document.querySelector('.screen.active'); return { rootW, vw: window.innerWidth, sw: screenEl.scrollWidth, cw: screenEl.clientWidth }; }); check(o.rootW <= o.vw + 1 && o.sw <= o.cw + 1, `mobile ${label}: horizontal overflow ${JSON.stringify(o)}`); };
  await noHScroll('creation'); await shot(page, 'm2-create');
  for (let i = 0; i < 2; i++) { await page.tap('button:has-text("Randomise this character")'); await page.tap('#btn-next'); await page.waitForTimeout(150); }
  await page.waitForSelector('.review'); await noHScroll('review'); await page.tap('#btn-next');
  await page.waitForSelector('#chapter-card.show', { timeout: 5000 }).catch(() => {}); await page.tap('#chapter-card').catch(() => {});
  s = await waitChoices(page); check(!!s, 'mobile: first scene never showed choices');
  await noHScroll('game'); await shot(page, 'm3-game');
  const fit = await page.evaluate(() => { const r = document.getElementById('panel').getBoundingClientRect(); const last = [...document.querySelectorAll('#choices .choice')].pop().getBoundingClientRect(); return { panelBottom: r.bottom, vh: window.innerHeight, panelTop: r.top, lastChoiceBottom: last.bottom }; });
  check(fit.panelBottom <= fit.vh + 1 && fit.panelTop >= 0, `mobile: panel is clipped by the viewport ${JSON.stringify(fit)}`);
  await page.tap('#choices .choice >> nth=0'); await page.waitForTimeout(300);
  // play until the first combat on a phone, to check the combat HUD fits
  let combatShot = false;
  for (let i = 0; i < 60 && !combatShot; i++) {
    const st = await waitChoices(page, 8000); if (!st) break;
    if (st.phase === 'combat') { await page.waitForTimeout(400); await noHScroll('combat'); await shot(page, 'm4-combat'); combatShot = true; const geo = await page.evaluate(() => ({ enemies: document.getElementById('enemies').getBoundingClientRect().bottom, panelTop: document.getElementById('panel').getBoundingClientRect().top })); check(geo.enemies <= geo.panelTop + 2, `mobile combat: enemy bars overlap the panel ${JSON.stringify(geo)}`); break; }
    if (st.phase === 'result' || st.phase === 'combat_end') await page.tap('#choices .cont'); else await page.tap('#choices .choice >> nth=' + Math.floor(Math.random() * 3));
  }
  check(combatShot, 'mobile: never reached a combat in 60 steps');
  const mobileErrs = page.__errs.slice();
  await page.context().close();

  /* ---------------- report ---------------- */
  const allErrs = [...new Set([...desktopErrs, ...mobileErrs])];
  console.log('\nNotes:'); notes.forEach((n) => console.log('  - ' + n));
  console.log(`\nConsole/page errors and warnings across desktop + mobile runs: ${allErrs.length}`); allErrs.slice(0, 20).forEach((e) => console.log('  ' + e));
  allErrs.forEach((e) => fail('browser: ' + e));
  await browser.close();
  if (problems.length) { console.log(`\n${problems.length} PROBLEM(S):`); [...new Set(problems)].forEach((p) => console.log('  - ' + p)); process.exit(1); }
  console.log('\nOK: browser test passed (file://, no console errors).');
})().catch((e) => { console.error('browser-test crashed:', e.message.split('\n')[0]); if (problems.length) { console.error('problems recorded before the crash:'); [...new Set(problems)].forEach((p) => console.error('  - ' + p)); } process.exit(2); });
