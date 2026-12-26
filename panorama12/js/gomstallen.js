// Gömställen i häckar och snår: en öppning i löven att skjuta ut genom, på knä.
// Banans fil säger var de är (gomstallen i <bana>_bana.json, från miljöchatten):
//   { id, x, z (där skytten sitter), ut (riktning rakt ut genom öppningen: 0 = norrut, π/2 = österut), stallning: ['kna'], oppning: { x, y, z, bredd, hojd }, sort: 'hack' | 'buske' }
// Soldaterna använder dem som skyddsplatser (js/grupp.js): de smyger in, lägger sig under löven, går upp på knä och skjuter, och lägger sig igen.
// I häcken stoppar jordvallen kulorna. I snåret stoppar ingenting kulorna: där är det bara att man inte syns som skyddar.
export const GOMVAL = {
  vinkel: 0.23,          // så långt åt sidan från rakt ut går det att skjuta (13 grader: löven börjar där)
  poang: { hack: 7, buske: 4 },      // hur gärna en soldat väljer ett gömställe framför en mur eller ett dike
  isar: 30,              // två soldater i samma grupp sitter inte i gömställen närmare varandra än så (annars avslöjar den ene den andre)
};
// Gör om banans lista till skyddsplatser av typen 'gom'. Ger samma lista tillbaka om banan inte har några.
export function medGomstallen(skydd, gomstallen, hojd) {
  if (!gomstallen || !gomstallen.length) return skydd;
  const nya = gomstallen.filter(g => (g.stallning || ['kna']).includes('kna')).map(g => ({ id: g.id, typ: 'gom', sort: g.sort || 'buske', x: g.x, z: g.z, y: hojd ? hojd(g.x, g.z) : undefined, riktning: g.ut, lag: 'ligg', eld: { x: g.x, z: g.z, st: 'kna' }, oppning: g.oppning || null }));
  return { ...(skydd || {}), platser: [...((skydd || {}).platser || []), ...nya], oppningar: (skydd || {}).oppningar || [] };
}
const vink = a => Math.atan2(Math.sin(a), Math.cos(a));
// Går det att skjuta mot hotet h härifrån, och är han dold när han ligger ner? ser: gångnätets koll av fri sikt och fri skottlinje.
export function provaGom(p, h, { K, hojd, ser }) {
  if (Math.abs(vink(Math.atan2(h.x - p.x, -(h.z - p.z)) - p.riktning)) > GOMVAL.vinkel) return null;
  const y = hojd(p.x, p.z); if (K.fritt(h.x, h.y, h.z, p.x, y + 0.3, p.z, 'sikt')) return null;       // syns också när han ligger
  if (!ser(p.x, p.z, y, 'kna', h)) return null;
  return { x: p.x, z: p.z, y, lag: 'ligg', eld: { x: p.x, z: p.z, st: 'kna' }, skottsaker: !K.fritt(h.x, h.y, h.z, p.x, y + 0.3, p.z, 'kula') };
}
