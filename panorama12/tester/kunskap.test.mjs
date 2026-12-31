// Prov av vad soldaterna vet (js/lag.js, js/grupp.js). Kör: node tester/kunskap.test.mjs
// Efter Spelstudions instruktion (avsnitt 10, "Dold förflyttning"): spelaren syns vid A, hukar sig bakom muren och stannar där, eller kryper bort till B. Allt annat
// är lika: samma slump och samma tider. Så länge ingen har sett eller hört något nytt ska soldaterna göra exakt samma sak i de två körningarna.
import assert from 'node:assert/strict';
import { skapaVarld, fro, hyp, vink } from './stridsim.mjs';
import { skapaKollision } from '../js/kollision.js';
import { skapaGangnat } from '../js/gangnat.js';
import { skapaAnforare } from '../js/grupp.js';
import { sattMark } from '../js/mark.js';
const hojd = () => 5;
function bygg() {
  const K = skapaKollision({ hojd }); K.laggLada({ x: 0, z: 0, bx: 100, bz: 0.4, rot: 0, y0: 4.9, y1: 6.25, material: 'sten', namn: 'mur', ga: true, kula: true, sikt: true });
  for (let i = 0; i < 26; i++) { const x = -39 + (i % 13) * 6.5, z = i < 13 ? -52 : -70; K.laggLada({ x, z, bx: 2.6, bz: 0.5, rot: 0, y0: 4.9, y1: 6.05, material: 'sten', namn: 'mur', ga: true, kula: true, sikt: true }); }
  const nat = skapaGangnat({ K, hojd, grans: { x0: -60, x1: 60, z0: -100, z1: 30 } }); nat.forbered(); return { K, hojd, nat, bana: { oppningar: [] } };
}
// flytt: så fort han kryper åt sidan när han har gömt sig (m/s). hidden: hur länge han är gömd
export function kor(n, { flytt = 0, syns = 6, gomd = 14, dt = 1 / 30 } = {}) {
  const W = skapaVarld(bygg(), { slump: fro(n) }), P = W.spelare({ x: 0, z: 1.3, sida: 0, riktning: 0 }); P.ododlig = true; const l = [-9, -3, 3, 9].map((x, i) => W.soldat({ x, z: -73, sida: 1, roll: 'skytt', riktning: Math.PI }));
  const A = skapaAnforare({ nat: W.nat, hojd, x: 0, z: -72, mal: [[0, -72]], lage: 'forsvar', slump: W.slump }), G = W.grupp({ sida: 1, ledare: A, soldater: l, anforare: A }), spar = [];
  for (let t = 0; t < syns + gomd; t += dt) {
    const g = t >= syns; P.oga = g ? 0.7 : 1.6; P.fartNu = g ? flytt : 0; if (g) P.x += flytt * dt; W.steg(dt);
    if (g) spar.push({ t: t - syns, hot: G.G.hot && [G.G.hot.x, G.G.hot.z], l: l.map(s => ({ r: s.riktning, lage: s.grp.lage, st: s.stallning, x: s.x, z: s.z, sikt: s.sikt, mal: !!s.mal, skott: s.skott })) });
  }
  return { spar, sedd: l.some(s => s.skott > 0) || !!G.G.hot, l };
}
const slut = { langst: 0, grader: 0, hot: 0, par: 0, skott: 0 };
for (let n = 1; n <= 12; n++) {
  const a = kor(n), b = kor(n, { flytt: 1.4 }); assert.ok(a.sedd, 'de har sett honom innan han gömmer sig'); slut.par++;
  for (let i = 0; i < a.spar.length; i++) {
    const p = a.spar[i], q = b.spar[i]; for (let k = 0; k < 4; k++) { const d = Math.abs(vink(p.l[k].r - q.l[k].r)) * 57.3; if (d > 0.05) { slut.grader = Math.max(slut.grader, d); slut.langst = Math.max(slut.langst, p.t); } if (p.l[k].skott !== q.l[k].skott) slut.skott++; }
    if (p.hot && q.hot) slut.hot = Math.max(slut.hot, hyp(p.hot[0] - q.hot[0], p.hot[1] - q.hot[1]));
  }
}
console.log('dold förflyttning:', slut.par, 'par · största skillnad i blickens riktning', slut.grader.toFixed(2), 'grader · senast vid', slut.langst.toFixed(1), 's · skillnad i var de tror att han är', slut.hot.toFixed(2), 'm');
if (!process.argv.includes('mat')) { assert.equal(slut.grader, 0, 'ingen vrider sig efter en spelare som han inte ser'); assert.equal(slut.hot, 0, 'ingen vet vart han tog vägen'); }
