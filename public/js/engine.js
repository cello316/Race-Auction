// Motor de corrida: não conhece telas nem sala. Recebe inscritos, devolve estado.
(()=>{const rnd=Math.random,F=[25,18,15,12,10,8,6,4,2,1];
const BASE={laps:12,points:F,pole:0,rel:.00015,sc:.04,ptp:0,attack:false,mustStop:false,relay:false,stages:[],ballast:[]};
const R={
f1:{mustStop:true,text:'1 parada obrigatória. Pontos 25-18-15.'},
old:{rel:.0003,text:'Sem parada obrigatória, mais quebras.'},
wec:{laps:18,relay:true,pole:1,text:'Trio se reveza em 3 turnos. Pole vale 1.'},
gt:{laps:18,relay:true,pole:1,text:'Sistema WEC: trio Bronze, Prata e Ouro. O Bronze larga. Pole vale 1.'},
imsa:{laps:18,relay:true,sc:.08,pole:35,points:[350,320,300,280,260,250,240,230,220,210,200,190,180,170,160],text:'Revezamento, muitas bandeiras amarelas e pontos IMSA.'},
gtd:{laps:18,relay:true,sc:.08,pole:35,points:[350,320,300,280,260,250,240,230,220,210,200,190,180,170,160],text:'Dupla profissional com pontos IMSA.'},
gtwc:{laps:18,relay:true,pole:1,sc:.06,text:'Trio profissional, 3 turnos.'},
igtc:{laps:18,relay:true,pole:1,sc:.08,rel:.00025,text:'Provas longas com trio e mais quebras.'},
dtm:{mustStop:true,pole:3,ptp:4,text:'Sprint com 1 piloto por carro, parada obrigatória e pole vale 3.'},
indy:{ptp:4,sc:.07,points:[50,40,35,32,30,28,26,24,22,20,19,18,17,16,15],text:'Push-to-pass. Vitória vale 50.'},
stock:{ptp:4,ballast:[.8,.5,.3],points:[30,26,23,21,19,17,15,13,11,9],text:'Push-to-pass e lastro para o top 3.'},
fe:{attack:true,pole:3,text:'Modo Ataque 2 vezes. Pole vale 3.'},
nas:{stages:[4,8],sc:.09,points:[40,35,34,33,32,31,30,29,28,27,26,25],text:'2 estágios com pontos para o top 10.'}};
const kindOf=c=>c==='F1 2027'?'f1':c==='F1 Legends'?'old':/GTP/.test(c)?'imsa':/GTD/.test(c)?'gtd':/GTWC/.test(c)?'gtwc':/DTM/.test(c)?'dtm':/IGTC/.test(c)?'igtc':/LMGT3/.test(c)?'gt':/WEC|Endur/.test(c)?'wec':/Indy/.test(c)?'indy':/Stock/.test(c)?'stock':/Formula E/.test(c)?'fe':'nas';
const rules=k=>({...BASE,...R[k]});
const wetSkill=n=>[...n].reduce((a,c)=>a+c.charCodeAt(0),0)%13-6;
const driver=(race,c,lap)=>c.d[rules(race.kind).relay?Math.min(c.d.length-1,Math.floor(lap/(race.L/c.d.length))):0];
function score(race,c,lap){const w=race.y==='P'?[.4,.45]:race.y==='O'?[.45,.35]:[.6,.25],d=driver(race,c,lap);return(d.r+(race.wet?wetSkill(d.n):0))*w[0]+c.cr*w[1]+c.bs*(1-w[0]-w[1])}
function quali({kind,entries,track,bal}){const r=rules(kind),wet=rnd()*100<track.p;
const race={...track,kind,L:r.laps,lap:0,wet,log:'',marks:{}};
race.cars=entries.map(e=>({...e,w:0,t:0,ev:'',out:0,stop:0,wt:wet,ptp:r.ptp,bl:bal[e.id+e.k]||0,am:[2+Math.floor(rnd()*4),7+Math.floor(rnd()*4)]}));
for(const c of race.cars)c.q=-score(race,c,0)*.2+rnd()*1.8+c.bl;
race.cars.sort((a,b)=>a.q-b.q).forEach((c,i)=>c.t=i*.35);race.pole=race.cars[0].id;return race}
function lap(race){const r=rules(race.kind),n=++race.lap;race.log='';
if(rnd()*100<race.p*(race.wet?.12:.08)){race.wet=!race.wet;race.log=race.wet?'Começou a chover! ':'A pista secou. '}
for(const c of race.cars){if(c.out)continue;const d=driver(race,c,n-1);c.ev='';
if(rnd()<(100-c.cr)*r.rel){c.out=1;c.ev='abandonou';continue}
const atk=c.w<40?2:c.w>60?0:1;let x=100-score(race,c,n-1)*.2+c.w*.07+rnd()*2.5-[-.7,0,.9][atk]+c.bl/3+(c.wt!==race.wet?3.5:0);
if(rnd()<[.005,.02,.05][atk]*(race.wet?2:1)*(110-d.r)/20){x+=7;c.ev='rodou'}
if(c.ptp&&atk===2&&rnd()<.5){x-=.6;c.ptp--}
if(r.attack&&c.am.includes(n)){x-=.9;c.ev='modo ataque'}
c.w=Math.min(100,c.w+[6,9,13][atk]);
const relay=r.relay&&n%(race.L/c.d.length)===0&&n<race.L,need=c.w>62||(r.mustStop&&!race.wet&&!c.stop&&n>=7),swap=c.wt!==race.wet&&rnd()<(c.bs-65)/40;
if(relay||swap||(need&&n<race.L)){x+=15-c.pt*.09;c.w=0;c.stop++;c.wt=race.wet;c.ev=relay?'troca de piloto':'box'}c.t+=x}
race.cars.sort((a,b)=>a.out-b.out||a.t-b.t);
if(n<race.L-1&&rnd()<r.sc){race.cars.forEach((c,i)=>{if(!c.out)c.t=race.cars[0].t+i*.4});race.log+='Safety car na pista!'}
if(r.stages.includes(n))race.cars.slice(0,10).forEach((c,i)=>{if(!c.out)race.marks[c.id]=(race.marks[c.id]||0)+10-i});
return n>=race.L}
function results(race){const r=rules(race.kind),points={...race.marks},bal={};
race.cars.forEach((c,i)=>{if(!c.out)points[c.id]=(points[c.id]||0)+(r.points[i]||0)});
points[race.pole]=(points[race.pole]||0)+r.pole;
race.cars.slice(0,r.ballast.length).forEach((c,i)=>bal[c.id+c.k]=r.ballast[i]);
return{points,bal,winner:race.cars[0].id}}
globalThis.Engine={kindOf,rules,quali,lap,results,driver}})();
