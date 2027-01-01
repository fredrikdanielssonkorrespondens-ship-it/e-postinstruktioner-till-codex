// Småfåglarnas landningsplatser läses tillbaka när sidan laddas om mitt i en duell.
// Skrivet av ChatGPT (BH, 31 december). Faller på version 4s och tidigare.
import assert from 'node:assert/strict';
import { skapaFlockar } from '../js/smafaglar.js';
import { slumpare } from '../js/fagelregler.js';
const platser=[];
for(let x=-110;x<=110;x+=10)for(let z=-110;z<=110;z+=10)
  platser.push([x,z,platser.length%2,0.35]);
let now=Date.parse('2026-12-30T23:59:55Z'), data=new Map(), writes=0, max=0;
Date.now=()=>now;
Object.defineProperty(globalThis,'sessionStorage',{configurable:true,value:{
  setItem(k,v){ data.set(k,v); writes++; max=Math.max(max,Buffer.byteLength(v)); },
  getItem(k){ return data.get(k)??null; },removeItem(k){ data.delete(k); }
}});
function start(match,id) {
 const r=skapaFlockar({platser,hojd:()=>0});
 r.nyOmgang(match,1234,id);
 return r;
}
const list=r=>r.flockar.map(f=>[f.plats,f.x,f.z,f.art,f.med.length]);
const run=(r,n)=>{for(let i=0;i<n;i++)r.steg(.05)};
const here=f=>[{x:f.x,z:f.z,v:4,vem:1}];
const id=(n,h=true,room='prov4l')=>JSON.stringify([room,h,n]);
let pairs=0;
for(let n=1;n<=16;n++)for(let i=0;i<12;i++){
 data.clear();writes=0;
 const key=id(n),a=start(n,key), f=a.flockar[i], old=here(f), before=list(a);
 assert.equal(a.nara(old),1);
 while(f.lage!=='sitter'&&a.tid<30){run(a,1);now+=50}
 assert.equal(f.lage,'sitter');assert.equal(writes,1,'Landning ska sparas en gång');
 const [k,v]=[...data][0],after=list(a);
 assert.notDeepEqual(before,after);
 assert.deepEqual(list(start(n)),before);
 const b=start(n,key);
 assert.deepEqual(list(b),after);
 assert.equal(b.nara(here(f)),0);
 assert.equal(b.nara(old),0);
 run(a,160);now+=8000;
 const c=start(n,key);
 assert.equal(c.nara(here(f)),1);assert.equal(a.nara(here(f)),1);
 assert.deepEqual(c.flockar[i].vag,f.vag);
 for(const other of [id(n,false),id(n+1),id(n,true,'annat')]){
   data.set(k,v);assert.deepEqual(list(start(n,other)),before);
 }
 data.set(k,v);now+=43200000;assert.deepEqual(list(start(n,key)),before);
 for(const bad of ['{',JSON.stringify({...JSON.parse(v),t:now,p:Array(12).fill(0)})]){
   data.set(k,bad);assert.deepEqual(list(start(n,key)),before);
 }
 pairs++;
}
const g=slumpare(2);g.aterstall(0);assert.equal(g.las(),0);
data.clear();writes=0;
const d=start(1,id(1));d.lyft(d.flockar[0],null,[]);d.lyft(d.flockar[1],null,[]);
run(d,600);assert.equal(writes,1,'Landning ska sparas en gång');assert.deepEqual(list(start(1,id(1))),list(d));
Object.defineProperty(globalThis,'sessionStorage',{get(){throw Error('spärrad')}});
const e=start(1,id(1));assert.equal(e.nara(here(e.flockar[0])),1);run(e,600);
console.log({pairs,maxByte:max,ok:true});
