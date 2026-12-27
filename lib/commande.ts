import { recordOrder, type Telechargement } from './carnetDelivery';
import { sendOrderConfirmationEmail } from './mailer';

/** Session Checkout telle que renvoyée par l'API Stripe (champs utilisés ici). */
export interface SessionStripe {
  id: string;
  payment_status: string;
  amount_total: number | null;
  customer_details?: { email?: string | null } | null;
  customer_email?: string | null;
  metadata?: Record<string, string> | null;
}

// Un panier à 0 € n'est jamais « paid » : Stripe le marque « no_payment_required ».
export const estPayee = (s: SessionStripe) => s.payment_status === 'paid' || s.payment_status === 'no_payment_required';

export interface Livraison {
  orderNumber: string;
  customerEmail: string | null;
  totalAmount: string;
  telechargements: Telechargement[];
}

/** Enregistre la commande payée et envoie l'e-mail, une seule fois par session. */
export async function livreCommande(session: SessionStripe): Promise<Livraison> {
  const customerEmail = session.customer_details?.email || session.customer_email || session.metadata?.customer_email || null;
  const orderNumber = session.id.slice(-8).toUpperCase();
  const totalAmount = ((session.amount_total ?? 0) / 100).toFixed(2).replace('.', ',') + ' €';
  if (!customerEmail) return { orderNumber, customerEmail, totalAmount, telechargements: [] };

  let produits: string[] = [];
  try {
    produits = (JSON.parse(session.metadata?.items_json || '[]') as { slug: string }[]).map((i) => i.slug);
  } catch {
    console.error('items_json illisible pour la commande', orderNumber);
  }

  const { telechargements, complet, nouvelle } = await recordOrder({
    stripeSessionId: session.id,
    email: customerEmail,
    produits,
    montantCents: session.amount_total,
  });
  if (nouvelle) {
    await sendOrderConfirmationEmail({
      customerEmail,
      orderNumber,
      totalAmount,
      articles: session.metadata?.items_summary || 'Carnets Case Départ',
      telechargements,
      complet,
    });
  }
  return { orderNumber, customerEmail, totalAmount, telechargements };
}
