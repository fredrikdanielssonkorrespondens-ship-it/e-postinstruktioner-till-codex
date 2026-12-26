// Prov av laddaren: filerna i det låsta paketet släpps ur minnet när de är inlästa. Körs med: node tester/laddare.test.mjs
import { skapaLaddare } from '../js/laddare.js';

let fel = 0, antal = 0; const ok = (v, text) => { antal++; if (!v) { fel++; console.log('FEL:', text); } };
const vanta = () => new Promise(r => setTimeout(r, 0));
const klagat = [], skriv = console.error; console.error = (...a) => { const s = a.join(' '); if (s.includes('läses en gång till')) klagat.push(s); else skriv(...a); }; console.warn = () => {};
// En låtsad webbläsare: varje hämtning väntar tills provet säger till. trasig = adresser som inte går att läsa.
function varld(medPaket = true, medSlapp = true) {
  const pagar = [], slappta = [], trasig = new Set(), karta = new Map(); let redoNu;
  const paket = medPaket ? { karta, andel: 1, vid() {}, redo: new Promise(r => { redoNu = r; }), del: s => Promise.resolve(s.startsWith('modeller/nya/') ? true : null) } : null;
  if (medSlapp && paket) paket.slapp = s => { slappta.push(s); karta.delete(s); };
  const hamtning = u => new Promise((ja, nej) => pagar.push({ u, klar() { if (trasig.has(u)) nej(new Error('nätet')); else ja(); } }));
  globalThis.fetch = u => hamtning(u).then(() => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(8), json: async () => ({ u }) }));
  class TextureLoader { load(u, klart, _, fel2) { hamtning(u).then(klart, fel2); return { u }; } loadAsync(u) { return hamtning(u).then(() => ({ u })); } }
  class DataTexture { constructor() { this.reserv = true; } }
  class GLTFLoader { parse(b, m, ja) { ja({ scene: {}, storlek: b.byteLength }); } }
  const alla = ['a.glb', 'b.webp', 'c.json', 'd.mp3', 'e.webp', 'modeller/nya/vapen.glb', 'texturer/vapenmeny/kort.webp']; for (const s of alla) karta.set(s, 'blob:' + s);
  const L = skapaLaddare({ TextureLoader, DataTexture }, GLTFLoader, () => {}, paket), svara = async (u = null) => { for (let v = 0; v < 6; v++) { await vanta(); for (const p of pagar.splice(0)) if (!u || p.u === u) p.klar(); else pagar.push(p); } };
  return { L, slappta, trasig, karta, svara, pagar, oppna: () => redoNu && redoNu() };
}

{ const V = varld(), L = V.L; V.oppna(); const svar = Promise.all([L.glb('a.glb'), L.textur('b.webp'), L.json('c.json'), L.buffert('d.mp3'), L.packad('modeller/nya/vapen.glb')]); L.laddaTextur('e.webp'); await vanta(); await vanta(); ok(V.slappta.length === 0, 'inget släpps innan det är läst'); await V.svara(); const [a, b, c, d, p] = await svar;
  ok(a && b && c.u === 'blob:c.json' && d.byteLength === 8 && p.byteLength === 8, 'alla sorters filer kommer fram ur paketet');
  ok(V.slappta.slice().sort().join() === 'a.glb,b.webp,c.json,d.mp3,e.webp', 'varje fil släpps när den är inläst: ' + V.slappta); ok(V.karta.has('texturer/vapenmeny/kort.webp'), 'det som sidan visar själv finns kvar'); ok(V.karta.has('modeller/nya/vapen.glb'), 'vapnens filer finns kvar');
  ok(L.fel.length === 0 && L.klara === L.totalt, 'inget räknas som saknat'); ok(klagat.length === 0, 'och inget skrivs ut'); }
{ const V = varld(), L = V.L; V.oppna(); const fyra = Promise.all([1, 2, 3, 4].map(() => L.glb('a.glb'))); await V.svara(); ok((await fyra).every(Boolean) && V.slappta.join() === 'a.glb', 'en fil som läses på flera ställen samtidigt släpps en gång, när alla är klara'); }
{ const V = varld(), L = V.L; V.oppna(); const ett = L.json('c.json'); await vanta(); await vanta(); const forsta = V.pagar.splice(0); const tva = L.json('c.json'); await vanta(); await vanta(); for (const p of forsta) p.klar(); await ett; ok(V.slappta.length === 0, 'inte mitt i en annan läsning av samma fil'); await V.svara(); ok((await tva).u === 'blob:c.json' && V.slappta.join() === 'c.json', 'utan när den också är klar'); }
{ const V = varld(), L = V.L; V.oppna(); V.trasig.add('blob:c.json'); const f = L.json('c.json'); await V.svara(); ok(await f === null && V.slappta.length === 0 && L.fel.join() === 'c.json', 'en fil som inte gick att läsa finns kvar'); V.trasig.clear(); const om = L.json('c.json'); await V.svara(); ok((await om).u === 'blob:c.json' && V.slappta.join() === 'c.json', 'och går att läsa vid nästa försök'); ok(klagat.length === 0, 'utan att något skrivs ut'); }
{ const V = varld(true, false), L = V.L; V.oppna(); const f = L.json('c.json'); await V.svara(); await f; ok(V.karta.has('c.json'), 'ett paket som inte kan släppa filer fungerar som förut'); }
{ const V = varld(false), L = V.L, f = L.json('c.json'); await V.svara(); ok((await f).u.endsWith('/c.json'), 'utan paket hämtas filen från sin vanliga adress'); ok(klagat.length === 0, 'inget skrivs ut första gången'); const om = L.json('c.json'); await V.svara(); ok(!!(await om) && klagat.length === 1 && klagat[0].includes('c.json'), 'men läses den en gång till skrivs det ut, så att felet märks redan på källsidan'); }

console.log(fel ? `LADDAREN: ${fel} FEL av ${antal}` : `laddaren: ${antal} prov utan fel`); process.exit(fel ? 1 : 0);
