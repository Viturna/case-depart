import { NextResponse } from 'next/server';
import { creeBande, litBande } from '@/lib/duelBande';

const PANNE = NextResponse.json.bind(NextResponse, { error: 'Ta bande ne répond pas. Réessaie dans un instant.' }, { status: 500 });

export async function GET(req: Request) {
  try {
    // L'identifiant du joueur est secret : en-tête, jamais dans l'adresse.
    const bande = await litBande(new URL(req.url).searchParams.get('code') ?? '', req.headers.get('x-joueur'));
    if (!bande) return NextResponse.json({ error: 'Cette bande n’existe pas.' }, { status: 404 });
    return NextResponse.json(bande, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    console.error('Bande illisible :', err);
    return PANNE();
  }
}

export async function POST(req: Request) {
  try {
    const { nom } = await req.json().catch(() => ({}));
    const code = await creeBande(nom);
    if (code === undefined) return NextResponse.json({ error: 'Donne un nom à ta bande.' }, { status: 400 });
    if (code === null) return NextResponse.json({ error: 'Trop de bandes créées en ce moment. Réessaie dans une heure.' }, { status: 429 });
    return NextResponse.json({ code });
  } catch (err) {
    console.error('Bande non créée :', err);
    return PANNE();
  }
}
