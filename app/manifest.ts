import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Case Départ — Sudokus modernes',
    short_name: 'Case Départ',
    description: 'Carnets de sudoku thématiques en PDF et jeu en ligne chronométré.',
    start_url: '/',
    display: 'standalone',
    background_color: '#FFB9F0',
    theme_color: '#FFB9F0',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
