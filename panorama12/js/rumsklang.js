// Rumsklang för Panorama 12. Samma skott låter olika på fältet, i skogen, i bygatan, inne i ett hus, i en ruin, i en kyrka och i en bunker.
// Från CHATT 3. Ren Web Audio, inga beroenden. EN ConvolverNode, en kanal, högst en klang åt gången.
//
// KOPPLA IN I js/ljud.js (tre rader, inget annat ändras):
//   1. överst:            import { skapaRumsklang, RUMFILER } from './rumsklang.js';      och lägg ...RUMFILER sist i LJUDFILER
//   2. sist i bygg():     rum = skapaRumsklang(ctx, ut, n => buf[n], eko);                (let rum = null; bredvid eko)
//   3. i spela():         const g = kedja(s, o, p); if (rum) rum.skicka(g, namn, p.d, !o.pos);
// Lägg till i det som returneras:   plats(namn) { if (rum) rum.satt(namn); }
// I spelslingan, två gånger i sekunden:   ljud.plats(platsAv({ ... }))   eller banans egna zoner. Att sätta samma plats igen kostar inget.
//
// styrka = nivån på klangen, uppmätt med ett gevärsskott. svans = hur mycket av ekosvansen (skott_eko_a) som ska vara kvar på platsen.
export const RUM = {
  falt:  { fil: 'rum_falt_m',  styrka: 0.30, svans: 1 },
  skog:  { fil: 'rum_skog_m',  styrka: 0.44, svans: 0.5 },
  gata:  { fil: 'rum_gata_m',  styrka: 0.90, svans: 0.4 },
  ruin:  { fil: 'rum_ruin_m',  styrka: 0.86, svans: 0.4 },
  hus:   { fil: 'rum_hus_m',   styrka: 1.80, svans: 0 },
  kyrka: { fil: 'rum_kyrka_m', styrka: 0.68, svans: 0 },
  lada:  { fil: 'rum_lada_m',  styrka: 0.65, svans: 0, egen: true },
  bunker: { fil: 'rum_bunker_m', styrka: 1.20, svans: 0, egen: true }         // betong: kort och hårt. egen: filen ligger hos banan som har rummet (BANLJUD i ljudkarta.js)
};
export const RUMFILER = Object.values(RUM).filter(r => !r.egen).map(r => r.fil);
// Hur mycket av varje ljud som skickas till rummet. Första träffen gäller: [filnamn, andras, eget].
const MANGD = [
  [/fjarran|langt|radio|knapp|uppdrag|du_foll|forstarkning|puls|flas|andning|skott_eko|mg42_fri|svans_|^rum_|^bakgrund|^skog_|^ang_|^mas_|^masar_|^vagor_/, 0, 0],      // ekot finns redan i filen, eller ljudet sitter i spelarens huvud
  [/_nara_|_salva|explosion|kanon/, 0.6, 1],
  [/^kompis_[abc]_|^fiende_|^rop_|^skrik|^smarta/, 0.7, 0.7],
  [/^steg_betong/, 0.9, 0.9],
  [/./, 0.5, 0.5]                                                                                                                      // steg, mekanik, hylsor, träffar, dörrar
];
export function mangd(namn, d = 0, eget = false) {
  const r = MANGD.find(m => m[0].test(namn)), v = r[eget ? 2 : 1]; return v * Math.max(0, Math.min(1, (90 - d) / 50));                    // tonas bort mellan 40 och 90 m
}
export function skapaRumsklang(ctx, ut, hamtaBuffert, gammaltEko = null) {
  if (!ctx || !ctx.createConvolver) return null;
  const in_ = ctx.createGain(), retur = ctx.createGain(), bussar = {}, NER = 0.15, UPP = 0.3; let k = null, plats = '', onskad = '', byter = 0; retur.gain.value = 0; retur.connect(ut);
  function ladda(namn) {
    const b = hamtaBuffert(RUM[namn].fil); if (!b) return false; const ny = ctx.createConvolver(); ny.buffer = b; ny.connect(retur); in_.connect(ny);
    if (k) { try { in_.disconnect(k); k.disconnect(); } catch (e) { /* redan loss */ } } k = ny; plats = namn; const t = ctx.currentTime; retur.gain.cancelScheduledValues(t); retur.gain.setValueAtTime(0, t); retur.gain.linearRampToValueAtTime(RUM[namn].styrka, t + UPP);
    if (gammaltEko) { try { gammaltEko.disconnect(); } catch (e) { /* redan loss */ } gammaltEko = null; }                                // spelets två fördröjningar tystnar när rummet tar över
    return true;
  }
  // Byt plats: klangen tonas ner, filen byts och klangen tonas upp. Är filen inte avkodad än görs ett nytt försök vid nästa anrop.
  function satt(namn) {
    if (!RUM[namn] || (namn === onskad && (byter || plats === namn))) return; onskad = namn; if (byter) return; if (!k) { ladda(namn); return; }
    const t = ctx.currentTime, g = retur.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + NER);
    byter = setTimeout(() => { byter = 0; if (!ladda(onskad)) { const u = ctx.currentTime; g.setValueAtTime(0, u); g.linearRampToValueAtTime(RUM[plats].styrka, u + UPP); onskad = plats; } }, NER * 1000 + 30);
  }
  // Fyra fasta nivåer i stället för en Gain per ljud: billigare när mycket låter samtidigt.
  function buss(v) { const n = v > 0.85 ? 1 : v > 0.6 ? 0.7 : v > 0.35 ? 0.5 : 0.2; if (!bussar[n]) { bussar[n] = ctx.createGain(); bussar[n].gain.value = n; bussar[n].connect(in_); } return bussar[n]; }
  function skicka(nod, namn, d = 0, eget = false) {
    if (namn === 'skott_eko_a' && plats) { nod.gain.value *= RUM[plats].svans; return; }
    const v = mangd(namn, d, eget); if (k && nod && v > 0.08) nod.connect(buss(v));
  }
  return { satt, skicka, get plats() { return plats; } };
}
// Var står spelaren? Avstånd i meter från fem strålar (Infinity om inget träffas) och antalet träd inom 12 m. zon = banans eget besked, till exempel 'kyrka'.
export function platsAv({ upp = Infinity, vanster = Infinity, hoger = Infinity, fram = Infinity, bak = Infinity, stammar = 0, zon = '' } = {}) {
  if (RUM[zon]) return zon; if (stammar >= 5) return 'skog'; if (upp < 6) return 'hus';
  const smalt = (a, b) => a < 9 && b < 9, sidor = [vanster, hoger, fram, bak].filter(v => v < 9).length; return sidor >= 4 ? 'ruin' : smalt(vanster, hoger) || smalt(fram, bak) ? 'gata' : 'falt';
}
