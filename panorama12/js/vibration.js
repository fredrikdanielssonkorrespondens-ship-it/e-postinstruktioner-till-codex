// Panorama 12 – hur telefonen knäpper till vid olika händelser. Bara värden och räkning.
// Ett tal = ett knäpp så långt (ms). En lista = knäpp, paus, knäpp … iPhone i Safari kan bara ge ett enda lika starkt knäpp (js/delat/haptik.js).
const SKOTT = { pistol: 10, kpist: 9, ksp: 13, gevar: 24 };
export const VIB = { laddar: 7, laddat: [9, 45, 14], traff: [30, 35, 10], traffad: [45, 40, 30], nara: 9, explosionInom: 30, explosionMest: 90 };
export const skottvib = (id, D = {}) => /colt|p38/.test(id) ? SKOTT.pistol : /mg42|bar/.test(id) ? SKOTT.ksp : D.auto ? SKOTT.kpist : SKOTT.gevar;
// En smäll känns mer ju närmare den är. 0 = för långt bort för att kännas.
export const smallvib = avstand => avstand >= VIB.explosionInom ? 0 : Math.round(10 + (VIB.explosionMest - 10) * (1 - avstand / VIB.explosionInom) ** 2);
