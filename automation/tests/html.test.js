/**
 * Tests du gabarit HTML — Case Départ
 */

'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { getTheme, buildCarnet } = require('../src/carnet.js');
const { buildHtml } = require('../src/html/template.js');
const Illustrations = require('../src/html/pages/illustrations.js');
const Mascotte = require('../src/html/pages/mascotte.js');
const catalog = require('../config/themes.json');

const construit = (theme, type, extra) =>
  buildCarnet({ theme: getTheme(catalog, theme), type, catalog, slug: 'test-html', ...extra });
const pagesDe = (html) => html.split('<section class="page ').slice(1);

const carnet = construit('noel', 'thematique');
const htmlA4 = buildHtml(carnet, { format: 'A4' });

test('HTML — document autonome, sans ressource externe', () => {
  assert.match(htmlA4, /^<!doctype html>/i);
  assert.match(htmlA4, /<html lang="fr">/);
  assert.ok(htmlA4.includes('data:font/woff2;base64,'), 'polices en base64 attendues');
  assert.ok(!/<link\b|<img\b/i.test(htmlA4));
  assert.ok(!/(src|href)="https?:|url\(https?:/i.test(htmlA4));
});

test('HTML — chaque thème a ses couleurs, ses dessins et son coloriage', () => {
  for (const theme of Object.values(catalog)) {
    const cc = theme.coverColors;
    for (const cle of ['fondCouverture', 'fondGrille', 'titre', 'encreCouv', 'encreGrille', 'vif', 'pop', 'kaz']) {
      assert.match(cc[cle], /^#[0-9A-F]{6}$/i, `${theme.slug} : ${cle}`);
    }
    assert.ok(cc.illustration || cc.dessins.every((d) => Illustrations.MOTIFS[d]), theme.slug);
    assert.ok(Illustrations.COLORIAGES[theme.illustrations.coloriage], theme.slug);
    assert.ok(Mascotte.ACCESSOIRES[theme.slug], `${theme.slug} : accessoire de Kaz`);
  }
});

test('HTML — Kaz a une couleur différente dans chaque thème', () => {
  const couleurs = Object.values(catalog).map((t) => t.coverColors.kaz);
  assert.equal(new Set(couleurs).size, couleurs.length);
});

test('HTML — nombre de pages par type et par format', () => {
  const compte = (c, format) => pagesDe(buildHtml(c, { format })).length;
  assert.equal(pagesDe(htmlA4).length, 45);
  assert.equal(compte(carnet, 'A5-livret'), 48);
  assert.equal(compte(construit('noel', 'starter'), 'A4'), 8);
  assert.equal(compte(construit('noel', 'etape', { level: 'echauffement' }), 'A4'), 19);
  assert.equal(compte(construit('multi-theme', 'tour-annee'), 'A4'), 50);
});

test('HTML — le tirage ne donne jamais la réponse, et renvoie à la bonne grille', () => {
  for (const c of [carnet, construit('multi-theme', 'tour-annee')]) {
    const pages = pagesDe(buildHtml(c, { format: 'A4' }));
    const tirages = pages.flatMap((p, i) => (p.includes('page-tirage') ? [i] : []));
    assert.ok(tirages.length > 0);
    for (const i of tirages) {
      const numero = pages[i].match(/<b>grille (\d+)<\/b>/)[1];
      assert.ok(pages[i - 1].includes(`GRILLE ${numero}<`), 'la grille citée est celle de la page précédente');
      assert.ok(pages[i - 1].includes('class="etoile"'), 'elle porte une étoile');
      assert.ok(!/is-key|RÉSULTAT/i.test(pages[i]));
      assert.equal((pages[i].match(/<li><b>\d<\/b>/g) || []).length, 9);
    }
    // La réponse est dans les corrections, une fois par étoile.
    assert.equal(pages.join('').match(/class="cle"/g).length, tirages.length);
  }
});

test('HTML — chaque jeu imprimé a sa réponse, en fin de carnet seulement', () => {
  for (const c of [carnet, construit('noel', 'starter'), construit('noel', 'etape', { level: 'sprint' }), construit('multi-theme', 'tour-annee')]) {
    const pages = pagesDe(buildHtml(c, { format: 'A4' }));
    const jeux = c.sections.filter((s) => s.jeu);
    assert.ok(jeux.length > 0);
    assert.equal(pages.join('').match(/<div class="mini-jeu">/g).length, jeux.length);
    const jouables = pages.filter((p) => /^page-texte page-ravito/.test(p)).join('');
    assert.ok(!/stroke-opacity/.test(jouables), 'aucune solution sur une page à jouer');
    for (const s of c.sections) {
      if (s.kind === 'familles') for (const f of s.familles) assert.ok(!jouables.includes(`<strong>${f.nom}`), f.nom);
      if (s.kind === 'enquete') assert.ok(!jouables.includes('C\'était') && pages.join('').includes(`C'était ${s.jeu.coupable.suspect}.`), s.title);
      if (s.kind === 'dessin') assert.ok(!jouables.includes(s.nom), s.nom);
      if (s.kind === 'quiz') assert.equal(pages.join('').split(s.questions[0].reponse.slice(0, 12).replace(/'/g, '&#39;')).length, 2);
    }
  }
});

test('HTML — grilles et corrections portent le même numéro', () => {
  const numeros = Array.from({ length: 31 }, (_, i) => String(i + 1));
  assert.deepEqual([...htmlA4.matchAll(/<span>GRILLE (\d+)<\/span>/g)].map((m) => m[1]), numeros);
  assert.deepEqual([...htmlA4.matchAll(/<b>Grille (\d+)<\/b>/g)].map((m) => m[1]), numeros);
});

test('HTML — un défi par grille, jamais deux fois le même dans un carnet', () => {
  for (const c of [...Object.keys(catalog).filter((s) => s !== 'multi-theme').map((s) => construit(s, 'thematique')), construit('multi-theme', 'tour-annee')]) {
    const html = buildHtml(c, { format: 'A4' });
    const defis = [...html.matchAll(/Défi<\/b><p>(.+?)<\/p>/g)].map((m) => m[1]);
    const etoiles = html.match(/Case étoilée<\/b>/g).length;
    assert.equal(defis.length + etoiles, c.corrections.length, c.slug);
    assert.equal(new Set(defis).size, defis.length, c.theme.slug);
    assert.ok(html.includes(`____ / ${defis.length}<`), 'le récap compte les défis imprimés');
  }
});

test('HTML — les chiffres imprimés sont ceux du carnet', () => {
  const grilles = pagesDe(htmlA4).filter((p) => p.startsWith('page-grille'));
  carnet.corrections.forEach((grid, i) => {
    const cases = [...grilles[i].split('class="grille">')[1].split('</div>')[0].matchAll(/<span>(\d?)/g)];
    assert.equal(cases.map((m) => m[1] || '0').join(''), grid.puzzle);
  });
});

test('HTML — le mode d\'emploi décrit le carnet : pas d\'étoile annoncée dans un Starter', () => {
  const starter = buildHtml(construit('noel', 'starter'), { format: 'A4' });
  assert.ok(htmlA4.includes('Une case étoilée'));
  assert.ok(!starter.includes('Une case étoilée'));
});

test('HTML — version à offrir : couverture, carte et e-mail acheteur', () => {
  const html = buildHtml(
    construit('noel', 'starter', { gift: { recipientName: '<Zoé>', message: 'Pas de triche.' } }),
    { format: 'A4', buyerEmail: 'acheteur@exemple.fr' }
  );
  const pages = pagesDe(html);
  assert.ok(pages[0].includes('POUR &lt;ZOÉ&gt;'));
  assert.ok(pages[1].includes('page-gift') && pages[1].includes('Pas de triche.'));
  assert.ok(html.includes('acheteur@exemple.fr'));
  assert.ok(!html.includes('<Zoé>'));
  assert.ok(!htmlA4.includes('class="buyer-email"'));
});

test('HTML — corrections désactivables', () => {
  const html = buildHtml(carnet, { format: 'A4', includeCorrections: false });
  assert.equal(pagesDe(html).length, 41);
  assert.ok(!html.includes('class="mini-grid"'));
});

test('HTML — livret : feuille A4 paysage, quatrième à gauche et couverture à droite', () => {
  const html = buildHtml(carnet, { format: 'A5-livret' });
  assert.match(html, /@page\{size:A4 landscape;margin:0\}/);
  assert.equal((html.match(/<div class="sheet">/g) || []).length, 24);
  assert.equal((html.match(/<div class="slot">/g) || []).length, 48);
  const premiere = html.split('<div class="sheet">')[1];
  assert.ok(premiere.indexOf('page-dos') < premiere.indexOf('page-cover'));
  assert.ok(premiere.includes('page-dos'));
});

test('HTML — formats inconnus refusés', () => {
  assert.throws(() => buildHtml(carnet, { format: 'A3' }), /Format inconnu/);
});
