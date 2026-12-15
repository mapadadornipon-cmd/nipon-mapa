// Gera as imagens (1080x1350 JPEG) de uma semana de posts: node posts/gerar.cjs posts/semana-AAAA-MM-DD.json
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const fich=process.argv[2];const posts=JSON.parse(fs.readFileSync(fich,'utf8'));
const raiz=path.resolve(__dirname,'..');
const simb='file://'+path.join(__dirname,'simbolo.png');
const SIL='M100 8c-15 0-25 12-25 27 0 13 7 22 14 26v9c-7 4-20 9-30 13-12 5-16 15-17 30l-6 60c-1 14-4 30-8 46-2 8 1 12 6 12s8-4 9-12l9-52c1-6 4-12 6-16l3 40c-2 18-6 30-6 44 0 18 6 54 8 74 1 16 0 40-2 56-1 10 3 14 10 14h8c4 0 6-3 6-8 0-28 1-56 4-80 2-16 5-30 6-42h4c1 12 4 26 6 42 3 24 4 52 4 80 0 5 2 8 6 8h8c7 0 11-4 10-14-2-16-3-40-2-56 2-20 8-56 8-74 0-14-4-26-6-44l3-40c2 4 5 10 6 16l9 52c1 8 4 12 9 12s8-4 6-12c-4-16-7-32-8-46l-6-60c-1-15-5-25-17-30-10-4-23-9-30-13v-9c7-4 14-13 14-26 0-15-10-27-25-27z';
const Z={cabeca:[[100,34]],pescoco:[[100,72]],ombros:[[66,94],[134,94]],costas:[[100,122]],lombar:[[100,182]],ancas:[[78,222],[122,222]],maos:[[30,226],[170,226]],joelhos:[[82,300],[118,300]],pes:[[80,388],[120,388]]};
const esc=s=>String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;');
function corpo(zonas,escuro){
 let h=`<svg viewBox="0 0 200 410" class="corpo"><path d="${SIL}" fill="${escuro?'#2a2a2a':'#f3eeec'}" stroke="${escuro?'#777':'#111'}" stroke-width="2"/><path d="M100 84v150" stroke="${escuro?'#aaa':'#111'}" stroke-dasharray="3 5" opacity=".5"/>`;
 (zonas||[]).forEach(z=>(Z[z]||[]).forEach(([x,y])=>{h+=`<circle cx="${x}" cy="${y}" r="20" fill="#c8102e" opacity=".18"/><circle cx="${x}" cy="${y}" r="13" fill="#c8102e" opacity=".3"/><circle cx="${x}" cy="${y}" r="8" fill="#c8102e"/>`}));
 return h+'</svg>';
}
function html(p){
 const escuro=p.fundo==='preto';
 let corpoH='';
 if(p.modelo==='mapa'){
  corpoH=`<div class="mapa"><span>M</span><span>A</span><span>P</span><span>A</span></div><h1>${esc(p.titulo)}</h1><p class="txt">${esc(p.texto)}</p><div class="lema"><b>M</b>apear · <b>A</b>nalisar · <b>P</b>ersonalizar · <b>A</b>companhar</div>`;
 } else if(p.modelo==='mito'){
  corpoH=`<div class="sobre">Mito ou verdade?</div><h1 class="aspas">“${esc(p.titulo)}”</h1><div class="selo">${esc(p.resposta)}</div><p class="txt">${esc(p.texto)}</p>`;
 } else if(p.modelo==='lista'||p.modelo==='passos'){
  const lista=p.itens.map((t,i)=>`<li><i>${i+1}</i><span>${esc(t)}</span></li>`).join('');
  corpoH=`<div class="duas"><div>${p.sobre?`<div class="sobre">${esc(p.sobre)}</div>`:''}<h1 class="m">${esc(p.titulo)}</h1><ol>${lista}</ol></div>${p.zonas?corpo(p.zonas,escuro):''}</div>`;
 } else if(p.modelo==='cta'){
  corpoH=`<div class="sobre">${esc(p.sobre)}</div><h1>${esc(p.titulo)}</h1><p class="txt">${esc(p.texto)}</p><div class="cta">${esc(p.botao)} →</div>`;
 } else {
  corpoH=`<div class="duas"><div><div class="sobre">${esc(p.sobre||'')}</div><h1 class="m">${esc(p.titulo)}</h1><p class="txt">${esc(p.texto)}</p></div>${p.zonas?corpo(p.zonas,escuro):''}</div>`;
 }
 return `<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,500&family=Montserrat:wght@500;600;700&family=Noto+Sans+JP:wght@500&display=swap" rel="stylesheet"><style>
*{box-sizing:border-box}html,body{margin:0}
body{width:1080px;height:1350px;background:${escuro?'#0b0b0b':'#fff'};color:${escuro?'#fff':'#111'};font-family:Montserrat,'Noto Sans JP',sans-serif;position:relative;overflow:hidden}
.arco{position:absolute;right:-260px;top:-260px;width:760px;opacity:${escuro?'.05':'.05'}}
main{position:absolute;inset:110px 90px 190px;display:flex;flex-direction:column;justify-content:center}
.sobre{font:700 26px Montserrat;letter-spacing:.16em;text-transform:uppercase;color:#c8102e;margin-bottom:28px}
h1{font:700 92px/1.06 'Playfair Display',serif;margin:0 0 30px}
h1.m{font-size:74px}
h1.aspas{font-size:78px}
.txt{font:500 38px/1.4 Montserrat,'Noto Sans JP';color:${escuro?'#d6d6d6':'#444'};margin:0}
.duas{display:grid;grid-template-columns:1fr 300px;gap:40px;align-items:center}
.corpo{width:300px;height:auto}
ol{list-style:none;padding:0;margin:10px 0 0;display:grid;gap:22px}
li{display:flex;gap:22px;align-items:flex-start;font:500 36px/1.3 Montserrat}
li i{font:700 30px/1 Montserrat;font-style:normal;flex:none;width:56px;height:56px;border-radius:50%;background:#c8102e;color:#fff;display:grid;place-items:center}
li span{padding-top:8px}
.mapa{display:flex;gap:34px;font:700 210px/1 'Playfair Display';color:#c8102e;margin-bottom:30px}
.lema{margin-top:50px;font:600 26px Montserrat;letter-spacing:.12em;text-transform:uppercase}
.lema b{color:#c8102e}
.selo{display:inline-block;align-self:flex-start;background:#c8102e;color:#fff;font:700 54px Montserrat;letter-spacing:.1em;text-transform:uppercase;padding:14px 40px;border-radius:14px;margin:0 0 34px;transform:rotate(-3deg)}
.cta{align-self:flex-start;margin-top:50px;background:#c8102e;color:#fff;font:700 40px Montserrat;padding:26px 54px;border-radius:999px}
footer{position:absolute;left:90px;right:90px;bottom:70px;display:flex;align-items:center;justify-content:space-between;border-top:2px solid ${escuro?'#333':'#eee'};padding-top:34px}
footer .marca{display:flex;align-items:center;gap:18px;font:700 30px Montserrat;letter-spacing:.06em}
footer .marca img{width:70px}
footer .marca b{color:#c8102e}
footer .h{font:600 28px Montserrat;color:${escuro?'#bbb':'#666'}}
</style></head><body><img class="arco" src="${simb}"><main>${corpoH}</main>
<footer><div class="marca"><img src="${simb}"><span>NIPON <b>MAPA</b></span></div><div class="h">@mapadadornipon</div></footer></body></html>`;
}
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:1350}});
 for(const p of posts){const out=path.join(raiz,p.imagem);fs.mkdirSync(path.dirname(out),{recursive:true});
  const tmp=path.join(__dirname,'.tmp.html');fs.writeFileSync(tmp,html(p));await pg.goto('file://'+tmp);await pg.waitForLoadState('networkidle');await pg.evaluate(()=>document.fonts.ready);
  await pg.screenshot({path:out,type:'jpeg',quality:90});console.log(out)}
 fs.unlinkSync(path.join(__dirname,'.tmp.html'));await b.close()})();
