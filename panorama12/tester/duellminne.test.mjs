// Två lokala provflikar har skilda poäng och liv i duellens minne, och duellens eget minne lämnas i fred.
// Skrivet av ChatGPT (BH, 31 december). Faller på version 4s och tidigare.
import assert from 'node:assert/strict';
import { skapaNatspel } from '../js/nat/natspel.js';
const db=new Map();
globalThis.addEventListener=()=>{};
Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
 getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)
}});
function open(vard,rum='prov4l'){
 return skapaNatspel({val:{vard,rum,vag:'lokal'},bana:'husbro',
  soldater:{skapaStyrd:()=>({}),styr(){},slappStyrd(){}},spelare:{P:{}},R:{},vapen:{},granater:{},K:{}});
}
function run(vard,f){
 const n=open(vard);
 try{return f(n.duell)}finally{n.stang()}
}
const check=(v,m,d)=>run(v,t=>{
 assert.equal(t.match,m);assert.equal(t.dod,d);
});
const direct='panorama12:duell', keep=JSON.stringify({rum:'prov4l',match:6,dod:4,liv:7,tid:Date.now()});
for(const lead of [true,false]){
 db.clear();
 run(!lead,d=>{
  for(let i=0;i<2;i++){d.minHalsa(0,false);d.borjatOm();d.minHalsa(100,true)}
 });
 check(lead,1,0);check(!lead,1,2);
 db.set(direct,keep);
 for(let m=2;m<=51;m++){
  const a=m%5,b=(m+2)%5;
  for(const [role,count] of [[lead,a],[!lead,b]]){
   run(role,d=>{
    d.nyMatch();d.borjatOm();
    for(let i=0;i<count;i++){d.minHalsa(0,false);d.borjatOm();d.minHalsa(100,true)}
   });
  }
  check(lead,m,a);check(!lead,m,b);
  assert.equal(db.get(direct),keep);
 }
 const other=open(lead,'annat1');
 try{assert.equal(other.duell.dod,0);assert.equal(other.duell.match,1)}finally{other.stang()}
}
Object.defineProperty(globalThis,'localStorage',{get(){throw Error('spärrat')}});
check(true,1,0);
console.log('OK. 2–0 för båda roller, 100 sidbyten, separat direktminne, annat rum och spärrad lagring.');
