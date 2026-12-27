// Le Duel : une grille 6×6 par jour, la même pour tout le monde, blocs de 2 lignes × 3 colonnes.
import { mulberry32, seedFromString, shuffle } from './dailyChallenge';

export const N = 6;
export const PENALITE = 10;
const LANCEMENT = '2026-12-27';
const DONNEES = 14;
const JOUR_MS = 86_400_000;

/** Le duel change à minuit, heure de Paris. */
export const aujourdhui = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(d);
export const veille = (jour: string) => new Date(Date.parse(jour) - JOUR_MS).toISOString().slice(0, 10);
export const numero = (jour: string) => Math.round((Date.parse(jour) - Date.parse(LANCEMENT)) / JOUR_MS) + 1;
/** Une date réelle, entre le lancement et aujourd'hui. */
export const jourValide = (j: string) => /^\d{4}-\d{2}-\d{2}$/.test(j) && !Number.isNaN(Date.parse(j)) && j >= LANCEMENT && j <= aujourdhui();

export const bloc = (i: number) => Math.floor(i / N / 2) * 2 + Math.floor((i % N) / 3);
const VOISINES = Array.from({ length: 36 }, (_, i) => Array.from({ length: 36 }, (_, j) => j).filter((j) =>
  j !== i && (Math.floor(j / N) === Math.floor(i / N) || j % N === i % N || bloc(j) === bloc(i))));
const candidats = (g: number[], i: number) => [1, 2, 3, 4, 5, 6].filter((n) => !VOISINES[i].some((j) => g[j] === n));

/** Vrai si la grille se finit sans jamais deviner : la solution est alors unique, et le duel reste rapide. */
export function logique(depart: number[]): boolean {
  const g = [...depart];
  for (let avance = true; avance;) {
    avance = false;
    for (let i = 0; i < 36; i++) {
      if (g[i]) continue;
      const c = candidats(g, i);
      const seul = c.length === 1 ? c[0] : c.find((n) => [
        (j: number) => Math.floor(j / N) === Math.floor(i / N), (j: number) => j % N === i % N, (j: number) => bloc(j) === bloc(i),
      ].some((zone) => VOISINES[i].filter(zone).every((j) => g[j] || !candidats(g, j).includes(n))));
      if (seul) { g[i] = seul; avance = true; }
    }
  }
  return !g.includes(0);
}

function remplit(g: number[], rng: () => number): boolean {
  const i = g.indexOf(0);
  if (i === -1) return true;
  for (const n of shuffle(candidats(g, i), rng)) {
    g[i] = n;
    if (remplit(g, rng)) return true;
    g[i] = 0;
  }
  return false;
}

export function genere(jour: string): { puzzle: number[]; solution: number[] } {
  const rng = mulberry32(seedFromString(`duel-${jour}`));
  const solution: number[] = Array(36).fill(0);
  remplit(solution, rng);
  const puzzle = [...solution];
  let donnees = 36;
  for (const i of shuffle(Array.from({ length: 36 }, (_, k) => k), rng)) {
    if (donnees === DONNEES) break;
    puzzle[i] = 0;
    if (logique(puzzle)) donnees--;
    else puzzle[i] = solution[i];
  }
  return { puzzle, solution };
}

export const chrono = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** Le chemin du joueur, sans rien dévoiler : ⬜ donnée, 💥 erreur, sinon du jaune (posée tôt) au violet (posée tard). */
export function motif(puzzle: number[], ordre: number[], fautes: number[]): string {
  const tiers = ordre.length / 3;
  return Array.from({ length: N }, (_, l) => puzzle.slice(l * N, l * N + N).map((v, c) => {
    const i = l * N + c;
    return v ? '⬜' : fautes.includes(i) ? '💥' : ['🟨', '🟧', '🟪'][Math.min(2, Math.floor(ordre.indexOf(i) / tiers))];
  }).join('')).join('\n');
}

const GAGES = [
  'faire la vaisselle ce soir',
  'payer le prochain café',
  'envoyer un vocal où tu chantes ton refrain préféré',
  'mettre la photo choisie par l’autre en fond d’écran pour la journée',
  'répondre à tous les messages en rimes pendant une heure',
  'dire trois compliments sincères à l’autre, à voix haute',
  'laisser l’autre choisir le film, sans soupirer',
  'faire dix squats en annonçant un chiffre à chaque fois',
  'parler de toi à la troisième personne pendant dix minutes',
  'offrir le dessert',
  'raconter ta pire honte du collège',
  'dessiner l’autre en trente secondes et lui envoyer le chef-d’œuvre',
  'commencer chaque phrase par « Selon mes sources » jusqu’à ce soir',
  'laisser l’autre choisir ta tenue de demain',
  'envoyer « tu avais raison » à l’autre, sans explication',
  'faire un discours de remerciement d’une minute, comme aux Oscars',
  'imiter l’autre jusqu’à ce qu’il se reconnaisse',
  'préparer le petit-déj du week-end',
  'mettre ton réveil sur la chanson choisie par l’autre',
  'porter les courses la prochaine fois',
  'appeler l’autre « champion du monde » pendant 24 heures',
];
/** Même gage pour les deux joueurs : il dépend du jour et des deux temps. */
export const gage = (jour: string, a: number, b: number) => GAGES[(numero(jour) * 7 + a + b) % GAGES.length];

export interface Defi { t: number; e: number }
export function litDefi(p: Record<string, string | string[] | undefined>): { jour: string; defi: Defi | null } {
  const jour = String(p.j ?? ''), t = Number(p.t), e = Number(p.e ?? 0);
  if (!jourValide(jour)) return { jour: aujourdhui(), defi: null };
  const ok = Number.isInteger(t) && t > 0 && t <= 5999 && Number.isInteger(e) && e >= 0 && e <= 99;
  return { jour, defi: ok ? { t, e } : null };
}
