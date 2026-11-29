/* main.js — boot. Everything else lives in the modules loaded before this file. */
(function (g) {
  'use strict';
  const start = () => { try { g.RPG.UI.init(); } catch (e) { g.document.body.insertAdjacentHTML('beforeend', '<pre style="position:fixed;inset:0;z-index:99;background:#120c08;color:#f0e2bd;padding:1rem;white-space:pre-wrap">The game failed to start:\n' + String(e && e.stack || e).replace(/</g, '&lt;') + '</pre>'); throw e; } };
  if (g.document.readyState === 'loading') g.document.addEventListener('DOMContentLoaded', start); else start();
})(window);
