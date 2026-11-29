/* core.js — namespace, RNG, template + condition engine. Loads in browser and Node. */
(function (g) {
  'use strict';
  const RPG = (g.RPG = g.RPG || {});

  /* ---------- RNG (replaceable so tests can seed it) ---------- */
  let rngFn = Math.random;
  RPG.setRng = (fn) => { rngFn = fn || Math.random; };
  RPG.seedRng = (seed) => {
    let a = seed >>> 0;
    rngFn = function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  RPG.rand = () => rngFn();
  RPG.rint = (a, b) => a + Math.floor(rngFn() * (b - a + 1));
  RPG.rrange = (r) => RPG.rint(r[0], r[1]);
  RPG.pick = (arr) => arr[Math.floor(rngFn() * arr.length)];
  RPG.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  RPG.cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
  RPG.escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- conditions: "a&b|c", "!x", handled by ctx.test(atom) ---------- */
  function evalCond(expr, ctx) {
    expr = (expr || '').trim();
    if (!expr) return true;
    return expr.split('|').some((orPart) =>
      orPart.split('&').every((atom) => {
        atom = atom.trim();
        let neg = false;
        if (atom[0] === '!') { neg = true; atom = atom.slice(1).trim(); }
        const r = ctx.test(atom);
        return neg ? !r : r;
      })
    );
  }
  function condAtoms(expr) {
    return (expr || '').split(/[|&]/).map((a) => a.trim().replace(/^!/, '')).filter(Boolean);
  }

  /* ---------- templates: {var} {if:cond}..{elif:cond}..{else}..{/if} ---------- */
  const TOKEN = /\{(\/if|else|(?:if|elif):[^{}]+|[A-Za-z_][\w.]*)\}/g;
  const cache = new Map();

  function parse(src) {
    if (cache.has(src)) return cache.get(src);
    const re = new RegExp(TOKEN.source, 'g');
    const root = [];
    let cur = root;
    const stack = []; // {node, parent}
    let last = 0, m;
    while ((m = re.exec(src))) {
      if (m.index > last) cur.push({ t: 'text', v: src.slice(last, m.index) });
      last = re.lastIndex;
      const tok = m[1];
      if (tok.startsWith('if:')) {
        const node = { t: 'if', br: [{ c: tok.slice(3).trim(), n: [] }] };
        cur.push(node);
        stack.push({ node, parent: cur });
        cur = node.br[0].n;
      } else if (tok.startsWith('elif:')) {
        const top = stack[stack.length - 1];
        if (!top) throw new Error('{elif} without {if} in: ' + src.slice(0, 60));
        if (top.node.br[top.node.br.length - 1].c === null) throw new Error('{elif} after {else} in: ' + src.slice(0, 60));
        const b = { c: tok.slice(5).trim(), n: [] };
        top.node.br.push(b);
        cur = b.n;
      } else if (tok === 'else') {
        const top = stack[stack.length - 1];
        if (!top) throw new Error('{else} without {if} in: ' + src.slice(0, 60));
        const b = { c: null, n: [] };
        top.node.br.push(b);
        cur = b.n;
      } else if (tok === '/if') {
        const top = stack.pop();
        if (!top) throw new Error('{/if} without {if} in: ' + src.slice(0, 60));
        cur = top.parent;
      } else {
        cur.push({ t: 'var', v: tok });
      }
    }
    if (last < src.length) cur.push({ t: 'text', v: src.slice(last) });
    if (stack.length) throw new Error('Unclosed {if} in: ' + src.slice(0, 60));
    cache.set(src, root);
    return root;
  }

  function run(nodes, ctx, miss) {
    let out = '';
    for (const n of nodes) {
      if (n.t === 'text') out += n.v;
      else if (n.t === 'var') {
        const v = ctx.v(n.v);
        if (v === undefined || v === null) { if (miss) miss.push(n.v); }
        else out += v;
      } else {
        for (const b of n.br) {
          if (b.c === null || evalCond(b.c, ctx)) { out += run(b.n, ctx, miss); break; }
        }
      }
    }
    return out;
  }

  RPG.template = {
    render(src, ctx, miss) {
      if (src === undefined || src === null) return '';
      return run(parse(String(src)), ctx, miss).replace(/[ \t]+\n/g, '\n').replace(/ {2,}/g, ' ');
    },
    check(src) { parse(String(src)); return true; },
    /** collect all vars and cond atoms in a template (for the validator) */
    scan(src) {
      const vars = [], conds = [];
      (function walk(nodes) {
        for (const n of nodes) {
          if (n.t === 'var') vars.push(n.v);
          else if (n.t === 'if') n.br.forEach((b) => { if (b.c) conds.push(b.c); walk(b.n); });
        }
      })(parse(String(src)));
      return { vars, conds };
    },
    evalCond,
    condAtoms,
  };

  /* ---------- tiny markup: **bold** *italic*; HTML-escaped first ---------- */
  RPG.markup = (s) =>
    RPG.escapeHtml(s)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>');

  /** strip things from user text that could confuse templates/markup */
  RPG.cleanText = (s, max) => String(s || '').replace(/[{}*_<>\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, max || 120);
})(typeof window !== 'undefined' ? window : globalThis);
