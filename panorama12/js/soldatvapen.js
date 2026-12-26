// Panorama 12 – soldaternas vapen: punkter, eldtakt och ljud för varje vapen som en soldat kan bära. Bara värden, inget ritas här.
//
// Modellerna ligger i modeller/soldatvapen.glb. Delarna heter <vapen>_nara och <vapen>_hall (håll = från 15 m), och för kulsprutorna
// dessutom <vapen>_magasin_… och <vapen>_benstod_ner_… / _upp_…, och <vapen>_sikte_… för ett löst kikarsikte. Alla delar har samma material och samma tre bilder.
// Saknas filen bär alla geväret och kulsprutan som spelet redan har (se vapenmall i js/soldat.js).
//
// Punkterna är i vapnets egna mått, meter: −z är mynningen, +y uppåt, +x åt skyttens höger. Händernas grepp är gevärets
// (GEVAR98 i js/klippkarta.js). Här står bara det som skiljer: var handen ligger och åt vilket håll den pekar.
//   oga    – där ögat ska vara när han siktar (kinden mot kolven)
//   hoft   – stående skjuter han från höften i stället för från axeln
//   kadens – kulspruta: sekunder mellan skotten, skott per skur (minst, mest), vila efter en skur, och den långa vilan efter var n:te
//            (byta magasin, låta pipan svalna). Talen kommer från ljudchattens prov med en riktig strid: med korta, täta skurar blev det tjatigt.
//   ljud   – ljudgruppen i js/ljudkarta.js. Finns den inte används reserv
//   modell – vapnets delar heter så här i filen, när det inte är samma som namnet. sikte: true tar med kikarsiktet
//   kpist  – kulsprutepistol: korta skurar, men i övrigt slåss han som en gevärsskytt (js/lag.js). En skur räknas som ett skott
//   bultz  – så långt bakom karbinens sitter slutstyckets handtag (m)
import { GEVAR98, KIND } from './klippkarta.js';

const V = GEVAR98.greppV, H = GEVAR98.greppH;
// Pistolgrepp i stället för kolvhals: handen pekar rakare fram.
const P = { ...H, pekar: [0, -0.25, -0.97] }, gevar = (kikare, topp, under, o = {}) => ({ mynning: [-0.013, topp, kikare.m], kolv: [-0.013, 0.085, 0.545], oga: [-0.013, kikare.y, 0.4], greppH: H, greppV: { ...V, punkt: [-0.013, under, -0.1] }, ...o });
export const SOLDATVAPEN = {
  kar98k: { mynning: GEVAR98.mynning, kolv: GEVAR98.kolv, oga: KIND.plats, greppH: H, greppV: V, ljud: 'skott_kar98k', reserv: 'skott_kar98k', bult: true },
  garand: { mynning: [-0.013, 0.162, -0.54], kolv: [-0.013, 0.085, 0.53], oga: [-0.013, 0.198, 0.4], greppH: H, greppV: { ...V, punkt: [-0.013, 0.115, -0.1] }, ljud: 'skott_garand', reserv: 'skott_garand' },
  bar: { mynning: [-0.013, 0.133, -0.678], kolv: [-0.013, 0.06, 0.55], oga: [-0.013, 0.182, 0.4], greppH: { ...H, punkt: [0.004, 0.08, 0.258] }, greppV: { ...V, punkt: [-0.013, 0.069, -0.1] }, ljud: 'skott_bar', reserv: 'skott_garand', ksp: true, hoft: true, benstod: true, magasin: true, kadens: { mellan: 0.11, skur: [3, 7], paus: [0.8, 2], vila: [3.2, 4.8], var: 4 } },
  mg42: { mynning: [-0.013, 0.12, -0.676], kolv: [-0.013, 0.1, 0.55], oga: [-0.013, 0.205, 0.4], greppH: { ...H, punkt: [-0.003, 0.026, 0.185], pekar: [0, -0.25, -0.97] }, greppV: { ...V, punkt: [-0.013, 0.086, -0.1] }, ljud: 'skott_mg42', reserv: 'skott_mg42', ksp: true, hoft: true, benstod: true, kadens: { mellan: 0.08, skur: [4, 16], paus: [1.8, 5], vila: [7, 10], var: 5 } },
  // Gruppchefens kulsprutepistol: vänster hand ligger strax bakom magasinet.
  mp40: { mynning: [-0.013, 0.157, -0.282], kolv: [-0.013, 0.067, 0.55], oga: [-0.013, 0.197, 0.4], greppH: { ...P, punkt: [-0.003, 0.048, 0.285] }, greppV: { ...V, punkt: [-0.013, 0.101, 0.055] }, ljud: 'skott_mp40', reserv: 'skott_garand', kpist: true, kadens: { mellan: 0.12, skur: [3, 5], paus: [1.6, 2.6], vila: [1.6, 2.6], var: 99 } },
  // Gevären med kikarsikte: samma som spelarna har i spelet för två (FIGURVAPEN). Ögat ska ligga i kikarens mitt.
  kar98kz: { ...GEVAR98, modell: 'kar98k', sikte: true, oga: [-0.012, 0.206, 0.4], greppH: H, greppV: V, ljud: 'skott_kar98k', reserv: 'skott_kar98k', bult: true },
  enfield: gevar({ m: -0.578, y: 0.2 }, 0.149, 0.115, { ljud: 'skott_enfield', reserv: 'skott_kar98k', bult: true, bultz: 0.057 }),
  springfield: gevar({ m: -0.558, y: 0.223 }, 0.149, 0.116, { ljud: 'skott_springfield', reserv: 'skott_kar98k', bult: true, bultz: 0.042 }),
  g43: gevar({ m: -0.552, y: 0.204 }, 0.149, 0.113, { ljud: 'skott_g43', reserv: 'skott_garand' }),
  garandm84: { mynning: [-0.013, 0.162, -0.54], kolv: [-0.013, 0.085, 0.53], modell: 'garand', sikte: true, oga: [-0.032, 0.205, 0.4], greppH: H, greppV: { ...V, punkt: [-0.013, 0.115, -0.1] }, ljud: 'skott_garand', reserv: 'skott_garand' },
  // Resten av spelarens vapen
  thompson: { mynning: [-0.013, 0.146, -0.26], kolv: [-0.013, 0.075, 0.55], oga: [-0.013, 0.188, 0.4], greppH: { ...P, punkt: [-0.003, 0.051, 0.158] }, greppV: { ...V, punkt: [-0.013, 0.104, -0.1] }, ljud: 'skott_thompson', reserv: 'skott_garand', kpist: true, kadens: { mellan: 0.086, skur: [3, 5], paus: [1.6, 2.6], vila: [1.6, 2.6], var: 99 } },
  carbine: { mynning: [-0.013, 0.148, -0.363], kolv: [-0.013, 0.085, 0.545], oga: [-0.013, 0.182, 0.4], greppH: { ...H, punkt: [0.002, 0.077, 0.258] }, greppV: { ...V, punkt: [-0.013, 0.116, -0.1] }, ljud: 'skott_carbine', reserv: 'skott_garand' },
  colt: { mynning: [-0.013, 0.148, -0.155], kolv: [-0.013, 0.085, 0.55], oga: [-0.013, 0.171, 0.4], greppH: { ...P, punkt: [-0.003, 0.071, 0.005] }, greppV: { ...V, punkt: [-0.024, 0.052, 0.005], pekar: [0.75, 0, -0.66], handflata: [0.6, 0.8, 0] }, ljud: 'skott_colt', reserv: 'skott_garand' },
  p38: { mynning: [-0.013, 0.149, -0.148], kolv: [-0.013, 0.085, 0.55], oga: [-0.013, 0.168, 0.4], greppH: { ...P, punkt: [-0.003, 0.071, 0.005] }, greppV: { ...V, punkt: [-0.024, 0.052, 0.005], pekar: [0.75, 0, -0.66], handflata: [0.6, 0.8, 0] }, ljud: 'skott_p38', reserv: 'skott_garand' }
};
// Så ser motspelarens vapen ut i hens händer. Namnen till vänster är spelarens vapen (js/vapenlista.js): spelarens karbin har kikarsikte, soldaternas har det inte.
export const FIGURVAPEN = { kar98k: 'kar98kz', garandjarn: 'garand' };
export const figurvapen = id => FIGURVAPEN[id] || id;
// Och tvärtom: vilket av spelarens vapen får man när man plockar upp soldatens? null = det finns inte för spelaren.
export const SPELARVAPEN = { kar98kz: 'kar98k', garand: 'garandjarn', ksp: 'mg42', gevar: 'kar98k' };
export const spelarvapen = (namn, finns) => { const id = SPELARVAPEN[namn] || namn; return finns[id] ? id : null; };
// Kulsprutan s sköt nyss ett skott: när kommer nästa? Samma räkning i spelet (js/soldat.js) och i proven (tester/stridsim.mjs).
// Ger true när skuren är slut. s.skurVila blir true när den långa vilan börjar, så att han kan ta skydd under tiden (js/grupp.js).
export function skurtakt(s, k, slump = Math.random) {
  const mellan = v => v[0] + (v[1] - v[0]) * slump(); if (!s.skur) s.skurMax = Math.round(mellan(k.skur)); s.skur = (s.skur || 0) + 1;
  if (s.skur < s.skurMax) { s.nastaSkott = k.mellan; return false; }
  s.skur = 0; s.skurNr = (s.skurNr || 0) + 1; s.skurVila = s.skurNr % k.var === 0; s.nastaSkott = mellan(s.skurVila ? k.vila : k.paus); return true;
}
// Gevärens takt: sekunder mellan två skott för en och samma skytt. Turordningen mellan skyttarna står i js/lag.js.
export const GEVARSTAKT = [1.55, 2.55];
// Höftläget: vapnets kolv sitter så här långt från höger axelled (figurens mått: x åt hans vänster, z framåt) och så här högt över höften.
export const HOFTLAGE = { over: 0.16, x: -0.02, z: -0.06 };
