// Kör från panorama12 med node tester/lastbil_omstart.test.mjs
import assert from 'node:assert/strict';
import { skapaKollision } from '../js/kollision.js';
const K = skapaKollision({hojd:()=>0});
const box = (x,z,rot) => ({x,z,bx:1.15,bz:1.65,y0:0.1,y1:2.8,rot,ga:true,kula:false,sikt:false,namn:'lastbil'});
const hit = (x,z) => K.blockerad(x,z,0.2,0,1.8);
let a = K.laggLada(box(0,0,0));
const c = K.laggCylinder({x:7,z:7,r:1,y0:0,y1:2});
let b = K.laggLada(box(5,0,0));
assert.throws(()=>K.bytGanglada(box(2,0,0),a));
for(let i=0;i<1000;i++){
  const x = (i%2 ? 1 : -1)*((i%31)*8+16), z=(i%21-10)*8;
  const old = [a,b];
  a.ga = b.ga = false;
  a = K.bytGanglada(box(x,z,i*.051),a);
  b = K.bytGanglada(box(x+5,z,-i*.013),b);
  assert.equal(hit(x,z),a);
  assert.equal(hit(x+5,z),b);
  assert.equal(hit(7,7),c);
  assert.deepEqual(K.former,[a,c,b]);
  // Återaktivera gamla kopior kort i testet för att upptäcka hänvisningar som ligger kvar.
  for(const f of old){ f.ga = true; assert.equal(hit(f.x,f.z),null); f.ga=false; }
  assert.equal(K.fritt(x-3,1,z,x+3,1,z,'sikt'),true);
  assert.equal(K.fritt(x-3,1,z,x+3,1,z,'kula'),true);
}
console.log('OK 1000 par med ny plats och vinkel. Oförändrad cylinder. Tre former totalt.');
