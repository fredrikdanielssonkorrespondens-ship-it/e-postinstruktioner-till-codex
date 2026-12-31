// Kulan i repris (js/repris.js): när filmen visas, kulans fart, och siffrorna som skickas mellan två telefoner.   node tester/repris.test.mjs
import { villRepris, kulfard, packaFilmlage, lasFilmlage, skyttLage, REPRIS } from '../js/repris.js';
let ok = 0, fel = 0; const prov = (t, v) => { if (v) ok++; else { fel++; console.log('FEL', t); } };
// ---------- när ----------
prov('nära huvudskott ger ingen film', !villRepris({ avstand: 30, del: 'huvud' }));
prov('huvudskott på 60 m ger film', villRepris({ avstand: 60, del: 'huvud' }));
prov('kroppen på 120 m ger ingen film', !villRepris({ avstand: 120, del: 'kropp' }));
prov('kroppen på 220 m ger film', villRepris({ avstand: 220, del: 'kropp' }));
prov('inte två filmer tätt inpå varandra', !villRepris({ avstand: 80, del: 'huvud', sedan: 5 }));
prov('ett huvudskott över 150 m får alltid film', villRepris({ avstand: 160, del: 'huvud', sedan: 1 }));
prov('stridens sista kula får film', villRepris({ avstand: 40, del: 'kropp', sista: true, sedan: 1 }));
prov('också den sista kulan ska ha gått en bit', !villRepris({ avstand: 20, del: 'huvud', sista: true }));
prov('automatvapen ger ingen film', !villRepris({ avstand: 300, del: 'huvud', auto: true }));
prov('utan avstånd ingen film', !villRepris({ avstand: NaN, del: 'huvud' }));
// ---------- farten ----------
for (const natet of [false, true]) for (const L of [3, 12, 40, 129, 292, 480]) {
  const f = kulfard(L, natet); let bakat = 0, forra = -1; for (let i = 0; i <= 200; i++) { const s = f.s(i / 200); if (s < forra - 1e-6) bakat++; forra = s; }
  prov(`${L} m: börjar i mynningen`, Math.abs(f.s(0)) < 1e-9); prov(`${L} m: slutar i målet`, Math.abs(f.s(1) - L) < L * 1e-3); prov(`${L} m: går aldrig bakåt`, !bakat);
  prov(`${L} m: sakta först och sist, snabbast mitt i`, f.fart(0) <= REPRIS.sakta + 1e-6 && f.fart(1) <= REPRIS.sakta + 1e-6 && f.fart(0.55) >= f.fart(0.05) - 1e-6);
  prov(`${L} m: rätt lång tid`, f.tid >= REPRIS.tid.kortast && f.tid <= (natet ? REPRIS.tid.natet : REPRIS.tid.langst)); prov(`${L} m: samma siffror ger samma film`, kulfard(L, natet).s(0.37) === f.s(0.37));
}
prov('över nätet hinner filmen ta slut före omstarten (4 s)', REPRIS.tid.fore + REPRIS.tid.natet + REPRIS.tid.efterNatet < 3.85);
// ---------- siffrorna över nätet ----------
const l = { x: -28.12345, y: 5.6, z: 169.75, riktning: 1.234, stig: -0.12, stallning: 'ligg', oga: 0.33, siktar: true, stod: false, nere: false, hornSida: -1, hornR: 0.4, hornU: 0.8 }, a = packaFilmlage(l), t = lasFilmlage(JSON.parse(JSON.stringify(a)));
prov('läget kommer fram', t && Math.abs(t.x - l.x) < 1e-3 && t.stallning === 'ligg' && t.siktar && !t.stod && t.hornSida === -1 && Math.abs(t.hornU - 0.8) < 1e-3 && t.lever);
for (const [n, v] of [['ingen lista', {}], ['för kort', a.slice(1)], ['text', [...a.slice(0, 10), 'x']], ['inte ett tal', [...a.slice(0, 10), null]], ['långt utanför', [1e9, ...a.slice(1)]], ['inget', undefined]]) prov('trasigt läge avvisas: ' + n, lasFilmlage(v) === null);
const s = skyttLage({ x: 1, y: 2, z: 3, fram: { x: 0, y: 0, z: -1 }, oga: 1.66, lever: true, stod: { t: 1 }, horn: null }, 'sta'); prov('skyttens läge', s.riktning === 0 && s.stig === 0 && s.stod === true && s.hornU === 0 && s.siktar);
prov('i hörnet följer lutningen med', skyttLage({ x: 0, y: 0, z: 0, fram: { x: 1, y: 0, z: 0 }, lever: true, horn: { aktiv: true, sida: 1, riktning: 0.5, u: 0.7 } }, 'kna').hornSida === 1);
console.log(`repris: ${ok} ok, ${fel} fel`); if (fel) process.exit(1);
