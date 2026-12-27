import React from 'react';
import { notFound, redirect } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CarnetGame from '@/components/CarnetGame';
import { carnetAchete } from '@/lib/carnetDelivery';
import { createClient } from '@/lib/supabase/server';

export const metadata = { title: 'Jouer mon carnet', robots: { index: false } };

export default async function CarnetEnLignePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email) redirect(`/compte/connexion?next=${encodeURIComponent(`/jouer/carnet/${slug}`)}`);

  const carnet = await carnetAchete(user.email, slug);
  if (!carnet) notFound();

  return (
    <>
      <Header />
      <main>
        <section className="container" style={{ paddingBlock: 'var(--space-6) var(--space-8)' }}>
          <h1 className="title" style={{ marginBottom: 'var(--space-5)', fontSize: 'var(--fs-h2)', color: 'var(--rouge)' }}>{carnet.nom}</h1>
          <CarnetGame slug={slug} grilles={carnet.grilles} />
        </section>
      </main>
      <Footer />
    </>
  );
}
