import type { Telechargement } from './carnetDelivery';
import { generateOrderConfirmationHtml, generateStarterHtml, type EmailOrderDetails } from './emailTemplates';

/** Envoie un e-mail par Resend. Sans clé, le journalise (développement). Vrai si l'envoi est accepté. */
async function envoie(to: string, subject: string, html: string): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.log(`[EMAIL SIMULÉ, RESEND_API_KEY absente] ${to} : ${subject} (${html.split('storage/v1/object/sign').length - 1} liens)`);
    return true;
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: process.env.EMAIL_FROM || 'Case Départ <contact@viturna.fr>', to, subject, html }),
    });
    if (!res.ok) console.error('Erreur API Resend :', res.status, await res.text());
    return res.ok;
  } catch (err: unknown) {
    console.error('Erreur réseau lors de l’envoi de l’e-mail :', err);
    return false;
  }
}

export const sendOrderConfirmationEmail = (details: EmailOrderDetails) =>
  envoie(details.customerEmail, `Tes carnets sont prêts (commande ${details.orderNumber})`, generateOrderConfirmationHtml(details));

export const sendStarterEmail = (email: string, telechargements: Telechargement[]) =>
  envoie(email, 'Ton Starter Case Départ est là', generateStarterHtml(telechargements));
