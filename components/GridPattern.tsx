import React from 'react';

// Grille 9×9 aux coins arrondis, la même que sur les couvertures. Décorative.
export default function GridPattern({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="-1 -1 92 92" aria-hidden="true" focusable="false" fill="none" stroke="currentColor">
      {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <path key={i} d={`M${i * 10} 0V90M0 ${i * 10}H90`} strokeWidth={i % 3 === 0 ? 0.7 : 0.3} />
      ))}
      <rect width="90" height="90" rx="9" strokeWidth="0.5" />
    </svg>
  );
}
