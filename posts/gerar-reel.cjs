// Reels só com texto (1080x1920, ~3 s por ecrã, transições suaves):
// node posts/gerar-reel.cjs reels.json  -> posts/<pasta>/reel/<id>.mp4 + frames
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const {execFileSync}=require('child_process');
const [fich,pasta='2026-12-16']=process.argv.slice(2);const reels=JSON.parse(fs.readFileSync(fich,'utf8'));
const raiz=path.resolve(__dirname,'..');const simb='file://'+path.join(__dirname,'simbolo.png');
const SIL='M100 8c-15 0-25 12-25 27 0 13 7 22 14 26v9c-7 4-20 9-30 13-12 5-16 15-17 30l-6 60c-1 14-4 30-8 46-2 8 1 12 6 12s8-4 9-12l9-52c1-6 4-12 6-16l3 40c-2 18-6 30-6 44 0 18 6 54 8 74 1 16 0 40-2 56-1 10 3 14 10 14h8c4 0 6-3 6-8 0-28 1-56 4-80 2-16 5-30 6-42h4c1 12 4 26 6 42 3 24 4 52 4 80 0 5 2 8 6 8h8c7 0 11-4 10-14-2-16-3-40-2-56 2-20 8-56 8-74 0-14-4-26-6-44l3-40c2 4 5 10 6 16l9 52c1 8 4 12 9 12s8-4 6-12c-4-16-7-32-8-46l-6-60c-1-15-5-25-17-30-10-4-23-9-30-13v-9c7-4 14-13 14-26 0-15-10-27-25-27z';
const Z={cabeca:[[100,34]],pescoco:[[100,72]],ombros:[[66,94],[134,94]],costas:[[100,122]],lombar:[[100,182]],ancas:[[78,222],[122,222]],maos:[[30,226],[170,226]],joelhos:[[82,300],[118,300]],pes:[[80,388],[120,388]]};
const esc=s=>String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;');
const corpo=(zonas,e)=>{let h=`<svg viewBox="0 0 200 410" class="corpo"><path d="${SIL}" fill="${e?'#2a2a2a':'#f3eeec'}" stroke="${e?'#777':'#111'}" stroke-width="2"/>`;zonas.forEach(z=>(Z[z]||[]).forEach(([x,y])=>{h+=`<circle cx="${x}" cy="${y}" r="20" fill="#c8102e" opacity=".18"/><circle cx="${x}" cy="${y}" r="13" fill="#c8102e" opacity=".3"/><circle cx="${x}" cy="${y}" r="8" fill="#c8102e"/>`}));return h+'</svg>'};
const quadro=(f,e)=>`${f.s?`<div class="sobre">${esc(f.s)}</div>`:''}<h1>${esc(f.h)}</h1>${f.x?`<p class="txt">${esc(f.x)}</p>`:''}${f.z?corpo(f.z,e):''}`;
const fim=`<img class="grande" src="${simb}"><h1 class="c">O corpo fala.<em>Aprenda a escutá-lo.</em></h1><div class="siga">Siga @mapadadornipon</div>`;
const html=(e,q)=>`<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,500&family=Montserrat:wght@500;600;700&family=Noto+Sans+JP:wght@500;700&display=swap" rel="stylesheet"><style>
*{box-sizing:border-box}html,body{margin:0}body{width:1080px;height:1920px;background:${e?'#0b0b0b':'#fff'};color:${e?'#fff':'#111'};font-family:Montserrat,'Noto Sans JP',sans-serif;position:relative;overflow:hidden}
.arco{position:absolute;right:-300px;top:-200px;width:900px;opacity:.05}
main{position:absolute;left:90px;right:90px;top:300px;bottom:460px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start}
.sobre{font:700 40px Montserrat,'Noto Sans JP';letter-spacing:.12em;text-transform:uppercase;color:#c8102e;margin-bottom:34px}
h1{font:700 96px/1.1 'Playfair Display','Noto Sans JP',serif;margin:0 0 36px}h1.c{font-size:88px;text-align:center;align-self:center}h1.c em{display:block;font-style:italic;font-weight:500;color:#c8102e}
.txt{font:500 54px/1.4 Montserrat;color:${e?'#d6d6d6':'#444'};margin:0}
.corpo{width:300px;align-self:center;margin-top:30px}.grande{width:560px;align-self:center;margin-bottom:40px}.siga{align-self:center;font:700 46px Montserrat;color:#c8102e}
footer{position:absolute;left:0;right:0;bottom:330px;display:flex;justify-content:center;align-items:center;gap:18px;font:700 32px Montserrat;letter-spacing:.06em}footer img{width:64px}footer b{color:#c8102e}
</style></head><body><img class="arco" src="${simb}"><main>${q}</main><footer><img src="${simb}"><span>NIPON <b>MAPA</b></span></footer></body></html>`;
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:1920}});const tmp=path.join(__dirname,'.tmpr.html');
 const out=path.join(raiz,'posts',pasta,'reel');fs.mkdirSync(out,{recursive:true});
 for(const r of reels){const e=r.fundo==='preto';const dir=path.join(out,r.id);fs.mkdirSync(dir,{recursive:true});
  const Q=[...r.q.map(f=>quadro(f,e)),fim];const fr=[];
  for(let i=0;i<Q.length;i++){fs.writeFileSync(tmp,html(e,Q[i]));await pg.goto('file://'+tmp);await pg.waitForLoadState('networkidle');await pg.evaluate(()=>document.fonts.ready);
   const p=path.join(dir,String(i+1).padStart(2,'0')+'.jpg');await pg.screenshot({path:p,type:'jpeg',quality:92});fr.push(p)}
  // durações: 1.º ecrã 2.2 s (hook), restantes 2.8 s, final 2.4 s; transição 0.35 s
  const D=fr.map((_,i)=>i===0?2.2:i===fr.length-1?2.4:2.8),T=0.35;const a=[];fr.forEach((p,i)=>a.push('-loop','1','-t',String(D[i]),'-i',p));
  let f='',prev='[0:v]',off=0;for(let i=1;i<fr.length;i++){off+=D[i-1]-T;const o=i===fr.length-1?'[v]':`[x${i}]`;f+=`${prev}[${i}:v]xfade=transition=fade:duration=${T}:offset=${off.toFixed(2)}${o};`;prev=o}
  const mp4=path.join(out,r.id+'.mp4');
  execFileSync('ffmpeg',['-y','-loglevel','error',...a,'-f','lavfi','-i','anullsrc=r=44100:cl=stereo','-filter_complex',f.slice(0,-1)+';[v]format=yuv420p,fps=30[o]','-map','[o]','-map',`${fr.length}:a`,'-shortest','-c:v','libx264','-preset','medium','-crf','22','-c:a','aac','-b:a','96k','-movflags','+faststart',mp4]);
  console.log(r.id,fr.length,(fs.statSync(mp4).size/1e6).toFixed(1)+'MB')}
 fs.unlinkSync(tmp);await b.close()})();
