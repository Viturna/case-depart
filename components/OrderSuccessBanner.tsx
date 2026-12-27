'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import type { Telechargement } from '@/lib/carnetDelivery';
import Button from './Button';

export default function OrderSuccessBanner() {
  const searchParams = useSearchParams();
  const success = searchParams.get('success');
  const sessionId = searchParams.get('session_id');

  const { clearCart } = useCart();
  const [etat, setEtat] = useState<'verification' | 'paye' | 'inconnu'>('verification');
  const [emailSentTo, setEmailSentTo] = useState<string | null>(null);
  const [telechargements, setTelechargements] = useState<Telechargement[]>([]);

  useEffect(() => {
    if (success && sessionId) {
      fetch(`/api/confirm-order?session_id=${encodeURIComponent(sessionId)}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.paid) {
            setEtat('paye');
            clearCart();
            setTelechargements(data.telechargements ?? []);
            if (data.customerEmail) {
              setEmailSentTo(data.customerEmail);
            }
          } else {
            setEtat('inconnu');
          }
        })
        .catch(() => setEtat('inconnu'));
    } else {
      setEtat('inconnu');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- clearCart change à chaque rendu
  }, [success, sessionId]);

  if (!success) return null;

  return (
    <div
      role="alert"
      style={{
        backgroundColor: 'var(--rose)',
        margin: 'var(--bord)',
        borderRadius: 'var(--radius-l)',
        padding: '16px 24px',
        color: 'var(--rouge)',
        textAlign: 'center',
        position: 'relative',
        zIndex: 100,
      }}
    >
      <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'center' }}>
        <div style={{ fontFamily: 'var(--font-body)', fontSize: 'var(--fs-lead)', fontWeight: 600 }}>
          {etat === 'paye' ? 'Commande validée, paiement reçu !' : etat === 'verification' ? 'Vérification du paiement…' : 'Paiement non confirmé'}
        </div>
        {etat !== 'verification' && <p style={{ margin: 0, fontFamily: 'var(--font-body)' }}>
          {etat === 'inconnu' ? (
            'Si tu as été débité, ta commande arrivera par e-mail. Sinon, ton panier est toujours là.'
          ) : emailSentTo ? (
            <>
              Un e-mail de confirmation avec tes liens de téléchargement PDF a été envoyé à <strong>{emailSentTo}</strong>.
            </>
          ) : (
            'Tes carnets de Sudoku sont prêts et ton e-mail de confirmation a été expédié !'
          )}
        </p>}
        {telechargements.length > 0 && <p>Pour jouer en ligne, connecte-toi avec un compte à cette même adresse.</p>}
        {telechargements.length > 0 && (
          <ul style={{ listStyle: 'none', display: 'grid', gap: '12px', marginTop: '8px' }}>
            {telechargements.map((t) => (
              <li key={t.nom} style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', justifyContent: 'center' }}>
                <strong>{t.nom}</strong>
                <Button href={`/jouer/carnet/${t.slug}`} size="sm">Jouer en ligne</Button>
                {t.liens.map((l) => <Button key={l.format} href={l.url} size="sm" aria-label={`Télécharger ${t.nom}, ${l.format}`}>PDF {l.format}</Button>)}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

