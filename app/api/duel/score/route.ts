import { NextResponse } from 'next/server';
import { noteScore } from '@/lib/duelBande';

export async function POST(req: Request) {
  try {
    const etat = await noteScore((await req.json().catch(() => null)) ?? {});
    if (etat === 'invalide') return NextResponse.json({ error: 'Score invalide.' }, { status: 400 });
    if (etat === 'plein') return NextResponse.json({ error: 'Cette bande est complète pour aujourd’hui.' }, { status: 409 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Score de duel non enregistré :', err);
    return NextResponse.json({ error: 'Ton score n’est pas parti. Réessaie dans un instant.' }, { status: 500 });
  }
}
