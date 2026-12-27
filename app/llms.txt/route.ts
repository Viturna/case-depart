import { SITE_URL } from '@/lib/site';
import productsData from '@/data/products.json';

export const dynamic = 'force-static';

export function GET() {
  const carnets = productsData.map((p) => {
    const prix = p.disponibilite === 'bientot' ? `bientôt (${p.dateDispo})` : p.prix === 0 ? 'gratuit' : p.prixAffiche;
    return `- [${p.nom}](${SITE_URL}/carnets/${p.slug}) : ${p.description} ${p.pages}, ${prix}.`;
  });
  return new Response(
    `# Case Départ

> Carnets de sudoku thématiques à imprimer (PDF A4 et A5 livret) et sudoku en ligne chronométré, en français.

Trois niveaux : Échauffement (38 à 45 chiffres donnés), Sprint (30 à 36), Marathon (24 à 29). Les PDF arrivent par e-mail juste après le paiement. Toutes les solutions sont incluses.

## Carnets

${carnets.join('\n')}

## Jouer en ligne

- [Le Duel](${SITE_URL}/duel) : un mini-sudoku 6×6 gratuit par jour, sans compte, à partager pour défier ses amis. Le perdant prend un gage.
- [Grille du jour](${SITE_URL}/jouer) : sudoku gratuit dans le navigateur, trois niveaux, chrono et classement.
`,
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
  );
}
