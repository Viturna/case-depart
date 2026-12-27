import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';
import productsData from '@/data/products.json';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...['', '/duel', '/carnets', '/jouer', '/cgv', '/mentions-legales', '/politique-confidentialite'].map((path) => ({ url: SITE_URL + path })),
    ...productsData.map((p) => ({
      url: `${SITE_URL}/carnets/${p.slug}`,
      images: [`${SITE_URL}/og/${p.slug}.jpg`],
    })),
  ];
}
