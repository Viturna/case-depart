'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Button from '@/components/Button';
import Doodle from '@/components/Doodle';
import StarterForm from '@/components/StarterForm';
import ThemeCover from '@/components/ThemeCover';
import Split from '@/components/Split';
import Accordion from '@/components/Accordion';
import ProductCard, { Eventail } from '@/components/ProductCard';
import type { ProductItem } from '@/components/Card';
import { getTheme } from '@/lib/themes';
import apercusData from '@/data/apercus.json';
import { useCart } from '@/context/CartContext';
import styles from '@/app/carnets/[slug]/page.module.css';

interface ProductDetailClientProps {
  product: ProductItem;
  allProducts: ProductItem[];
}

const PAGES = [
  { id: 'couv', label: 'Couverture' },
  { id: 'grille', label: 'Grille' },
  { id: 'ravito', label: 'Ravitaillement' },
  { id: 'corrections', label: 'Corrections' },
] as const;

type PageId = (typeof PAGES)[number]['id'];

// Pages, numéros et parcours lus dans les vrais PDF (automation/scripts/build-images.js).
const APERCUS = apercusData as Record<string, {
  total: number;
  niveauGrille: string;
  pages: Record<PageId, number>;
  parcours: { titre: string; de: number; a: number; texte: string }[];
}>;

/** Un lot n'a pas de PDF à lui : ses pages intérieures viennent du Tour de l'année. */
const apercuSlug = (product: ProductItem) => (product.slug in APERCUS ? product.slug : 'tour-de-l-annee');

function legende(id: PageId, product: ProductItem) {
  const { pages, niveauGrille } = APERCUS[apercuSlug(product)];
  return {
    couv: 'La couverture, imprimable en A4 et en A5.',
    grille: `Page ${pages.grille} : une grille ${niveauGrille}, avec sa case chrono.`,
    ravito: `Page ${pages.ravito} : la pause jeux.`,
    corrections: 'En fin de carnet : toutes les solutions, pour les jours sans.',
  }[id];
}

function parcoursDe(product: ProductItem, allProducts: ProductItem[]) {
  if (product.slug in APERCUS) {
    return APERCUS[product.slug].parcours.map((e) => ({
      titre: e.titre, texte: e.texte, page: e.de === e.a ? `P. ${e.de}` : `P. ${e.de} à ${e.a}`,
    }));
  }
  return product.carnets.flatMap((carnet) => {
    const p = allProducts.find((a) => a.carnets.length === 1 && a.carnets[0] === carnet);
    return p ? [{ titre: p.nom, texte: p.disponibilite === 'bientot' ? `Sortie : ${p.dateDispo}.` : `${p.grilles}, disponible tout de suite.`, page: p.pages }] : [];
  });
}

const avantages = [
  { titre: 'Imprime chez toi', texte: 'PDF reçus tout de suite, en A4 et en A5 livret.', icon: 'crayon' },
  { titre: 'Noir et blanc OK', texte: 'Grilles pensées pour ménager ton encre.', icon: 'gomme' },
  { titre: 'Des pauses dedans', texte: 'Des mini-jeux et des histoires vraies entre deux grilles.', icon: 'tasse' },
  { titre: 'En ligne aussi', texte: 'Les grilles au chrono et les ravitaillements se jouent aussi sur le site.', icon: 'chrono' },
] as const;

const faq = [
  { question: 'Je reçois quoi exactement ?', answer: 'Un e-mail avec deux PDF par carnet : la version A4 pleine page et la version A5 livret à plier. Les liens restent aussi dans ton compte si tu en as un.' },
  { question: 'Comment imprimer la version livret ?', answer: 'Imprime le PDF « A5 livret » en A4 paysage, recto-verso, retournement sur les bords courts, à 100 %. Plie la pile en deux, agrafe au milieu : les pages sont déjà dans le bon ordre.' },
  { question: 'Ça s’imprime bien en noir et blanc ?', answer: 'Oui. Grilles et chiffres sont tracés en contraste franc, lisibles sur n’importe quelle imprimante de bureau.' },
  { question: 'Je débute, c’est pour moi ?', answer: 'Oui. Les règles sont sur la première page, et les grilles d’Échauffement ont déjà 38 à 45 chiffres posés sur 81.' },
];

// Une vraie page du carnet
function Page({ id, product, sizes, priority }: { id: PageId; product: ProductItem; sizes: string; priority?: boolean }) {
  if (id === 'couv') {
    return product.slug in APERCUS
      ? <ThemeCover product={product} className={styles.couverture} sizes={sizes} priority={priority} />
      : <Eventail slug={product.slug} className={styles.eventail} />;
  }
  return (
    <Image
      src={`/covers/${apercuSlug(product)}-${id}.webp`}
      alt={`${PAGES.find((p) => p.id === id)!.label} : ${product.nom}`}
      className={styles.sheet}
      width={900}
      height={1273}
      sizes={sizes}
    />
  );
}

export default function ProductDetailClient({ product, allProducts }: ProductDetailClientProps) {
  const { addItem } = useCart();
  const [page, setPage] = useState<PageId>('couv');

  const theme = getTheme(product.theme);
  const soon = product.disponibilite === 'bientot';
  const free = product.prix === 0;
  const priceLabel = free ? 'Gratuit' : product.prix.toFixed(2).replace('.', ',') + ' €';
  const specs = ['PDF', !free && 'Jouable en ligne', product.grilles, product.pages, product.format, 'Corrections incluses'].filter(Boolean);

  const handleAddToCart = () => {
    addItem({
      slug: product.slug,
      nom: product.nom,
      prix: product.prix,
      prixAffiche: priceLabel,
      theme: product.theme,
    });
  };

  // Même thème d'abord, puis le reste ; jamais le produit affiché
  const related = allProducts
    .filter((p) => p.slug !== product.slug)
    .sort((a, b) => Number(b.theme === product.theme) - Number(a.theme === product.theme))
    .slice(0, 3);

  const collection = allProducts.find((p) => p.slug === 'la-collection');

  return (
    <>
      <Header />

      <main style={{ '--curseur': theme.fonce } as React.CSSProperties}>
        <nav className={`container label ${styles.crumbs}`} aria-label="Fil d'Ariane">
          <Link href="/">Accueil</Link>
          <span aria-hidden="true">/</span>
          <Link href="/carnets">Carnets</Link>
          <span aria-hidden="true">/</span>
          <span className="muted" aria-current="page">{product.nom}</span>
        </nav>

        {/* Achat : visuel à gauche, infos à droite */}
        <section className={`container ${styles.buy}`} aria-labelledby="produit-titre">
          <div className={styles.gallery}>
            <div className={styles.stage} style={{ '--fond': theme.bg } as React.CSSProperties}>
              <div key={page} className={styles.page}><Page id={page} product={product} sizes="(min-width: 768px) 460px, 80vw" priority /></div>
            </div>
            <div className={styles.thumbs} role="group" aria-label="Pages du carnet">
              {PAGES.map((p) => (
                <button key={p.id} type="button" className={styles.thumb} aria-pressed={page === p.id} onClick={() => setPage(p.id)}>
                  {p.label}
                </button>
              ))}
            </div>
            <p className={`muted ${styles.legend}`} aria-live="polite">{legende(page, product)}</p>
          </div>

          <div className={styles.info}>
            <Split as="h1" id="produit-titre" trigger="load" className={`title ${styles.h1}`} lines={[product.nom]} />
            <div className={styles.desc}>
              <p>{product.description}</p>
              <p className={styles.details}>{product.details}</p>
            </div>

            <p className={`title tabular ${styles.price}`}>
              {soon ? 'Bientôt' : priceLabel}
              {product.prixBarre && !soon && <s className={`muted ${styles.priceOld}`}>{product.prixBarre}</s>}
            </p>

            {soon ? (
              <Button size="lg" fullWidth disabled>Sortie : {product.dateDispo}</Button>
            ) : free ? (
              <StarterForm />
            ) : (
              <Button size="lg" fullWidth onClick={handleAddToCart}>{`Ajouter au panier · ${priceLabel}`}</Button>
            )}

            <p className={`label ${styles.specs}`}>{specs.join(' · ')}</p>
          </div>
        </section>

        {/* Avantages */}
        <section className="bloc ton-menthe" aria-label="Les avantages du carnet">
          <ul className={`container ${styles.perksList}`}>
            {avantages.map((a) => (
              <li key={a.titre} className={styles.perk} data-reveal>
                <Doodle nom={a.icon} className={styles.icon} />
                <h2 className={styles.perkTitle}>{a.titre}</h2>
                <p className={`muted ${styles.perkText}`}>{a.texte}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Aperçu des pages + parcours */}
        <section className={`container ${styles.section}`} aria-labelledby="apercu-titre">
          <div className={styles.head}>
            <Split as="h2" id="apercu-titre" className={`title ${styles.h2}`} lines={['Ce qu’il y a dedans']} />
          </div>
          <div className={styles.previews}>
            {PAGES.map((p) => (
              <figure key={p.id} className={styles.preview} data-reveal>
                <Page id={p.id} product={product} sizes="(min-width: 768px) 320px, 45vw" />
                <figcaption className="label muted">{p.label}</figcaption>
              </figure>
            ))}
          </div>
          <ol className={styles.parcours}>
            {parcoursDe(product, allProducts).map((e) => (
              <li key={e.titre} className={styles.etape}>
                <span className={styles.etapeTitre}>{e.titre}</span>
                <span className={`muted ${styles.etapeDesc}`}>{e.texte}</span>
                <span className={`label tabular ${styles.etapePage}`}>{e.page}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* FAQ */}
        <section className={`container ${styles.section} ${styles.faq}`} aria-labelledby="faq-titre">
          <div className={styles.head}>
            <Split as="h2" id="faq-titre" className={`title ${styles.h2}`} lines={['Avant de partir']} />
          </div>
          <Accordion items={faq} defaultOpenIndex={0} />
        </section>

        {/* La Collection, si elle est en vente et sauf sur sa propre fiche */}
        {collection?.disponibilite === 'dispo' && product.slug !== collection.slug && (
          <section className="bloc ton-lilas" aria-labelledby="upsell-titre">
            <div className={`container ${styles.upsellInner}`}>
              <div>
                <Split as="h2" id="upsell-titre" className={`title ${styles.h2}`} lines={['Toute la saison', 'd’un coup']} />
                <p className={styles.upsellText}>{collection.description}</p>
              </div>
              <div className={styles.upsellBuy}>
                <p className={`title tabular ${styles.price}`}>
                  {collection.prixAffiche}
                  {collection.prixBarre && <s className={styles.priceOld}>{collection.prixBarre}</s>}
                </p>
                <Button href={`/carnets/${collection.slug}`} size="lg" variant="dark">Voir La Collection</Button>
              </div>
            </div>
          </section>
        )}

        {/* Carnets similaires */}
        <section className={`container ${styles.section}`} aria-labelledby="similaires-titre">
          <div className={styles.head}>
            <Split as="h2" id="similaires-titre" className={`title ${styles.h2}`} lines={['Carnets similaires']} />
          </div>
          <div className={styles.related}>
            {related.map((p) => (
              <div key={p.slug} data-reveal>
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
