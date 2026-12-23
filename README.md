# Gerador de link com miniatura

Cole um link do Dailymotion, escolha a miniatura e gere um link que mostra a imagem no WhatsApp, Teams e outros.

## Publicar no Vercel

1. Em **Add New > Project**, importe este repositório e publique.
2. No projeto, abra **Storage**, crie um **Blob** com acesso **público** e conecte ao projeto.
3. Em **Settings > Environment Variables**, crie `SENHA_GERADOR` com 8 ou mais caracteres.
4. Em **Deployments**, faça **Redeploy** para as configurações valerem.

Use o endereço de produção do projeto. Os endereços de prévia do Vercel podem pedir login e, nesse caso, não mostram a miniatura.

## Estrutura

- `public/index.html`: tela do gerador
- `api/criar.js`: confere a senha, grava a imagem e devolve o link
- `api/ver.js`: página do link compartilhado (`/v/codigo`)

Os links e as imagens ficam no Blob, na pasta `links/`. Apagar esses arquivos desativa os links.
