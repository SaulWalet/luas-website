#!/usr/bin/env node
/* single-file-test.js — does ember-crown-single.html work the way a phone opens it from a file manager?
   Emulates (1) the file ALONE in an otherwise empty folder, and (2) the same with localStorage/sessionStorage blocked
   (an opaque content:// origin may deny storage). Phone viewport + touch. The game must boot, be playable, and log no errors.
   Also fails if the committed single file is stale relative to the sources. Cannot reproduce Android's content:// scheme itself. */
const { chromium } = require('playwright');
const fs = require('fs'), os = require('os'), path = require('path');
const { build, OUT } = require('./build-single.js');
const problems = [], notes = [];
const check = (c, m) => { if (!c) problems.push(m); return c; };

(async () => {
  check(fs.existsSync(OUT) && fs.readFileSync(OUT, 'utf8') === build(), 'ember-crown-single.html is stale: run node tools/build-single.js');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ember-single-')); // NOTHING else in this folder, like a lone file picked from a file manager
  const file = path.join(dir, 'game.html'); fs.copyFileSync(OUT, file);
  check(fs.readdirSync(dir).length === 1, 'test folder is not empty');
  const browser = await chromium.launch();
  const blockStorage = () => { for (const n of ['localStorage', 'sessionStorage']) Object.defineProperty(window, n, { configurable: true, get() { throw new DOMException('The operation is insecure.', 'SecurityError'); } }); };
  for (const sc of [{ name: 'alone in a folder', init: null }, { name: 'alone + storage blocked (like content://)', init: blockStorage }]) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    if (sc.init) await ctx.addInitScript(sc.init);
    const page = await ctx.newPage(), errs = [];
    page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(`[console.${m.type()}] ${m.text()}`); });
    page.on('pageerror', (e) => errs.push('[pageerror] ' + e.message));
    page.on('requestfailed', (r) => errs.push('[requestfailed] ' + r.url()));
    await page.goto('file://' + file);
    const booted = await page.waitForSelector('#btn-begin', { timeout: 8000 }).then(() => true, () => false);
    if (!check(booted, `${sc.name}: title screen never appeared`)) { problems.push(...errs.slice(0, 3)); await ctx.close(); continue; }
    const info = await page.evaluate(() => { let storage = 'available'; try { localStorage.getItem('x'); } catch (e) { storage = 'blocked'; } return { storage, styled: getComputedStyle(document.getElementById('stage')).position === 'absolute', rpg: !!(window.RPG && RPG.SCENES.c1_tavern && RPG.SCENES.g1_road && Object.keys(RPG.STORIES).length === 2 && document.getElementById('btn-begin-gallowmere')), loadError: !!document.getElementById('load-error') }; });
    check(info.styled && info.rpg && !info.loadError, `${sc.name}: not fully loaded ${JSON.stringify(info)}`);
    check(sc.init ? info.storage === 'blocked' : info.storage === 'available', `${sc.name}: storage state is ${info.storage}`);
    await page.tap('#btn-begin'); await page.waitForSelector('#screen-create.active');
    for (let i = 0; i < 2; i++) { await page.tap('button:has-text("Randomise this character")'); await page.tap('#btn-next'); await page.waitForTimeout(120); }
    await page.waitForSelector('.review'); await page.tap('#btn-next');
    await page.waitForSelector('#chapter-card.show', { timeout: 5000 }).catch(() => {}); await page.tap('#chapter-card').catch(() => {});
    let played = 0;
    const t0 = Date.now(); // time-bound, not iteration-bound: a fight animates every round and legitimately takes a while
    while (Date.now() - t0 < 90000 && played < 14) {
      await page.waitForFunction(() => !!RPG.UI.game(), null, { timeout: 8000 }).catch(() => {});
      const st = await page.evaluate(() => RPG.UI.state());
      if (st.typing) { await page.tap('#text').catch(() => {}); await page.waitForTimeout(80); continue; }
      if (!st.choicesShown || st.busy) { await page.waitForTimeout(80); continue; }
      if (await page.$('#choices .cont')) await page.tap('#choices .cont'); else await page.tap('#choices .choice >> nth=' + Math.floor(Math.random() * 3));
      played++; await page.waitForTimeout(150);
    }
    check(played >= 10, `${sc.name}: could only make ${played} moves`);
    const scene = await page.evaluate(() => RPG.UI.game().S.scene);
    notes.push(`${sc.name}: booted, styled, ${played} moves played (now in ${scene}), storage ${info.storage}`);
    const hs = await page.evaluate(() => RPG.Game.hasSave());
    check(sc.init ? hs === false : hs === true, `${sc.name}: save state unexpected (hasSave=${hs})`);
    errs.forEach((e) => problems.push(`${sc.name}: ${e}`));
    await ctx.close();
  }
  await browser.close(); fs.rmSync(dir, { recursive: true, force: true });
  notes.forEach((n) => console.log('  - ' + n));
  if (problems.length) { console.log(`\n${problems.length} PROBLEM(S):`); [...new Set(problems)].forEach((p) => console.log('  - ' + p)); process.exit(1); }
  console.log('\nOK: the single file boots and plays when opened alone, with or without storage.');
})().catch((e) => { console.error('single-file-test crashed:', e.message.split('\n')[0]); process.exit(2); });
