import React from 'react';
import Link from 'next/link';
import PageLegale from '@/components/PageLegale';

export const metadata = {
  title: 'Conditions générales de vente',
  description: 'Prix, paiement, livraison des PDF, droit de rétractation et garanties des carnets Case Départ et du Pass Podium.',
  alternates: { canonical: '/cgv' },
};

export default function CgvPage() {
  return (
    <PageLegale titre="Conditions générales de vente" maj="27 décembre 2026">
      <h2>1. Le vendeur</h2>
      <p>
        Les ventes sont conclues avec Thomas Riquier, entrepreneur individuel (Viturna), SIRET 977 792 936 00014,
        1021 chemin de l’Herbe, 82410 Saint-Étienne-de-Tulmont. Contact :{' '}
        <a href="mailto:contact@viturna.fr">contact@viturna.fr</a>. Ces conditions s’appliquent à tout achat fait sur
        case-depart.viturna.fr par un consommateur.
      </p>

      <h2>2. Ce que tu achètes</h2>
      <ul>
        <li><strong>Les carnets</strong> : des fichiers PDF à imprimer, en A4 et en A5 livret. Rien n’est envoyé par la poste. Leurs grilles et leurs jeux se jouent aussi en ligne, avec un compte à l’adresse de la commande, tant que le jeu en ligne est proposé.</li>
        <li>
          <strong>La Collection</strong> : en vente quand tous ses carnets sont sortis. Si tu l’as achetée avant, les
          carnets suivants s’ajoutent à ta commande à leur sortie, à la date indiquée sur leur fiche.
        </li>
        <li>
          <strong>Le Pass Podium</strong> : les parties en ligne illimitées sur ton compte, en un seul paiement, sans
          abonnement, tant que le jeu en ligne est proposé.
        </li>
      </ul>

      <h2>3. Prix et paiement</h2>
      <p>
        Les prix sont en euros, toutes taxes comprises. Le prix appliqué est celui affiché au moment de la commande. Le
        paiement se fait en une fois, par Stripe. Nous ne voyons ni ne gardons ton numéro de carte.
      </p>

      <h2>4. Commande et livraison</h2>
      <p>
        La commande est conclue quand le paiement est accepté. Les liens de téléchargement s’affichent aussitôt et
        partent par e-mail. Ils sont valables 7 jours. Avec un compte à la même adresse, tu les retrouves ensuite dans
        « Mon compte ». Le Pass Podium est actif dès le paiement.
      </p>
      <p>Rien reçu ? Regarde dans les indésirables, puis écris-nous : nous te renvoyons tes fichiers.</p>

      <h2>5. Droit de rétractation</h2>
      <p>
        Pour un achat à distance, la loi donne en principe 14 jours pour changer d’avis. Ce droit ne s’applique plus à
        un contenu numérique fourni immédiatement, si tu as donné ton accord et renoncé à ce droit (article L221-28,
        13°, du Code de la consommation). C’est ce que tu acceptes en cochant la case avant de payer.
      </p>

      <h2>6. Garantie légale</h2>
      <p>
        Tu bénéficies de la garantie légale de conformité (articles L224-25-12 et suivants du Code de la consommation) :
        pendant deux ans pour un carnet, et pendant toute la durée du service pour le Pass Podium. Fichier illisible,
        grille fausse, page manquante : écris-nous. Nous corrigeons sans frais. Si ce n’est pas possible, tu peux obtenir
        une réduction du prix ou un remboursement. Tu bénéficies aussi de la garantie des vices cachés (articles 1641 à
        1649 du Code civil).
      </p>

      <h2>7. Usage des carnets</h2>
      <p>
        Tu peux imprimer tes carnets autant de fois que tu veux, pour toi et tes proches, et les offrir sur papier. Tu ne
        peux ni les revendre, ni mettre les fichiers en ligne.
      </p>

      <h2>8. Tes données</h2>
      <p>
        Elles servent à livrer ta commande. Le détail est dans
        la <Link href="/politique-confidentialite">politique de confidentialité</Link>.
      </p>

      <h2>9. En cas de litige</h2>
      <p>
        Écris d’abord à <a href="mailto:contact@viturna.fr">contact@viturna.fr</a>. Sans accord, tu peux recourir
        gratuitement à un médiateur de la consommation, ou saisir le tribunal compétent. Le droit français s’applique.
      </p>
    </PageLegale>
  );
}
