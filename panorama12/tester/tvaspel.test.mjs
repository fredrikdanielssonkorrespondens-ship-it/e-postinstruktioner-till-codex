// Fem fall i spelet för två: dubbelfall vid 4–4, ny match mitt i ett dödsfall, träff direkt efter låst skärm, gamla lägen och en stängd snabbkanal.
// Inget externt nät. Alla fem fallen körs även om ett misslyckas. Kör: node tester/tvaspel.test.mjs
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {EventEmitter} from 'node:events';
import {skapaNatspel} from '../js/nat/natspel.js';
import {skapaMottagare} from '../js/nat/lage.js';
import {peerVag} from '../js/nat/peervag.js';
globalThis.addEventListener=()=>{};
let fel=0;
async function prova(namn,fn){
 try{await fn();console.log('OK',namn)}
 catch(e){fel++;console.error('FEL',namn,e.message);if(!e.code)console.error(e.stack)}
}
function telefon(grupp=false){
 const P={x:0,y:0,z:0,fram:{x:0,y:0,z:-1},lever:true,halsa:100}, logg=[];
 let t=1;
 const n=skapaNatspel({val:{vag:'lokal',vard:true,rum:'byprov',grupp:false},nu:()=>t,
  spelare:{P,skada(h){if(P.skyddad||!P.lever)return;P.halsa=Math.max(0,P.halsa-h);P.lever=P.halsa>0}},
  soldater:{skapaStyrd:()=>({}),styr(){},slappStyrd(){},stallUpp:s=>s,lag:{lagg(){},taBort(){},nollstall(){}}},
  grupp:grupp?{ledare:P,nat:{narmast:(x,z)=>[x,z]},hojd:()=>0}:null,
  R:{S:{}},vapen:{T:{}},granater:{},K:{},vid(h){logg.push(h);if(h.typ==='nymatch'){P.lever=true;P.halsa=100}}});
 const D=n.duell, ta=n.vag.vid.besked, bild=()=>{t+=1/60;n.uppdatera(1/60)};
 bild();D.skot();bild();
 return {P,n,D,ta,bild,logg,sov:()=>{t+=4}};
}
await prova('1. Samtidiga huvudträffar vid 4–4',()=>{
 for(const del of ['huvud','kropp'])for(const extra of [-1,0,1,2,12]){
  const {P,n,D,ta,bild,logg}=telefon();
  try{
   for(let i=0;i<4;i++){D.minHalsa(0,false);D.borjatOm();D.minHalsa(100,true);D.skot()}
   D.hamtaHandelser();bild();
   ta({t:'st',m:1,l:5,d:4,h:100,a:1,s:0});
   if(extra<0)ta({t:'st',m:1,l:5,d:5,h:0,a:0,s:0}); // träff efter avgjord match ska ignoreras
   ta({t:'tr',m:1,l:D.liv,del});
   for(let i=0;i<extra;i++)bild();
   ta({t:'st',m:1,l:5,d:5,h:0,a:0,s:0});bild();bild();bild();
   const vinst=del==='kropp'||extra<0;
   assert.deepEqual(D.resultat,{jag:5,mot:vinst?4:5,vann:vinst?true:null});assert.equal(P.lever,vinst);
   assert.equal(P.halsa,extra<0?100:vinst?80:0);assert.equal(D.fas,'slut');
   assert.equal(logg.filter(h=>h.typ==='slut').at(-1).vann,vinst?true:null);
  }finally{n.stang()}
 }
});
await prova('2. Ny match mellan fall och nästa bildruta',()=>{
 const {P,n,D,ta,bild}=telefon();
 try{
  Object.assign(P,{lever:false,halsa:0});ta({t:'ny',m:2});ta({t:'ny',m:2});bild();bild();
  assert.equal(D.match,2);assert.equal(P.lever,true);assert.deepEqual(D.poang,{jag:0,mot:0});
  assert.equal(D.omstartKvar,-1);
  ta({t:'st',m:1,l:6,d:5,h:0,a:0,s:0});bild();assert.equal(D.fas,'spel');assert.equal(D.match,2);
 }finally{n.stang()}
});
await prova('3. Gruppträff mellan skärmlås och första bildruta',()=>{
 const {P,n,D,ta,sov}=telefon(true);
 try{
  n.medspelare(true);const skott={t:'gt',i:0,m:1,l:D.liv,h:20,v:1};
  ta(skott);assert.equal(P.halsa,80);sov();ta({...skott,v:2});assert.equal(P.halsa,80);
 }finally{n.stang()}
});
await prova('4. Sen kopia får inte hålla kvar eller återuppliva försvunnen figur',()=>{
 for(const tid of [2.95,3.8]){
  const m=skapaMottagare(),lage=i=>({t:i*50,seq:i,x:i,y:0,z:0,lever:true,riktning:0,stig:0,fart:0,omrade:'a'});
  for(let i=0;i<=12;i++){m.ta(lage(i),i*.05);m.lage(i*.05)}
  m.ta(lage(0),tid);assert.equal(m.lage(3.9)?.x,undefined);
  m.ta(lage(80),4);assert.equal(m.lage(4)?.x,80);
  m.nollstall();m.ta(lage(0),4.1);assert.equal(m.lage(4.1)?.x,0);
 }
});
await prova('5. Snabbkanal stängd efter lyckad öppning, säkra kanalen kvar',async()=>{
 const skickat=[],snabb=[],dc={readyState:'open',bufferedAmount:0,send:b=>snabb.push(b)};
 const c=Object.assign(new EventEmitter(),{open:true,peerConnection:{addEventListener(){},createDataChannel:()=>dc,getStats:async()=>new Map()},send:b=>skickat.push(b)});
 let peer;globalThis.BYPeer=class extends EventEmitter{constructor(){super();peer=this}destroy(){}};
 const hook=registerHooks({resolve(s,ctx,next){return s==='../vendor/peerjs.esm.js'?{shortCircuit:true,url:'data:text/javascript,export const Peer=globalThis.BYPeer'}:next(s,ctx)}});
 const v=peerVag({rum:'byprov',vard:true});
 try{
  v.starta();await new Promise(r=>setImmediate(r));peer.emit('open');peer.emit('connection',c);c.emit('open');
  const buf=Uint8Array.of(4,3,1,2).buffer;v.skicka(buf);assert.equal(snabb.length,1);
  await new Promise(r=>setTimeout(r,3100));  // första reservkontrollen avklarad
  dc.readyState='closed';dc.onclose?.();v.skicka(buf);
  assert.equal(skickat.at(-1)?.t,'d');assert.equal(skickat.at(-1)?.d,String.fromCharCode(4,3,1,2));
  // Gästens sida laddas om utan att den gamla förbindelsen först anmäler avbrott.
  const om=skapaMottagare(),ny={readyState:'open'};
  const c2=Object.assign(new EventEmitter(),{open:true,peerConnection:{...c.peerConnection,createDataChannel:()=>ny}});
  v.vid.lage=l=>{if(l.lage!=='ansluten')om.nollstall()};
  om.ta({t:160000,seq:3200,x:19},0);let mottagna=0;v.vid.data=()=>mottagna++;
  peer.emit('connection',c2);c2.emit('open');dc.onmessage({data:buf});ny.onmessage({data:buf});
  om.ta({t:0,seq:0,x:4},4);assert.equal(om.lage(4)?.x,4);assert.equal(mottagna,1);
 }finally{v.stang();hook.deregister();delete globalThis.BYPeer}
});
console.log('BY',5-fel,'av 5');process.exitCode=fel?1:0;
