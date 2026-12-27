// Test des garde-fous de paiement, sur un serveur lancé avec une clé Stripe de TEST :
//   STRIPE_WEBHOOK_SECRET=whsec_local RESEND_API_KEY= SUPABASE_URL= npx next start -p 3001
//   STRIPE_WEBHOOK_SECRET=whsec_local node scripts/test-paiement.mjs http://localhost:3001
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';

const base = process.argv[2] ?? 'http://localhost:3001';
const secret = process.env.STRIPE_WEBHOOK_SECRET;
const post = (path, body, headers = {}) =>
  fetch(base + path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body });
const checkout = (items) => post('/api/checkout', JSON.stringify({ items, email: 'test@example.com' }));

for (const [nom, items] of [
  ['produit inconnu', [{ slug: 'nexiste-pas' }]],
  ['produit pas encore en vente', [{ slug: 'carnet-paques' }]],
  ['panier vide', []],
  ['trop de carnets', Array(9).fill({ slug: 'carnet-noel' })],
]) assert.equal((await checkout(items)).status, 400, nom);

const faux = JSON.stringify({
  type: 'checkout.session.completed',
  data: { object: { id: 'cs_test_faux', payment_status: 'paid', customer_email: 'test@example.com' } },
});
const signe = (corps, t = Math.floor(Date.now() / 1000), s = secret) =>
  ({ 'stripe-signature': `t=${t},v1=${createHmac('sha256', s).update(`${t}.${corps}`).digest('hex')}` });
const erreur = async (corps, headers) => (await (await post('/api/webhook/stripe', corps, headers)).json()).error;

if (secret) {
  assert.equal(await erreur(faux), 'Signature invalide', 'sans signature');
  assert.equal(await erreur(faux, signe(faux, undefined, 'autre')), 'Signature invalide', 'mauvais secret');
  assert.equal(await erreur(faux, signe(faux, 1)), 'Signature invalide', 'signature périmée');
  const ping = JSON.stringify({ type: 'ping' });
  assert.equal(await erreur(ping, signe(ping)), undefined, 'bonne signature acceptée');
}
assert.equal(await erreur(faux, secret ? signe(faux) : {}), 'Session introuvable', 'session inventée');
console.log('paiement : tout est OK');
