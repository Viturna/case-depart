import { aujourdhui } from '@/lib/duel';
import { MESURES, type NomMesure } from '@/lib/mesure';
import { createAdminClient } from '@/lib/supabase/admin';

// shortcut: un robot peut gonfler ces totaux, à protéger seulement s'ils servent à autre chose qu'à piloter le site.
export async function POST(req: Request) {
  const nom = (await req.text()).slice(0, 40);
  if (req.headers.get('sec-fetch-site') !== 'same-origin' || !MESURES.includes(nom as NomMesure)) return new Response(null, { status: 400 });
  const { error } = await createAdminClient().rpc('compte_mesure', { p_jour: aujourdhui(), p_nom: nom });
  if (error) console.error('Mesure non comptée :', error.message);
  return new Response(null, { status: 204 });
}
