// Städning mellan strider: stängda nätvägar, raderad låt, avbruten bildläsning och ljudslingor som inte startar. node tester/stadning.test.mjs
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import {grund} from '../js/nat/vag.js';
const las = f => readFileSync('js/'+f+'.js','utf8');
const del = (s,a,b) => {
  const i=s.indexOf(a), j=s.indexOf(b,i+1); assert(i>=0 && j>i, 'Fel bas '+a); return s.slice(i,j);
};
const tom=()=>{}, tio=Array.from({length:10},(_,i)=>i);
let fel=0, antal=0;
async function prov(n,f) {
  antal++;
  try {await f(); console.log('OK',n)}
  catch(e) {fel++; console.log('FEL',n,e.message)}
}
function event() {
  const l = new Map();
  return {
    addEventListener(k,f){if(!l.has(k))l.set(k,new Set); l.get(k).add(f)},
    removeEventListener(k,f){l.get(k)?.delete(f)},
    signal(k){l.get(k)?.forEach(f=>f())},
    antal(){return Array.from(l.values()).reduce((a,s)=>a+s.size,0)}
  };
}
// Fristående test av vägarnas livstid. Ersätt importen med ett väntande löfte.
function nat() {
  const win=event(), document=event(), intervall=new Set(), peers=new Set(), kanaler=new Set();
  class Peer {constructor(){peers.add(this)} on(){} destroy(){this.destroyed=true;peers.delete(this)}}
  class BroadcastChannel {constructor(){kanaler.add(this)} postMessage(){} close(){kanaler.delete(this)}}
  const env={grund,document,...win,BroadcastChannel,performance,
    setInterval(f){intervall.add(f);return f},clearInterval(f){intervall.delete(f)},clearTimeout,
    hamta:()=>Promise.resolve({Peer})};
  // Isolerade källor. Ingen hämtning över nätet.
  const peer=las('nat/peervag').replace("import { grund } from './vag.js';",'')
    .replace("import('../vendor/peerjs.esm.js')",'hamta()').replace('export function peerVag','function peerVag');
  const lokal=del(las('nat/vag'),'export function lokalVag','// Gör en väg').replace('export ','');
  const vag=runInNewContext(peer+'\n'+lokal+'\n;({peerVag,lokalVag})',env);
  return {...vag,win,document,intervall,peers,kanaler};
}
for(const typ of ['peerVag','lokalVag'])await prov('1 '+typ+' stängd tio gånger',async()=>{
  const n=nat(), gamla=[];
  for(const i of tio){
    const v=n[typ]({rum:'ce',vard:true}); v.starta(); await Promise.resolve();
    gamla.push(v); v.stang();
  }
  assert.equal(n.intervall.size+n.kanaler.size+n.peers.size,0);
  const a=n.win.antal()+n.document.antal();
  n.win.signal('offline'); const b=gamla.filter(v=>v.logg.some(x=>x[1].includes('tappade nätet'))).length;
  console.log(typ,'kvarvarande lyssnare',a,'gamla vägar som reagerar på offline',b);
  assert.equal(a,0); assert.equal(b,0);
});
await prov('2 Försök igen medan importen väntar',async()=>{
  const n=nat(), v=n.peerVag({rum:'ce',vard:true}); v.starta();
  for(const i of tio)v.omstart();
  await Promise.resolve(); const fore=n.peers.size; v.stang();
  console.log('Peer före/efter stängning',fore,n.peers.size);
  assert.equal(fore,1); assert.equal(n.peers.size,0);
});
await prov('Kontroll av aktiv anslutning och återstart',async()=>{
  const n=nat(), v=n.peerVag({rum:'ce',vard:true}); v.starta();
  await Promise.resolve(); n.win.signal('offline');
  assert(v.logg.some(x=>x[1].includes('tappade nätet')));
  for(const i of tio)v.omstart(); assert.equal(n.peers.size,1);
  assert.equal(n.win.antal()+n.document.antal(),3); v.stang();
  const w=n.peerVag({rum:'ce',vard:true});w.starta();w.stang();
  await Promise.resolve(); assert.equal(n.peers.size+n.intervall.size,0);
});
function blobbar() {
  let nr=0; const urls=new Set();
  const URL={createObjectURL(){const u='blob:prov'+ ++nr;urls.add(u);return u},revokeObjectURL(u){urls.delete(u)}};
  return {urls,URL};
}
await prov('3 Ta bort aktiv egen låt',async()=>{
  const {urls,URL}=blobbar(), fil=event(); let el,lista=[];
  class Audio { constructor(){el=this} addEventListener(){} play(){return Promise.resolve()}
    pause(){} removeAttribute(k){if(k==='src')this.src=''} load(){this.laddad=this.src} }
  const musik=runInNewContext(las('musik').replaceAll('export ','')+'\n;skapaMusik',
    {URL,Audio,document:{createElement:()=>({dataset:{},append:tom,setAttribute:tom})}});
  const m=musik({lista:{replaceChildren:tom},fil,svar:{},lagevalen:[],ljud:{},lagring:{
    alla:async()=>lista.slice(),bort:async id=>{lista=lista.filter(x=>x.id!==id)}
  }});
  let kvar=0;
  for(const i of tio) {
    const id=i+1;lista=[{id,namn:'Prov',fil:{}}];await m.visa();await m.val('spela-'+id);
    assert.equal(urls.size,1);assert(m.spelar);const src=el.src;
    m.paus(true);m.paus(false);await m.val('bort-'+id);assert.equal(el.src,src);
    await m.val('bort-'+id);assert(!m.spelar);assert.equal(lista.length,0);
    if(urls.size||el.src)kvar++;
  }
  console.log('Raderingar med kvarvarande källa',kvar,'av 10, URL kvar på slutet',urls.size);
  assert.equal(kvar,0);assert.equal(fil.antal(),1);
});
// Varje bild har ny källa. Kör skapaBildpack.gor och räkna allokeringar samt
// explicit återlämning. WebGL och Worker är bokförande ersättare.
function bildprov(fel) {
  const {urls,URL}=blobbar(), arbetare=new Set(), bilder=new Set(), ramar=new Set();
  let nr=0,reset=0;
  class Worker {
    constructor(){if(++nr===2)throw Error('andra arbetaren nekades');arbetare.add(this)}
    terminate(){arbetare.delete(this)}
  }
  const gl={texStorage2D:tom,getExtension:()=>true,getError:()=>0,
    createTexture(){const t={};bilder.add(t);return t},deleteTexture(t){bilder.delete(t)},
    createFramebuffer(){const f={};ramar.add(f);return f},deleteFramebuffer(f){ramar.delete(f)},
    bindTexture:tom,pixelStorei:tom,texImage2D(){if(fel)throw Error('bilden är inte läsbar')},
    bindFramebuffer:tom,framebufferTexture2D:tom,checkFramebufferStatus:()=>1,FRAMEBUFFER_COMPLETE:1,readPixels:tom};
  class ImageBitmap{width=8;height=8}
  const kopia={copy:tom};
  class CompressedTexture{clone(){return {offset:kopia,center:kopia,repeat:kopia,matrix:kopia}}}
  const skapa=runInNewContext(las('bildpack').replaceAll('export ','')+'\n;skapaBildpack',
    {ImageBitmap,performance,URL,Worker,Blob,navigator:{hardwareConcurrency:4},console:{warn:tom},setTimeout,clearTimeout});
  const p=skapa({CompressedTexture},{getContext:()=>gl,resetState:()=>reset++},{minst:1,prov:()=>true});
  return {p,bilder,ramar,urls,arbetare,reset:()=>reset,t:()=>({isTexture:true,source:{},image:new ImageBitmap(),minFilter:1})};
}
await prov('4 Misslyckad bildläsning',async()=>{
  const b=bildprov(true);for(const i of tio){const t=b.t();assert.equal(await b.p.gor(t),t)}
  b.p.stang();assert.equal(b.p.stat.fel,10);
  console.log('Texturer och ramar utan delete, nollställningar',b.bilder.size,b.ramar.size,b.reset());
  assert.equal(b.bilder.size+b.ramar.size,0);assert.equal(b.reset(),10);
});
await prov('5 Andra arbetaren kan inte skapas',async()=>{
  const b=bildprov(false);for(const i of tio){const t=b.t();assert.notEqual(await b.p.gor(t),t)}
  b.p.stang();assert.equal(b.p.stat.bilder,10);assert.equal(b.bilder.size+b.ramar.size,0);
  console.log('Arbetare utan terminate och Blob-adresser kvar',b.arbetare.size,b.urls.size);
  assert.equal(b.arbetare.size+b.urls.size,0);
});
// Anropa spelets funktioner direkt med två låtsaskällor. Inga ljud eller låtar läses in.
function ljudprov(motor) {
  const aktiv=new Set(), b={duration:8}, c={value:0,setTargetAtTime:tom};let nr=0,fel=true;
  const nod=()=>({gain:{...c},Q:c,frequency:c,pan:c,playbackRate:c,connect:tom});
  const ctx={currentTime:0,createGain:nod,createStereoPanner:nod,createBiquadFilter:nod,
    createBufferSource(){return {...nod(),start(){if(++nr%2===0&&fel)throw Error('andra källan nekades'); aktiv.add(this)},
      stop(){if(!aktiv.delete(this))throw Error('ej startad')}}}};
  const s=las('ljud'), kod=motor?del(s,'  S.motor =','  S.bil =')+'\n;()=>S.motor({},1,0)':
    del(s,'  function startaSlingor()','  function stallSlingor()')+'\n;startaSlingor';
  const kor=runInNewContext(kod,{ctx,allt:{},upplast:true,S:{},motorer:{},plats:()=>({niva:1,pan:0}),utanSkarv:x=>x,
    buf:{vind:b,lastbil_tomgang:b,lastbil_last:b},breda:new Set(['vind']),SLINGOR:{vind:{fil:'vind',fran:0,till:5}},
    slingor:{},mal:()=>1});
  return {kor,aktiv,redo(){fel=false}};
}
for(const motor of [true,false])await prov('6 Delstart '+(motor?'fordon':'bakgrund'),()=>{
  const b=ljudprov(motor);for(const i of tio)b.kor();
  const kvar=b.aktiv.size;b.redo();for(const i of tio)b.kor();
  console.log('Aktiva efter tio fel, sedan efter tio lyckade anrop',kvar,b.aktiv.size);
  assert.equal(kvar,0);assert.equal(b.aktiv.size,2);
});
console.log(fel ? `STÄDNING: ${fel} FEL av ${antal}` : `STÄDNING: alla ${antal} prov godkända`); process.exit(fel ? 1 : 0);
