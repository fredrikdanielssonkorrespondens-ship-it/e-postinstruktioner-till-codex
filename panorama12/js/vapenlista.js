// Panorama 12 – gevären man kan välja mellan. En rad per gevär: vill man lägga till ett till görs det här.
// Alla mått är i meter i gevärets egna mått (pipan pekar mot -z). sikte: 'rodpunkt', 'kikare', 'kikare6', 'kikare10', 'jarn' eller 'mgjarn'.
//   oga = var ögat ligger när man siktar.   lut = riktlinjens lutning (radianer).   lins = [linsens z, linsens radie].
// skada = så stor del av en gevärskulas skada som kulan gör (1 om inget står). Används inte för träffar just nu: där slår alla vapen lika hårt (js/traffregler.js).
// Ordningen på raderna får inte ändras: i en duell skickas vapnet som sitt nummer i listan (js/nat/natspel.js). Nya vapen läggs sist.
import { SIKTLAGE } from './sikte.js';
import { KIKARLAGE } from './kikarsikte.js';

const GARAND = { modell: 'garand', magasin: 8, klamrar: 11, v0: 853, skottTid: 0.2, laddTid: 2.7, repeter: false, ljud: 'skott_garand', mynning: [-0.0125, 0.163, -0.545], bakpunkt: [-0.0125, 0.15, 0.2], hylsport: [0.012, 0.172, 0.1], greppH: [-0.0125, 0.104, 0.292], greppV: [-0.0125, 0.147, -0.165] };
const KIKARGEVAR = { ...GARAND, modell: 'kar98k', skottTid: 1.05, repeter: true, oga: [KIKARLAGE.x, KIKARLAGE.y, 0.3], lut: 0, lins: [0.195, 0.0145], bild: 640, mynning: [-0.0134, 0.16, -0.565], greppH: [-0.0134, 0.101, 0.292], greppV: [-0.0134, 0.15, -0.165] };
export const VAPEN = {
  garand: { ...GARAND, namn: 'M1 Garand, rödpunkt', under: 'Röd prick i ett litet sikte. Zoom 1–4 gånger. 8 skott.', sikte: 'rodpunkt', oga: [SIKTLAGE.x, SIKTLAGE.y, 0.275], lut: 0, lins: [SIKTLAGE.z + 0.012, 0.0185], bild: 256 },
  kar98k: { ...GARAND, modell: 'kar98k', namn: 'Kar 98k, kikarsikte', under: 'Stor kikarbild med hårkors. Zoom 2–8 gånger. 5 skott, och slutstycket dras efter varje.', sikte: 'kikare', magasin: 5, klamrar: 12, v0: 760, skottTid: 1.05, repeter: true, ljud: 'skott_kar98k', oga: [KIKARLAGE.x, KIKARLAGE.y, 0.3], lut: 0, lins: [0.195, 0.0145], bild: 640, mynning: [-0.0134, 0.16, -0.565], greppH: [-0.0134, 0.101, 0.292], greppV: [-0.0134, 0.15, -0.165] },
  garandjarn: { ...GARAND, namn: 'M1 Garand, vanligt sikte', under: 'Ringsikte och korn, som i verkligheten. Ingen zoom. 8 skott.', sikte: 'jarn', oga: [-0.0127, 0.18654, 0.36], lut: 0.00157, lins: null },
  springfield: { ...KIKARGEVAR, namn: 'Springfield, kikarsikte 6×', under: 'Fint hårkors med streck. Zoom 3–9 gånger. 5 skott, och slutstycket dras efter varje.', sikte: 'kikare6', magasin: 5, klamrar: 12, v0: 823, ljud: 'skott_springfield', ton: 0xffd6a0 },
  enfield: { ...KIKARGEVAR, namn: 'Enfield, kikarsikte 10×', under: 'Starkast förstoring. Zoom 4–12 gånger. 10 skott, och slutstycket dras efter varje.', sikte: 'kikare10', magasin: 10, klamrar: 6, v0: 744, ljud: 'skott_enfield', ton: 0xb98a62, lada: true },
  // auto = skjuter så länge man håller in. latt = svajar som ett gevär, inte som en tung kulspruta. spridning = extra spridning i radianer.  rekyl = andel av vanlig rekyl.
  mg42: { ...GARAND, modell: 'mg42', namn: 'MG 42, kulspruta', under: 'Håll in för att skjuta en skur. 50 skott. Stadigast liggande eller med stöd.', sikte: 'mgjarn', magasin: 50, klamrar: 5, v0: 755, skottTid: 0.05, laddTid: 3.6, auto: true, spridning: 0.004, rekyl: 0.3, ljud: 'skott_mg42', oga: [0.0325, 0.2293, 0.36], lut: 0, lins: null, mynning: [0.0325, 0.147, -0.63], bakpunkt: [0.0325, 0.15, 0.25], hylsport: [0.05, 0.1, 0.12], greppH: [0.0325, 0.062, 0.262], greppV: [0.0325, 0.142, -0.12] },
  // Vapnen här nedanför har bara den nya modellen (vapenhander.js). Saknas filen visas en Garand eller Kar 98k i stället, och måtten på raden gäller den.
  g43: { ...KIKARGEVAR, namn: 'Gewehr 43, kikarsikte 4×', under: 'Tysk halvautomat med kikarsikte. Zoom 2–6 gånger. 10 skott utan att dra slutstycket.', sikte: 'kikare', repeter: false, skottTid: 0.28, laddTid: 3.1, magasin: 10, klamrar: 6, v0: 746, ljud: 'skott_kar98k' },
  thompson: { ...GARAND, skada: 0.5, namn: 'Thompson, kulsprutepistol', under: 'Håll in för att skjuta en skur. 30 skott. Bäst på nära håll.', sikte: 'jarn', oga: [-0.0127, 0.18654, 0.36], lut: 0.00157, lins: null, magasin: 30, klamrar: 6, v0: 285, skottTid: 0.086, laddTid: 2.7, auto: true, latt: true, spridning: 0.005, rekyl: 0.25, ljud: 'skott_garand' },
  carbine: { ...GARAND, skada: 0.7, namn: 'M1 Carbine, vanligt sikte', under: 'Lätt och snabb. Ringsikte och korn, ingen zoom. 15 skott.', sikte: 'jarn', oga: [-0.0127, 0.18654, 0.36], lut: 0.00157, lins: null, magasin: 15, klamrar: 8, v0: 607, skottTid: 0.16, laddTid: 2.9, rekyl: 0.6, ljud: 'skott_garand' },
  bar: { ...GARAND, namn: 'BAR, kulspruta', under: 'Amerikansk kulspruta. Håll in för att skjuta en skur. 20 skott. Lägg dig ner för stadigare sikte.', sikte: 'jarn', oga: [-0.0127, 0.18654, 0.36], lut: 0.00157, lins: null, magasin: 20, klamrar: 6, v0: 860, skottTid: 0.11, laddTid: 3.3, auto: true, spridning: 0.004, rekyl: 0.42, ljud: 'skott_garand' },
  colt: { ...GARAND, skada: 0.5, namn: 'Colt M1911, pistol', under: 'Amerikansk pistol. 7 skott. Lätt och snabb, bara för nära håll.', sikte: 'jarn', oga: [-0.0127, 0.18654, 0.36], lut: 0.00157, lins: null, magasin: 7, klamrar: 6, v0: 253, skottTid: 0.18, laddTid: 2.2, spridning: 0.006, rekyl: 0.7, ljud: 'skott_garand' },
  p38: { ...GARAND, skada: 0.5, namn: 'Walther P38, pistol', under: 'Tysk pistol. 8 skott. Lätt och snabb, bara för nära håll.', sikte: 'jarn', oga: [-0.0127, 0.18654, 0.36], lut: 0.00157, lins: null, magasin: 8, klamrar: 6, v0: 350, skottTid: 0.17, laddTid: 2.2, spridning: 0.006, rekyl: 0.55, ljud: 'skott_garand' },
  // Kikarsiktet M84 kom först efter Normandie. Tänkt för senare spel.
  garandm84: { ...KIKARGEVAR, namn: 'M1 Garand, kikarsikte 2,2×', under: 'För senare spel, siktet fanns inte 1944. 8 skott utan att dra slutstycket.', sikte: 'kikare', repeter: false, skottTid: 0.2, laddTid: 2.8, magasin: 8, klamrar: 8, v0: 853, ljud: 'skott_garand' }
};
// Hur hårt vapnets kula slår, som andel av en gevärskula.
export const skadefaktor = id => (VAPEN[id] && VAPEN[id].skada) || 1;
