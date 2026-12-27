import { NextResponse } from 'next/server';
import productsData from '@/data/products.json';
import { produitsNonLivrables } from '@/lib/carnetDelivery';
import { sansDoublons } from '@/lib/panier';

interface CartItem {
  slug: string;
}

// Une valeur de metadata Stripe est limitée à 500 caractères : au-delà, le webhook ne saurait plus quoi livrer.
const MAX_ITEMS = 8;

export async function POST(req: Request) {
  try {
    const { items: recus, email, accord } = (await req.json()) as { items: CartItem[]; email?: string; accord?: boolean };

    const panier = Array.isArray(recus) ? sansDoublons(recus.filter((i) => i?.slug)) : [];
    if (panier.length === 0) {
      return NextResponse.json({ error: 'Le panier est vide' }, { status: 400 });
    }
    if (panier.length > MAX_ITEMS) {
      return NextResponse.json({ error: `${MAX_ITEMS} carnets maximum par commande.` }, { status: 400 });
    }

    if (accord !== true) {
      return NextResponse.json({ error: 'Coche la case des conditions de vente pour continuer.' }, { status: 400 });
    }

    // Nom et prix viennent du catalogue, jamais du navigateur.
    const items = panier.flatMap((i) => {
      const produit = productsData.find((p) => p.slug === i?.slug && p.disponibilite === 'dispo');
      return produit ? [{ slug: produit.slug, title: produit.nom, price: produit.prix }] : [];
    });
    const refuses = panier.filter((i) => !items.some((v) => v.slug === i?.slug)).map((i) => i?.slug);
    // Le catalogue annonce, la base décide : on ne vend que des carnets dont les PDF sont publiés.
    try {
      if (refuses.length === 0) refuses.push(...(await produitsNonLivrables(items.map((i) => i.slug))));
    } catch (err) {
      console.error('Checkout, disponibilité :', err);
      return NextResponse.json({ error: 'Le paiement est indisponible pour le moment. Rien n’a été débité.' }, { status: 503 });
    }
    if (refuses.length > 0) {
      const noms = refuses.map((slug) => productsData.find((p) => p.slug === slug)?.nom ?? 'un article inconnu').join(', ');
      return NextResponse.json({ error: `Pas encore disponible : ${noms}. Retire-le du panier puis réessaie.` }, { status: 400 });
    }

    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey) {
      return NextResponse.json({ error: 'Clé Stripe non configurée' }, { status: 500 });
    }

    const origin = req.headers.get('origin') || 'http://localhost:3000';

    // Build URL-encoded form body for Stripe API
    const params = new URLSearchParams();
    params.append('mode', 'payment');
    params.append('success_url', `${origin}/?success=true&session_id={CHECKOUT_SESSION_ID}`);
    params.append('cancel_url', `${origin}/?canceled=true`);
    if (email) {
      params.append('customer_email', email);
    }

    // Pass metadata to identify the items in webhooks or verification
    params.append('metadata[items_summary]', items.map((i) => i.title).join(', ').slice(0, 490));
    params.append('metadata[customer_email]', email || '');
    // Preuve de l'accord donné dans le panier (renonciation à la rétractation).
    params.append('metadata[accord_cgv]', new Date().toISOString());
    // Permet au webhook de retrouver les vrais carnets pour les liens de téléchargement.
    params.append(
      'metadata[items_json]',
      JSON.stringify(items.map((i) => ({ slug: i.slug })))
    );

    items.forEach((item, index) => {
      const unitAmountInCents = Math.round(item.price * 100);
      const name = `${item.title} (PDF A4 et A5 livret)`;

      params.append(`line_items[${index}][price_data][currency]`, 'eur');
      params.append(`line_items[${index}][price_data][unit_amount]`, unitAmountInCents.toString());
      params.append(`line_items[${index}][price_data][product_data][name]`, name);
      params.append(`line_items[${index}][quantity]`, '1');
    });

    const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${secretKey}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    });

    const data = await stripeRes.json();

    if (!stripeRes.ok) {
      console.error('Stripe API error:', data);
      return NextResponse.json(
        { error: 'Le paiement est indisponible pour le moment. Rien n’a été débité.' },
        { status: 502 }
      );
    }

    return NextResponse.json({ url: data.url });
  } catch (err: unknown) {
    console.error('Checkout error:', err);
    return NextResponse.json({ error: 'Erreur interne du serveur' }, { status: 500 });
  }
}

