'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { GrilleCarnet } from '@/lib/carnetDelivery';
import SudokuBoard from './SudokuBoard';
import jeu from './SudokuGame.module.css';
import styles from './CarnetGame.module.css';

const NIVEAUX = { echauffement: 'Échauffement ›', sprint: 'Sprint ››', marathon: 'Marathon ›››', finale: 'Grille finale' };

/** Une partie par grille : cases remplies, secondes, erreurs. */
interface Partie { v: string; s: number; e: number }
type Parties = Record<string, Partie>;

const chiffres = (s: string) => Array.from(s, Number);
const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

// shortcut: la progression reste sur cet appareil, la mettre en base si des acheteurs jouent sur plusieurs.
export default function CarnetGame({ slug, grilles }: { slug: string; grilles: GrilleCarnet[] }) {
  const cle = `cd-carnet-${slug}`;
  const [parties, setParties] = useState<Parties | null>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const courant = useRef<HTMLButtonElement>(null);

  const partieDe = (g: GrilleCarnet, p: Parties | null): Partie => p?.[g.label] ?? { v: g.puzzle, s: 0, e: 0 };
  const finie = (g: GrilleCarnet) => parties?.[g.label]?.v === g.solution;

  const grille = grilles[index];
  const partie = partieDe(grille, parties);
  const done = partie.v === grille.solution;
  const pret = parties !== null;
  const suivante = grilles.findIndex((g, i) => i > index && !finie(g));

  // Reprise : première grille pas encore finie.
  useEffect(() => {
    let p: Parties = {};
    try { p = JSON.parse(localStorage.getItem(cle) || '{}') ?? {}; } catch {}
    setParties(p);
    setIndex(Math.max(0, grilles.findIndex((g) => p[g.label]?.v !== g.solution)));
  }, [cle, grilles]);

  useEffect(() => {
    if (!parties) return;
    try { localStorage.setItem(cle, JSON.stringify(parties)); } catch {}
  }, [cle, parties]);

  const modifie = (f: (p: Partie) => Partie) =>
    setParties((tout) => ({ ...tout, [grille.label]: f(partieDe(grille, tout)) }));

  useEffect(() => {
    if (!pret || paused || done) return;
    const t = setInterval(() => { if (!document.hidden) modifie((p) => ({ ...p, s: p.s + 1 })); }, 1000);
    return () => clearInterval(t);
  }, [pret, paused, done, index]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { courant.current?.scrollIntoView({ block: 'nearest', inline: 'center' }); }, [pret, index]);

  const choisit = (i: number) => {
    setIndex(i);
    setPaused(false);
  };

  const joue = (i: number, n: number) => modifie((p) => {
    const avant = Number(p.v[i]);
    const faute = n !== 0 && n !== avant && n !== Number(grille.solution[i]);
    return { ...p, v: p.v.slice(0, i) + n + p.v.slice(i + 1), e: p.e + (faute ? 1 : 0) };
  });

  if (!pret) return null;

  const faites = grilles.filter(finie).length;

  return (
    <div className={styles.carnet}>
      <nav className={styles.liste} aria-label="Grilles du carnet">
        <p className="label muted">{faites} / {grilles.length} terminées</p>
        <ol className={styles.numeros}>
          {grilles.map((g, i) => {
            const etat = finie(g) ? 'terminée' : parties[g.label] ? 'commencée' : 'à faire';
            return (
              <li key={g.label}>
                <button
                  ref={i === index ? courant : undefined}
                  type="button"
                  className={`${styles.numero} ${finie(g) ? styles.finie : ''}`}
                  aria-current={i === index}
                  aria-label={`Grille ${i + 1}, ${NIVEAUX[g.niveau]}, ${etat}`}
                  onClick={() => choisit(i)}
                >
                  {finie(g) ? '✓' : i + 1}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className={jeu.board}>
        <div className={jeu.clockRow}>
          <div>
            <h2 className={styles.titre}>Grille {index + 1}</h2>
            <p className="label muted">{NIVEAUX[grille.niveau]}<br />Erreurs <span className="tabular">{partie.e}</span></p>
          </div>
          <p className={`title tabular ${jeu.clock}`} aria-label={`Chrono : ${fmt(partie.s)}`}>{fmt(partie.s)}</p>
          <button type="button" className={`label ${jeu.pause}`} onClick={() => setPaused(!paused)} disabled={done}>
            {paused ? 'Reprendre' : 'Pause'}
          </button>
        </div>

        <SudokuBoard
          key={grille.label}
          puzzle={chiffres(grille.puzzle)}
          solution={chiffres(grille.solution)}
          values={chiffres(partie.v)}
          paused={paused}
          done={done}
          onPlay={joue}
        >
          {paused && <p className={`title ${jeu.overlay}`}>Pause café</p>}
          {done && (
            <div className={jeu.finish} role="status">
              <p className="label">{faites === grilles.length ? 'Carnet terminé' : 'Ligne d’arrivée'}</p>
              <p className={`title tabular ${jeu.finishTime}`}>{fmt(partie.s)}</p>
              <p>{partie.e === 0 ? 'Sans une seule erreur. Respect.' : `${partie.e} erreur${partie.e > 1 ? 's' : ''} en route. Ça arrive aux meilleurs.`}</p>
              {suivante !== -1 && <button type="button" className={jeu.again} onClick={() => choisit(suivante)}>Grille suivante</button>}
            </div>
          )}
        </SudokuBoard>

        <button type="button" className={`label ${jeu.newGrid}`} onClick={() => { modifie(() => ({ v: grille.puzzle, s: 0, e: 0 })); setPaused(false); }}>
          Recommencer cette grille
        </button>
      </div>
    </div>
  );
}
