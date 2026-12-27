'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

// lib/ est en TypeScript : on le traduit à la volée.
require.extensions['.ts'] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: 'commonjs', target: 'es2022' } }).outputText, f);
const D = require(path.join(__dirname, '..', 'lib', 'duel.ts'));

function solutions(g) {
  const i = g.indexOf(0);
  if (i === -1) return 1;
  let n = 0;
  for (let v = 1; v <= 6 && n < 2; v++) {
    if (g.some((x, j) => x === v && (Math.floor(j / 6) === Math.floor(i / 6) || j % 6 === i % 6 || D.bloc(j) === D.bloc(i)))) continue;
    n += solutions(g.map((x, j) => (j === i ? v : x)));
  }
  return n;
}

test('duel : un an de grilles justes, uniques, toutes différentes et de taille proche', () => {
  const vues = new Set();
  for (let k = 0; k < 365; k++) {
    const jour = new Date(Date.UTC(2026, 11, 27 + k)).toISOString().slice(0, 10);
    const { puzzle, solution } = D.genere(jour);
    assert.equal(D.numero(jour), k + 1);
    for (let z = 0; z < 6; z++) {
      for (const zone of [(i) => Math.floor(i / 6), (i) => i % 6, D.bloc]) {
        assert.equal(new Set(solution.filter((_, i) => zone(i) === z)).size, 6);
      }
    }
    assert.ok(puzzle.every((v, i) => !v || v === solution[i]));
    assert.equal(solutions(puzzle), 1, jour);
    const donnees = puzzle.filter(Boolean).length;
    assert.ok(donnees >= 14 && donnees <= 16, `${jour} : ${donnees} données`);
    vues.add(puzzle.join(''));
  }
  assert.equal(vues.size, 365);
  assert.deepEqual(D.genere('2027-01-04'), D.genere('2027-01-04'));
});

test('duel : un lien trafiqué ne casse rien et n’ouvre pas une grille à venir', () => {
  const auj = D.aujourdhui();
  for (const p of [{}, { j: '2099-01-01', t: '10' }, { j: '2020-01-01', t: '10' }, { j: '2026-13-45' }, { j: ['a', 'b'] }]) {
    assert.deepEqual(D.litDefi(p), { jour: auj, defi: null });
  }
  // À minuit pile, Paris a une heure ou deux d'avance sur UTC.
  assert.equal(D.aujourdhui(new Date('2027-01-03T23:30:00Z')), '2027-01-04');
  assert.equal(D.veille('2027-01-01'), '2026-12-31');
});

test('duel : le motif montre le chemin, pas la solution', () => {
  const { puzzle } = D.genere('2027-01-04');
  const vides = puzzle.flatMap((v, i) => (v ? [] : [i]));
  const m = D.motif(puzzle, vides, [vides[0]]);
  assert.equal(m.split('\n').length, 6);
  assert.equal([...m.replace(/\n/g, '')].length, 36);
  assert.equal(m.match(/💥/gu).length, 1);
  assert.ok(!/\d/.test(m));
});
