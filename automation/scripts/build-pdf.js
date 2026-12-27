#!/usr/bin/env node
/**
 * Fabrique les PDF des carnets avec le Chrome installé — Case Départ
 *
 *   npm run build:pdf                 # tout le catalogue, dans out/pdf/
 *   npm run build:pdf -- noel         # seulement les slugs qui contiennent « noel »
 *
 * Même code et mêmes graines que le workflow n8n A : mêmes grilles, sans PDFShift.
 */

'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { promisify } = require('node:util');
const execFile = promisify(require('node:child_process').execFile);

const { getTheme, buildCarnet } = require('../src/carnet.js');
const { buildHtml } = require('../src/html/template.js');
const catalog = require('../config/themes.json');

const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const OUT = path.join(__dirname, '..', 'out', 'pdf');
const FORMATS = ['A4', 'A5-livret'];
const EDITION = 'edition-2026';
/** Les fêtes dont la première vente tombe en 2027. */
const EDITIONS = { 'saint-valentin': 'edition-2027', paques: 'edition-2027', 'fete-musique': 'edition-2027' };

/** Tous les carnets vendus. Le slug sert de graine : le changer change les grilles. */
const CARNETS = [
  ...['noel', 'halloween', 'saint-valentin', 'paques', 'fete-musique'].map((theme) => ({
    slug: `${theme}-${EDITIONS[theme] || EDITION}`, theme, type: 'thematique'
  })),
  { slug: `multi-theme-tour-annee-${EDITION}`, theme: 'multi-theme', type: 'tour-annee' },
  { slug: `noel-etape-echauffement-${EDITION}`, theme: 'noel', type: 'etape', level: 'echauffement' },
  { slug: `noel-starter-${EDITION}`, theme: 'noel', type: 'starter' }
];

function construit({ slug, theme, type, level }) {
  return buildCarnet({ slug, edition: `Édition ${slug.slice(-4)}`, type, level, catalog, theme: getTheme(catalog, theme) });
}

function imprime(html, pdf, travail) {
  return execFile(CHROME, [
    '--headless', '--disable-gpu', '--no-pdf-header-footer', `--user-data-dir=${path.join(travail, 'profil')}`,
    `--print-to-pdf=${pdf}`, `file://${html}`
  ], { timeout: 60000 });
}

async function fabrique(carnet, format) {
  const travail = fs.mkdtempSync(path.join(os.tmpdir(), 'carnet-'));
  const html = path.join(travail, 'carnet.html');
  const pdf = path.join(OUT, `${carnet.slug}-${format}.pdf`);
  try {
    fs.writeFileSync(html, buildHtml(carnet, { format }));
    await imprime(html, pdf, travail);
  } finally {
    fs.rmSync(travail, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
  return pdf;
}

async function main() {
  const filtre = process.argv[2] || '';
  const taches = CARNETS.filter((c) => c.slug.includes(filtre)).flatMap((c) => {
    const carnet = construit(c);
    return FORMATS.map((format) => [carnet, format]);
  });
  if (!taches.length) throw new Error(`Aucun carnet ne contient « ${filtre} ».`);
  fs.mkdirSync(OUT, { recursive: true });
  // Quatre Chrome à la fois : plus vite, sans saturer la machine.
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (taches.length) {
      const pdf = await fabrique(...taches.shift());
      console.log(`${path.basename(pdf)}  ${Math.round(fs.statSync(pdf).size / 1024)} Ko`);
    }
  }));
}

module.exports = { CARNETS, FORMATS, OUT, construit, imprime };

if (require.main === module) {
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
