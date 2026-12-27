import React from 'react';
import Link from 'next/link';
import styles from './ProductCard.module.css';
import ThemeCover from './ThemeCover';
import { getTheme } from '@/lib/themes';
import type { ProductItem } from './Card';

const EVENTAIL = [
  { slug: 'carnet-saint-valentin', nom: 'Carnet Saint-Valentin', theme: 'saint-valentin' },
  { slug: 'carnet-halloween', nom: 'Carnet d’Halloween', theme: 'halloween' },
  { slug: 'carnet-noel', nom: 'Carnet de Noël', theme: 'noel' },
];

// La Collection : trois couvertures en éventail, dans une boîte positionnée par le parent.
export function Eventail({ className = '' }: { className?: string }) {
  return (
    <div className={`${styles.eventail} ${className}`}>
      {EVENTAIL.map((c) => <ThemeCover key={c.slug} product={c} className={styles.cover} />)}
    </div>
  );
}

// Carte produit : la couverture posée sur un fond clair de son thème, qui se redresse au survol.
export default function ProductCard({ product, href }: { product: ProductItem; href?: string }) {
  const theme = getTheme(product.theme);
  const soon = product.disponibilite === 'bientot';

  return (
    <article style={{ '--curseur': theme.fonce } as React.CSSProperties}>
      <Link href={href ?? `/carnets/${product.slug}`} className={styles.link}>
        <div className={styles.visual} style={{ '--fond': theme.bg } as React.CSSProperties}>
          {product.slug === 'la-collection' ? (
            <Eventail />
          ) : (
            <ThemeCover product={product} className={styles.cover} />
          )}
          {product.badge && <span className={styles.badge}><span>{product.badge}</span></span>}
        </div>
        <div className={styles.row}>
          <h3 className={styles.name}>{product.nom}</h3>
          <span className={`tabular ${styles.price}`}>{soon ? 'Bientôt' : product.prix === 0 ? 'Gratuit' : product.prixAffiche}</span>
        </div>
        <p className={`muted ${styles.meta}`}>{theme.label} · {product.grilles}</p>
      </Link>
    </article>
  );
}
