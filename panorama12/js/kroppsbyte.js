// Panorama 12 – kroppsbyte: spelaren tar över en av sina medspelare, och datorn tar över den soldat spelaren lämnade.
// (Fredrik 27 december 2026: "Man kan välja att styra vem man vill av de i samma lag.")
// Allt som hör till kroppen följer med: platsen, våningen, ställningen, hälsan, vapnet, ammunitionen, orken och namnet. Ingen flyttar sig: det är
// bara vem som styr som ändras. Vad de andra gör sedan (order och platser) bestämmer js/kartlage.js.
//   bytKropp({ P, R, blick, spelare, vapen, soldater, grupp, VAPEN, mot, V, husvag, fonster })
//     s = kamraten. grupp = lagets hjärna (js/grupp.js). mot = { x, y, z } att titta mot när man har bytt, eller null.
//   Ger { fran, till } eller null när det inte går just nu.
import { figurvapen, spelarvapen } from './soldatvapen.js';
const hyp = Math.hypot;
export const kanByta = s => !!s && s.lever && s.synlig !== false && !(s.dyk >= 0) && !s.aker && !s.lanad;
// Vapnet kamraten bär, som spelarens vapen. s.bar = spelarens eget namn på det, när spelaren har burit det förut.
export const vapenHos = (s, VAPEN) => s.bar && VAPEN[s.bar] && figurvapen(s.bar) === s.vapen ? s.bar : spelarvapen(s.vapen, VAPEN) || 'garandjarn';
export function bytKropp({ s, P, R, blick, spelare, vapen, soldater, grupp, VAPEN, mot = null, V = null, husvag = null, fonster = [] }) {
  if (!P.lever || !kanByta(s)) return null; const T = vapen.T, B = blick.B;
  const fran = { x: P.x, z: P.z, y: P.y, riktning: B.yaw, stallning: R.S.stallning, halsa: P.halsa, vapen: figurvapen(vapen.id), bar: vapen.id, ammo: [T.skott, T.klamrar, T.granater], ork: P.ork, namn: P.namn };
  const st = s.stallning === 'ligg' ? 'ligg' : s.dold || s.kurar || s.stallning === 'kna' ? 'kna' : 'sta', hall = s.hus && s.hus.fas === 'fonster' && s.grp && s.grp.plats ? s.grp.plats.riktning : s.kart && s.kart.lage !== 'gar' ? s.kart.r : s.riktning;
  const till = { x: s.x, z: s.z, y: s.y, riktning: hall, stallning: st, halsa: s.halsa, vapen: vapenHos(s, VAPEN), ammo: s.ammo || null, ork: s.ork ?? 1, namn: s.namn };
  if (mot) { const d = hyp(mot.x - till.x, mot.z - till.z); till.riktning = Math.atan2(mot.x - till.x, -(mot.z - till.z)); till.lut = d > 1 ? Math.max(-0.5, Math.min(0.5, Math.atan2(mot.y - (till.y + { sta: 1.66, kna: 1.06, ligg: 0.33 }[st]), d))) : 0; }
  // spelaren in i kamratens kropp
  spelare.tagKropp(till); P.namn = till.namn;
  // datorn in i spelarens gamla kropp
  const i = V ? V.inne(fran.x, fran.y, fran.z) : null, inne = i && i.vaning !== null && i.vaning !== undefined ? i.hus : null; soldater.nyKropp(s, { ...fran, golv: inne ? fran.y : undefined }); s.namn = fran.namn; s.ammo = fran.ammo; s.ork = fran.ork; s.bar = fran.bar;
  // stod spelaren inne i ett hus går han till närmaste fönster på samma våning
  let w = null, vag = null; if (inne && husvag) { let bl = 1e9; for (const f of fonster) { if (f.hus !== inne || Math.abs(f.y - fran.y) > 0.6) continue; const v = husvag.vag(inne, fran, { x: f.eld.x, z: f.eld.z, y: f.y }), l = v ? hyp(f.eld.x - fran.x, f.eld.z - fran.z) : 1e9; if (v && l < bl) { bl = l; w = f; vag = v; } } }
  grupp.nyKropp(s, w ? { w, vag, r: fran.riktning } : null); soldater.lag.bytMal(soldater.jag, s.malet); return { fran, till };
}
