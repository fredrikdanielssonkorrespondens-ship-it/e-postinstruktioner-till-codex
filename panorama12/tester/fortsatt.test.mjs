// Panorama 12 – man ska aldrig fastna när telefonen tappar bilden: start, intro, övning, spel, film, meny, karta och match för två (ChatGPT:s prov CR V1).
// Riktiga moduler och kodstycken från huvud.js. Styrd tid, falsk DOM, GL-status och nät.
// Ingen kontakt med servern. WebGL-provet med Three.js redovisas separat i CR_Fynd_V1.
import { readFileSync } from 'node:fs';
import { skapaBildvakt } from '../js/bildvakt.js';
import { skapaNyversion, filmarken } from '../js/nyversion.js';
const src = readFileSync(new URL('../js/huvud.js',import.meta.url),'utf8');
function del(a,b) { const i=src.indexOf(a), j=src.indexOf(b,i); if(i<0||j<0) throw Error(a); return src.slice(i,j); }
const koppling = del('// Laddar om sidan och minns','renderer.toneMapping =') +
 del('// Tar telefonen tillbaka grafikminnet','setInterval(() => grafik.kolla') +
 del('const BILDTEXT =','function menyval(') +
 del('const nyversion =','// ---------- spelets gång');
let antal=0, fel=0;
function ok(x,t){antal++; if(!x)fel++; console.log(x?'OK':'FEL',t);}
function prov(lage='spel',lagring=true,duell=false){
 const s={t:0,lost:false,om:0,bygg:0,fel:false,meny:lage==='meny',film:0};
 const $=n=>s[n]??={hidden:true,style:{}};
 const event=()=>{const typer={};return {addEventListener(n,f,c){let l=typer[n]??=[];c?l.unshift(f):l.push(f)},dispatchEvent(e){let klar=false;for(const f of typer[e.type]||[]){f({preventDefault(){s.avbruten=true},stopImmediatePropagation(){klar=true}});if(klar)break}}}};
 s.duk=event();
 const document={...event(),hidden:false,scripts:[{src:'spel.js?v=111111',textContent:''}],body:{appendChild(b){s.knapp=b}},createElement(){return {style:{}}}};
 const minne=new Map(),sessionStorage={getItem:k=>minne.get(k),setItem:(k,v)=>minne.set(k,v),removeItem:k=>minne.delete(k)};
 const noop=()=>{},hud={get menyOppen(){return s.meny},oppnaMeny(){s.meny=true},stangMeny(){s.meny=false}};
 const env={document,$,lage,sessionStorage,hud,hamtaLagring:()=>lagring?sessionStorage:null,location:{pathname:'/',reload(){s.om++}},
 setTimeout:(f,ms)=>{if(ms<100)f()},clearTimeout:noop,vakt:null,bildminne:null,renderer:{getContext:()=>({isContextLost:()=>s.lost})},
 varld:{aterskapa(){s.bygg++;if(s.fel)throw Error('prov')}},natspel:duell?{uppdatera:noop}:null,harBorjat:lage!=='start',
 ljud:{meny:noop,paus:noop},musik:{paus:noop},kartlist:{mat:noop},P:{omrade:'a'},forraMs:0,film:{avbryt(){s.film++}},
 oppnaMeny:()=>s.meny=true,skapaBildvakt:o=>skapaBildvakt({...o,nu:()=>s.t}),filmarken,skapaNyversion:o=>skapaNyversion({...o,nu:()=>s.t}),
 fetch:async()=>({ok:true,text:async()=>'<script src="spel.js?v=222222"></script>'}),console:{warn:noop}};
 Object.assign(s,Function(...Object.keys(env),koppling+';return {grafik,stangMeny,laddaOm,nyversion}')( ...Object.values(env)));
 s.bort=()=>{s.lost=true;s.duk.dispatchEvent(new Event('webglcontextlost'))};
 s.ater=(fel=false)=>{s.lost=fel;s.duk.dispatchEvent(new Event('webglcontextrestored'))};
 s.gom=b=>{document.hidden=b;document.dispatchEvent(new Event('visibilitychange'))};
 s.ga=n=>{for(let i=0;i<n;i++){s.t+=500;s.grafik.kolla(document.hidden)}};
 return s;
}
for(const [namn,lage] of Object.entries({start:'start',intro:'intro',ovning:'ovning',spel:'spel',film:'film',meny:'meny',karta:'spel',duell:'spel'})){
 const s=prov(lage,false,namn==='duell');s.bort();s.ga(9);
 ok(s.avbruten&&!s.om&&s.knapp&&!s.knapp.hidden,namn+' utan lagring har synlig reserv');
 s.ater();s.ater();s.ga(12);
 ok(s.bygg===1&&(!s.knapp||s.knapp.hidden)&&!s.om&&!s.grafik.saknas,namn+' sen dubbel återkomst bygger en gång');
 if(namn==='film')ok(s.film===1,'avbryt film');
}
{const s=prov();s.bort();s.ater(true);ok(s.grafik.saknas&&!s.bygg,'för tidig återkomst');s.ater();s.stangMeny();ok(!s.meny&&s.bygg===1,'fortsätt efter riktig återkomst')}
{const s=prov();s.bort();s.ga(5);s.bort();s.ga(3);ok(s.om===1&&s.grafik.tappad===1,'dubbelförlust skjuter inte upp omladdning');s.bort();s.ga(10);ok(s.om===1,'bara en omladdning')}
{const s=prov();s.gom(true);s.bort();s.ga(300);s.ater();ok(!s.om&&!s.bygg,'vänta med återbygge i bakgrunden');s.gom(false);ok(s.bygg===1&&!s.grafik.saknas,'synlig igen')}
{const s=prov();s.bort();s.ga(6);s.gom(true);s.t+=5e5;s.gom(false);s.ga(1);ok(!s.om,'appbyte utan timer ger ny frist');s.ater()}
{const s=prov();s.bort();s.lost=false;s.ga(3);ok(s.bygg===1&&!s.grafik.saknas,'saknad signal men giltig kontext')}
{const s=prov();s.bort();s.fel=true;try{s.ater()}catch{}ok(s.grafik.saknas&&s.knapp&&!s.knapp.hidden,'misslyckat återbygge har utväg');s.knapp?.onclick();ok(s.om===1,'manuellt efter fel')}
{const s=prov('spel',true,true);s.bort();s.ga(10);s.stangMeny();ok(!s.om&&s.knapp,'duell avslutas inte automatiskt');s.ater();s.stangMeny();ok(!s.om&&!s.meny,'duell fortsätter')}
{const s=prov('start');s.laddaOm('ny');s.laddaOm('bild');ok(s.om===1,'samtidiga beställningar')}
for(const lage of ['start','meny']){const s=prov(lage);s.nyversion.gom();s.t+=200000;await s.nyversion.visa();ok(s.om===(lage==='start'?1:0),'ny version i '+lage)}
{const s=prov('start');s.nyversion.gom();s.t+=200000;const p=s.nyversion.visa();s.gom(true);await p;ok(!s.om,'sidan dold medan versionssvar väntar')}
{const s=prov('start');s.bort();s.nyversion.gom();s.t+=200000;await s.nyversion.visa();ok(!s.om,'ingen versionsomladdning mitt i bildförlust')}
{let t=0;const n=skapaNyversion({mina:'spel.js?v=aaaaaa',nu:()=>t,hamta:async()=>'<script src="login.js?v=112233"></script>'});n.gom();t=70000;ok(!await n.visa(),'främmande versionsmärkt sida')}
console.log(antal-fel+'/'+antal);process.exitCode=Number(!!fel);
