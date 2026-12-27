'use client';

import { useEffect } from 'react';
import { mesure } from '@/lib/mesure';

let comptee = false;

/** Une visite par chargement du site, pas par page. */
export default function MesureVisite() {
  useEffect(() => {
    if (comptee) return;
    comptee = true;
    mesure('visite');
  }, []);
  return null;
}
