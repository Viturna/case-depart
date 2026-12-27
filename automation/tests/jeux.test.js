/**
 * Tests des mini-jeux des Ravitaillements — Case Départ
 */

'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const Jeux = require('../src/jeux.js');
const catalog = require('../config/themes.json');

const themes = Object.values(catalog).filter((t) => t.slug !== 'multi-theme');

test('jeux — chaque affirmation et chaque anecdote a une source', () => {
  for (const theme of Object.values(catalog)) {
    const { quiz, anecdotes = [] } = theme.jeux;
    assert.equal(quiz.length, 6, theme.slug);
    const vrais = quiz.filter((q) => q.vrai).length;
    assert.ok(vrais >= 2 && vrais <= 4, `${theme.slug} : ni tout vrai, ni tout faux`);
    if (theme.slug !== 'multi-theme') assert.equal(anecdotes.length, 3, theme.slug);
    for (const fait of [...quiz, ...anecdotes]) assert.match(fait.source, /^https:\/\/\S+$/, JSON.stringify(fait));
  }
});

test('quatre familles — seize mots, une seule façon de les ranger', () => {
  for (const { slug, jeux } of themes) {
    const { mots } = Jeux.quatreFamilles(jeux.familles, slug);
    assert.equal(new Set(mots).size, 16, slug);
    assert.deepEqual(mots, Jeux.quatreFamilles(jeux.familles, slug).mots, 'même graine, même ordre');
  }
  const [a, b, ...autres] = structuredClone(themes[0].jeux.familles);
  a.aussi = [b.mots[0]];
  b.aussi = [...b.aussi, a.mots[0]];
  assert.throws(() => Jeux.quatreFamilles([a, b, ...autres], 'x'), / 3 solutions/);
});

test('enquête — un seul coupable possible, aucun indice inutile', () => {
  for (const { slug, jeux: { enquete } } of themes) {
    const { solution, coupable } = Jeux.resoutEnquete(enquete);
    assert.equal(solution.length, 4);
    assert.ok(enquete.suspects.includes(coupable.suspect), slug);
    const noms = [...enquete.suspects, ...enquete.objets, ...enquete.lieux];
    enquete.indices.forEach((indice, i) => {
      assert.ok(noms.includes(indice.regle[1]) && noms.includes(indice.regle[2]), `${slug} : ${indice.texte}`);
      assert.ok(Jeux.solutionsEnquete(enquete, enquete.indices.filter((_, k) => k !== i)).length > 1, `inutile : ${indice.texte}`);
    });
  }
  assert.equal(new Set(themes.map((t) => t.jeux.enquete.titre)).size, themes.length);
});

test('bingo — seize cases différentes par thème', () => {
  for (const { slug, jeux } of themes) assert.equal(new Set(jeux.bingo.cases).size, 16, slug);
});

test('dessin caché — résoluble sans deviner, modèle ambigu refusé', () => {
  for (const theme of themes) {
    const { modele } = theme.jeux.dessin;
    assert.equal(modele.length, 15);
    assert.deepEqual(Jeux.dessinCache(modele).grille.map((l) => l.map((v) => (v ? '#' : '.')).join('')), modele);
  }
  assert.throws(() => Jeux.dessinCache(['#.', '.#']), /sans deviner/);
});
