'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import styles from './MiniSudoku.module.css';

// Grille 4×4 à solution unique. « Encore une » permute les chiffres : l'unicité est conservée.
const SOLUTION = [1, 2, 3, 4, 3, 4, 1, 2, 2, 1, 4, 3, 4, 3, 2, 1];
const DONNEES = [1, 3, 4, 9, 10, 15];

const depart = (ordre: number[]) => SOLUTION.map((v, i) => (DONNEES.includes(i) ? ordre[v - 1] : 0));

// Une case est en conflit si son chiffre existe déjà dans sa ligne, sa colonne ou son bloc.
function conflit(g: number[], i: number) {
  const r = Math.floor(i / 4), c = i % 4;
  return g[i] !== 0 && g.some((v, j) => {
    const jr = Math.floor(j / 4), jc = j % 4;
    return j !== i && v === g[i] && (jr === r || jc === c || (jr >> 1 === r >> 1 && jc >> 1 === c >> 1));
  });
}

export default function MiniSudoku() {
  const [ordre, setOrdre] = useState([1, 2, 3, 4]);
  const [grille, setGrille] = useState(() => depart([1, 2, 3, 4]));
  const [debut, setDebut] = useState<number | null>(null);
  const [temps, setTemps] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const fini = grille.every((v, i) => v !== 0 && !conflit(grille, i));

  useEffect(() => {
    if (debut === null || fini) return;
    const t = setInterval(() => setTemps(Math.floor((Date.now() - debut) / 1000)), 250);
    return () => clearInterval(t);
  }, [debut, fini]);

  const poser = (i: number, n: number) => {
    if (fini || DONNEES.includes(i)) return;
    if (debut === null) setDebut(Date.now());
    setGrille((g) => g.map((v, j) => (j === i ? n : v)));
  };

  const touche = (e: React.KeyboardEvent, i: number) => {
    const cible = { ArrowUp: i - 4, ArrowDown: i + 4, ArrowLeft: i - 1, ArrowRight: i + 1 }[e.key];
    if (cible !== undefined) { refs.current[(cible + 16) % 16]?.focus(); e.preventDefault(); }
    else if (/^[1-4]$/.test(e.key)) poser(i, Number(e.key));
    else if (e.key === 'Backspace' || e.key === 'Delete') poser(i, 0);
  };

  const rejouer = () => {
    const o = [...ordre.slice(1), ordre[0]];
    if (Math.random() < 0.5) [o[0], o[1]] = [o[1], o[0]];
    setOrdre(o);
    setGrille(depart(o));
    setDebut(null);
    setTemps(0);
  };

  return (
    <div className={styles.jeu}>
      <div className={`${styles.grille} ${fini ? styles.fini : ''}`} data-cursor="grille" role="group" aria-label="Mini-sudoku : les chiffres de 1 à 4, une fois par ligne, colonne et bloc">
        {grille.map((v, i) => {
          const donnee = DONNEES.includes(i);
          const faux = !donnee && conflit(grille, i);
          return (
            <button
              key={i}
              ref={(el) => { refs.current[i] = el; }}
              type="button"
              className={`${styles.case} ${donnee ? styles.donnee : ''} ${faux ? styles.faux : ''}`}
              style={{ '--i': (i % 4) + Math.floor(i / 4) } as React.CSSProperties}
              aria-label={`Ligne ${Math.floor(i / 4) + 1}, colonne ${(i % 4) + 1}, ${v || 'vide'}${donnee ? ', donnée' : ''}${faux ? ', déjà pris' : ''}`}
              aria-disabled={donnee || undefined}
              onClick={() => poser(i, (v + 1) % 5)}
              onKeyDown={(e) => touche(e, i)}
            >
              <span key={v} className={styles.chiffre}>{v || ''}</span>
            </button>
          );
        })}
      </div>
      <div className={styles.pied} aria-live="polite">
        {fini ? (
          <>
            <p>Tête vidée en {temps} s. Bravo !</p>
            <p className={styles.actions}>
              <button type="button" className={styles.lien} onClick={rejouer}>Encore une</button>
              <Link href="/duel" className={styles.lien}>Passer au Duel</Link>
            </p>
          </>
        ) : (
          <p>Touche une case pour changer son chiffre, de 1 à 4.</p>
        )}
      </div>
    </div>
  );
}
