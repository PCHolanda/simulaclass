import { put } from '@vercel/blob';
import { randomBytes } from 'node:crypto';
import { origem, doDailymotion, recorte } from '../lib/comum.js';

const erro = (texto, status) => Response.json({ erro: texto }, { status });

const temBlob = () => !!(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);

// Diagnóstico: informa se há um Blob conectado
export function GET() { return Response.json({ blobConectado: temBlob() }); }

export async function POST(request) {
  // Aceita pedidos só da própria página
  const site = request.headers.get('sec-fetch-site');
  if (site && site !== 'same-origin') return erro('Pedido não permitido.', 403);

  let f;
  try { f = await request.formData(); } catch { return erro('Pedido inválido.', 400); }
  const texto = (nome, max) => { const v = f.get(nome); return typeof v === 'string' ? v.trim().slice(0, max) : ''; };

  const video = texto('video', 40), titulo = texto('titulo', 120), arquivo = f.get('imagem');
  if (!/^[a-z0-9]+$/i.test(video) || !titulo) return erro('Confira o link e o título.', 400);
  if (!arquivo || typeof arquivo === 'string' || arquivo.size > 1_000_000) return erro('Imagem inválida.', 400);
  const imagem = Buffer.from(await arquivo.arrayBuffer());
  if (imagem.length < 4 || imagem[0] !== 0xff || imagem[1] !== 0xd8 || imagem[2] !== 0xff) return erro('Imagem inválida.', 400);

  const descricao = texto('descricao', 300), miniatura = texto('miniatura', 300), corte = texto('corte', 30);
  const cod = randomBytes(6).toString('hex');
  try {
    if (!temBlob()) throw new Error('nenhum Blob conectado a esta publicação');
    const foto = await put(`links/${cod}.jpg`, imagem, { access: 'public', addRandomSuffix: false, contentType: 'image/jpeg' });
    await put(`links/${cod}.json`, JSON.stringify({ video, titulo, descricao, imagem: foto.url }),
      { access: 'public', addRandomSuffix: false, contentType: 'application/json' });
  } catch (e) {
    console.error(e);
    // Sem Blob, imagens do próprio Dailymotion ainda funcionam: os dados vão no link
    if (doDailymotion(miniatura) && (!corte || recorte(corte))) {
      const dados = Buffer.from(JSON.stringify([video, titulo, descricao, miniatura, ...(corte ? [corte] : [])])).toString('base64url');
      return Response.json({ link: `${origem(request)}/v/${dados}` });
    }
    return erro('Para usar uma imagem enviada por upload, conecte um Blob público ao projeto no Vercel e faça Redeploy. ' +
      'Sem isso, escolha um dos 4 frames ou a miniatura atual. Detalhe: ' + e.message, 500);
  }
  return Response.json({ link: `${origem(request)}/v/${cod}` });
}
