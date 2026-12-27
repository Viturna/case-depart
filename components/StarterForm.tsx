'use client';

import React, { useState } from 'react';
import styles from './StarterForm.module.css';
import Button from './Button';

const ERREUR = 'L’envoi n’a pas marché. Réessaie dans un instant.';

// Le Starter s'obtient contre un e-mail, sans passer par le panier.
export default function StarterForm() {
  const [email, setEmail] = useState('');
  const [consentement, setConsentement] = useState(false);
  const [etat, setEtat] = useState<'saisie' | 'envoi' | 'envoye'>('saisie');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEtat('envoi');
    setError('');
    try {
      const res = await fetch('/api/starter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), consentement }),
      });
      if (res.ok) return setEtat('envoye');
      setError((await res.json()).error || ERREUR);
    } catch {
      setError(ERREUR);
    }
    setEtat('saisie');
  };

  if (etat === 'envoye') {
    return <p role="status" className={styles.envoye}><strong>C’est parti.</strong> Ton Starter arrive à {email}. Pense à regarder dans les indésirables.</p>;
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <label htmlFor="starter-email" className="label">Ton e-mail</label>
      <input
        id="starter-email"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="toi@exemple.fr"
        required
        className={styles.input}
      />
      <label className={styles.accord}>
        <input type="checkbox" checked={consentement} onChange={(e) => setConsentement(e.target.checked)} required />
        <span>J’accepte de recevoir le Starter et des e-mails sur les prochains carnets.</span>
      </label>
      {error && <p role="alert" className={styles.erreur}>{error}</p>}
      <Button type="submit" size="lg" fullWidth disabled={etat === 'envoi'}>
        {etat === 'envoi' ? 'Envoi…' : 'Je le veux, c’est gratuit'}
      </Button>
    </form>
  );
}
