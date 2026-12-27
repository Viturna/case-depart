'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const STAGGER_MS = 90;

// Ajoute .is-visible aux éléments [data-reveal] et [data-split="view"] quand ils
// entrent à l'écran. Ceux qui entrent ensemble apparaissent en cascade.
export default function Reveal() {
  const pathname = usePathname();

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.filter((e) => e.isIntersecting).forEach((e, i) => {
        const el = e.target as HTMLElement;
        if (el.hasAttribute('data-reveal')) el.style.transitionDelay = `${i * STAGGER_MS}ms`;
        el.classList.add('is-visible');
        io.unobserve(el);
      }),
      { rootMargin: '0px 0px -10% 0px' }
    );
    let t: ReturnType<typeof setTimeout>;
    const scan = () => {
      document.querySelectorAll('[data-reveal]:not(.is-visible), [data-split="view"]:not(.is-visible)').forEach((el) => io.observe(el));
      // Les titres de haut de page montent juste après le premier affichage.
      clearTimeout(t);
      t = setTimeout(() => {
        document.querySelectorAll('[data-split="load"]:not(.is-visible)').forEach((el) => el.classList.add('is-visible'));
      }, 80);
    };
    scan();
    // Contenu monté après coup (Suspense) : sans ça, il resterait invisible.
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { clearTimeout(t); io.disconnect(); mo.disconnect(); };
  }, [pathname]);

  return null;
}
