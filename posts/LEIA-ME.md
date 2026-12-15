# Posts NIPON MAPA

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
