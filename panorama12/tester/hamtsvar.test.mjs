// Hämtningen av banorna: avbrott mitt i, olika svar från servern, och att startbilden läses innan filen släpps. Skrivet av ChatGPT (CO V1).   node tester/hamtsvar.test.mjs
import {readFileSync as read,writeFileSync as write,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {packa3,nyNyckel,hamtaOppna} from '../js/paket.js';
import {deflateRawSync} from 'node:zlib';
const n=nyNyckel(),f=(namn,l=512)=>({namn,typ:'image/png',data:new Uint8Array(l).fill(17)});
const namn=['bilder/titel.webp','bilder/bankort/husbro.webp',...['sta','kna','ligg','springer'].map(x=>'bilder/symboler/symbol_'+x+'.png'),'bilder/symboler/figurer.webp',...['a','b','c'].map(x=>'bilder/symboler/portratt_'+x+'.webp')];
const start=await packa3(namn.map(x=>f(x)),n),spel=await packa3([f('a'),f('b',2150000)],n);
const dir=mkdtempSync(join(tmpdir(),'co-')),fetch0=globalThis.fetch,över=ArrayBuffer.prototype.transfer;
let fel=0,alla=0;
function prov(n,v){console.log(v?'OK':'FEL',n);alla++;if(!v)fel++}
try{
 write(join(dir,'package.json'),'{"type":"module"}');
 for(const fil of ['egenlank','paket','modellklam'])write(join(dir,fil+'.js'),read(new URL('../js/'+fil+'.js',import.meta.url)));
 write(join(dir,'bana.js'),'export const lasBana=()=>null,spelbana=()=>null,banfiler=n=>n;');
 write(join(dir,'ensam.js'),'export const forvalEnsam=()=>null;');
 for(const med of [true,false]){
  if(!med)delete ArrayBuffer.prototype.transfer;
  const stil=new Map();
  globalThis.document={baseURI:'https://test.invalid/',documentElement:{style:{setProperty:(k,v)=>stil.set(k,v)}}};
  globalThis.location={hash:'#'+n};
  globalThis.P12FILER={start:['titel',start.length],paket:['spel',spel.length]};
  globalThis.fetch=async url=>new Response(url.endsWith('/titel')?start:spel);
  await import(pathToFileURL(join(dir,'egenlank.js')).href+'?med='+med);
  const a=globalThis.P12PAKET;await a.redo;
  for(let i=0;i<100 && !a.karta.has(namn[0]);i++)await new Promise(r=>setTimeout(r,5));
  const ok=stil.size===10 && stil.get('--symSta')?.includes('data:image/png;base64,') &&
    stil.get('--kort_husbro')?.includes(a.karta.get(namn[1])) && stil.get('--titel')?.includes(a.karta.get(namn[0]));
  prov('start med transfer '+med+', CSS '+stil.size+'/10',ok);
  prov('Blob läsbar '+med,(await (await fetch0(a.karta.get(namn[0]))).arrayBuffer()).byteLength===512);
  for(const k of [...a.karta.keys()])a.slapp(k);
 }
}finally{
 if(över)Object.defineProperty(ArrayBuffer.prototype,'transfer',{value:över,writable:true,configurable:true});
 globalThis.fetch=fetch0;rmSync(dir,{recursive:true,force:true});
}
const a=1000088,b=spel.length-1;
for(const [rubrik,rad,väntat] of [
 ['normalt','bytes '+a+'-'+b+'/'+spel.length,2],
 ['versaler','Bytes '+a+'-'+b+'/'+spel.length,2],
 ['okänd total','bytes '+a+'-'+b+'/*',2],
 ['kort del','bytes '+a+'-'+(a+199)+'/'+spel.length,3],
 ['416',null,3],['200',null,2],
 ['fel början','bytes 7-'+b+'/'+spel.length,0],
 ['fel längd','bytes '+a+'-'+b+'/'+b,0],
 ['fel slut','bytes '+a+'-'+spel.length+'/*',0]]){
 let anrop=0,ut=[],kod='',cache='',rätt=true;
 const fetch=async(url,o)=>{
  anrop++;
  if(anrop===1)return new Response(spel.slice(0,a+47));
  if(anrop===2 || (rubrik==="416" && o.headers?.Range)){
   cache=o.cache;
   rätt=o.headers?.Range==='bytes='+a+'-';
   if(rubrik==='416')return new Response(null,{status:416});
   if(rad)return new Response(spel.slice(a,rubrik==='kort del'?a+200:undefined),{status:206,headers:{'Content-Range':rad}});
  }
  if(anrop===3)rätt &&= !o.headers?.Range;
  return new Response(spel);
 };
 try{await hamtaOppna('x',spel.length,n,undefined,{fetch,vanta:async()=>{},fil:(k,g)=>ut.push(k+g.data.length)})}catch(e){kod=e.kod||String(e)}
 prov(rubrik+' '+anrop+' '+kod,rätt && (väntat ? !kod && anrop===väntat && ut.join()==='a512,b2150000':kod==='fel-fil' && ut.join()==='a512'));
 if(rubrik==='normalt')prov('Range förbigår HTTP-cache',cache==='no-store');
}
const z=await packa3([f('deflate',100000)],n,x=>deflateRawSync(x));
const ds=globalThis.DecompressionStream;
try{
 for(const val of [ds,undefined,class{constructor(){throw Error('saknas')}}]){
  globalThis.DecompressionStream=val;
  const m=await hamtaOppna('x',z.length,n,undefined,{fetch:async()=>new Response(z)});
  prov('deflate '+(val===ds?'inbyggd':val?'kastar':'saknas'),m.get('deflate').data.every(x=>x===17)&&m.get('deflate').data.length===100000);
 }
}finally{globalThis.DecompressionStream=ds}
console.log((alla-fel)+'/'+alla);process.exitCode=fel?1:0;
