import React from 'react';
import styles from './Bandeau.module.css';
import Doodle, { type DoodleName } from './Doodle';

const items: { nom: string; dessin: DoodleName }[] = [
  { nom: 'Noël', dessin: 'houx' },
  { nom: 'Saint-Valentin', dessin: 'coeur' },
  { nom: 'Pâques', dessin: 'oeuf' },
  { nom: 'Fête de la musique', dessin: 'note' },
  { nom: 'Halloween', dessin: 'fantome' },
];

// Bandeau en boucle : la liste est doublée pour un défilement sans couture.
export default function Bandeau() {
  const group = (hidden: boolean) => (
    <ul className={styles.group} aria-hidden={hidden || undefined}>
      {items.map((t) => (
        <li key={t.nom} className={styles.item}>{t.nom}<Doodle nom={t.dessin} className={styles.dessin} /></li>
      ))}
    </ul>
  );
  return (
    <div className={styles.marquee} role="region" aria-label="Thèmes des carnets">
      <div className={styles.track}>
        {group(false)}
        {group(true)}
      </div>
    </div>
  );
}
