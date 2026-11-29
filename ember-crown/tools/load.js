/* Loads the DOM-free game (core, data, intent, engine, every story file) into Node and returns the RPG namespace.
   The file list is read from FILES in index.html, the one place that lists them (build-single.js and hosting-test.js read it too),
   so adding a story file there is all that is needed. UI/audio/visual files are skipped: they need a DOM. */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const m = html.match(/var FILES = (\[[\s\S]*?\]);/);
if (!m) throw new Error('FILES array not found in index.html');
const files = new Function('return ' + m[1])();
files.filter((f) => /^js\/(core|data|intent|engine)\.js$/.test(f) || f.startsWith('js/story/')).forEach((f) => require(path.join(ROOT, f)));
module.exports = globalThis.RPG;
