// Panorama 12 – stöd för vapnet mot en mur, en vall eller en dikeskant. Ren räkning, inget Three.js.
// När man siktar bakom något som är lagom högt läggs vapnet på kanten: ögat söker sig till höjden där handen under framstocken vilar mot
// kanten. Står man för högt böjer man sig ner, sitter man för lågt reser man sig lite. Släpper man siktet går man tillbaka i skydd.
// Det är samma sak för alla vapen. Det enda som skiljer är ett tal per vapen, STOD.over: hur högt ögat är över kanten när vapnet vilar.
// Fönsterbrädan sköts i js/spelare.js (P.brada) på samma sätt. Liggande har man alltid stöd mot marken.
//
//   const k = stodkant(K, hojd, P, yaw, pitch, st, over);     // { oga, topp, avstand, namn, material } eller null
//
// Uppmätt i vapnens modeller (v12), sikteslinjen ner till undersidan, 0,5 till 0,7 m framför ögat: Kar 98k 0,13, Enfield 0,13, M1 Garand
// 0,10, MG 42 0,18 (manteln). Handen under framstocken når 0,17 till 0,20 under sikteslinjen, och det är den som vilar mot kanten. Med en
// stödhand som är flyttad bakåt kan talen sänkas till vapnets undersida. MG 42 får ett högre tal när benstödet finns.
import { OGA } from './spelare.js';

export const STOD = {
  rackvidd: 0.95,                                  // så långt fram får kanten ligga (meter)
  fritt: 0.5,                                      // så långt bortom kanten måste kulans väg vara fri
  over: { standard: 0.2, mg42: 0.22 },             // ögat över kanten när vapnet vilar, per vapen
  ner: { sta: 0.5, kna: 0.22 },                    // så mycket böjer man sig ner mot en låg kant
  upp: { sta: 0.05, kna: 0.35 },                   // så mycket reser man sig mot en hög kant
  hogst: 0.6,                                      // högst så här långt över kanten när man siktar brant neråt
  stralar: [0.55, 0.8, 1.05, 1.3],                 // höjder över fötterna där muren söks
  mark: [0.5, 0.7, 0.9],                           // avstånd där markens höjd mäts: en vall eller en dikeskant
  landar: 0.06,                                    // så nära måste ögat vara för att vapnet ska räknas som upplagt
  kspSvaj: 0.16, kspSkak: 0.14,                    // kulsprutan med stöd: andel av svajet och skakningen som är kvar (geväret: 0,3 och 0,35)
};
export const stodOver = id => STOD.over[id] ?? STOD.over.standard;

const BAR = { sten: 1, tra: 1, metall: 1, sack: 1, jord: 1 };        // sådant man kan lägga ett vapen på. Löv bär inte
export function stodkant(K, hojd, P, yaw, pitch, st, over = STOD.over.standard) {
  if (st !== 'sta' && st !== 'kna') return null;
  const sx = Math.sin(yaw), sz = -Math.cos(yaw), ned = Math.max(0, Math.tan(-pitch)); let b = null;
  // ögats höjd när vapnet vilar på en kant med den här höjden, eller null om kanten är för hög eller för låg för ställningen
  const ogaVid = (topp, d) => { const h = topp - P.y, oga = h + over + ned * (d + 0.3); return oga > OGA.sta + 0.05 || oga - OGA[st] > STOD.upp[st] || OGA[st] - oga > STOD.ner[st] || oga - h > STOD.hogst ? null : oga; };
  // en mur, en sandsäck, ett vrak: den närmaste formen framför som bär och är lagom hög
  for (const h of STOD.stralar) { const tr = K.strale(P.x, P.y + h, P.z, sx, 0, sz, STOD.rackvidd, 'ga', { mark: false }), f = tr && tr.form; if (!f || !BAR[f.material] || (b && tr.t >= b.avstand)) continue; const oga = ogaVid(f.y1, tr.t); if (oga !== null) b = { oga, topp: f.y1, avstand: tr.t, namn: f.namn ? f.namn.split(':').pop() : f.material === 'sack' ? 'sandsäckarna' : 'muren', material: f.material }; }
  // en vall eller en dikeskant: marken framför är högre än där man står
  if (!b && hojd) { let topp = -Infinity, d = 0; for (const a of STOD.mark) { const y = hojd(P.x + sx * a, P.z + sz * a); if (y > topp + 0.03) { topp = y; d = a; } } const oga = topp > P.y + 0.3 ? ogaVid(topp, d) : null; if (oga !== null) b = { oga, topp, avstand: d, namn: 'kanten', material: 'jord' }; }
  if (!b) return null;
  // kulans väg över kanten måste vara fri: annars är det en vägg, en slänt eller något högre precis bakom
  return K.strale(P.x, P.y + b.oga, P.z, sx, 0, sz, b.avstand + STOD.fritt, 'kula') ? null : b;
}
