import React from 'react';
import Image from 'next/image';
import styles from './ThemeCover.module.css';
import GridPattern from './GridPattern';
import Doodle, { type DoodleName } from './Doodle';
import { getTheme } from '@/lib/themes';
import apercus from '@/data/apercus.json';
import type { ProductItem } from './Card';

// Seule la grille en ligne n'a pas de PDF, donc pas de vraie couverture.
const DESSINS: DoodleName[] = ['chrono', 'coupe', 'crayon', 'gomme'];

type CoverProduct = Pick<ProductItem, 'slug' | 'nom' | 'theme' | 'grilles'>;

export default function ThemeCover({ product, className = '', sizes = '(min-width: 768px) 260px, 36vw', priority = false }: {
  product: CoverProduct; className?: string; sizes?: string; priority?: boolean;
}) {
  if (product.slug in apercus) {
    return (
      <Image
        src={`/covers/${product.slug}-couv.webp`}
        alt={`Couverture : ${product.nom}`}
        className={`${styles.cover} ${className}`}
        width={900}
        height={1273}
        sizes={sizes}
        priority={priority}
      />
    );
  }

  const theme = getTheme(product.theme);
  return (
    <div className={`${styles.cover} ${className}`} style={{ background: theme.bg, color: theme.ink }} aria-hidden="true">
      {DESSINS.map((d, i) => <Doodle key={d} nom={d} className={`${styles.dessin} ${styles[`d${i}`]}`} />)}
      <span className={styles.edition}>Case Départ - Édition 2026</span>
      <GridPattern className={styles.grille} />
      <span className={styles.titre}>En ligne</span>
      <span className={styles.nombre}>{product.grilles}</span>
    </div>
  );
}
