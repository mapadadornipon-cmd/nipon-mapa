# NIPON MAPA

Site, app e NIPON CLUB da NIPON · Terapias Japonesas (Telheiras, Lisboa).

- `index.html`: site do NIPON MAPA
- `teste/`: teste do mapa da dor (formulário Netlify `teste-mapa-da-dor`)
- `app/`: app grátis (PWA). O diário da dor fica só no telemóvel.
- `club-admin/`: painel da receção para o NIPON CLUB (não indexado)
- `netlify/functions/club.mjs` + `netlify/lib/club-logica.mjs`: motor do CLUB em `/api/club`, com os dados guardados no Netlify Blobs

## Pôr a funcionar no Netlify

1. No Netlify: **Add new site › Import an existing project › GitHub** e escolha este repositório. Não é preciso mudar nada nas definições de build (estão no `netlify.toml`).
2. Em **Site configuration › Environment variables**, crie `ADMIN_SENHA` com a palavra-passe da receção (8 caracteres ou mais). Escreva-a só lá.
3. Faça um novo deploy (**Deploys › Trigger deploy**).
4. Em **Forms**, ative as notificações por email para `teste-mapa-da-dor` e `app-utilizadores`.

A receção entra em `/club-admin/` com a palavra-passe. Os membros entram na app, separador CLUB, com o telemóvel e o PIN que a receção lhes dá.

## Contactos no Google Sheets

Os contactos do teste e da app vão para a folha "NIPON MAPA · Contactos" (abas Teste e App), através de um Apps Script:

1. Na folha: **Extensões › Apps Script**. Apague o que lá estiver e cole o conteúdo de `google-sheets/Codigo.gs`. Grave.
2. **Implementar › Nova implementação › Aplicação Web**. Executar como: **Eu**. Quem tem acesso: **Qualquer pessoa**. Autorize.
3. Copie o URL da aplicação Web (termina em `/exec`) para `window.NIPON_SHEETS` em `config.js`.

Com `NIPON_SHEETS` vazio, os contactos vão para o Netlify Forms.
