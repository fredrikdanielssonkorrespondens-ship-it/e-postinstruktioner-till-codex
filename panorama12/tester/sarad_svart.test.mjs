// Prov av räddningens svåra fall (js/sarad.js): spelaren ställer sig i vägen, en stolpe där hjälparen ska sitta en mur som tar slut bakom ena axeln och ett hörn på en jordvall. Kör: node tester/sarad_svart.test.mjs
import assert from 'node:assert/strict';
import { skapaSarad, viloplats, murVid, SARAD as S } from '../js/sarad.js';
import { skapaKollision } from '../js/kollision.js';
let ok = 0, fel = 0;
const prov = (namn, f) => { try { f(); ok++; } catch (e) { fel++; console.log('FEL', namn, '-', e.message.split('\n')[0]); } };

{ // draget får aldrig gå genom spelaren, och den sårade får hjälp igen när vägen blir fri
const hojd = () => 0, K = skapaKollision({ hojd });
K.laggLada({ x:0, z:0, bx:30, bz:0.22, rot:0, y0:0, y1:1, material:'sten', namn:'mur' });
function prova(kvar) {
  const egna = [-2, 6, 12].map((x,nr)=>({ nr, x, z:0.9, y:0, riktning:0, sida:0, lever:true, halsa:100, stallning:'kna' }));
  const [s,h,tredje]=egna, P={ x:2, z:1, lever:true }, dt=1/30, events=[], retur=[];
  const S=skapaSarad({ K, hojd, nat:{vag:(x,z,X,Z)=>[[X,Z]]}, lana:q=>q.lanad=true,
    ater:q=>{q.lanad=false;retur.push(q.nr);}, vid:e=>events.push(e) });
  assert(S.traffad(s,{egna,P}));
  assert(!S.traffad(tredje,{egna,P}), 'två samtidiga räddningar');
  let block=-1, d=Infinity, tid=0;
  for(let i=0; i<1800 && S.lage(); i++){
    const L=S.lage();
    if(L.fas==='kommer' && h.order){ [h.x,h.z]=h.order.vag.at(-1); h.framme=true; }
    if(L.fas==='tag' && block<0){
      [P.x,P.z]=L.mur.plats(0,3.10);
      assert.equal(viloplats(K,hojd,L.mur,[P,tredje]), null);
      block=i;
    }
    if(!kvar && i===block+63 && block>=0){P.x=2;P.z=1;}
    S.steg(dt,egna,P);
    if(block>=0) d=Math.min(d,...[s,h].map(q=>Math.hypot(P.x-q.x,P.z-q.z)));
    tid=(i+1)*dt;
  }
  assert(block>=0);
  assert(d>0.6,'draget passerade genom spelaren, minsta avstånd '+d.toFixed(3)+' m');
  assert.equal(S.lage(),null);
  assert.deepEqual(retur.sort(),[0,1]);
  assert(!h.aker && !h.order && !h.lanad && !s.aker && !s.lanad);
  assert(events.includes(kvar?'dor':'tillbaka'));
}
prov('spelaren står kvar i vägen', () => prova(true)); prov('spelaren flyttar sig', () => prova(false));
}

prov('muren når bakom båda axlarna', () => {
const H=()=>0,K=skapaKollision({hojd:H});
const sten=(x,z,bx,bz)=>K.laggLada({x,z,bx,bz,rot:0,y0:0,y1:1,material:'sten',namn:'mur'});
sten(-5,0,7,.22);
const m=murVid(K,H,0,.9);
sten(4.38,.1,.34,.22);
const v=viloplats(K,H,m);
assert(v);
for(const du of [0,-.32,.32]){
 const [x,z]=m.plats(v.u+du,1.3);
 const t=K.strale(x,.72,z,0,0,-1,1.75,'kula');
 assert(t&&t.material==='sten','ingen mur bakom axeln efter korrigering av murdjup');
}
});

prov('hjälparen sätter sig aldrig i en stolpe', () => {
const H=()=>0;
for(const rot of [0,.63,2.1]) {
 const K=skapaKollision({hojd:H});
 const sten=(x,z,bx,bz)=>K.laggLada({x,z,bx,bz,rot,y0:0,y1:1,material:'sten',namn:'mur'});
 sten(0,0,30,.22);
 const m=murVid(K,H,.9*Math.sin(rot),.9*Math.cos(rot)), v=viloplats(K,H,m);
 assert(v);
 const mal=v=>m.plats(v.u+S.hjalp[0],S.mur+v.yta+S.hjalp[1]);
 const [x,z]=mal(v);
 sten(x,z,.1,.1);
 const ny=viloplats(K,H,m);
 assert(ny,'en alternativ plats måste kunna väljas');
 const [a,b]=mal(ny);
 assert(!K.blockerad(a,b,.28,.2,1.1,'ga'),'hjälparen placeras i en stolpe vid förbandet');
}
});

// Hjälparen får inte skära över hörnet på en jordvall när han drar (den minsta scenen ur Huset vid bron: mur och häckvall på plan mark)
{
  const H = () => 6, K = skapaKollision({ hojd: H }); K.laggLada({ namn: 'mur', material: 'sten', x: 24.615, z: 168.86, bx: 22, bz: 0.2, y0: 5.8, y1: 7, rot: 0 }); K.laggLada({ namn: 'häck:vall', material: 'jord', x: 24.0625, z: 164.6875, bx: 1.48062, bz: 0.59225, y0: 5.91116, y1: 6.59225, rot: 0.02222 });
  let vagar = 0, skar = 0; for (let x = 12; x <= 38; x += 0.25) for (const z of [167.48, 168]) { const m = murVid(K, H, x, z), v = m && viloplats(K, H, m, [{ x: x - 10.6, z: 166 }, { x: x - 4.6, z: 167.48 }]); if (!v) continue; vagar++; for (let l = 0; l <= v.langd; l += 0.01) { const [u, d, a, b] = v.vid(l), [hx, hz] = m.plats(u + S.koppel * a, d + S.koppel * b); if (K.blockerad(hx, hz, 0.28, 6.2, 7.2, 'ga')) { skar++; break; } } }
  prov('hjälparen skär aldrig över hörnet på en jordvall', () => assert.equal(skar, 0, `${skar} av ${vagar} vägar`)); prov('och det finns gott om vägar kvar', () => assert(vagar > 120, `bara ${vagar}`));
}
console.log(fel ? `SÅRAD SVÅRT: ${fel} FEL av ${ok + fel}` : `SÅRAD SVÅRT: alla ${ok} ok`); process.exit(fel ? 1 : 0);
