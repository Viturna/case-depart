import React from 'react';

// Une grille 3×3 arrondie dont la première case est remplie : la case départ.
export default function Logo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M11 2H8a6 6 0 0 0-6 6v3h9Z" fill="currentColor" />
      <rect x="2" y="2" width="28" height="28" rx="6" />
      <path d="M11 2v28M21 2v28M2 11h28M2 21h28" />
    </svg>
  );
}
