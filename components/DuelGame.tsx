'use client';

import Link from 'next/link';
import React, { useEffect, useRef, useState } from 'react';
import type { ProductItem } from './Card';
import Button from './Button';
import DuelBande from './DuelBande';
import Kaz, { type Humeur } from './Kaz';
import ProductCard from './ProductCard';
import StarterForm from './StarterForm';
import { aujourdhui, chrono, gage, motif, PENALITE, veille, type Defi } from '@/lib/duel';
import { mesure } from '@/lib/mesure';
import { SAISON } from '@/lib/saison';
import styles from './DuelGame.module.css';

/** `ordre` : cases justes, dans l'ordre où elles ont été posées ; `t` : temps final, pénalités comprises. */
interface Partie { debut: number; v: number[]; ordre: number[]; fautes: number[]; e: number; t?: number }

const lit = <T,>(cle: string): T | null => { try { return JSON.parse(localStorage.getItem(cle) || 'null'); } catch { return null; } };
const garde = (cle: string, v: unknown) => { try { localStorage.setItem(cle, JSON.stringify(v)); } catch { /* Navigation privée : la partie se joue quand même. */ } };

export default function DuelGame({ jour, numero, puzzle, solution, defi, carnet }: {
  jour: string; numero: number; puzzle: number[]; solution: number[]; defi: Defi | null; carnet: ProductItem;
}) {
  const cle = `cd-duel-${jour}`;
  const [pret, setPret] = useState(false);
  const [partie, setPartie] = useState<Partie | null>(null);
  const [sel, setSel] = useState(() => puzzle.indexOf(0));
  const [maintenant, setMaintenant] = useState(0);
  const [serie, setSerie] = useState(0);
  const [envoi, setEnvoi] = useState('');
  const cases = useRef<(HTMLButtonElement | null)[]>([]);
  const arrivee = useRef<HTMLHeadingElement>(null);
  const fini = partie?.t !== undefined;
  // Commencée le bon jour : une partie finie après minuit compte encore.
  const aTemps = (p: Partie) => aujourdhui(new Date(p.debut)) === jour && jour >= veille(aujourdhui());

  useEffect(() => {
    setPartie(lit<Partie>(cle));
    const s = lit<{ n: number; j: string }>('cd-duel-serie');
    if (s && s.j >= veille(aujourdhui())) setSerie(s.n);
    if (defi) mesure('defi_ouvert');
    setPret(true);
  }, [cle, defi]);

  useEffect(() => {
    if (!partie || fini) return;
    setMaintenant(Date.now());
    const t = setInterval(() => setMaintenant(Date.now()), 250);
    return () => clearInterval(t);
  }, [partie, fini]);

  const enregistre = (p: Partie) => { setPartie(p); garde(cle, p); };

  const commence = () => {
    mesure('duel_commence');
    enregistre({ debut: Date.now(), v: puzzle, ordre: [], fautes: [], e: 0 });
    requestAnimationFrame(() => cases.current[sel]?.focus());
  };

  const pose = (n: number) => {
    if (!partie || fini || puzzle[sel] || partie.v[sel] === n) return;
    const juste = n === solution[sel];
    const p: Partie = {
      ...partie,
      v: partie.v.map((x, i) => (i === sel ? n : x)),
      ordre: [...partie.ordre.filter((i) => i !== sel), ...(juste ? [sel] : [])],
      fautes: n && !juste ? [...partie.fautes, sel] : partie.fautes,
      e: partie.e + (n && !juste ? 1 : 0),
    };
    if (p.v.every((x, i) => x === solution[i])) {
      p.t = Math.min(5999, Math.max(1, Math.round((Date.now() - p.debut) / 1000)) + p.e * PENALITE);
      mesure('duel_fini');
      if (defi) mesure('defi_fini');
      if (aTemps(p)) {
        const s = lit<{ n: number; j: string }>('cd-duel-serie');
        const suite = s?.j === jour ? s.n : s?.j === veille(jour) ? s.n + 1 : 1;
        garde('cd-duel-serie', { n: suite, j: jour });
        setSerie(suite);
      }
      setTimeout(() => arrivee.current?.focus(), 50);
    }
    enregistre(p);
  };

  const touche = (e: React.KeyboardEvent) => {
    const l = Math.floor(sel / 6), c = sel % 6;
    const vers = { ArrowUp: ((l + 5) % 6) * 6 + c, ArrowDown: ((l + 1) % 6) * 6 + c, ArrowLeft: l * 6 + ((c + 5) % 6), ArrowRight: l * 6 + ((c + 1) % 6) }[e.key];
    if (vers !== undefined) { setSel(vers); cases.current[vers]?.focus(); }
    else if (/^[1-6]$/.test(e.key)) pose(Number(e.key));
    else if (e.key === 'Backspace' || e.key === 'Delete') pose(0);
    else return;
    e.preventDefault();
  };

  if (!pret) return <section className={`bloc ton-lilas ${styles.duel}`} aria-busy="true"><h1 className="title">Le Duel</h1></section>;

  const t = partie?.t ?? 0;
  const ecart = defi ? t - defi.t : 0;
  const leGage = defi ? gage(jour, t, defi.t) : '';
  const humeur: Humeur = !fini ? (defi ? 'malin' : 'content') : !defi ? 'fete' : ecart < 0 ? 'fete' : ecart > 0 ? 'ko' : 'choc';

  const partage = async () => {
    const lien = `${window.location.origin}/duel?j=${jour}&t=${t}&e=${partie!.e}`;
    const phrase = !defi ? 'Bats-moi, ou prends un gage :' : ecart < 0 ? `J’ai battu tes ${chrono(defi.t)}. Ton gage : ${leGage}.` : ecart > 0 ? `J’ai perdu contre tes ${chrono(defi.t)}. Mon gage : ${leGage}.` : 'Égalité parfaite. Suspect.';
    const texte = `Le Duel n°${numero} · ${chrono(t)}${partie!.e ? ` · ${partie!.e} 💥` : ' · sans faute'}\n${motif(puzzle, partie!.ordre, partie!.fautes)}\n${phrase}`;
    try {
      // Le menu de partage du téléphone, sinon le presse-papiers.
      if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ text: `${texte}\n${lien}` });
      else { await navigator.clipboard.writeText(`${texte}\n${lien}`); setEnvoi('Copié. Colle-le dans la conversation.'); }
      mesure('duel_partage');
    } catch (err) {
      if ((err as Error).name !== 'AbortError') setEnvoi(`Copie ce lien à la main : ${lien}`);
    }
  };

  return (
    <>
      <section className={`bloc ton-lilas ${styles.duel}`} aria-labelledby="duel-titre">
        <header className={styles.entete}>
          <div>
            <p className="label">N°{numero}{serie > 1 && ` · ${serie} jours de suite`}</p>
            <h1 id="duel-titre" className={`title ${styles.titre}`}>{defi && !fini ? 'On te défie' : 'Le Duel'}</h1>
          </div>
          <Kaz humeur={humeur} className={styles.kaz} />
        </header>

        {!partie && (
          <div className={styles.depart}>
            {defi && <p className={styles.cible}><span>À battre</span><strong className="title tabular">{chrono(defi.t)}</strong></p>}
            <p className={styles.regle}>
              {defi ? 'La même grille, un seul essai. Le perdant prend un gage.' : 'Une grille par jour, la même pour tous. Finis-la, défie tes potes : le perdant prend un gage.'}
            </p>
            <ul className={styles.regles}>
              <li>Les chiffres de 1 à 6, une fois par ligne, colonne et bloc.</li>
              <li>Une erreur : {PENALITE} secondes de plus.</li>
              <li>Un seul essai. Le chrono ne s’arrête pas.</li>
            </ul>
            <Button size="lg" fullWidth onClick={commence}>{defi ? 'Relever le défi' : 'C’est parti'}</Button>
          </div>
        )}

        {partie && !fini && (
          <div className={styles.jeu}>
            <div className={styles.chronos}>
              <p className="title tabular" role="timer">{chrono(Math.max(0, Math.floor((maintenant - partie.debut) / 1000)) + partie.e * PENALITE)}</p>
              <p className="label">{defi ? `À battre : ${chrono(defi.t)}` : 'Chrono'}<br />{partie.e} erreur{partie.e > 1 ? 's' : ''}</p>
            </div>
            <div className={styles.grille} data-cursor="grille" role="group" aria-label="Grille 6 sur 6" onKeyDown={touche}>
              {partie.v.map((v, i) => {
                const faux = !puzzle[i] && v !== 0 && v !== solution[i];
                return (
                  <button
                    key={i} ref={(el) => { cases.current[i] = el; }} type="button" tabIndex={i === sel ? 0 : -1}
                    className={`${styles.case} ${puzzle[i] ? styles.donnee : ''} ${faux ? styles.faux : ''} ${i === sel ? styles.choisie : v && v === partie.v[sel] ? styles.pareille : ''}`}
                    aria-label={`Ligne ${Math.floor(i / 6) + 1}, colonne ${(i % 6) + 1}, ${v || 'vide'}${puzzle[i] ? ', donnée' : ''}${faux ? ', erreur' : ''}`}
                    onClick={() => setSel(i)}
                  >{v || ''}</button>
                );
              })}
            </div>
            <div className={styles.pave} role="group" aria-label="Pavé de chiffres">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <button key={n} type="button" className={`title ${styles.touche}`} aria-label={`Placer ${n}`} onClick={() => pose(n)}>{n}</button>
              ))}
            </div>
          </div>
        )}

        {fini && (
          <div className={styles.resultat}>
            <h2 ref={arrivee} tabIndex={-1} className={styles.verdict}>
              <span className="title tabular">{chrono(t)}</span>
              {!defi ? (partie!.e ? `${partie!.e} erreur${partie!.e > 1 ? 's' : ''}, ${partie!.e * PENALITE} secondes de pénalité.` : 'Sans faute. Va embêter quelqu’un avec ça.')
                : ecart < 0 ? `Battu de ${-ecart} s. Tu gagnes.` : ecart > 0 ? `${ecart} s de trop. Tu perds.` : 'Égalité parfaite.'}
            </h2>
            {defi && ecart !== 0 && <p className={styles.gage}><span className="label">{ecart > 0 ? 'Ton gage' : 'Son gage'}</span>{leGage.charAt(0).toUpperCase() + leGage.slice(1)}.</p>}
            <pre className={styles.motif} aria-label="Ton parcours dans la grille : jaune au début, violet à la fin">{motif(puzzle, partie!.ordre, partie!.fautes)}</pre>
            <Button size="lg" fullWidth onClick={partage}>{!defi ? 'Défier un pote' : ecart < 0 ? 'Réclamer le gage' : ecart > 0 ? 'Avouer ta défaite' : 'Envoyer le résultat'}</Button>
            <p role="status" className={styles.envoi}>{envoi}</p>
            <p className={styles.demain}>Prochain duel à minuit.{jour !== aujourdhui() && <> <Link href="/duel">Jouer celui d’aujourd’hui</Link></>}</p>
          </div>
        )}
      </section>

      {/* Avant l'arrivée, une bande n'a rien à montrer : seulement si un lien d'invitation a été ouvert. */}
      <DuelBande score={partie && fini && aTemps(partie) ? { jour, secondes: t, erreurs: partie.e } : null} fini={fini} />

      {fini && (
        <section className={`container ${styles.suite}`} aria-label="Pour continuer">
          <div className={styles.carnet}>
            <ProductCard product={carnet} />
          </div>
          <div className={styles.offre}>
            <h2 className="title">Encore ?</h2>
            <p>{SAISON.apresDuel}</p>
            <Button href={`/carnets/${carnet.slug}`} size="lg">Voir le carnet · {carnet.prixAffiche}</Button>
            <details className={styles.starter}>
              <summary>Pas encore sûr ? Trois grilles gratuites par e-mail</summary>
              <StarterForm />
            </details>
          </div>
        </section>
      )}
    </>
  );
}
