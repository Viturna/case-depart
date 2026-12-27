'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { Etape, EtapeGrille, GrilleCarnet, Pause } from '@/lib/carnetDelivery';
import Ravitaillement, { JEU_VIDE, type EtatJeu } from './Ravitaillement';
import SudokuBoard from './SudokuBoard';
import jeu from './SudokuGame.module.css';
import styles from './CarnetGame.module.css';

const NIVEAUX = { echauffement: 'Échauffement ›', sprint: 'Sprint ››', marathon: 'Marathon ›››', finale: 'Grille finale' };

/** Une partie par grille : cases remplies, secondes, erreurs. */
interface Partie { v: string; s: number; e: number }
type Parties = Record<string, Partie>;
/** Ravitaillements : étape ouverte et état de chaque jeu. */
interface Pauses { i: number; jeux: Record<string, EtatJeu> }

const estGrille = (e: Etape): e is EtapeGrille => e.type === 'grille';

// Un pictogramme par jeu, dessiné au trait dans un carré de 24.
const PICTOS: Record<Pause['type'], string> = {
  quiz: 'M8 9a4 4 0 1 1 5.5 3.7c-1 .5-1.5 1.1-1.5 2.3M12 19v.01',
  familles: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  bingo: 'M4 12l5 5L20 6',
  tirage: 'M12 3l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2-5.6-3.2L6.4 20l1.3-6.2L3 9.5l6.3-.7z',
  enquete: 'M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12M14.5 14.5L20 20',
  dessin: 'M4 20l1-4L16 5l3 3L8 19z',
};

const chiffres = (s: string) => Array.from(s, Number);
const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

// shortcut: la progression reste sur cet appareil, la mettre en base si des acheteurs jouent sur plusieurs.
export default function CarnetGame({ slug, etapes }: { slug: string; etapes: Etape[] }) {
  const cle = `cd-carnet-${slug}`;
  const [parties, setParties] = useState<Parties | null>(null);
  const [pauses, setPauses] = useState<Pauses>({ i: 0, jeux: {} });
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const courant = useRef<HTMLButtonElement>(null);
  const haut = useRef<HTMLDivElement>(null);

  const partieDe = (g: GrilleCarnet, p: Parties | null): Partie => p?.[g.label] ?? { v: g.puzzle, s: 0, e: 0 };
  const finie = (g: GrilleCarnet) => parties?.[g.label]?.v === g.solution;

  const grilles = etapes.filter(estGrille);
  const etape = etapes[index];
  const grille = estGrille(etape) ? etape : null;
  const partie = grille && partieDe(grille, parties);
  const done = !!grille && partie?.v === grille.solution;
  const pret = parties !== null;
  const grilleDuTirage = (p: Pause) => (p.type === 'tirage' ? grilles.find((g) => g.label === p.grille) : undefined);
  const faite = (e: Etape) => {
    if (estGrille(e)) return finie(e);
    const g = grilleDuTirage(e);
    return g ? finie(g) : !!pauses.jeux[e.id]?.fini;
  };
  const numero = (e: Etape | undefined) => grilles.indexOf(e as EtapeGrille) + 1;
  // Après une grille, le tirage qu'elle vient d'ouvrir compte comme une étape à voir.
  const suivante = etapes.findIndex((e, i) => i > index && (!faite(e) || (i === index + 1 && e.type === 'tirage')));

  // Reprise : dernière étape ouverte, sinon première grille pas encore finie.
  useEffect(() => {
    let p: Parties = {};
    try { p = JSON.parse(localStorage.getItem(cle) || '{}') ?? {}; } catch {}
    let j: Partial<Pauses> = {};
    try { j = JSON.parse(localStorage.getItem(`${cle}-pauses`) || '{}') ?? {}; } catch {}
    setParties(p);
    const debut = j.i !== undefined && etapes[j.i] ? j.i : Math.max(0, etapes.findIndex((e) => estGrille(e) && p[e.label]?.v !== e.solution));
    setPauses({ i: debut, jeux: j.jeux ?? {} });
    setIndex(debut);
  }, [cle, etapes]);

  useEffect(() => {
    if (!parties) return;
    try { localStorage.setItem(cle, JSON.stringify(parties)); } catch {}
  }, [cle, parties]);

  useEffect(() => {
    if (!pret) return;
    try { localStorage.setItem(`${cle}-pauses`, JSON.stringify(pauses)); } catch {}
  }, [cle, pret, pauses]);

  const modifie = (f: (p: Partie) => Partie) => {
    if (grille) setParties((tout) => ({ ...tout, [grille.label]: f(partieDe(grille, tout)) }));
  };

  useEffect(() => {
    if (!pret || !grille || paused || done) return;
    const t = setInterval(() => { if (!document.hidden) modifie((p) => ({ ...p, s: p.s + 1 })); }, 1000);
    return () => clearInterval(t);
  }, [pret, paused, done, index]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { courant.current?.scrollIntoView({ block: 'nearest', inline: 'center' }); }, [pret, index]);

  const choisit = (i: number) => {
    setIndex(i);
    setPauses((p) => ({ ...p, i }));
    setPaused(false);
    haut.current?.scrollIntoView({ block: 'start' });
  };

  const joue = (i: number, n: number) => modifie((p) => {
    const avant = Number(p.v[i]);
    const faute = n !== 0 && n !== avant && n !== Number(grille?.solution[i]);
    return { ...p, v: p.v.slice(0, i) + n + p.v.slice(i + 1), e: p.e + (faute ? 1 : 0) };
  });

  if (!pret) return null;

  const faites = grilles.filter(finie).length;

  return (
    <div className={styles.carnet} ref={haut}>
      <nav className={styles.liste} aria-label="Étapes du carnet">
        <p className="label muted">{faites} / {grilles.length} grilles terminées</p>
        <ol className={styles.numeros}>
          {etapes.map((e, i) => {
            const ok = faite(e);
            const commencee = estGrille(e) ? parties[e.label] : pauses.jeux[e.id]?.c.length;
            const etat = ok ? 'terminé' : commencee ? 'commencé' : 'à faire';
            return (
              <li key={estGrille(e) ? e.label : e.id}>
                <button
                  ref={i === index ? courant : undefined}
                  type="button"
                  className={`${styles.numero} ${ok ? styles.finie : ''} ${estGrille(e) ? '' : styles.pause}`}
                  style={estGrille(e) ? undefined : { '--vif': e.couleurs['--vif'], '--sur-vif': e.couleurs['--sur-vif'] } as React.CSSProperties}
                  aria-current={i === index}
                  aria-label={estGrille(e) ? `Grille ${numero(e)}, ${NIVEAUX[e.niveau]}, ${etat}` : `Ravitaillement : ${e.titre}, ${etat}`}
                  onClick={() => choisit(i)}
                >
                  {ok ? '✓' : estGrille(e) ? numero(e) : (
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PICTOS[e.type]} /></svg>
                  )}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {!estGrille(etape) && (
        <Ravitaillement
          key={etape.id}
          pause={etape}
          etat={pauses.jeux[etape.id] ?? JEU_VIDE}
          modifie={(f) => setPauses((p) => ({ ...p, jeux: { ...p.jeux, [etape.id]: f(p.jeux[etape.id] ?? JEU_VIDE) } }))}
          etoile={faite(etape) ? grilleDuTirage(etape) ?? null : null}
          numeroEtoile={numero(grilleDuTirage(etape))}
          versGrille={() => choisit(etapes.indexOf(grilleDuTirage(etape)!))}
          suite={suivante === -1 ? null : () => choisit(suivante)}
        />
      )}
      {grille && partie && <div className={jeu.board}>
        <div className={jeu.clockRow}>
          <div>
            <h2 className={styles.titre}>Grille {numero(grille)}</h2>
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
          etoile={grille.etoile}
        >
          {paused && <p className={`title ${jeu.overlay}`}>Pause café</p>}
          {done && (
            <div className={jeu.finish} role="status">
              <p className="label">{faites === grilles.length ? 'Carnet terminé' : 'Ligne d’arrivée'}</p>
              <p className={`title tabular ${jeu.finishTime}`}>{fmt(partie.s)}</p>
              <p>{partie.e === 0 ? 'Sans une seule erreur. Respect.' : `${partie.e} erreur${partie.e > 1 ? 's' : ''} en route. Ça arrive aux meilleurs.`}</p>
              {suivante !== -1 && <button type="button" className={jeu.again} onClick={() => choisit(suivante)}>{estGrille(etapes[suivante]) ? 'Grille suivante' : 'Au ravitaillement'}</button>}
            </div>
          )}
        </SudokuBoard>

        {grille.etoile !== undefined
          ? <p className={styles.defi}><strong>★ Case étoilée</strong> Son chiffre ouvre le tirage de l’étape suivante.</p>
          : grille.defi && <p className={styles.defi}><strong>Défi</strong> {grille.defi}</p>}

        <button type="button" className={`label ${jeu.newGrid}`} onClick={() => { modifie(() => ({ v: grille.puzzle, s: 0, e: 0 })); setPaused(false); }}>
          Recommencer cette grille
        </button>
      </div>}
    </div>
  );
}
