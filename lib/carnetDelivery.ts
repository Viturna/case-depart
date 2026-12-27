import productsData from '@/data/products.json';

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

export const telechargementsProduits = (produits: string[]) => telechargementsDe(carnetsDe(produits));

/** Enregistre le lead Starter (idempotent sur l'e-mail, comme le workflow n8n C). */
export async function recordStarterLead(input: { email: string; consentement: boolean; theme: string; source: string }): Promise<void> {
  await supabaseRest('/rest/v1/leads_starter?on_conflict=email', {
    method: 'POST',
    headers: { Prefer: 'resolution=ignore-duplicates' },
    body: JSON.stringify(input),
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
      // Avant décembre 2026, une commande ne gardait qu'un slug : celui du carnet, ou du produit s'il n'était pas livrable.
      const produits = row.metadata?.produits ?? [row.carnet_slug];
      const carnets = row.metadata?.produits ? carnetsDe(produits) : [carnetsDe(produits), row.carnet_slug].flat();
      const noms = produits.map((slug) => productsData.find((p) => p.slug === slug)?.nom ?? nomDe(slug));
      const telechargements = await telechargementsDe(carnets);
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
      email: input.email,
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
