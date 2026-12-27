import React from 'react';
import Header from './Header';
import Footer from './Footer';
import styles from './PageLegale.module.css';

export default function PageLegale({ titre, maj, children }: { titre: string; maj: string; children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main>
        <section className={`container ${styles.page}`}>
          <h1 className="title">{titre}</h1>
          <p className={styles.maj}>Dernière mise à jour : {maj}</p>
          {children}
        </section>
      </main>
      <Footer />
    </>
  );
}
