import productsData from '@/data/products.json';
import parcoursData from '@/data/carnets-en-ligne.json';

// Relie un produit du site (champ `carnets` de data/products.json) aux carnets
// publiés dans Supabase (table `carnets`, bucket privé `pdfs`). La Collection en
// contient plusieurs ; ceux qui ne sont pas encore publiés arrivent dans la
// commande à leur sortie, car l'historique relit toujours la base.

const LIENS_VALABLES = 60 * 60 * 24 * 7;
const FORMATS = [
  { cle: 'A4', label: 'A4' },
  { cle: 'A5-livret', label: 'A5 livret' },
] as const;

export interface Telechargement {
  /** Slug du carnet dans la base, aussi adresse du jeu en ligne : /jouer/carnet/<slug>. */
  slug: string;
  nom: string;
  liens: { format: string; url: string }[];
}

function supabaseRest(path: string, init: RequestInit = {}): Promise<Response> | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return fetch(url + path, {
    ...init,
    cache: 'no-store',
    headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', ...init.headers },
  });
}

async function signPdfPath(pdfPath: string): Promise<string | null> {
  const res = await supabaseRest(`/storage/v1/object/sign/pdfs/${pdfPath}`, {
    method: 'POST',
    body: JSON.stringify({ expiresIn: LIENS_VALABLES }),
  });
  if (!res?.ok) return null;
  const { signedURL } = await res.json();
  return signedURL ? `${process.env.SUPABASE_URL}/storage/v1${signedURL}` : null;
}

const carnetsDe = (slugs: string[]) =>
  Array.from(new Set(slugs.flatMap((slug) => productsData.find((p) => p.slug === slug)?.carnets ?? [])));

const nomDe = (carnet: string) => productsData.find((p) => p.carnets.length === 1 && p.carnets[0] === carnet)?.nom;

/** Liens signés (A4 et A5 livret) des carnets publiés, dans l'ordre demandé. */
async function telechargementsDe(carnets: string[]): Promise<Telechargement[]> {
  if (carnets.length === 0) return [];
  const res = await supabaseRest(
    `/rest/v1/carnets?slug=in.(${carnets.map(encodeURIComponent).join(',')})&statut=eq.pret&select=slug,titre,pdf_paths`
  );
  if (!res?.ok) return [];
  const rows: { slug: string; titre: string; pdf_paths: Record<string, string> | null }[] = await res.json();

  const resultats = await Promise.all(
    carnets.flatMap((slug) => rows.filter((r) => r.slug === slug)).map(async (row) => ({
      slug: row.slug,
      nom: nomDe(row.slug) ?? row.titre,
      liens: (await Promise.all(
        FORMATS.map(async ({ cle, label }) => {
          const pdfPath = row.pdf_paths?.[cle];
          const url = pdfPath ? await signPdfPath(pdfPath) : null;
          return url ? [{ format: label, url }] : [];
        })
      )).flat(),
    }))
  );
  return resultats.filter((r) => r.liens.length > 0);
}

/** Produits dont au moins un carnet n'a pas ses PDF publiés. Lève une erreur si la base ne répond pas : dans le doute, on ne vend pas. */
export async function produitsNonLivrables(produits: string[]): Promise<string[]> {
  const res = await supabaseRest(`/rest/v1/carnets?slug=in.(${carnetsDe(produits).map(encodeURIComponent).join(',')})&statut=eq.pret&select=slug,pdf_paths`);
  if (!res?.ok) throw new Error('Carnets publiés illisibles');
  const rows: { slug: string; pdf_paths: Record<string, string> | null }[] = await res.json();
  const prets = rows.filter((r) => FORMATS.every(({ cle }) => r.pdf_paths?.[cle])).map((r) => r.slug);
  return produits.filter((p) => { const c = carnetsDe([p]); return c.length === 0 || c.some((slug) => !prets.includes(slug)); });
}

export const telechargementsProduits = (produits: string[]) => telechargementsDe(carnetsDe(produits));

const HEURE = 60 * 60 * 1000;
const STARTERS_PAR_HEURE = 60;

/**
 * Enregistre le lead Starter et réserve l'envoi : un e-mail par adresse et par heure, et un plafond pour tout le site.
 * La base tranche, donc deux demandes simultanées ne partent pas deux fois.
 */
export async function reserveStarter(input: { email: string; consentement: boolean; theme: string; source: string }): Promise<'envoyer' | 'deja' | 'plein'> {
  const ilYAUneHeure = encodeURIComponent(new Date(Date.now() - HEURE).toISOString());
  const recents = await supabaseRest(`/rest/v1/leads_starter?dernier_envoi=gt.${ilYAUneHeure}&select=id&limit=${STARTERS_PAR_HEURE}`);
  if (!recents?.ok) throw new Error('Leads Starter illisibles');
  if ((await recents.json()).length >= STARTERS_PAR_HEURE) return 'plein';

  const nouveau = await supabaseRest('/rest/v1/leads_starter?on_conflict=email', {
    method: 'POST',
    headers: { Prefer: 'resolution=ignore-duplicates,return=representation' },
    body: JSON.stringify(input),
  });
  if (!nouveau?.ok) throw new Error('Lead Starter non enregistré');
  if ((await nouveau.json()).length > 0) return 'envoyer';

  const reserve = await supabaseRest(`/rest/v1/leads_starter?email=eq.${encodeURIComponent(input.email)}&dernier_envoi=lt.${ilYAUneHeure}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({ dernier_envoi: new Date().toISOString() }),
  });
  if (!reserve?.ok) throw new Error('Envoi Starter non réservé');
  return (await reserve.json()).length > 0 ? 'envoyer' : 'deja';
}

/** L'e-mail n'est pas parti : la personne peut réessayer tout de suite. */
export async function libereStarter(email: string): Promise<void> {
  await supabaseRest(`/rest/v1/leads_starter?email=eq.${encodeURIComponent(email)}`, {
    method: 'PATCH',
    body: JSON.stringify({ dernier_envoi: new Date(0).toISOString() }),
  });
}

export interface OrderSummary {
  id: string;
  createdAt: string;
  nom: string;
  montantCents: number | null;
  statut: 'recue' | 'livree' | 'erreur';
  telechargements: Telechargement[];
}

interface LigneCommande { carnet_slug: string; metadata: { produits?: string[] } | null }

// Avant décembre 2026, une commande ne gardait qu'un slug : celui du carnet, ou du produit s'il n'était pas livrable.
const carnetsDeCommande = (row: LigneCommande) =>
  row.metadata?.produits ? carnetsDe(row.metadata.produits) : [...carnetsDe([row.carnet_slug]), row.carnet_slug];

export interface GrilleCarnet {
  label: string;
  niveau: 'echauffement' | 'sprint' | 'marathon' | 'finale';
  puzzle: string;
  solution: string;
}

interface PauseCommune { id: string; titre: string; couleurs: Record<string, string>; kaz: string; anecdote?: string }
/** Un ravitaillement du carnet, tel que l'écrit automation/scripts/build-enligne.js. */
export type Pause = PauseCommune & (
  | { type: 'quiz'; questions: { affirmation: string; vrai: boolean; reponse: string }[] }
  | { type: 'familles'; mots: string[]; familles: { nom: string; mots: string[] }[] }
  | { type: 'bingo'; cases: string[]; consigne?: string }
  | { type: 'tirage'; textes: string[]; grille: string; etoile: number }
  | { type: 'dessin'; indice: string; nom: string; dessin: string[]; lignes: number[][]; colonnes: number[][] }
  | {
    type: 'enquete'; pitch: string; suspects: string[]; objets: string[]; lieux: string[]; indices: string[];
    preuve: string; coupable: string; solution: { suspect: string; objet: string; lieu: string }[];
  }
);
export type EtapeGrille = GrilleCarnet & { type: 'grille'; defi?: string; etoile?: number };
export type Etape = EtapeGrille | Pause;

const PARCOURS = parcoursData as unknown as Record<string, (Pause | { type: 'grille'; label: string; defi: string; etoile?: number })[]>;

/** Grilles de la base et ravitaillements du fichier, dans l'ordre du PDF. Carnet absent du fichier : ses grilles seules. */
function etapesDe(slug: string, grilles: GrilleCarnet[]): Etape[] {
  const parcours = Object.hasOwn(PARCOURS, slug) ? PARCOURS[slug] : null;
  if (!parcours) return grilles.map((g) => ({ ...g, type: 'grille' as const }));
  return parcours.flatMap((e): Etape[] => {
    if (e.type !== 'grille') return [e];
    const g = grilles.find((x) => x.label === e.label);
    return g ? [{ ...g, ...e }] : [];
  });
}

// Ordre du PDF : par thème (T1-, T2-… du Tour de l'année), puis par niveau, puis par position.
const NIVEAUX = ['echauffement', 'sprint', 'marathon', 'finale'];
const rang = (g: GrilleCarnet & { position: number }) =>
  Number(/^T(\d+)-/.exec(g.label)?.[1] ?? 0) * 10000 + NIVEAUX.indexOf(g.niveau) * 1000 + g.position;

/** Grilles et ravitaillements d'un carnet, seulement si une commande de cet e-mail le contient. L'e-mail doit venir de la session. */
export async function carnetAchete(email: string, slug: string): Promise<{ nom: string; etapes: Etape[] } | null> {
  const commandes = await supabaseRest(`/rest/v1/commandes?email=eq.${encodeURIComponent(email)}&select=carnet_slug,metadata`);
  if (!commandes?.ok) return null;
  if (!((await commandes.json()) as LigneCommande[]).some((c) => carnetsDeCommande(c).includes(slug))) return null;

  const res = await supabaseRest(
    `/rest/v1/carnets?slug=eq.${encodeURIComponent(slug)}&statut=eq.pret&select=titre,grilles(label,niveau,position,puzzle,solution)`
  );
  if (!res?.ok) return null;
  const [carnet]: { titre: string; grilles: (GrilleCarnet & { position: number })[] }[] = await res.json();
  if (!carnet?.grilles.length) return null;
  return {
    nom: nomDe(slug) ?? carnet.titre,
    etapes: etapesDe(slug, carnet.grilles.sort((a, b) => rang(a) - rang(b)).map(({ label, niveau, puzzle, solution }) => ({ label, niveau, puzzle, solution }))),
  };
}

/** Historique de commandes pour le tableau de bord /compte, par e-mail du compte connecté. */
export async function getOrdersForEmail(email: string): Promise<OrderSummary[]> {
  const res = await supabaseRest(
    `/rest/v1/commandes?email=eq.${encodeURIComponent(email)}&order=created_at.desc&select=id,created_at,carnet_slug,montant_cents,statut,metadata`
  );
  if (!res?.ok) return [];
  const rows: {
    id: string; created_at: string; carnet_slug: string; montant_cents: number | null;
    statut: OrderSummary['statut']; metadata: { produits?: string[] } | null;
  }[] = await res.json();

  return Promise.all(
    rows.map(async (row) => {
      const produits = row.metadata?.produits ?? [row.carnet_slug];
      const noms = produits.map((slug) => productsData.find((p) => p.slug === slug)?.nom ?? nomDe(slug));
      const telechargements = await telechargementsDe(carnetsDeCommande(row));
      return {
        id: row.id,
        createdAt: row.created_at,
        nom: noms.filter(Boolean).join(', ') || telechargements[0]?.nom || row.carnet_slug,
        montantCents: row.montant_cents,
        statut: row.statut,
        telechargements,
      };
    })
  );
}

/**
 * Enregistre la commande (une ligne par session Stripe) et renvoie ses liens.
 * `nouvelle` est faux si elle existait déjà : le webhook et la page de retour
 * passent tous les deux ici, un seul doit envoyer l'e-mail.
 */
export async function recordOrder(input: {
  stripeSessionId: string; email: string; produits: string[]; montantCents: number | null;
}): Promise<{ telechargements: Telechargement[]; complet: boolean; nouvelle: boolean }> {
  const carnets = carnetsDe(input.produits);
  const telechargements = await telechargementsDe(carnets);
  const complet = carnets.length > 0 && telechargements.length === carnets.length;

  const res = await supabaseRest('/rest/v1/commandes?on_conflict=stripe_session_id', {
    method: 'POST',
    headers: { Prefer: 'resolution=ignore-duplicates,return=representation' },
    body: JSON.stringify({
      stripe_session_id: input.stripeSessionId,
      // Supabase garde les e-mails des comptes en minuscules : même forme ici, sinon l'acheteur ne retrouve rien.
      email: input.email.trim().toLowerCase(),
      carnet_slug: carnets[0] ?? 'inconnu',
      format: 'A4',
      montant_cents: input.montantCents,
      statut: telechargements.length > 0 ? 'livree' : 'recue',
      metadata: { produits: input.produits },
    }),
  });
  if (res && !res.ok) console.error('Commande non enregistrée :', res.status, await res.text());
  const nouvelle = !res?.ok || (await res.json()).length > 0;

  return { telechargements, complet, nouvelle };
}
