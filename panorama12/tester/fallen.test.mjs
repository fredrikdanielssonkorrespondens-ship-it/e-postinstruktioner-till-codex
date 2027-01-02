// Prov av hur soldaterna faller (js/fallen.js), håret under hjälmen (js/har.js) och armskottet som går vidare in i kroppen. Kör: node tester/fallen.test.mjs
import * as THREE from '../js/vendor/three.module.js';
import { FALLKLIPP, FALL, sarzon, valjFall, marklut, filmfro, froslump, filmzon, fallstart } from '../js/fallen.js';
import { KLIPP, EN_GANG } from '../js/klippkarta.js';
import { skapaHar, HARFARG, HARFORM } from '../js/har.js';
let fel = 0, antal = 0; const ok = (v, text, mer = '') => { antal++; if (!v) { fel++; console.log('FEL:', text, '|', mer); } };
const slumpen = f => { let s = f; return () => (s = (s * 16807) % 2147483647) / 2147483647; }, ZON = ['huvud', 'hals', 'axel', 'brost', 'mage', 'ben'];

// ---------- listan ----------
for (const [st, h, v] of [['sta', 1.62, 'sta'], ['sta', 1.04, 'kna'], ['sta', 0.4, 'ligg'], ['kna', 1.06, 'kna'], ['kna', 1.55, 'sta'], ['ligg', 0.35, 'ligg'], ['ligg', 1, 'kna'], ['sta', null, 'sta'], ['kna', 1.3, 'kna']]) ok(fallstart(st, h) === v, `den som träffas med huvudet på ${h} m (${st}) faller från ${v}`, fallstart(st, h));
ok(FALLKLIPP.length >= 10, 'minst tio olika fall', FALLKLIPP.length); ok(new Set(FALLKLIPP.map(k => k.namn)).size === FALLKLIPP.length, 'inga dubbletter');
for (const k of FALLKLIPP) {
  ok(KLIPP[k.namn] !== undefined && EN_GANG.has(k.namn), k.namn + ': finns i klippkartan och spelas en gång'); ok(k.duns > 0 && k.duns < k.langd && k.slapp < k.duns, k.namn + ': släpper vapnet före dunsen och ligger före slutet', [k.slapp, k.duns, k.langd].join());
  ok(k.plats[0] < 0 && k.plats[1] > 0 && k.plats[2] < 0 && k.plats[3] > 0 && Math.max(...k.plats.map(Math.abs)) < 3.6, k.namn + ': rimlig plats', k.plats.join()); ok(!!FALL.ljud[k.hall], k.namn + ': har ett ljud'); ok(k.zon.every(z => ZON.includes(z)), k.namn + ': kända zoner');
}

// ---------- valet ----------
{ const alla = new Set(), rad = slumpen(4711); let nyss = [], samma = 0, inget = 0, n = 0, uppe = 0;
  for (let i = 0; i < 3000; i++) { const zon = ZON[Math.floor(rad() * 6)], start = ['sta', 'sta', 'sta', 'kna', 'ligg'][Math.floor(rad() * 5)], k = valjFall({ zon, v: (rad() - 0.5) * 1.4, start, avstand: 200, nyss, slump: rad }); n++; if (!k) { inget++; continue; } if (start === 'sta') { uppe++; if (nyss[0] === k.namn) samma++; } alla.add(k.namn); nyss = [k.namn, ...nyss].slice(0, FALL.minne); }
  ok(inget === 0, 'varje träff har ett fall, i varje ställning', inget); ok(samma / uppe < 0.01, 'den som står faller nästan aldrig på samma sätt två gånger i rad', samma + ' av ' + uppe); ok(alla.size >= 15, 'nästan alla fall kommer med', alla.size); ok(![...alla].some(q => /Parapet/.test(q)), 'fallen över kanten bara bakom ett värn'); }
{ const rad = slumpen(99), l = {}; for (let i = 0; i < 600; i++) { const k = valjFall({ zon: 'brost', start: 'sta', avstand: 250, slump: rad }); l[k.namn] = 1; } ok(Object.keys(l).length >= 5, 'bröstskottet på håll: minst fem olika fall', Object.keys(l).join()); }
{ const rad = slumpen(7); let fram = 0, bak = 0; for (let i = 0; i < 500; i++) { const k = valjFall({ zon: 'brost', v: Math.PI, start: 'sta', avstand: 200, slump: rad }); if (k.hall === 'fram') fram++; if (k.hall === 'bak') bak++; } ok(fram > 300 && bak < 25, 'skjuten bakifrån faller han framåt', fram + ' ' + bak); }
{ const rad = slumpen(8); let v = 0; for (let i = 0; i < 500; i++) if (valjFall({ zon: 'brost', start: 'sta', varn: true, avstand: 250, slump: rad }).varn) v++; ok(v > 250, 'bakom ett värn faller han oftast över kanten', v); }
{ const rad = slumpen(5); let sakta = 0; for (let i = 0; i < 500; i++) if (valjFall({ zon: 'brost', start: 'sta', avstand: 8, slump: rad }).langd > FALL.sakta) sakta++; ok(sakta < 220, 'på nära håll är de långsamma fallen ovanligare', sakta); }
{ const rad = slumpen(3); let ok1 = true; for (let i = 0; i < 300; i++) { const k = valjFall({ zon: 'mage', start: 'sta', sprang: true, slump: rad }); if (!k || !FALL.sprang[k.namn]) ok1 = false; } ok(ok1, 'den som springer följer med i farten'); }
ok(valjFall({ zon: 'brost', fritt: () => false }) === null, 'finns det ingen plats: inget av de nya fallen'); ok(valjFall({ zon: 'brost', finns: () => false }) === null, 'är filen inte laddad: inget av de nya fallen');
ok(sarzon(0.97, 0.05) === 'hals' && sarzon(0.8, 0.15) === 'axel' && sarzon(0.7, 0.02) === 'brost' && sarzon(0.2, 0) === 'mage', 'zonerna på kroppen');

// ---------- filmen för två: samma fall på båda telefonerna ----------
{ const rad = slumpen(31), alla = new Set(); let lika = 0; const N = 400, M = [0, 1.6, 150];
  for (let i = 1; i <= N; i++) { const st = ['sta', 'kna', 'ligg'][i % 3], E = [+(rad() * 0.2 - 0.1).toFixed(3), +(0.4 + rad()).toFixed(3), +(rad() * 0.1).toFixed(3)], o = { x: 0, y: 0, z: 0, stallning: st }, v = rad() * 6 - 3, del = ['kropp', 'huvud', 'ben', 'arm'][i % 4];
    const en = data => { const d = JSON.parse(data), z = filmzon(d.del, d.M, d.E, d.o), s = froslump(filmfro(d.n, d.E)); s(); const k = valjFall({ zon: z, v: d.v, start: d.o.stallning, avstand: 150, film: true, slump: s }); return [z, k && k.namn, s()].join(); }, data = JSON.stringify({ n: i, M, E, o, v, del });
    if (en(data) === en(data)) lika++; alla.add(en(data).split(',')[1]); }
  ok(lika === N, 'samma tal ger samma fall på båda telefonerna', lika); ok(alla.size >= 12, 'och ändå många olika fall', alla.size); }
{ const o = { x: 0, y: 0, z: 0, stallning: 'sta' }, M = [0, 1.6, 100]; ok(filmzon('kropp', M, [0, 1.3, 0], o) === 'brost' && filmzon('kropp', M, [0, 0.95, 0], o) === 'mage' && filmzon('kropp', M, [0.15, 1.38, 0], o) === 'axel' && filmzon('kropp', M, [0, 1.48, 0], o) === 'hals' && filmzon('arm', M, [0, 1, 0], o) === 'axel' && filmzon('huvud', M, [0, 1.7, 0], o) === 'huvud', 'var på kroppen filmens kula tog');
  ok(filmfro(1, [1, 2, 3]) !== filmfro(2, [1, 2, 3]) && filmfro(1, [1, 2, 3]) !== filmfro(1, [1, 2, 3.001]), 'nytt skott, nytt frö'); }

// ---------- marken ----------
for (const k of FALLKLIPP) { let fore = -1, ok1 = true; for (let t = 0; t <= k.langd; t += 0.05) { const m = marklut(k, t); if (m < fore - 1e-6 || m < 0 || m > 1) ok1 = false; fore = m; } ok(ok1, k.namn + ': lägger sig jämnt efter marken'); if (!(k.varn && k.hall === 'fram')) ok(marklut(k, k.langd) > 0.99, k.namn + ': ligger efter marken till slut', marklut(k, k.langd)); if (k.start === 'sta') ok(marklut(k, 0) === 0, k.namn + ': står rakt när han träffas'); }

// ---------- håret ----------
{ const har = skapaHar(THREE); for (const f of Object.keys(HARFORM)) { const g = har.form(f); ok(har.form(f) === g, f + ': byggs en gång'); for (const [n, q] of [['hår', g.geo], ['botten', g.under], ['panna', g.panna(0.3, 0.4, [1, 1, 1, 1])]]) { const p = q.attributes.position; let bra = true; for (let i = 0; i < p.count * 3; i++) if (!Number.isFinite(p.array[i])) bra = false; q.computeBoundingBox(); const b = q.boundingBox; ok(bra && b.max.y < 1.83 && b.min.y > 1.55 && b.max.x < 0.13 && b.min.z > -0.2 && b.max.z < 0.13, `${f} ${n}: rätt storlek och plats`, JSON.stringify(b)); ok(q.index.count / 3 < 1000, `${f} ${n}: lätt`, q.index.count / 3); } }
  ok(HARFARG.length >= 3, 'flera hårfärger'); }

console.log(fel ? `${fel} fel av ${antal}` : `Allt rätt: ${antal} prov`); process.exit(fel ? 1 : 0);
