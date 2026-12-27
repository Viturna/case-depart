#!/usr/bin/env node
/**
 * Parcours des carnets jouables sur le site — Case Départ
 *
 *   npm run build:enligne      # écrit ../data/carnets-en-ligne.json
 *
 * Même source que les PDF : même ordre, mêmes jeux, mêmes textes. Les grilles viennent de la base,
 * ici seulement leur étiquette. À relancer après un changement de config/themes.json (un test le vérifie).
 */

'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { CARNETS, construit } = require('./build-pdf.js');
const { insecables, themeStyle } = require('../src/html/helpers.js');
const { defi } = require('../src/html/pages/grilles.js');
const { kaz } = require('../src/html/pages/mascotte.js');

const SORTIE = path.join(__dirname, '..', '..', 'data', 'carnets-en-ligne.json');
const HUMEURS = { quiz: 'choc', familles: 'content', bingo: 'fete', dessin: 'content', enquete: 'malin', tirage: 'malin' };

// Ces défis demandent du papier : à l'écran, un autre prend leur place.
const PAPIER = /stylo|carnet|page|marge|crayon|gomme|dessin|écris|note|entoure|envers|photo|décore|transforme|_{3}/i;
const DEFIS_ECRAN = [
  'Sans jamais toucher au bouton Effacer.',
  'Finis avec moins de deux erreurs. Trois, et tu dois un café.',
  'Place tous les 5 avant le reste.',
  'Mode avion jusqu\'au dernier chiffre.',
  'Duel : quelqu\'un ouvre la même grille à côté de toi. Top.',
  'Annonce chaque chiffre à voix haute, comme au loto.',
  'Un seul bloc à la fois, dans l\'ordre. Tricher, c\'est sauter un bloc.',
  'Au pouce, téléphone dans une main, boisson dans l\'autre.',
  'Cache le chrono avec ton doigt. Devine ton temps à la fin.',
  'Pose dix chiffres d\'affilée sans une seule erreur.',
  'Commence par le bloc du milieu et finis par les coins.',
  'Debout jusqu\'à la dernière case. Les murs sont autorisés.',
  'Passe le téléphone à ton voisin toutes les cinq cases.',
  'Bats ton temps de la grille d\'avant. D\'une seconde, ça suffit.'
];

const couleurs = (theme) => Object.fromEntries([...themeStyle(theme).matchAll(/(--[\w-]+):([^;"]+)/g)].map((m) => [m[1], m[2]]));
const lisible = (valeur) => JSON.parse(JSON.stringify(valeur), (cle, v) => (typeof v === 'string' ? insecables(v) : v));

function contenu(s) {
  switch (s.kind) {
    case 'quiz': return { questions: s.questions.map(({ affirmation, vrai, reponse }) => ({ affirmation, vrai, reponse })) };
    case 'familles': return { mots: s.jeu.mots, familles: s.familles.map(({ nom, mots }) => ({ nom, mots })) };
    case 'bingo': return { cases: s.cases, consigne: s.consigne };
    case 'tirage': return { textes: s.textes, grille: s.starred.gridLabel, etoile: s.starred.cell };
    case 'dessin': return { indice: s.indice, nom: s.nom, dessin: s.jeu.grille.map((l) => l.join('')), lignes: s.jeu.lignes, colonnes: s.jeu.colonnes };
    default: return {
      pitch: s.enquete.pitch, suspects: s.enquete.suspects,
      // L'ordre du fichier suit la solution : ordre alphabétique, comme dans le PDF.
      objets: s.enquete.objets.slice().sort(), lieux: s.enquete.lieux.slice().sort(),
      indices: s.enquete.indices.map((i) => i.texte), preuve: s.enquete.preuve[0], coupable: s.jeu.coupable.suspect, solution: s.jeu.solution
    };
  }
}

/** Étapes du carnet dans l'ordre du PDF : grilles et ravitaillements. */
function parcours(config) {
  const carnet = construit(config);
  let ecran = 0;
  const grille = (g, theme) => {
    let texte = defi(theme, g.numero);
    if (PAPIER.test(texte)) texte = DEFIS_ECRAN[ecran++ % DEFIS_ECRAN.length];
    return { type: 'grille', label: g.label, defi: insecables(texte), ...(g.starCell != null && { etoile: g.starCell }) };
  };
  const etapes = carnet.sections.flatMap((s, i) => (s.grids
    ? s.grids.map((g) => grille(g, s.theme || carnet.theme))
    : [{
      type: s.kind, id: `${s.kind}-${i}`, titre: insecables(s.title), couleurs: couleurs(s.theme), kaz: kaz(s.theme, HUMEURS[s.kind]),
      ...lisible(contenu(s)), ...(s.anecdote && { anecdote: insecables(s.anecdote) })
    }]));
  if (carnet.finalGrid) etapes.push(grille(carnet.finalGrid, carnet.theme));
  return etapes;
}

// Le Starter est gratuit et sans commande : il ne se joue pas en ligne.
const enLigne = () => Object.fromEntries(CARNETS.filter((c) => c.type !== 'starter').map((c) => [c.slug, parcours(c)]));

/** La mascotte du Duel, casquette sur la tête. */
const SORTIE_KAZ = path.join(__dirname, '..', '..', 'data', 'kaz.json');
const mascotte = () => Object.fromEntries(['content', 'fete', 'malin', 'ko', 'choc'].map((h) => [h, kaz({ slug: 'multi-theme' }, h)]));

module.exports = { enLigne, SORTIE, mascotte, SORTIE_KAZ };

if (require.main === module) {
  fs.writeFileSync(SORTIE, JSON.stringify(enLigne(), null, 1) + '\n');
  fs.writeFileSync(SORTIE_KAZ, JSON.stringify(mascotte(), null, 1) + '\n');
  console.log(`${path.relative(process.cwd(), SORTIE)}  ${Math.round(fs.statSync(SORTIE).size / 1024)} Ko`);
}
