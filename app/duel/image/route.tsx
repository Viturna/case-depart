import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { chrono } from '@/lib/duel';

/** Aperçu du lien dans une conversation : le temps à battre. */
export async function GET(req: Request) {
  const t = Number(new URL(req.url).searchParams.get('t'));
  const temps = Number.isInteger(t) && t > 0 && t <= 5999 ? chrono(t) : null;
  const police = await readFile(join(process.cwd(), 'app/duel/image/anton.ttf'));
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 80px', background: '#D8C8FF', color: '#44208C', fontFamily: 'Anton', textTransform: 'uppercase' }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 44 }}>Case Départ · Le Duel</div>
          <div style={{ fontSize: temps ? 270 : 150, lineHeight: 1.15 }}>{temps ?? 'Une grille.'}</div>
          <div style={{ fontSize: temps ? 100 : 150, lineHeight: 1.15 }}>{temps ? 'Bats-moi.' : 'Un gage.'}</div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', width: 330, height: 330, border: '10px solid #44208C', borderRadius: 44, overflow: 'hidden', transform: 'rotate(6deg)', background: '#FFFFFF' }}>
          {['1', '', '3', '', '?', '2', '2', '', '1'].map((c, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '33.33%', height: '33.33%', border: '2px solid #44208C', fontSize: 72, background: c === '?' ? '#FFD54A' : '#FFFFFF' }}>{c}</div>
          ))}
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts: [{ name: 'Anton', data: police, weight: 400 }], headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=604800' } }
  );
}
