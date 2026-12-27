import { NextResponse } from 'next/server';
import { recordStarterLead, telechargementsProduits } from '@/lib/carnetDelivery';
import { sendStarterEmail } from '@/lib/mailer';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  try {
    const { email, consentement } = (await req.json()) as { email?: string; consentement?: boolean };
    const trimmedEmail = String(email || '').trim();

    if (!EMAIL_RE.test(trimmedEmail)) {
      return NextResponse.json({ error: 'E-mail invalide' }, { status: 400 });
    }
    if (!consentement) {
      return NextResponse.json({ error: 'Consentement requis' }, { status: 400 });
    }

    await recordStarterLead({ email: trimmedEmail, consentement: true, theme: 'noel', source: 'site' });

    const telechargements = await telechargementsProduits(['le-starter']);
    if (telechargements.length === 0 || !(await sendStarterEmail(trimmedEmail, telechargements))) {
      return NextResponse.json({ error: 'Le Starter n’a pas pu partir. Réessaie dans un instant.' }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Starter lead error:', err);
    return NextResponse.json({ error: 'Erreur interne' }, { status: 500 });
  }
}
