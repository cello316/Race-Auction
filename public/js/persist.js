// Salva a partida do anfitrião no Supabase e permite voltar à sala.
(()=>{if(!window.supabase)return;
const URL_='https://xqpspqqxzxvspdvctfdb.supabase.co/rest/v1/race_rooms',K='sb_publishable_wE92B4Lziv9IAlJWKNTz0Q_o4NCwO0M';
const get=k=>{try{return JSON.parse(localStorage[k])}catch(e){return null}},put=(k,v)=>{try{localStorage[k]=JSON.stringify(v)}catch(e){}};
const head=key=>({apikey:K,'x-host-key':key,'content-type':'application/json'});
let key='',busy=false,dirty=false,timer=0;
async function save(){if(busy){dirty=true;return}if(!host||!S||!key)return;busy=true;dirty=false;
const body={code:room,host_key:key,updated_at:new Date().toISOString(),data:{S,H:{lots:H.lots,rest:H.rest,bots:H.bots},left:Math.max(0,end-Date.now())}};
try{const r=await fetch(URL_+'?on_conflict=code',{method:'POST',headers:{...head(key),Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify(body)});
if(!r.ok)throw 0;put('ra-host',{code:room,key,me,name:my.name,color:my.color});if(msg.startsWith('Partida não salva')){msg='';draw()}}
catch(e){msg='Partida não salva: não recarregue a página.';draw()}busy=false;if(dirty)later()}
const later=()=>{if(!timer)timer=setTimeout(()=>{timer=0;save()},800)};
const send=sync;sync=()=>{send();if(host)later()};
const welcome=Telas.welcome;Telas.welcome=()=>{const h=get('ra-host'),g=get('ra-guest');
return welcome()+(h?btn('resume','Retomar minha sala '+esc(h.code),1):'')+(g?btn('rejoin','Voltar à sala '+esc(g.code)):'')};
async function resume(){const h=get('ra-host');try{const r=await fetch(URL_+'?select=data&code=eq.'+encodeURIComponent(h.code),{headers:head(h.key)});const[row]=await r.json();if(!row)throw 0;
const d=row.data;me=h.me;key=h.key;room=h.code;my.name=h.name;my.color=h.color;S=d.S;host=true;view='lobby';H={off:[],lots:d.H.lots,rest:d.H.rest||{},bots:d.H.bots||[]};
if(S.phase!=='lobby'){const g={};for(const s of slots())if(H.rest[s.k])H.rest[s.k]=g[s.g]??=H.rest[s.k]}
end=Date.now()+(S.phase==='auction'?S.clock*1000:d.left);H.wait=Date.now()+1500;listen();sync()}
catch(e){msg='Não consegui retomar a sala.';draw()}}
const click=$.onclick;$.onclick=e=>{const a=e.target.dataset.a;if(!a)return;
if(a==='resume')return resume();
if(a==='rejoin'){const g=get('ra-guest');me=g.me;my.name=g.name;my.color=g.color;document.getElementById('code').value=g.code;return click({target:{dataset:{a:'join'}}})}
if(a==='new'){key=[...crypto.getRandomValues(new Uint8Array(24))].map(x=>x.toString(16).padStart(2,'0')).join('')}
click(e);
if(a==='join'&&room)put('ra-guest',{code:room,me,name:my.name,color:my.color});
if(a==='new')later()};
draw()})();
