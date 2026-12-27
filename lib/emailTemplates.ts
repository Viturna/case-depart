import type { Telechargement } from './carnetDelivery';
import { SITE_URL } from './site';

const CONTACT = 'contact@viturna.fr';
const CORPS = "font-family:'Bricolage Grotesque',Helvetica,Arial,sans-serif;font-size:16px;line-height:1.5;color:#35060F;";
const TITRE = "font-family:Anton,Impact,'Arial Narrow Bold',sans-serif;font-weight:400;text-transform:uppercase;line-height:1.15;";

const echappe = (texte: string) =>
  texte.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const p = (contenu: string) => `<p style="margin:0 0 16px;${CORPS}">${contenu}</p>`;
const bouton = (url: string, label: string) =>
  `<a href="${echappe(url)}" style="display:inline-block;margin:8px 8px 0 0;padding:13px 22px;border-radius:999px;background:#A30F1E;color:#FFFFFF;font-family:Helvetica,Arial,sans-serif;font-size:16px;font-weight:700;text-decoration:none;">${echappe(label)}</a>`;

function gabarit(titre: string, apercu: string, contenu: string) {
  return `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${titre}</title></head>
<body style="margin:0;padding:16px 8px;background:#FFFFFF;">
<div style="display:none;max-height:0;overflow:hidden;">${apercu}</div>
<table role="presentation" align="center" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;">
  <tr><td style="padding:36px 32px 30px;border-radius:32px;background:#FFB9F0;color:#A30F1E;">
    <p style="margin:0 0 18px;font-family:Helvetica,Arial,sans-serif;font-size:15px;font-weight:700;">Case Départ</p>
    <h1 style="margin:0;font-size:42px;${TITRE}">${titre}</h1>
  </td></tr>
  <tr><td style="padding:28px 32px 12px;">${contenu}</td></tr>
  <tr><td style="padding:20px 32px;border-radius:32px;background:#A30F1E;font-family:Helvetica,Arial,sans-serif;font-size:14px;line-height:1.6;color:#FFB9F0;">
    Une question ? <a href="mailto:${CONTACT}" style="color:#FFB9F0;">${CONTACT}</a><br>
    <a href="${SITE_URL}" style="color:#FFB9F0;">case-depart.viturna.fr</a>
  </td></tr>
</table>
</body>
</html>`;
}

const blocs = (telechargements: Telechargement[], enLigne = false) =>
  telechargements
    .map((t) => `<div style="margin:0 0 12px;padding:18px 22px 22px;border-radius:20px;background:#FFEDFB;">
      <h2 style="margin:0;font-size:22px;color:#A30F1E;${TITRE}">${echappe(t.nom)}</h2>
      ${enLigne ? bouton(`${SITE_URL}/jouer/carnet/${t.slug}`, 'Jouer en ligne') : ''}
      ${t.liens.map((l) => bouton(l.url, `PDF ${l.format}`)).join('')}
    </div>`)
    .join('');

const IMPRIMER = p(
  '<strong>Pour imprimer.</strong> A4 : à 100 %, à plat. A5 livret : en A4 paysage, recto-verso, retournement sur les bords courts, puis plie en deux.'
);

export interface EmailOrderDetails {
  customerEmail: string;
  orderNumber: string;
  totalAmount: string;
  articles: string;
  telechargements: Telechargement[];
  /** Faux si un carnet acheté n'est pas encore publié. */
  complet: boolean;
}

export function generateOrderConfirmationHtml(d: EmailOrderDetails): string {
  const attente = d.telechargements.length > 0
    ? 'Un ou plusieurs carnets de ta commande ne sont pas encore sortis. Ils apparaîtront dans ton compte, créé avec cette adresse, le jour de leur sortie.'
    : `Tes PDF ne sont pas encore prêts à partir. Réponds à cet e-mail ou écris à <a href="mailto:${CONTACT}" style="color:#A30F1E;">${CONTACT}</a> : on te les envoie.`;
  return gabarit(
    'À tes crayons',
    `Commande ${d.orderNumber} : tes PDF sont là.`,
    p('Ton paiement est validé, merci.') +
      blocs(d.telechargements, true) +
      (d.complet ? '' : p(attente)) +
      (d.telechargements.length > 0 ? p('Les liens PDF sont valables 7 jours. Avec un compte à cette adresse, tu les retrouves quand tu veux et tu joues tes grilles en ligne.') + IMPRIMER : '') +
      p(`Commande ${d.orderNumber}<br>${echappe(d.articles)}<br><strong>Total réglé : ${d.totalAmount}</strong>`) +
      p(`Tu as demandé un accès immédiat à tes fichiers et renoncé au droit de rétractation de 14 jours. <a href="${SITE_URL}/cgv" style="color:#A30F1E;">Conditions de vente</a>.`)
  );
}

export function generateStarterHtml(telechargements: Telechargement[]): string {
  return gabarit(
    'Ton Starter est là',
    'Trois grilles et un dessin caché pour te mettre en jambe.',
    p('Trois grilles, une par niveau, et un dessin caché à révéler. Le temps d’un café.') +
      blocs(telechargements) +
      p('Les liens sont valables 7 jours.') + IMPRIMER +
      p(`Envie de plus long ? <a href="${SITE_URL}/carnets" style="color:#A30F1E;">Tous les carnets sont ici</a>.`)
  );
}
