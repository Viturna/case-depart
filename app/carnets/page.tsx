import CatalogClient from '@/components/CatalogClient';
import { pageMeta } from '@/lib/site';

export const metadata = pageMeta({
  title: 'Carnets de sudoku à imprimer en PDF, A4 et A5',
  description: 'Noël, Halloween, Pâques… Des carnets de sudoku thématiques à imprimer, sur trois niveaux, avec mini-jeux et solutions. PDF reçu tout de suite.',
  path: '/carnets',
  image: 'carnets',
});

export default function CarnetsPage() {
  return <CatalogClient />;
}
