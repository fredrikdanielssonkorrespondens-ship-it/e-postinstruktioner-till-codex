// Huset vid bron: när en grupp har kommit ända fram (leden är slut) ska den fortsätta mot oss, två man åt gången, och inte bli sittande vid grinden.
// Spelchatten 31 december: "anfallet varierar … närmast 22 m efter 8 min, sedan 90–105 m bort". Här faller alla andra genast, så att bara lastbilens fyra är kvar.
// De fyra kan inte falla: annars mäter provet hur bra kamraterna skjuter, och en stupad grupp ser ut som en som har blivit sittande.
// node tester/slutanfall.test.mjs   (banan husbro finns bara i det låsta paketet, annars hoppas provet över)
import { existsSync } from 'node:fs';
let fel = 0; const ok = (namn, v, vad = '') => { console.log((v ? 'ok  ' : 'FEL ') + namn + (vad !== '' ? '  (' + vad + ')' : '')); if (!v) fel++; };
if (!existsSync(new URL('../banor/husbro/husbro_bana.json', import.meta.url))) console.log('  (husbro finns inte här: provet hoppas över)');
else {
  const { SCENARIER } = await import('../js/ensam.js'), { laddaBana, skapaVarld, skapaGruppstrid, fro, hyp } = await import('./stridsim.mjs'), B = laddaBana('husbro'), { K, hojd: H } = B, sc = SCENARIER.husbrostrid, q = v => ({ x: v.x ?? v[0], z: v.z ?? v[1], riktning: v.riktning || 0 }), dt = 1 / 30, tid = [];
  for (const f of [1, 2, 3, 4, 5, 6, 7, 8]) {
    const slump = fro(f * 7919 + 13), W = skapaVarld(B, { slump }), P = W.spelare({ ...q(B.bana.start.A), sida: 0 }); P.ododlig = true; P.halsa = 1e6;
    const lastbil = { tur: { nara: () => false, pa: () => [-25, -141] }, nollstall() {}, redo: () => true, kor(l, klart) { l.forEach((s, i) => { s.x = 90 + (i % 2) * 2; s.z = -37 + i * 1.6; s.y = H(s.x, s.z); }); klart(l); } };
    const E = skapaGruppstrid({ soldater: W.soldater, spelare: { P }, ledare: P.ledare, nat: B.nat, K, hojd: H, start: { A: q(B.bana.start.A), B: q(B.bana.start.B) }, platser: B.skydd, undvik: W.undvik, fonster: B.fonster, slump, lastbil }); E.starta('husbrostrid', 'normal'); const L = E.L; let nar = null, fram = null;
    for (let i = 0; i < 620 * 30 && fram === null; i++) {
      W.steg(dt); E.uppdatera(dt); if (i % 30) continue; const gr = L.grupper.filter(o => o.G && !o.ksp && !o.bas && o.gi >= 0); if (i >= 60) for (const o of gr) if (o.gi !== 2) for (const s of o.l) if (s.lever && s.synlig !== false && s.grp) { s.halsa = 0; s.lever = false; s.dodT = 0; s.order = null; }
      const o = gr.find(g => g.gi === 2); if (!o) continue; for (const s of o.l) s.halsa = 1e6; if (!o.A.paLed) nar ??= i / 30; if (o.l.some(s => s.lever && hyp(s.x - P.x, s.z - P.z) < 25)) fram = i / 30;
    }
    tid.push(nar === null ? null : (fram ?? 620) - nar);
  }
  ok('gruppen kommer till slutet av leden', tid.every(t => t !== null), tid.map(t => t && t.toFixed(0)).join(' ')); const m = tid.reduce((a, b) => a + (b ?? 620), 0) / tid.length; ok('och är framme hos oss inom två och en halv minut i snitt', m < 150, m.toFixed(0) + ' s'); ok('ingen blir sittande', Math.max(...tid) < 240, Math.max(...tid).toFixed(0) + ' s');
}
if (fel) { console.log(fel + ' FEL'); process.exit(1); } console.log('allt ok');
