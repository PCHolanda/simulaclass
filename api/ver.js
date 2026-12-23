import { head, BlobNotFoundError } from '@vercel/blob';
import { origem, doDailymotion, recorte } from '../lib/comum.js';

const e = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const html = (corpo, status, cache) => new Response(corpo, {
  status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': cache }
});
const aviso = (texto, status) => html(`<!DOCTYPE html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${texto}</title><p>${texto}</p></html>`, status, 'no-store');

// Link sem Blob: os dados estão no próprio endereço
function dosDados(cod, site) {
  try {
    const [video, titulo, descricao, imagem, corte] = JSON.parse(Buffer.from(cod, 'base64url').toString());
    if (!/^[a-z0-9]+$/i.test(video) || !titulo || !doDailymotion(imagem) || (corte && !recorte(corte))) return null;
    return { video, titulo, descricao, tamanhoCerto: !!corte,
      imagem: corte ? `${site}/api/foto?u=${encodeURIComponent(imagem)}&c=${corte}` : imagem };
  } catch { return null; }
}

export async function GET(request) {
  const url = new URL(request.url);
  const cod = url.searchParams.get('v') || url.pathname.split('/').pop();
  const curto = /^[a-f0-9]{12}$/.test(cod);
  let d = curto ? null : dosDados(cod, origem(request));
  if (!curto && !d) return aviso('Vídeo não encontrado', 404);

  if (curto) try {
    const r = await fetch((await head(`links/${cod}.json`)).url);
    if (!r.ok) throw new Error('Blob respondeu ' + r.status);
    d = await r.json();
  } catch (x) {
    if (x instanceof BlobNotFoundError) return aviso('Vídeo não encontrado', 404);
    console.error(x);
    return aviso('Não foi possível abrir o vídeo agora', 500);
  }

  // O Dailymotion só permite o player em outros sites no plano pago, então o link leva ao vídeo no próprio Dailymotion.
  // Os aplicativos de mensagem leem a miniatura abaixo e não executam o redirecionamento.
  if (!/^[a-z0-9]+$/i.test(d.video)) return aviso('Vídeo não encontrado', 404);
  const destino = 'https://www.dailymotion.com/video/' + d.video;

  return html(`<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(d.titulo)}</title>
<meta name="description" content="${e(d.descricao)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${e(d.titulo)}">
<meta property="og:description" content="${e(d.descricao)}">
<meta property="og:image" content="${e(d.imagem)}">
<meta property="og:image:type" content="image/jpeg">
${curto || d.tamanhoCerto ? '<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">' : ''}
<meta name="twitter:card" content="summary_large_image">
<meta name="robots" content="noindex">
<style>
body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px 16px;box-sizing:border-box;background:#00463c;color:#fff;font-family:system-ui,"Segoe UI",Roboto,sans-serif}
main{width:100%;max-width:960px}h1{margin:0 0 16px;font-size:clamp(24px,4vw,34px);overflow-wrap:anywhere}
a{display:block;position:relative;color:#fff;text-decoration:none}
img{display:block;width:100%;aspect-ratio:1200/630;object-fit:cover;border-radius:10px;background:#000}
span{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);padding:16px 28px;border-radius:8px;background:#ff6f59;color:#14211e;font-weight:700;font-size:18px;white-space:nowrap}
</style>
</head>
<body>
<main>
<h1>${e(d.titulo)}</h1>
<a href="${e(destino)}"><img src="${e(d.imagem)}" alt=""><span>Assistir ao vídeo</span></a>
</main>
<script>location.replace(${JSON.stringify(destino)})</script>
</body>
</html>`, 200, 'public, max-age=0, s-maxage=3600');
}
