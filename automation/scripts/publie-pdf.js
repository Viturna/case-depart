#!/usr/bin/env node
/**
 * Met en ligne les PDF des carnets en vente — Case Départ
 *
 *   npm run build:pdf
 *   npm run publie -- 1.1.0            # montre ce qui changerait, n'écrit rien
 *   npm run publie -- 1.1.0 --oui      # envoie les PDF et met la base à jour
 *
 * Chaque version va dans son propre dossier : les anciens PDF restent en place.
 * Les carnets « bientôt » de data/products.json ne partent pas.
 * Clés lues dans .env.local : SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY.
 */

'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { CARNETS, FORMATS, OUT, construit } = require('./build-pdf.js');
const products = require('../../data/products.json');

const [version, accord] = process.argv.slice(2);
const { SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: cle } = process.env;

async function appel(route, options = {}) {
  const res = await fetch(url + route, {
    ...options,
    headers: { apikey: cle, Authorization: `Bearer ${cle}`, 'Content-Type': 'application/json', ...options.headers }
  });
  if (!res.ok) throw new Error(`${options.method || 'GET'} ${route.split('?')[0]} : ${res.status} ${await res.text()}`);
  return res.status === 204 || options.headers?.Prefer === 'return=minimal' ? null : res.json();
}

const enVente = (slug) => products.some((p) => p.disponibilite === 'dispo' && p.carnets.length === 1 && p.carnets[0] === slug);

function lignesGrilles(carnet, carnetId) {
  return carnet.corrections.map((g) => ({
    carnet_id: carnetId,
    niveau: g.label === 'FIN' ? 'finale' : g.level,
    position: g.label === 'FIN' ? 1 : g.position,
    label: g.label, seed: g.seed, puzzle: g.puzzle, solution: g.solution, clues: g.clues, techniques: g.techniques
  }));
}

async function publie(config) {
  const carnet = construit(config);
  const { slug } = carnet;
  const [ligne] = await appel(`/rest/v1/carnets?slug=eq.${slug}&select=id,version,grilles(puzzle)`);
  if (ligne?.version === version) return `${slug} : déjà en version ${version}, rien à faire`;

  const trie = (grilles) => grilles.map((g) => g.puzzle).sort().join();
  const connues = ligne?.grilles ?? [];
  if (connues.length && trie(connues) !== trie(carnet.corrections)) {
    throw new Error(`${slug} : les grilles du PDF ne sont pas celles de la base. Rien n'a été envoyé pour ce carnet.`);
  }
  const pdfs = FORMATS.map((format) => {
    const nom = `${slug}-${format}.pdf`;
    return { format, fichier: path.join(OUT, nom), chemin: `carnets/${slug}/${version}/${nom}` };
  });
  const corps = pdfs.map((p) => fs.readFileSync(p.fichier));
  const resume = `${slug} : ${ligne ? ligne.version : 'nouveau'} → ${version}, ${pdfs.length} PDF${connues.length ? '' : `, ${carnet.corrections.length} grilles`}`;
  if (accord !== '--oui') return resume;

  // La base pointe sur les nouveaux PDF seulement une fois qu'ils sont tous arrivés.
  await Promise.all(pdfs.map((p, i) => appel(`/storage/v1/object/pdfs/${p.chemin}`, {
    method: 'POST', body: corps[i], headers: { 'Content-Type': 'application/pdf', 'x-upsert': 'true' }
  })));
  const champs = {
    titre: `${carnet.title} — ${carnet.edition}`,
    theme: carnet.theme.slug,
    type: carnet.type,
    edition: carnet.edition,
    version,
    formats_disponibles: FORMATS,
    pdf_paths: Object.fromEntries(pdfs.map((p) => [p.format, p.chemin]))
  };
  let id = ligne?.id;
  if (!id) {
    [{ id }] = await appel('/rest/v1/carnets', {
      method: 'POST', body: JSON.stringify({ slug, statut: 'brouillon', ...champs }), headers: { Prefer: 'return=representation' }
    });
  }
  if (!connues.length) {
    await appel('/rest/v1/grilles', { method: 'POST', body: JSON.stringify(lignesGrilles(carnet, id)), headers: { Prefer: 'return=minimal' } });
  }
  await appel(`/rest/v1/carnets?id=eq.${id}`, {
    method: 'PATCH', body: JSON.stringify({ ...champs, statut: 'pret', valide_le: new Date().toISOString() }), headers: { Prefer: 'return=minimal' }
  });
  return `${resume} : en ligne`;
}

async function main() {
  if (!/^\d+\.\d+\.\d+$/.test(version || '')) throw new Error('Donne une version, par exemple : npm run publie -- 1.1.0');
  if (!url || !cle) throw new Error('SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY manque dans .env.local.');
  for (const config of CARNETS.filter((c) => enVente(c.slug))) console.log(await publie(config));
  if (accord !== '--oui') console.log('\nRien n\'a été écrit. Ajoute --oui pour mettre en ligne.');
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
