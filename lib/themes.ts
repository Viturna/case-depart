// Thèmes : libellé + variables CSS (fond, encre) définies dans styles/tokens.css.
// fonce : la plus foncée des deux, lisible sur blanc (curseur, aperçus de pages).
export const THEMES: Record<string, { label: string; bg: string; ink: string; fonce: string }> = {
  halloween: { label: 'Halloween', bg: 'var(--theme-halloween)', ink: 'var(--theme-halloween-ink)', fonce: 'var(--theme-halloween-ink)' },
  muertos: { label: 'Día de los Muertos', bg: 'var(--theme-muertos)', ink: 'var(--theme-muertos-ink)', fonce: 'var(--theme-muertos-ink)' },
  noel: { label: 'Noël', bg: 'var(--theme-noel)', ink: 'var(--theme-noel-ink)', fonce: 'var(--theme-noel-ink)' },
  'saint-valentin': { label: 'Saint-Valentin', bg: 'var(--theme-valentin)', ink: 'var(--theme-valentin-ink)', fonce: 'var(--theme-valentin)' },
  paques: { label: 'Pâques', bg: 'var(--theme-paques)', ink: 'var(--theme-paques-ink)', fonce: 'var(--theme-paques-ink)' },
  'fete-musique': { label: 'Musique', bg: 'var(--theme-musique)', ink: 'var(--theme-musique-ink)', fonce: 'var(--theme-musique-ink)' },
};

const MULTI = { label: 'Multi-thèmes', bg: 'var(--theme-multi)', ink: 'var(--theme-multi-ink)', fonce: 'var(--theme-multi-ink)' };

export function getTheme(slug: string) {
  return THEMES[slug] ?? MULTI;
}
