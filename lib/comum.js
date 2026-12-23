// Endereço público do site, sem depender de configuração manual
export function origem(request) {
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host') || new URL(request.url).host;
  const producao = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (process.env.VERCEL_ENV === 'production' && producao && host.endsWith('.vercel.app')) return 'https://' + producao;
  const proto = request.headers.get('x-forwarded-proto') || new URL(request.url).protocol.replace(':', '');
  return `${proto.split(',')[0]}://${host}`;
}

// Só aceita imagens do servidor do Dailymotion
export const doDailymotion = u => typeof u === 'string' && /^https:\/\/s\d*\.dmcdn\.net\/[\w\-./]+$/.test(u);

// Recorte "x,y,largura,altura" em pixels
export const recorte = c => typeof c === 'string' && /^\d{1,5},\d{1,5},[1-9]\d{0,3},[1-9]\d{0,3}$/.test(c) ? c.split(',').map(Number) : null;
