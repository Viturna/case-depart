'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { enLigne, SORTIE, mascotte, SORTIE_KAZ } = require('../scripts/build-enligne.js');
const { CARNETS, construit } = require('../scripts/build-pdf.js');

const carnets = enLigne();

test('carnet en ligne — le fichier du site est à jour (sinon : npm run build:enligne)', () => {
  assert.deepEqual(JSON.parse(fs.readFileSync(SORTIE, 'utf8')), JSON.parse(JSON.stringify(carnets)));
  assert.deepEqual(JSON.parse(fs.readFileSync(SORTIE_KAZ, 'utf8')), mascotte());
});

test('carnet en ligne — toutes les grilles et toutes les pauses du PDF, dans le même ordre', () => {
  for (const [slug, etapes] of Object.entries(carnets)) {
    const pdf = construit(CARNETS.find((c) => c.slug === slug));
    assert.deepEqual(etapes.filter((e) => e.type === 'grille').map((e) => e.label), pdf.corrections.map((g) => g.label), slug);
    assert.deepEqual(etapes.filter((e) => e.type !== 'grille').map((e) => e.type), pdf.sections.filter((s) => !s.grids).map((s) => s.kind), slug);
    assert.equal(new Set(etapes.map((e) => e.id || e.label)).size, etapes.length, slug);
    const defis = etapes.filter((e) => e.type === 'grille' && e.etoile === undefined).map((e) => e.defi);
    assert.equal(new Set(defis).size, defis.length, `${slug} : défi en double`);
    for (const e of etapes.filter((x) => x.type === 'tirage')) {
      const grille = etapes.find((x) => x.label === e.grille);
      assert.equal(grille.etoile, e.etoile);
      assert.ok(etapes.indexOf(grille) < etapes.indexOf(e));
    }
  }
});
