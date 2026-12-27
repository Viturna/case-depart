import { randomBytes } from 'node:crypto';
import { createAdminClient } from '@/lib/supabase/admin';
import { aujourdhui, veille } from '@/lib/duel';

const BANDES_PAR_HEURE = 100;
const JOUEURS_MAX = 50;
const CONSERVATION_JOURS = 90;
const CODE = /^[A-Za-z0-9_-]{12}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const ilYA = (jours: number) => aujourdhui(new Date(Date.now() - jours * 86_400_000));
const propre = (s: unknown, max: number) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

export interface Bande {
  code: string; nom: string;
  /** Jours de suite où au moins deux personnes ont joué. */
  serie: number;
  scores: { pseudo: string; secondes: number; erreurs: number; victoires: number; toi: boolean }[];
}

/** `null` : trop de bandes créées dans l'heure. */
export async function creeBande(nomSaisi: unknown): Promise<string | null | undefined> {
  const nom = propre(nomSaisi, 30);
  if (!nom) return undefined;
  const admin = createAdminClient();
  const { count, error } = await admin.from('duel_bandes').select('code', { count: 'exact', head: true })
    .gt('created_at', new Date(Date.now() - 3_600_000).toISOString());
  if (error) throw error;
  if ((count ?? 0) >= BANDES_PAR_HEURE) return null;
  const code = randomBytes(9).toString('base64url');
  const cree = await admin.from('duel_bandes').insert({ code, nom });
  if (cree.error) throw cree.error;
  return code;
}

export async function litBande(code: string, joueur: string | null): Promise<Bande | null> {
  if (!CODE.test(code)) return null;
  const admin = createAdminClient();
  // shortcut: 1000 lignes au plus, soit 60 jours pour une bande de 16 ; au-delà, calculer la série en SQL.
  const [bande, lignes] = await Promise.all([
    admin.from('duel_bandes').select('nom').eq('code', code).maybeSingle(),
    admin.from('duel_scores').select('jour, joueur, pseudo, secondes, erreurs').eq('bande', code).gte('jour', ilYA(60))
      .order('jour', { ascending: false }).order('secondes').limit(1000),
  ]);
  if (bande.error || lignes.error) throw bande.error ?? lignes.error;
  if (!bande.data) return null;

  const parJour = new Map<string, typeof lignes.data>();
  for (const l of lignes.data) parJour.set(l.jour, [...(parJour.get(l.jour) ?? []), l]);
  const jour = aujourdhui();
  const actif = (j: string) => (parJour.get(j)?.length ?? 0) >= 2;
  let serie = 0;
  // La série d'hier tient encore : la journée n'est pas finie.
  for (let j = actif(jour) ? jour : veille(jour); actif(j); j = veille(j)) serie++;

  const semaine = ilYA(6);
  const victoires = new Map<string, number>();
  for (const [j, scores] of parJour) {
    if (j < semaine || scores.length < 2) continue;
    for (const s of scores.filter((x) => x.secondes === scores[0].secondes)) victoires.set(s.joueur, (victoires.get(s.joueur) ?? 0) + 1);
  }
  return {
    code, nom: bande.data.nom, serie,
    scores: (parJour.get(jour) ?? []).map((s) => ({
      pseudo: s.pseudo, secondes: s.secondes, erreurs: s.erreurs, victoires: victoires.get(s.joueur) ?? 0, toi: s.joueur === joueur,
    })),
  };
}

/** Le temps vient de l'appareil : entre potes, sans rien à gagner, tricher n'a pas d'intérêt. */
export async function noteScore(s: { code?: unknown; jour?: unknown; joueur?: unknown; pseudo?: unknown; secondes?: unknown; erreurs?: unknown }): Promise<'ok' | 'invalide' | 'plein'> {
  const pseudo = propre(s.pseudo, 20);
  const { code, jour, joueur, secondes, erreurs } = s;
  const jourOk = jour === aujourdhui() || jour === veille(aujourdhui());
  if (!CODE.test(String(code)) || !UUID.test(String(joueur)) || !jourOk || !pseudo
    || !Number.isInteger(secondes) || (secondes as number) < 1 || (secondes as number) > 5999
    || !Number.isInteger(erreurs) || (erreurs as number) < 0 || (erreurs as number) > 99) return 'invalide';

  const admin = createAdminClient();
  const { count } = await admin.from('duel_scores').select('joueur', { count: 'exact', head: true }).match({ bande: code, jour });
  if ((count ?? 0) >= JOUEURS_MAX) return 'plein';
  // Le premier score du jour reste : un seul essai.
  const { error } = await admin.from('duel_scores')
    .upsert({ bande: code, jour, joueur, pseudo, secondes, erreurs }, { onConflict: 'bande,jour,joueur', ignoreDuplicates: true });
  if (error?.code === '23503') return 'invalide';
  if (error) throw error;
  await admin.from('duel_scores').delete().lt('jour', ilYA(CONSERVATION_JOURS));
  return 'ok';
}
