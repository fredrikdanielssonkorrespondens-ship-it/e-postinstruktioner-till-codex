// Prov av det låsta paketet. Körs med: node tester/paket.test.mjs
import { packa, oppna, hamta, nyNyckel, nyckelUrLank, giltigNyckel, skapaDelar, blasUpp } from '../js/paket.js';
import { deflateRawSync, constants } from 'node:zlib';

let fel = 0, antal = 0; const ok = (v, text) => { antal++; if (!v) { fel++; console.log('FEL:', text); } };
const kodAv = async f => { try { await f(); return 'inget fel'; } catch (e) { return e.kod || String(e); } }, lika = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const slump = n => { const u = new Uint8Array(n); for (let i = 0; i < n; i += 65536) crypto.getRandomValues(u.subarray(i, Math.min(n, i + 65536))); return u; };
const nyckel = nyNyckel(), filer = [{ namn: 'modeller/a.glb', typ: 'model/gltf-binary', data: slump(300001) }, { namn: 'ljud/å ä ö.mp3', typ: 'audio/mpeg', data: slump(77) }, { namn: 'tom.json', typ: 'application/json', data: new Uint8Array(0) }];
ok(giltigNyckel(nyckel) && nyNyckel() !== nyckel, 'nyckeln har rätt form och är ny varje gång');

const last = await packa(filer, nyckel), m = await oppna(last, nyckel);
ok(m.size === 3 && filer.every(f => lika(m.get(f.namn).data, f.data) && m.get(f.namn).typ === f.typ), 'alla filer kommer ut oförändrade');
ok(lika(await packa(filer, nyckel), last), 'samma innehåll ger samma paket'); ok(!lika((await packa(filer.slice(0, 2), nyckel)).subarray(4, 16), last.subarray(4, 16)), 'annat innehåll ger ett annat slumptal');
const klartext = new TextDecoder('latin1').decode(last); ok(!klartext.includes('modeller') && !klartext.includes('gltf'), 'varken namn eller typ går att läsa i det låsta paketet');
ok(!Buffer.from(last).includes(Buffer.from(filer[1].data.subarray(0, 24))), 'inget av innehållet syns i det låsta paketet');

// ---------- hopklämt ----------
{ const klam = d => new Uint8Array(deflateRawSync(d, { level: 9 })), jamn = new Uint8Array(400000).map((_, i) => (i * 7 + (i >> 9) * 13 + (i % 5 === 0 ? i >> 3 : 0)) & 255), tal = new TextEncoder().encode(JSON.stringify(Array.from({ length: 9000 }, (_, i) => ({ x: Math.sin(i) * 40, namn: 'stenmur_' + i % 7 }))));
  const f = [...filer, { namn: 'mur.glb', typ: 'model/gltf-binary', data: jamn }, { namn: 'platser.json', typ: 'application/json', data: tal }, { namn: 'liten.json', typ: 'application/json', data: tal.subarray(0, 90) }], h = await packa(f, nyckel, klam), utan = await packa(f, nyckel);
  ok(h.length < utan.length - (jamn.length + tal.length) * 0.5, 'modeller och tabeller blir mycket mindre'); ok(lika(await packa(f, nyckel, klam), h), 'samma innehåll ger samma paket, även hopklämt');
  for (const egen of [false, true]) { const m2 = await oppna(h, nyckel, { egen }); ok(m2.size === f.length && f.every(q => lika(m2.get(q.namn).data, q.data) && m2.get(q.namn).typ === q.typ), 'hopklämda filer kommer ut oförändrade' + (egen ? ' med spelets egen uppblåsare' : '')); }
  { const d = globalThis.DecompressionStream; globalThis.DecompressionStream = undefined; const m2 = await oppna(h, nyckel); globalThis.DecompressionStream = d; ok(f.every(q => lika(m2.get(q.namn).data, q.data)), 'och i en webbläsare som inte kan själv'); }
  { const gammalt = last.slice(); gammalt.set(new TextEncoder().encode('NPK1')); ok((await oppna(gammalt, nyckel)).size === 3, 'äldre paket går fortfarande att öppna'); }
  let alla = true; for (const [namn, val] of [['lagrat', { level: 0 }], ['fast kod', { strategy: constants.Z_FIXED }], ['bara koder', { strategy: constants.Z_HUFFMAN_ONLY }], ['upprepning', { strategy: constants.Z_RLE }], ['snabbt', { level: 1 }], ['bäst', { level: 9 }]]) for (const d of [jamn, tal, slump(70000), new Uint8Array(100000), new Uint8Array(1), new Uint8Array(0)]) if (!lika(blasUpp(new Uint8Array(deflateRawSync(d, val)), d.length), d)) { alla = false; console.log('   ', namn, d.length); }
  ok(alla, 'uppblåsaren klarar alla sorters block'); ok(await kodAv(async () => blasUpp(klam(tal).subarray(0, 3000), tal.length)) === 'fel-fil', 'en avklippt fil ger ett tydligt fel'); }

ok(await kodAv(() => oppna(last, nyNyckel())) === 'fel-nyckel', 'fel nyckel öppnar inte'); ok(await kodAv(() => oppna(last, '')) === 'fel-nyckel', 'ingen nyckel öppnar inte');
{ const trasig = last.slice(); trasig[500] ^= 1; ok(await kodAv(() => oppna(trasig, nyckel)) === 'fel-nyckel', 'ett ändrat paket öppnas inte'); }
ok(await kodAv(() => oppna(new TextEncoder().encode('<!DOCTYPE html><html><body>404 – sidan finns inte</body></html>'), nyckel)) === 'fel-fil', 'en felsida känns igen som fel fil');

ok(nyckelUrLank('#' + nyckel) === nyckel && nyckelUrLank(nyckel) === nyckel, 'nyckeln läses ur länken'); ok(nyckelUrLank('#' + nyckel + ').') === nyckel, 'skräptecken efter nyckeln stör inte');
for (const s of ['', '#', '#kort', '#' + nyckel + 'extra', undefined, null]) ok(nyckelUrLank(s) === '', 'ingen nyckel i: ' + s);

const svar = (data, bitar = 5) => ({ ok: true, body: new ReadableStream({ start(c) { const n = Math.ceil(data.length / bitar); for (let i = 0; i < data.length; i += n) c.enqueue(data.slice(i, i + n)); c.close(); } }), arrayBuffer: async () => data.slice().buffer }), vanta = async () => {};
{ const steg = [], b = await hamta('x', last.length, a => steg.push(a), { fetch: async () => svar(last), vanta }); ok(lika(new Uint8Array(b), last) && steg.length === 5 && steg.at(-1) === 1 && steg.every((v, i) => !i || v > steg[i - 1]), 'hämtningen säger hur långt den kommit'); }
{ let n = 0; const b = await hamta('x', last.length, () => {}, { fetch: async () => { n++; if (n === 1) throw new Error('nätet'); return n === 2 ? svar(last.slice(0, 900)) : svar(last); }, vanta }); ok(n === 3 && b.byteLength === last.length, 'avbruten eller ofullständig hämtning görs om'); }
{ let n = 0; ok(await kodAv(() => hamta('x', 10, () => {}, { fetch: async () => { n++; return { ok: false, status: 404 }; }, vanta })) === 'natet' && n === 3, 'efter tre försök sägs det till'); }
// ---------- delar: egna små paket som hämtas först när de behövs (ett per vapen) ----------
{
  const lista = { vapen_a: ['a.bin?v=1', 10, ['modeller/nya/a.glb', 'modeller/nya/a_hander.glb']], vapen_b: ['b.bin?v=2', 20, ['modeller/nya/b.glb']] }, hamtade = []; let svek = 0;
  const D = skapaDelar(lista, async (namn, d) => { hamtade.push(namn + ' ' + d[0] + ' ' + d[1]); if (svek > 0) { svek--; throw new Error('nätet'); } });
  ok(D.delat === true && skapaDelar(undefined, async () => {}).delat === false && skapaDelar({}, async () => {}).delat === false, 'sidan vet om vapnen ligger i egna paket');
  ok(await D.del('modeller/soldat.glb') === null && hamtade.length === 0, 'en fil som inte ligger i någon del hämtar ingenting');
  const [x, y] = await Promise.all([D.del('modeller/nya/a.glb'), D.del('modeller/nya/a_hander.glb')]); ok(x === true && y === true && hamtade.join() === 'vapen_a a.bin?v=1 10', 'två filer i samma del hämtar delen en enda gång');
  ok(await D.del('modeller/nya/a.glb') === true && hamtade.length === 1, 'en hämtad del hämtas inte igen');
  svek = 1; ok(await D.del('modeller/nya/b.glb') === false && hamtade.length === 2, 'går delen inte att hämta sägs det till, utan fel');
  ok(await D.del('modeller/nya/b.glb') === true && hamtade.length === 3 && hamtade[2] === 'vapen_b b.bin?v=2 20', 'och nästa försök hämtar på nytt');
  ok(await skapaDelar(lista, () => { throw new Error('direkt'); }).del('modeller/nya/b.glb') === false, 'även ett fel som kastas direkt ger bara false');
}
// lämna ut filerna en i taget: samma innehåll, få i minnet samtidigt, och kartan har fortfarande alla namn
{
  const { deflateRawSync } = await import('node:zlib'), n = nyNyckel(), filer = Array.from({ length: 23 }, (_, i) => ({ namn: 'f' + i, typ: i % 3 ? 'model/gltf-binary' : 'image/webp', data: new Uint8Array(5000 + i * 131).fill(i + 1) })), P = await packa(filer, n, d => new Uint8Array(deflateRawSync(d)));
  const samlat = new Map(), alla = await oppna(P, n), K = await oppna(P, n, { fil: (namn, f) => samlat.set(namn, f) }); const lika = (a, b) => a.typ === b.typ && a.data.length === b.data.length && a.data.every((x, i) => x === b.data[i]);
  ok(samlat.size === 23 && filer.every(f => lika(samlat.get(f.namn), f) && lika(alla.get(f.namn), f)), 'fil för fil ger samma innehåll som allt på en gång'); ok([...alla.keys()].join() === filer.map(f => f.namn).join() && [...K.keys()].join() === [...alla.keys()].join() && [...K.values()].every(v => v === null), 'namnen i listans ordning, och inget sparas när filerna lämnas ut');
  let ute = 0, flest = 0; const org = globalThis.DecompressionStream; if (org) { globalThis.DecompressionStream = class { constructor(t) { ute++; flest = Math.max(flest, ute); const s = new org(t); this.writable = s.writable; this.readable = s.readable.pipeThrough(new TransformStream({ flush() { ute--; } })); } }; await oppna(P, n, { fil: () => {} }); globalThis.DecompressionStream = org; ok(flest >= 2 && flest <= 4, 'högst fyra filer blåses upp samtidigt: ' + flest); }
  let kod = ''; await oppna(P, nyNyckel(), { fil: () => { kod = 'läckte'; } }).catch(e => { kod = e.kod; }); ok(kod === 'fel-nyckel', 'fel nyckel lämnar inte ut någon fil');
}
// hämtningen lägger varje bit på sin plats direkt; för lång eller för kort fil är ett avbrott som görs om
{
  const svar = (bitar) => ({ ok: true, body: { getReader() { let i = 0; return { read: async () => i < bitar.length ? { done: false, value: bitar[i++] } : { done: true } }; } } }), a = new Uint8Array([1, 2, 3]), b = new Uint8Array([4, 5]), vanta = async () => {};
  const h = []; const B = new Uint8Array(await hamta('x', 5, x => h.push(x), { fetch: async () => svar([a, b]), vanta })); ok([...B].join() === '1,2,3,4,5' && h.at(-1) === 1, 'bitarna hamnar i rätt ordning'); let forsok = 0;
  const C = new Uint8Array(await hamta('x', 5, () => {}, { fetch: async () => svar(++forsok === 1 ? [a, b, b] : forsok === 2 ? [a] : [a, b]), vanta })); ok(forsok === 3 && [...C].join() === '1,2,3,4,5', 'en för lång och en för kort fil hämtas om');
}
// NPK3, syntetiska filer och nycklar. Inga spelpaket behövs.
{
 const {packa3,hamtaOppna}=await import('../js/paket.js');
 const n=nyNyckel(), felny=nyNyckel(), tom=new Uint8Array(0);
 const fs=[tom,slump(33),slump(2380000),new Uint8Array(102400),slump(700000),tom].map((data,i)=>({namn:'prov'+i,typ:'x',data}));
 const p=await packa3(fs,n,d=>new Uint8Array(deflateRawSync(d)));
 const match=m=>m.size===fs.length && fs.every(f=>lika(f.data,m.get(f.namn).data));
 ok(lika(p,await packa3(fs,n,d=>new Uint8Array(deflateRawSync(d)))),'NPK3 deterministisk även med komprimering');
 ok(match(await oppna(p,n)) && (await oppna(await packa3([],n),n)).size===0,'NPK3 fil över tre block, tomma filer och tom lista');
 const läs=(d,k=n,o={})=>hamtaOppna('prov',d.length,k,undefined,{vanta,fetch:async()=>svar(d,113),...o});
 let ute=0;
 ok(await kodAv(()=>läs(p,[felny,nyNyckel()],{fil:()=>ute++}))==='fel-nyckel' && !ute,'fel nyckel före första fil');
 let vald;
 ok(match(await läs(p,[felny,n],{vald:x=>vald=x})) && vald===n,'andra nyckeln fungerar');
 const org=globalThis.DecompressionStream;
 try {
   globalThis.DecompressionStream=undefined;
   ok(match(await läs(p,n,{fetch:async()=>({ok:true,arrayBuffer:async()=>p.buffer})})),'utan body och DecompressionStream');
 } finally { globalThis.DecompressionStream=org; }
 for (const i of [14,500,1000987,p.length-1]) {
   const d=p.slice(); d[i]^=1;
   ok(await kodAv(()=>läs(d))==='fel-fil','skada på plats '+i);
 }
 const bytt=p.slice(); bytt.set(p.subarray(1000088,2000088),88); bytt.set(p.subarray(88,1000088),1000088);
 for (const d of [bytt,p.slice(0,-1),p.slice(0,1000088),new Uint8Array(p.length+1)]) {
   if (d.length>p.length) d.set(p);
   ok(await kodAv(()=>läs(d))==='fel-fil','blockföljd eller fel längd '+d.length);
 }
 for (const status of [206,200]) {
   const steg=[],färdiga=new Map(),intervall=[];let anrop=0,tidig=false;
   const fetch=async(url,opt)=>{
     const r=opt.headers?.Range;
     if (r) intervall.push(r);
     if (++anrop===1) return svar(p.subarray(0,2300000),71);
     tidig=färdiga.size===2;
     if (status===200) return {...svar(p),status};
     return {...svar(p.subarray(2000088)),status,headers:new Headers({'Content-Range':'bytes 2000088-'+(p.length-1)+'/'+p.length})};
   };
   const karta=await hamtaOppna('prov',p.length,n,a=>steg.push(a),{fetch,vanta,fil:async(n,f)=>{
     if (färdiga.has(n)) throw Error('dublett'); färdiga.set(n,f);
   }});
   ok(tidig && anrop===2 && intervall.join()==='bytes=2000088-' && match(färdiga) && [...karta.values()].every(x=>x===null),'avbrott mitt i fil, '+status);
   ok(steg.at(-1)===1 && steg.every((v,i)=>v>0 && (!i||v>steg[i-1])),'framsteg '+status);
 }
 let försök=0;
 ok(await kodAv(()=>läs(p,n,{fetch:async()=>{försök++;throw Error('nät')}}))==='natet' && försök===5,'nätfel högst fem försök, '+försök);
 for (const typ of ['NPK1','NPK2']) {
   const gamla=last.slice(); gamla.set(new TextEncoder().encode(typ));
   ok((await läs(gamla,[felny,nyckel])).size===3,typ+' via nya läsaren');
 }
 {
   // Nätet slutar två gånger, med olika mycket av nästa block på plats.
   const anrop=[],sett=new Set();
   const fetch=async(url,opt)=>{
     const x=opt.headers?.Range;
     anrop.push(x||'start');
     const från=[0,1000088,2000088][anrop.length-1],sista=anrop.length===3;
     const del=p.subarray(från,sista?p.length:från+1000300);
     let i=0;
     const body={getReader:()=>({read:async()=>{
       if (!i++) return {value:del};
       if (!sista) throw Error('brutet');
       return {done:true};
     }})};
     return {ok:true,status:från?206:200,body,headers:new Headers({'Content-Range':'bytes '+från+'-'+(p.length-1)+'/'+p.length})};
   };
   await läs(p,n,{fetch,fil:(f,g)=>{
     if(sett.has(f)||!lika(g.data,fs[sett.size].data))throw Error('fel fil');
     sett.add(f);
   }});
   ok(sett.size===fs.length && anrop.join()==='start,bytes=1000088-,bytes=2000088-','två brutna läsningar och två olika Range');
   let gånger=0;
   const kast=await kodAv(()=>läs(p,n,{fil:()=>{gånger++;throw Error('mottagare');}}));
   ok(kast.includes('mottagare') && gånger===1,'mottagarfel upprepas inte');
 }
 // Nätet får brytas hur många gånger som helst så länge det går framåt. Fem försök i rad utan en enda ny hel bit räcker för att säga till.
 {
   const m=await packa3([{namn:'a',typ:'x',data:slump(3400000)},{namn:'b',typ:'x',data:slump(5100000)},{namn:'c',typ:'x',data:slump(90)}],n),bitar=Math.ceil((m.length-88)/1000000),från=o=>+(/bytes=(\d+)-/.exec(o.headers?.Range||'')||[0,0])[1];
   const glappt=stopp=>{ let antal=0,döda=0; return {antal:()=>antal,döda:()=>döda,fetch:async(url,o)=>{ const f=från(o); antal++; if (f>=stopp) { döda++; throw Error('nät'); } const d=m.subarray(f,f+1000200); let i=0;
     return {ok:true,status:f?206:200,headers:new Headers({'Content-Range':'bytes '+f+'-'+(m.length-1)+'/'+m.length}),body:{getReader:()=>({cancel:async()=>{},read:async()=>{ if (!i++) return {value:d}; if (f+d.length>=m.length) return {done:true}; throw Error('brutet'); }})}}; }}; };
   const g=glappt(1e12),ut=[]; await läs(m,n,{fetch:g.fetch,fil:(f,x)=>ut.push(f+x.data.length)}); ok(bitar>=8 && g.antal()>=bitar && ut.join()==='a3400000,b5100000,c90','nätet bryts efter varje hel bit: allt kommer fram en gång, '+g.antal()+' hämtningar');
   const h=glappt(4000000); ok(await kodAv(()=>läs(m,n,{fetch:h.fetch}))==='natet' && h.döda()===5,'när nätet dör mitt i görs fem försök till, '+h.döda());
   const pauser=[]; await kodAv(()=>läs(m,n,{fetch:async()=>{throw Error('nät')},vanta:async ms=>pauser.push(ms)})); ok(pauser.join()==='700,1400,2800,5600','längre och längre paus mellan försöken, '+pauser.join());
 }
 // Minnet lämnas tillbaka så fort en bit är använd, men aldrig det som någon annan fortfarande läser ur.
 {
   const {slappMinne}=await import('../js/paket.js');
   const u=new Uint8Array(100).fill(7),v=u.subarray(0,50); slappMinne(v); ok(v.length===50&&v[3]===7&&u.length===100,'en vy in i något annat släpps aldrig'); slappMinne(u); ok(u.length===0||!ArrayBuffer.prototype.transfer,'en egen buffert släpps direkt'); slappMinne(null); slappMinne(new Uint8Array(0));
   const äkta=globalThis.crypto,kvar=[],krypto={subtle:{importKey:(...a)=>äkta.subtle.importKey(...a),deriveKey:(...a)=>äkta.subtle.deriveKey(...a),sign:(...a)=>äkta.subtle.sign(...a),digest:(...a)=>äkta.subtle.digest(...a),decrypt:async(v,k,d)=>{const r=await äkta.subtle.decrypt(v,k,d);kvar.push(d.buffer,r);return r;}}};
   const ut=await läs(p,n,{krypto}); ok(match(ut)&&kvar.length>=6&&(!ArrayBuffer.prototype.transfer||kvar.every(b=>b.byteLength===0)),'alla låsta och öppna bitar är släppta efteråt, filerna är hela, '+kvar.length);
   const org=ArrayBuffer.prototype.transfer; try { delete ArrayBuffer.prototype.transfer; ok(match(await läs(p,n)),'och utan stöd i webbläsaren fungerar allt som förut'); } finally { if (org) ArrayBuffer.prototype.transfer=org; }
 }
 const stora=Array.from({length:520},(_,i)=>{
   const a=Math.floor(i*37500000/520),b=Math.floor((i+1)*37500000/520),d=new Uint8Array(b-a);
   if(a<25000000)d.set(slump(Math.min(b,25000000)-a));
   return {namn:'resurs/'+i,typ:'application/octet-stream',data:d};
 });
 for (const skriv of [packa,packa3]) {
   const d=await skriv(stora,n);let topp=0,j=0,rätt=true;
   await läs(d,n,{fetch:async()=>svar(d,600),minne:b=>topp=Math.max(topp,b),fil:(namn,f)=>{
     const x=stora[j++]; rätt &&= x.namn===namn && lika(x.data,f.data);
   }});
   console.log(skriv.name,'paketbyte',d.length,'bufferttopp',topp);
   ok(rätt && j===520 && (skriv===packa?topp>=75000000:topp>0 && topp<=12000000),'37,5 MB och 520 filer '+skriv.name);
 }
}
console.log(fel ? `PAKET: ${fel} FEL av ${antal}` : `PAKET: alla ${antal} prov godkända`); process.exit(fel ? 1 : 0);
