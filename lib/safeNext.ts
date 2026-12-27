const BASE = 'https://site.invalid';

/** Chemin interne vers lequel revenir après connexion. Tout ce que le navigateur lirait comme un autre site est refusé. */
export function safeNext(value: unknown): string {
  if (typeof value !== 'string' || !value.startsWith('/')) return '/compte';
  try {
    const url = new URL(value, BASE);
    return url.origin === BASE && !url.pathname.startsWith('//') ? url.pathname + url.search + url.hash : '/compte';
  } catch {
    return '/compte';
  }
}
