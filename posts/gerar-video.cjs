// Imagens verticais (1080x1920) para vídeos, a partir de uma semana de posts:
// node posts/gerar-video.cjs posts/semana-AAAA-MM-DD.json
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const fich=process.argv[2];const posts=JSON.parse(fs.readFileSync(fich,'utf8'));
const raiz=path.resolve(__dirname,'..');const simb='file://'+path.join(__dirname,'simbolo.png');
const SIL='M100 8c-15 0-25 12-25 27 0 13 7 22 14 26v9c-7 4-20 9-30 13-12 5-16 15-17 30l-6 60c-1 14-4 30-8 46-2 8 1 12 6 12s8-4 9-12l9-52c1-6 4-12 6-16l3 40c-2 18-6 30-6 44 0 18 6 54 8 74 1 16 0 40-2 56-1 10 3 14 10 14h8c4 0 6-3 6-8 0-28 1-56 4-80 2-16 5-30 6-42h4c1 12 4 26 6 42 3 24 4 52 4 80 0 5 2 8 6 8h8c7 0 11-4 10-14-2-16-3-40-2-56 2-20 8-56 8-74 0-14-4-26-6-44l3-40c2 4 5 10 6 16l9 52c1 8 4 12 9 12s8-4 6-12c-4-16-7-32-8-46l-6-60c-1-15-5-25-17-30-10-4-23-9-30-13v-9c7-4 14-13 14-26 0-15-10-27-25-27z';
const Z={cabeca:[[100,34]],pescoco:[[100,72]],ombros:[[66,94],[134,94]],costas:[[100,122]],lombar:[[100,182]],ancas:[[78,222],[122,222]],maos:[[30,226],[170,226]],joelhos:[[82,300],[118,300]],pes:[[80,388],[120,388]]};
const esc=s=>String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;');
const corpo=(zonas,e)=>{let h=`<svg viewBox="0 0 200 410" class="corpo"><path d="${SIL}" fill="${e?'#2a2a2a':'#f3eeec'}" stroke="${e?'#777':'#111'}" stroke-width="2"/><path d="M100 84v150" stroke="${e?'#aaa':'#111'}" stroke-dasharray="3 5" opacity=".5"/>`;(zonas||[]).forEach(z=>(Z[z]||[]).forEach(([x,y])=>{h+=`<circle cx="${x}" cy="${y}" r="20" fill="#c8102e" opacity=".18"/><circle cx="${x}" cy="${y}" r="13" fill="#c8102e" opacity=".3"/><circle cx="${x}" cy="${y}" r="8" fill="#c8102e"/>`}));return h+'</svg>'};
function quadros(p){
 const Q=[];const c=p.zonas?corpo(p.zonas,p.fundo==='preto'):'';
 if(p.modelo==='mapa'){
  Q.push(`<div class="mapa"><span>M</span><span>A</span><span>P</span><span>A</span></div><h1>${esc(p.titulo)}</h1><p class="txt">${esc(p.texto)}</p>`);
  [['M','Mapear','Onde dói, quando dói e quanto, de 0 a 10.'],['A','Analisar','Postura, tensões, rotina, sono e stress.'],['P','Personalizar','As terapias e o ritmo certos para si.'],['A','Acompanhar','Um novo mapa, para ver a dor a descer.']].forEach(([l,w,t])=>Q.push(`<div class="letra">${l}</div><h1><em>${w[0]}</em>${w.slice(1)}</h1><p class="txt">${t}</p>`));
 } else if(p.modelo==='mito'){
  Q.push(`<div class="sobre">Mito ou verdade?</div><h1>“${esc(p.titulo)}”</h1>`);
  Q.push(`<div class="selo">${esc(p.resposta)}</div><p class="txt g">${esc(p.texto)}</p>`);
 } else if(p.modelo==='lista'||p.modelo==='passos'){
  Q.push(`${p.sobre?`<div class="sobre">${esc(p.sobre)}</div>`:''}<h1>${esc(p.titulo)}</h1>${c}`);
  p.itens.forEach((t,i)=>Q.push(`<div class="num">${i+1}</div><p class="item">${esc(t)}</p>${c}`));
 } else if(p.modelo==='cta'){
  Q.push(`<div class="sobre">${esc(p.sobre)}</div><h1>${esc(p.titulo)}</h1>`);
  Q.push(`<p class="txt g">${esc(p.texto)}</p><div class="cta">${esc(p.botao)} →</div>`);
 } else {
  Q.push(`<div class="sobre">${esc(p.sobre||'')}</div><h1>${esc(p.titulo)}</h1>${c}`);
  Q.push(`<p class="txt g">${esc(p.texto)}</p>${c}`);
 }
 Q.push(`<img class="grande" src="${simb}"><h1 class="c">O corpo fala.<em>Aprenda a escutá-lo.</em></h1><div class="siga">Siga @mapadadornipon</div>`);
 return Q;
}
function html(p,q){const e=p.fundo==='preto';return `<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,500&family=Montserrat:wght@500;600;700&family=Noto+Sans+JP:wght@500&display=swap" rel="stylesheet"><style>
*{box-sizing:border-box}html,body{margin:0}
body{width:1080px;height:1920px;background:${e?'#0b0b0b':'#fff'};color:${e?'#fff':'#111'};font-family:Montserrat,'Noto Sans JP',sans-serif;position:relative;overflow:hidden}
.arco{position:absolute;right:-300px;top:-200px;width:900px;opacity:.05}
main{position:absolute;left:90px;right:90px;top:260px;bottom:420px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start}
.sobre{font:700 34px Montserrat;letter-spacing:.16em;text-transform:uppercase;color:#c8102e;margin-bottom:34px}
h1{font:700 104px/1.06 'Playfair Display',serif;margin:0 0 40px}
h1 em{color:#c8102e;font-style:normal}
h1.c{font-size:92px;text-align:center;align-self:center}h1.c em{display:block;font-style:italic;font-weight:500}
.txt{font:500 50px/1.4 Montserrat,'Noto Sans JP';color:${e?'#d6d6d6':'#444'};margin:0}.txt.g{font-size:60px;color:inherit}
.corpo{width:340px;align-self:center;margin-top:40px}
.num{width:150px;height:150px;border-radius:50%;background:#c8102e;color:#fff;font:700 84px/150px Montserrat;text-align:center;margin-bottom:50px}
.item{font:600 68px/1.3 Montserrat;margin:0}
.mapa{display:flex;gap:30px;font:700 230px/1 'Playfair Display';color:#c8102e;margin-bottom:40px}
.letra{font:700 420px/1 'Playfair Display';color:#c8102e;margin-bottom:10px}
.selo{background:#c8102e;color:#fff;font:700 110px Montserrat;letter-spacing:.1em;text-transform:uppercase;padding:20px 70px;border-radius:20px;margin-bottom:60px;transform:rotate(-3deg)}
.cta{margin-top:70px;background:#c8102e;color:#fff;font:700 56px Montserrat;padding:34px 70px;border-radius:999px}
.grande{width:620px;align-self:center;margin-bottom:40px}
.siga{align-self:center;font:700 46px Montserrat;color:#c8102e}
footer{position:absolute;left:0;right:0;bottom:300px;display:flex;justify-content:center;align-items:center;gap:18px;font:700 32px Montserrat;letter-spacing:.06em}
footer img{width:64px}footer b{color:#c8102e}
</style></head><body><img class="arco" src="${simb}"><main>${q}</main><footer><img src="${simb}"><span>NIPON <b>MAPA</b></span></footer></body></html>`}
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:1920}});const tmp=path.join(__dirname,'.tmpv.html');
 for(const p of posts){const dir=path.join(raiz,path.dirname(p.imagem),'video',p.id);fs.mkdirSync(dir,{recursive:true});
  const Q=quadros(p);for(let i=0;i<Q.length;i++){fs.writeFileSync(tmp,html(p,Q[i]));await pg.goto('file://'+tmp);await pg.waitForLoadState('networkidle');await pg.evaluate(()=>document.fonts.ready);
   await pg.screenshot({path:path.join(dir,String(i+1).padStart(2,'0')+'.jpg'),type:'jpeg',quality:90})}
  console.log(p.id,Q.length)}
 fs.unlinkSync(tmp);await b.close()})();
