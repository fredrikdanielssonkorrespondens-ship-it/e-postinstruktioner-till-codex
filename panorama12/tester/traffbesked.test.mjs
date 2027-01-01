// Träffbeskedet i spelet för två (ChatGPT:s granskning CG): markeringen visas bara när träffen skickas, och båda ser samma skott i reprisen.
// node tester/traffbesked.test.mjs
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import {skapaNatspel} from '../js/nat/natspel.js';
import {packaLage,PROTOKOLL} from '../js/nat/lage.js';
import {DELAR} from '../js/nat/duell.js';
import {traffRaknas} from '../js/traffregler.js';
const huvud=readFileSync(new URL('../js/huvud.js',import.meta.url),'utf8');
const kod=huvud.slice(huvud.indexOf('function vapenHandelse('),huvud.indexOf('function granatHandelse('));
const tom=()=>{};globalThis.addEventListener=tom;
let fel=0, antal=0;
function prov(namn,fn){
 antal++;const a=klient(),b=klient();
 try{fn(a,b);console.log('OK',namn)}
 catch(e){fel++;console.error('FEL',namn,e.message); if(!e.code)console.error(e.stack)}
 finally{a.n.stang();b.n.stang()}
}
function klient(){
 const P={x:0,y:0,z:0,oga:1.6,omrade:'a',fram:{x:0,y:0,z:-1},lever:true,halsa:100}, logg=[],ut=[],hud=[],vib=[];
 const vapen={id:'kar98k',T:{},D:{v0:800}};let t=1;
 const n=skapaNatspel({val:{vag:'lokal',vard:true,rum:'cg'+Math.random(),grupp:false},nu:()=>t,
  spelare:{P,skada(h,fran,kula){if(!P.lever||P.skyddad||(kula&&!traffRaknas(P,h,t,'spelare')))return;P.halsa=Math.max(0,P.halsa-h);P.lever=P.halsa>0}},
  soldater:{skapaStyrd:()=>({lever:true}),styr(){},styrdTraff:tom,slappStyrd:tom},
  R:{S:{stallning:'sta'}},vapen,granater:{},K:{},vid:h=>logg.push(h)});
 const ta=n.vag.vid.besked, bild=()=>{t+=1/60;n.uppdatera(1/60)};
 const s={egenKamrat:s=>!!s&&!!s.ilag&&s.sida===0,strecka:tom,sistaDel:null,streckVantar:null,natspel:n,ensamIgang:()=>false,knack:k=>vib.push(k),VIB:{traff:'träff'},skottvib:()=>'skott',
  hud:{traff:h=>hud.push(h)},vapen,traffaDjur:tom,skramDjur:tom,P,soldater:{hordSkott:tom},bil:null,kurir:null,skyddsbesked:tom};
 runInNewContext(kod,s);
 const skjut=(del='kropp')=>s.vapenHandelse('skott',{traff:del?{typ:'soldat',soldat:n.soldat,del,x:0,y:1,z:-15}:null,
   mynning:P,riktning:P.fram,langd:15,slut:{x:0,y:1,z:-15}});
 const status=(l=1,skydd=0)=>ta({t:'st',m:1,l,d:l-1,h:100,a:1,s:skydd});
 n.vag.skickaSakert=m=>ut.push(m);n.vag.satt('ansluten');
 n.vag.vid.data(packaLage(1,t,{x:0,y:0,z:-15,riktning:0,stig:0,stallning:'sta',omrade:'a',lever:true,fart:0,oga:1.6}));
 bild();n.duell.skot();bild();status();ut.length=0;
 return {P,n,status,bild,ta,ut,hud,vib,skjut,s,filmer:()=>logg.filter(h=>h.typ==='film').map(h=>h.film),
   skicka:b=>{bild();ut.splice(0).forEach(b.ta)}};
}
prov('Skydd vid omstart, äldre oskyddad bild',a=>{
 assert.equal(a.n.motspelare.skyddad,false);a.status(2,1);a.skjut('huvud');a.bild();
 assert(!a.ut.some(m=>m.t==='tr'));assert.deepEqual(a.hud,[]);assert.deepEqual(a.vib,['skott']);
});
prov('Motspelaren har redan fallit i senaste status',a=>{
 a.ta({t:'st',m:1,l:1,d:1,h:0,a:0,s:0});a.skjut();a.bild();
 assert(!a.ut.some(m=>m.t==='tr'));assert.deepEqual(a.vib,['skott']);assert.deepEqual(a.hud,[]);
});
prov('Skydd släppt, vanlig träff', (a,b)=>{
 a.status(1,1);a.status(1);a.skjut();a.skicka(b);b.bild();
 assert.deepEqual(a.hud,['traff']);assert.deepEqual(a.vib,['träff']);assert.equal(b.P.halsa,80);
});
prov('Ensam markering och miss utan nät',a=>{
 a.s.natspel=null;a.skjut('huvud');a.skjut(null);
 assert.deepEqual(a.hud,['huvud']);assert.deepEqual(a.vib,['träff','skott']);
});
for(const del of ['arm','huvud','ben','kropp'])prov('Samma träffdel i båda filmerna och i tr för '+del,(a,b)=>{
 b.P.halsa=20;a.skjut(del);a.bild();const tr=a.ut.find(m=>m.t==='tr'),fi=a.ut.find(m=>m.t==='fi');
 assert.equal(PROTOKOLL,36);assert.deepEqual(DELAR,['huvud','kropp','ben']);assert.equal(tr.del,del==='arm'?'kropp':del);
 a.ut.forEach(b.ta);b.bild();b.ut.forEach(a.ta);assert.equal(b.P.halsa,0);
 assert.deepEqual([DELAR[fi.d],a.filmer()[0].del,b.filmer()[0].del],[tr.del,tr.del,tr.del]);
});
for(const serie of [0,1])prov('Första skottet fällde, två filmer före bildruta '+serie,(a,b)=>{
 a.skjut('huvud');if(!serie)a.bild();a.skjut('ben');a.skicka(b);b.bild();b.bild();
 assert.equal(b.n.duell.dod,1);assert.equal(b.filmer().length,1);assert.equal(b.filmer()[0].n,1);
 assert.equal(b.ut.find(m=>m.t==='rp').n,1);
});
prov('Andra skottet fällde, båda före bildruta',(a,b)=>{
 a.skjut();a.bild();a.skjut('huvud');a.skicka(b);b.bild();
 assert.equal(b.filmer()[0].n,2);assert.equal(b.P.halsa,0);
});
prov('Första träffen gällde gammalt liv och ska inte lämna kvar en film',(a,b)=>{
 a.skjut('ben');a.bild();b.n.duell.borjatOm();b.n.duell.skot();a.status(2);a.skjut('huvud');a.skicka(b);b.bild();
 assert.equal(b.filmer()[0].n,2);
});
prov('Ingen återanvändning av tidigare film när nästa saknas',(a,b)=>{
 a.skjut();a.skicka(b);b.bild();assert.equal(b.P.halsa,80);
 b.ta({t:'tr',m:1,l:1,del:'huvud'});b.bild();assert.equal(b.P.halsa,0);assert.equal(b.filmer().length,0);
});
prov('Två täta kroppsträffar behåller befintlig spärr',(a,b)=>{
 a.skjut();a.bild();a.skjut();a.skicka(b);b.bild();assert.equal(b.P.halsa,80);assert.equal(b.filmer().length,0);
});
console.log(antal-fel,'av',antal,'godkända');process.exit(fel?1:0);
