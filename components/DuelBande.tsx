'use client';

import React, { useCallback, useEffect, useState } from 'react';
import type { Bande } from '@/lib/duelBande';
import { chrono } from '@/lib/duel';
import { mesure } from '@/lib/mesure';
import Button from './Button';
import styles from './DuelBande.module.css';

const lit = (cle: string) => { try { return localStorage.getItem(cle) || ''; } catch { return ''; } };
const garde = (cle: string, v: string) => { try { if (v) localStorage.setItem(cle, v); else localStorage.removeItem(cle); } catch { /* Navigation privée. */ } };
const PANNE = 'Ça n’a pas marché. Réessaie dans un instant.';

/** Classement privé d'un groupe, sans compte : qui a le lien est dans la bande. */
// shortcut: une seule bande à la fois sur un appareil, en garder plusieurs si des joueurs le demandent.
export default function DuelBande({ score, fini }: { score: { jour: string; secondes: number; erreurs: number } | null; fini: boolean }) {
  const [code, setCode] = useState('');
  const [bande, setBande] = useState<Bande | null>(null);
  const [pseudo, setPseudo] = useState('');
  const [saisie, setSaisie] = useState('');
  const [message, setMessage] = useState('');
  const [occupe, setOccupe] = useState(false);

  const joueur = () => {
    let id = lit('cd-joueur');
    if (!id) { id = crypto.randomUUID(); garde('cd-joueur', id); }
    return id;
  };

  const charge = useCallback(async (c: string) => {
    const res = await fetch(`/api/duel/bande?code=${encodeURIComponent(c)}`, { headers: { 'x-joueur': joueur() } }).catch(() => null);
    if (res?.ok) { garde('cd-bande', c); setCode(c); return setBande(await res.json()); }
    if (res?.status === 404) {
      // Une invitation cassée ne doit pas faire perdre la bande déjà rejointe.
      const ancienne = lit('cd-bande');
      if (ancienne && ancienne !== c) charge(ancienne);
      else { garde('cd-bande', ''); setCode(''); }
    }
    setMessage(res?.status === 404 ? 'Cette bande n’existe pas. Vérifie le lien d’invitation.' : PANNE);
  }, []);

  useEffect(() => {
    const url = new URL(window.location.href);
    const c = url.searchParams.get('bande') || lit('cd-bande');
    // Une invitation ne sert qu'une fois : « Quitter » ou changer de bande doit tenir après un rechargement.
    url.searchParams.delete('bande');
    window.history.replaceState(window.history.state, '', url);
    setPseudo(lit('cd-pseudo'));
    setCode(c);
    if (c) charge(c);
  }, [charge]);

  const jour = score?.jour, secondes = score?.secondes, erreurs = score?.erreurs;
  const existe = bande !== null;
  const dejaNote = bande?.scores.some((s) => s.toi);
  useEffect(() => {
    if (!existe || dejaNote || !pseudo || !jour) return;
    fetch('/api/duel/score', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, joueur: joueur(), pseudo, jour, secondes, erreurs }),
    }).then(async (r) => (r.ok ? charge(code) : setMessage((await r.json()).error || PANNE))).catch(() => setMessage(PANNE));
  }, [existe, dejaNote, pseudo, jour, secondes, erreurs, code, charge]);

  const cree = async (e: React.FormEvent) => {
    e.preventDefault();
    setOccupe(true);
    setMessage('');
    const res = await fetch('/api/duel/bande', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nom: saisie }) }).catch(() => null);
    const data = await res?.json().catch(() => null);
    setOccupe(false);
    if (!data?.code) return setMessage(data?.error || PANNE);
    mesure('bande_creee');
    garde('cd-bande', data.code);
    setSaisie('');
    setCode(data.code);
    charge(data.code);
  };

  const invite = async () => {
    const lien = `${window.location.origin}/duel?bande=${code}`;
    const text = `Rejoins « ${bande!.nom} » au Duel : une grille par jour, le dernier prend un gage.\n${lien}`;
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) return await navigator.share({ text });
      await navigator.clipboard.writeText(text);
      setMessage('Invitation copiée. Colle-la dans votre conversation.');
    } catch (err) {
      if ((err as Error).name !== 'AbortError') setMessage(`Copie ce lien à la main : ${lien}`);
    }
  };

  if (!fini && !code && !message) return null;

  return (
    <section className={`bloc ton-citron ${styles.bande}`} aria-labelledby="bande-titre">
      <div className={styles.inner}>
        <h2 id="bande-titre" className={`title ${styles.titre}`}>{bande ? bande.nom : 'Monte ta bande'}</h2>

        {!code && (
          <form onSubmit={cree} className={styles.form}>
            <p>Un classement privé pour ton groupe, tous les jours. Pas de compte : un lien à envoyer, et c’est tout.</p>
            <label htmlFor="bande-nom" className="label">Nom de la bande</label>
            <input id="bande-nom" className={styles.champ} value={saisie} onChange={(e) => setSaisie(e.target.value)} maxLength={30} required placeholder="Les mauvais perdants" autoComplete="off" />
            <Button type="submit" size="lg" variant="dark" disabled={occupe}>{occupe ? 'Création…' : 'Créer la bande'}</Button>
          </form>
        )}

        {bande && (
          <>
            {bande.serie > 0 && <p className={styles.serie}>{bande.serie} jour{bande.serie > 1 ? 's' : ''} de suite. Ne cassez pas la série.</p>}
            {bande.scores.length === 0 ? <p>Personne n’a joué aujourd’hui. La place de premier est libre.</p> : (
              <ol className={styles.liste}>
                {bande.scores.map((s, i) => (
                  <li key={i} className={s.toi ? styles.toi : ''}>
                    <span className="title tabular">{i + 1}</span>
                    <span className={styles.nom}>{s.pseudo}{s.toi && ' (toi)'}{s.victoires > 0 && <small>{s.victoires} victoire{s.victoires > 1 ? 's' : ''} en 7 jours</small>}</span>
                    <span className="tabular">{chrono(s.secondes)}</span>
                  </li>
                ))}
              </ol>
            )}
            {!pseudo && (
              <form className={styles.form} onSubmit={(e) => { e.preventDefault(); const p = saisie.trim(); if (p) { garde('cd-pseudo', p); setPseudo(p); setSaisie(''); } }}>
                <label htmlFor="bande-pseudo" className="label">Ton pseudo, visible par toute la bande</label>
                <input id="bande-pseudo" className={styles.champ} value={saisie} onChange={(e) => setSaisie(e.target.value)} maxLength={20} required autoComplete="nickname" />
                <Button type="submit" variant="dark">{score ? 'Ajouter mon temps' : 'Rejoindre'}</Button>
              </form>
            )}
            {pseudo && !fini && <p>Tu joues sous le nom de {pseudo}. Finis la grille : ton temps s’ajoute tout seul.</p>}
            <div className={styles.actions}>
              <Button size="lg" variant="dark" onClick={invite}>Inviter la bande</Button>
              <button type="button" className={styles.quitter} onClick={() => { garde('cd-bande', ''); setCode(''); setBande(null); setMessage(''); }}>Quitter</button>
            </div>
          </>
        )}
        <p role="status">{message}</p>
      </div>
    </section>
  );
}
