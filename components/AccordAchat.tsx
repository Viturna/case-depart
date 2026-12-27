import React from 'react';
import Link from 'next/link';
import styles from './AccordAchat.module.css';

/** Accord exigé avant tout achat numérique livré tout de suite (Code de la consommation, L221-28, 13°). */
export default function AccordAchat({ accepte, onChange }: { accepte: boolean; onChange: (accepte: boolean) => void }) {
  return (
    <label className={styles.accord}>
      <input type="checkbox" checked={accepte} onChange={(e) => onChange(e.target.checked)} required />
      <span>
        J’accepte les <Link href="/cgv" target="_blank">conditions de vente</Link>. Je veux un accès immédiat et je
        renonce à mon droit de rétractation de 14 jours.
      </span>
    </label>
  );
}
