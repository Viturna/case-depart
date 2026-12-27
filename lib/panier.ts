import produits from '@/data/products.json';

const carnetsDe = (slug: string) => produits.find((p) => p.slug === slug)?.carnets ?? [];

/** Enlève un produit dont tous les carnets sont déjà dans un lot du même panier : on ne paie pas deux fois. */
export const sansDoublons = <T extends { slug: string }>(panier: T[]): T[] =>
  panier.filter(({ slug }) => {
    const c = carnetsDe(slug);
    return c.length === 0 || !panier.some((autre) => {
      const lot = carnetsDe(autre.slug);
      return lot.length > c.length && c.every((x) => lot.includes(x));
    });
  });
