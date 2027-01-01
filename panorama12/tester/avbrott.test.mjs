// Avbrott på telefonen: nekad lagring, tappad grafik, appbyte med fingret kvar, träff precis före en paus, gyrot efter en paus och egen musik när sidan göms.
// Kör: node tester/avbrott.test.mjs   (Spelstudions prov CA. Läser funktionerna direkt ur källan, så markörtexterna i del(...) måste finnas kvar.)
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import {minnesvakt,farBytaBana} from '../js/bana.js';
import {forvalEnsam,lasSpelval,sparaSpelval} from '../js/ensam.js';
import {skapaRorelse} from '../js/styrning.js';
import {skapaMusik} from '../js/musik.js';
import {skapaDuell} from '../js/nat/duell.js';
import {skapaGyrolov} from '../js/gyrolov.js';
import {skapaAxel} from '../js/stadga.js';
import {I} from '../js/installningar.js';
import {skapaBildvakt} from '../js/bildvakt.js';
const las = fil => readFileSync(new URL('../js/'+fil+'.js', import.meta.url),'utf8');
const huvud = las('huvud');
function del(kod,a,b) {
  const i=kod.indexOf(a), j=kod.indexOf(b,i+1);
  assert(i>=0 && j>i, 'Fel bas vid '+a);
  return kod.slice(i,j);
}
const tom=()=>{};
let fel=0;
async function prov(namn,fn) {
  try { await fn(); console.log('OK',namn); }
  catch(e) { ++fel; console.error('FEL',namn,e.message); }
}
function spel(musik={paus:tom}) {
  const h={}, lista={}, lyssna=(namn,fn,fore)=>{const l=(lista[namn]??=[]);fore?l.unshift(fn):l.push(fn);h[namn]=(e={})=>{let stopp=false;const E={preventDefault:tom,...e,stopImmediatePropagation(){stopp=true}};for(const f of l){f(E);if(stopp)break}}};
  const fot={textContent:''};
  const s={fot,skapaBildvakt,bildminne:null,latt:0,bildpack:{},BY:false,laddaOm:v=>s.omladdat=v,omladdning:false,byggfel:false,reserv:null,film:null,console:{warn:tom},erbjudOm:t=>s.knapp=t,hamtaLagring:()=>null,senasteFel:'',setInterval:tom,borta:false,Event:class{constructor(t){this.type=t}},
    renderer:{getContext:()=>({isContextLost:()=>s.borta})},nyversion:{gom:tom,visa:tom},
    document:{hidden:false,addEventListener:lyssna}, $:()=>Object.assign(fot,{addEventListener:lyssna,dispatchEvent:e=>h[e.type](e)}),
    lage:'spel',vakt:null,filmKo:false,natspel:null,ljud:{paus:tom,meny:tom,S:{knapp:tom}},musik,
    vapen:{T:{ads:0}},stallknappar:{stang:tom},spak:{slapp:tom},hud:{oppnaMeny:i=>{fot.textContent=i.fot;s.hud.menyOppen=true},stangMeny:()=>{s.hud.menyOppen=false},menyOppen:false},
    kartlist:{mat:tom},P:{omrade:'t'},R:skapaRorelse(),VERSION:'prov',laddare:{fel:[]},
    flyt:{matt:()=>false,steg:tom},sving:{avbryt:tom},hornSlut:tom,andasUt:tom,nere:new Set(),pekare:new Map(),
    varld:{aterskapa:()=>s.ater++},ater:0,steg:dt=>s.tid+=dt,tid:0,requestAnimationFrame:tom,
    forraMs:0,redo:true,provStyrd:false,rita:()=>s.bilder++,bilder:0,kamratmarken:tom,streckbild:tom,
    fpsJamn:30,trogT:0,snabbT:0,skalning:1,fpsT:1,I:{visaFps:false},performance:{now:()=>1000},
    gom:ja=>{s.document.hidden=ja;h.visibilitychange()},h
  };
  runInNewContext([
    del(huvud,'const tappadNu =','// Gemensam färgton'),
    del(huvud,'function oppnaMeny(del)','function menyval('),
    del(huvud,"document.addEventListener('visibilitychange',","// ---------- spelets gång"),
    del(huvud,'function bild(ms)','requestAnimationFrame(ms =>')
  ].join('\n'),s);
  return s;
}
await prov('1 Nekad lagring',()=>{
  const namn=['sessionStorage','localStorage'], spar=namn.map(n=>Object.getOwnPropertyDescriptor(globalThis,n));
  try {
    for(const n of namn) Object.defineProperty(globalThis,n,{configurable:true,get(){throw new DOMException(n,'SecurityError')}});
    assert.equal(forvalEnsam({hash:'#rum=x',search:''}),null);
    assert.equal(lasSpelval(),null); sparaSpelval(null);
    const v=minnesvakt('x'); v.framme(); v.borta(); assert.equal(v.steg,0); assert.equal(farBytaBana(),true);
  } finally {namn.forEach((n,i)=>spar[i]?Object.defineProperty(globalThis,n,spar[i]):delete globalThis[n])}
});
await prov('2 Grafikbortfall och återkomst, 30 Hz',()=>{
  const s=spel(); s.borta=true; s.h.webglcontextlost({preventDefault:tom});
  for(let i=1;i<=30;i++)s.bild(i*1000/30);
  assert.equal(s.bilder,0); assert.equal(s.tid,0); assert.equal(s.lage,'meny');
  assert(/försvann/.test(s.fot.textContent)); s.stangMeny(); assert.equal(s.lage,'meny'); assert.equal(s.omladdat,undefined);
  s.borta=false; s.h.webglcontextrestored(); s.h.webglcontextrestored(); assert.equal(s.ater,1); assert(/tillbaka/.test(s.fot.textContent)); s.stangMeny(); assert.equal(s.lage,'spel');
  for(let i=1;i<=30;i++)s.bild(1000+i*1000/30);
  assert.equal(s.bilder,30); assert(Math.abs(s.tid-1)<1e-8);
});
await prov('2b Bilden kom tillbaka men ingen sade till: Fortsätt fungerar ändå',()=>{
  const s=spel(); s.borta=true; s.h.webglcontextlost({preventDefault:tom}); s.borta=false; s.stangMeny();
  assert.equal(s.lage,'spel'); assert.equal(s.ater,1);
});
await prov('3 Kanttryck utan avslutshändelse',()=>{
  const s=spel(); s.pekare.set(7,{}); s.R.ner(7,2,100,0,1); assert.equal(s.R.S.sida,1);
  s.gom(true); s.gom(false); s.stangMeny();
  assert.equal(s.R.S.sida,0); assert.equal(s.R.fingrar,0); assert.equal(s.pekare.size,0);
  s.R.ner(8,2,100,6,-1); assert.equal(s.R.S.sida,-1); s.R.upp(8,7);assert.equal(s.R.S.sida,0);
});
// Meddelanden och bildsteg ur nätkoden. Bildsteget slutar före utgående trafik.
// Spelardubbeln följer P.skyddad och använder dödlig respektive lindrig provskada.
await prov('4 Träff före paus vid 4–4',()=>{
  const kod=las('nat/natspel');
  const delar=[
    del(kod,'vag.vid.besked =','vag.vid.lage ='),
    del(kod,'function handelse(h)','// Bara vid överlapp'),
    del(kod,'function uppdatera(dt, spelar = true)','const ut = D.hamtaUt()')+'}'
  ].join('\n');
  for(const sek of [5,6,300])for(const fall of ['före','efter','kropp','bytt liv','meny']){
    const D=skapaDuell(), P={lever:true,halsa:100}, logg=[];
    let t=1;
    const s={P,D,vag:{vid:{}},nu:()=>t,forraT:0,ansluten:()=>true,igang:true,G:null,filmIn:null,
      versionsfel:'',banfel:'',minTraff:-99,vid:h=>logg.push(h),traffskada:d=>d==='huvud'?100:20,
      spelare:{skada:h=>{if(!P.skyddad&&P.lever){P.halsa-=h;P.lever=P.halsa>0}}}};
    runInNewContext(delar,s);
    const ta=s.vag.vid.besked,bild=(pa=true)=>{t+=1/30;s.uppdatera(1/30,pa)};
    bild();for(let i=0;i<4;i++){D.minHalsa(0,false);D.borjatOm();D.skot()}
    D.hamtaHandelser();bild();ta({t:'st',m:1,l:5,d:4,h:100,a:1,s:0});assert(!P.skyddad);
    const traff={t:'tr',m:1,l:D.liv,del:fall==='kropp'?'kropp':'huvud'};
    if(fall!=='efter')ta(traff);
    if(fall==='bytt liv')D.bytKropp();
    if(fall==='meny')bild(false);
    t+=sek;
    if(fall==='efter')ta(traff);
    ta({t:'st',m:1,l:5,d:5,h:0,a:0,s:0});bild();bild();bild();
    const dod=fall==='före'||fall==='meny';
    assert.deepEqual(D.resultat,{jag:5,mot:dod?5:4,vann:dod?null:true},fall+' '+sek+' s '+JSON.stringify(D.resultat));
    assert.equal(P.halsa,dod?0:fall==='kropp'?80:100);
    assert(P.skyddad);assert.equal(logg.filter(h=>h.typ==='slut').at(-1).vann,dod?null:true);
  }
});
// Upprätt telefon, endast rotation runt lodlinjen. Spelets egen axel vid 1×.
function blickprov() {
  let tid=10,rotera;
  class Vector3 {
    set(x,y,z){Object.assign(this,{x,y,z});return this}
    applyQuaternion(q){const c=Math.cos(q.a),s=Math.sin(q.a),{x,z}=this;return this.set(c*x+s*z,this.y,c*z-s*x)}
  }
  class Euler{set(b,a){this.a=a}}
  class Quaternion{setFromEuler(e){this.a=e.a;return this} multiply(){return this}setFromAxisAngle(){return this}}
  const s={I,performance:{now:()=>tid},provFranEvent:e=>e,rullning:()=>0,skarmGrader:()=>0,
    lyssnaSkarm:f=>rotera=f,addEventListener:tom,skapaAxel,
    skapaGyrolov:()=>skapaGyrolov({global:{isSecureContext:true,DeviceOrientationEvent:{requestPermission:async()=>'denied'}},vanta:async ms=>{tid+=ms},nu:()=>tid})};
  s.window=s;
  runInNewContext(las('blick').replace(/^import .*$/gm,'').replace(/^export /gm,''),s);
  const b=s.skapaBlick({Vector3,Euler,Quaternion});
  return {b,vrid:()=>rotera(),mat(alpha,ms){tid+=ms;b.vidProv({alpha,beta:90,gamma:0,timeStamp:tid});return b.uppdatera(1/30).yaw}};
}
for(const sek of [5,300])await prov('5 Gyro före första bild efter '+sek+' s',()=>{
  const {b,mat}=blickprov();b.B.harFragat=b.B.gyro=true;
  mat(0,33);mat(0,33);const fore=mat(10,33);
  assert(Math.abs(fore)>0.1); const efter=mat(100,sek*1000);
  assert(Math.abs(efter-fore)<1e-6,'hopp '+Math.round((efter-fore)*180/Math.PI)+'°');
  assert(Math.abs(mat(110,33)-efter)>0.1);
});
await prov('6 Egen musik vid gömd sida',async()=>{
  let start=0,stopp=0,avvisa;
  globalThis.Audio=class {addEventListener(){} play(){return ++start===1?new Promise((_,fel)=>avvisa=fel):Promise.resolve()} pause(){stopp++;avvisa(new DOMException('paus','AbortError'))}};
  globalThis.document={createElement:()=>({dataset:{},append:tom,setAttribute:tom})};
  const m=skapaMusik({lista:{replaceChildren:tom},fil:{addEventListener:tom},svar:{},lagevalen:[],ljud:{},
    lagring:{alla:async()=>[{id:1,namn:'Test',fil:new Blob()}]}});
  await m.visa();await m.val('spela-1');assert.equal(start,1);
  const s=spel(m);s.gom(true);assert.equal(stopp,1);await Promise.resolve();assert(m.spelar);s.gom(false);assert.equal(start,2);
  await m.val('spela-1');s.gom(true);s.gom(false);assert.equal(start,2);
});
await prov('Kontroll • minnesvakt och bytesgräns',()=>{
  function lager(){const m=new Map();return {getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}}
  const a=lager(),b=lager(),ny=()=>minnesvakt('x',a,b);
  ny().framme();const v=ny();assert.equal(v.steg,1);v.framme();v.borta();assert.equal(ny().steg,1);
  ny().framme();assert.equal(ny().steg,2);
  assert.deepEqual([0,5,10,60001].map(t=>farBytaBana(a,t)),[true,true,false,true]);
});
await prov('Kontroll • nekat gyrolov, finger och skärmbyte',async()=>{
  const {b,mat,vrid}=blickprov();
  assert.equal(await b.fragaOmGyro(),'telefon-nej'); assert(!b.B.gyro); b.finger(30,0,.01);assert(Math.abs(b.uppdatera(.033).yaw)>0);
  b.lyssna(); b.B.gyro=true;mat(0,33); const fore=mat(10,33);vrid();assert(Math.abs(mat(100,33)-fore)<1e-6);
});
await prov('Kontroll • sent slutläge når båda efter 5, 6 och 300 s',()=>{
  for(const sek of [5,6,300]){
    let t=1;const duell=()=>skapaDuell({nu:()=>t}),a=duell(),b=duell();
    const byt=(x,y)=>{x.steg(.033);for(const m of x.hamtaUt())y.tagEmot(m)};
    for(let i=0;i<4;i++){for(const x of [a,b]){x.minHalsa(0,false);x.borjatOm()}byt(a,b);byt(b,a)}
    a.spelarNu(true);b.spelarNu(true);a.minHalsa(0,false); b.minHalsa(0,false);
    a.spelarNu(false); a.ansluten(false);b.ansluten(false);
    // Endast b går vidare under pausen. Inga paket levereras förrän båda åter har kontakt.
    for(let i=0;i<sek*30;i++){t+=1000/30;b.steg(1/30);b.hamtaUt()}
    a.ansluten(true); b.ansluten(true);byt(a,b);byt(b,a);
    for(const x of [a,b]){assert.equal(x.fas,'slut');assert.deepEqual(x.resultat,{jag:5,mot:5,vann:null})}
    a.nyMatch();byt(a,b);for(const x of [a,b]){assert.equal(x.match,2);assert.deepEqual(x.poang,{jag:0,mot:0})}
  }
});
console.log(fel ? 'AVBROTT: '+fel+' fel' : 'AVBROTT: alla prov godkända'); process.exitCode=fel?1:0;
