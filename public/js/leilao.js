// Melhorias do leilão: próximos lotes, lance automático, "dou-lhe uma" e média por vaga.
(()=>{
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`#chamada{position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:8;pointer-events:none;background:#ffd100;color:#0b0f17;padding:6px 18px;font:800 italic 1.5rem 'Saira Condensed',sans-serif;text-transform:uppercase;white-space:nowrap}#chamada:empty{display:none}.prox{display:flex;gap:6px}.prox div{flex:1;background:var(--card);border-top:3px solid var(--acc);padding:6px;font-size:.85rem;line-height:1.2}.auto button{min-width:48px}`}));
const aviso=Object.assign(document.createElement('div'),{id:'chamada'});aviso.setAttribute('aria-live','assertive');document.body.appendChild(aviso);
const vagas=p=>slots().filter(s=>!p.team[s.k]).length,lote=()=>S.game+'-'+S.i;
// Próximos lotes (o anfitrião publica junto com o estado).
const enviar=sync;sync=()=>{if(host&&S?.phase==='auction')S.prox=H.lots.slice(S.i+1).filter(it=>S.players.some(p=>!p.team[it.k])).slice(0,3).map(it=>({k:it.k,l:it.l,n:it.n,r:it.r}));enviar()};
const largar=start;start=()=>{H.auto={};S.game=Date.now();largar()};
// Lance automático: o anfitrião cobre os rivais de $1 em $1 até o teto.
window.autoLance=(id,max)=>{const p=P1(id);if(!host||S.phase!=='auction'||!p)return;H.auto??={};if(Number.isInteger(max)&&max>0&&!p.team[S.item.k])H.auto[id]={lote:lote(),max};else delete H.auto[id]};
window.loteAtual=lote;
setInterval(()=>{if(!host||S?.phase!=='auction'||!H.auto)return;const[alvo]=Object.entries(H.auto).filter(([id,a])=>{const p=P1(id);return p&&a.lote===lote()&&id!==S.by&&a.max>S.high&&limite(p)>S.high&&!p.team[S.item.k]&&!S.passed.includes(id)}).sort((a,b)=>b[1].max-a[1].max);if(alvo)bid(alvo[0],S.high+1)},300);
let teto=0,doLote='',ligado=0;
const tela=Telas.auction;Telas.auction=()=>{const p=P1(me);if(doLote!==lote()){doLote=lote();teto=0;ligado=0}
let painel='';if(p&&!p.team[S.item.k]){const n=vagas(p),max=limite(p);teto=Math.min(max,Math.max(teto||S.high+5,S.high+1));
painel=`<section class="auto"><small>${n} vaga(s), média de $${Math.floor(p.money/n)} por vaga</small><br>${ligado?`<b>Automático ligado até $${ligado}</b> ${btn('autooff','Desligar')}`:`<button data-a="teto" data-v="-5">−5</button><button data-a="teto" data-v="-1">−1</button><button data-a="teto" data-v="1">+1</button><button data-a="teto" data-v="5">+5</button><button data-a="auto" ${max>S.high&&!S.passed.includes(me)?'':'disabled'}>Auto até $${teto}</button>`}</section>`}
const prox=S.prox?.length?`<small>A seguir</small><div class="prox">${S.prox.map(it=>`<div><b>${+it.r}</b> ${esc(it.n)}<br><small>${esc(it.l)}</small></div>`).join('')}</div>`:'';
return tela().replace('<div class="lance">',painel+'<div class="lance">')+prox+btn('som',mudo?'Som desligado':'Som ligado')};
// Chamada e som.
let mudo=false,audio=null,fase='';try{mudo=localStorage['ra-mudo']==='1'}catch(e){}
function bipe(f){if(mudo||!audio)return;const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f;g.gain.setValueAtTime(.12,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.25);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.25)}
addEventListener('pointerdown',()=>{try{audio??=new AudioContext();audio.resume()}catch(e){}});
setInterval(()=>{const r=end-Date.now(),t=S?.phase!=='auction'?'':r<=2500?'Dou-lhe duas!':r<=5000?'Dou-lhe uma!':'';if(t===fase)return;fase=t;aviso.textContent=t;if(t)bipe(t.includes('duas')?880:660)},150);
const clicar=$.onclick;$.onclick=e=>{const a=e.target.dataset.a;
if(a==='teto'){teto=Math.max(S.high+1,teto+ +e.target.dataset.v);return draw()}
if(a==='auto'||a==='autooff'){ligado=a==='auto'?teto:0;if(host)autoLance(me,ligado);else{my.auto=ligado;my.autoLote=lote();act(my)}return draw()}
if(a==='som'){mudo=!mudo;try{localStorage['ra-mudo']=mudo?'1':'0'}catch(x){}return draw()}
return clicar(e)};
})();
