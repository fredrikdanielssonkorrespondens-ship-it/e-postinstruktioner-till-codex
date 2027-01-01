// CW V1. Kör node tester/hare.test.mjs i panorama12. Ev. alternativ GLB som första argument.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import * as T from '../js/vendor/three.module.js';
import { GLTFLoader } from '../js/vendor/GLTFLoader.js';
import { skapaHare, HARPLATSER, HARFIL } from '../js/hare.js';
import { inomHage } from '../js/betesregler.js';

// Läs originalets binärdata och alla klipp. Utelämna endast materialens
// texturkoppling i minnet, så att Node klarar sig utan bildavkodare.
// Platserna: varje hare sitter inne i sin hage, hagen är stor nog för en flykt, och modellen ligger bara i de banornas egna paket.
const bygge=readFileSync(new URL('../verktyg/bygg_lank.mjs',import.meta.url),'utf8');
for(const [bana,l] of Object.entries(HARPLATSER)) {
  assert.ok(l.length>=1 && l.length<=2,bana);assert.ok(new RegExp(bana+": \\[[^\\]]*'modeller/hare/'").test(bygge),'modellen saknas i paketet för '+bana);
  for(const p of l) { assert.ok(inomHage(p.hage,p.x,p.z),bana+' utanför hagen');let yta=0;p.hage.forEach(([x1,z1],i)=>{const [x2,z2]=p.hage[(i+1)%p.hage.length];yta+=x1*z2-x2*z1;});assert.ok(Math.abs(yta)/2>300,bana+' för trång hage'); }
  const yf=new URL(`../banor/${bana}/${bana}_ytor.json`,import.meta.url);
  if(existsSync(yf)) { const Y=JSON.parse(readFileSync(yf,'utf8'));
    for(const p of l) for(const s of Y.skiften) if(s.anv==='aker') assert.ok(!inomHage(s.polygon,p.x,p.z),bana+' i säden');
    for(const p of l) for(const v of Y.vagar) if(!v.id.startsWith('infart')) for(const [x,z] of v.punkter) assert.ok(!inomHage(p.hage,x,z),bana+': '+v.id+' går genom hagen'); }
}
console.log('Platserna på '+Object.keys(HARPLATSER).join(' och '));
const fil=process.argv[2]||new URL('../'+HARFIL,import.meta.url);
if(!existsSync(fil)) { console.log('Modellen ligger bara i det låsta paketet: resten körs där den finns.');process.exit(0); }
const bytes=readFileSync(fil);
const slut=20+bytes.readUInt32LE(12), json=JSON.parse(bytes.toString('utf8',20,slut));
for(const m of json.materials) delete m.pbrMetallicRoughness.baseColorTexture;
bytes.fill(32,20,slut);bytes.write(JSON.stringify(json),20);
const modell=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'');
const hage=[[-56,-52],[56,-52],[56,52],[-56,52]], start={x:0,z:0,hage};
let hinder=false;
const K={hojd:()=>0, blockerad:(x,z,r)=>hinder && Math.abs(z)<6+r && Math.abs(x-8)<0.4+r};
const scen=new T.Scene(),h=skapaHare(T,{scen,K,modell,platser:[start],fro:71}),k=h.lista[0];
const dt=1/60, tick=(n=1)=>{for(let i=0;i<n;i++) h.uppdatera(dt,88,88);};
function till(lage,max) {
  let n=0;
  while(k.lage!==lage && n*dt<max) {tick();n++;}
  assert.equal(k.lage,lage);return n*dt;
}
const sett=new Set();
let hopp=0,x,z;
for(let i=0;i<60*120;i++) {
  const gammal=k.lage;tick();sett.add(k.klipp);
  if(gammal!=='hopp' && k.lage==='hopp') {x=k.x;z=k.z;}
  if(gammal==='hopp' && k.lage!=='hopp') {
    const d=Math.hypot(k.x-x,k.z-z);assert.ok(d>=1 && d<=3);hopp++;
  }
}
assert.deepEqual(sett,new Set(['Sitt','Ata','Lyssna','Spring']));assert.ok(hopp);
console.log('Lugn, fyra klipp och korta hopp',hopp);
for(const [stallning,fart,r] of [['ligg',0.6,9],['sta',2,16],['sta',5,26]]) {
  for(const person of [true,false]) {
    h.nollstall();
    const ga=d=>person?h.uppdatera(dt,d,0,null,stallning,fart):h.uppdatera(dt,88,88,[null,{x:d,z:0,stallning,fart}]);
    ga(r+0.01);assert.equal(k.lage,'lugn');ga(r);assert.equal(k.lage,'varsel');assert.equal(k.klipp,'Lyssna');
    const t=till('flykt',1.1)+dt;assert.ok(t>=0.4 && t<1.02);tick();assert.ok(k.x<0);
  }
}
console.log('Spelare och soldat 9/16/26 m');
h.nollstall();h.small(-40.01,0);h.sprang(90.01,0);assert.equal(k.lage,'lugn');
hinder=true;h.small(-40,0);till('flykt',1.1);
let d=0,sida=0,byten=0;
while(k.lage==='flykt') {
  x=k.x;z=k.z;tick();
  const steg=Math.hypot(x-k.x,z-k.z);
  assert.ok(steg<=9*dt+1e-8 && d<46);d+=steg;
  assert.ok(Math.abs(k.x)<56 && Math.abs(k.z)<52 && !K.blockerad(k.x,k.z,0.35));
  if(sida*(k.z-z)<0) byten++;
  if(k.z!==z) sida=Math.sign(k.z-z);
}
assert.ok(d>=25 && d<=45 && byten>=2 && k.x>8 && !k.stopp);
assert.equal(k.klipp,'Tryck');const t=till('lugn',25.1);assert.ok(t>=10 && t<=25+dt);
console.log('Flykt förbi hinder, meter, sidbyten, trycktid',d,byten,t);
hinder=false;h.nollstall();h.sprang(90,0);h.small(90,0,'granat');till('flykt',1.1);assert.equal(k.flykter,1);
h.nollstall();h.uppdatera(dt,0,8,null,'ligg');till('flykt',1.1);
for(let i=0;i<2399;i++) h.uppdatera(dt,k.x,k.z+8,null,'ligg');
assert.equal(k.flykter,1);assert.notEqual(k.lage,'varsel');
for(let i=0;i<2;i++) h.uppdatera(dt,k.x,k.z+8,null,'ligg');
assert.equal(k.lage,'varsel');till('flykt',1.1);assert.equal(k.flykter,2);
console.log('Granat 90 m och spärr 40 s');
h.nollstall();const o=new T.Vector3(-3,.16,0),r=new T.Vector3(1,0,0);
assert.equal(h.strale(o,r,1),null);assert.equal(h.strale(new T.Vector3(-3,.55,0),r,6),null);
h.satt(false);assert.equal(h.strale(o,r,6),null);h.small(0,0);h.satt(true);
assert.equal(k.lage,'lugn');const hit=h.strale(o,r,6);assert.equal(hit.djur,k);
assert.ok(h.traffad(k));assert.ok(!h.traffad(k));tick(150);assert.equal(h.strale(o,r,6),null);
assert.equal(k.klipp,'Fall');assert.ok(h.djur[0].nu.paused);
h.nollstall();assert.ok(!k.dod && k.x===0 && k.z===0 && h.strale(o,r,6));
console.log('Träff, Fall, av/på och nollställning');
const par=skapaHare(T,{scen,K,modell,platser:[start,{x:4,z:0,hage},start],fro:71});
assert.equal(par.lista.length,2);
assert.notEqual(par.djur[0].ben.Kropp,par.djur[1].ben.Kropp);
const punkt=new T.Vector3(0,.013,.052);
par.djur[1].ben.Huvud.localToWorld(punkt);punkt.x+=1;
const huvud=par.strale(punkt,new T.Vector3(-1,0,0),2);
assert.equal(huvud.djur,par.lista[1]);assert.equal(huvud.del,'huvud');
par.traffad(huvud.djur);
assert.ok(!par.lista[0].dod && par.lista[1].dod);
console.log('Två egna skelett, huvudträff på andra haren');
