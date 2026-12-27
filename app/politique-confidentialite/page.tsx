import React from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const metadata = {
  title: 'Politique de confidentialité',
  description: 'Les données que Case Départ collecte, pourquoi, où elles sont hébergées et comment les faire effacer.',
  alternates: { canonical: '/politique-confidentialite' },
};

export default function PolitiqueConfidentialitePage() {
  return (
    <>
      <Header />
      <main>
        <section className="container" style={{ maxWidth: '680px', paddingBlock: 'var(--space-8)' }}>
          <h1 className="title" style={{ marginBottom: '24px', fontSize: 'var(--fs-h2)', color: 'var(--rouge)' }}>Politique de confidentialité</h1>
          <p style={{ marginBottom: '24px', color: 'var(--encre-douce)' }}>Dernière mise à jour : 27 décembre 2026</p>

          <h2 style={{ marginTop: '40px', marginBottom: '12px', fontSize: 'var(--fs-h3)', color: 'var(--rouge)' }}>Qui sommes-nous</h2>
          <p>
            Case Départ (Viturna) édite ce site et l&apos;application mobile associée. Pour toute question
            relative à vos données personnelles, contactez-nous à{' '}
            <a href="mailto:contact@viturna.fr">contact@viturna.fr</a>.
          </p>

          <h2 style={{ marginTop: '40px', marginBottom: '12px', fontSize: 'var(--fs-h3)', color: 'var(--rouge)' }}>Données que nous collectons</h2>
          <p>Nous collectons uniquement les données nécessaires au fonctionnement du service :</p>
          <ul style={{ marginTop: '12px', paddingLeft: '20px', lineHeight: 1.8 }}>
            <li>Adresse e-mail et mot de passe (chiffré) lors de la création d&apos;un compte.</li>
            <li>Historique de vos commandes et de vos parties de jeu (scores, progression).</li>
            <li>Adresse e-mail et choix du carnet lors d&apos;une commande.</li>
            <li>Adresse e-mail laissée pour recevoir le Starter gratuit et nos annonces. Pour ne plus en recevoir, écrivez-nous.</li>
            <li>Au Duel : si vous rejoignez une bande, votre pseudo, votre temps et un identifiant tiré au hasard sur votre appareil. Le pseudo et le temps sont visibles par qui a le lien de la bande. Les scores de plus de 90 jours sont effacés.</li>
            <li>Informations de paiement traitées directement par Stripe — nous ne stockons jamais vos coordonnées bancaires.</li>
          </ul>

          <h2 style={{ marginTop: '40px', marginBottom: '12px', fontSize: 'var(--fs-h3)', color: 'var(--rouge)' }}>Hébergement et sous-traitants</h2>
          <p>
            Vos données de compte, de commande et de jeu sont hébergées par <strong>Supabase</strong>. Le site
            est hébergé par <strong>Vercel</strong>. Les paiements sont traités par <strong>Stripe</strong> et
            les e-mails envoyés par <strong>Resend</strong>. Aucune donnée n&apos;est transmise à des fins
            publicitaires et nous n&apos;utilisons aucun outil de tracking tiers.
          </p>
          <p style={{ marginTop: '12px' }}>
            Pour savoir si le site plaît, nous comptons des totaux par jour (visites, parties finies, partages,
            paniers). Ces compteurs ne contiennent ni cookie, ni identifiant, ni adresse IP. Vos parties sont
            gardées dans la mémoire de votre navigateur.
          </p>

          <h2 style={{ marginTop: '40px', marginBottom: '12px', fontSize: 'var(--fs-h3)', color: 'var(--rouge)' }}>Vos droits</h2>
          <p>
            Conformément au RGPD, vous pouvez à tout moment accéder à vos données, les corriger ou
            demander la suppression de votre compte depuis la page{' '}
            <Link href="/compte">Mon compte</Link>, ou en nous écrivant à{' '}
            <a href="mailto:contact@viturna.fr">contact@viturna.fr</a>.
          </p>

          <h2 style={{ marginTop: '40px', marginBottom: '12px', fontSize: 'var(--fs-h3)', color: 'var(--rouge)' }}>Conservation des données</h2>
          <p>
            Vos données sont conservées tant que votre compte est actif. En cas de suppression de
            compte, vos données personnelles sont effacées sous 30 jours, hors obligations légales
            de conservation (factures).
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}
