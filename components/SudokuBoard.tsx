'use client';

import React, { useRef, useState } from 'react';
import styles from './SudokuGame.module.css';

/** Grille, clavier et pavé de chiffres. L'appelant garde les valeurs ; `children` se pose par-dessus la grille. */
export default function SudokuBoard({ puzzle, solution, values, paused, done, onPlay, etoile, children }: {
  puzzle: number[]; solution: number[]; values: number[]; paused: boolean; done: boolean;
  onPlay: (index: number, chiffre: number) => void; /** Case étoilée du tirage. */ etoile?: number; children?: React.ReactNode;
}) {
  const [sel, setSel] = useState<number | null>(null);
  const cellRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const play = (n: number) => {
    if (sel === null || puzzle[sel] !== 0 || paused || done) return;
    onPlay(sel, n);
  };

  const move = (to: number) => {
    setSel(to);
    cellRefs.current[to]?.focus();
  };

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const r = Math.floor(i / 9), c = i % 9;
    if (/^[1-9]$/.test(e.key)) { play(Number(e.key)); e.preventDefault(); }
    else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') { play(0); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { move(((r + 8) % 9) * 9 + c); e.preventDefault(); }
    else if (e.key === 'ArrowDown') { move(((r + 1) % 9) * 9 + c); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { move(r * 9 + ((c + 8) % 9)); e.preventDefault(); }
    else if (e.key === 'ArrowRight') { move(r * 9 + ((c + 1) % 9)); e.preventDefault(); }
  };

  const related = (i: number) => {
    if (sel === null) return false;
    const r = Math.floor(i / 9), c = i % 9, sr = Math.floor(sel / 9), sc = sel % 9;
    return r === sr || c === sc || (Math.floor(r / 3) === Math.floor(sr / 3) && Math.floor(c / 3) === Math.floor(sc / 3));
  };
  const selValue = sel !== null ? values[sel] : 0;
  const remaining = (n: number) => 9 - values.filter((v, i) => v === n && v === solution[i]).length;

  return (
    <>
      <div className={styles.gridWrap}>
        <div className={`${styles.grid} ${paused ? styles.hidden : ''}`} data-cursor="grille" role="group" aria-label="Grille de sudoku">
          {values.map((v, i) => {
            const given = puzzle[i] !== 0;
            const wrong = !given && v !== 0 && v !== solution[i];
            const cls = [
              styles.cell,
              given ? styles.given : '',
              wrong ? styles.wrong : '',
              related(i) ? styles.related : '',
              v !== 0 && v === selValue ? styles.same : '',
              i === sel ? styles.selected : '',
            ].join(' ');
            return (
              <button
                key={i}
                ref={(el) => { cellRefs.current[i] = el; }}
                type="button"
                className={cls}
                tabIndex={i === (sel ?? 0) ? 0 : -1}
                aria-label={`Ligne ${Math.floor(i / 9) + 1}, colonne ${(i % 9) + 1}, ${v || 'vide'}${given ? ', donnée' : ''}${i === etoile ? ', case étoilée' : ''}${wrong ? ', erreur' : ''}`}
                onClick={() => setSel(i)}
                onKeyDown={(e) => onKey(e, i)}
              >
                {v || ''}
                {i === etoile && <span className={styles.etoile} aria-hidden="true">★</span>}
              </button>
            );
          })}
        </div>
        {children}
      </div>

      <div className={styles.pad} aria-label="Pavé de chiffres">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <button key={n} type="button" className={styles.key} onClick={() => play(n)} disabled={remaining(n) === 0} aria-label={`Placer ${n}`}>
            {n}
            <span className={styles.left} aria-hidden="true">{remaining(n)}</span>
          </button>
        ))}
        <button type="button" className={`${styles.key} ${styles.erase}`} onClick={() => play(0)}>Effacer</button>
      </div>
    </>
  );
}
