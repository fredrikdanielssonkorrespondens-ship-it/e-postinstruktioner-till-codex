// Kulans väg mot en kropp (js/traffyta.js): det som sticker fram framför en mur eller över marken ska kunna träffas.
import { kroppstraff, motStracka, skyddadPaVagen } from '../js/traffyta.js';
import { TRAFFYTOR as Y } from '../js/klippkarta.js';
let ok = 0, fel = 0; const prov = (namn, sant, mer = '') => { if (sant) { ok++; return; } fel++; console.log('FEL', namn, mer); };
const v = (x, y, z) => ({ x, y, z }), norm = (a, b) => { const d = v(b.x - a.x, b.y - a.y, b.z - a.z), l = Math.hypot(d.x, d.y, d.z); return [v(d.x / l, d.y / l, d.z / l), l]; };
// En stående man 10 m bort (mot −z), med armarna framåt mot den som skjuter.
const man = (z = -10) => ({ hk: v(0, 1.68, z), hals: v(0, 1.45, z), backen: v(0, 0.95, z), hoftH: v(-0.1, 0.9, z), knaH: v(-0.1, 0.5, z), fotH: v(-0.1, 0.08, z), hoftV: v(0.1, 0.9, z), knaV: v(0.1, 0.5, z), fotV: v(0.1, 0.08, z), axelH: v(-0.2, 1.4, z), armbH: v(-0.22, 1.2, z + 0.25), handH: v(-0.05, 1.25, z + 0.5), axelV: v(0.2, 1.4, z), armbV: v(0.22, 1.2, z + 0.25), handV: v(0.05, 1.3, z + 0.55) });
const oga = v(0, 1.25, 0), rakt = v(0, 0, -1);

{ const h = kroppstraff(oga, rakt, man(), 60); prov('mitt på bröstet blir kroppen, fast handen är framför', h && h.del === 'kropp' && h.t > 9.7 && h.t < 10, JSON.stringify(h)); }
{ const h = kroppstraff(oga, rakt, man(), 9.7, 9.7); prov('muren står mellan handen och bröstet: då är det handen', h && h.del === 'arm' && h.t < 9.7, JSON.stringify(h)); }
prov('muren står framför hela mannen: ingen träff', kroppstraff(oga, rakt, man(), 9.2, 9.2) === null);
prov('utan hinder väntar träffen till nästa bit av banan', kroppstraff(oga, rakt, man(), 9.7) === null);
{ // huvudet bakom kanten på en säckrad, bröstet framför (någon som lutar sig över)
  const tp = man(); tp.hk = v(0, 1.3, -10.6); const utan = kroppstraff(oga, rakt, tp, 60), med = kroppstraff(oga, rakt, tp, 10.3, 10.3);
  prov('huvudet bakom hindret räknas inte som huvudskott', med && med.del === 'kropp', JSON.stringify(med)); prov('utan hindret är det bröstet som ligger långt framför huvudet', utan && utan.del === 'kropp', JSON.stringify(utan)); }
{ const [r] = norm(v(0, 1.7, 0), v(0, 1.68, -10)), h = kroppstraff(v(0, 1.7, 0), r, man(), 60); prov('huvudskott är huvudskott', h && h.del === 'huvud', JSON.stringify(h)); }
{ // den bit där kulans bana delas får aldrig göra ett huvudskott till en kroppsträff
  const [r] = norm(v(0, 1.6, 0), v(0, 1.6, -10)); const hel = kroppstraff(v(0, 1.6, 0), r, man(), 60); let samma = true;
  for (let g = 9.5; g < 10.3; g += 0.01) { const a = kroppstraff(v(0, 1.6, 0), r, man(), g), b = a || kroppstraff(v(0, 1.6, -g), r, man(), 60); if (!b || b.del !== hel.del) samma = false; }
  prov('samma kroppsdel var än banan delas', hel && samma, JSON.stringify(hel)); }
{ // liggande man bakom en låg vall: handen ligger framför vallen, bröstet bakom den
  const tp = { hk: v(0, 0.3, -20), hals: v(0, 0.2, -20.2), backen: v(0, 0.12, -20.8), hoftH: v(-0.1, 0.1, -20.9), knaH: v(-0.1, 0.1, -21.3), fotH: v(-0.1, 0.1, -21.7), hoftV: v(0.1, 0.1, -20.9), knaV: v(0.1, 0.1, -21.3), fotV: v(0.1, 0.1, -21.7), axelH: v(-0.2, 0.18, -20.2), armbH: v(-0.25, 0.08, -19.9), handH: v(-0.05, 0.12, -19.6), axelV: v(0.2, 0.18, -20.2), armbV: v(0.25, 0.08, -19.9), handV: v(0.05, 0.14, -19.5) };
  const o = v(0.05, 0.5, 0), [r] = norm(o, v(0.05, 0.14, -19.5)), h = kroppstraff(o, r, tp, 19.75, 19.75), utan = kroppstraff(o, r, tp, 60);
  prov('liggande: handen framför vallen träffas', h && h.del === 'arm' && h.t < 19.75, JSON.stringify(h)); prov('liggande utan vall: kulan tar i kroppen bakom handen', utan && utan.del === 'kropp', JSON.stringify(utan)); }
{ // tusen kulor mot en man bakom en låg mur: allt som sticker upp eller fram räknas, inget bakom muren
  let missad = 0, falsk = 0, slump = 7; const r01 = () => (slump = (slump * 16807) % 2147483647) / 2147483647, RS = {}, tp = man(), delar = [['hk', 'hk', Y.huvud.radie], ['hals', 'backen', Y.kropp.radie], ['axelH', 'armbH', Y.arm.radie], ['armbH', 'handH', Y.arm.radie], ['axelV', 'armbV', Y.arm.radie], ['armbV', 'handV', Y.arm.radie], ['hoftH', 'knaH', Y.ben.radie], ['knaH', 'fotH', Y.ben.radie], ['hoftV', 'knaV', Y.ben.radie], ['knaV', 'fotV', Y.ben.radie]];
  for (let i = 0; i < 4000; i++) { const mal = v((r01() - 0.5) * 0.7, 0.9 + r01(), -10 + r01() * 0.6), [r] = norm(oga, mal), murT = 9.72 / -r.z, h = oga.y + r.y * murT < 1.3 ? murT : Infinity;      // muren: 1,3 m hög, 9,72 m bort
    let fri = false; for (const [a, b, rad] of delar) { motStracka(oga, r, tp[a], tp[b], RS); if (RS.d < rad && RS.t - Math.sqrt(rad * rad - RS.d * RS.d) * 0.8 <= h) fri = true; }
    const t = kroppstraff(oga, r, tp, Number.isFinite(h) ? h : 60, h); if (fri && !t) missad++; if (!fri && t) falsk++; if (t && t.t > h) falsk++; }
  prov('allt som syns framför eller över muren kan träffas', missad === 0, missad); prov('inget bakom muren träffas', falsk === 0, falsk); }
{ // den som nyss har börjat om
  const s = o => ({ lever: true, omrade: 'a', skyddad: true, sida: 1, tp: man(), ...o }), slut = v(0, 1.25, -30), vem = o => skyddadPaVagen([s(o)], oga, slut, 'a');
  prov('skott mot en skyddad motspelare märks', !!vem({})); prov('… inte när han inte är skyddad', !vem({ skyddad: false })); prov('… inte när han är en egen kamrat', !vem({ ilag: true, sida: 0 })); prov('… inte när skottet går bredvid', !skyddadPaVagen([s({})], oga, v(6, 1.25, -30), 'a')); prov('… inte när kulan stannade före honom', !skyddadPaVagen([s({})], oga, v(0, 1.25, -6), 'a')); prov('… inte på en annan plats', !vem({ omrade: 'b' })); prov('… inte när han syns bakom muren', !vem({ synlig: false })); }
console.log(`Kulans väg mot kroppen: ${ok} av ${ok + fel} rätt`); process.exit(fel ? 1 : 0);
