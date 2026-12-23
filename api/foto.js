import sharp from 'sharp';
import { doDailymotion, recorte } from '../lib/comum.js';

// Recorta um frame da folha de imagens do Dailymotion no formato da prévia
export async function GET(request) {
  const q = new URL(request.url).searchParams, u = q.get('u'), c = recorte(q.get('c'));
  if (!doDailymotion(u) || !c) return new Response('Pedido inválido', { status: 400 });
  try {
    const r = await fetch(u, { redirect: 'error', signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error('Dailymotion respondeu ' + r.status);
    const [left, top, width, height] = c;
    const jpg = await sharp(Buffer.from(await r.arrayBuffer()), { limitInputPixels: 50_000_000 })
      .extract({ left, top, width, height })
      .resize(1200, 630, { fit: 'cover', kernel: 'lanczos3' })
      .jpeg({ quality: 80 }).toBuffer();
    return new Response(jpg, { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=86400, s-maxage=2592000' } });
  } catch (e) {
    console.error(e);
    return new Response('Imagem indisponível', { status: 502 });
  }
}
