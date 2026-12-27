import { createHmac, timingSafeEqual } from 'node:crypto';

const TOLERANCE_S = 300;

/** Vérifie l'en-tête `stripe-signature` sur le corps brut de la requête. */
export function signatureValide(rawBody: string, header: string, secret: string): boolean {
  const parts = header.split(',').map((p) => p.trim().split('='));
  const t = parts.find(([k]) => k === 't')?.[1];
  if (!t || !(Math.abs(Date.now() / 1000 - Number(t)) <= TOLERANCE_S)) return false;
  const attendu = createHmac('sha256', secret).update(`${t}.${rawBody}`).digest();
  return parts.some(([k, v]) => {
    if (k !== 'v1' || !v) return false;
    const recu = Buffer.from(v, 'hex');
    return recu.length === attendu.length && timingSafeEqual(recu, attendu);
  });
}
