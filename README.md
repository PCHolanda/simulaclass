# Simula Class

Cole um link do Dailymotion, escolha a miniatura e gere um link que mostra a imagem no WhatsApp, Teams e outros.

## Publicar no Vercel

1. Em **Add New > Project**, importe este repositório e publique.
2. (Só para upload de imagem própria) No projeto, abra **Storage**, crie um **Blob** com acesso **público** e conecte ao projeto.
3. Em **Deployments**, faça **Redeploy** para as configurações valerem.

A página não tem senha: quem souber o endereço pode gerar links.

Use o endereço de produção do projeto. Os endereços de prévia do Vercel podem pedir login e, nesse caso, não mostram a miniatura.

## Estrutura

- `public/index.html`: tela do gerador
- `api/criar.js`: grava a imagem e devolve o link
- `api/foto.js`: recorta o frame escolhido quando não há Blob
- `api/ver.js`: página do link compartilhado (`/v/codigo`), que leva ao vídeo no Dailymotion

Os links e as imagens ficam no Blob, na pasta `links/`. Apagar esses arquivos desativa os links.
