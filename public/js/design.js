// Identidade "transmissão de TV": camada visual sobre as telas do jogo.
(()=>{
const css=`:root,:root[data-theme]{--bg:#0b0f17;--card:#151c29;--ink:#f4f6fa;--mut:#8d9ab0;--acc:#e10600;--yel:#ffd100;color-scheme:dark}
body{background:var(--bg) repeating-linear-gradient(115deg,transparent 0 38px,#ffffff05 38px 40px)}main{padding:12px 12px 96px}
h1{font-style:italic;text-transform:uppercase;font-size:3.4rem;border:0;border-bottom:6px solid var(--acc)}h2,.big{font-style:italic;text-transform:uppercase}
section{border-top:3px solid var(--acc);border-radius:0 14px 0 0}button{min-height:44px;text-transform:uppercase;font-family:'Saira Condensed',sans-serif;font-size:1.05rem}
button.on,button.go{background:var(--yel);color:#0b0f17}
.bug{display:flex;justify-content:space-between;align-items:center;gap:8px;font:800 1rem 'Saira Condensed',sans-serif;text-transform:uppercase}.bug b{background:var(--acc);color:#fff;padding:2px 10px;transform:skew(-10deg)}
.carta{background:linear-gradient(150deg,var(--acc) -30%,var(--card) 45%);border:1px solid #ffffff22;border-radius:4px 22px;padding:14px;margin:10px 0;position:relative;overflow:hidden}
.carta i{font:800 4.2rem/1 'Saira Condensed',sans-serif;display:block}.carta strong{font:800 2rem/1.05 'Saira Condensed',sans-serif;text-transform:uppercase;display:block}.carta small{color:var(--ink);text-transform:uppercase;letter-spacing:.08em}
.grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:8px}.grade .carta{margin:0;padding:10px}.grade i{font-size:2.4rem}.grade strong{font-size:1.15rem}.vaga{opacity:.45;border-style:dashed}
.lance{position:sticky;bottom:64px;background:var(--card);padding:8px;border-top:3px solid var(--yel);z-index:2}.lance button{width:23%;margin-right:1%}
svg.pista{width:100%;background:var(--card);border-radius:14px}
nav{position:fixed;left:0;right:0;bottom:0;display:flex;background:#000;padding:6px 6px calc(6px + env(safe-area-inset-bottom,0px));z-index:3}nav button{flex:1;margin:0 3px}
td{border-bottom:1px solid #ffffff14}`;
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:css}));
const COR={f1:'#e10600',old:'#b8860b',wec:'#0a58ff',imsa:'#0091da',gt:'#00a36c',gtd:'#1f7ae0',gtwc:'#c4a000',igtc:'#8b2fc9',dtm:'#e85d04',indy:'#2457d6',stock:'#009b3a',fe:'#00b8d4',nas:'#d90429'};
const TIPO={d:'Piloto',c:'Carro',h:'Chefe',p:'Equipe de pit'};
const carta=(label,x)=>x?`<div class="carta"><i>${+x.r}</i><strong>${esc(x.n)}</strong><small>${esc(label)}${x.pr!=null?', $'+ +x.pr:''}</small></div>`:`<div class="carta vaga"><i>?</i><strong>Vaga</strong><small>${esc(label)}</small></div>`;
const torre=()=>`<section><table>${S.players.map(p=>`<tr><td>${tag(p)}</td><td>${slots().filter(s=>p.team[s.k]).length}/${slots().length}</td><td>$${+p.money}</td></tr>`).join('')}</table></section>`;
Telas.auction=()=>{const p=P1(me),it=S.item,passed=S.passed.includes(me),can=p&&!p.team[it.k]&&!passed;
return`<div class="bug"><b>Leilão ao vivo</b><span>Lote ${S.i+1}/${+S.total}</span></div><div class="lights">${'<i></i>'.repeat(5)}</div>${carta(TIPO[it.k[0]]||it.l,it)}
<div class="lance"><div class="big">${S.by?'$'+ +S.high+' <small>'+esc(P1(S.by).name)+'</small>':'Sem lances'}</div>${[1,5,10].map(v=>`<button class="go" data-a="bid" data-v="${v}" ${can&&S.high+v<=top_(p)?'':'disabled'}>$${S.high+v}</button>`).join('')}<button data-a="pass" ${can&&S.by!==me?'':'disabled'}>${passed?'Passou':'Passar'}</button><br><small>Seu caixa: $${p?+p.money:0}. ${esc(S.last)}</small></div>${torre()}`};
const top_=p=>limite(p);
const garagem=()=>{const p=P1(me);if(!p)return'<p>Você ainda não está na sala.</p>';return`<div class="bug"><b>Minha garagem</b><span>$${+p.money}</span></div><h2>${tag(p)}</h2><div class="grade">${slots().map(s=>carta(s.l,p.team[s.k])).join('')}</div>`};
// Mapa da pista (traçado ilustrativo)
const TRACOS={O:'M90 30H270A70 70 0 0 1 270 170H90A70 70 0 0 1 90 30Z',P:'M30 160L60 40Q80 20 110 40L190 90L300 30Q340 30 330 70L280 120L330 150Q330 180 290 175L60 180Q30 180 30 160Z',T:'M40 150Q20 110 60 100L110 95Q130 60 90 50Q80 20 130 25L220 35Q250 80 200 90Q180 130 240 120L310 60Q345 70 330 120L290 175L80 180Z',S:'M30 40H150V90H220V30H330V110H270V170H140V130H80V175H30Z'};
// Carros vistos de cima, apontando para a direita. Silhuetas genéricas por categoria.
const rodas=(x1,x2,y)=>[x1,x2].map(x=>`<rect x="${x-1.6}" y="${-y-1.2}" width="3.2" height="2.4" rx=".6" fill="#000"/><rect x="${x-1.6}" y="${y-1.2}" width="3.2" height="2.4" rx=".6" fill="#000"/>`).join('');
const corpo=(d,c,b)=>`<path d="${d}" fill="${c}" stroke="${b}" stroke-width=".8" stroke-linejoin="round"/>`;
const CARRO={
formula:(c,b)=>rodas(-4.5,4.5,3.8)+corpo('M-8-3.5H-6V-1.5L-2-2.2H1L8-.8V.8L1 2.2H-2L-6 1.5V3.5H-8Z',c,b)+`<rect x="7" y="-3.6" width="1.6" height="7.2" fill="${c}"/><circle r="1.1" fill="#000"/>`,
classico:(c,b)=>rodas(-4.5,4.5,3.5)+corpo('M-8-1.5Q-3-3 2-2L9-.8V.8L2 2Q-3 3-8 1.5Z',c,b)+'<circle cx="-1" r="1.2" fill="#000"/>',
proto:(c,b)=>rodas(-5,5,3.6)+corpo('M-9-4.5H7Q10-4 10-2V2Q10 4 7 4.5H-9Z',c,b)+'<ellipse cx="1" rx="3.5" ry="2" fill="#0b0f17"/><path d="M-9 0H-2" stroke="#000" stroke-width="1"/>',
gt:(c,b)=>rodas(-5,5,3.6)+corpo('M-8-4H5Q9-3 9 0Q9 3 5 4H-8Z',c,b)+'<path d="M-3-2.6H2Q4 0 2 2.6H-3Z" fill="#0b0f17"/><rect x="-9.5" y="-4.4" width="1.6" height="8.8" fill="#000"/>',
turismo:(c,b)=>rodas(-5,5,3.8)+corpo('M-9-4H7Q9-4 9-2V2Q9 4 7 4H-9Z',c,b)+'<rect x="-4" y="-2.8" width="7" height="5.6" rx="1" fill="#0b0f17"/><rect x="-2.5" y="-2.8" width="3.5" height="5.6" fill="#fff" opacity=".35"/>'};
const classe=(k,cls)=>k==='old'?'classico':['f1','indy','fe'].includes(k)?'formula':k==='wec'||k==='imsa'?'proto':['gt','gtd','gtwc','dtm','igtc'].includes(k)?'gt':'turismo';
const sim=Telas.sim;Telas.sim=()=>{const h=sim(),R=S.race;if(S.phase==='grid'||!R)return h;
const chave=R.n+'|'+R.y,achado=globalThis.PISTAS&&(chave in PISTAS?PISTAS[chave]:PISTAS[R.n]),trilho=achado||TRACOS[R.y]||TRACOS.T,real=!!achado,tipo=classe(Engine.kindOf(S.cls),S.cls);
const risco=(cor,larg)=>`<path d="${trilho}" fill="none" stroke="${cor}" stroke-width="${larg}" stroke-linejoin="round" stroke-linecap="round"/>`;
const mapa=`<svg class="pista" viewBox="-8 -8 376 216" role="img" aria-label="Posições na pista"><title>${esc(R.n)}</title>${risco('#c9d2e3',6)}${risco('#2a3346',4)}<path id="traco" d="${trilho}" fill="none"/><line id="linha" x1="0" y1="-6" x2="0" y2="6" stroke="#ffd100" stroke-width="2.5"/>${R.cars.map((c,i)=>c.out?'':`<g class="carro" data-g="${+(c.t-R.cars[0].t)}" data-faixa="${i%2?2.5:-2.5}">${CARRO[tipo](hex(P1(c.id).color),c.id===me?'#ffd100':'#fff')}<text class="num" y="-7" text-anchor="middle" font-size="7" font-weight="800" fill="#fff" stroke="#000" stroke-width="2" paint-order="stroke">${i+1}</text></g>`).reverse().join('')}</svg>${real?'':'<small>Traçado ilustrativo</small>'}`;
return h.replace('<section>',mapa+'<section>')};
let volta=-1,inicio=0;setInterval(()=>{const path=document.getElementById('traco');if(!path||!S?.race)return;if(S.race.lap!==volta){volta=S.race.lap;inicio=Date.now()}
const L=path.getTotalLength(),f=S.phase==='race'?(Date.now()-inicio)/1200:0,ponto=v=>path.getPointAtLength(((v%1+1)%1)*L),rumo=v=>{const a=ponto(v),z=ponto(v+3/L);return Math.atan2(z.y-a.y,z.x-a.x)};
const l=document.getElementById('linha'),z=ponto(0);l?.setAttribute('transform',`translate(${z.x} ${z.y}) rotate(${rumo(0)*180/Math.PI})`);
document.querySelectorAll('.carro').forEach(g=>{const v=f-Math.min(.9,g.dataset.g/25),q=ponto(v),r=rumo(v),o=+g.dataset.faixa,x=q.x-Math.sin(r)*o,y=q.y+Math.cos(r)*o;g.setAttribute('transform',`translate(${x} ${y})`);[...g.children].forEach(e=>{if(!e.classList.contains('num'))e.setAttribute('transform',`rotate(${r*180/Math.PI})`)})})},80);
// Hall da fama compartilhado (Supabase). Só o anfitrião grava, e só campeões humanos.
const API='https://xqpspqqxzxvspdvctfdb.supabase.co/rest/v1/hall_of_fame',KEY='sb_publishable_wE92B4Lziv9IAlJWKNTz0Q_o4NCwO0M';
let lista=null,erro=false,enviado='';
async function registrar(){const p=S.players.find(x=>x.name===S.champion);if(!host||!p||p.bot)return;
let n=0;for(const c of JSON.stringify(S.players.map(x=>[x.pts,x.team])))n=(n*31+c.charCodeAt(0))>>>0;
const id=room+'-'+n.toString(36);if(id===enviado)return;enviado=id;
try{const r=await fetch(API,{method:'POST',headers:{apikey:KEY,'content-type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({id,champion:p.name.slice(0,16),category:S.cls,deal:String(S.deal||'').slice(0,90)})});
if(!r.ok&&r.status!==409)enviado=''}catch(e){enviado=''}}
async function carregar(){lista=null;erro=false;try{const r=await fetch(API+'?select=champion,category,deal,created_at&order=created_at.desc&limit=200',{headers:{apikey:KEY}});if(!r.ok)throw 0;lista=await r.json()}catch(e){erro=true}if(aba==='fama')draw()}
const fama=()=>{const topo='<div class="bug"><b>Hall da fama</b></div>';if(erro)return topo+'<p>Não consegui carregar. Toque em Hall da fama para tentar de novo.</p>';if(!lista)return topo+'<p>Carregando…</p>';if(!lista.length)return topo+'<p>Nenhum campeão ainda. Vença um campeonato para aparecer aqui.</p>';
const n={};lista.forEach(x=>n[x.champion]=(n[x.champion]||0)+1);return topo+`<section><h2>Títulos</h2><table>${Object.entries(n).sort((a,b)=>b[1]-a[1]).map(([c,q])=>`<tr><td>${esc(c)}</td><td>${q}</td></tr>`).join('')}</table></section><section><h2>Histórico</h2><table>${lista.map(x=>`<tr><td>${esc(x.champion)}<br><small>${esc(x.category)}. Pechincha: ${esc(x.deal)}</small></td><td>${esc(new Date(x.created_at).toLocaleDateString('pt-BR'))}</td></tr>`).join('')}</table></section>`};
let aba='';const desenhar=draw;draw=()=>{desenhar();
document.documentElement.style.setProperty('--acc',COR[Engine.kindOf((S||D).cls)]||'#e10600');
if(S?.phase==='end')registrar();
if(aba==='fama')$.innerHTML=fama();else if(aba==='garagem'&&S)$.innerHTML=garagem();
const b=(k,l)=>`<button data-aba="${k}" class="${aba===k?'on':''}">${l}</button>`;
$.insertAdjacentHTML('beforeend',`<nav>${b('',S?'Ao vivo':'Início')}${S?b('garagem','Garagem'):''}${b('fama','Hall da fama')}</nav>`)};
const clicar=$.onclick;$.onclick=e=>{const k=e.target.dataset.aba;if(k!==undefined){aba=k;if(k==='fama')carregar();return draw()}if(e.target.dataset.a){aba='';clicar(e)}};
draw()})();
