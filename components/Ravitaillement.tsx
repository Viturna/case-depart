'use client';

import React, { useRef, useState } from 'react';
import type { GrilleCarnet, Pause } from '@/lib/carnetDelivery';
import styles from './Ravitaillement.module.css';

/** `c` : les coups du jeu, un entier par case ou par réponse ; `e` : les essais ratés. */
export interface EtatJeu { c: number[]; e: number; fini: boolean }
export const JEU_VIDE: EtatJeu = { c: [], e: 0, fini: false };

type Modifie = (f: (etat: EtatJeu) => EtatJeu) => void;
type Jeu<T extends Pause['type']> = { pause: Extract<Pause, { type: T }>; etat: EtatJeu; modifie: Modifie };

const maj = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const pose = (c: number[], i: number, v: number) => { const n = Array.from(c, (x) => x ?? 0); while (n.length <= i) n.push(0); n[i] = v; return n; };

const CONSIGNES = {
  quiz: 'Trois secondes par carte, pas plus. Suis ton instinct : la vraie histoire s’affiche juste après.',
  familles: 'Seize mots, quatre familles de quatre. Choisis quatre mots, puis valide. Attention : certains font semblant d’aller ailleurs.',
  bingo: 'Garde ton téléphone sous la main et coche ce qui arrive en vrai. Quatre cases alignées : tu cries bingo, même si c’est gênant.',
  dessin: 'Du pixel art à l’aveugle. Chaque nombre : une suite de cases à noircir, dans l’ordre, avec au moins une case vide entre deux suites.',
};

/** Réponse : 1 pour info, 2 pour mytho. */
function Quiz({ pause, etat, modifie }: Jeu<'quiz'>) {
  const total = pause.questions.length;
  const score = pause.questions.filter((q, i) => etat.c[i] === (q.vrai ? 1 : 2)).length;
  const repond = (i: number, v: number) => modifie((p) => {
    if (p.c[i]) return p;
    const c = pose(p.c, i, v);
    return { ...p, c, fini: c.filter(Boolean).length === total };
  });
  return (
    <>
      <ol className={styles.questions}>
        {pause.questions.map((q, i) => {
          const r = etat.c[i];
          const juste = r === (q.vrai ? 1 : 2);
          return (
            <li key={q.affirmation} className={styles.carte}>
              <p className={styles.fort}>{q.affirmation}</p>
              {!r && (
                <div className={styles.choix}>
                  <button type="button" className={styles.bouton} onClick={() => repond(i, 1)}>Info</button>
                  <button type="button" className={styles.bouton} onClick={() => repond(i, 2)}>Mytho</button>
                </div>
              )}
              <div role="status">
                {!!r && <p><strong className={styles.verdict}>{juste ? 'Bien vu' : 'Raté'} : {q.vrai ? 'info' : 'mytho'}</strong> {q.reponse}</p>}
              </div>
            </li>
          );
        })}
      </ol>
      {etat.fini && (
        <p className={styles.fin} role="status">
          <strong className="title">{score} / {total}</strong>
          {score <= 2 ? 'Tu crois tout ce qu’on te dit. On t’adore.' : score <= 4 ? 'Tu dis « il paraît que… » avant chaque info.' : 'Détecteur de mythos. On n’ose plus te mentir.'}
        </p>
      )}
    </>
  );
}

/** `c` : rangs des familles trouvées. */
function Familles({ pause, etat, modifie }: Jeu<'familles'>) {
  const [choix, setChoix] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const trouvees = etat.c.map((i) => pause.familles[i]);
  const perdues = etat.fini ? pause.familles.filter((_, i) => !etat.c.includes(i)) : [];
  const places = [...trouvees, ...perdues].flatMap((f) => f.mots);

  const valide = () => {
    const bons = pause.familles.map((f) => f.mots.filter((m) => choix.includes(m)).length);
    const i = bons.indexOf(4);
    if (i === -1) {
      setMessage(Math.max(...bons) === 3 ? 'Presque : un intrus s’est glissé dedans.' : 'Non. Ces quatre-là ne se connaissent pas.');
      return modifie((p) => ({ ...p, e: p.e + 1 }));
    }
    setMessage(`Famille trouvée : ${pause.familles[i].nom}.`);
    setChoix([]);
    modifie((p) => (p.c.includes(i) ? p : { ...p, c: [...p.c, i], fini: p.c.length === 3 }));
  };

  return (
    <>
      {[...trouvees, ...perdues].map((f, i) => (
        <p key={f.nom} className={`${styles.famille} ${i >= trouvees.length ? styles.ratee : ''}`}><strong>{f.nom}</strong>{f.mots.join(', ')}</p>
      ))}
      {!etat.fini && (
        <>
          <div className={styles.mots}>
            {pause.mots.filter((m) => !places.includes(m)).map((m) => (
              <button
                key={m} type="button" className={styles.mot} aria-pressed={choix.includes(m)}
                onClick={() => setChoix(choix.includes(m) ? choix.filter((x) => x !== m) : choix.length < 4 ? [...choix, m] : choix)}
              >{maj(m)}</button>
            ))}
          </div>
          <div className={styles.choix}>
            <button type="button" className={styles.bouton} disabled={choix.length !== 4} onClick={valide}>Valider ({choix.length}/4)</button>
            <button type="button" className={styles.lien} onClick={() => { setMessage(''); modifie((p) => ({ ...p, fini: true })); }}>Donner ma langue au chat</button>
          </div>
        </>
      )}
      <p role="status" className={etat.fini ? styles.fin : styles.message}>
        {!etat.fini ? message : perdues.length ? 'Le chat te remercie. Il avait trouvé, lui.' : etat.e === 0 ? 'Quatre familles, zéro raté. Tu fais peur.' : `Quatre familles réunies, ${etat.e} raté${etat.e > 1 ? 's' : ''} en route.`}
      </p>
    </>
  );
}

const LIGNES = [0, 1, 2, 3].flatMap((n) => [[0, 1, 2, 3].map((k) => n * 4 + k), [0, 1, 2, 3].map((k) => k * 4 + n)])
  .concat([[0, 5, 10, 15], [3, 6, 9, 12]]);
const lignesPleines = (c: number[]) => LIGNES.filter((l) => l.every((i) => c[i])).length;

function Bingo({ pause, etat, modifie }: Jeu<'bingo'>) {
  const n = lignesPleines(etat.c);
  return (
    <>
      <div className={styles.bingo}>
        {pause.cases.map((texte, i) => (
          <button
            key={texte} type="button" lang="fr" className={styles.mot} aria-pressed={!!etat.c[i]}
            onClick={() => modifie((p) => { const c = pose(p.c, i, p.c[i] ? 0 : 1); return { ...p, c, fini: lignesPleines(c) > 0 }; })}
          >{texte}</button>
        ))}
      </div>
      <p role="status" className={n ? styles.fin : styles.message}>
        {n > 0 && <strong className="title">Bingo !</strong>}
        {n === 0 ? `${etat.c.filter(Boolean).length} / 16 cochées` : n === 10 ? 'Ce n’est plus un bingo, c’est un documentaire.' : n < 3 ? `${n} ligne${n > 1 ? 's' : ''}. Rien d’anormal.` : `${n} lignes. Tu attires ce genre de choses.`}
      </p>
    </>
  );
}

/** Suites de cases noires d'une ligne, comme les indices imprimés. */
const suites = (ligne: number[]) => ligne.map((v) => (v === 1 ? 1 : 0)).join('').split('0').filter(Boolean).map((s) => s.length).join() || '0';

/** Cases : 0 vide, 1 noire, 2 croix. */
function Dessin({ pause, etat, modifie }: Jeu<'dessin'>) {
  const t = pause.dessin.length;
  const [outil, setOutil] = useState(1);
  const [sel, setSel] = useState(0);
  const trait = useRef<number | null>(null);
  const grille = useRef<HTMLDivElement>(null);
  const cases = Array.from({ length: t * t }, (_, i) => etat.c[i] ?? 0);
  const rang = Array.from({ length: t }, (_, i) => i);
  const solution = pause.dessin.join('');

  const peint = (i: number, v: number) => modifie((p) => {
    if (p.fini || (p.c[i] ?? 0) === v) return p;
    const c = pose(p.c, i, v);
    return { ...p, c, fini: Array.from(solution).every((s, k) => (c[k] === 1) === (s === '1')) };
  });
  const caseSous = (e: React.PointerEvent) => {
    const i = (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.dataset.case;
    return i === undefined ? null : Number(i);
  };
  const fleche = (e: React.KeyboardEvent) => {
    const l = Math.floor(sel / t), c = sel % t;
    const vers = { ArrowUp: ((l + t - 1) % t) * t + c, ArrowDown: ((l + 1) % t) * t + c, ArrowLeft: l * t + ((c + t - 1) % t), ArrowRight: l * t + ((c + 1) % t) }[e.key];
    if (vers === undefined) return;
    e.preventDefault();
    setSel(vers);
    (grille.current?.children[vers] as HTMLElement).focus();
  };

  return (
    <>
      <p className={styles.message}>Indice : {pause.indice}</p>
      {!etat.fini && (
        <div className={styles.choix} role="group" aria-label="Outil">
          <button type="button" className={styles.bouton} aria-pressed={outil === 1} onClick={() => setOutil(1)}>Noircir</button>
          <button type="button" className={styles.bouton} aria-pressed={outil === 2} onClick={() => setOutil(2)}>Croix : case vide</button>
        </div>
      )}
      <div className={`${styles.dessin} ${etat.fini ? styles.dessinFini : ''}`} style={{ '--t': t } as React.CSSProperties}>
        <div className={styles.colonnes} aria-hidden="true">
          {rang.map((c) => (
            <span key={c} className={suites(rang.map((l) => cases[l * t + c])) === pause.colonnes[c].join() ? styles.ok : ''}>
              {pause.colonnes[c].map((n, k) => <i key={k}>{n}</i>)}
            </span>
          ))}
        </div>
        <div className={styles.rangees} aria-hidden="true">
          {rang.map((l) => (
            <span key={l} className={suites(cases.slice(l * t, (l + 1) * t)) === pause.lignes[l].join() ? styles.ok : ''}>
              {pause.lignes[l].map((n, k) => <i key={k}>{n}</i>)}
            </span>
          ))}
        </div>
        <div
          ref={grille} className={styles.cases} role="group" aria-label="Dessin caché" onKeyDown={fleche}
          onFocus={(e) => setSel(Number(e.target.dataset.case))}
          onPointerDown={(e) => {
            const i = caseSous(e);
            if (i === null || e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            trait.current = cases[i] === outil ? 0 : outil;
            peint(i, trait.current);
            setSel(i);
          }}
          onPointerMove={(e) => { const i = trait.current === null ? null : caseSous(e); if (i !== null) peint(i, trait.current!); }}
          onPointerUp={() => { trait.current = null; }}
          onPointerCancel={() => { trait.current = null; }}
        >
          {cases.map((v, i) => {
            const l = Math.floor(i / t), c = i % t;
            return (
              <button
                key={i} type="button" data-case={i} data-v={v} tabIndex={i === sel ? 0 : -1} disabled={etat.fini}
                aria-label={`Ligne ${l + 1} (${pause.lignes[l].join(' ')}), colonne ${c + 1} (${pause.colonnes[c].join(' ')}), ${['vide', 'noire', 'croix'][v]}`}
                // detail 0 : clavier ou lecteur d'écran, la souris passe par les événements pointeur.
                onClick={(e) => { if (e.detail === 0) peint(i, v === outil ? 0 : outil); }}
              />
            );
          })}
        </div>
      </div>
      <p role="status" className={etat.fini ? styles.fin : styles.message}>
        {etat.fini ? <><strong className="title">C’est {pause.nom} !</strong>Donne-lui un titre, le plus prétentieux possible.</> : 'Glisse le doigt pour remplir plusieurs cases. Une suite terminée s’efface.'}
      </p>
    </>
  );
}

/** Tableau : 0 vide, 1 croix, 2 rond ; objets d'abord, puis lieux. */
function Enquete({ pause, etat, modifie }: Jeu<'enquete'>) {
  const [innocent, setInnocent] = useState('');
  const bloc = (titre: string, noms: string[], debut: number) => (
    <table className={styles.tableau}>
      <caption>{titre}</caption>
      <thead><tr><td />{noms.map((n) => <th key={n} scope="col" lang="fr">{maj(n)}</th>)}</tr></thead>
      <tbody>
        {pause.suspects.map((s, l) => (
          <tr key={s}>
            <th scope="row">{s}</th>
            {noms.map((n, k) => {
              const i = l * 8 + debut + k;
              const v = etat.c[i] ?? 0;
              return (
                <td key={n}>
                  <button type="button" aria-label={`${s}, ${n} : ${['vide', 'non', 'oui'][v]}`} onClick={() => modifie((p) => ({ ...p, c: pose(p.c, i, ((p.c[i] ?? 0) + 1) % 3) }))}>
                    {['', '✕', '○'][v]}
                  </button>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
  return (
    <>
      <ol className={`${styles.carte} ${styles.indices}`}>{pause.indices.map((i) => <li key={i}>{i}</li>)}</ol>
      <div className={styles.tableaux}>{bloc('Avait quoi ?', pause.objets, 0)}{bloc('Était où ?', pause.lieux, 4)}</div>
      <div className={styles.carte}>
        <p><strong>La preuve :</strong> {pause.preuve}</p>
        {!etat.fini && (
          <>
            <p className={styles.fort}>Qui accuses-tu ?</p>
            <div className={styles.choix}>
              {pause.suspects.map((s) => (
                <button key={s} type="button" className={styles.bouton} onClick={() => {
                  if (s === pause.coupable) return modifie((p) => ({ ...p, fini: true }));
                  setInnocent(s);
                  modifie((p) => ({ ...p, e: p.e + 1 }));
                }}>{s}</button>
              ))}
            </div>
          </>
        )}
        <p role="status">{!etat.fini && innocent && `${innocent} a un alibi, et maintenant une dent contre toi. Relis les indices.`}</p>
      </div>
      {etat.fini && (
        <div className={styles.fin} role="status">
          <strong className="title">C’était {pause.coupable} !</strong>
          <span>{etat.e === 0 ? 'Du premier coup. Affaire classée.' : `Affaire classée, après ${etat.e} fausse${etat.e > 1 ? 's' : ''} accusation${etat.e > 1 ? 's' : ''}.`}</span>
          <ul>{pause.solution.map((s) => <li key={s.suspect}>{s.suspect} : {s.objet}, {s.lieu}</li>)}</ul>
        </div>
      )}
    </>
  );
}

/** S'ouvre avec le chiffre de la case étoilée. `c[0]` : la case lue pour quelqu'un d'autre. */
function Tirage({ pause, etat, modifie, chiffre, numero, versGrille }: Jeu<'tirage'> & { chiffre: number | null; numero: number; versGrille: () => void }) {
  if (chiffre === null) {
    return (
      <div className={styles.carte}>
        <p className={styles.fort}>Ton tirage est encore scellé.</p>
        <p>Termine la grille {numero} : le chiffre de sa case étoilée choisit ta case. Pas de deuxième tirage.</p>
        <button type="button" className={styles.bouton} onClick={versGrille}>Aller à la grille {numero}</button>
      </div>
    );
  }
  const carte = (n: number) => {
    const texte = pause.textes[n - 1], coupe = texte.search(/\s:\s/);
    return <><strong className="title">{coupe > 0 ? texte.slice(0, coupe) : `Case ${n}`}</strong><span>{maj(coupe > 0 ? texte.slice(coupe + 3) : texte)}</span></>;
  };
  const autre = etat.c[0];
  return (
    <>
      <p className={styles.fin}><span>Ta case étoilée : {chiffre}</span>{carte(chiffre)}</p>
      <div className={styles.carte}>
        <p><strong>Bonus :</strong> demande un chiffre à quelqu’un, puis lis-lui sa case sans rire.</p>
        <div className={styles.chiffres}>
          {pause.textes.map((_, i) => (
            <button key={i} type="button" className={styles.bouton} aria-label={`Lire la case ${i + 1}`} aria-pressed={autre === i + 1} onClick={() => modifie((p) => ({ ...p, c: [i + 1] }))}>{i + 1}</button>
          ))}
        </div>
        <p role="status" className={styles.autre}>{!!autre && carte(autre)}</p>
      </div>
    </>
  );
}

export default function Ravitaillement({ pause, etat, modifie, etoile, numeroEtoile, versGrille, suite }: {
  pause: Pause; etat: EtatJeu; modifie: Modifie;
  /** Grille étoilée du tirage, une fois terminée. */
  etoile: GrilleCarnet | null; numeroEtoile: number; versGrille: () => void; suite: (() => void) | null;
}) {
  const consigne = pause.type === 'enquete' ? `${pause.pitch} Un objet et un lieu par personne : croix pour non, rond pour oui.`
    : pause.type === 'tirage' ? '' : (pause.type === 'bingo' && pause.consigne) || CONSIGNES[pause.type];
  const jeu = { etat, modifie };
  return (
    <section className={styles.ravito} style={pause.couleurs as React.CSSProperties} aria-label={pause.titre}>
      <header className={styles.entete}>
        <div>
          <p className="label">Ravitaillement</p>
          <h2 className={`title ${styles.titre}`}>{pause.titre}</h2>
        </div>
        {/* SVG de notre mascotte, écrit par automation/scripts/build-enligne.js */}
        <div className={styles.kaz} dangerouslySetInnerHTML={{ __html: pause.kaz }} />
      </header>
      {consigne && <p className={styles.consigne}>{consigne.replace(/ ([:?!;»])/g, '\u00a0$1')}</p>}

      {pause.type === 'quiz' && <Quiz pause={pause} {...jeu} />}
      {pause.type === 'familles' && <Familles pause={pause} {...jeu} />}
      {pause.type === 'bingo' && <Bingo pause={pause} {...jeu} />}
      {pause.type === 'dessin' && <Dessin pause={pause} {...jeu} />}
      {pause.type === 'enquete' && <Enquete pause={pause} {...jeu} />}
      {pause.type === 'tirage' && (
        <Tirage pause={pause} {...jeu} chiffre={etoile ? Number(etoile.solution[pause.etoile]) : null} numero={numeroEtoile} versGrille={versGrille} />
      )}

      {pause.anecdote && <div className={styles.anecdote}><h3>À ressortir à table</h3><p>{pause.anecdote}</p></div>}
      <div className={styles.choix}>
        {suite && <button type="button" className={styles.suite} onClick={suite}>Continuer</button>}
        {pause.type !== 'tirage' && (etat.fini || etat.c.length > 0) && <button type="button" className={styles.lien} onClick={() => modifie(() => JEU_VIDE)}>Recommencer</button>}
      </div>
    </section>
  );
}
