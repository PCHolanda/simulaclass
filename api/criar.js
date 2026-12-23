import { put } from '@vercel/blob';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

const erro = (texto, status) => Response.json({ erro: texto }, { status });
const resumo = s => createHash('sha256').update(s).digest();

// Endereço público do site, sem depender de configuração manual
function origem(request) {
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host') || new URL(request.url).host;
  const producao = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (process.env.VERCEL_ENV === 'production' && producao && host.endsWith('.vercel.app')) return 'https://' + producao;
  const proto = request.headers.get('x-forwarded-proto') || new URL(request.url).protocol.replace(':', '');
  return `${proto.split(',')[0]}://${host}`;
}

export async function POST(request) {
  const senha = process.env.SENHA_GERADOR || '';
  if (senha.length < 8) return erro('Cadastre a variável SENHA_GERADOR (8 ou mais caracteres) no Vercel e publique de novo.', 500);

  let f;
  try { f = await request.formData(); } catch { return erro('Pedido inválido.', 400); }
  const texto = (nome, max) => { const v = f.get(nome); return typeof v === 'string' ? v.trim().slice(0, max) : ''; };

  const informada = f.get('senha');
  if (typeof informada !== 'string' || !timingSafeEqual(resumo(informada), resumo(senha))) {
    await new Promise(r => setTimeout(r, 1000));
    return erro('Senha incorreta.', 403);
  }

  const video = texto('video', 40), titulo = texto('titulo', 120), arquivo = f.get('imagem');
  if (!/^[a-z0-9]+$/i.test(video) || !titulo) return erro('Confira o link e o título.', 400);
  if (!arquivo || typeof arquivo === 'string' || arquivo.size > 1_000_000) return erro('Imagem inválida.', 400);
  const imagem = Buffer.from(await arquivo.arrayBuffer());
  if (imagem.length < 4 || imagem[0] !== 0xff || imagem[1] !== 0xd8 || imagem[2] !== 0xff) return erro('Imagem inválida.', 400);

  const cod = randomBytes(6).toString('hex');
  try {
    const foto = await put(`links/${cod}.jpg`, imagem, { access: 'public', addRandomSuffix: false, contentType: 'image/jpeg' });
    await put(`links/${cod}.json`, JSON.stringify({ video, titulo, descricao: texto('descricao', 300), imagem: foto.url }),
      { access: 'public', addRandomSuffix: false, contentType: 'application/json' });
  } catch (e) {
    console.error(e);
    return erro('Não consegui gravar. Confira se um Blob público está conectado ao projeto no Vercel.', 500);
  }
  return Response.json({ link: `${origem(request)}/v/${cod}` });
}
