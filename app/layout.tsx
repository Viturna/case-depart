import type { Metadata } from 'next';
import { Anton, Bricolage_Grotesque } from 'next/font/google';
import '@/styles/globals.css';
import { SITE_NAME, SITE_URL } from '@/lib/site';
import { CartProvider } from '@/context/CartContext';
import CartDrawer from '@/components/CartDrawer';
import Reveal from '@/components/Reveal';
import { DoodleFiltre } from '@/components/Doodle';
import MesureVisite from '@/components/MesureVisite';
import CustomCursor from '@/components/CustomCursor';

const anton = Anton({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-anton',
  display: 'swap',
});

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  variable: '--font-bricolage',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: { default: 'Case Départ, carnets de sudoku à imprimer', template: '%s | Case Départ' },
  description: 'Carnets de sudoku thématiques en PDF et jeu en ligne chronométré. Échauffement, Sprint, Marathon.',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Case Départ',
  },
};

export const viewport = {
  themeColor: '#FFFFFF',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className={`${anton.variable} ${bricolage.variable}`} suppressHydrationWarning>
      <head>
        {/* Avant le premier rendu : active les animations sauf en mouvement réduit. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('js-anim')`,
          }}
        />
      </head>
      <body>
        <DoodleFiltre />
        <CustomCursor />
        <CartProvider>
          {children}
          <CartDrawer />
        </CartProvider>
        <Reveal />
        <MesureVisite />
      </body>
    </html>
  );
}
