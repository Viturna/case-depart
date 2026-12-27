#!/usr/bin/env node
/**
 * Tire des PDF tout ce que le site montre des carnets — Case Départ
 *
 *   npm run build:pdf && npm run build:images
 *
 * - public/covers/<produit>-<page>.webp : couverture, grille, ravitaillement, corrections ;
 * - public/og/<page>.jpg : images de partage 1200 × 630 ;
 * - data/apercus.json : nombre de pages et parcours réels, lus dans les carnets.
 *
 * Demande Chrome, pdftoppm (poppler) et cwebp.
 */

'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { promisify } = require('node:util');
const execFile = promisify(require('node:child_process').execFile);

const { CARNETS, OUT, construit, imprime } = require('./build-pdf.js');
const { buildHtml } = require('../src/html/template.js');
const { escapeHtml, levelConfig } = require('../src/html/helpers.js');
const Fonts = require('../src/html/fonts.js');

const RACINE = path.join(__dirname, '..', '..');
const products = require('../../data/products.json');

const RAVITOS = {
  bingo: 'seize scènes à cocher dans la vraie vie.',
  tirage: 'un tirage à débloquer avec la case étoilée.',
  quiz: 'six affirmations, un score, un verdict.',
  familles: 'seize mots à réunir par quatre, sans tomber dans les pièges.',
  dessin: 'des cases à noircir, une image à révéler.',
  enquete: 'quatre suspects, des indices, un coupable.'
};

/** Page de chaque aperçu et parcours du carnet, d'après son vrai contenu. */
function decrit(carnet) {
  const pages = buildHtml(carnet, { format: 'A4' }).split('<section class="page ').slice(1);
  const trouve = (classe) => pages.findIndex((p) => p.split('"')[0].includes(classe)) + 1;
  const parcours = [{ titre: 'Ligne de départ', de: 1, a: 2, texte: 'La couverture et les règles du jeu.' }];
  let n = 3;
  const ajoute = (titre, longueur, texte) => {
    parcours.push({ titre, de: n, a: n + longueur - 1, texte });
    n += longueur;
  };
  for (const s of carnet.sections) {
    if (!s.grids) {
      ajoute(s.title, 1, `Ravitaillement : ${RAVITOS[s.kind]}`);
    } else if (s.kind === 'theme') {
      ajoute(s.theme.nom, s.grids.length, `${s.grids.length} grilles, de l’Échauffement au Marathon.`);
    } else if (carnet.type === 'starter') {
      ajoute('Trois grilles', 3, 'Une par niveau : Échauffement, Sprint, Marathon.');
    } else {
      const niveau = levelConfig(s.grids[0].level);
      ajoute(`${niveau.label} ${niveau.arrows}`, s.grids.length, `${s.grids.length} grilles, ${niveau.clues}.`);
    }
  }
  if (carnet.finalGrid) ajoute('Dernière grille', 1, 'Celle qui boucle le carnet.');
  if (carnet.type !== 'starter') ajoute('Ligne d’arrivée', 1, 'Ton récap à remplir et à partager.');
  const reponses = pages.filter((p) => p.startsWith('page-texte page-reponses')).length;
  ajoute('Corrections', pages.length - n - reponses, 'Toutes les solutions, pour les jours sans.');
  if (reponses) ajoute('Réponses des jeux', reponses, 'Les solutions des ravitaillements et les histoires vraies.');

  const sprint = carnet.corrections.findIndex((g) => g.level === 'sprint');
  const numero = carnet.corrections[Math.max(sprint, 0)].numero;
  return {
    total: pages.length,
    grilles: carnet.corrections.length,
    niveauGrille: levelConfig(carnet.corrections[Math.max(sprint, 0)].level).label,
    pages: {
      couv: 1,
      grille: pages.findIndex((p) => p.includes(`GRILLE ${numero}<`)) + 1,
      ravito: trouve('page-enquete') || trouve('page-dessin'),
      corrections: trouve('page-corrections')
    },
    parcours
  };
}

async function image(slug, page, sortie, travail) {
  const base = path.join(travail, path.basename(sortie, '.webp'));
  await execFile('pdftoppm', ['-f', page, '-l', page, '-singlefile', '-scale-to-x', '900', '-scale-to-y', '-1', '-png',
    path.join(OUT, `${slug}-A4.pdf`), base].map(String));
  await execFile('cwebp', ['-quiet', '-q', '84', '-m', '6', '-sharp_yuv', `${base}.png`, '-o', sortie]);
  return `${base}.png`;
}

/** Une image de partage : le titre à gauche, une ou plusieurs couvertures à droite. */
function carte({ titre, texte, theme, couvertures }) {
  const cc = theme.coverColors;
  const lignes = titre.split('\n');
  const taille = Math.min(128, 640 / (Math.max(...lignes.map((l) => l.length)) * 0.46));
  return (
    `<section style="background:${cc.vif};color:${cc.sombre}">` +
    `<div class="texte"><b>Case Départ</b><h1 style="font-size:${taille}px">${lignes.map(escapeHtml).join('<br>')}</h1><p>${escapeHtml(texte)}</p></div>` +
    `<div class="pile n${couvertures.length}">${couvertures.map((c) => `<img src="file://${c}">`).join('')}</div></section>`
  );
}

const CSS = `${Fonts.css}
@page{size:1200px 630px;margin:0}*{box-sizing:border-box;margin:0}
body{-webkit-print-color-adjust:exact;font-family:'Bricolage Grotesque'}
section{position:relative;width:1200px;height:630px;overflow:hidden;break-after:page}
section:last-child{break-after:auto}
.texte{position:absolute;left:72px;top:0;bottom:0;width:660px;display:flex;flex-direction:column;justify-content:center;gap:26px}
b{font-size:30px}h1{font-family:Anton;font-weight:400;line-height:1.12;letter-spacing:-.02em;text-transform:uppercase}
p{font-size:32px;line-height:1.3;max-width:560px}
img{position:absolute;width:400px;border-radius:18px}
.n1 img{left:742px;top:58px;transform:rotate(5deg)}
.n2 img{width:350px;top:80px}.n2 img:nth-child(1){left:680px;transform:rotate(-9deg)}.n2 img:nth-child(2){left:870px;transform:rotate(9deg)}
.n3 img{width:330px;top:92px}
.n3 img:nth-child(1){left:690px;transform:rotate(-13deg)}.n3 img:nth-child(2){left:884px;transform:rotate(13deg)}.n3 img:nth-child(3){left:790px;top:70px;transform:rotate(-1deg)}`;

async function main() {
  const travail = fs.mkdtempSync(path.join(os.tmpdir(), 'images-'));
  const covers = path.join(RACINE, 'public', 'covers');
  const og = path.join(RACINE, 'public', 'og');
  fs.mkdirSync(covers, { recursive: true });
  fs.mkdirSync(og, { recursive: true });
  try {
    const apercus = {};
    const couvertures = {};
    const themes = {};
    for (const produit of products.filter((p) => p.carnets.length === 1)) {
      const carnet = construit(CARNETS.find((c) => c.slug === produit.carnets[0]));
      const infos = decrit(carnet);
      if (produit.pages !== `${infos.total} pages`) {
        throw new Error(`${produit.slug} : products.json annonce « ${produit.pages} », le PDF en a ${infos.total}.`);
      }
      apercus[produit.slug] = infos;
      themes[produit.slug] = carnet.theme;
      const pngs = await Promise.all(Object.entries(infos.pages).map(([nom, page]) =>
        image(carnet.slug, page, path.join(covers, `${produit.slug}-${nom}.webp`), travail)));
      couvertures[produit.slug] = pngs[0];
    }
    fs.writeFileSync(path.join(RACINE, 'data', 'apercus.json'), `${JSON.stringify(apercus, null, 2)}\n`);

    const trio = ['carnet-noel', 'carnet-halloween', 'carnet-saint-valentin'].map((s) => couvertures[s]);
    // Sur le fond vif, l'encre est la plus foncée des deux couleurs du thème.
    const teinte = (slug) => {
      const cc = themes[slug].coverColors;
      return { coverColors: { vif: cc.vif, sombre: cc.titre } };
    };
    const lots = { 'duo-saint-valentin': ['carnet-saint-valentin', 'tour-de-l-annee'].map((s) => couvertures[s]) };
    const cartes = {
      accueil: { titre: 'Remplis les cases,\nvide ta tête', texte: 'Carnets de sudoku à imprimer et grilles à jouer en ligne.', theme: teinte('carnet-saint-valentin'), couvertures: trio },
      carnets: { titre: 'Tous les carnets\nde sudoku', texte: 'Un thème pour chaque fête, à imprimer en A4 ou en A5 livret.', theme: teinte('tour-de-l-annee'), couvertures: trio },
      jouer: { titre: 'La grille\ndu jour', texte: 'Un sudoku en ligne gratuit, trois niveaux et un chrono.', theme: teinte('carnet-paques'), couvertures: [path.join(travail, 'carnet-paques-grille.png')] }
    };
    for (const p of products) {
      const seul = couvertures[p.slug];
      cartes[p.slug] = {
        titre: p.nom.replace(' — ', '\n').replace(/^Carnet (de |d'|Tour|Fête)?/, (m, suite) => (/^(Tour|Fête)/.test(suite || '') ? `Carnet\n${suite}` : `${m.trim()}${m.endsWith("'") ? '' : '\n'}`)),
        texte: p.prix === 0 ? `${p.grilles} de sudoku à imprimer, offertes.` : `${p.grilles} de sudoku à imprimer, en PDF.`,
        theme: teinte(seul ? p.slug : p.theme === 'multi' ? 'tour-de-l-annee' : `carnet-${p.theme}`),
        couvertures: seul ? [seul] : lots[p.slug] || trio
      };
    }
    const noms = Object.keys(cartes);
    const html = path.join(travail, 'og.html');
    const pdf = path.join(travail, 'og.pdf');
    fs.writeFileSync(html, `<!doctype html><meta charset="utf-8"><style>${CSS}</style>${noms.map((n) => carte(cartes[n])).join('')}`);
    await imprime(html, pdf, travail);
    await Promise.all(noms.map((nom, i) =>
      execFile('pdftoppm', ['-f', i + 1, '-l', i + 1, '-singlefile', '-scale-to-x', 1200, '-scale-to-y', 630, '-jpeg', '-jpegopt', 'quality=86,optimize=y', pdf, path.join(og, nom)].map(String))));
    console.log(`${Object.keys(apercus).length * 4} aperçus, ${noms.length} images de partage.`);
  } finally {
    fs.rmSync(travail, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
