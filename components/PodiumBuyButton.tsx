'use client';

import React, { useEffect, useState } from 'react';
import AccordAchat from './AccordAchat';
import Button from './Button';
import { createClient } from '@/lib/supabase/client';

export default function PodiumBuyButton() {
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);
  const [accord, setAccord] = useState(false);
  const [buying, setBuying] = useState(false);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    createClient().auth.getUser().then(({ data: { user } }) => setLoggedIn(Boolean(user)));
  }, []);

  if (loggedIn === null) return null;

  // shortcut: Apple/Google exigent leur propre paiement in-app pour du contenu digital.
  // On masque l'achat dans l'app native et on renvoie vers le site web.
  if (typeof window !== 'undefined' && (window as any).Capacitor?.isNativePlatform?.()) {
    return <p>Débloque le Pass Podium sur <a href="https://case-depart.viturna.fr/jouer#podium">case-depart.viturna.fr</a>.</p>;
  }

  if (!loggedIn) {
    return <Button href="/compte/connexion?next=/jouer%23classement" size="lg" variant="dark">Se connecter pour débloquer</Button>;
  }

  const buy = async (e: React.FormEvent) => {
    e.preventDefault();
    setBuying(true);
    setErreur('');
    const data = await fetch('/api/podium/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accord }),
    }).then((res) => res.json()).catch(() => ({}));
    if (data.url) {
      window.location.href = data.url;
      return;
    }
    setErreur(data.error || 'Le paiement n’a pas pu démarrer. Rien n’a été débité.');
    setBuying(false);
  };

  return (
    <form onSubmit={buy} style={{ display: 'grid', gap: 'var(--space-4)', maxWidth: '420px' }}>
      <AccordAchat accepte={accord} onChange={setAccord} />
      {erreur && <p role="alert">{erreur}</p>}
      <Button type="submit" size="lg" variant="dark" disabled={buying}>
        {buying ? 'Redirection…' : 'Payer 4,99 € et débloquer'}
      </Button>
    </form>
  );
}
