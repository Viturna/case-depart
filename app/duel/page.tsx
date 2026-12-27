import React from 'react';
import type { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import DuelGame from '@/components/DuelGame';
import type { ProductItem } from '@/components/Card';
import productsData from '@/data/products.json';
import { chrono, genere, litDefi, numero } from '@/lib/duel';
import { SAISON } from '@/lib/saison';
import { pageMeta } from '@/lib/site';

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const p = await searchParams;
  const { defi } = litDefi(p);
  const title = defi ? `${chrono(defi.t)}. Tu fais mieux ?` : p.bande ? 'Rejoins ma bande au Duel' : 'Le Duel : un mini-sudoku par jour contre tes potes';
  const description = 'La même grille 6×6 pour tout le monde, un seul essai par jour. Le perdant prend un gage. Gratuit, sans compte.';
  const meta = pageMeta({ title, description, path: '/duel', image: 'accueil' });
  const images = [{ url: `/duel/image${defi ? `?t=${defi.t}` : ''}`, width: 1200, height: 630, alt: title }];
  return { ...meta, openGraph: { ...meta.openGraph, images }, twitter: { ...meta.twitter, images } };
}

export default async function DuelPage({ searchParams }: Props) {
  const { jour, defi } = litDefi(await searchParams);
  const carnet = (productsData as ProductItem[]).find((p) => p.slug === SAISON.carnet)!;
  return (
    <>
      <Header />
      <main>
        <DuelGame key={jour} jour={jour} numero={numero(jour)} {...genere(jour)} defi={defi} carnet={carnet} />
      </main>
      <Footer />
    </>
  );
}
