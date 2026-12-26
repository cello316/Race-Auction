// Convite por link, aviso de VENDIDO e narração da corrida.
(()=>{
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`#vendido{position:fixed;left:0;right:0;top:32%;z-index:9;pointer-events:none;text-align:center;padding:18px;transform:skewY(-4deg);color:#fff;font:800 italic 1.6rem 'Saira Condensed',sans-serif;text-transform:uppercase;text-shadow:0 2px 4px #000a;animation:bate .3s ease-out}#vendido b{display:block;font-size:4rem;line-height:1}@keyframes bate{from{opacity:0;transform:skewY(-4deg) scale(1.6)}}@media(prefers-reduced-motion:reduce){#vendido{animation:none}}.narra p{margin:4px 0}.narra p+p{opacity:.6}`}));
const convite=()=>location.hash.slice(1).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);
const inicio=Telas.welcome;Telas.welcome=()=>convite()?`<h1>Race Auction</h1><section><h2>Você foi convidado</h2><p>Sala ${convite()}</p><label>Nome da sua equipe<input data-set="name" maxlength="16" value="${esc(my.name)}"></label><input id="code" type="hidden" value="${convite()}">${btn('join','Entrar na sala',1)}</section>${btn('limpar','Ir para o início')}`:inicio();
const lobby=Telas.lobby;Telas.lobby=()=>lobby()+(host&&db?btn('convite','Enviar convite',1):'');
let vendidoAte=-1,chave='',ant=null,falas=[];
function vendido(){const v=S?.phase&&S.sold;if(!v){vendidoAte=-1;return}const k=room+v.i;if(k===vendidoAte)return;vendidoAte=k;
document.getElementById('vendido')?.remove();const p=P1(v.by),el=Object.assign(document.createElement('div'),{id:'vendido',innerHTML:`<b>Vendido!</b>${esc(v.n)}<br>${esc(p?.name)} por $${+v.v}`});el.style.background=hex(p?.color);document.body.appendChild(el);setTimeout(()=>el.remove(),1800)}
function narrar(){const R=S?.race;if(!R||!['quali','race','result'].includes(S.phase))return;
if(R.title+room!==chave){chave=R.title+room;ant=null;falas=[]}if(ant&&ant.lap===R.lap)return;
const nome=c=>Engine.driver(R,c,Math.max(0,R.lap-1)).n,id=c=>c.id+'|'+c.k,f=[];
if(!ant)f.push(R.lap?`Volta ${R.lap}: ${nome(R.cars[0])} lidera.`:`${nome(R.cars[0])} larga na pole!`);else{
if(R.log)f.push(R.log);
if(id(R.cars[0])!==ant.ordem[0])f.push(`${nome(R.cars[0])} assume a liderança!`);
R.cars.forEach((c,i)=>{if(c.out){if(!ant.fora.includes(id(c)))f.push(`${nome(c)} está fora da corrida.`)}else if(c.ev==='rodou')f.push(`${nome(c)} rodou!`);else if(c.ev==='box')f.push(`${nome(c)} vai aos boxes.`);else if(c.ev==='troca de piloto')f.push(`${nome(c)} assume o volante.`);
else if(i&&ant.ordem.indexOf(id(c))-i>=2)f.push(`${nome(c)} sobe para ${i+1}º!`)});
if(S.phase==='result')f.push(`Bandeirada! Vitória de ${nome(R.cars[0])}.`)}
ant={lap:R.lap,ordem:R.cars.map(id),fora:R.cars.filter(c=>c.out).map(id)};falas=[...f.slice(-3).reverse(),...falas].slice(0,5)}
const desenhar=draw;draw=()=>{desenhar();vendido();narrar();const m=$.querySelector('svg.pista');if(m&&falas.length)m.insertAdjacentHTML('afterend',`<section class="narra" aria-live="polite">${falas.map(t=>`<p>${esc(t)}</p>`).join('')}</section>`)};
const clicar=$.onclick;$.onclick=async e=>{const a=e.target.dataset.a;
if(a==='limpar'){history.replaceState(null,'',location.pathname);return draw()}
if(a==='convite'){const url=location.origin+location.pathname+'#'+room;try{if(navigator.share)await navigator.share({title:'Race Auction',text:'Entra no meu leilão!',url});else{await navigator.clipboard.writeText(url);msg='Link copiado!';draw()}}catch(x){if(x.name!=='AbortError'){msg='Copie o link: '+url;draw()}}return}
return clicar(e)};
addEventListener('hashchange',draw);draw()})();

// Calendário variado: sorteia só pistas com traçado real. "Tradicional" mantém o calendário fixo.
(()=>{
CFG.var=['Calendário',[[1,'Variado (mapas reais)'],[0,'Tradicional']]];D.var=1;
function acervo(){const vistas=new Set(),out=[];for(const cal of Object.values(CAL))for(const item of cal.split(',')){const w=item.split(' '),p=+w.pop(),y=w.pop(),n=w.join(' '),k=n+'|'+y,mapa=k in PISTAS?PISTAS[k]:PISTAS[n];
if(mapa&&!vistas.has(mapa)){vistas.add(mapa);out.push({n,y,p})}}return out}
// Só Nascar e Indy correm em ovais; a Nascar recebe todos os ovais disponíveis.
function sortear(k,total){const a=acervo(),ovais=mix(a.filter(t=>t.y==='O')),mistos=mix(a.filter(t=>t.y!=='O'));
const q=k==='nas'?Math.min(ovais.length,Math.ceil(total*.7)):k==='indy'?Math.min(ovais.length,Math.round(total*.3)):0;
return mix([...ovais.slice(0,q),...mistos.slice(0,total-q)])}
const largar=start;start=()=>{largar();S.cal=S.var?sortear(Conector.kind(),S.rounds):null;sync()};
const fixa=Conector.track.bind(Conector);Conector.track=()=>S.cal?.length?S.cal[S.race_n%S.cal.length]:fixa();
draw()})();
