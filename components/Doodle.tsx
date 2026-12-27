import React from 'react';
import styles from './Doodle.module.css';

// Dessins découpés dans les vraies couvertures (public/doodles). Affichés en masque
// CSS : ils prennent la couleur du texte. Valeur = largeur / hauteur.
const RASTER = {
  boule: 247 / 319,
  chaudron: 314 / 420,
  'chauve-souris': 640 / 254,
  citrouille: 335 / 420,
  cracker: 520 / 181,
  fantome: 273 / 227,
  fantomes: 760 / 295,
  houx: 294 / 289,
  lune: 273 / 360,
  noeud: 520 / 461,
  sorciere: 509 / 411,
  traineau: 1100 / 386,
} as const;

// Dessins au trait pour ce que les couvertures ne couvrent pas encore.
const TRAIT = {
  coeur: <path d="M50 86C22 66 10 50 12 33c2-16 25-21 37-2 9-18 35-17 39 1 4 19-13 36-38 54ZM28 36c0-6 5-9 9-8" />,
  oeuf: <path d="M50 8C28 9 17 43 18 61c1 19 15 31 33 31 19-1 32-13 32-32C83 41 71 8 50 8ZM20 49l10-8 10 9 10-9 10 9 10-9 10 8M19 67l11-8 10 9 10-9 11 9 10-9 11 7M41 25v1M55 21v1M62 31v1" />,
  note: <path d="M36 74V22l44-9v50M36 36l44-9M36 74c0 8-7 13-14 13S11 82 12 76s8-10 14-9 10 3 10 7ZM80 63c0 8-7 13-14 13s-11-5-10-11 8-10 14-9 10 3 10 7Z" />,
  crayon: <path d="M14 87l5-23L68 14c5-5 11-3 15 2s6 9 1 14L35 81l-21 6ZM19 64l16 17M60 23l17 16M66 32L28 69M15 80l5 5" />,
  tasse: <path d="M16 42h54c1 26-6 46-27 46S15 68 16 42ZM70 49c13-3 19 3 18 11-1 9-10 14-22 12M30 32c-6-8 6-12 0-21M44 32c-6-8 6-12 0-21M58 32c-6-8 6-12 0-21" />,
  chrono: <path d="M50 24c-19 0-33 14-33 32s14 33 33 33 34-15 33-33-14-32-33-32ZM50 24V12M40 11h20M78 27l7 7M50 56l13-15M50 34v3M72 56h-3M50 78v-3M28 56h3" />,
  coupe: <path d="M29 13h43c1 28-5 43-21 44-17-1-23-16-22-44ZM29 21c-15-3-20 3-17 13 2 9 10 14 20 13M72 21c14-3 20 3 17 13-3 9-10 14-20 13M50 57v17M35 88c0-9 6-14 15-14s16 5 16 14H35ZM45 26l6-4v19" />,
  gomme: <path d="M12 60l40-40c5-5 9-5 14 0l18 18c5 5 5 9 0 14L51 85H33L13 67c-2-2-3-5-1-7ZM35 38l33 32M51 85h38" />,
};

export type DoodleName = keyof typeof RASTER | keyof typeof TRAIT;

// Filtre qui donne le tremblé du feutre aux dessins au trait. Posé une fois dans app/layout.tsx.
export function DoodleFiltre() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <filter id="main-levee" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.055" numOctaves="2" seed="4" />
        <feDisplacementMap in="SourceGraphic" scale="3.6" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}

export default function Doodle({ nom, className = '', style }: { nom: DoodleName; className?: string; style?: React.CSSProperties }) {
  if (nom in RASTER) {
    const url = `url(/doodles/${nom}.webp)`;
    return (
      <span
        aria-hidden="true"
        className={`${styles.raster} ${className}`}
        style={{ aspectRatio: RASTER[nom as keyof typeof RASTER], WebkitMaskImage: url, maskImage: url, ...style }}
      />
    );
  }
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 100 100" className={`${styles.trait} ${className}`} style={style}>
      <g filter="url(#main-levee)">{TRAIT[nom as keyof typeof TRAIT]}</g>
    </svg>
  );
}
