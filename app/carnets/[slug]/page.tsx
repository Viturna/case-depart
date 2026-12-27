import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import JsonLd from '@/components/JsonLd';
import ProductDetailClient from '@/components/ProductDetailClient';
import apercusData from '@/data/apercus.json';
import productsData from '@/data/products.json';
import type { ProductItem } from '@/components/Card';
import { pageMeta, SITE_NAME, SITE_URL } from '@/lib/site';

const products = productsData as ProductItem[];

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = products.find((p) => p.slug === slug);
  if (!product) return {};
  return pageMeta({
    title: `${product.nom.replace(' — ', ' ')} : sudoku à imprimer`,
    description: product.description,
    path: `/carnets/${product.slug}`,
    image: product.slug,
  });
}

function schema(product: ProductItem) {
  const url = `${SITE_URL}/carnets/${product.slug}`;
  const images = [`${SITE_URL}/og/${product.slug}.jpg`];
  if (product.slug in apercusData) {
    images.unshift(...['couv', 'grille', 'ravito'].map((page) => `${SITE_URL}/covers/${product.slug}-${page}.webp`));
  }
  const graph: object[] = [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Accueil', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Carnets', item: `${SITE_URL}/carnets` },
        { '@type': 'ListItem', position: 3, name: product.nom, item: url },
      ],
    },
  ];
  // Pas de fiche produit pour un carnet qu'on ne peut pas encore acheter : Google exige une offre réelle.
  if (product.disponibilite === 'dispo') {
    graph.push({
      '@type': 'Product',
      name: product.nom,
      description: `${product.description} ${product.details}`,
      sku: product.slug,
      image: images,
      category: 'Carnet de sudoku à imprimer (PDF)',
      brand: { '@type': 'Brand', name: SITE_NAME },
      offers: {
        '@type': 'Offer',
        url,
        price: product.prix.toFixed(2),
        priceCurrency: 'EUR',
        availability: 'https://schema.org/InStock',
        seller: { '@type': 'Organization', name: SITE_NAME },
      },
    });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = products.find((p) => p.slug === slug);
  if (!product) notFound();

  return (
    <>
      <JsonLd data={schema(product)} />
      <ProductDetailClient product={product} allProducts={products} />
    </>
  );
}
