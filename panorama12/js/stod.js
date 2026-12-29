// Panorama 12 – stöd för vapnet mot en mur, en vall eller en dikeskant. Ren räkning, inget Three.js.
// När man siktar bakom något som är lagom högt läggs vapnet på kanten: ögat söker sig till höjden där handen under framstocken vilar mot
// kanten. Står man för högt böjer man sig ner, sitter man för lågt reser man sig lite. Släpper man siktet går man tillbaka i skydd.
// Det är samma sak för alla vapen. Det enda som skiljer är ett tal per vapen, STOD.over: hur högt ögat är över kanten när vapnet vilar.
// Fönsterbrädan sköts i js/spelare.js (P.brada) på samma sätt. Liggande har man alltid stöd mot marken.
//
//   const k = stodkant(K, hojd, P, yaw, pitch, st, over);     // { oga, topp, avstand, namn, material } eller null
//
// Väljer Fredrik stödhanden som är flyttad bakåt under kolven kan talen sänkas till stockens undersida (0,07 till 0,11, samma fil).
import { OGA } from './spelare.js';

export const STOD = {
  rackvidd: 1.1,                                   // så långt fram får kanten ligga (meter)
  fritt: 0.5,                                      // så långt bortom kanten måste kulans väg vara fri
  // Ögat över kanten när vapnet vilar, per vapen. Uppmätt av vapenchatten i modellerna (v12, LAS_MIG_stod_pa_mur): handen under framstocken
  // vilar mot kanten. Kulsprutan står på sitt benstöd. Garand med rödpunkt har siktet 0,034 m högre än med vanligt sikte.
  over: { standard: 0.14, enfield: 0.131, springfield: 0.152, kar98k: 0.13, g43: 0.13, garandjarn: 0.111, garandm84: 0.145, garand: 0.145, mg42: 0.369 },
  benstod: { mg42: true },
  uppBenstod: 0.2,                                 // så mycket högre får man resa sig från knä när vapnet står på benstöd: en kulspruta på en mur upp till 1,24 m                         // vapen med benstöd som fälls ut när vapnet vilar (T.stodK i js/vapen.js)
  ner: { sta: 0.55, kna: 0.3 },                    // så mycket böjer man sig ner mot en låg kant
  upp: { sta: 0.05, kna: 0.35 },                   // så mycket reser man sig mot en hög kant
  hogst: 0.6,                                      // högst så här långt över kanten när man siktar brant neråt
  stralar: [0.32, 0.55, 0.8, 1.05, 1.3],                 // höjder över fötterna där muren söks
  mark: [0.5, 0.7, 0.9],                           // avstånd där markens höjd mäts: en vall eller en dikeskant
  landar: 0.06,                                    // så nära måste ögat vara för att vapnet ska räknas som upplagt
  kspSvaj: 0.1, kspSkak: 0.1,                     // kulsprutan med stöd: andel av svajet och skakningen som är kvar (geväret: 0,15 och 0,12)
};
// Titta upp bakom en mur (Fredrik 28 december): håll in ställningsknappen och dra uppåt. u = −1..1, hur långt man har dragit.
// Lite uppåt = bara ögonen över kanten. Längre = skjutläge med vapnet på kanten. Neråt = helt bakom muren.
export const RESA = { vag: 74, huvud: 0.14, skjut: 0.6, over: 0.05, under: 0.16, backa: 1.25 };      // bildpunkter för full väg, andelar av vägen, ögat över och under kanten (m), dras fingret så här långt neråt backar man i stället
export function resaOga(u, k, P, st) {      // k = kanten från stodkant. Ger [ögats höjd, vilar vapnet]
  const vila = OGA[st], topp = k.topp - P.y; if (u >= RESA.skjut) return [k.oga, true]; if (u >= RESA.huvud) return [Math.max(topp + RESA.over, Math.min(vila, k.oga)), false];
  return [u <= -RESA.huvud ? Math.max(0.55, Math.min(vila, topp - RESA.under)) : vila, false];
}
export const stodOver = id => STOD.over[id] ?? STOD.over.standard;

const BAR = { sten: 1, tra: 1, metall: 1, sack: 1, jord: 1 };        // sådant man kan lägga ett vapen på. Löv bär inte
export function stodkant(K, hojd, P, yaw, pitch, st, over = STOD.over.standard, uppMer = 0) {
  if (st !== 'sta' && st !== 'kna') return null;
  const sx = Math.sin(yaw), sz = -Math.cos(yaw), ned = Math.max(0, Math.tan(-pitch)); let b = null;
  // ögats höjd när vapnet vilar på en kant med den här höjden, eller null om kanten är för hög eller för låg för ställningen
  const ogaVid = (topp, d) => { const h = topp - P.y, oga = h + over + ned * (d + 0.3); return oga > OGA.sta + 0.05 || oga - OGA[st] > STOD.upp[st] + (st === 'kna' ? uppMer : 0) || OGA[st] - oga > STOD.ner[st] || oga - h > STOD.hogst ? null : oga; };
  // en mur, en sandsäck, ett vrak: den närmaste formen framför som bär och är lagom hög
  for (const h of STOD.stralar) { const tr = K.strale(P.x, P.y + h, P.z, sx, 0, sz, STOD.rackvidd, 'ga', { mark: false }), f = tr && tr.form; if (!f || !BAR[f.material] || (b && tr.t >= b.avstand)) continue; const oga = ogaVid(f.y1, tr.t); if (oga !== null) b = { oga, topp: f.y1, avstand: tr.t, namn: f.namn ? f.namn.split(':').pop() : f.material === 'sack' ? 'sandsäckarna' : 'muren', material: f.material }; }
  // en vall eller en dikeskant: marken framför är högre än där man står
  if (!b && hojd) { let topp = -Infinity, d = 0; for (const a of STOD.mark) { const y = hojd(P.x + sx * a, P.z + sz * a); if (y > topp + 0.03) { topp = y; d = a; } } const oga = topp > P.y + 0.3 ? ogaVid(topp, d) : null; if (oga !== null) b = { oga, topp, avstand: d, namn: 'kanten', material: 'jord' }; }
  if (!b) return null;
  // kulans väg över kanten måste vara fri: annars är det en vägg, en slänt eller något högre precis bakom
  return K.strale(P.x, P.y + b.oga, P.z, sx, 0, sz, b.avstand + STOD.fritt, 'kula') ? null : b;
}
