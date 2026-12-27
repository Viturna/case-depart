import { NextResponse } from 'next/server';
import { libereStarter, reserveStarter, telechargementsProduits } from '@/lib/carnetDelivery';
import { sendStarterEmail } from '@/lib/mailer';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  try {
    const { email, consentement } = (await req.json()) as { email?: string; consentement?: boolean };
    const trimmedEmail = String(email || '').trim().toLowerCase();

    if (trimmedEmail.length > 254 || !EMAIL_RE.test(trimmedEmail)) {
      return NextResponse.json({ error: 'E-mail invalide' }, { status: 400 });
    }
    if (!consentement) {
      return NextResponse.json({ error: 'Consentement requis' }, { status: 400 });
    }

    const envoi = await reserveStarter({ email: trimmedEmail, consentement: true, theme: 'noel', source: 'site' });
    if (envoi === 'plein') {
      return NextResponse.json({ error: 'Trop de demandes en ce moment. Réessaie dans une heure.' }, { status: 429 });
    }
    // Déjà parti il y a moins d'une heure : pas de deuxième e-mail.
    if (envoi === 'deja') return NextResponse.json({ ok: true });

    const telechargements = await telechargementsProduits(['le-starter']);
    if (telechargements.length === 0 || !(await sendStarterEmail(trimmedEmail, telechargements))) {
      await libereStarter(trimmedEmail);
      return NextResponse.json({ error: 'Le Starter n’a pas pu partir. Réessaie dans un instant.' }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Starter lead error:', err);
    return NextResponse.json({ error: 'Erreur interne' }, { status: 500 });
  }
}
