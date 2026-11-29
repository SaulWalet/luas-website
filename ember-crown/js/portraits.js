/* portraits.js — generated SVG emblems: one per class (tinted per character by a hash of their name) and simple enemy icons. */
(function (g) {
  'use strict';
  const RPG = g.RPG;
  const hex = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const toHex = (a) => '#' + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const shade = (c, k) => toHex(hex(c).map((v) => (k < 0 ? v * (1 + k) : v + (255 - v) * k)));
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  let uid = 0;

  /* emblem drawings on a 100x100 board; `c` is the light accent colour */
  const EMBLEM = {
    fighter: (c) => `<g stroke="${c}" stroke-linecap="round" fill="none"><path d="M30 74 L70 26 M70 74 L30 26" stroke-width="5"/><path d="M24 68 l12 8 M76 68 l-12 8 M24 32 l12 -8 M76 32 l-12 -8" stroke-width="4"/></g><path d="M50 24 L70 32 V50 C70 63 61 72 50 78 C39 72 30 63 30 50 V32 Z" fill="${c}" fill-opacity=".18" stroke="${c}" stroke-width="3"/><circle cx="50" cy="48" r="6" fill="${c}"/>`,
    rogue: (c) => `<g stroke="${c}" stroke-linecap="round" stroke-linejoin="round"><path d="M32 72 L66 30" stroke-width="3.5"/><path d="M68 72 L34 30" stroke-width="3.5"/></g><path d="M63 24 l9 -4 l-4 9 z M37 24 l-9 -4 l4 9 z" fill="${c}"/><path d="M26 56 L46 62 L50 54 L54 62 L74 56 L68 70 Q50 82 32 70 Z" fill="${c}" fill-opacity=".2" stroke="${c}" stroke-width="2.5"/><circle cx="41" cy="62" r="2.6" fill="${c}"/><circle cx="59" cy="62" r="2.6" fill="${c}"/>`,
    ranger: (c) => `<path d="M36 22 C64 36 64 64 36 78" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/><path d="M36 22 L36 78" stroke="${c}" stroke-width="1.5"/><path d="M28 50 L76 50" stroke="${c}" stroke-width="3" stroke-linecap="round"/><path d="M76 50 l-9 -6 v12 z" fill="${c}"/><path d="M30 50 l-6 -6 M30 50 l-6 6 M36 50 l-6 -6 M36 50 l-6 6" stroke="${c}" stroke-width="2"/><path d="M58 74 C70 66 78 70 80 78 C72 80 64 80 58 74 Z" fill="${c}" fill-opacity=".5"/>`,
    mage: (c) => `<path d="M62 22 A28 28 0 1 0 74 60 A22 22 0 1 1 62 22 Z" fill="${c}" fill-opacity=".18" stroke="${c}" stroke-width="2"/><path d="M50 18 L54 40 L76 42 L58 54 L64 76 L50 62 L36 76 L42 54 L24 42 L46 40 Z" fill="${c}" fill-opacity=".85"/><path d="M50 62 L50 86" stroke="${c}" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="48" r="5" fill="#fff" fill-opacity=".75"/>`,
    cleric: (c) => `<g stroke="${c}" stroke-width="3.5" stroke-linecap="round">${[...Array(12)].map((_, i) => { const a = (i / 12) * Math.PI * 2, x1 = 50 + Math.cos(a) * 20, y1 = 50 + Math.sin(a) * 20, x2 = 50 + Math.cos(a) * (i % 2 ? 31 : 36), y2 = 50 + Math.sin(a) * (i % 2 ? 31 : 36); return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}"/>`; }).join('')}</g><circle cx="50" cy="50" r="16" fill="${c}" fill-opacity=".25" stroke="${c}" stroke-width="3"/><path d="M50 40 V60 M41 48 H59" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`,
    bard: (c) => `<ellipse cx="42" cy="62" rx="17" ry="20" transform="rotate(-24 42 62)" fill="${c}" fill-opacity=".22" stroke="${c}" stroke-width="3"/><circle cx="40" cy="62" r="4.5" fill="${c}"/><path d="M52 46 L72 18" stroke="${c}" stroke-width="5" stroke-linecap="round"/><path d="M68 15 l8 -3 l4 8 l-8 3 z" fill="${c}"/><path d="M36 56 L52 70 M32 62 L48 76" stroke="${c}" stroke-width="1.4"/><path d="M76 52 v18 a5 4 0 1 1 -3 -4 v-14 l10 3 v-4 z" fill="${c}"/>`,
  };

  function emblem(cls, size, name) {
    const D = RPG.DATA, c = D.classes[cls]; if (!c) return '';
    const h = name ? (hash(name) % 40) - 20 : 0, id = 'pg' + ++uid;
    const base = toHex(hex(c.palette[0]).map((v, i) => v + (i === 0 ? h : i === 2 ? -h : 0)));
    const light = c.palette[1];
    return `<svg class="emblem" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="${c.name} emblem" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="${id}" cx="50%" cy="38%" r="75%"><stop offset="0" stop-color="${shade(base, 0.1)}"/><stop offset="1" stop-color="${shade(base, -0.65)}"/></radialGradient></defs><circle cx="50" cy="50" r="47" fill="url(#${id})" stroke="${light}" stroke-width="3"/><circle cx="50" cy="50" r="42" fill="none" stroke="${light}" stroke-opacity=".35" stroke-width="1"/>${EMBLEM[cls](light)}</svg>`;
  }

  const ENEMY = {
    bandit: (c) => `<path d="M20 78 Q22 28 50 22 Q78 28 80 78 Z" fill="#1c1218" stroke="${c}" stroke-width="2"/><path d="M30 54 H70 V70 Q50 80 30 70 Z" fill="#3a2a30"/><path d="M34 46 l12 3 M66 46 l-12 3" stroke="#ffb24a" stroke-width="4" stroke-linecap="round"/>`,
    duelist: (c) => `<path d="M18 40 Q50 26 82 40 Q50 36 18 40 Z" fill="#134a3a" stroke="${c}"/><path d="M60 36 Q86 10 90 36" fill="none" stroke="#e9d27a" stroke-width="3"/><circle cx="50" cy="56" r="22" fill="#e2c4a0"/><path d="M30 50 H70 V58 Q50 62 30 58 Z" fill="#171717"/><circle cx="41" cy="54" r="2.5" fill="#fff"/><circle cx="59" cy="54" r="2.5" fill="#fff"/><path d="M38 68 Q50 74 62 68" stroke="#4a2a1a" stroke-width="2.5" fill="none"/>`,
    skull: (c) => `<path d="M50 20 C28 20 22 40 28 58 L34 62 V76 H66 V62 L72 58 C78 40 72 20 50 20 Z" fill="#e6dcc6" stroke="${c}" stroke-width="2"/><ellipse cx="39" cy="46" rx="7" ry="9" fill="#150e10"/><ellipse cx="61" cy="46" rx="7" ry="9" fill="#150e10"/><path d="M50 54 l-4 9 h8 z" fill="#150e10"/><path d="M40 76 V66 M47 76 V66 M53 76 V66 M60 76 V66" stroke="#150e10" stroke-width="2"/>`,
    shade: (c) => `<path d="M26 80 V44 C26 22 74 22 74 44 V80 L66 72 L58 80 L50 72 L42 80 L34 72 Z" fill="#241a3a" fill-opacity=".92" stroke="${c}" stroke-width="2"/><ellipse cx="40" cy="46" rx="6" ry="9" fill="#9fe8ff"/><ellipse cx="60" cy="46" rx="6" ry="9" fill="#9fe8ff"/><ellipse cx="50" cy="62" rx="6" ry="4" fill="#0b0716"/>`,
    golem: (c) => `<rect x="24" y="22" width="52" height="56" rx="6" fill="#4a4a54" stroke="${c}" stroke-width="3"/><rect x="32" y="40" width="36" height="9" fill="#14141a"/><rect x="36" y="42" width="10" height="5" fill="#ffb347"/><rect x="54" y="42" width="10" height="5" fill="#ffb347"/><path d="M34 62 H66 M42 56 V72 M58 56 V72" stroke="#2c2c34" stroke-width="3"/><path d="M50 22 V32" stroke="#ffb347" stroke-width="3"/>`,
    knight: (c) => `<path d="M24 78 V40 Q24 18 50 18 Q76 18 76 40 V78 Z" fill="#8c93a6" stroke="${c}" stroke-width="2.5"/><rect x="32" y="40" width="36" height="6" fill="#121218"/><path d="M50 40 V72" stroke="#5a6070" stroke-width="3"/><path d="M50 18 Q62 4 74 14 Q66 20 58 24" fill="#b3202a"/>`,
    brute: (c) => `<path d="M18 80 L22 36 Q50 12 78 36 L82 80 Z" fill="#4a3030" stroke="${c}" stroke-width="2.5"/><path d="M22 34 L10 14 M78 34 L90 14" stroke="#d9d2c0" stroke-width="5" stroke-linecap="round"/><path d="M30 48 H70" stroke="#ff7a3a" stroke-width="5" stroke-linecap="round"/><path d="M36 70 L38 80 M64 70 L62 80" stroke="#d9d2c0" stroke-width="4" stroke-linecap="round"/>`,
    voss: (c) => `<path d="M22 84 Q20 30 50 22 Q80 30 78 84 Z" fill="#3a3a48" stroke="${c}" stroke-width="2"/><path d="M34 46 Q50 36 66 46 V74 Q50 84 34 74 Z" fill="#a8a8b8" fill-opacity=".85"/><path d="M40 52 l6 3 M60 52 l-6 3" stroke="#ff6b3a" stroke-width="3.5" stroke-linecap="round"/><path d="M30 26 L36 12 L44 24 L50 8 L56 24 L64 12 L70 26 Z" fill="#6a6a78" stroke="${c}"/>`,
    wolf: (c) => `<path d="M16 72 L24 32 L39 46 Q50 40 61 46 L76 32 L84 72 Q72 86 50 86 Q28 86 16 72Z" fill="#4e474c" stroke="${c}" stroke-width="2"/><path d="M33 60 l9 -6 M67 60 l-9 -6" stroke="#ffd25a" stroke-width="4.5" stroke-linecap="round"/><path d="M44 70 h12 M46 70 l1 6 M54 70 l-1 6" stroke="#ece4d2" stroke-width="2"/><path d="M47 64 h6 l-3 4z" fill="#120c0c"/>`,
    doctor: (c) => `<path d="M20 86 Q18 30 50 20 Q82 30 80 86Z" fill="#2a2a36" stroke="${c}" stroke-width="2"/><path d="M24 34 H76" stroke="#15151c" stroke-width="5"/><circle cx="40" cy="48" r="8" fill="#9fd8e8" stroke="#15151c" stroke-width="2"/><circle cx="60" cy="48" r="8" fill="#9fd8e8" stroke="#15151c" stroke-width="2"/><path d="M46 56 L50 84 L54 56 Z" fill="#cdbb98" stroke="#15151c"/>`,
    dragon: (c) => `<path d="M12 64 Q18 38 40 32 Q54 12 74 10 Q64 22 70 30 Q88 34 92 54 Q80 50 74 58 Q60 78 36 74 Q22 74 12 64 Z" fill="#6b1a12" stroke="${c}" stroke-width="2.5"/><path d="M50 26 L56 6 L60 24 M64 28 L74 8 L74 28" stroke="${c}" stroke-width="3" fill="#2a0a08"/><ellipse cx="58" cy="44" rx="6" ry="4" fill="#ffd25a"/><ellipse cx="58" cy="44" rx="1.6" ry="4" fill="#150808"/><path d="M80 56 l8 4 l-8 2 z M70 62 l8 6 l-9 -1 z" fill="#f2e2c0"/>`,
  };
  function enemy(icon, size) {
    const body = (ENEMY[icon] || ENEMY.bandit)('#d9a24a'), id = 'eg' + ++uid;
    return `<svg class="emblem enemy" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="enemy" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="${id}" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="#4a1f1a"/><stop offset="1" stop-color="#150808"/></radialGradient></defs><circle cx="50" cy="50" r="47" fill="url(#${id})" stroke="#b8453a" stroke-width="3"/>${body}</svg>`;
  }

  RPG.Portraits = { emblem, enemy, classes: Object.keys(EMBLEM), enemies: Object.keys(ENEMY) };
})(typeof window !== 'undefined' ? window : globalThis);
