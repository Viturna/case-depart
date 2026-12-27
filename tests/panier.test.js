'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

require.extensions['.ts'] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8').replace('@/data', '../data'), { compilerOptions: { module: 'commonjs', esModuleInterop: true } }).outputText, f);
const { sansDoublons } = require(path.join(__dirname, '..', 'lib', 'panier.ts'));
const slugs = (...s) => sansDoublons(s.map((slug) => ({ slug }))).map((i) => i.slug);

test('panier : un carnet déjà dans un lot n’est pas payé deux fois', () => {
  assert.deepEqual(slugs('carnet-saint-valentin', 'duo-saint-valentin'), ['duo-saint-valentin']);
  assert.deepEqual(slugs('duo-saint-valentin', 'tour-de-l-annee'), ['duo-saint-valentin']);
  assert.deepEqual(slugs('carnet-noel', 'duo-saint-valentin'), ['carnet-noel', 'duo-saint-valentin']);
  assert.deepEqual(slugs('carnet-saint-valentin', 'tour-de-l-annee'), ['carnet-saint-valentin', 'tour-de-l-annee']);
  assert.deepEqual(slugs('inconnu'), ['inconnu']);
});
