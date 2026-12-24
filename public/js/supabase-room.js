// Salas online via Supabase Realtime (broadcast). Oferece ao jogo a mesma interface de sala.
(()=>{if(!window.supabase)return;
const sb=window.supabase.createClient('https://xqpspqqxzxvspdvctfdb.supabase.co','sb_publishable_wE92B4Lziv9IAlJWKNTz0Q_o4NCwO0M',{auth:{persistSession:false}}),rooms={};
function room(code){if(rooms[code])return rooms[code];const r={ready:false,state:null,at:0,mine:null,onState:null,onPlayer:null};
const ch=r.ch=sb.channel('race:'+code,{config:{broadcast:{self:false}}});
r.send=(event,payload)=>{if(r.ready)ch.send({type:'broadcast',event,payload})};
r.pushState=()=>{if(!r.state)return;const s=JSON.parse(r.state.s);s.left-=Date.now()-r.at;r.send('state',{s:JSON.stringify(s)})};
ch.on('broadcast',{event:'state'},({payload})=>{if(!r.onState||typeof payload?.s!=='string')return;r.got=true;r.onState({exists:true,data:()=>payload});
 try{if(r.mine&&!JSON.parse(payload.s).players.some(p=>p.id===r.mine.id))r.send('player',r.mine)}catch(e){}})
.on('broadcast',{event:'player'},({payload})=>{const{id,d}=payload||{};if(r.onPlayer&&typeof id==='string'&&/^[a-z0-9]{1,12}$/.test(id)&&d&&typeof d==='object')r.onPlayer({docs:[{id,data:()=>d}]})})
.on('broadcast',{event:'hello'},()=>r.pushState())
.subscribe(status=>{r.ready=status==='SUBSCRIBED';if(!r.ready)return;if(r.onPlayer)r.pushState();else{r.send('hello',{});if(r.mine)r.send('player',r.mine)}});
return rooms[code]=r}
const close=code=>()=>{const r=rooms[code];if(r){clearTimeout(r.timer);sb.removeChannel(r.ch);delete rooms[code]}};
const db={
doc(path){const[,code,,id]=path.split('/');return{
 async set(d){const r=room(code);if(id){r.mine={id,d:{...d}};r.send('player',r.mine)}else{r.state=d;r.at=Date.now();r.send('state',d)}},
 onSnapshot(cb){const r=room(code);r.onState=cb;r.timer=setTimeout(()=>{if(!r.got)cb({exists:false})},8000);return close(code)}}},
collection(path){const code=path.split('/')[1];return{onSnapshot(cb){room(code).onPlayer=cb;return close(code)}}}};
window.claude={use:async()=>db}})();
