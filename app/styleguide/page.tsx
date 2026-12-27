import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Button from '@/components/Button';
import Accordion from '@/components/Accordion';
import ProductCard from '@/components/ProductCard';
import Doodle, { type DoodleName } from '@/components/Doodle';
import type { ProductItem } from '@/components/Card';
import productsData from '@/data/products.json';
import styles from './page.module.css';

export const metadata = { title: 'Styleguide — Case Départ', robots: { index: false } };

const tons = ['rose', 'rouge', 'peche', 'citron', 'menthe', 'ciel', 'lilas'];
const dessins: DoodleName[] = [
  'cracker', 'houx', 'boule', 'noeud', 'traineau', 'chauve-souris', 'fantome', 'fantomes', 'citrouille', 'chaudron',
  'lune', 'sorciere', 'coeur', 'oeuf', 'note', 'crayon', 'gomme', 'tasse', 'chrono', 'coupe',
];
const products = (productsData as ProductItem[]).filter((p) => ['carnet-noel', 'carnet-paques', 'la-collection'].includes(p.slug));

// Référence visuelle des composants, voir design.md
export default function StyleguidePage() {
  return (
    <>
      <Header />
      <main className={styles.page}>
        <h1 className={`title container ${styles.h1}`}>Styleguide</h1>
        {tons.map((t) => (
          <section key={t} className={`bloc ton-${t}`}>
            <div className={`container ${styles.ton}`}>
              <h2 className={`title ${styles.h2}`}>{t}</h2>
              <div className={styles.rangee}>
                <Button>Bouton principal</Button>
                <Button variant="secondary">Bouton secondaire</Button>
              </div>
            </div>
          </section>
        ))}
        <section className={`container ${styles.section}`}>
          <h2 className={`title ${styles.h2}`}>Dessins</h2>
          <ul className={styles.dessins}>
            {dessins.map((d) => <li key={d}><Doodle nom={d} className={styles.dessin} />{d}</li>)}
          </ul>
        </section>
        <section className={`container ${styles.section}`}>
          <h2 className={`title ${styles.h2}`}>Cartes</h2>
          <div className={styles.cartes}>{products.map((p) => <ProductCard key={p.slug} product={p} />)}</div>
        </section>
        <section className={`container ${styles.section}`}>
          <h2 className={`title ${styles.h2}`}>Accordéon</h2>
          <Accordion defaultOpenIndex={0} items={[{ question: 'Une question ?', answer: 'Une réponse courte.' }, { question: 'Une autre ?', answer: 'Encore une réponse.' }]} />
        </section>
      </main>
      <Footer />
    </>
  );
}
