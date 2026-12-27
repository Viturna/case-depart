import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Button from '@/components/Button';
import Doodle from '@/components/Doodle';

export const metadata = { title: 'Page introuvable' };

export default function NotFound() {
  return (
    <>
      <Header />
      <main>
        <section className="bloc ton-peche">
          <div className="container" style={{ display: 'grid', justifyItems: 'start', gap: 'var(--space-5)', paddingBlock: 'var(--section-y)' }}>
            <Doodle nom="fantome" style={{ width: 'min(240px, 50vw)' }} />
            <h1 className="title" style={{ fontSize: 'var(--fs-h2)' }}>Cette case est vide</h1>
            <p style={{ fontSize: 'var(--fs-lead)', maxWidth: '40ch' }}>La page n’existe pas, ou plus. Repars de la case départ, ou choisis un carnet.</p>
            <Button href="/carnets" size="lg">Voir les carnets</Button>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
