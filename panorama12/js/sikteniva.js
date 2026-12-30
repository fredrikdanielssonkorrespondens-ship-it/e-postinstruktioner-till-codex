// Panorama 12 – detaljnivå i kikarsiktet. Kikarsiktet ritar världen en gång till, förstorad. Allt som syns där väljs som om det
// stod så många gånger närmare som siktet förstorar: ett träd på 200 meter i 10 gångers förstoring ritas lika fint som på 20 meter.
// Används av Fältet (banvarld.js), Byn (varld.js och natur.js) och soldaterna (huvud.js), så att alla räknar likadant.
export const SIKTNIVA = {
  marginal: 1.1,   // 10 % finare än avståndet delat med förstoringen, så att det som ligger precis vid en gräns inte ser grövre ut i siktet än för ögat
  max: 28,         // högsta förstoring som räknas (starkaste siktet går till 40 gånger på riktigt, men finare än så syns inte)
  paVapnet: 0.55,  // när siktet sitter på vapnet är linsen ungefär hälften så stor på skärmen som i helskärm (479 mot 932 bildpunkter på en iPhone), så där räknas drygt halva förstoringen
  paVapnetBy: 0.55, // samma sak i byn, som är tyngst att rita (ställs i varld.js: siktPaVapnet)
  grasHojd: 0.9    // byns gräs är som högst 0,8 meter. Kommer siktets strålar inte närmare marken än så inom gräsets radie ritas gräset inte i siktbilden
};
// Förstoringen som nivåerna väljs efter. andel = inställningen siktDetalj: 1 = lika fint som på nära håll, lägre = lättare för telefonen.
export function siktZoom(forstoring, andel = 1) { const z = Math.min(SIKTNIVA.max, (Number(forstoring) || 1) * andel); return z <= 1 ? 1 : z * SIKTNIVA.marginal; }
// Andelen av förstoringen som nivåerna räknas efter: inställningen siktDetalj (0–1), i helskärm fullt ut och på vapnet gånger SIKTNIVA.paVapnet.
// På vapnet ritas både världen och siktbilden, så där kostar varje extra nivå dubbelt. I helskärm ritas bara siktbilden.
// paVapnet kan sättas per bana (byn har ett eget värde).
export function siktAndel(detalj, hel, paVapnet = SIKTNIVA.paVapnet) { return Math.max(0, Math.min(1, Number(detalj) || 0)) * (hel ? 1 : (paVapnet > 0 ? paVapnet : SIKTNIVA.paVapnet)); }
// Ligger en ruta inom siktets synfält? dx, dz = rutans mitt räknat från kameran, R = rutans radie, fx, fz = siktets riktning i planet (längd 1),
// tanHalv = tangens för halva synvinkeln. Lite marginal runt om, så att en ruta i bildens kant alltid kommer med.
export function rutaISikte(dx, dz, fx, fz, tanHalv, R) { const fram = dx * fx + dz * fz; return fram >= -R && Math.abs(dx * fz - dz * fx) <= Math.max(0, fram) * tanHalv + R * 1.2; }
// Vilken nivå en ruta ska ha i siktet: 0 = fin, 1 = grov. grans = avståndet där rutan byter nivå för blotta ögat.
export function rutniva(avstand, zoom, grans) { return avstand / Math.max(1, zoom) < grans ? 0 : 1; }
// Byns gräs finns bara inom `radie` meter från spelaren, men skickas alltid helt till grafikkortet (7 000–16 000 tuvor). Kan något av det synas
// i siktets bild? Strålar längs linsens kant och mitt följs ut till radien: kommer någon närmare marken än gräsets höjd kan gräs synas.
// Annars ritas det i onödan i siktbilden. x, y, z = siktkamerans plats, fx, fy, fz = dess riktning (längd 1), tanHalv = tangens för halva
// synvinkeln, markhojd(x, z) = markens höjd. Hellre ett ja för mycket än ett nej för mycket: ett nej får aldrig ta bort gräs som skulle ha synts.
const KANT = [[0, 0], [0, -1], [0.7071, -0.7071], [-0.7071, -0.7071], [1, 0], [-1, 0], [0.7071, 0.7071], [-0.7071, 0.7071], [0, 1]];
export function grasISikte(x, y, z, fx, fy, fz, tanHalv, radie, markhojd, hojd = SIKTNIVA.grasHojd, steg = 1) {
  if (y - markhojd(x, z) < hojd) return true;                                   // liggande: gräset står i ögonhöjd
  const l = Math.hypot(fx, fz), rakt = l < 1e-4;                                // två riktningar tvärs siktlinjen: åt sidan (vågrät) och uppåt i bilden
  const sx = rakt ? 1 : -fz / l, sz = rakt ? 0 : fx / l, ux = rakt ? 0 : -fx * fy / l, uy = rakt ? 0 : l, uz = rakt ? 1 : -fz * fy / l, k = tanHalv * 1.15;
  for (const [a, b] of KANT) {
    let dx = fx + (sx * a + ux * b) * k, dy = fy + uy * b * k, dz = fz + (sz * a + uz * b) * k; const n = Math.hypot(dx, dy, dz) || 1; dx /= n; dy /= n; dz /= n;
    const plan = Math.hypot(dx, dz), langst = plan > 1e-4 ? radie / plan : (dy < 0 ? y - markhojd(x, z) + 1 : 0);
    for (let t = steg; t < langst + steg; t += steg) {
      const s = Math.min(t, langst), h = y + dy * s - markhojd(x + dx * s, z + dz * s);
      if (h < hojd) return true;                                                // strålen når gräset
      if (dy >= 0 && h > hojd + 30) break;                                      // uppåt och redan högt över marken
    }
  }
  return false;
}
