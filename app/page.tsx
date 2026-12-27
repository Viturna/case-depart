import React, { Suspense } from 'react';
import Link from 'next/link';
import Bandeau from '@/components/Bandeau';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Button from '@/components/Button';
import Tabs from '@/components/Tabs';
import Accordion from '@/components/Accordion';
import Doodle from '@/components/Doodle';
import MiniSudoku from '@/components/MiniSudoku';
import ProductCard from '@/components/ProductCard';
import Split from '@/components/Split';
import ScrollText from '@/components/ScrollText';
import OrderSuccessBanner from '@/components/OrderSuccessBanner';
import type { ProductItem } from '@/components/Card';
import { getTheme } from '@/lib/themes';
import productsData from '@/data/products.json';
import JsonLd from '@/components/JsonLd';
import { pageMeta, SITE_NAME, SITE_URL } from '@/lib/site';
import styles from './page.module.css';

export const metadata = pageMeta({
  title: 'Carnets de sudoku à imprimer et sudoku en ligne | Case Départ',
  absolute: true,
  description: 'Des carnets de sudoku à imprimer pour Noël, Halloween, Pâques et le reste de l’année, et une grille gratuite à jouer en ligne chaque jour.',
  path: '/',
  image: 'accueil',
});

const schema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organisation`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/icons/icon-512.png`,
      email: 'contact@viturna.fr',
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#site`,
      name: SITE_NAME,
      url: SITE_URL,
      inLanguage: 'fr-FR',
      publisher: { '@id': `${SITE_URL}/#organisation` },
    },
  ],
};

const products = productsData as ProductItem[];
const bySlug = (s: string) => products.find((p) => p.slug === s)!;

const featured = ['carnet-noel', 'carnet-halloween', 'tour-de-l-annee', 'carnet-saint-valentin', 'carnet-paques', 'la-collection'].map(bySlug);

const niveaux = [
  { slug: 'echauffement', nom: 'Échauffement', ton: 'ton-menthe', texte: 'Pour se dérouiller les neurones avec un café. Personne ne juge.' },
  { slug: 'sprint', nom: 'Sprint', ton: 'ton-citron', texte: 'Ça accélère. Tu commences à parler aux chiffres, c’est normal.' },
  { slug: 'marathon', nom: 'Marathon', ton: 'ton-peche', texte: 'Le 9 se cache. Prévois une gomme et une soirée entière.' },
];

const etapes = [
  { titre: 'Choisis ton thème', texte: 'Halloween, Noël, Pâques… ou tous à la fois, on ne te demandera pas de choisir ton préféré.' },
  { titre: 'Reçois ton PDF', texte: 'Il arrive par e-mail juste après le paiement. Pas de facteur, pas d’attente.' },
  { titre: 'Imprime', texte: 'En A4 à plat ou en A5 livret. Le noir et blanc suffit, ton encre te dit merci.' },
  { titre: 'Remplis, souffle, recommence', texte: 'Entre les niveaux, des ravitaillements : une enquête à résoudre, un bingo de la vraie vie, info ou mytho.' },
];

const gamme: { label: string; slugs: string[]; note: string }[] = [
  { label: 'Gratuit', slugs: ['le-starter'], note: '3 grilles et un dessin caché contre ton e-mail. On appelle ça une mise en jambe.' },
  { label: 'Petit pack', slugs: ['etape-noel'], note: '10 grilles d’un seul niveau, pour tester sans s’engager.' },
  { label: 'Produit phare', slugs: ['carnet-noel', 'carnet-halloween', 'carnet-saint-valentin', 'carnet-paques', 'tour-de-l-annee'], note: '30 grilles sur 3 niveaux, corrections et ravitaillements inclus.' },
  { label: 'Bundle', slugs: ['la-collection'], note: 'Tous les carnets, d’un coup. Pour celles et ceux qui ne font rien à moitié.' },
];

const avis = [
  { texte: 'J’ai commencé par l’Échauffement. Trois semaines plus tard, je fais le Marathon au petit-déj.', auteur: 'Une lectrice, 34 ans', note: 5, ton: 'ton-rose' },
  { texte: 'On m’a placé en dernier dans chaque grille. Je ne regrette rien.', auteur: 'Le 9', note: 5, ton: 'ton-ciel' },
  { texte: 'Le carnet d’Halloween m’a fait plus peur que mon relevé bancaire.', auteur: 'Un lecteur, 41 ans', note: 4, ton: 'ton-peche' },
];

const faq = [
  { question: 'Comment je reçois mon carnet ?', answer: 'Par e-mail, en PDF, juste après le paiement. Tu l’imprimes chez toi en A4 ou en A5 livret, ou tu joues ses grilles et ses ravitaillements en ligne depuis ton compte.' },
  { question: 'Il me faut une imprimante couleur ?', answer: 'Non. Les grilles sont pensées pour le noir et blanc. Seules la couverture et les ravitaillements profitent de la couleur.' },
  { question: 'Le jeu en ligne, c’est quoi ?', answer: 'Des grilles à jouer dans le navigateur, avec chrono et classement. Le Pass Podium ajoute l’accès illimité et le défi du lundi.' },
];

function Stars({ n }: { n: number }) {
  return (
    <span className={styles.stars} role="img" aria-label={`Note : ${n} sur 5`}>
      {'★'.repeat(n)}<span className={styles.vide}>{'★'.repeat(5 - n)}</span>
    </span>
  );
}

export default function HomePage() {
  return (
    <>
      <Suspense fallback={null}>
        <OrderSuccessBanner />
      </Suspense>
      <Header />

      <main>
        <JsonLd data={schema} />
        {/* Hero : une couverture de carnet géante, dont la grille se joue */}
        <section className={`bloc ton-rose ${styles.hero}`} aria-labelledby="hero-titre">
          <Doodle nom="chauve-souris" className={`${styles.dessin} ${styles.dChauve}`} />
          <Doodle nom="cracker" className={`${styles.dessin} ${styles.dCracker}`} />
          <Doodle nom="houx" className={`${styles.dessin} ${styles.dHoux}`} />
          <Doodle nom="oeuf" className={`${styles.dessin} ${styles.dOeuf}`} />
          <Doodle nom="coeur" className={`${styles.dessin} ${styles.dCoeur}`} />
          <Doodle nom="fantome" className={`${styles.dessin} ${styles.dFantome}`} />
          <div className={`container ${styles.heroInner}`}>
            <div className={styles.heroTexte}>
              <Split
                as="h1"
                id="hero-titre"
                trigger="load"
                className={`title ${styles.heroTitle}`}
                lines={['Remplis', 'les cases,', 'vide ta tête.']}
              />
              <p className={styles.heroText}>
                Des carnets de sudoku à imprimer et des grilles à jouer en ligne. Un thème pour chaque fête de l’année.
              </p>
              <div className={styles.heroCta}>
                <Button href="/carnets" size="lg">Voir les carnets</Button>
                <Button href="/jouer" size="lg" variant="secondary">Jouer en ligne</Button>
              </div>
            </div>
            <div className={styles.heroJeu}><MiniSudoku /></div>
          </div>
        </section>

        <Bandeau />

        {/* À la une */}
        <section className={`container ${styles.section}`} aria-labelledby="une-titre">
          <div className={styles.head}>
            <Split as="h2" id="une-titre" className={`title ${styles.h2}`} lines={['Les carnets', 'de la saison']} />
            <Button href="/carnets" variant="secondary">Tout voir</Button>
          </div>
          <div className={styles.products}>
            {featured.map((p) => (
              <div key={p.slug} data-reveal>
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        </section>

        {/* Manifeste : s'allume mot à mot au scroll */}
        <section className={`bloc ton-lilas ${styles.manifeste}`} aria-label="Manifeste">
          <div className={`container ${styles.manifesteInner}`}>
            <ScrollText text="Le sudoku, c’était le truc du dimanche chez mamie. On l’a habillé pour chaque fête de l’année, découpé en trois allures et branché sur un chrono. Mamie n’a qu’à bien se tenir." />
            <Doodle nom="tasse" className={styles.tasse} />
          </div>
        </section>

        {/* Les 3 niveaux : l'effort monte, les blocs aussi */}
        <section id="niveaux" className={`container ${styles.section} ${styles.ancre}`} aria-labelledby="niveaux-titre">
          <div className={styles.head}>
            <Split as="h2" id="niveaux-titre" className={`title ${styles.h2}`} lines={['Choisis ton allure']} />
          </div>
          <ol className={styles.niveaux}>
            {niveaux.map((n, i) => (
              <li key={n.slug} data-reveal>
                <Link href={`/carnets?niveau=${n.slug}`} className={`${styles.niveau} ${n.ton}`}>
                  <span className={styles.chevrons} aria-hidden="true">
                    {Array.from({ length: i + 1 }, (_, k) => (
                      <svg key={k} viewBox="0 0 40 60" style={{ '--k': k } as React.CSSProperties}><path d="M8 8l24 22L8 52" /></svg>
                    ))}
                  </span>
                  <h3 className={`title ${styles.niveauNom}`}>{n.nom}</h3>
                  <p>{n.texte}</p>
                </Link>
              </li>
            ))}
          </ol>
        </section>

        {/* Comment ça marche */}
        <section className={`bloc ton-ciel ${styles.how}`} aria-labelledby="how-titre">
          <Doodle nom="crayon" className={styles.crayon} />
          <div className="container">
            <Split as="h2" id="how-titre" className={`title ${styles.h2}`} lines={['Quatre étapes,', 'zéro prise de tête']} />
            <ol className={styles.steps}>
              {etapes.map((e, i) => (
                <li key={e.titre} className={styles.step} data-reveal>
                  <span className={`title ${styles.stepNum}`} aria-hidden="true">{i + 1}</span>
                  <h3 className={styles.stepTitle}>{e.titre}</h3>
                  <p>{e.texte}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Gamme façon menu */}
        <section className={`container ${styles.section} ${styles.gamme}`} aria-labelledby="gamme-titre">
          <Split as="h2" id="gamme-titre" className={`title ${styles.h2}`} lines={['À la carte']} />
          <div>
            <Tabs
              label="Gamme de carnets"
              tabs={gamme.map((g) => ({
                label: g.label,
                content: (
                  <>
                    <p className={styles.menuNote}>{g.note}</p>
                    <ul className={styles.menuList}>
                      {g.slugs.map(bySlug).map((p) => (
                        <li key={p.slug}>
                          <Link href={`/carnets/${p.slug}`} className={styles.menuRow} style={{ '--curseur': getTheme(p.theme).fonce } as React.CSSProperties}>
                            <span className={styles.menuName}>{p.nom}</span>
                            <span className={styles.menuSpec}>{p.grilles} · {p.format}</span>
                            <span className={`tabular ${styles.menuPrice}`}>
                              {p.disponibilite === 'bientot' ? 'Bientôt' : p.prix === 0 ? 'Offert' : p.prixAffiche}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </>
                ),
              }))}
            />
          </div>
        </section>

        {/* Teaser Pass Podium */}
        <section className={`bloc ton-citron ${styles.podium}`} aria-labelledby="podium-titre">
          <div className={`container ${styles.podiumInner}`}>
            <div className={styles.podiumTexte}>
              <Split as="h2" id="podium-titre" className={`title ${styles.h2}`} lines={['Le chrono', 'ne ment jamais']} />
              <p>
                Grilles illimitées en ligne, défi chronométré et classement entre complices. Tout ça avec le Pass Podium.
              </p>
              <Button href="/jouer#podium" size="lg">Prendre le départ</Button>
            </div>
            <div className={styles.chrono}>
              <Doodle nom="coupe" className={styles.coupe} />
              <p className="title tabular" role="img" aria-label="Exemple de chrono : 4 minutes 32">04:32</p>
            </div>
          </div>
        </section>

        {/* Avis */}
        <section className={`container ${styles.section}`} aria-labelledby="avis-titre">
          <div className={styles.head}>
            <Split as="h2" id="avis-titre" className={`title ${styles.h2}`} lines={['Avis (presque)', 'objectifs']} />
            <p className="muted">Avis fictifs, en attendant les vrais.</p>
          </div>
          <div className={styles.avis}>
            {avis.map((a) => (
              <figure key={a.auteur} className={styles.quote} data-reveal>
                <blockquote className={`${styles.bulle} ${a.ton}`}><Stars n={a.note} /><p>{a.texte}</p></blockquote>
                <figcaption>{a.auteur}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className={`container ${styles.section} ${styles.gamme} ${styles.faq} ${styles.ancre}`} aria-labelledby="faq-titre">
          <Split as="h2" id="faq-titre" className={`title ${styles.h2}`} lines={['Questions', 'fréquentes']} />
          <Accordion items={faq} />
        </section>
      </main>

      <Footer />
    </>
  );
}
