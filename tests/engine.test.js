const test=require('node:test'),assert=require('node:assert');
require('../public/js/engine.js');
const E=globalThis.Engine,classes=['F1 2027','F1 Legends','Hypercar WEC 2026','GTP IMSA 2026','LMGT3 WEC 2026','IMSA GTD Pro 2026','GTWC Europe 2026','DTM 2026','IGTC 2026','Indy 2027','Stock Car 2026','Formula E','NASCAR Cup Series'];
for(const cls of classes)test('corrida completa: '+cls,()=>{
  const kind=E.kindOf(cls),d=[{n:'A',r:90},{n:'B',r:85},{n:'C',r:80}];
  const entries=['x','y','z'].map(id=>({id,k:0,d,cr:90,bs:90,pt:90}));
  const race=E.quali({kind,entries,track:{n:'Teste',y:'T',p:30},bal:{}});
  while(!E.lap(race));
  const r=E.results(race);
  assert.equal(race.lap,race.L);
  assert.ok(entries.some(e=>e.id===r.winner));
  assert.ok(Object.values(r.points).every(Number.isFinite));
});
