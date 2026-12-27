// Audience sans traceur : un total par jour et par action, rien sur la personne (ni cookie, ni identifiant, ni IP).
export const MESURES = [
  'visite', 'duel_commence', 'duel_fini', 'duel_partage', 'defi_ouvert', 'defi_fini', 'bande_creee', 'panier', 'paiement_ouvert',
] as const;
export type NomMesure = (typeof MESURES)[number];

export function mesure(nom: NomMesure) {
  try { navigator.sendBeacon('/api/mesure', nom); } catch { /* La mesure ne doit jamais gêner la page. */ }
}
