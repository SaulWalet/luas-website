#!/usr/bin/env node
/* hosting-test.js — does the game boot when served the way a "cleanUrls + trailingSlash:false" static host serves it?
   Run:  node tools/hosting-test.js
   A tiny local server EMULATES those rules (my understanding of Vercel's behaviour, not Vercel itself):
     /ember-crown            -> 200, serves ember-crown/index.html   (no trailing slash!)
     /ember-crown/           -> 308 redirect to /ember-crown
     /ember-crown/index.html -> 308 redirect to /ember-crown
     anything else under /ember-crown/ -> the file or 404;  other paths -> the repo root site's own files or 404
   Each URL variant must boot with zero console errors and zero failed requests.
   CONTROL: the same server with the OLD static <script src="js/..."> index.html at /ember-crown must FAIL; that proves the problem is real
   and that this test can detect it. */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const GAME = path.resolve(__dirname, '..'), SITE = path.resolve(GAME, '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.md': 'text/plain' };
const FILES = ['js/core.js', 'js/data.js', 'js/intent.js', 'js/engine.js', 'js/story/meta.js', 'js/story/ch1.js', 'js/story/ch2.js', 'js/story/ch3.js', 'js/story/ch4.js', 'js/story/ch5.js', 'js/story/ch6.js', 'js/audio-files.js', 'js/audio.js', 'js/visuals.js', 'js/portraits.js', 'js/ui.js', 'js/main.js'];
const OLD_INDEX = '<!doctype html><html><head><meta charset="utf-8"><title>old</title><link rel="stylesheet" href="css/style.css"></head><body><div id="app"><div id="stage"><canvas id="bgA" class="bg"></canvas><canvas id="bgB" class="bg"></canvas><div id="vignette"></div><div id="flash"></div></div><section id="screen-title" class="screen active"></section><section id="screen-create" class="screen"></section><section id="screen-game" class="screen"></section><div id="modal-root"></div><div id="toasts"></div><div id="chapter-card"></div></div>' + FILES.map((f) => `<script src="${f}"></script>`).join('') + '</body></html>';

function serve(prefix, indexHtml) {
  const send = (res, code, body, type, extra) => { res.writeHead(code, Object.assign({ 'content-type': type || 'text/plain' }, extra || {})); res.end(body); };
  const file = (res, p) => { try { if (fs.statSync(p).isFile()) return send(res, 200, fs.readFileSync(p), MIME[path.extname(p)] || 'application/octet-stream'); } catch (e) { /* fall through */ } send(res, 404, 'not found'); };
  return http.createServer((req, res) => {
    const u = decodeURIComponent(req.url.split('?')[0]);
    if (u === prefix) return indexHtml ? send(res, 200, indexHtml, MIME['.html']) : file(res, path.join(GAME, 'index.html'));
    if (u === prefix + '/' || u === prefix + '/index.html') return send(res, 308, '', 'text/plain', { location: prefix });
    if (u.startsWith(prefix + '/')) { const p = path.normalize(path.join(GAME, u.slice(prefix.length))); return p.startsWith(GAME) ? file(res, p) : send(res, 403, 'no'); }
    const p = path.normalize(path.join(SITE, u === '/' ? 'index.html' : u)); // the main website that lives next to the game
    return p.startsWith(SITE) ? file(res, p) : send(res, 403, 'no');
  });
}

async function visit(browser, port, url) {
  const ctx = await browser.newContext({ viewport: { width: 420, height: 800 } }), page = await ctx.newPage(), errs = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(`[console.${m.type()}] ${m.text()}`); });
  page.on('pageerror', (e) => errs.push('[pageerror] ' + e.message));
  page.on('requestfailed', (r) => errs.push('[requestfailed] ' + r.url()));
  page.on('response', (r) => { if (r.status() >= 400) errs.push(`[http ${r.status()}] ${r.url()}`); });
  await page.goto(`http://127.0.0.1:${port}${url}`);
  let booted = true;
  try { await page.waitForSelector('#btn-begin', { timeout: 6000 }); } catch (e) { booted = false; }
  const info = await page.evaluate(() => ({ rpg: typeof RPG === 'object' && !!RPG.SCENES && !!RPG.SCENES.c1_tavern, styled: getComputedStyle(document.getElementById('stage')).position === 'absolute', base: document.baseURI, loadError: !!document.getElementById('load-error') }));
  let playable = false;
  if (booted) { await page.click('#btn-begin'); playable = await page.waitForSelector('#screen-create.active', { timeout: 4000 }).then(() => true, () => false); }
  await ctx.close();
  return { url, booted, playable, errs, ...info };
}

(async () => {
  const browser = await chromium.launch(), problems = [], rows = [];
  const run = async (label, prefix, urls, indexHtml, expectOk) => {
    const srv = serve(prefix, indexHtml); await new Promise((r) => srv.listen(0, '127.0.0.1', r));
    for (const u of urls) {
      const r = await visit(browser, srv.address().port, u), ok = r.booted && r.playable && r.rpg && r.styled && !r.loadError && r.errs.length === 0;
      rows.push(`${ok ? 'boots ' : 'BROKEN'}  ${label.padEnd(34)} ${u.padEnd(34)} base=${r.base.replace(/^http:\/\/127\.0\.0\.1:\d+/, '')}${r.errs.length ? `  (${r.errs.length} errors, e.g. ${r.errs[0].slice(0, 70)})` : ''}`);
      if (expectOk && !ok) problems.push(`${label} ${u}: did not boot cleanly ${JSON.stringify({ booted: r.booted, playable: r.playable, rpg: r.rpg, styled: r.styled, loadError: r.loadError, errs: r.errs.slice(0, 3) })}`);
      if (!expectOk && ok) problems.push(`CONTROL ${label} ${u}: the old static-tag page unexpectedly worked, so this test cannot detect the problem`);
    }
    srv.close();
  };
  await run('new loader, host root = /ember-crown', '/ember-crown', ['/ember-crown', '/ember-crown/', '/ember-crown/index.html', '/ember-crown?x=1#top'], null, true);
  await run('new loader, nested /a/b/ember-crown', '/a/b/ember-crown', ['/a/b/ember-crown', '/a/b/ember-crown/'], null, true);
  await run('CONTROL: old static tags (must fail)', '/ember-crown', ['/ember-crown'], OLD_INDEX, false);
  console.log(rows.join('\n'));
  await browser.close();
  if (problems.length) { console.log(`\n${problems.length} PROBLEM(S):`); problems.forEach((p) => console.log('  - ' + p)); process.exit(1); }
  console.log('\nOK: boots under every URL variant; the control (old tags) fails as predicted.');
})().catch((e) => { console.error('hosting-test crashed:', e); process.exit(2); });
