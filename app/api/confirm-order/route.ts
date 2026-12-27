import { NextResponse } from 'next/server';
import { estPayee, livreCommande } from '@/lib/commande';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const sessionId = new URL(req.url).searchParams.get('session_id');
    if (!sessionId) {
      return NextResponse.json({ error: 'Session ID requis' }, { status: 400 });
    }

    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey) {
      return NextResponse.json({ error: 'Clé Stripe non configurée' }, { status: 500 });
    }

    const res = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`, {
      headers: { Authorization: `Bearer ${secretKey}` },
      cache: 'no-store',
    });
    const session = await res.json();
    if (!res.ok) {
      return NextResponse.json({ error: 'Commande introuvable' }, { status: 404 });
    }

    // Le Pass Podium a sa propre confirmation (/api/podium) : rien à livrer ici.
    if (!estPayee(session) || session.metadata?.kind === 'podium') {
      return NextResponse.json({ paid: false, status: session.payment_status });
    }
    return NextResponse.json({ paid: true, ...(await livreCommande(session)) });
  } catch (err) {
    console.error('Confirmation check error:', err);
    return NextResponse.json({ error: 'Erreur lors de la confirmation' }, { status: 500 });
  }
}
