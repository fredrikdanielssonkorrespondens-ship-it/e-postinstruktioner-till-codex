// Prov av reglerna för träffar (js/traffregler.js) där de används: spelaren, farten, orken och datorns soldater. Kör: node tester/traffregler.test.mjs
import * as THREE from '../js/vendor/three.module.js';
import { TRAFFREGLER, traffskada, sartak, traffRaknas } from '../js/traffregler.js';
import { skapaKollision } from '../js/kollision.js';
import { nyInriktning } from '../js/inriktning.js';
import { skapaLag, malAvSpelare, malAvSoldat } from '../js/lag.js';
import { skapaRorelse, farter } from '../js/styrning.js';
import { skapaSpelare } from '../js/spelare.js';
import { I } from '../js/installningar.js';
let fel = 0, antal = 0; const ok = (v, text, mer = '') => { antal++; if (!v) { fel++; console.log('FEL:', text, '|', mer); } }, nara = (a, b, e = 0.02) => Math.abs(a - b) < e;

// ---------- räkningen ----------
for (const vem of ['spelare', 'soldat']) {
  let h = 100, n = 0; const tak = []; while (h > 0) { h -= traffskada(n % 2 ? 'ben' : 'kropp', vem); n++; tak.push(h > 0 ? sartak(h) : 0); }
  ok(n === 5, vem + ': den femte träffen fäller', n); ok(tak.join() === '1,0.5,0.25,0.25,0', vem + ': efter andra träffen 50 %, efter tredje 25 %', tak.join()); ok(traffskada('huvud', vem) >= 100, vem + ': ett skott i huvudet fäller direkt');
}
ok(sartak(100) === 1 && sartak(61) === 1 && sartak(60) === 0.5 && sartak(41) === 0.5 && sartak(40) === 0.25, 'när hälsan kommer tillbaka lyfts taket igen');
{ const o = {}; ok(traffRaknas(o, 20, 5) && !traffRaknas(o, 20, 5.05) && !traffRaknas(o, 20, 5.19) && traffRaknas(o, 20, 5.21), 'kulor inom 0,2 sekunder räknas som en träff'); ok(traffRaknas(o, 200, 5.22), 'men ett skott i huvudet räknas alltid'); }
{ const o = {}; let n = 0; for (let i = 0; i < 20; i++) if (traffRaknas(o, 20, i * 0.05)) n++; ok(n === 5, 'en skur på en sekund med tjugo kulor är som mest fem träffar', n); }

// ---------- spelaren ----------
function nySpelare() {
  const K = skapaKollision({ hojd: () => 0 }), R = skapaRorelse(), H = [], kamera = new THREE.PerspectiveCamera(60, 0.56), B = { yaw: 0, pitch: 0, roll: 0, kropp: 0 };
  const blick = { B, sattRiktning() {}, begransa() {}, vandKropp() {}, uppdatera: () => B, nollstall() {} }, S = skapaSpelare(THREE, K, R, blick, kamera, (v, d) => H.push([v, d])); let t = 10; const steg = s => { for (let i = 0; i < Math.round(s * 60); i++) { t += 1 / 60; S.uppdatera(1 / 60, t); } }; steg(0.1); return { S, P: S.P, R, H, steg };
}
{
  const { P, S, R, steg } = nySpelare(), fran = { x: 0, y: 0, z: -30 }, full = I.maxFart, spring = () => { P.ork = Math.max(P.ork, 0.2); R.valjVaxel ? R.valjVaxel(4) : null; steg(2); return R.S.v / full; };
  const f0 = spring(); ok(nara(f0, 1), 'oskadd: full fart', f0);
  S.skada(20, fran, true); steg(0.3); const f1 = spring(); ok(P.halsa === 80 && nara(f1, 1), 'en träff: fortfarande full fart', P.halsa + ' ' + f1);
  S.skada(20, fran, true); S.skada(20, fran, true); ok(P.halsa === 60, 'två kulor samtidigt räknas som en', P.halsa); steg(0.3); const f2 = spring(); ok(f2 <= 0.5 && f2 > 0.4, 'två träffar: högst halva farten', f2); ok(P.ork <= 0.5 + 1e-6, 'och högst halva orken', P.ork);
  P.senastTraff = 1e9; S.skada(20, fran, true); steg(0.3); P.senastTraff = 1e9; const f3 = spring(); ok(P.halsa === 40 && f3 <= 0.25 && f3 > 0.2, 'tre träffar: högst en fjärdedel', P.halsa + ' ' + f3); ok(P.ork <= 0.25 + 1e-6, 'och högst en fjärdedel av orken', P.ork);
  P.senastTraff = -99; steg(8); ok(P.halsa === 100 && R.S.sarTak === Infinity, 'läkt: taket är borta', P.halsa); const f4 = spring(); ok(nara(f4, 1), 'och full fart igen', f4);
  S.skada(20, fran, true); S.skada(200, fran, true); ok(!P.lever, 'ett huvudskott strax efter en annan träff fäller ändå');
}
{ const { P, S, steg } = nySpelare(); let n = 0; while (P.lever && n < 9) { S.skada(traffskada('kropp', 'spelare'), null, true); n++; steg(0.25); } ok(n === 5, 'spelaren faller vid den femte träffen', n); }
{ const { P, S } = nySpelare(); S.skada(30, null); S.skada(30, null); ok(P.halsa === 40, 'granater och fall räknas var för sig, som förut', P.halsa); }

// ---------- datorns soldater ----------
{
  const K = skapaKollision({ hojd: () => 0 }), mk = (i, sida, x, z) => ({ i, sida, x, y: 0, z, stallning: 'sta', riktning: 0, lever: true, larm: true, vaksam: 9, mal: null, halsa: 100, forstaSkott: false, def: {} });
  // hojd = var i målet kulan siktar. Kulan går rakt på när spridningen är noll.
  let sl = 1; const slump = () => (sl = (sl * 16807) % 2147483647) / 2147483647, T = { sp: {}, so: {} };
  const P = { x: 0, y: 0, z: 0, oga: 1.66, fartNu: 0, lever: true, halsa: 100, huvud: null }, L = skapaLag({ K, hojd: () => 0, slump }), tag = (O, m, o) => { const k = o.del + ' ' + m; O[k] = (O[k] || 0) + 1; };
  const jag = L.lagg(malAvSpelare(P, { id: 'jag', sida: 0, skada: (m, o) => tag(T.sp, m, o) })), van = mk(0, 0, 3, 0), vm = L.lagg(malAvSoldat(van, { skada: (m, o) => tag(T.so, m, o) })), s = mk(1, 1, 0, -20); s.malet = L.lagg(malAvSoldat(s, {}));
  for (let i = 0; i < 1500; i++) { for (const [mal, x] of [[jag, 0], [vm, 3]]) { s.mal = mal; s.x = x; s.inr = { ...nyInriktning(), v: 1, sag: true, varnat: true }; L.uppdatera(0.05); L.skott(s, { x, y: 1.5, z: -20 }, { mal, x, y: i % 2 ? 1.66 : 1.05, z: 0 }); } }
  const a = Object.keys(T.sp), b = Object.keys(T.so); ok(a.length === 1 && a[0] === 'kropp 20', 'datorns soldater träffar aldrig spelaren i huvudet, och varje träff tar 20', JSON.stringify(T.sp)); ok(b.every(k => k === 'kropp 20' || k === 'huvud 200') && T.so['kropp 20'] > 20, 'mot andra soldater tar en träff 20 eller fäller', JSON.stringify(T.so));
  console.log('  träffar av 1500 skott på 20 m: spelaren', JSON.stringify(T.sp), 'soldaten', JSON.stringify(T.so));
}
console.log(fel ? `TRÄFFREGLER: ${fel} FEL av ${antal}` : `TRÄFFREGLER: alla ${antal} prov godkända`); process.exit(fel ? 1 : 0);
