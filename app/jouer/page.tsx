import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Doodle from '@/components/Doodle';
import Split from '@/components/Split';
import SudokuGame from '@/components/SudokuGame';
import RankedGame from '@/components/RankedGame';
import Tabs from '@/components/Tabs';
import PodiumBuyButton from '@/components/PodiumBuyButton';
import { pageMeta } from '@/lib/site';
import styles from './page.module.css';

export const metadata = pageMeta({
  title: 'Sudoku en ligne gratuit : la grille du jour',
  description: 'Joue au sudoku en ligne, gratuitement et sans rien installer : trois niveaux, un chrono et un défi classé chaque jour.',
  path: '/jouer',
  image: 'jouer',
});

const regles = [
  'Chaque ligne, colonne et bloc 3×3 contient les chiffres de 1 à 9, une seule fois.',
  'Clique une case, puis un chiffre. Au clavier : flèches pour bouger, 1–9 pour écrire, Retour pour effacer.',
  'Une erreur s’affiche en rouge souligné. Elle compte, mais tu peux la corriger.',
  'Ton meilleur temps par niveau reste en mémoire sur cet appareil.',
];

// Comparatif façon carte : la colonne de droite aligne ce que chaque formule inclut
const comparatif = [
  { label: '3 grilles par jour, 3 niveaux', gratuit: true, podium: true },
  { label: 'Chrono et record perso', gratuit: true, podium: true },
  { label: 'Défi classé quotidien (Sprint)', gratuit: true, podium: true },
  { label: 'Classement entre complices', gratuit: true, podium: true },
  { label: 'Grilles illimitées', gratuit: false, podium: true },
  { label: 'Grilles des carnets en version en ligne', gratuit: false, podium: true },
];

export default function JouerPage() {
  return (
    <>
      <Header />

      <main>
        <section className="bloc ton-citron" aria-labelledby="jouer-titre">
          <Doodle nom="chrono" className={styles.dessin} />
          <div className={`container ${styles.intro}`}>
            <Split as="h1" id="jouer-titre" trigger="load" className={`title ${styles.h1}`} lines={['La grille', 'du jour']} />
            <p className={styles.introText}>
              Pas d’imprimante sous la main ? Une grille, un chrono, et c’est parti. En partie libre ou au défi classé du jour.
            </p>
          </div>
        </section>

        <section id="classement" className={`container ${styles.play}`} aria-label="Grille de sudoku">
          <div>
            <Tabs
              label="Mode de jeu"
              tabs={[
                { label: 'Partie libre', content: <SudokuGame /> },
                { label: 'Défi du jour (classé)', content: <RankedGame /> },
              ]}
            />
          </div>
          <aside className={styles.rules}>
            <h2 className={`title ${styles.rulesTitre}`}>Comment jouer</h2>
            <ol className={styles.rulesList}>
              {regles.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ol>
          </aside>
        </section>

        <section id="podium" className={`bloc ton-lilas ${styles.podium}`} aria-labelledby="podium-titre">
          <div className={`container ${styles.podiumInner}`}>
            <div className={styles.podiumIntro}>
              <Split as="h2" id="podium-titre" className={`title ${styles.h2}`} lines={['Encore plus', 'de course']} />
              <p>
                Le classement quotidien est gratuit. Le Pass Podium débloque les parties illimitées dès maintenant, à vie, pour 4,99 €. Les grilles des carnets jouables en ligne arrivent ensuite.
              </p>
              <PodiumBuyButton />
            </div>

            <table className={styles.compare}>
              <caption className="sr-only">Ce qu’inclut chaque formule</caption>
              <thead>
                <tr>
                  <th scope="col"><span className="sr-only">Fonction</span></th>
                  <th scope="col" className="label">Gratuit</th>
                  <th scope="col" className="label">Podium</th>
                </tr>
              </thead>
              <tbody>
                {comparatif.map((c) => (
                  <tr key={c.label}>
                    <th scope="row">{c.label}</th>
                    <td>{c.gratuit ? <span role="img" aria-label="Inclus">●</span> : <span role="img" aria-label="Non inclus" className={styles.no}>—</span>}</td>
                    <td><span role="img" aria-label="Inclus">●</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
