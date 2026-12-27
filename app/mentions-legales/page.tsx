import React from 'react';
import Link from 'next/link';
import PageLegale from '@/components/PageLegale';

export const metadata = {
  title: 'Mentions légales',
  description: 'Qui édite et qui héberge le site Case Départ.',
  alternates: { canonical: '/mentions-legales' },
};

export default function MentionsLegalesPage() {
  return (
    <PageLegale titre="Mentions légales" maj="27 décembre 2026">
      <h2>Éditeur du site</h2>
      <p>
        Thomas Riquier, entrepreneur individuel (EI), sous le nom commercial Viturna.<br />
        1021 chemin de l’Herbe, 82410 Saint-Étienne-de-Tulmont, France<br />
        SIRET : 977 792 936 00014<br />
        E-mail : <a href="mailto:contact@viturna.fr">contact@viturna.fr</a><br />
        Téléphone : <a href="tel:+33789426495">07 89 42 64 95</a>
      </p>
      <p>Directeur de la publication : Thomas Riquier.</p>

      <h2>Hébergeur</h2>
      <p>
        Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis.<br />
        <a href="https://vercel.com">vercel.com</a>, <a href="mailto:privacy@vercel.com">privacy@vercel.com</a>
      </p>

      <h2>Propriété intellectuelle</h2>
      <p>
        Les carnets, les textes, les jeux, les dessins et la marque Case Départ appartiennent à l’éditeur. Toute
        reproduction ou revente sans accord écrit est interdite.
      </p>
      <p>
        À lire aussi : les <Link href="/cgv">conditions générales de vente</Link> et
        la <Link href="/politique-confidentialite">politique de confidentialité</Link>.
      </p>
    </PageLegale>
  );
}
