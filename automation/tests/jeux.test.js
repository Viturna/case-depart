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

test('mots mêlés — douze mots, chacun présent une seule fois', () => {
  for (const theme of themes) {
    const jeu = Jeux.motsMeles(theme.jeux.mots, theme.slug);
    assert.equal(jeu.mots.length, 12);
    assert.ok(jeu.grille.flat().every((l) => /^[A-Z]$/.test(l)));
    for (const { mot, cases } of jeu.mots) {
      assert.equal(cases.map(([l, c]) => jeu.grille[l][c]).join(''), Jeux.lettres(mot));
      assert.equal(Jeux.occurrences(jeu.grille, Jeux.lettres(mot)).length, 1, mot);
    }
    assert.deepEqual(jeu, Jeux.motsMeles(theme.jeux.mots, theme.slug), 'même graine, même jeu');
  }
});

test('mots mêlés — le mot bonus tient dans la grille et n’est pas dans la liste', () => {
  for (const { slug, jeux } of themes) {
    assert.ok(!jeux.mots.includes(jeux.motBonus.mot), slug);
    assert.equal(Jeux.motsMeles(jeux.mots.concat(jeux.motBonus.mot), slug).mots.length, 13);
  }
});

test('mots mêlés — accents, ligatures et traits d’union', () => {
  assert.equal(Jeux.lettres('Rendez-vous'), 'RENDEZVOUS');
  assert.equal(Jeux.lettres('Cœur brûlé'), 'COEURBRULE');
});

test('dessin caché — résoluble sans deviner, modèle ambigu refusé', () => {
  for (const theme of themes) {
    const { modele } = theme.jeux.dessin;
    assert.equal(modele.length, 15);
    assert.deepEqual(Jeux.dessinCache(modele).grille.map((l) => l.map((v) => (v ? '#' : '.')).join('')), modele);
  }
  assert.throws(() => Jeux.dessinCache(['#.', '.#']), /sans deviner/);
});

test('labyrinthe — toutes les cases reliées, un seul chemin', () => {
  for (const graine of ['a', 'b', 'c']) {
    const { taille, droite, bas, chemin, etoiles } = Jeux.labyrinthe(graine);
    const ouvert = ([l, c], [m, d]) => (l === m ? !droite[l][Math.min(c, d)] : !bas[Math.min(l, m)][c]);
    assert.deepEqual([chemin[0], chemin.at(-1)], [[0, 0], [taille - 1, taille - 1]]);
    chemin.slice(1).forEach((p, i) => {
      assert.equal(Math.abs(p[0] - chemin[i][0]) + Math.abs(p[1] - chemin[i][1]), 1);
      assert.ok(ouvert(chemin[i], p));
    });
    // Tout relié avec n - 1 passages : c'est un arbre, donc un seul chemin entre deux cases.
    const passages = [...droite.flat(), ...bas.flat()].filter((mur) => !mur).length;
    assert.equal(passages, taille * taille - 1);
    const vues = new Set(['0,0']);
    const file = [[0, 0]];
    while (file.length) {
      const [l, c] = file.pop();
      for (const p of [[l + 1, c], [l - 1, c], [l, c + 1], [l, c - 1]]) {
        if (p.some((v) => v < 0 || v >= taille) || vues.has(String(p)) || !ouvert([l, c], p)) continue;
        vues.add(String(p));
        file.push(p);
      }
    }
    assert.equal(vues.size, taille * taille);
    assert.equal(new Set(etoiles.map(String)).size, 3);
    for (const e of etoiles) assert.ok(!chemin.some((p) => String(p) === String(e)), 'une étoile oblige à un détour');
  }
});
