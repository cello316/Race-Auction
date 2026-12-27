const $=document.getElementById('app'),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),mix=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),rnd=Math.random;
let me='';try{me=sessionStorage.ra||''}catch(e){}if(!me){me=rnd().toString(36).slice(2,10);try{sessionStorage.ra=me}catch(e){}}
let S=null,host=false,room='',db=null,pub=null,act=null,my={name:'',lot:-1,bid:0},end=0,H={off:[]},msg='';
const writer=ref=>{let busy=0,next;return async d=>{next=d;if(busy)return;busy=1;while(next){const x=next;next=null;try{await ref.set(x)}catch(e){msg='Não consegui gravar na sala. Peça permissão para interagir.';draw()}}busy=0}};
const P1=id=>S.players.find(p=>p.id===id);
function sync(){if(host&&pub)pub({s:JSON.stringify({...S,left:end-Date.now()})});draw()}
function slots(){const c=C[S.cls],n=c.n||S.cars,o=[];for(let i=0;i<n;i++)o.push({k:'d'+i,l:c.tiers?'Piloto '+c.tiers[i]:'Piloto'+(n>1?' '+(i+1):''),p:c.tiers?c.d[i]:c.d,g:c.tiers?'d'+i:'d'});
if(S.line>0)o.push({k:'c',l:'Carro',p:c.c,g:'c'});if(S.line>1)o.push({k:'h',l:'Chefe',p:c.t,g:'h'},{k:'p',l:'Pit',p:'',g:'p'});return o}
function start(){const n=S.players.length,pool={};H.lots=[];H.rest={};for(const p of S.players){p.money=100;p.team={};p.pts=0}
for(const s of slots()){if(!pool[s.g]){let a=s.g==='p'?P(C[S.cls].e||C[S.cls].c).map(x=>({n:C[S.cls].e?x.n:'Pit '+x.n,r:x.r})):P(s.p);const need=n*slots().filter(x=>x.g===s.g).length;for(let i=1;a.length<need;i++)a.push({n:'Reserva '+i,r:70});pool[s.g]=mix(a)}
H.rest[s.k]=pool[s.g];for(let i=0;i<n;i++)H.lots.push({k:s.k,l:s.l,...pool[s.g].pop()})}
H.lots=mix(H.lots);Object.assign(S,{sold:null,phase:'auction',i:-1,total:H.lots.length,last:'',race_n:0,alive:null,nx:[],bal:{},race:null});next()}
const limite=p=>Math.min(p.money,S.cap||999);
function next(){S.i++;const it=H.lots[S.i];if(!it||S.players.every(p=>slots().every(s=>p.team[s.k])))return fill();
if(S.players.every(p=>p.team[it.k])){H.rest[it.k].push(it);return next()}
S.item=it;S.high=0;S.by='';S.passed=[];end=Date.now()+S.clock*1000;
H.bots=S.players.filter(p=>p.bot).map(p=>({id:p.id,max:Math.min(limite(p),Math.round(p.money/slots().filter(s=>!p.team[s.k]).length*Math.max(.2,(it.r-70)/14)*(.6+rnd())))}));sync()}
function bid(id,v){const p=P1(id);if(S.phase!=='auction'||!p||S.passed.includes(id)||p.team[S.item.k]||!Number.isInteger(v)||v<=S.high||v>limite(p))return;S.high=v;S.by=id;end=Math.max(end,Date.now()+4000);sync()}
function pass(id){const p=P1(id);if(S.phase!=='auction'||!p||id===S.by||S.passed.includes(id))return;S.passed.push(id);
if(S.players.every(q=>q.id===S.by||q.team[S.item.k]||limite(q)<=S.high||S.passed.includes(q.id)||(q.bot&&H.bots.find(b=>b.id===q.id).max<=S.high)))return sell();sync()}
function sell(){const p=P1(S.by),it=S.item;if(p){p.team[it.k]={...it,pr:S.high};p.money-=S.high;S.sold={i:S.i,n:it.n,by:p.id,v:S.high};S.last=p.name+' levou '+it.n+' por $'+S.high}else{H.rest[it.k].push(it);S.last=it.n+' ficou sem lance'}next()}
function fill(){for(const p of S.players)for(const s of slots())if(!p.team[s.k]){const a=H.rest[s.k];p.team[s.k]=a.splice(Math.floor(rnd()*a.length),1)[0]||{n:'Reserva',r:70}}S.phase='grid';sync()}
const CFG={cls:['Classe',Object.keys(C).map(k=>[k,k])],line:['Elenco',[[2,'Pilotos, carro, chefe e pit'],[1,'Pilotos e carro'],[0,'Só pilotos']]],cars:['Carros por equipe (corridas em dupla ou trio: sempre 1)',[[2,'2 carros'],[1,'1 carro']]],fmt:['Formato',[['both','Campeonato + mata-mata'],['pts','Campeonato'],['ko','Mata-mata']]],rounds:['Etapas',[[16,16],[10,10],[5,5]]],clock:['Segundos por lote',[[10,10],[15,15],[20,20]]],cap:['Teto por lote',[[0,'Sem teto'],[40,'$40'],[60,'$60']]],bots:['Bots',[...Array(16).keys()].map(i=>[i,i])]};
const table=()=>`<section><b>Classificação do campeonato</b><table>${[...S.players].sort((a,b)=>b.pts-a.pts).map((x,i)=>`<tr><td>${i+1}º ${esc(x.name)}</td><td>${+x.pts}</td></tr>`).join('')}</table></section>`;
const btn=(a,l,go)=>`<button data-a="${a}" class="${go?'go':''}">${l}</button>`;
// Conector: traduz a sala (S) para o motor e devolve o resultado para as telas.
const Conector={
kind:()=>Engine.kindOf(S.cls),
track(){const a=CAL[this.kind()].split(','),w=a[S.race_n%S.rounds].split(' '),p=+w.pop(),y=w.pop();return{n:w.join(' '),y,p}},
entries(ids){const out=[],trio=C[S.cls].n;for(const id of ids){const t=P1(id).team;for(let k=0;k<(trio?1:S.cars);k++)out.push({id,k,d:trio?Array.from({length:trio},(_,i)=>t['d'+i]):[t['d'+k]],cr:t.c?t.c.r:85,bs:t.h?t.h.r:85,pt:t.p?t.p.r:85})}return out},
quali(){const T=this.track();let duel;
if(S.fmt!=='pts'&&(S.fmt==='ko'||S.race_n>=S.rounds)){if(!S.alive)S.alive=(S.fmt==='both'?[...S.players].sort((a,b)=>b.pts-a.pts).slice(0,4):mix(S.players)).map(p=>p.id);
if(S.alive.length<2){S.alive=S.alive.concat(S.nx);S.nx=[]}if(S.alive.length<2)return this.finish(P1(S.alive[0]));duel=S.alive.splice(0,2)}
else if(S.race_n>=S.rounds)return this.finish([...S.players].sort((a,b)=>b.pts-a.pts)[0]);
S.race=Engine.quali({kind:this.kind(),entries:this.entries(duel||S.players.map(p=>p.id)),track:T,bal:S.bal});
S.race.duel=!!duel;S.race.title=(duel?'Mata-mata em ':'Etapa '+(S.race_n+1)+' de '+S.rounds+', ')+T.n;S.phase='quali';sync()},
lap(){if(!Engine.lap(S.race))return;const o=Engine.results(S.race);S.phase='result';if(S.race.duel)S.nx.push(o.winner);else{S.race_n++;for(const id in o.points)P1(id).pts+=o.points[id];S.bal=o.bal}},
finish(p){S.champion=p.name;const a=S.players.flatMap(p=>Object.values(p.team).filter(x=>x.pr).map(x=>({...x,o:p.name}))).sort((a,b)=>(b.r-70)/b.pr-(a.r-70)/a.pr)[0];S.deal=a?a.n+' ('+a.o+', $'+a.pr+')':'nenhuma';S.phase='end';sync()},
all(){while(S.race_n<S.rounds){this.quali();while(S.race.lap<S.race.L)this.lap()}sync()}};
setInterval(()=>{const left=Math.max(0,end-Date.now()),L=document.querySelector('.lights');if(L)[...L.children].forEach((e,i)=>e.className=i<Math.ceil(left/S.clock/200)?'l':'');
if(!host||!S)return;
if(S.phase==='auction'){if(!left)return sell();for(const b of H.bots)if(b.id!==S.by&&S.high<b.max&&rnd()<.07)return bid(b.id,Math.min(b.max,S.high+1+Math.floor(rnd()*3)))}
if(S.phase==='race'&&Date.now()>H.wait){H.wait=Date.now()+1200;Conector.lap();sync()}},200);
// Telas
let view='welcome';const D={cls:'F1 2027',line:2,cars:2,fmt:'both',rounds:16,clock:10,cap:0,bots:3};my.color='#c8102e';
const hex=c=>/^#[0-9a-f]{6}$/i.test(c)?c:'#888888';
const tag=p=>`<span style="border-left:6px solid ${hex(p.color)};padding-left:8px">${esc(p.name)}</span>`;
const squads=()=>S.players.map(x=>`<section><b>${tag(x)}</b>, $${+x.money}<table>${slots().map(s=>`<tr><td><small>${s.l}</small> ${x.team[s.k]?esc(x.team[s.k].n):'vaga'}</td><td>${x.team[s.k]?+x.team[s.k].r:''}</td></tr>`).join('')}</table></section>`).join('');
const GRUPOS={'Fórmulas':['F1 2027','F1 Legends','Formula E'],'Protótipos':['Hypercar WEC 2026','GTP IMSA 2026','Endurance Legends'],'GT3':['LMGT3 WEC 2026','IMSA GTD Pro 2026','GTWC Europe 2026','DTM 2026','IGTC 2026'],'Estados Unidos':['Indy 2027','Indy Legends','NASCAR Cup Series','Nascar Legends'],'Brasil':['Stock Car 2026','Stock Legends']};
const Telas={
welcome:()=>`<h1>Race Auction</h1><p>$100 para montar sua equipe. Na pista, o motor decide.</p>${btn('custom','Criar uma equipe',1)}<section><label>Tem um código de sala?<input id="code" maxlength="6" value="${esc(location.hash.slice(1))}"></label>${btn('join','Entrar na sala')}</section>`,
custom:()=>{const v=S||D,chip=(k,x,t)=>`<button data-a="set" data-k="${k}" data-x="${x}" class="${String(v[k])===String(x)?'on':''}" aria-pressed="${String(v[k])===String(x)}">${t}</button>`;
return`${btn(S?'back':'home','Voltar')}<h2>${S?'Ajustar a sala':'Criar o lobby'}</h2><section><label>Nome da equipe<input data-set="name" maxlength="16" value="${esc(my.name)}" ${S?'disabled':''}></label><label>Cor<input type="color" data-set="color" value="${hex(my.color)}" ${S?'disabled':''}></label></section>
<section><h2>Categoria</h2>${Object.entries(GRUPOS).map(([g,l])=>`<small>${g}</small><div>${l.map(c=>chip('cls',c,c)).join('')}</div>`).join('')}<p>${Engine.rules(Engine.kindOf(v.cls)).text}</p></section>
<section>${Object.entries(CFG).filter(([k])=>k!=='cls'&&k!=='bots').map(([k,[l,o]])=>`<p><small>${l}</small><br>${o.map(([x,t])=>chip(k,x,t)).join('')}</p>`).join('')}<small>Bots</small><br>${chip('bots',Math.max(0,v.bots-1),'−')} <b>${+v.bots}</b> ${chip('bots',Math.min(15,v.bots+1),'+')}</section>
${btn(S?'back':'new',S?'Salvar e voltar':'Abrir o lobby',1)}`},
lobby:()=>`${btn('home','Sair')}<h2>Lobby ${db?esc(room):''}</h2><section>${S.players.map(tag).join('<br>')}</section><section><b>${esc(S.cls)}</b><br>${Engine.rules(Conector.kind()).text}<br><small>${+S.rounds} etapas, ${+S.cars} carro(s), ${+S.clock}s por lote</small></section>${host?btn('edit','Editar configurações')+`<button class="go" data-a="start" ${S.players.length<2?'disabled':''}>Começar leilão</button>`:'<p>Aguardando o dono da sala.</p>'}`,
auction(){const p=P1(me),it=S.item,passed=S.passed.includes(me),can=p&&!p.team[it.k]&&!passed;return`<h2>Leilão</h2><section><div class="lights">${'<i></i>'.repeat(5)}</div><div>${esc(it.l)}, lote ${S.i+1} de ${S.total}</div><div class="big">${esc(it.n)}</div><div>Nota ${+it.r}</div><h2>${S.by?'$'+ +S.high+' de '+esc(P1(S.by).name):'Sem lances'}</h2>${[1,5,10].map(v=>`<button class="go" data-a="bid" data-v="${v}" ${can&&S.high+v<=limite(p)?'':'disabled'}>$${S.high+v}</button>`).join('')}<button data-a="pass" ${can&&S.by!==me?'':'disabled'}>${passed?'Você passou':'Passar'}</button></section><small>${esc(S.last)}</small>${squads()}`},
sim(){const f=S.phase,R=S.race;let h='<h2>Simulação</h2>';
if(f==='grid'){const T=Conector.track();h+=`<p>Próxima pista: ${T.n}, ${T.p}% de chance de chuva.</p>`}
else h+=`<div class="big">${esc(R.title)}</div><p>${f==='quali'?'Grid de largada':'Volta '+ +R.lap+' de '+ +R.L}, ${R.wet?'chuva':'pista seca'}. ${esc(R.log)}</p><section><table>${R.cars.map((c,i)=>`<tr><td>${i+1}º ${esc(Engine.driver(R,c,Math.max(0,R.lap-1)).n)} <small>${tag(P1(c.id))} ${esc(c.ev)}</small></td><td>${c.out?'fora':i?'+'+(c.t-R.cars[0].t).toFixed(1)+'s':f==='quali'?'pole':'líder'}</td></tr>`).join('')}</table></section>`;
if(host){if(f==='grid'||f==='result')h+=btn('quali',f==='grid'?'Ir para a classificação':'Próxima etapa',1)+(S.fmt!=='ko'&&S.race_n<S.rounds?btn('all','Simular o campeonato'):'');if(f==='quali')h+=btn('go','Largar',1)}
return h+(S.fmt!=='ko'?table():'')+(f==='grid'?squads():'')},
end:()=>`<h2>Pódio</h2><div class="big">${esc(S.champion)} é campeão</div><p>Maior pechincha: ${esc(S.deal)}</p>${S.fmt!=='ko'?table():''}${squads()}`};
function draw(){if(!S){$.innerHTML=room?`<p>Entrando na sala ${esc(room)}… ${esc(msg)}</p>${btn('home','Voltar')}`:Telas[view]()+`<p><small>${esc(msg)}</small></p>`;return}
const f=S.phase,name=f==='lobby'?(host&&view==='custom'?'custom':'lobby'):['auction','end'].includes(f)?f:'sim';
$.innerHTML=(name==='custom'||name==='lobby'?'':btn('home','Menu')+(host?btn('lobby','Voltar ao lobby'):''))+Telas[name]()+`<p><small>${esc(msg)}</small></p>`}
const person=(id,name,color,bot)=>({id,name,color,bot,money:100,team:{},pts:0});
function bots(n){S.players=S.players.filter(p=>!p.bot);for(let i=1;i<=n&&S.players.length<16;i++)S.players.push(person('bot'+i,'Bot '+i,'#888888',true))}
$.onchange=e=>{const k=e.target.dataset.set;if(!k)return;const v=e.target.value;if(k==='name'||k==='color'){my[k]=v;return}const o=S||D;if(S&&!host)return;o[k]=k==='cls'||k==='fmt'?v:+v;if(S){if(k==='bots')bots(+v);sync()}};
function listen(){if(db){pub=writer(db.doc('rooms/'+room));H.off=[db.collection('rooms/'+room+'/p').onSnapshot(q=>{for(const d of q.docs){const x=d.data(),id=d.id;if(id===me)continue;if(!P1(id)){if(S.phase!=='lobby'||S.players.length>=16)continue;S.players.push(person(id,String(x.name).slice(0,16),hex(x.color)));sync()}if(S.phase==='auction'&&x.lot===S.i)bid(id,x.bid);if(S.phase==='auction'&&x.autoLote===window.loteAtual?.())autoLance(id,x.auto);if(S.phase==='auction'&&x.pass===S.i)pass(id)}},()=>{})]}}
$.onclick=e=>{const a=e.target.dataset.a,v=+e.target.dataset.v;if(!a)return;msg='';
if(a==='home'){H.off.forEach(f=>f());H={off:[]};location.hash='';S=null;host=false;room='';pub=act=null;view='welcome';return draw()}
if(a==='set'){if(S&&!host)return;const k=e.target.dataset.k,x=e.target.dataset.x,o=S||D;o[k]=k==='cls'||k==='fmt'?x:+x;if(S){if(k==='bots')bots(+x);return sync()}return draw()}
if(a==='custom'||a==='edit'){view='custom';return draw()}
if(a==='back'){view='lobby';return draw()}
if(a==='new'){my.name=my.name.trim()||'Chefe';host=true;view='lobby';room=rnd().toString(36).slice(2,6).toUpperCase();
S={...D,phase:'lobby',players:[person(me,my.name,my.color)]};bots(D.bots);
listen();return sync()}
if(a==='join'){if(!db){msg='Salas online não funcionam nesta visualização.';return draw()}const code=document.getElementById('code').value.trim().toUpperCase().replace(/[^A-Z0-9]/g,'');if(!code)return;room=code;my.name=my.name||'Chefe '+me.slice(0,3);my.lot=-1;
act=writer(db.doc('rooms/'+room+'/p/'+me));act(my);H.off=[db.doc('rooms/'+room).onSnapshot(s=>{if(!s.exists){msg='Sala não encontrada.';return draw()}S=JSON.parse(s.data().s);end=Date.now()+S.left;msg='';draw()},()=>{})];return draw()}
if(a==='pass'){if(host)return pass(me);my.pass=S.i;return act(my)}
if(a==='bid'){if(host)return bid(me,S.high+v);my.lot=S.i;my.bid=S.high+v;return act(my)}
if(!host)return;
if(a==='start')return start();if(a==='quali')return Conector.quali();if(a==='all')return Conector.all();
if(a==='go'){S.phase='race';H.wait=Date.now()+1200;return sync()}
if(a==='lobby'){S.phase='lobby';view='lobby';for(const p of S.players){p.money=100;p.team={};p.pts=0}return sync()}};
draw();
window.claude?.use('db').then(d=>{db=d;if(!S&&!room&&view==='welcome'&&!document.activeElement.matches('input'))draw()});
