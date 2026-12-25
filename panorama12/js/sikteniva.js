// Panorama 12 – detaljnivå i kikarsiktet. Kikarsiktet ritar världen en gång till, förstorad. Allt som syns där väljs som om det
// stod så många gånger närmare som siktet förstorar: ett träd på 200 meter i 10 gångers förstoring ritas lika fint som på 20 meter.
// Används av Fältet (banvarld.js), Byn (varld.js och natur.js) och soldaterna (huvud.js), så att alla räknar likadant.
export const SIKTNIVA = {
  marginal: 1.1,   // 10 % finare än avståndet delat med förstoringen, så att det som ligger precis vid en gräns inte ser grövre ut i siktet än för ögat
  max: 12,         // högsta förstoring som räknas (starkaste siktet går till 12 gånger)
  paVapnet: 0.55   // när siktet sitter på vapnet är linsen ungefär hälften så stor på skärmen som i helskärm (479 mot 932 bildpunkter på en iPhone), så där räknas drygt halva förstoringen
};
// Förstoringen som nivåerna väljs efter. andel = inställningen siktDetalj: 1 = lika fint som på nära håll, lägre = lättare för telefonen.
export function siktZoom(forstoring, andel = 1) { const z = Math.min(SIKTNIVA.max, (Number(forstoring) || 1) * andel); return z <= 1 ? 1 : z * SIKTNIVA.marginal; }
// Andelen av förstoringen som nivåerna räknas efter: inställningen siktDetalj (0–1), i helskärm fullt ut och på vapnet gånger SIKTNIVA.paVapnet.
// På vapnet ritas både världen och siktbilden, så där kostar varje extra nivå dubbelt. I helskärm ritas bara siktbilden.
export function siktAndel(detalj, hel) { return Math.max(0, Math.min(1, Number(detalj) || 0)) * (hel ? 1 : SIKTNIVA.paVapnet); }
// Ligger en ruta inom siktets synfält? dx, dz = rutans mitt räknat från kameran, R = rutans radie, fx, fz = siktets riktning i planet (längd 1),
// tanHalv = tangens för halva synvinkeln. Lite marginal runt om, så att en ruta i bildens kant alltid kommer med.
export function rutaISikte(dx, dz, fx, fz, tanHalv, R) { const fram = dx * fx + dz * fz; return fram >= -R && Math.abs(dx * fz - dz * fx) <= Math.max(0, fram) * tanHalv + R * 1.2; }
// Vilken nivå en ruta ska ha i siktet: 0 = fin, 1 = grov. grans = avståndet där rutan byter nivå för blotta ögat.
export function rutniva(avstand, zoom, grans) { return avstand / Math.max(1, zoom) < grans ? 0 : 1; }
