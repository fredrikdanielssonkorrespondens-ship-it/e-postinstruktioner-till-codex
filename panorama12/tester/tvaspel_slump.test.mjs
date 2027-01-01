// Slumpade matcher mellan två telefoner med fördröjning och skärmar som släcks. Dödsfallen ska räknas rätt, och ställningen ska bli lika på båda.
// Kör: node tester/tvaspel_slump.test.mjs [antal] [skott per bildruta]
import { skapaDuell, DUELLVAL } from '../js/nat/duell.js';
function slump(fro) { let s = fro >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function match(fro, langd = 240, takt = .012) {
  const r = slump(fro), A = {}, B = {}; let t = 0;
  for (const [X, namn] of [[A, 'a'], [B, 'b']]) { X.D = skapaDuell({ rum: 'x' + namn }); X.P = { halsa: 100, lever: true }; X.in = []; X.namn = namn; X.dodsfall = 0; X.slut = []; X.D.ansluten(true); X.D.spelarNu(true); X.ritas = true; X.gar = 1 + r() * .3; }
  const ut = (fran, till) => { for (const m of fran.D.hamtaUt()) till.in.push([t + .03 + r() * .12, JSON.parse(JSON.stringify(m))]); };
  const ordna = X => { let sist = 0; for (const k of X.in) { k[0] = Math.max(k[0], sist); sist = k[0]; } };
  const steg = (X, Y, dt) => {
    while (X.in.length && X.in[0][0] <= t) { const m = X.in.shift()[1]; if (m.t === 'tr' && !X.ritas && t - (X.sist || 0) > 3) X.D.skydda(); if (m.t === 'st' && !X.P.lever && X.D.lever) X.D.minHalsa(X.P.halsa, false); X.D.tagEmot(m); }
    if (!X.ritas) return; X.sist = t;
    X.D.minHalsa(X.P.halsa, X.P.lever); X.D.steg(dt); X.P.skyddad = X.D.skyddad || X.D.fas !== 'spel';
    for (const h of X.D.hamtaHandelser()) {
      if (h.typ === 'traffad') { if (h.liv === X.D.liv && X.D.fas === 'spel' && X.P.lever) { X.P.halsa -= h.del === 'huvud' ? 100 : h.del === 'kropp' ? 45 : 25; if (X.P.halsa <= 0) { X.P.halsa = 0; X.P.lever = false; X.dodsfall++; } } }
      else if (h.typ === 'omstart' || h.typ === 'nymatch') { X.P.halsa = 100; X.P.lever = true; X.D.borjatOm(); if (h.typ === 'nymatch') { X.dodsfall = 0; } }
      else if (h.typ === 'slut') X.slut.push([X.D.match, h.jag, h.mot, h.vann]);
      X.P.skyddad = X.D.skyddad || X.D.fas !== 'spel';
    }
    ut(X, Y); ordna(Y);
  };
  const fel = [], klara = new Set(); let sistaSlut = -1, olika = 0;      // klara = matcher där båda hade sett slutet innan någon valde Ny match
  for (let i = 0; i < langd * 60; i++) { t = i / 60; const dt = 1 / 60;
    for (const [X, Y] of r() < .5 ? [[A, B], [B, A]] : [[B, A], [A, B]]) {
      steg(X, Y, dt);
      if (X.D.dod !== X.dodsfall && X.D.fas === 'spel' && X.P.lever && X.ritas) fel.push(['räknat', X.namn, X.D.dod, X.dodsfall, t.toFixed(2)]);
      if (X.ritas && X.P.lever && r() < takt) { X.D.skot(); if (r() < .9) X.D.traff(['huvud', 'kropp', 'ben'][Math.floor(r() * 3)], [0, 1, 0], .1, 0); }
      if (r() < .0006) { X.ritas = !X.ritas; if (X.ritas) X.D.skydda(); }
      if (X.D.fas === 'slut') { if (sistaSlut < 0) sistaSlut = t; if (t - sistaSlut > 5 && r() < .02) { if (Y.D.match === X.D.match && Y.D.fas === 'slut' && X.ritas && Y.ritas && !X.in.length && !Y.in.length) klara.add(X.D.match); X.D.nyMatch(); sistaSlut = -1; } } else if (A.D.fas === 'spel' && B.D.fas === 'spel') sistaSlut = -1;
    } }
  for (const X of [A, B]) { X.ritas = true; } for (let i = 0; i < 400; i++) { t += 1 / 60; steg(A, B, 1 / 60); steg(B, A, 1 / 60); }
  const pa = A.D.poang, pb = B.D.poang; if (A.D.match !== B.D.match || pa.jag !== pb.mot || pa.mot !== pb.jag) fel.push(['poäng', A.D.match, B.D.match, JSON.stringify(pa), JSON.stringify(pb)]);
  // Samma sista resultat per match hos båda
  const sl = X => { const m = new Map(); for (const [n, j, o, v] of X.slut) m.set(n, [j, o, v]); return m; }, sa = sl(A), sb = sl(B);
  for (const [n, [j, o, v]] of sa) { const q = sb.get(n); if (q && (klara.has(n) || n === A.D.match && n === B.D.match) && (q[0] !== o || q[1] !== j || (v === null ? q[2] !== null : q[2] !== !v))) olika++, fel.push(['slut', n, j, o, v, q.join()]); }
  return { fel, matcher: A.D.match, oavgjort: [...sa.values()].filter(v => v[2] === null).length };
}
let n = 0, m = 0, o = 0; const alla = [];
for (const takt of process.argv[3] ? [+process.argv[3]] : [.012, .02, .12]) for (let f = 1; f <= +(process.argv[2] || 60); f++) { const r = match(f * 7919, 240, takt); n += r.fel.length ? 1 : 0; m += r.matcher; o += r.oavgjort; if (r.fel.length) alla.push([takt, f, r.fel[0].join(' ')]); }
console.log(n ? 'FEL: ' + n + ' körningar\n' + alla.slice(0, 6).map(a => a.join(': ')).join('\n') : `TVÅ SPELARE: ${m} slumpade matcher räknade lika på båda sidor, ${o} oavgjorda`); process.exitCode = n ? 1 : 0;
