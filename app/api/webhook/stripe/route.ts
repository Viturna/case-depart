import { NextResponse } from 'next/server';
import { estPayee, livreCommande } from '@/lib/commande';
import { grantPodium } from '@/lib/podium';
import { signatureValide } from '@/lib/stripe';

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get('stripe-signature');
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (webhookSecret && !(signature && signatureValide(rawBody, signature, webhookSecret))) {
      return NextResponse.json({ error: 'Signature invalide' }, { status: 400 });
    }

    const event = JSON.parse(rawBody);

    if (event.type === 'checkout.session.completed') {
      const secretKey = process.env.STRIPE_SECRET_KEY;
      if (!secretKey) {
        return NextResponse.json({ error: 'Clé Stripe non configurée' }, { status: 500 });
      }

      // L'événement ne sert qu'à connaître l'id : la session fait foi seulement relue chez Stripe.
      // Un faux événement est donc sans effet, même sans STRIPE_WEBHOOK_SECRET.
      const stripeRes = await fetch(
        `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(String(event.data?.object?.id))}`,
        { headers: { Authorization: `Bearer ${secretKey}` }, cache: 'no-store' }
      );
      if (!stripeRes.ok) {
        return NextResponse.json({ error: 'Session introuvable' }, { status: 400 });
      }
      const session = await stripeRes.json();
      if (!estPayee(session)) {
        return NextResponse.json({ received: true });
      }

      if (session?.metadata?.kind === 'podium' && session?.metadata?.user_id) {
        await grantPodium(session.metadata.user_id);
        return NextResponse.json({ received: true });
      }

      await livreCommande(session);
    }

    return NextResponse.json({ received: true });
  } catch (err: unknown) {
    console.error('Webhook processing error:', err);
    return NextResponse.json({ error: 'Webhook handler error' }, { status: 400 });
  }
}

