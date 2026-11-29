/* visuals.js — animated location backgrounds drawn on two cross-fading <canvas> layers, plus battle overlay / camera shake.
   Everything is drawn in code: forest, tavern, village, dungeon, mountains, castle, city, lair (heat haze), siege, arena and manor (second story). */
(function (g) {
  'use strict';
  const RPG = g.RPG;
  const V = (RPG.Visuals = {});
  const TAU = Math.PI * 2;
  const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const n1 = (x) => Math.sin(x * 1.7) * 0.5 + Math.sin(x * 3.1 + 1.3) * 0.3 + Math.sin(x * 6.7 + 2.1) * 0.2;
  const flick = (t, s) => 0.78 + 0.16 * Math.sin(t * 9 + s) * Math.sin(t * 5.3 + s * 2.1) + 0.08 * Math.sin(t * 23 + s * 3);
  function vgrad(ctx, w, h, stops) { const gr = ctx.createLinearGradient(0, 0, 0, h); stops.forEach(([p, c]) => gr.addColorStop(p, c)); ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h); }
  function glow(ctx, x, y, r, c, a) { const gr = ctx.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(c, a)); gr.addColorStop(1, rgba(c, 0)); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = gr; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore(); }
  function puff(ctx, x, y, r, c, a) { const gr = ctx.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(c, a)); gr.addColorStop(1, rgba(c, 0)); ctx.fillStyle = gr; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
  function vignette(ctx, w, h, a) { const gr = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.75); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${a})`); ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h); }
  function ridge(ctx, w, h, base, amp, col, seed, off, snow) {
    ctx.beginPath(); ctx.moveTo(0, h);
    const pts = [];
    for (let x = 0; x <= w; x += 6) { const y = base - amp * (0.5 + 0.5 * n1((x / w) * 5 + seed + off)); pts.push([x, y]); ctx.lineTo(x, y); }
    ctx.lineTo(w, h); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
    if (snow) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.strokeStyle = 'rgba(235,242,255,.55)'; ctx.lineWidth = 2.2; ctx.stroke(); }
  }
  function stars(ctx, list, t, w, h, maxY) { list.forEach((s) => { const a = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * s.sp + s.ph)); ctx.fillStyle = `rgba(255,248,225,${a * s.a})`; ctx.fillRect(s.x * w, s.y * h * maxY, s.r, s.r); }); }
  const mkStars = (r, n) => [...Array(n)].map(() => ({ x: r(), y: r(), r: r() < 0.15 ? 2 : 1, sp: 0.5 + r() * 2, ph: r() * 6, a: 0.5 + r() * 0.5 }));
  function conifer(ctx, x, by, th, tw, sway) {
    ctx.fillRect(x - tw * 0.06, by - th * 0.1, tw * 0.12, th * 0.12);
    for (let i = 0; i < 4; i++) { const y0 = by - th * 0.08 - i * th * 0.2, y1 = y0 - th * 0.34, ww = tw * (1 - i * 0.2); ctx.beginPath(); ctx.moveTo(x - ww / 2, y0); ctx.lineTo(x + (sway * (i + 1)) / 4, y1); ctx.lineTo(x + ww / 2, y0); ctx.closePath(); ctx.fill(); }
  }
  function flame(ctx, x, y, hgt, wd, t, s, cols) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    cols.forEach(([c, k]) => {
      const hh = hgt * k * (0.7 + 0.3 * Math.sin(t * 8 + s)), ww = wd * k, sway = Math.sin(t * 5 + s * 2) * ww * 0.35;
      ctx.beginPath(); ctx.moveTo(x - ww, y); ctx.quadraticCurveTo(x - ww * 0.9, y - hh * 0.5, x + sway, y - hh); ctx.quadraticCurveTo(x + ww * 0.9, y - hh * 0.5, x + ww, y); ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    });
    ctx.restore();
  }
  const FIRE = [['rgba(255,90,20,.55)', 1], ['rgba(255,170,50,.6)', 0.7], ['rgba(255,235,150,.7)', 0.4]];

  /* ====================================================================== renderers: (w,h) -> draw(ctx,t,dt) */
  const R = {};

  R.forest = (w, h) => {
    const r = rng(11);
    const L = [{ n: 16, by: 0.66, s: 0.5, col: '#0f2b2c', par: 8 }, { n: 11, by: 0.8, s: 0.78, col: '#0a1f20', par: 18 }, { n: 7, by: 0.98, s: 1.2, col: '#050f0e', par: 34 }].map((l) => ({ ...l, t: [...Array(l.n)].map(() => ({ x: r() * 1.3 - 0.15, h: (0.34 + r() * 0.3) * l.s, w: (0.07 + r() * 0.04) * l.s, ph: r() * 6 })) }));
    const flies = [...Array(34)].map(() => ({ x: r(), y: 0.4 + r() * 0.5, ph: r() * 6, sp: 0.15 + r() * 0.4, rr: 1 + r() * 1.5 }));
    const rays = [...Array(5)].map((_, i) => ({ x: 0.05 + i * 0.2 + r() * 0.06, wd: 0.04 + r() * 0.05, ph: r() * 6 }));
    return (ctx, t) => {
      vgrad(ctx, w, h, [[0, '#091b2a'], [0.5, '#1a4745'], [0.82, '#b88f55']]);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      rays.forEach((ry) => { const a = 0.05 + 0.04 * Math.sin(t * 0.4 + ry.ph), x = ry.x * w + Math.sin(t * 0.1 + ry.ph) * 14; ctx.fillStyle = `rgba(255,226,150,${a})`; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + ry.wd * w, 0); ctx.lineTo(x + ry.wd * w - 0.25 * w, h); ctx.lineTo(x - 0.28 * w, h); ctx.fill(); });
      ctx.restore();
      L.forEach((l, li) => {
        const cam = Math.sin(t * 0.07 + li) * l.par; ctx.fillStyle = l.col;
        l.t.forEach((tr) => conifer(ctx, tr.x * w + cam, l.by * h, tr.h * h, tr.w * w, Math.sin(t * 0.6 + tr.ph) * tr.h * h * 0.02));
        const fg = ctx.createLinearGradient(0, l.by * h - h * 0.12, 0, l.by * h); fg.addColorStop(0, 'rgba(160,200,190,0)'); fg.addColorStop(1, 'rgba(160,200,190,.09)'); ctx.fillStyle = fg; ctx.fillRect(0, l.by * h - h * 0.12, w, h * 0.12);
      });
      flies.forEach((f) => { const a = 0.5 + 0.5 * Math.sin(t * 1.7 + f.ph); glow(ctx, (f.x + Math.sin(t * f.sp + f.ph) * 0.04) * w, (f.y + Math.cos(t * f.sp * 1.3 + f.ph) * 0.03) * h, 5 + f.rr * 3, [220, 255, 140], 0.7 * a); });
      vignette(ctx, w, h, 0.45);
    };
  };

  R.tavern = (w, h) => {
    const r = rng(5), smoke = [], planks = [...Array(30)].map(() => ({ x: r(), a: 0.05 + r() * 0.08 })), motes = [...Array(28)].map(() => ({ x: r(), y: r(), s: 0.01 + r() * 0.02, ph: r() * 6 }));
    let acc = 0;
    return (ctx, t, dt) => {
      vgrad(ctx, w, h, [[0, '#1d0f06'], [1, '#3a2210']]);
      planks.forEach((p) => { ctx.fillStyle = `rgba(0,0,0,${p.a})`; ctx.fillRect(p.x * w, 0, 2, h); });
      const wx = 0.07 * w, wy = 0.2 * h, ww = 0.2 * w, wh = 0.36 * h;
      ctx.save(); ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();
      vgrad(ctx, w, h, [[0, '#0b1830'], [1, '#14304a']]); glow(ctx, wx + ww * 0.75, wy + wh * 0.25, ww * 0.5, [200, 220, 255], 0.4);
      ctx.strokeStyle = 'rgba(170,200,230,.35)'; ctx.lineWidth = 1;
      for (let i = 0; i < 34; i++) { const x = wx + ((i * 37 + t * 220) % (ww + 40)) - 20, y = wy + ((i * 53 + t * 380) % (wh + 40)) - 20; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 14); ctx.stroke(); }
      ctx.restore();
      ctx.strokeStyle = '#120904'; ctx.lineWidth = 7; ctx.strokeRect(wx, wy, ww, wh); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2); ctx.stroke();
      ctx.fillStyle = '#120804'; ctx.fillRect(0, 0, w, 0.07 * h); [0.15, 0.5, 0.86].forEach((x) => ctx.fillRect(x * w - 8, 0, 16, 0.11 * h));
      const hx = 0.6 * w, hw = 0.3 * w, hy = 0.1 * h, hh = 0.44 * h; // kept in the upper half so the parchment panel does not hide the fire
      ctx.fillStyle = '#2b2520'; ctx.fillRect(hx - 12, hy - 14, hw + 24, hh + 14); ctx.fillStyle = '#0d0704'; ctx.beginPath(); ctx.moveTo(hx, hy + hh); ctx.lineTo(hx, hy + hh * 0.3); ctx.quadraticCurveTo(hx + hw / 2, hy - hh * 0.15, hx + hw, hy + hh * 0.3); ctx.lineTo(hx + hw, hy + hh); ctx.fill();
      ctx.fillStyle = '#3a312a'; for (let i = 0; i < 7; i++) ctx.fillRect(hx - 12 + ((i * 53) % (hw + 24)), hy - 14 + ((i * 29) % 30), 18, 8);
      ctx.fillStyle = '#3b2210'; ctx.fillRect(hx + hw * 0.18, hy + hh * 0.88, hw * 0.64, 9);
      for (let i = 0; i < 7; i++) flame(ctx, hx + hw * (0.2 + i * 0.1), hy + hh * 0.9, hh * 0.45, hw * 0.06, t, i * 1.7, FIRE);
      const f = flick(t, 1); glow(ctx, hx + hw / 2, hy + hh * 0.7, w * 0.55, [255, 150, 60], 0.24 * f); glow(ctx, hx + hw / 2, hy + hh * 0.8, w * 0.2, [255, 200, 120], 0.3 * f);
      acc += dt; if (acc > 0.18) { acc = 0; smoke.push({ x: hx + hw * (0.3 + Math.random() * 0.4), y: hy - 6, vx: (Math.random() - 0.3) * 8, vy: -(20 + Math.random() * 14), life: 0, r: 8 + Math.random() * 8 }); }
      for (let i = smoke.length - 1; i >= 0; i--) { const s = smoke[i]; s.life += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.r += dt * 14; const a = Math.max(0, 0.14 - s.life * 0.04); if (a <= 0) { smoke.splice(i, 1); continue; } puff(ctx, s.x, s.y, s.r * 1.6, [150, 140, 130], a * 1.6); }
      ctx.fillStyle = '#0b0603'; ctx.fillRect(0, 0.87 * h, w, 0.13 * h);
      [0.12, 0.36, 0.75].forEach((x, i) => { ctx.fillRect(x * w, 0.78 * h, 0.14 * w, 8); ctx.fillRect(x * w + 12, 0.78 * h, 7, 0.1 * h); ctx.fillRect(x * w + 0.14 * w - 18, 0.78 * h, 7, 0.1 * h); ctx.fillRect(x * w + 22 + i * 7, 0.78 * h - 14, 9, 14); });
      const lx = 0.4 * w + Math.sin(t * 0.8) * 7; ctx.strokeStyle = '#0a0503'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, 0.2 * h); ctx.stroke(); ctx.fillStyle = '#1a0f06'; ctx.fillRect(lx - 9, 0.2 * h, 18, 24); glow(ctx, lx, 0.2 * h + 12, w * 0.16, [255, 190, 100], 0.4 * flick(t, 4));
      motes.forEach((m) => glow(ctx, ((m.x + Math.sin(t * m.s * 6 + m.ph) * 0.03) % 1) * w, ((m.y - t * m.s * 0.3) % 1 + 1) % 1 * h, 3, [255, 220, 160], 0.3));
      vignette(ctx, w, h, 0.55);
    };
  };

  R.village = (w, h) => {
    const r = rng(21), st = mkStars(r, 70), smoke = [];
    const houses = [...Array(9)].map((_, i) => ({ x: i / 9 + r() * 0.03, w: 0.07 + r() * 0.04, h: 0.08 + r() * 0.07, win: [r(), r()], ph: r() * 6, chim: r() < 0.6 }));
    let acc = 0;
    return (ctx, t, dt) => {
      vgrad(ctx, w, h, [[0, '#14143a'], [0.5, '#5a3a68'], [0.8, '#e0985a']]);
      stars(ctx, st, t, w, h, 0.5); glow(ctx, 0.78 * w, 0.2 * h, w * 0.1, [255, 240, 200], 0.5); ctx.fillStyle = '#f5ecd2'; ctx.beginPath(); ctx.arc(0.78 * w, 0.2 * h, w * 0.022, 0, TAU); ctx.fill();
      ridge(ctx, w, h, 0.72 * h, 0.2 * h, '#2a1c3f', 3, t * 0.002); ridge(ctx, w, h, 0.84 * h, 0.14 * h, '#1b1230', 9, 0);
      houses.forEach((hs, i) => {
        const x = hs.x * w, bw = hs.w * w, bh = hs.h * h, by = 0.9 * h; ctx.fillStyle = '#120b1e'; ctx.fillRect(x, by - bh, bw, bh); ctx.beginPath(); ctx.moveTo(x - 6, by - bh); ctx.lineTo(x + bw / 2, by - bh - bh * 0.7); ctx.lineTo(x + bw + 6, by - bh); ctx.fill();
        hs.win.forEach((q, k) => { const a = flick(t, hs.ph + k); ctx.fillStyle = `rgba(255,190,90,${0.7 * a})`; ctx.fillRect(x + bw * (0.2 + k * 0.45), by - bh * 0.7, bw * 0.18, bh * 0.28); glow(ctx, x + bw * (0.29 + k * 0.45), by - bh * 0.56, bw * 0.8, [255, 170, 70], 0.18 * a); });
        if (hs.chim && i % 2 === 0 && acc > 0.35) smoke.push({ x: x + bw * 0.78, y: by - bh - bh * 0.4, vx: 6 + Math.random() * 5, vy: -(14 + Math.random() * 8), life: 0, r: 4 });
      });
      acc = acc > 0.35 ? 0 : acc + dt;
      for (let i = smoke.length - 1; i >= 0; i--) { const s = smoke[i]; s.life += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.r += dt * 6; const a = 0.16 - s.life * 0.03; if (a <= 0) { smoke.splice(i, 1); continue; } puff(ctx, s.x, s.y, s.r * 1.8, [190, 180, 200], a * 1.5); }
      ctx.fillStyle = '#0a0612'; ctx.fillRect(0, 0.9 * h, w, 0.1 * h); vignette(ctx, w, h, 0.4);
    };
  };

  R.dungeon = (w, h) => {
    const r = rng(33), wall = document.createElement('canvas'); wall.width = w; wall.height = h;
    const wc = wall.getContext('2d'); wc.fillStyle = '#26252a'; wc.fillRect(0, 0, w, h);
    const bh = Math.max(20, h / 18), bw = bh * 2.1;
    for (let y = 0, row = 0; y < h; y += bh, row++) for (let x = -(row % 2) * bw * 0.5; x < w; x += bw) { const l = 34 + r() * 22; wc.fillStyle = `rgb(${l},${l - 2},${l + 4})`; wc.fillRect(x + 1.5, y + 1.5, bw - 3, bh - 3); if (r() < 0.12) { wc.fillStyle = 'rgba(60,100,60,.18)'; wc.fillRect(x + 1.5, y + bh * 0.5, bw - 3, bh * 0.5); } }
    const torches = [0.2, 0.8], drops = [], motes = [...Array(30)].map(() => ({ x: r(), y: r(), s: 0.004 + r() * 0.01, ph: r() * 6 })), sparks = [];
    let dropT = 1;
    return (ctx, t, dt) => {
      ctx.drawImage(wall, 0, 0); ctx.fillStyle = 'rgba(4,4,10,.62)'; ctx.fillRect(0, 0, w, h);
      const pil = ctx.createLinearGradient(0, 0, w, 0); pil.addColorStop(0, 'rgba(0,0,0,.7)'); pil.addColorStop(0.12, 'rgba(0,0,0,0)'); pil.addColorStop(0.88, 'rgba(0,0,0,0)'); pil.addColorStop(1, 'rgba(0,0,0,.7)'); ctx.fillStyle = pil; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.lineTo(w, 0.12 * h); ctx.quadraticCurveTo(w / 2, -0.12 * h, 0, 0.12 * h); ctx.fill();
      torches.forEach((tx, i) => { const x = tx * w, y = 0.42 * h, f = flick(t, i * 2.3); ctx.fillStyle = '#1a120a'; ctx.fillRect(x - 3, y, 6, 0.1 * h); flame(ctx, x, y, h * 0.1, w * 0.012, t, i * 3, FIRE); glow(ctx, x, y - h * 0.03, w * 0.34, [255, 140, 50], 0.46 * f); if (Math.random() < dt * 6) sparks.push({ x, y: y - 8, vx: (Math.random() - 0.5) * 30, vy: -(30 + Math.random() * 40), life: 0 }); });
      for (let i = sparks.length - 1; i >= 0; i--) { const s = sparks[i]; s.life += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 20 * dt; if (s.life > 0.9) { sparks.splice(i, 1); continue; } ctx.fillStyle = `rgba(255,${180 - s.life * 120},60,${1 - s.life})`; ctx.fillRect(s.x, s.y, 2, 2); }
      const fl = ctx.createLinearGradient(0, 0.82 * h, 0, h); fl.addColorStop(0, 'rgba(0,0,0,0)'); fl.addColorStop(1, 'rgba(0,0,0,.8)'); ctx.fillStyle = fl; ctx.fillRect(0, 0.82 * h, w, 0.18 * h);
      glow(ctx, 0.5 * w, 0.92 * h, w * 0.3, [255, 150, 70], 0.08);
      dropT -= dt; if (dropT <= 0) { dropT = 1.2 + Math.random() * 2.5; drops.push({ x: (0.25 + Math.random() * 0.5) * w, y: 0, v: 0, ring: -1 }); }
      for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; if (d.ring < 0) { d.v += 900 * dt; d.y += d.v * dt; ctx.fillStyle = 'rgba(160,190,210,.8)'; ctx.fillRect(d.x, d.y, 2, 6); if (d.y > 0.9 * h) { d.ring = 0; d.y = 0.9 * h; } } else { d.ring += dt; const rr = d.ring * 40; ctx.strokeStyle = `rgba(160,190,210,${0.5 - d.ring * 0.6})`; ctx.beginPath(); ctx.ellipse(d.x, d.y, rr, rr * 0.3, 0, 0, TAU); ctx.stroke(); if (d.ring > 0.8) drops.splice(i, 1); } }
      motes.forEach((m) => glow(ctx, ((m.x + Math.sin(t * 0.3 + m.ph) * 0.02) % 1) * w, ((m.y - t * m.s) % 1 + 1) % 1 * h, 3, [255, 200, 150], 0.22));
      vignette(ctx, w, h, 0.6);
    };
  };

  R.mountains = (w, h) => {
    const r = rng(41), clouds = [...Array(6)].map(() => ({ x: r(), y: 0.1 + r() * 0.3, s: 0.6 + r(), v: 0.004 + r() * 0.01 })), snow = [...Array(130)].map(() => ({ x: r(), y: r(), z: 0.4 + r() * 0.9, ph: r() * 6 })), gusts = [...Array(8)].map(() => ({ y: r(), x: r(), l: 0.1 + r() * 0.15 }));
    const pines = [...Array(9)].map((_, i) => ({ x: i / 8 + (r() - 0.5) * 0.06, h: 0.16 + r() * 0.12, ph: r() * 6 }));
    return (ctx, t, dt) => {
      vgrad(ctx, w, h, [[0, '#16233c'], [0.45, '#6d84a8'], [0.75, '#e6cfb2']]);
      glow(ctx, 0.3 * w, 0.62 * h, w * 0.32, [255, 225, 175], 0.35);
      clouds.forEach((c) => { c.x = (c.x + c.v * dt) % 1.3; const x = (c.x - 0.15) * w, y = c.y * h; for (let k = 0; k < 4; k++) { ctx.fillStyle = 'rgba(235,240,255,.12)'; ctx.beginPath(); ctx.ellipse(x + k * 34 * c.s, y + Math.sin(k) * 6, 70 * c.s, 16 * c.s, 0, 0, TAU); ctx.fill(); } });
      ridge(ctx, w, h, 0.62 * h, 0.34 * h, '#52668a', 1, Math.sin(t * 0.03) * 0.15, true); ridge(ctx, w, h, 0.74 * h, 0.3 * h, '#34466a', 4, Math.sin(t * 0.04) * 0.3, true); ridge(ctx, w, h, 0.88 * h, 0.22 * h, '#1e2b47', 7, Math.sin(t * 0.05) * 0.5, false);
      ctx.fillStyle = '#0a1220'; pines.forEach((p) => conifer(ctx, p.x * w + Math.sin(t * 0.05) * 10, h * 1.02, p.h * h, p.h * h * 0.5, Math.sin(t * 1.2 + p.ph) * p.h * h * 0.03));
      ctx.strokeStyle = 'rgba(240,245,255,.1)'; ctx.lineWidth = 1.2; gusts.forEach((q) => { q.x -= dt * 0.5; if (q.x < -0.3) { q.x = 1.2; q.y = Math.random(); } ctx.beginPath(); ctx.moveTo(q.x * w, q.y * h); ctx.lineTo((q.x + q.l) * w, q.y * h + 4); ctx.stroke(); });
      ctx.fillStyle = 'rgba(255,255,255,.85)'; snow.forEach((s) => { s.y += dt * 0.1 * s.z; s.x -= dt * 0.06 * s.z; s.x += Math.sin(t + s.ph) * 0.0004; if (s.y > 1) { s.y = -0.02; s.x = Math.random() * 1.2; } if (s.x < -0.05) s.x = 1.05; ctx.globalAlpha = 0.35 + 0.5 * s.z * 0.8; ctx.fillRect(s.x * w, s.y * h, 1 + s.z * 1.5, 1 + s.z * 1.5); }); ctx.globalAlpha = 1;
      vignette(ctx, w, h, 0.4);
    };
  };

  function castleShape(ctx, w, h, t, cx, base, sc, windows, banners) {
    ctx.fillStyle = '#0b0e1c';
    const tw = (x, ww, hh, roof) => { ctx.fillRect(cx + x * sc, base - hh * sc, ww * sc, hh * sc); if (roof) { ctx.beginPath(); ctx.moveTo(cx + (x - 4) * sc, base - hh * sc); ctx.lineTo(cx + (x + ww / 2) * sc, base - (hh + roof) * sc); ctx.lineTo(cx + (x + ww + 4) * sc, base - hh * sc); ctx.fill(); } else for (let i = 0; i < ww / 14; i++) ctx.fillRect(cx + (x + i * 14) * sc, base - (hh + 7) * sc, 8 * sc, 7 * sc); };
    ctx.fillRect(cx - 190 * sc, base - 60 * sc, 380 * sc, 60 * sc); for (let i = 0; i < 26; i++) ctx.fillRect(cx + (-190 + i * 15) * sc, base - 68 * sc, 8 * sc, 8 * sc);
    tw(-30, 60, 150, 0); tw(-150, 36, 110, 55); tw(114, 36, 120, 60); tw(-20, 40, 190, 70);
    windows.forEach(([x, y], i) => { const a = flick(t, i * 1.9); ctx.fillStyle = `rgba(255,200,110,${0.8 * a})`; ctx.fillRect(cx + x * sc, base - y * sc, 5 * sc, 9 * sc); glow(ctx, cx + (x + 2) * sc, base - (y - 4) * sc, 26 * sc, [255, 180, 80], 0.2 * a); });
    banners.forEach(([x, y, col], i) => { ctx.strokeStyle = '#0b0e1c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx + x * sc, base - y * sc); ctx.lineTo(cx + x * sc, base - (y + 34) * sc); ctx.stroke(); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(cx + x * sc, base - (y + 34) * sc); for (let k = 0; k <= 10; k++) ctx.lineTo(cx + (x + k * 3.2) * sc, base - (y + 34) * sc + Math.sin(t * 3 + k * 0.7 + i) * 3 * (k / 10) * sc + k * 0.4 * sc); for (let k = 10; k >= 0; k--) ctx.lineTo(cx + (x + k * 3.2) * sc, base - (y + 18) * sc + Math.sin(t * 3 + k * 0.7 + i) * 3 * (k / 10) * sc + k * 0.4 * sc); ctx.fill(); });
  }
  R.castle = (w, h) => {
    const r = rng(51), st = mkStars(r, 130), clouds = [...Array(4)].map(() => ({ x: r(), y: 0.1 + r() * 0.3, v: 0.003 + r() * 0.006 }));
    const win = [[-10, 120], [10, 150], [-120, 70], [126, 82], [0, 60], [-60, 30], [60, 30], [-10, 170]], ban = [[-2, 266, '#7a1424'], [132, 180, '#7a1424'], [-132, 165, '#1c3a7a']];
    return (ctx, t, dt) => {
      vgrad(ctx, w, h, [[0, '#050818'], [0.6, '#162040'], [1, '#3a3a60']]);
      stars(ctx, st, t, w, h, 0.7); glow(ctx, 0.8 * w, 0.18 * h, w * 0.16, [210, 225, 255], 0.35); ctx.fillStyle = '#eef1ff'; ctx.beginPath(); ctx.arc(0.8 * w, 0.18 * h, w * 0.025, 0, TAU); ctx.fill();
      clouds.forEach((c) => { c.x = (c.x + c.v * dt) % 1.4; ctx.fillStyle = 'rgba(180,190,230,.07)'; ctx.beginPath(); ctx.ellipse((c.x - 0.2) * w, c.y * h, 140, 18, 0, 0, TAU); ctx.fill(); });
      ridge(ctx, w, h, 0.7 * h, 0.2 * h, '#151c36', 6, 0, false);
      castleShape(ctx, w, h, t, w * 0.5, 0.8 * h, Math.min(w / 640, h / 520) * 1.1, win, ban);
      ridge(ctx, w, h, 0.95 * h, 0.17 * h, '#070a14', 2, 0, false);
      const fg = ctx.createLinearGradient(0, 0.75 * h, 0, h); fg.addColorStop(0, 'rgba(120,130,170,0)'); fg.addColorStop(1, 'rgba(120,130,170,.12)'); ctx.fillStyle = fg; ctx.fillRect(0, 0.75 * h, w, 0.25 * h);
      vignette(ctx, w, h, 0.5);
    };
  };

  R.city = (w, h) => {
    const r = rng(61), st = mkStars(r, 90), smoke = [], sparks = [];
    const mkRow = (n, hMin, hMax, col, by) => ({ col, by, b: [...Array(n)].map((_, i) => ({ x: i / n, w: 1 / n + 0.005, h: hMin + r() * (hMax - hMin), roof: r() < 0.5, win: [...Array(10)].map(() => ({ ox: r(), oy: r(), on: r() < 0.45, ph: r() * 6 })), chim: r() < 0.3 })) });
    const rows = [mkRow(14, 0.12, 0.3, '#1a1a38', 0.82), mkRow(10, 0.14, 0.4, '#101024', 0.92)];
    const lan = [...Array(16)].map((_, i) => ({ x: i / 15, ph: r() * 6, col: i % 3 === 0 ? [255, 120, 80] : i % 3 === 1 ? [255, 210, 110] : [150, 200, 255] }));
    let acc = 0, spT = 3;
    return (ctx, t, dt) => {
      vgrad(ctx, w, h, [[0, '#070a1e'], [0.6, '#232052'], [1, '#6a3a60']]);
      stars(ctx, st, t, w, h, 0.5); glow(ctx, 0.2 * w, 0.2 * h, w * 0.12, [230, 230, 255], 0.35); ctx.fillStyle = '#f0efff'; ctx.beginPath(); ctx.arc(0.2 * w, 0.2 * h, w * 0.02, 0, TAU); ctx.fill();
      acc += dt;
      rows.forEach((row, ri) => row.b.forEach((b) => {
        const x = b.x * w, bw = b.w * w, bh = b.h * h, by = row.by * h; ctx.fillStyle = row.col; ctx.fillRect(x, by - bh, bw, bh + h);
        if (b.roof) { ctx.beginPath(); ctx.moveTo(x - 3, by - bh); ctx.lineTo(x + bw / 2, by - bh - bw * 0.5); ctx.lineTo(x + bw + 3, by - bh); ctx.fill(); }
        b.win.forEach((q) => { if (!q.on) return; const a = ri === 0 ? 0.55 : 0.8; const f = flick(t, q.ph); ctx.fillStyle = `rgba(255,205,120,${a * f})`; ctx.fillRect(x + q.ox * (bw - 6) + 2, by - bh + 8 + q.oy * (bh - 16), 3, 5); });
        if (b.chim && ri === 0 && acc > 0.4) smoke.push({ x: x + bw * 0.7, y: by - bh - 6, vx: 5, vy: -14, life: 0, r: 3 });
      }));
      if (acc > 0.4) acc = 0;
      for (let i = smoke.length - 1; i >= 0; i--) { const s = smoke[i]; s.life += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.r += dt * 5; const a = 0.14 - s.life * 0.025; if (a <= 0) { smoke.splice(i, 1); continue; } puff(ctx, s.x, s.y, s.r * 1.8, [190, 180, 210], a * 1.5); }
      ctx.strokeStyle = 'rgba(20,16,30,.8)'; ctx.lineWidth = 1.5; ctx.beginPath(); lan.forEach((l, i) => { const x = l.x * w, y = 0.3 * h + Math.sin(l.x * 12) * 10 + 0.12 * h * Math.sin(l.x * Math.PI * 3) * 0.3; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.stroke();
      lan.forEach((l) => { const x = l.x * w + Math.sin(t * 1.1 + l.ph) * 3, y = 0.3 * h + Math.sin(l.x * 12) * 10 + 0.12 * h * Math.sin(l.x * Math.PI * 3) * 0.3 + 8; ctx.fillStyle = rgba(l.col, 0.95); ctx.beginPath(); ctx.ellipse(x, y, 4, 6, 0, 0, TAU); ctx.fill(); glow(ctx, x, y, 34, l.col, 0.4 * flick(t, l.ph)); });
      spT -= dt; if (spT <= 0) { spT = 2 + Math.random() * 4; const cx = (0.2 + Math.random() * 0.6) * w, cy = (0.12 + Math.random() * 0.2) * h, col = [[255, 200, 100], [255, 120, 140], [140, 200, 255]][Math.floor(Math.random() * 3)]; for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; sparks.push({ x: cx, y: cy, vx: Math.cos(a) * (40 + Math.random() * 30), vy: Math.sin(a) * (40 + Math.random() * 30), life: 0, col }); } }
      for (let i = sparks.length - 1; i >= 0; i--) { const s = sparks[i]; s.life += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 40 * dt; if (s.life > 1.3) { sparks.splice(i, 1); continue; } ctx.fillStyle = rgba(s.col, 1 - s.life / 1.3); ctx.fillRect(s.x, s.y, 2, 2); }
      vignette(ctx, w, h, 0.45);
    };
  };

  R.lair = (w, h) => {
    const r = rng(71), buf = document.createElement('canvas'); buf.width = w; buf.height = h; const bc = buf.getContext('2d');
    const embers = [...Array(80)].map(() => ({ x: r(), y: r(), v: 0.04 + r() * 0.1, ph: r() * 6, s: 1 + r() * 2 })), sparkle = [...Array(40)].map(() => ({ x: r(), y: 0.7 + r() * 0.25, ph: r() * 6 }));
    const stal = [...Array(16)].map((_, i) => ({ x: i / 15 + (r() - 0.5) * 0.04, h: 0.08 + r() * 0.2, w: 0.025 + r() * 0.03 }));
    return (ctx, t, dt) => {
      vgrad(bc, w, h, [[0, '#0a0405'], [0.55, '#2a0c08'], [1, '#5a1a08']]);
      stal.forEach((s) => { bc.fillStyle = '#060203'; bc.beginPath(); bc.moveTo((s.x - s.w) * w, 0); bc.lineTo(s.x * w, s.h * h); bc.lineTo((s.x + s.w) * w, 0); bc.fill(); });
      const ex = 0.5 * w, ey = 0.36 * h, bl = Math.sin(t * 0.4) > 0.95 ? 0.15 : 1;
      bc.fillStyle = '#080304'; bc.beginPath(); bc.moveTo(0.2 * w, 0.62 * h); bc.quadraticCurveTo(0.3 * w, 0.2 * h, 0.5 * w, 0.22 * h); bc.quadraticCurveTo(0.7 * w, 0.2 * h, 0.8 * w, 0.62 * h); bc.lineTo(0.2 * w, 0.62 * h); bc.fill();
      bc.beginPath(); bc.moveTo(0.28 * w, 0.28 * h); bc.lineTo(0.22 * w, 0.1 * h); bc.lineTo(0.34 * w, 0.24 * h); bc.moveTo(0.72 * w, 0.28 * h); bc.lineTo(0.78 * w, 0.1 * h); bc.lineTo(0.66 * w, 0.24 * h); bc.fill();
      [-1, 1].forEach((sd) => { glow(bc, ex + sd * 0.1 * w, ey, w * 0.06, [255, 150, 40], 0.8 * bl); bc.fillStyle = `rgba(255,200,90,${0.95 * bl})`; bc.beginPath(); bc.ellipse(ex + sd * 0.1 * w, ey, w * 0.018, h * 0.009, sd * -0.25, 0, TAU); bc.fill(); });
      bc.fillStyle = '#120706'; bc.fillRect(0, 0.62 * h, w, 0.4 * h);
      for (let i = 0; i < 7; i++) { const x = i / 6 * w; bc.fillStyle = '#1d0c07'; bc.beginPath(); bc.ellipse(x, 0.74 * h, w * 0.12, h * 0.07, 0, Math.PI, TAU); bc.fill(); }
      sparkle.forEach((s) => { const a = Math.max(0, Math.sin(t * 2.5 + s.ph)); bc.fillStyle = `rgba(255,220,120,${a * 0.9})`; bc.fillRect(s.x * w, s.y * h * 0.9, 2, 2); });
      const ly = 0.9 * h; for (let band = 0; band < 5; band++) { bc.fillStyle = `rgba(255,${100 + band * 24},20,${0.5 - band * 0.08})`; bc.beginPath(); bc.moveTo(0, h); for (let x = 0; x <= w; x += 8) bc.lineTo(x, ly + band * 5 - 8 + Math.sin(x * 0.02 + t * (0.8 + band * 0.2)) * 4); bc.lineTo(w, h); bc.fill(); }
      glow(bc, w * 0.5, ly, w * 0.7, [255, 90, 20], 0.28 * flick(t, 2));
      embers.forEach((e) => { e.y -= e.v * dt; e.x += Math.sin(t + e.ph) * 0.0006; if (e.y < -0.02) { e.y = 1.02; e.x = Math.random(); } bc.fillStyle = `rgba(255,${150 + Math.sin(t * 3 + e.ph) * 60},50,${0.4 + 0.5 * Math.sin(t * 2 + e.ph) ** 2})`; bc.fillRect(e.x * w, e.y * h, e.s, e.s); });
      vignette(bc, w, h, 0.6);
      /* heat haze: blit horizontal strips with a travelling sine offset, strongest near the lava */
      for (let y = 0; y < h; y += 3) { const k = (y / h) ** 2; ctx.drawImage(buf, 0, y, w, 3, Math.sin(y * 0.06 + t * 3) * 2.6 * (0.3 + k), y, w, 3); }
    };
  };

  R.siege = (w, h) => {
    const r = rng(81), embers = [...Array(90)].map(() => ({ x: r(), y: r(), v: 0.04 + r() * 0.12, ph: r() * 6 })), arrows = [], sm = [];
    let ar = 0, flash = 0, fT = 4;
    return (ctx, t, dt) => {
      vgrad(ctx, w, h, [[0, '#1a0808'], [0.5, '#5a1c10'], [0.85, '#c8601c']]);
      for (let i = 0; i < 6; i++) { const x = ((i * 0.23 + t * 0.01) % 1.3 - 0.15) * w; ctx.fillStyle = 'rgba(30,14,12,.35)'; ctx.beginPath(); ctx.ellipse(x, 0.2 * h + i * 18, 180, 36, 0, 0, TAU); ctx.fill(); }
      ridge(ctx, w, h, 0.78 * h, 0.12 * h, '#220c09', 12, 0, false);
      const bx = 0.62 * w; ctx.fillStyle = '#12090a'; ctx.fillRect(bx - 0.28 * w, 0.62 * h, 0.7 * w, 0.4 * h); for (let i = 0; i < 20; i++) ctx.fillRect(bx - 0.28 * w + i * 0.035 * w, 0.62 * h - 8, 0.02 * w, 9);
      [[0.06, 0.36], [0.36, 0.3]].forEach(([x, hh]) => { ctx.fillRect(bx + (x - 0.3) * w, (0.62 - hh) * h, 0.08 * w, hh * h + 4); for (let i = 0; i < 4; i++) ctx.fillRect(bx + (x - 0.3) * w + i * 0.022 * w, (0.62 - hh) * h - 8, 0.012 * w, 9); });
      [[bx - 0.2 * w, 0.4 * h], [bx + 0.1 * w, 0.34 * h], [bx + 0.3 * w, 0.62 * h]].forEach(([x, y], i) => { flame(ctx, x, y, h * 0.16, w * 0.025, t, i * 2.2, FIRE); glow(ctx, x, y - h * 0.05, w * 0.28, [255, 120, 30], 0.34 * flick(t, i * 2.2)); if (Math.random() < dt * 5) sm.push({ x, y: y - h * 0.1, vx: 10 + Math.random() * 10, vy: -(20 + Math.random() * 15), life: 0, r: 6 }); });
      for (let i = sm.length - 1; i >= 0; i--) { const s = sm[i]; s.life += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.r += dt * 12; const a = 0.22 - s.life * 0.04; if (a <= 0) { sm.splice(i, 1); continue; } puff(ctx, s.x, s.y, s.r * 1.7, [40, 25, 22], a * 1.6); }
      ar += dt; if (ar > 0.35) { ar = 0; const sx = Math.random() * 0.4 * w; arrows.push({ x0: sx, y0: 0.9 * h, x1: bx + (Math.random() - 0.5) * 0.4 * w, y1: 0.5 * h, p: 0, sp: 0.5 + Math.random() * 0.4 }); }
      ctx.lineWidth = 1.5; for (let i = arrows.length - 1; i >= 0; i--) { const a = arrows[i]; a.p += dt * a.sp; if (a.p >= 1) { arrows.splice(i, 1); continue; } const px = (p) => a.x0 + (a.x1 - a.x0) * p, py = (p) => a.y0 + (a.y1 - a.y0) * p - Math.sin(p * Math.PI) * h * 0.4; ctx.strokeStyle = 'rgba(255,200,120,.75)'; ctx.beginPath(); ctx.moveTo(px(Math.max(0, a.p - 0.06)), py(Math.max(0, a.p - 0.06))); ctx.lineTo(px(a.p), py(a.p)); ctx.stroke(); }
      fT -= dt; if (fT <= 0) { fT = 3 + Math.random() * 5; flash = 1; } flash = Math.max(0, flash - dt * 3); if (flash > 0) { ctx.fillStyle = `rgba(255,170,80,${flash * 0.18})`; ctx.fillRect(0, 0, w, h); }
      embers.forEach((e) => { e.y -= e.v * dt; e.x += 0.01 * dt + Math.sin(t + e.ph) * 0.0006; if (e.y < -0.02) { e.y = 1.02; e.x = Math.random(); } ctx.fillStyle = `rgba(255,${130 + Math.sin(t * 3 + e.ph) * 60},40,${0.5 + 0.4 * Math.sin(t * 2 + e.ph) ** 2})`; ctx.fillRect(e.x * w, e.y * h, 2, 2); });
      vignette(ctx, w, h, 0.65);
    };
  };

  /* ---- second story: the Crimson Sands (an arena under a sun-glass dome) ---- */
  R.arena = (w, h) => {
    const r = rng(71), COL = ['#7a2a2a', '#b08a3a', '#3a4a6a', '#6a5a3a', '#8a4a2a', '#4a6a4a'];
    const crowd = [...Array(300)].map(() => ({ x: r(), k: Math.floor(r() * 3), c: COL[Math.floor(r() * COL.length)], ph: r() * 6 }));
    const banners = [0.1, 0.27, 0.5, 0.73, 0.9].map((x, i) => ({ x, ph: i * 1.3 }));
    const dust = [...Array(70)].map(() => ({ x: r(), y: 0.58 + r() * 0.42, z: 0.3 + r() * 0.8 }));
    const tiers = [0.36, 0.43, 0.5];
    return (ctx, t, dt) => {
      vgrad(ctx, w, h, [[0, '#2e4f7d'], [0.36, '#e0925a'], [0.52, '#f6d598']]);
      // the sun-glass dome: faint facets with a travelling highlight
      ctx.save(); ctx.strokeStyle = 'rgba(255,240,200,.2)'; ctx.lineWidth = 1.5;
      for (let i = 1; i <= 8; i++) { ctx.beginPath(); ctx.ellipse(w / 2, 0.5 * h, w * 0.53 * i / 8, 0.58 * h * i / 8, 0, Math.PI, TAU); ctx.stroke(); }
      for (let i = 0; i < 8; i++) { const a = Math.PI + (i + 0.5) * Math.PI / 8; ctx.beginPath(); ctx.moveTo(w / 2, 0.5 * h); ctx.lineTo(w / 2 + Math.cos(a) * w * 0.53, 0.5 * h + Math.sin(a) * 0.58 * h); ctx.stroke(); }
      const hl = (t * 0.06) % 1; glow(ctx, w * (0.12 + 0.76 * hl), 0.1 * h + 0.2 * h * Math.sin(hl * Math.PI), w * 0.15, [255, 245, 200], 0.3);
      ctx.restore();
      // three curved tiers of stands
      tiers.forEach((ty, k) => { ctx.fillStyle = ['#3a2a22', '#4a342a', '#5c4034'][k]; ctx.beginPath(); ctx.moveTo(0, ty * h); ctx.quadraticCurveTo(w / 2, (ty - 0.1) * h, w, ty * h); ctx.lineTo(w, (ty + 0.07) * h); ctx.quadraticCurveTo(w / 2, (ty - 0.03) * h, 0, (ty + 0.07) * h); ctx.closePath(); ctx.fill(); });
      crowd.forEach((c) => {
        const ty = tiers[c.k], curve = -0.1 * 4 * c.x * (1 - c.x) * 0.5, y = (ty + curve + 0.04) * h, x = c.x * w;
        const bob = Math.sin(t * 3 + c.ph + c.x * 6) * 2.2 * (0.5 + 0.5 * Math.sin(t * 0.5 + c.ph));
        ctx.fillStyle = c.c; ctx.fillRect(x - 2, y - 5 + bob, 4, 5); ctx.fillStyle = '#e8c9a0'; ctx.fillRect(x - 1.5, y - 8 + bob, 3, 3);
      });
      banners.forEach((b) => { const x = b.x * w, sw = Math.sin(t * 1.2 + b.ph) * 6; ctx.fillStyle = '#8f1d22'; ctx.beginPath(); ctx.moveTo(x - 9, 0.17 * h); ctx.lineTo(x + 9, 0.17 * h); ctx.lineTo(x + 9 + sw, 0.33 * h); ctx.lineTo(x + sw, 0.3 * h); ctx.lineTo(x - 9 + sw, 0.33 * h); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#d8a73a'; ctx.fillRect(x - 9, 0.17 * h, 18, 3); });
      // the sand, with slow ripples, and the champions' gate
      const sg = ctx.createLinearGradient(0, 0.56 * h, 0, h); sg.addColorStop(0, '#d8b377'); sg.addColorStop(1, '#8c6a3a'); ctx.fillStyle = sg; ctx.fillRect(0, 0.56 * h, w, 0.44 * h);
      ctx.strokeStyle = 'rgba(120,85,40,.28)'; ctx.lineWidth = 1;
      for (let i = 0; i < 9; i++) { const y = (0.6 + i * 0.045) * h; ctx.beginPath(); for (let x = 0; x <= w; x += 16) ctx.lineTo(x, y + Math.sin(x * 0.02 + i + t * 0.1) * 2); ctx.stroke(); }
      ctx.fillStyle = '#1c1210'; ctx.fillRect(w * 0.44, 0.47 * h, w * 0.12, 0.1 * h); ctx.strokeStyle = '#4a3a30'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(w * (0.45 + i * 0.02), 0.47 * h); ctx.lineTo(w * (0.45 + i * 0.02), 0.57 * h); ctx.stroke(); }
      ctx.fillStyle = 'rgba(240,215,170,.6)'; dust.forEach((d) => { d.x += dt * 0.02 * d.z; d.y -= dt * 0.004; if (d.x > 1.05) d.x = -0.05; if (d.y < 0.56) d.y = 1; ctx.globalAlpha = 0.2 + 0.3 * d.z; ctx.fillRect(d.x * w, d.y * h, 2, 2); });
      ctx.globalAlpha = 1; vignette(ctx, w, h, 0.45);
    };
  };

  R.manor = (w, h) => {
    const r = rng(63), motes = [...Array(48)].map(() => ({ x: r(), y: r(), z: 0.3 + r() * 0.8, ph: r() * 6 })), snow = [...Array(60)].map(() => ({ x: r(), y: r(), z: 0.4 + r() * 0.8 }));
    return (ctx, t, dt) => {
      vgrad(ctx, w, h, [[0, '#1b120d'], [0.6, '#2c1c13'], [1, '#120b08']]);
      // panelled wall
      ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 2; for (let i = 0; i <= 12; i++) { const x = (i / 12) * w; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 0.78 * h); ctx.stroke(); }
      ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(0, 0.78 * h, w, 0.22 * h); ctx.fillStyle = 'rgba(70,40,22,.5)'; ctx.fillRect(0, 0.76 * h, w, 5);
      // tall arched window, snow falling beyond
      const wx = 0.6 * w, ww = 0.17 * w, wt = 0.12 * h, wb = 0.7 * h;
      ctx.save(); ctx.beginPath(); ctx.moveTo(wx, wb); ctx.lineTo(wx, wt + ww / 2); ctx.arc(wx + ww / 2, wt + ww / 2, ww / 2, Math.PI, 0); ctx.lineTo(wx + ww, wb); ctx.closePath(); ctx.clip();
      vgrad(ctx, w, h, [[0, '#2b3c5c'], [1, '#8da0bd']]); ctx.fillStyle = 'rgba(255,255,255,.9)';
      snow.forEach((s) => { s.y += dt * 0.16 * s.z; s.x -= dt * 0.05 * s.z; if (s.y > 1) { s.y = 0; s.x = Math.random(); } if (s.x < 0) s.x = 1; ctx.fillRect((wx + (s.x * 1.4 - 0.2) * ww), wt + s.y * (wb - wt), 2, 2); });
      ctx.restore(); ctx.strokeStyle = '#0d0806'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(wx + ww / 2, wt); ctx.lineTo(wx + ww / 2, wb); ctx.moveTo(wx, 0.38 * h); ctx.lineTo(wx + ww, 0.38 * h); ctx.stroke(); ctx.strokeRect(wx, wt + ww / 2, ww, wb - wt - ww / 2);
      // hearth with a real fire, and two candles
      const hx = 0.065 * w, hy = 0.5 * h; // left of the text panel, so the fire stays visible on wide screens
      ctx.fillStyle = '#0b0605'; ctx.fillRect(hx - 0.06 * w, hy - 0.26 * h, 0.12 * w, 0.4 * h); ctx.fillStyle = '#251711'; ctx.fillRect(hx - 0.075 * w, hy - 0.29 * h, 0.15 * w, 12);
      flame(ctx, hx, hy + 0.1 * h, h * 0.22, w * 0.035, t, 1.3, FIRE); glow(ctx, hx, hy, w * 0.4, [255, 150, 60], 0.3 * flick(t, 1));
      [[0.3, 0.2], [0.46, 0.2]].forEach(([x, y], i) => { ctx.fillStyle = '#3a2a1c'; ctx.fillRect(x * w - 9, y * h + 4, 18, 5); ctx.fillStyle = '#d8c9a5'; ctx.fillRect(x * w - 3, y * h - 0.05 * h, 6, 0.055 * h + 4); flame(ctx, x * w, y * h - 0.05 * h, h * 0.045, w * 0.006, t, 4 + i, FIRE); glow(ctx, x * w, y * h - 0.06 * h, w * 0.13, [255, 200, 120], 0.4 * flick(t, 5 + i)); });
      ctx.fillStyle = 'rgba(255,225,170,.7)'; motes.forEach((m) => { m.y -= dt * 0.006 * m.z; m.x += Math.sin(t * 0.3 + m.ph) * 0.0004; if (m.y < 0) m.y = 1; ctx.globalAlpha = 0.12 + 0.2 * Math.abs(Math.sin(t * 0.7 + m.ph)); ctx.fillRect(m.x * w, m.y * h, 1.5, 1.5); });
      ctx.globalAlpha = 1; vignette(ctx, w, h, 0.62);
    };
  };

  /* ====================================================================== manager */
  const layers = []; let front = null, cur = null, stageEl = null, vigEl = null, flashEl = null, raf = 0, last = 0, tAcc = 0, iw = 640, ih = 360;
  const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  V.names = Object.keys(R); V.frames = 0; V.errors = [];
  function size() {
    const cw = Math.max(320, stageEl.clientWidth || g.innerWidth || 800), ch = Math.max(240, stageEl.clientHeight || g.innerHeight || 600), sc = Math.min(0.75, 1100 / cw);
    iw = Math.round(cw * sc); ih = Math.round(ch * sc);
    layers.forEach((L) => { L.el.width = iw; L.el.height = ih; });
  }
  V.init = (o) => {
    stageEl = o.stage; vigEl = o.vignette; flashEl = o.flash;
    [o.a, o.b].forEach((el) => layers.push({ el, ctx: el.getContext('2d'), draw: null, name: null, kill: 0 }));
    size(); front = layers[0];
    g.addEventListener('resize', () => V.resize());
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (g.document && g.document.hidden) { last = now; return; }
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016); if (now - last < 20) return; last = now; tAcc += dt * (reduced ? 0.4 : 1);
      layers.forEach((L) => { if (!L.draw) return; try { L.ctx.clearRect(0, 0, iw, ih); L.draw(L.ctx, tAcc, dt * (reduced ? 0.4 : 1)); } catch (e) { V.errors.push(L.name + ': ' + e.message); L.draw = null; } });
      V.frames++;
    };
    raf = requestAnimationFrame(loop);
  };
  V.resize = () => { if (!stageEl) return; size(); layers.forEach((L) => { if (L.name) L.draw = R[L.name](iw, ih); }); };
  V.setBg = (name) => {
    if (!stageEl || !R[name] || name === cur) return;
    const first = cur === null, target = first ? layers[0] : front === layers[0] ? layers[1] : layers[0];
    target.draw = R[name](iw, ih); target.name = name;
    if (first) { target.el.style.transition = 'none'; target.el.classList.add('show'); void target.el.offsetWidth; target.el.style.transition = ''; } // no black flash on first paint
    else { target.el.classList.add('show'); if (front) front.el.classList.remove('show'); }
    const old = front; front = target; cur = name;
    if (old && old !== target) { clearTimeout(old.kill); old.kill = setTimeout(() => { if (old !== front) { old.draw = null; old.name = null; } }, 2200); }
  };
  V.current = () => cur;
  V.setBattle = (on) => { if (vigEl) vigEl.classList.toggle('on', !!on); };
  V.shake = (power) => { const app = g.document.getElementById('app'); if (!app) return; app.style.setProperty('--shake', (power || 1) * 5 + 'px'); app.classList.remove('shake'); void app.offsetWidth; app.classList.add('shake'); };
  V.flash = (color) => { if (!flashEl) return; flashEl.style.background = color || 'rgba(255,255,255,.35)'; flashEl.classList.remove('go'); void flashEl.offsetWidth; flashEl.classList.add('go'); };
  V.__drawAll = () => { /* test hook: draw one frame of every background; returns error strings */ const errs = []; const c = g.document.createElement('canvas'); c.width = 640; c.height = 360; const x = c.getContext('2d'); V.names.forEach((n) => { try { const d = R[n](640, 360); for (let i = 0; i < 4; i++) d(x, i * 0.4, 0.04); } catch (e) { errs.push(n + ': ' + e.message); } }); return errs; };
})(typeof window !== 'undefined' ? window : globalThis);
