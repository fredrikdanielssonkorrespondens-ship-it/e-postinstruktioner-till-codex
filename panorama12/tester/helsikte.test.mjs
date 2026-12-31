// Kikarsiktet i helskärm: var allt sitter, vredets steg, att man står helt still och hur mycket en träff genom kikaren tar.
import { helmatt, zoomsteg, KLICK } from '../js/helsikte.js';
import { skapaRorelse } from '../js/styrning.js';
import { traffskada } from '../js/traffregler.js';
import { readFileSync } from 'node:fs';
let fel = 0; const ok = (v, text) => { if (!v) { fel++; console.log('FEL', text); } };
// telefoner: [namn, bredd, höjd, kanter]
const TEL = [['iPhone SE', 375, 553, {}], ['iPhone 13 i Safari', 390, 664, { topp: 0, botten: 34 }], ['iPhone 13 hel skärm', 390, 844, { topp: 47, botten: 34 }], ['Pro Max', 430, 932, { topp: 59, botten: 34 }], ['Fredriks bild', 402, 721, {}], ['liten Android', 360, 560, {}]];
for (const [namn, b, h, k] of TEL) {
  const m = helmatt(b, h, k), eld = { x: b - m.eld.hoger - m.eld.d / 2, y: h - m.eld.botten - m.eld.d / 2 };
  ok(m.staende && m.R > b * 0.3, namn + ': glaset är stort'); ok(m.y - m.R > (k.topp || 0), namn + ': hela glaset syns under kameran'); ok(m.y + m.R < h && m.x + m.R < b && m.x - m.R > 0, namn + ': glaset ryms');
  ok(m.eld.d >= 146, namn + ': skjutknappen är stor (' + m.eld.d + ')'); ok(Math.hypot(eld.x - m.x, eld.y - m.y) > m.R + m.eld.d / 2, namn + ': skjutknappen ligger aldrig över glaset'); ok(eld.y + m.eld.d / 2 <= h - (k.botten || 0), namn + ': skjutknappen ovanför hemstrecket');
  ok(m.vred.x < m.x - m.R && m.vred.x - m.vred.b / 2 >= 0, namn + ': vredet sitter till vänster om glaset'); ok(Math.abs(m.vred.y - m.y) < 40, namn + ': vredet i höjd med glasets mitt');
  const l = helmatt(h, b, { vanster: k.topp || 0, hoger: k.topp || 0, botten: k.botten ? 21 : 0 }), le = { x: h - l.eld.hoger - l.eld.d / 2, y: b - l.eld.botten - l.eld.d / 2 };
  ok(!l.staende && l.R > b * 0.39, namn + ' liggande: glaset är stort'); ok(Math.hypot(le.x - l.x, le.y - l.y) > l.R + l.eld.d / 2 - 4, namn + ' liggande: skjutknappen ligger inte över glaset'); ok(l.vred.x + l.vred.b / 2 < l.x - l.R, namn + ' liggande: vredet till vänster om glaset');
}
// vredet: varje klick känns lika mycket, håller sig inom gränserna och går att vrida tillbaka
{ let z = 8; for (let i = 0; i < 60; i++) { const n = zoomsteg(z, 1, 8, 20); ok(n > z || z === 20, 'varje klick zoomar in'); ok(n / z < KLICK + 0.012, 'jämna steg'); z = n; } ok(z === 20, 'når största förstoringen'); for (let i = 0; i < 60; i++) z = zoomsteg(z, -1, 8, 20); ok(z === 8, 'och tillbaka till minsta'); }
// i kikaren står man helt still, vad fingrarna än gör
{ const R = skapaRorelse(); R.framat(); for (let i = 0; i < 90; i++) R.uppdatera(1 / 60); ok(R.S.v > 1, 'går först'); R.S.still = true; for (let i = 0; i < 20; i++) R.uppdatera(1 / 60); ok(R.S.v === 0 && R.S.vaxel === 0, 'stannar genast i kikaren');
  R.framat(); R.sida(1); R.dra({ sida: 1, fram: 1 }); for (let i = 0; i < 60; i++) R.uppdatera(1 / 60); ok(R.S.v === 0 && R.S.vs === 0, 'går inte iväg i kikaren'); R.S.still = false; for (let i = 0; i < 60; i++) R.uppdatera(1 / 60); ok(R.S.v === 0, 'går inte iväg av sig själv när kikaren tas ner'); R.framat(); for (let i = 0; i < 60; i++) R.uppdatera(1 / 60); ok(R.S.v > 0.5, 'kan gå igen'); }
// på väg mot en flagga på kartan: står still i kikaren, går vidare efteråt
{ const R = skapaRorelse(); R.led = { yaw: 0, fart: 1.6 }; for (let i = 0; i < 90; i++) R.uppdatera(1 / 60); ok(R.S.v > 1, 'går mot flaggan'); R.S.still = true; for (let i = 0; i < 30; i++) R.uppdatera(1 / 60); ok(R.S.v === 0 && !!R.led, 'står still i kikaren med flaggan kvar'); R.S.still = false; for (let i = 0; i < 90; i++) R.uppdatera(1 / 60); ok(R.S.v > 1, 'fortsätter efteråt'); }
// träffar genom kikaren
ok(traffskada('kropp', 'soldat', true) >= 100, 'en träff i kroppen genom kikaren fäller en datorsoldat'); ok(traffskada('ben', 'soldat', true) === 50 && traffskada('arm', 'soldat', true) === 50, 'arm och ben: två träffar'); ok(traffskada('huvud', 'soldat', true) >= 100, 'huvudet fäller'); ok(traffskada('kropp', 'spelare', true) === 20 && traffskada('kropp', 'soldat') === 20, 'spelare, och skott utan kikare, som förut');
// symbolen för kikarsiktet går rakt in i kikaren
{ const v = readFileSync(new URL('../js/vapen.js', import.meta.url), 'utf8'); ok(/T\.helVill = T\.sikta && harKikare\(\)/.test(v), 'med kikarsikte finns inget mellansteg'); ok(!/kulfall', grupp: 'Sikte', namn: '[^']*', varde: true/.test(readFileSync(new URL('../js/installningar.js', import.meta.url), 'utf8')), 'kulan går dit hårkorset pekar från början'); }
console.log(fel ? fel + ' fel' : 'helsikte: allt stämmer'); process.exit(fel ? 1 : 0);
