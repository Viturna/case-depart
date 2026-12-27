import React from 'react';
import dessins from '@/data/kaz.json';

export type Humeur = keyof typeof dessins;

/** Notre mascotte. SVG écrit par automation/scripts/build-enligne.js, couleurs posées par `--kaz`, `--sur-vif` et `--papier`. */
export default function Kaz({ humeur, className }: { humeur: Humeur; className?: string }) {
  return <div className={className} aria-hidden="true" dangerouslySetInnerHTML={{ __html: dessins[humeur] }} />;
}
