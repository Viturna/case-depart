import React from 'react';
import styles from './ThemeCover.module.css';
import GridPattern from './GridPattern';
import Doodle, { type DoodleName } from './Doodle';
import { getTheme } from '@/lib/themes';
import { REAL_COVERS } from '@/lib/realCovers';
import type { ProductItem } from './Card';

// Dessins placés comme sur les vraies couvertures : dans les marges, autour de la grille.
const DESSINS: Record<string, DoodleName[]> = {
  noel: ['cracker', 'houx', 'boule', 'noeud'],
  'saint-valentin': ['coeur', 'noeud', 'coeur', 'coeur'],
  paques: ['oeuf', 'oeuf', 'noeud', 'oeuf'],
  'fete-musique': ['note', 'note', 'note', 'note'],
  multi: ['chauve-souris', 'coeur', 'oeuf', 'houx'],
  jouer: ['chrono', 'coupe', 'crayon', 'gomme'],
};

const TITRES: Record<string, string> = {
  'le-starter': 'Starter',
  'etape-noel': 'L’Étape',
  'tour-de-l-annee': '4 saisons',
  jouer: 'En ligne',
};

type CoverProduct = Pick<ProductItem, 'slug' | 'nom' | 'theme' | 'grilles'>;

export default function ThemeCover({ product, className = '' }: { product: CoverProduct; className?: string }) {
  const real = REAL_COVERS[product.slug];
  if (real) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={real} alt={`Couverture du ${product.nom}`} className={`${styles.cover} ${className}`} width={900} height={1273} />
    );
  }

  const theme = getTheme(product.theme);
  const dessins = DESSINS[product.slug] ?? DESSINS[product.theme] ?? DESSINS.multi;
  return (
    <div className={`${styles.cover} ${className}`} style={{ background: theme.bg, color: theme.ink }} aria-hidden="true">
      {dessins.map((d, i) => <Doodle key={i} nom={d} className={`${styles.dessin} ${styles[`d${i}`]}`} />)}
      <span className={styles.edition}>Case Départ - Édition 2026</span>
      <GridPattern className={styles.grille} />
      <span className={styles.titre}>{TITRES[product.slug] ?? theme.label}</span>
      <span className={styles.nombre}>{product.grilles}</span>
    </div>
  );
}
