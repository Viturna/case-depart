'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';

export default function OrderSuccessBanner() {
  const searchParams = useSearchParams();
  const success = searchParams.get('success');
  const sessionId = searchParams.get('session_id');

  const [confirmed, setConfirmed] = useState(false);
  const [emailSentTo, setEmailSentTo] = useState<string | null>(null);

  useEffect(() => {
    if (success && sessionId) {
      fetch(`/api/confirm-order?session_id=${encodeURIComponent(sessionId)}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.paid) {
            setConfirmed(true);
            if (data.customerEmail) {
              setEmailSentTo(data.customerEmail);
            }
          }
        })
        .catch((err) => console.error('Erreur confirmation commande:', err));
    }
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
          Commande validée, paiement reçu !
        </div>
        <p style={{ margin: 0, fontFamily: 'var(--font-body)' }}>
          {emailSentTo ? (
            <>
              Un e-mail de confirmation avec tes liens de téléchargement PDF a été envoyé à <strong>{emailSentTo}</strong>.
            </>
          ) : (
            'Tes carnets de Sudoku sont prêts et ton e-mail de confirmation a été expédié !'
          )}
        </p>
      </div>
    </div>
  );
}

