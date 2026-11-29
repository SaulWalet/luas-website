/* Loads the DOM-free game (core, data, intent, engine, story) into Node and returns the RPG namespace.
   Keep the story file list in sync with FILES in index.html. */
const path = require('path');
const root = path.join(__dirname, '..', 'js');
['core', 'data', 'intent', 'engine'].forEach((f) => require(path.join(root, f + '.js')));
['meta', 'ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6'].forEach((f) => require(path.join(root, 'story', f + '.js')));
module.exports = globalThis.RPG;
