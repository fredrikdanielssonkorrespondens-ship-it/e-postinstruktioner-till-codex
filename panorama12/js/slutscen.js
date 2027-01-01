// Panorama 12 – slutscen: så slutar ett vunnet uppdrag i ensamspelet. Ren räkning, inget Three.js.
//
// Den siste tysken slåss inte alltid till sista kulan. Har han varit ensam kvar en stund kan han ge upp: han reser sig, lägger geväret på marken och
// sträcker upp händerna. Då är uppdraget vunnet. Efteråt jublar en kamrat och en annan andas ut. Båda syns i en kort film (js/repris.js, startScen).
//
//   const U = skapaUppgivning({ chans, slump, hojd, fri, fritt });  const svar = U.steg(dt, denSiste, spelaren);   // null, eller { riktning, kam } när han ger upp
//   const J = jubelscen(kamraterna, spelaren, { hojd, fritt, bak });                                              // null, eller { l, p, kam, riktning }
//
// Rörelserna är ChatGPT:s (Slutscen_V1): Ger_Upp, Hander_Upp, Jubel och Andas_Ut. Geväret följer klippets egen led, ner på marken och kvar där.
const hyp = Math.hypot, lever = s => s && s.lever && s.synlig !== false;

export const SLUTSCEN = {
  ger: { langd: 2.4, tid: 4.1 }, jubel: { langd: 2.6, tid: 2.9 }, andas: { langd: 3.2 },      // klippens längd, och hur länge filmen är (s)
  chans: { latt: 0.75, normal: 0.55, svar: 0.35 },      // så ofta ger den siste upp, efter svårighet
  ensam: [7, 26],                                       // så länge har han varit ensam (s): efter den första tiden räcker en kula intill, efter den andra ger han upp ändå
  gevar: { hoger: 0.546, fram: 0.58, halv: 0.5, hojd: 0.13, luta: 0.24, ner: [0.72, 1.1] },      // där geväret läggs, räknat från honom (m), dess halva längd, hur mycket marken får skilja där och hur mycket den får luta längs geväret. ner: under den tiden i klippet går det över till markens lutning
  avstand: [3.5, 2.9, 2.3], oga: 1.28, sving: 0.34, snett: 0.3,    // kameran: så långt ifrån, så högt över marken, hur mycket den går runt, och hur snett han står mot den
  ljus: 0.75,                                           // så mycket hellre står kameran på solsidan (jämfört med 0,55 för varje radian från det önskade hållet)
  ljud: { slutGer: [[0.26, 'knan_1'], [1.08, 'gevar'], [1.24, 'knan_2'], [1.52, 'armar']], slutJubel: [[0.09, 'rem']] },      // när ljuden börjar i klippen (s): ner på knä, kolven i marken, upp igen, händerna upp, och remmen när geväret lyfts
  kamrat: { langst: 70, par: 9 }                                   // så långt bort får kamraten vara, och så nära den förste ska den andre stå för att vara med
};

// De ljud som börjar mellan tiden fran och till i ett klipp.
export const slutljud = (klipp, fran, till, val = SLUTSCEN) => (val.ljud[klipp] || []).filter(([t]) => t >= fran && t < till).map(([, vad]) => vad);
export const SLUTFILER = ['knan_1', 'knan_2', 'gevar_1', 'gevar_2', 'armar', 'rem_1', 'rem_2'];      // modeller/slut/slut_*.mp3

// En plats för kameran runt en man vid p. vill = åt vilket håll från honom den helst står. Fri sikt till huvud, bröst och knän, och hela vägen den rör sig.
const RUNT = [0, 0.4, -0.4, 0.8, -0.8, 1.25, -1.25, 1.8, -1.8, 2.4, -2.4, Math.PI];
export function kameraplats(p, vill, { hojd, fritt = () => true, passar = () => true, runt = RUNT, ljus = null, val = SLUTSCEN }) {      // ljus = åt vilket håll solen står (samma vinkel som vill)
  let bast = null, n0 = -9;
  for (const D of val.avstand) for (const k of runt) {
    const v = vill + k; if (!passar(v)) continue; let n = 0;
    for (const u of [-0.5, 0, 0.5]) { const a = v + u * val.sving, x = p.x + Math.sin(a) * D, z = p.z - Math.cos(a) * D, y = kamerahojd(p, x, z, hojd, val); if (y - p.y > 2.4 || hojd(x, z) - p.y < -1.6) continue; for (const h of [1.62, 1.15, 0.6]) if (fritt(p.x, p.y + h, p.z, x, y, z)) n += h > 1 ? 1 : 0.5; }
    n -= Math.abs(k) * 0.55 + (val.avstand[0] - D) * 0.7; if (n <= 3.2) continue; if (ljus !== null) n += val.ljus * Math.cos(v - ljus); if (n > n0) { n0 = n; bast = { v, D }; }
  }
  return bast;
}
export const kamerahojd = (p, x, z, hojd, val = SLUTSCEN) => Math.max(p.y + val.oga - 0.35, Math.min(p.y + val.oga + 0.9, hojd(x, z) + val.oga));

// Går det att lägga geväret på marken om han står vänd åt r? Marken ska vara lika hög där som under hans fötter, slät, och inget får stå i vägen. På en sluttning står han därför på snedden.
export function kanLagga(p, r, { hojd, fri = () => true, val = SLUTSCEN }) {
  const G = val.gevar, fx = Math.sin(r), fz = -Math.cos(r), x = p.x + fx * G.fram - fz * G.hoger, z = p.z + fz * G.fram + fx * G.hoger, h = u => hojd(x + fx * G.halv * u, z + fz * G.halv * u), m = h(0);
  return fri(x, z) && Math.abs(m - p.y) <= G.hojd && Math.abs(h(1) - h(-1)) <= G.luta * 2 && Math.abs((h(1) + h(-1)) / 2 - m) < 0.06;
}

// Bara den som står på sina egna ben på marken, och inte är mitt i något annat, kan ge upp.
const upptagen = s => !!(s.aker || s.skal || s.styrd || s.kastar || s.klattrar || s.golv != null || s.fk || s.omrade !== 'a');

export function skapaUppgivning({ chans = 0.5, slump = Math.random, hojd, fri = () => true, fritt = () => true, ljus = null, val = SLUTSCEN }) {
  const vill = slump() < chans; let den = null, t = 0, sett = 0, prov = 0;
  return { vill, get t() { return t; }, steg(dt, s, mot) {
    if (!vill || !lever(s)) { den = null; return null; } if (s !== den) { den = s; t = 0; prov = 0; sett = s.beskjuten || 0; }
    t += dt; prov -= dt; if (t < val.ensam[0] || !((s.beskjuten || 0) > sett || t > val.ensam[1]) || prov > 0) return null; prov = 0.8; if (upptagen(s)) return null;      // går det inte just här provar han igen när han har flyttat sig
    const p = { x: s.x, y: hojd(s.x, s.z), z: s.z }, kam = kameraplats(p, Math.atan2(mot.x - s.x, -(mot.z - s.z)), { hojd, fritt, val, ljus, passar: v => kanLagga(p, v + val.snett, { hojd, fri, val }) });
    return kam && { riktning: kam.v + val.snett, kam, p };
  } };
}

// Vem jublar, och varifrån syns det bäst? bak = { x, z }: det som helst ska synas bakom honom (höjden de har försvarat sig mot).
export function jubelscen(kamrater, spelare, { hojd, fritt = () => true, bak = null, val = SLUTSCEN }) {
  const l = kamrater.filter(s => lever(s) && !upptagen(s) && hyp(s.x - spelare.x, s.z - spelare.z) < val.kamrat.langst).sort((a, b) => hyp(a.x - spelare.x, a.z - spelare.z) - hyp(b.x - spelare.x, b.z - spelare.z));
  for (const s of l) {
    const p = { x: s.x, y: hojd(s.x, s.z), z: s.z }, vill = bak ? Math.atan2(p.x - bak.x, -(p.z - bak.z)) : Math.atan2(spelare.x - p.x, -(spelare.z - p.z)); let kam = null;
    // står någon till en bit bakom honom i den vinkeln ska han synas bredvid i bilden
    for (const o of l) { const d = hyp(o.x - s.x, o.z - s.z); if (o === s || kam || d < 1.6 || d > val.kamrat.par) continue; const v = Math.atan2(s.x - o.x, -(s.z - o.z)), D = val.avstand[0], sn = 0.15 * (D + d) / d; if (Math.cos(v - vill) > 0.45) kam = kameraplats(p, v, { hojd, fritt, val, runt: [sn, -sn] }); }
    kam = kam || kameraplats(p, vill, { hojd, fritt, val }); if (!kam) continue;
    const andra = l.filter(o => o !== s && hyp(o.x - s.x, o.z - s.z) < val.kamrat.par && hyp(o.x - (s.x + Math.sin(kam.v) * kam.D), o.z - (s.z - Math.cos(kam.v) * kam.D)) > 1.4);
    return { l: [s, ...andra], p, kam, riktning: kam.v - val.snett * 0.6 };
  }
  return null;
}
