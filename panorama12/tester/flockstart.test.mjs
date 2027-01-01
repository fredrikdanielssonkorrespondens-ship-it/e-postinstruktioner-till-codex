// Småfåglarnas startplatser i duellen är desamma på båda telefonerna och efter en omladdning, också över midnatt.
// Skrivet av ChatGPT (BH, 31 december). Faller på version 4s och tidigare.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { skapaFlockar } from '../js/smafaglar.js';
import { skapaDuell } from '../js/nat/duell.js';
const huvud = readFileSync(new URL('../js/huvud.js', import.meta.url), 'utf8');
const nat = readFileSync(new URL('../js/nat/natspel.js', import.meta.url), 'utf8');
const platser = [];
for (let x = -96; x <= 96; x += 16) for (let z = -96; z <= 96; z += 16) platser.push([x, z, platser.length % 2, 0.35]);
const skapa = fro => skapaFlockar({ platser, fro, hojd: () => 0 });
const lista = r => r.flockar.map(f => [f.plats, f.x, f.z, f.art, f.med.length]);
function start(rum, match, dag) {
  let grund = 1944;
  for (const c of rum) grund = (Math.imul(grund, 31) + c.charCodeAt(0)) >>> 0;
  const r = skapa(dag);
  r.nyOmgang(match, grund);
  const a = lista(r);
  assert.equal(new Set(a.map(x=>x[0])).size,12);
  for (const f of a) for (const g of a)
    if (f !== g) assert.ok(Math.hypot(f[1]-g[1],f[2]-g[2]) >= 24);
  // Samma instans återgår till ursprungligt frö vid vanlig ensamstart.
  r.nyOmgang(9);
  const solo = skapa(dag); solo.nyOmgang(9);
  assert.deepEqual(lista(r),lista(solo));
  return a;
}
const tid = Date.parse('2026-12-30T23:56:00Z');
const dag = Math.floor(tid/86400000);
let prov = 0;
for (let i=0; i<16; i++) {
  const rum='kontroll'+i;
  const data = new Map(), minne = { las:k=>data.get(k), spara:(k,v)=>data.set(k,v) };
  const host = skapaDuell({rum, minne, nu:()=>tid});
  host.borjatOm();
  let fore = [];
  for (let n=1; n<=16; n++) {
    if (n>1) host.nyMatch();
    const retur = skapaDuell({rum, minne, nu:()=>tid+360000});
    assert.equal(retur.match,n);
    const a=start(rum,host.match,dag);
    assert.deepEqual(a,start(rum,retur.match,dag+1));
    assert.notDeepEqual(a,fore);
    fore=a; prov++;
  }
  assert.equal(skapaDuell({rum,minne,nu:()=>tid+13*3600000}).match,1);
}
assert.match(nat, /typ: 'nymatch', match: h.match, plats: minStart/);
assert.ok(huvud.includes("if (BANA === 'husbro') duellflockar(natspel.duell.match);"));
assert.ok(huvud.includes('duellflockar(h.match ?? D.match)'));
console.log(prov+' startpar med återläsning över midnatt godkända. Bara startläget provas.');
