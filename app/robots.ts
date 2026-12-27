import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

// Les pages de compte ne sont pas bloquées ici : elles portent un noindex, que les robots doivent pouvoir lire.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/auth/'] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
