// Prov av knapparna för stå, knä och ligg: vilken fart ett kort tryck ger, vad knappen visar, och att benen följer farten.
// Körs med: node tester/stallknappar.test.mjs
import { skapaRorelse } from '../js/styrning.js';
import { I } from '../js/installningar.js';
let fel = 0, antal = 0; const ok = (v, t) => { antal++; if (!v) { fel++; console.log('FEL:', t); } };
// en låtsad sida: bara det knapparna behöver
class Klass { constructor() { this.s = new Set(); } add(k) { this.s.add(k); } remove(k) { this.s.delete(k); } toggle(k, v) { if (v) this.s.add(k); else this.s.delete(k); } contains(k) { return this.s.has(k); } }
class El { constructor() { this.barn = []; this.attr = {}; this.lyss = {}; this.classList = new Klass(); this.textContent = ''; this.style = { v: {}, setProperty: (k, v) => { this.style.v[k] = v; } }; } append(...b) { this.barn.push(...b); } setAttribute(k, v) { this.attr[k] = String(v); } getAttribute(k) { return this.attr[k] ?? null; } addEventListener(t, f) { this.lyss[t] = f; } setPointerCapture() {} }
globalThis.document = { createElement: () => new El() };
const { skapaStallknappar, nastaFart, gangart, procentText } = await import('../js/stallknappar.js');
let klocka = 0; const ny = () => {
  const sagt = [], R = skapaRorelse(t => sagt.push(t)), knappar = {}; for (const [st, l] of [['sta', 'Stå upp'], ['kna', 'Gå ner på knä'], ['ligg', 'Lägg dig ner']]) { knappar[st] = new El(); knappar[st].setAttribute('aria-label', l); }
  const vid = (vad, d) => { if (vad === 'stallning') R.sattStallning(d); else R.valjVaxel(d); }, K = skapaStallknappar({ knappar, R, vid, bredd: () => 402, nu: () => klocka });
  const h = (st, typ, x = 40, y = 700) => knappar[st].lyss[typ]({ pointerId: 1, clientX: x, clientY: y, preventDefault() {}, stopPropagation() {} }), tryck = (st, tid = 0.1) => { h(st, 'pointerdown'); klocka += tid; h(st, 'pointerup'); K.uppdatera(0); };
  const visar = st => { const [i, b] = knappar[st].barn; return knappar[st].classList.contains('gar') ? b.textContent + ' ' + i.style.v['--ruta'] : ''; }; K.uppdatera(0); return { R, S: R.S, K, knappar, h, tryck, visar, sagt }; };
const text = (q, st) => q.visar(st).split(' ').slice(0, 2).join(' ');
{ const q = ny(); ok(['sta', 'kna', 'ligg'].every(s => q.visar(s) === ''), 'står man still visas den vanliga figuren, utan procent');
  const ut = []; for (let i = 0; i < 6; i++) { q.tryck('sta'); ut.push(text(q, 'sta')); } ok(ut.join('|') === '14 %|24 %|44 %|100 %|14 %|24 %', 'stå: ' + ut.join('|')); ok(q.visar('kna') === '' && q.visar('ligg') === '', 'farten står bara i knappen för ställningen man har');
  q.tryck('kna'); ok(q.S.stallning === 'kna' && q.S.vaxel === 2 && text(q, 'kna') === '24 %' && q.visar('sta') === '', 'en annan ställning byter bara ställning, farten följer med: ' + q.visar('kna')); q.tryck('kna'); ok(text(q, 'kna') === '14 %', 'knä: efter 24 kommer 14'); q.tryck('kna'); ok(text(q, 'kna') === '24 %', 'och 24 igen');
  q.R.stanna(); q.K.uppdatera(0); ok(q.visar('kna') === '' && q.knappar.kna.getAttribute('aria-label') === 'Gå ner på knä', 'stopp: den vanliga figuren igen'); q.tryck('ligg'); ok(q.S.stallning === 'ligg' && q.S.vaxel === 0 && q.visar('ligg') === '', 'byter man ställning stillastående står man kvar'); const l = []; for (let i = 0; i < 4; i++) { q.tryck('ligg'); l.push(text(q, 'ligg')); } ok(l.join('|') === '1,5 %|3 %|5 %|1,5 %', 'ligg: ' + l.join('|')); }
{ const q = ny(); q.S.utanOrk = true; for (let i = 0; i < 4; i++) q.tryck('sta'); ok(q.S.vaxel === 3 && q.sagt.includes('utan-ork'), 'utan ork blir det inget språng, och spelet säger varför'); q.S.utanOrk = false; q.tryck('sta'); ok(q.S.vaxel === 4, 'med ork går det'); }
{ const q = ny(); q.R.bakat(); q.K.uppdatera(0); ok(/^\d+ %/.test(q.visar('sta')), 'backar man syns den farten: ' + q.visar('sta')); q.tryck('sta'); ok(!q.S.back && q.S.vaxel === 1, 'ett tryck när man backar går sakta framåt'); }
{ const q = ny(); q.tryck('sta', 1.2); ok(q.S.vaxel === 0, 'ett långt tryck utan drag gör ingenting'); q.h('sta', 'pointerdown'); q.h('sta', 'pointermove', 100, 700); q.K.uppdatera(0); ok(q.K.drar && q.S.drag && q.S.drag.sida > 0 && /%/.test(q.visar('sta')), 'håll in och dra fungerar som förut, och farten syns: ' + q.visar('sta')); q.h('sta', 'pointerup', 100, 700); q.K.uppdatera(0); ok(!q.S.drag && q.S.vaxel === 0 && q.visar('sta') === '', 'släpp = stanna, utan att det räknas som ett tryck');
  q.h('sta', 'pointerdown'); q.K.stang(); ok(q.S.vaxel === 0 && !q.K.drar, 'menyn avbryter trycket'); }
// benen: ett varv på 1,43 m i gång, oavsett hur ofta bilden ritas
for (const steg of [0.005, 0.013]) { const q = ny(); q.R.valjVaxel(3); const sedda = []; let gatt = 0; while (gatt < 1.43 - 1e-9) { q.K.uppdatera(steg); gatt += steg; const r = q.visar('sta').split(' ')[2]; if (sedda.at(-1) !== r) sedda.push(r); } ok(sedda.length >= 12 && sedda.length <= 13 && new Set(sedda).size === 12, 'tolv bilder på ett varv: ' + sedda.length); const f = q.visar('sta'); q.K.uppdatera(0); ok(q.visar('sta') === f, 'står soldaten emot en vägg står benen still'); }
{ const R = skapaRorelse(), S = R.S; ok(gangart(R) === null, 'still'); R.valjVaxel(4); ok(gangart(R).rad === 2 && gangart(R).p === 100, 'språng har egen figur'); R.stanna(); R.sida(1); ok(gangart(R).rad === 1 && gangart(R).p >= 1 && gangart(R).p < 20, 'sidsteg: ' + gangart(R).p); R.sida(0); ok(nastaFart(S) === 1 && procentText(1.5) === '1,5 %', 'från stillastående börjar det sakta'); void I; }
console.log(fel ? `STÄLLKNAPPAR: ${fel} FEL av ${antal}` : `STÄLLKNAPPAR: alla ${antal} prov godkända`); process.exit(fel ? 1 : 0);
