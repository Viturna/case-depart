import type { Metadata } from 'next';

export const SITE_URL = 'https://case-depart.viturna.fr';
export const SITE_NAME = 'Case Départ';

/** Métadonnées d'une page publique : canonique, Open Graph et carte X, avec son image de partage (public/og). */
export function pageMeta({ title, description, path, image, absolute = false }: {
  title: string; description: string; path: string; image: string; absolute?: boolean;
}): Metadata {
  const images = [{ url: `/og/${image}.jpg`, width: 1200, height: 630, alt: title }];
  return {
    title: absolute ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { type: 'website', locale: 'fr_FR', siteName: SITE_NAME, title, description, url: path, images },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}
