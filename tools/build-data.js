#!/usr/bin/env node
/* Vygeneruje data/materials.json, data/profiles.json a data/standards.json
   z vestavěných modulů js/data/*.js (výchozí publikovaná data).
   Použití:  node tools/build-data.js
   Pozn.: přepíše soubory – lokální admin úpravy nejprve exportujte a slučte. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = path.join(__dirname, '..');
global.window = global;
['js/core/data.js', 'js/data/materials-lib.js', 'js/data/profiles-lib.js', 'js/data/standards-lib.js'].forEach((f) =>
  vm.runInThisContext(fs.readFileSync(path.join(R, f), 'utf8'), { filename: f }));
const F = global.SK.fallback;
const out = (f, o) => { fs.writeFileSync(path.join(R, 'data', f), JSON.stringify(Object.assign({ version: 1, generated: new Date().toISOString().slice(0, 10) }, o), null, 1) + '\n'); console.log('data/' + f); };
out('materials.json', { materials: F.materials.materials, removed: [] });
out('profiles.json', { series: F.profiles.series, removed: [] });
out('standards.json', { tables: F.standards.tables, removed: [] });
