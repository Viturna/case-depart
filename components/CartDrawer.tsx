'use client';

import React, { useEffect, useState } from 'react';
import styles from './CartDrawer.module.css';
import { useCart } from '@/context/CartContext';
import AccordAchat from './AccordAchat';
import Button from './Button';
import Doodle from './Doodle';
import { mesure } from '@/lib/mesure';

const ERREUR_PAIEMENT = 'Le paiement n’a pas pu démarrer. Rien n’a été débité : réessaie dans un instant.';

export default function CartDrawer() {
  const { items, removeItem, cartTotal, isCartOpen, setIsCartOpen } = useCart();
  const [email, setEmail] = useState('');
  const [accountEmail, setAccountEmail] = useState('');
  const [accord, setAccord] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Si connecté, utilise l'e-mail du compte pour que la commande apparaisse dans l'historique.
  // Supabase n'est chargé qu'à l'ouverture du panier : il pèse autant que tout le reste de la page.
  useEffect(() => {
    if (!isCartOpen) return;
    import('@/lib/supabase/client')
      .then(({ createClient }) => createClient().auth.getUser())
      .then(({ data: { user } }) => {
        if (user?.email) {
          setAccountEmail(user.email);
          setEmail((saisi) => saisi || user.email!);
        }
      })
      .catch(() => {}); // Sans compte joignable, l'e-mail se saisit à la main.
  }, [isCartOpen]);

  if (!isCartOpen) return null;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    setErrorMessage('');

    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((item) => ({
            slug: item.slug,
          })),
          email: email.trim(),
          accord,
        }),
      });

      const data = await response.json();
      if (response.ok && data.url) {
        mesure('paiement_ouvert');
        window.location.href = data.url;
      } else {
        setErrorMessage(data.error || ERREUR_PAIEMENT);
      }
    } catch {
      setErrorMessage(ERREUR_PAIEMENT);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div
        className={styles.drawerOverlay}
        onClick={() => setIsCartOpen(false)}
        aria-hidden="true"
      />
      <aside className={styles.drawer} aria-label="Panier d'achat">
        <div className={styles.header}>
          <h2 className={styles.title}>Panier</h2>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={() => setIsCartOpen(false)}
          >
            Fermer
          </button>
        </div>

        <div className={styles.body}>
          {items.length === 0 ? (
            <div className={styles.empty}>
              <Doodle nom="fantome" className={styles.fantome} />
              <p>Ton panier est vide. Choisis un carnet pour prendre le départ !</p>
              <Button href="/carnets" onClick={() => setIsCartOpen(false)}>Voir les carnets</Button>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.id} className={styles.itemCard}>
                <div className={styles.itemHeader}>
                  <span className={styles.itemName}>{item.nom}</span>
                  <span className={styles.itemPrice}>{item.prixAffiche}</span>
                </div>
                <div className={styles.itemMeta}>
                  <span>PDF A4 et A5 livret</span>
                </div>
                <button
                  type="button"
                  className={styles.itemRemoveBtn}
                  onClick={() => removeItem(item.id)}
                >
                  Supprimer
                </button>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className={styles.footer}>
            <div className={styles.totalRow}>
              <span className={styles.totalLabel}>Total à payer</span>
              <span className={styles.totalValue}>{cartTotal.toFixed(2).replace('.', ',')} €</span>
            </div>

            <form onSubmit={handleCheckout} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input
                type="email"
                placeholder="Ton e-mail pour recevoir les PDF"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                aria-label="Ton e-mail pour recevoir les PDF"
                className={styles.input}
              />
              {accountEmail && email !== accountEmail && (
                <div style={{ fontSize: 'var(--fs-small)' }}>
                  Autre e-mail que ton compte ({accountEmail}) : la commande n&apos;apparaîtra pas dans ton historique.
                </div>
              )}
              <AccordAchat accepte={accord} onChange={setAccord} />
              {errorMessage && (
                <div role="alert" style={{ color: 'var(--erreur)', fontSize: 'var(--fs-small)' }}>
                  {errorMessage}
                </div>
              )}
              <Button type="submit" size="md" variant="primary" fullWidth disabled={loading}>
                {loading ? 'Redirection…' : 'Commander et payer'}
              </Button>
            </form>

            <span className={styles.checkoutNotice}>
              Téléchargement immédiat · Paiement sécurisé par Stripe
            </span>
          </div>
        )}
      </aside>
    </>
  );
}

