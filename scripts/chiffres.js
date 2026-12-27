#!/usr/bin/env node
/** Les chiffres des quatre dernières semaines : npm run chiffres */
'use strict';

const { SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: cle } = process.env;
const lit = async (route) => {
  const res = await fetch(`${url}/rest/v1/${route}`, { headers: { apikey: cle, Authorization: `Bearer ${cle}` } });
  if (!res.ok) throw new Error(`${route.split('?')[0]} : ${res.status}`);
  return res.json();
};
const JOUR = 86_400_000;
const semaine = (date) => { const d = new Date(date); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };

(async () => {
  const debut = semaine(Date.now() - 21 * JOUR);
  const [mesures, commandes, starters] = await Promise.all([
    lit(`mesures?jour=gte.${debut}&select=jour,nom,n`),
    lit(`commandes?created_at=gte.${debut}&montant_cents=gt.0&select=created_at,montant_cents`),
    lit(`leads_starter?created_at=gte.${debut}&select=created_at`)
  ]);
  const table = {};
  for (let t = Date.parse(debut); t <= Date.now(); t += 7 * JOUR) {
    const s = semaine(t);
    const n = (nom) => mesures.filter((m) => m.nom === nom && semaine(m.jour) === s).reduce((a, m) => a + m.n, 0);
    const c = commandes.filter((x) => semaine(x.created_at) === s);
    const finis = n('duel_fini');
    table[`semaine du ${s}`] = {
      visites: n('visite'), 'duels finis': finis, partages: n('duel_partage'),
      '% partage': finis ? Math.round((100 * n('duel_partage')) / finis) : '-',
      'défis ouverts': n('defi_ouvert'), bandes: n('bande_creee'), starters: starters.filter((x) => semaine(x.created_at) === s).length,
      paniers: n('panier'), paiements: n('paiement_ouvert'), ventes: c.length, '€': c.reduce((a, x) => a + x.montant_cents, 0) / 100
    };
  }
  console.table(table);
  console.log('Tant que Stripe est en mode test, les ventes affichées sont des essais.');
})().catch((e) => { console.error(e.message); process.exit(1); });
