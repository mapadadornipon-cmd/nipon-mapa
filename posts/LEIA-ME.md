# Posts NIPON MAPA

Antes de preparar posts, ler posts/PROMPT-MESTRE.md.


Cada semana tem um ficheiro `semana-AAAA-MM-DD.json` (a data da quarta-feira em que começa) e uma pasta com as imagens (1080 × 1350, JPEG).

Cada post tem `estado`:
- `rascunho`: à espera de aprovação. Nunca é publicado.
- `aprovado`: a publicar na `data` e `hora` (hora de Lisboa).
- `publicado`: já publicado (com `ig_media_id` e `fb_post_id`).

Contas (Windsor.ai):
- Instagram @mapadadornipon: `instagram`, conta `17841480875159065`
- Facebook "Mapa da Dor Nipon": `facebook_organic`, conta `1504715996062184`

Imagem pública: `https://raw.githubusercontent.com/mapadadornipon-cmd/nipon-mapa/main/<imagem>`

Gerar imagens: `node posts/gerar.cjs posts/semana-AAAA-MM-DD.json`

## Antes de publicar: evitar repetidos (obrigatório)
1. Ler as publicações dos últimos 7 dias da @mapadadornipon (Windsor, instagram, conta 17841480875159065: media_id, timestamp, media_caption), incluindo as que o utilizador publicou à mão.
2. Se o post a publicar repetir o tema ou a mensagem principal de uma publicação recente (ex.: explicar o método M·A·P·A outra vez), NÃO publicar. Avisar o utilizador e propor outro post já aprovado.
3. Nunca publicar duas vezes o mesmo id: confirmar que não há ig_media_id e que não existe publicação com a mesma legenda.
