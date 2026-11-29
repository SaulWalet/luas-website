/* audio.js — Web Audio: procedurally generated music (layered synths, chord progressions, drums), SFX and ambience.
   Context-aware cross-fades. Any cue can be replaced by a file via js/audio-files.js (cue map: file if listed and loadable, else synth). */
(function (g) {
  'use strict';
  const RPG = g.RPG;
  const A = (RPG.Audio = {});
  const settings = { music: 0.6, sfx: 0.8, mute: false };
  const MIN = 0.0001;
  let ctx = null, master, musicBus, sfxBus, ambBus, reverbIn, noiseBuf, comp;
  let curMusic = null, curMusicName = null, curAmb = null, curAmbName = null;
  const failedFile = {};
  const fileMap = () => RPG.audioFiles || { music: {}, sfx: {} };

  /* ---------------------------------------------------------------- graph */
  function impulse(c, secs, decay) {
    const len = Math.floor(c.sampleRate * secs), buf = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = buf.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay); }
    return buf;
  }
  function buildGraph(c) {
    ctx = c;
    comp = c.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 18; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.25;
    master = c.createGain(); master.connect(comp); comp.connect(c.destination);
    musicBus = c.createGain(); sfxBus = c.createGain(); ambBus = c.createGain();
    musicBus.connect(master); sfxBus.connect(master); ambBus.connect(master);
    reverbIn = c.createGain();
    const conv = c.createConvolver(); conv.buffer = impulse(c, 2.6, 2.6);
    const revOut = c.createGain(); revOut.gain.value = 0.6;
    reverbIn.connect(conv); conv.connect(revOut); revOut.connect(master);
    const sendM = c.createGain(); sendM.gain.value = 0.3; musicBus.connect(sendM); sendM.connect(reverbIn);
    noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    applyVolumes(true);
  }
  function applyVolumes(instant) {
    if (!ctx) return;
    const t = ctx.currentTime, set = (n, v) => (instant ? (n.gain.value = v) : n.gain.setTargetAtTime(v, t, 0.05));
    set(musicBus, settings.music * 0.7); set(sfxBus, settings.sfx * 0.9); set(ambBus, settings.sfx * 0.35); set(master, settings.mute ? 0 : 1);
    if (curMusic && curMusic.audio) curMusic.audio.volume = settings.mute ? 0 : settings.music * 0.8;
  }
  A.settings = settings;
  A.setSettings = (s) => { Object.assign(settings, s); applyVolumes(false); };
  A.unlock = () => {
    try {
      if (!ctx) { const AC = g.AudioContext || g.webkitAudioContext; if (!AC) return false; buildGraph(new AC()); }
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    } catch (e) { return false; }
  };
  A.ready = () => !!ctx;
  A.state = () => (ctx ? ctx.state : 'none');
  A.current = () => ({ music: curMusicName, ambience: curAmbName, file: !!(curMusic && curMusic.audio) });

  /* ---------------------------------------------------------------- helpers */
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const NOTE = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
  const CHORD = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], dim: [0, 3, 6], sus2: [0, 2, 7], sus4: [0, 5, 7] };
  const SCALES = { dorian: [0, 2, 3, 5, 7, 9, 10], minor: [0, 2, 3, 5, 7, 8, 10], major: [0, 2, 4, 5, 7, 9, 11], mixolydian: [0, 2, 4, 5, 7, 9, 10], phrygian: [0, 1, 3, 5, 7, 8, 10], harmonic: [0, 2, 3, 5, 7, 8, 11] };
  function chord(sym) {
    const m = sym.match(/^([A-G][b#]?)(m7|maj7|m|7|dim|sus2|sus4)?$/);
    if (!m) throw new Error('bad chord ' + sym);
    const root = 48 + NOTE[m[1]];
    return { root, notes: CHORD[m[2] || ''].map((i) => root + i) };
  }
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const env = (gn, t, a, peak, hold, r) => {
    gn.gain.cancelScheduledValues(t); gn.gain.setValueAtTime(MIN, t); gn.gain.exponentialRampToValueAtTime(Math.max(peak, MIN * 2), t + a);
    gn.gain.setValueAtTime(Math.max(peak, MIN * 2), t + a + hold); gn.gain.exponentialRampToValueAtTime(MIN, t + a + hold + r);
  };
  function osc(type, f, t, dur, detune) {
    const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (detune) o.detune.value = detune;
    o.start(t); o.stop(t + dur); return o;
  }
  function noiseSrc(t, dur) { const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; s.start(t, Math.random() * 1.5); s.stop(t + dur); return s; }
  function sendRev(node, amt) { const s = ctx.createGain(); s.gain.value = amt * (settings.sfx || 0.5); node.connect(s); s.connect(reverbIn); }

  /* ---------------------------------------------------------------- instruments (all take a destination node) */
  function pad(notes, t, dur, vol, dest, o) {
    o = o || {};
    const gn = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.cut || 900; f.Q.value = 0.4;
    env(gn, t, Math.min(0.9, dur * 0.35), vol, Math.max(0, dur - 1.2), 1.1);
    f.connect(gn); gn.connect(dest);
    notes.forEach((n) => { [-7, 7].forEach((d) => { const os = osc(o.type || 'sawtooth', hz(n + (o.oct || 0) * 12), t, dur + 2.2, d); os.connect(f); }); });
  }
  function pluck(f, t, dur, vol, dest, o) {
    o = o || {};
    const os = osc(o.type || 'triangle', f, t, dur + 0.1), flt = ctx.createBiquadFilter(), gn = ctx.createGain();
    flt.type = 'lowpass'; flt.frequency.setValueAtTime(Math.min(f * (o.bright || 7), 9000), t); flt.frequency.exponentialRampToValueAtTime(Math.max(f * 1.4, 200), t + dur);
    env(gn, t, 0.006, vol, 0, dur);
    os.connect(flt); flt.connect(gn); gn.connect(dest);
    if (o.body) { const o2 = osc('sine', f * 2, t, dur + 0.1), g2 = ctx.createGain(); env(g2, t, 0.006, vol * 0.4, 0, dur * 0.7); o2.connect(g2); g2.connect(dest); }
  }
  function bass(f, t, dur, vol, dest, o) {
    o = o || {};
    const a = osc('sine', f, t, dur + 0.15), b = osc(o.type || 'triangle', f * 2, t, dur + 0.15), gn = ctx.createGain(), flt = ctx.createBiquadFilter(), gb = ctx.createGain();
    flt.type = 'lowpass'; flt.frequency.value = o.cut || 420; gb.gain.value = 0.35;
    env(gn, t, 0.015, vol, Math.max(0, dur - 0.08), 0.12);
    a.connect(gn); b.connect(gb); gb.connect(flt); flt.connect(gn); gn.connect(dest);
  }
  function lead(f, t, dur, vol, dest, inst) {
    const gn = ctx.createGain(), flt = ctx.createBiquadFilter(), lfo = osc('sine', inst === 'flute' ? 5 : 5.5, t, dur + 0.5), lg = ctx.createGain();
    let type = 'sine', a = 0.04, cutA = 2400, cutB = 1600;
    if (inst === 'brass') { type = 'sawtooth'; a = 0.05; cutA = 2600; cutB = 1100; }
    if (inst === 'lute') { type = 'triangle'; a = 0.005; }
    if (inst === 'bell') { type = 'sine'; a = 0.004; }
    const os = osc(type, f, t, dur + 0.5);
    lg.gain.value = f * 0.006; lfo.connect(lg); lg.connect(os.frequency);
    flt.type = 'lowpass'; flt.frequency.setValueAtTime(cutA, t); flt.frequency.exponentialRampToValueAtTime(cutB, t + dur);
    if (inst === 'bell') { env(gn, t, a, vol, 0, dur * 1.8 + 0.4); const o2 = osc('sine', f * 2.76, t, dur * 1.8 + 0.5), g2 = ctx.createGain(); env(g2, t, a, vol * 0.25, 0, dur); o2.connect(g2); g2.connect(dest); }
    else if (inst === 'lute') env(gn, t, a, vol, 0, Math.max(dur, 0.25));
    else env(gn, t, a, vol, Math.max(0, dur - 0.15), 0.25);
    os.connect(flt); flt.connect(gn); gn.connect(dest);
  }
  function kick(t, vol, dest) {
    const o = osc('sine', 150, t, 0.35), gn = ctx.createGain();
    o.frequency.exponentialRampToValueAtTime(42, t + 0.14); env(gn, t, 0.002, vol, 0.02, 0.24); o.connect(gn); gn.connect(dest);
  }
  function snare(t, vol, dest) {
    const n = noiseSrc(t, 0.3), f = ctx.createBiquadFilter(), gn = ctx.createGain();
    f.type = 'bandpass'; f.frequency.value = 1900; f.Q.value = 0.7; env(gn, t, 0.002, vol, 0.01, 0.17); n.connect(f); f.connect(gn); gn.connect(dest);
    const o = osc('triangle', 190, t, 0.2), g2 = ctx.createGain(); env(g2, t, 0.002, vol * 0.5, 0, 0.1); o.connect(g2); g2.connect(dest);
  }
  function hat(t, vol, dest, open) {
    const n = noiseSrc(t, 0.2), f = ctx.createBiquadFilter(), gn = ctx.createGain();
    f.type = 'highpass'; f.frequency.value = 7000; env(gn, t, 0.001, vol, 0, open ? 0.12 : 0.035); n.connect(f); f.connect(gn); gn.connect(dest);
  }
  function tom(t, f0, vol, dest) {
    const o = osc('sine', f0, t, 0.5), gn = ctx.createGain(); o.frequency.exponentialRampToValueAtTime(f0 * 0.55, t + 0.25); env(gn, t, 0.003, vol, 0.03, 0.3); o.connect(gn); gn.connect(dest);
  }

  /* ---------------------------------------------------------------- music definitions */
  const DRUMS = {
    heart: { kick: 'x..x............', vol: 0.5 },
    folk: { kick: 'x.......x.......', snare: '....x.......x...', hat: '..x...x...x...x.', vol: 0.4 },
    march: { kick: 'x.......x.......', snare: '....x.......x...', hat: 'x...x...x...x...', vol: 0.35 },
    combat: { kick: 'x..x..x...x.x...', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', tom: '..............x.', vol: 0.7 },
    boss: { kick: 'x.x.x...x.x.x.x.', snare: '....x.......x..x', hat: 'xxxxxxxxxxxxxxxx', tom: 'x..x..x.......xx', vol: 0.8 },
  };
  const TRACKS = {
    explore: { bpm: 76, key: 'D', scale: 'dorian', prog: ['Dm', 'Bb', 'C', 'Am', 'Dm', 'Gm', 'C', 'Dm'], pad: { type: 'triangle', vol: 0.07, cut: 1100 }, arp: { pat: [0, 1, 2, 1, 2, 1], every: 2, vol: 0.045, oct: 1, bright: 6 }, bass: { kind: 'root', vol: 0.16 }, mel: { inst: 'flute', vol: 0.05, density: 0.3, oct: 1, seed: 3 } },
    tavern: { bpm: 112, key: 'G', scale: 'mixolydian', prog: ['G', 'C', 'G', 'D', 'Em', 'C', 'D', 'G'], pad: { type: 'triangle', vol: 0.03, cut: 800 }, arp: { pat: [0, 2, 1, 2], every: 2, vol: 0.07, oct: 1, type: 'triangle', bright: 9, body: true }, bass: { kind: 'walk', vol: 0.2 }, mel: { inst: 'lute', vol: 0.09, density: 0.55, oct: 1, seed: 7 }, drums: 'folk' },
    tension: { bpm: 62, key: 'A', scale: 'minor', prog: ['Am', 'Am', 'F', 'Em', 'Am', 'Bb', 'Am', 'Am'], pad: { type: 'sawtooth', vol: 0.05, cut: 520 }, arp: { pat: [0, 0, 1], every: 4, vol: 0.05, oct: 1, bright: 4 }, bass: { kind: 'drone', vol: 0.2 }, mel: { inst: 'bell', vol: 0.06, density: 0.14, oct: 2, seed: 11 }, drums: 'heart' },
    combat: { bpm: 148, key: 'E', scale: 'minor', prog: ['Em', 'C', 'D', 'Em', 'Em', 'C', 'Bm', 'D'], pad: { type: 'sawtooth', vol: 0.04, cut: 1300 }, stab: { vol: 0.05, steps: [0, 6, 10] }, bass: { kind: 'eighths', vol: 0.22 }, mel: { inst: 'brass', vol: 0.06, density: 0.5, oct: 0, seed: 5 }, drums: 'combat' },
    boss: { bpm: 156, key: 'D', scale: 'harmonic', prog: ['Dm', 'Bb', 'Gm', 'A', 'Dm', 'Bb', 'C', 'A'], pad: { type: 'sawtooth', vol: 0.06, cut: 1500 }, stab: { vol: 0.06, steps: [0, 3, 6, 10, 12] }, bass: { kind: 'octaves', vol: 0.24 }, mel: { inst: 'brass', vol: 0.075, density: 0.4, oct: 0, seed: 9 }, drums: 'boss' },
    sad: { bpm: 56, key: 'A', scale: 'minor', prog: ['Am', 'F', 'C', 'G', 'Am', 'F', 'E', 'Am'], pad: { type: 'triangle', vol: 0.08, cut: 900 }, arp: { pat: [0, 1, 2, 1], every: 4, vol: 0.05, oct: 1, bright: 5, body: true }, bass: { kind: 'root', vol: 0.12 }, mel: { inst: 'bell', vol: 0.07, density: 0.22, oct: 1, seed: 2 } },
    victory: { bpm: 104, key: 'C', scale: 'major', prog: ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'C'], pad: { type: 'triangle', vol: 0.07, cut: 1800 }, arp: { pat: [0, 1, 2, 1], every: 2, vol: 0.05, oct: 1, bright: 8 }, bass: { kind: 'walk', vol: 0.18 }, mel: { inst: 'brass', vol: 0.06, density: 0.45, oct: 1, seed: 4 }, drums: 'march' },
  };
  const BARS_PER_CHORD = 1;

  function genMelody(def) {
    const r = rng(def.mel.seed), sc = SCALES[def.scale], key = NOTE[def.key];
    const base = 60 + key - (key > 6 ? 12 : 0) + def.mel.oct * 12 - 12;
    const pool = []; for (let o = 0; o < 3; o++) sc.forEach((i) => pool.push(base + o * 12 + i));
    const spb = 16, bars = def.prog.length * BARS_PER_CHORD, out = new Array(bars * spb).fill(null);
    let idx = 7;
    const barPattern = [];
    for (let b = 0; b < bars; b++) {
      const ch = chord(def.prog[Math.floor(b / BARS_PER_CHORD) % def.prog.length]), pcs = new Set(ch.notes.map((n) => n % 12));
      let pat;
      if (b % 4 === 2 && barPattern[b - 2]) pat = barPattern[b - 2].map((x) => (x ? { ...x } : x)); // motif returns
      else {
        pat = new Array(spb).fill(null);
        for (let s = 0; s < spb; s += 2) {
          const strong = s % 8 === 0, p = def.mel.density * (strong ? 1.7 : s % 4 === 0 ? 1.05 : 0.7);
          if (r() < p) {
            const step = [-2, -1, -1, 0, 1, 1, 2, 3][Math.floor(r() * 8)];
            idx = Math.max(2, Math.min(pool.length - 3, idx + step));
            if (strong) { let k = 0; while (!pcs.has(pool[idx] % 12) && k++ < 4) idx += r() < 0.5 ? 1 : -1; idx = Math.max(2, Math.min(pool.length - 3, idx)); }
            pat[s] = { n: pool[idx], len: strong ? 4 : 2 + Math.floor(r() * 2) };
          }
        }
      }
      barPattern[b] = pat;
      pat.forEach((x, s) => { out[b * spb + s] = x; });
    }
    return out;
  }

  function makeTrack(def, startGain) {
    const out = ctx.createGain(); out.gain.value = startGain; out.connect(musicBus);
    const stepDur = 60 / def.bpm / 4, spb = 16, totalSteps = def.prog.length * BARS_PER_CHORD * spb;
    const mel = def.mel ? genMelody(def) : null, drums = def.drums ? DRUMS[def.drums] : null;
    const tr = { out, def, step: 0, next: ctx.currentTime + 0.06, timer: null, audio: null };
    function play(step, t) {
      const loop = step % totalSteps, bar = Math.floor(loop / spb), i = loop % spb;
      const ch = chord(def.prog[Math.floor(bar / BARS_PER_CHORD) % def.prog.length]);
      if (i === 0) {
        if (def.pad) pad(ch.notes, t, stepDur * spb * 0.98, def.pad.vol, out, def.pad);
        if (def.bass && def.bass.kind === 'drone') bass(hz(ch.root - 12 + (def.key === 'A' ? 0 : 0)), t, stepDur * spb, def.bass.vol, out, { cut: 200 });
      }
      if (def.bass) {
        const b = def.bass;
        if (b.kind === 'root' && (i === 0 || i === 8)) bass(hz(ch.root - 12), t, stepDur * 8, b.vol, out);
        else if (b.kind === 'walk' && i % 4 === 0) bass(hz(ch.root - 12 + (i % 8 === 4 ? 7 : 0)), t, stepDur * 3.5, b.vol, out);
        else if (b.kind === 'eighths' && i % 2 === 0) bass(hz(ch.root - 12 + (i % 8 === 6 ? 7 : 0)), t, stepDur * 1.7, b.vol, out, { cut: 520 });
        else if (b.kind === 'octaves' && i % 2 === 0) bass(hz(ch.root - 12 + (i % 4 === 2 ? 12 : 0)), t, stepDur * 1.7, b.vol, out, { cut: 600, type: 'sawtooth' });
      }
      if (def.arp && i % def.arp.every === 0) {
        const k = def.arp.pat[(i / def.arp.every + bar) % def.arp.pat.length | 0], n = ch.notes[k % ch.notes.length] + 12 * (def.arp.oct || 0);
        pluck(hz(n), t, stepDur * def.arp.every * 1.6, def.arp.vol, out, def.arp);
      }
      if (def.stab && def.stab.steps.includes(i)) ch.notes.forEach((n) => pluck(hz(n + 12), t, stepDur * 1.5, def.stab.vol, out, { type: 'sawtooth', bright: 3 }));
      if (mel && mel[loop]) { const m = mel[loop]; lead(hz(m.n), t, m.len * stepDur * 0.95, def.mel.vol, out, def.mel.inst); }
      if (drums) {
        const v = drums.vol;
        if (drums.kick && drums.kick[i] === 'x') kick(t, 0.9 * v, out);
        if (drums.snare && drums.snare[i] === 'x') snare(t, 0.55 * v, out);
        if (drums.hat && drums.hat[i] === 'x') hat(t, 0.16 * v * (i % 4 === 0 ? 1.3 : 0.8), out, false);
        if (drums.tom && drums.tom[i] === 'x' && bar % 2 === 1) tom(t, 90 + (i % 5) * 25, 0.8 * v, out);
      }
    }
    tr.advance = (until) => { while (tr.next < until) { try { play(tr.step, tr.next); } catch (e) { /* never let one bad note stop the music */ } tr.next += stepDur; tr.step++; } };
    tr.start = () => { tr.timer = setInterval(() => { if (ctx) tr.advance(ctx.currentTime + 0.35); }, 80); };
    tr.stop = () => { if (tr.timer) clearInterval(tr.timer); tr.timer = null; };
    return tr;
  }

  /* ---------------------------------------------------------------- music control (cross-fade, with optional file override) */
  const FADE = 2.2;
  function fadeOutAndKill(tr, secs) {
    if (!tr) return;
    if (tr.audio) { const a = tr.audio, step = a.volume / 20; const iv = setInterval(() => { a.volume = Math.max(0, a.volume - step); if (a.volume <= 0.001) { clearInterval(iv); a.pause(); } }, secs * 50); return; }
    const t = ctx.currentTime; tr.out.gain.cancelScheduledValues(t); tr.out.gain.setValueAtTime(tr.out.gain.value, t); tr.out.gain.linearRampToValueAtTime(0, t + secs);
    setTimeout(() => { tr.stop(); try { tr.out.disconnect(); } catch (e) { /* already gone */ } }, secs * 1000 + 600);
  }
  A.music = (name) => {
    if (!ctx || name === curMusicName) return;
    if (!TRACKS[name] && !(fileMap().music || {})[name]) return;
    const old = curMusic; curMusicName = name;
    const file = (fileMap().music || {})[name];
    if (file && !failedFile['m:' + name]) {
      try {
        const a = new Audio(file); a.loop = true; a.volume = 0;
        const tr = { audio: a }; curMusic = tr;
        a.addEventListener('error', () => { failedFile['m:' + name] = true; if (curMusic === tr) { curMusicName = null; A.music(name); } });
        a.play().then(() => { const target = settings.mute ? 0 : settings.music * 0.8; const iv = setInterval(() => { a.volume = Math.min(target, a.volume + target / 20); if (a.volume >= target - 0.001) clearInterval(iv); }, FADE * 50); }).catch(() => { failedFile['m:' + name] = true; if (curMusic === tr) { curMusicName = null; A.music(name); } });
        fadeOutAndKill(old, FADE); return;
      } catch (e) { failedFile['m:' + name] = true; }
    }
    const tr = makeTrack(TRACKS[name], 0.0001);
    tr.out.gain.setValueAtTime(0.0001, ctx.currentTime); tr.out.gain.linearRampToValueAtTime(1, ctx.currentTime + FADE);
    tr.start(); curMusic = tr;
    fadeOutAndKill(old, FADE);
  };
  A.stopMusic = () => { if (curMusic) fadeOutAndKill(curMusic, 1); curMusic = null; curMusicName = null; };

  /* ---------------------------------------------------------------- ambience (noise beds + random events) */
  const AMB_FOR_BG = { forest: 'forest', tavern: 'hearth', village: 'night', dungeon: 'cave', mountains: 'wind', castle: 'wind', city: 'night', lair: 'inferno', siege: 'inferno', blizzard: 'wind', manor: 'hearth' };
  function makeAmb(kind) {
    const out = ctx.createGain(); out.gain.value = 0.0001; out.connect(ambBus);
    const bed = (type, f, q, vol) => { const n = noiseSrc(ctx.currentTime, 3600), fl = ctx.createBiquadFilter(), gn = ctx.createGain(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; gn.gain.value = vol; n.connect(fl); fl.connect(gn); gn.connect(out); return { fl, gn }; };
    const lfo = (target, rate, depth) => { const o = ctx.createOscillator(), gn = ctx.createGain(); o.frequency.value = rate; gn.gain.value = depth; o.connect(gn); gn.connect(target); o.start(); return o; };
    const stoppers = []; let timer = null;
    const ev = (fn, minMs, maxMs) => { const loop = () => { if (!ctx) return; try { fn(); } catch (e) { /* ignore */ } timer = setTimeout(loop, minMs + Math.random() * (maxMs - minMs)); }; timer = setTimeout(loop, minMs); };
    if (kind === 'wind') { const b = bed('bandpass', 500, 0.6, 0.5); stoppers.push(lfo(b.fl.frequency, 0.07, 260), lfo(b.gn.gain, 0.11, 0.25)); }
    if (kind === 'forest') { const b = bed('bandpass', 700, 0.5, 0.18); stoppers.push(lfo(b.fl.frequency, 0.05, 180)); ev(() => { const t = ctx.currentTime, f = 3000 + Math.random() * 600; for (let i = 0; i < 3; i++) { const o = osc('sine', f, t + i * 0.09, 0.06), gn = ctx.createGain(); env(gn, t + i * 0.09, 0.005, 0.03, 0.02, 0.04); o.connect(gn); gn.connect(out); } }, 1500, 4500); }
    if (kind === 'night') { const b = bed('bandpass', 380, 0.5, 0.22); stoppers.push(lfo(b.fl.frequency, 0.04, 100)); ev(() => { const t = ctx.currentTime, f = 3300 + Math.random() * 500; for (let i = 0; i < 4; i++) { const o = osc('sine', f, t + i * 0.08, 0.05), gn = ctx.createGain(); env(gn, t + i * 0.08, 0.004, 0.02, 0.015, 0.03); o.connect(gn); gn.connect(out); } }, 2500, 6000); }
    if (kind === 'hearth') { bed('lowpass', 260, 0.7, 0.35); ev(() => { const t = ctx.currentTime, n = 1 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) { const s = noiseSrc(t + i * 0.03, 0.06), f = ctx.createBiquadFilter(), gn = ctx.createGain(); f.type = 'highpass'; f.frequency.value = 2500 + Math.random() * 2500; env(gn, t + i * 0.03, 0.001, 0.12, 0, 0.03); s.connect(f); f.connect(gn); gn.connect(out); } }, 150, 900); }
    if (kind === 'cave') { const b = bed('lowpass', 160, 0.8, 0.5); stoppers.push(lfo(b.gn.gain, 0.06, 0.15)); ev(() => { const t = ctx.currentTime, o = osc('sine', 1500 + Math.random() * 500, t, 0.12), gn = ctx.createGain(); o.frequency.exponentialRampToValueAtTime(700, t + 0.1); env(gn, t, 0.003, 0.06, 0, 0.1); o.connect(gn); gn.connect(out); gn.connect(reverbIn); }, 1800, 5200); }
    if (kind === 'inferno') { const b = bed('lowpass', 130, 0.9, 0.6); stoppers.push(lfo(b.gn.gain, 0.09, 0.2)); bed('bandpass', 900, 0.4, 0.06); ev(() => { const t = ctx.currentTime, s = noiseSrc(t, 0.08), f = ctx.createBiquadFilter(), gn = ctx.createGain(); f.type = 'highpass'; f.frequency.value = 2000; env(gn, t, 0.001, 0.15, 0, 0.05); s.connect(f); f.connect(gn); gn.connect(out); }, 120, 700); }
    return { out, stop() { if (timer) clearTimeout(timer); timer = null; stoppers.forEach((o) => { try { o.stop(); } catch (e) { /* ok */ } }); } };
  }
  A.ambience = (bg) => {
    const kind = AMB_FOR_BG[bg];
    if (!ctx || !kind || kind === curAmbName) return;
    const old = curAmb; curAmbName = kind;
    const a = makeAmb(kind); a.out.gain.setValueAtTime(0.0001, ctx.currentTime); a.out.gain.linearRampToValueAtTime(1, ctx.currentTime + 2.5);
    curAmb = a;
    if (old) { const t = ctx.currentTime; old.out.gain.setValueAtTime(old.out.gain.value, t); old.out.gain.linearRampToValueAtTime(0, t + 2.5); setTimeout(() => { old.stop(); try { old.out.disconnect(); } catch (e) { /* gone */ } }, 3200); }
  };

  /* ---------------------------------------------------------------- SFX */
  function noiseBurst(o) {
    const t = o.t, n = noiseSrc(t, o.dur + 0.1), f = ctx.createBiquadFilter(), gn = ctx.createGain();
    f.type = o.type; f.frequency.setValueAtTime(o.f0, t); if (o.f1 && o.f1 !== o.f0) f.frequency.exponentialRampToValueAtTime(o.f1, t + o.dur); f.Q.value = o.q || 0.7;
    env(gn, t, o.attack || 0.004, o.vol, 0, o.dur); n.connect(f); f.connect(gn); gn.connect(sfxBus); if (o.rev) sendRev(gn, o.rev);
  }
  function tone(o) {
    const t = o.t, os = osc(o.type, o.f0, t, o.dur + 0.1), gn = ctx.createGain();
    if (o.f1 && o.f1 !== o.f0) os.frequency.exponentialRampToValueAtTime(o.f1, t + o.dur);
    env(gn, t, o.attack || 0.003, o.vol, o.hold || 0, o.dur);
    if (o.cut) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.cut; os.connect(f); f.connect(gn); } else os.connect(gn);
    gn.connect(sfxBus); if (o.rev) sendRev(gn, o.rev);
  }
  const SFX = {
    click: (t) => { tone({ t, dur: 0.08, type: 'triangle', f0: 720, f1: 980, vol: 0.5 }); },
    hit: (t) => { tone({ t, dur: 0.2, type: 'sine', f0: 170, f1: 48, vol: 0.55 }); noiseBurst({ t, dur: 0.12, type: 'lowpass', f0: 1500, f1: 300, vol: 0.3 }); },
    clash: (t) => { noiseBurst({ t, dur: 0.3, type: 'highpass', f0: 3500, vol: 0.18 }); [1760, 2637, 3951].forEach((f, i) => tone({ t, dur: 0.42 - i * 0.1, type: 'square', f0: f, f1: f * 0.996, vol: 0.035, cut: 5200, rev: 0.4 })); tone({ t, dur: 0.12, type: 'sine', f0: 140, f1: 70, vol: 0.3 }); },
    crit: (t) => { SFX.hit(t); SFX.clash(t + 0.03); },
    miss: (t) => { noiseBurst({ t, dur: 0.26, type: 'bandpass', f0: 500, f1: 1800, q: 1.2, vol: 1.6, attack: 0.05 }); },
    whoosh: (t) => { noiseBurst({ t, dur: 0.34, type: 'bandpass', f0: 300, f1: 2200, q: 1, vol: 1.5, attack: 0.1 }); },
    spell: (t) => { noiseBurst({ t, dur: 0.7, type: 'bandpass', f0: 300, f1: 3200, q: 1.5, vol: 1.2, attack: 0.15, rev: 0.5 }); [880, 1175, 1568, 2093].forEach((f, i) => tone({ t: t + 0.06 * i, dur: 0.5, type: 'sine', f0: f, f1: f * 1.01, vol: 0.12, rev: 0.6 })); },
    heal: (t) => { [523, 659, 784, 1047].forEach((f, i) => tone({ t: t + i * 0.09, dur: 0.55, type: 'sine', f0: f, vol: 0.14, rev: 0.7 })); },
    arrow: (t) => { noiseBurst({ t, dur: 0.18, type: 'bandpass', f0: 2500, f1: 900, q: 1.5, vol: 1.2 }); tone({ t: t + 0.15, dur: 0.1, type: 'triangle', f0: 260, f1: 130, vol: 0.3 }); },
    steps: (t) => { for (let i = 0; i < 4; i++) noiseBurst({ t: t + i * 0.26, dur: 0.08, type: 'lowpass', f0: 600, f1: 200, vol: 0.9 }); },
    creak: (t) => { const os = osc('sawtooth', 85, t, 1.0), f = ctx.createBiquadFilter(), gn = ctx.createGain(), lf = osc('sine', 9, t, 1.0), lg = ctx.createGain(); os.frequency.linearRampToValueAtTime(58, t + 0.9); lg.gain.value = 6; lf.connect(lg); lg.connect(os.frequency); f.type = 'bandpass'; f.frequency.value = 600; f.Q.value = 3; env(gn, t, 0.15, 0.45, 0.5, 0.3); os.connect(f); f.connect(gn); gn.connect(sfxBus); },
    door: (t) => { SFX.creak(t); tone({ t: t + 0.85, dur: 0.25, type: 'sine', f0: 110, f1: 50, vol: 0.5 }); noiseBurst({ t: t + 0.85, dur: 0.15, type: 'lowpass', f0: 800, f1: 200, vol: 0.2 }); },
    crowd: (t) => { noiseBurst({ t, dur: 1.2, type: 'bandpass', f0: 700, f1: 1100, q: 0.7, vol: 1.1, attack: 0.35 }); },
    roar: (t) => { [70, 74].forEach((f) => { const os = osc('sawtooth', f, t, 1.7), fl = ctx.createBiquadFilter(), gn = ctx.createGain(), lf = osc('sine', 24, t, 1.7), lg = ctx.createGain(); os.frequency.exponentialRampToValueAtTime(42, t + 1.5); lg.gain.value = 8; lf.connect(lg); lg.connect(os.frequency); fl.type = 'lowpass'; fl.frequency.value = 340; env(gn, t, 0.12, 0.22, 0.9, 0.6); os.connect(fl); fl.connect(gn); gn.connect(sfxBus); }); noiseBurst({ t, dur: 1.4, type: 'lowpass', f0: 600, f1: 200, vol: 0.28, attack: 0.1, rev: 0.4 }); },
    sting: (t) => { [523, 659, 784, 1047].forEach((f, i) => tone({ t: t + i * 0.1, dur: 0.7, type: 'triangle', f0: f, vol: 0.14, rev: 0.7 })); tone({ t: t + 0.4, dur: 1.2, type: 'sine', f0: 1568, vol: 0.06, rev: 0.9 }); },
    victory: (t) => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone({ t: t + i * 0.13, dur: 0.6, type: 'sawtooth', f0: f, vol: 0.2, cut: 2600, rev: 0.5 })); },
    defeat: (t) => { [440, 415, 370, 330].forEach((f, i) => tone({ t: t + i * 0.24, dur: 0.6, type: 'triangle', f0: f, f1: f * 0.98, vol: 0.26, rev: 0.6 })); },
    drip: (t) => { tone({ t, dur: 0.1, type: 'sine', f0: 1400, f1: 700, vol: 0.4, rev: 0.8 }); },
    bell: (t) => { [1, 2.76, 5.4].forEach((m, i) => tone({ t, dur: 1.8 - i * 0.4, type: 'sine', f0: 440 * m, vol: 0.22 / (i + 1), rev: 0.8 })); },
    pickup: (t) => { tone({ t, dur: 0.25, type: 'sine', f0: 880, vol: 0.3, rev: 0.5 }); tone({ t: t + 0.09, dur: 0.35, type: 'sine', f0: 1320, vol: 0.3, rev: 0.6 }); },
  };
  A.sfxNames = Object.keys(SFX);
  A.sfx = (name) => {
    if (!ctx || settings.mute || !SFX[name]) return;
    const file = (fileMap().sfx || {})[name];
    if (file && !failedFile['s:' + name]) {
      try { const a = new Audio(file); a.volume = settings.sfx; a.addEventListener('error', () => { failedFile['s:' + name] = true; }); a.play().catch(() => { failedFile['s:' + name] = true; }); return; } catch (e) { failedFile['s:' + name] = true; }
    }
    try { SFX[name](ctx.currentTime + 0.005); } catch (e) { /* a broken SFX must never break the game */ }
  };

  /* ---------------------------------------------------------------- offline rendering (used by tools/browser-test.js to sanity-check levels) */
  function stats(buf) {
    let peak = 0, sum = 0, n = 0, nan = false;
    for (let c = 0; c < buf.numberOfChannels; c++) { const d = buf.getChannelData(c); for (let i = 0; i < d.length; i++) { const v = d[i]; if (v !== v || !isFinite(v)) { nan = true; continue; } const a = Math.abs(v); if (a > peak) peak = a; sum += v * v; n++; } }
    return { peak: +peak.toFixed(3), rms: +Math.sqrt(sum / Math.max(n, 1)).toFixed(4), nan };
  }
  A.__render = async (kind, name, secs) => {
    const sr = 44100, off = new OfflineAudioContext(2, Math.floor(sr * secs), sr);
    const saved = { ctx, master, musicBus, sfxBus, ambBus, reverbIn, noiseBuf, comp };
    try {
      buildGraph(off);
      if (kind === 'music') { const tr = makeTrack(TRACKS[name], 1); tr.advance(secs); }
      else if (kind === 'sfx') SFX[name](0.01);
      const buf = await off.startRendering();
      return Object.assign(stats(buf), { name });
    } finally { ({ ctx, master, musicBus, sfxBus, ambBus, reverbIn, noiseBuf, comp } = saved); }
  };
  A.trackNames = Object.keys(TRACKS);
  A.ambienceForBg = (bg) => AMB_FOR_BG[bg];
})(typeof window !== 'undefined' ? window : globalThis);
