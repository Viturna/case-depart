import { NextResponse } from 'next/server';
import { SITE_URL } from '@/lib/site';
import { createClient } from '@/lib/supabase/server';

const PRIX_PODIUM_CENTIMES = '499';

export async function POST(req: Request) {
  const { accord } = await req.json().catch(() => ({ accord: false }));
  if (accord !== true) {
    return NextResponse.json({ error: 'Coche la case des conditions de vente pour continuer.' }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email) {
    return NextResponse.json({ error: 'Connexion requise' }, { status: 401 });
  }

  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    return NextResponse.json({ error: 'Clé Stripe non configurée' }, { status: 500 });
  }

  const origin = req.headers.get('origin') || 'http://localhost:3000';

  const params = new URLSearchParams();
  params.append('mode', 'payment');
  params.append('customer_email', user.email);
  params.append('success_url', `${origin}/jouer?podium=success&session_id={CHECKOUT_SESSION_ID}#classement`);
  params.append('cancel_url', `${origin}/jouer?podium=cancel#classement`);
  // Prix décrit ici, sans identifiant Stripe : il vaut en mode test comme en réel.
  params.append('line_items[0][price_data][currency]', 'eur');
  params.append('line_items[0][price_data][unit_amount]', PRIX_PODIUM_CENTIMES);
  params.append('line_items[0][price_data][product_data][name]', 'Pass Podium');
  params.append('line_items[0][quantity]', '1');
  params.append('metadata[kind]', 'podium');
  params.append('metadata[user_id]', user.id);
  params.append('metadata[accord_cgv]', new Date().toISOString());
  // Pas d'e-mail maison pour le Pass : le reçu Stripe sert de confirmation écrite.
  params.append('payment_intent_data[receipt_email]', user.email);
  params.append('payment_intent_data[description]', `Pass Podium Case Départ. Accès immédiat demandé, renonciation au droit de rétractation. Conditions : ${SITE_URL}/cgv`);

  const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${secretKey}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });
  const data = await stripeRes.json();

  if (!stripeRes.ok) {
    console.error('Stripe API error:', data);
    return NextResponse.json({ error: 'Le paiement est indisponible pour le moment. Rien n’a été débité.' }, { status: 502 });
  }
  return NextResponse.json({ url: data.url });
}
