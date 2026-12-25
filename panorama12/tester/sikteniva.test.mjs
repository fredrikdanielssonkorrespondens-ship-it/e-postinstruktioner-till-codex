// Prov av detaljnivån i kikarsiktet (js/sikteniva.js). Körs med: node tester/sikteniva.test.mjs
import { SIKTNIVA, siktZoom, siktAndel, rutaISikte, rutniva } from '../js/sikteniva.js';
let fel = 0, antal = 0;
const lika = (a, b, vad) => { antal++; if (Math.abs(a - b) > 1e-9) { fel++; console.log('FEL:', vad, '| fick', a, 'väntade', b); } };
const sant = (v, vad) => { antal++; if (!v) { fel++; console.log('FEL:', vad); } };

// Förstoringen som nivåerna väljs efter
lika(siktZoom(10), 11, '10 gånger ger 11 (10 % marginal)');
lika(siktZoom(4), 4.4, '4 gånger ger 4,4');
lika(siktZoom(1), 1, 'utan förstoring väljs nivåerna som för ögat');
lika(siktZoom(0.5), 1, 'aldrig grövre än för ögat');
lika(siktZoom(20), SIKTNIVA.max * SIKTNIVA.marginal, 'taket är 12 gånger plus marginalen');

// Andelen av förstoringen: hela i helskärm, drygt hälften på vapnet
lika(siktAndel(1, true), 1, 'helskärm med full inställning: hela förstoringen');
lika(siktAndel(1, false), SIKTNIVA.paVapnet, 'på vapnet: drygt halva förstoringen');
lika(siktAndel(0.5, true), 0.5, 'inställningen på hälften halverar');
lika(siktAndel(0, true), 0, 'inställningen 0 ger 0');
lika(siktAndel(7, true), 1, 'aldrig över 1');
lika(siktAndel(-3, false), 0, 'aldrig under 0');
lika(siktAndel(undefined, true), 0, 'saknat värde räknas som 0');
sant(SIKTNIVA.paVapnet > 0.3 && SIKTNIVA.paVapnet < 1, 'andelen på vapnet är rimlig');
sant(siktZoom(10, siktAndel(1, false)) > 5 && siktZoom(10, siktAndel(1, false)) < siktZoom(10, siktAndel(1, true)), 'på vapnet i 10 gånger: finare än för ögat, lättare än i helskärm');
lika(siktZoom(10, 0.6), 6.6, 'inställningen 0,6 ger 60 % av förstoringen');
lika(siktZoom(10, 0), 1, 'inställningen 0 ger som utan sikte');
lika(siktZoom(undefined), 1, 'saknad förstoring ger 1');
lika(siktZoom(NaN, 1), 1, 'trasig förstoring ger 1');
for (let f = 1; f <= 12; f += 0.5) sant(siktZoom(f + 0.5) >= siktZoom(f), 'mer förstoring ger aldrig grövre nivå (' + f + ')');

// Rutan i siktets synfält. Siktet pekar mot norr (-z) och har 6,6 graders synvinkel (10 gånger).
const t = Math.tan(3.3 * Math.PI / 180), R = 56.6;
sant(rutaISikte(0, -200, 0, -1, t, R), 'rutan rakt fram på 200 meter är med');
sant(rutaISikte(0, -900, 0, -1, t, R), 'rutan rakt fram på 900 meter är med');
sant(!rutaISikte(0, 200, 0, -1, t, R), 'rutan rakt bakom på 200 meter är inte med');
sant(rutaISikte(0, 40, 0, -1, t, R), 'rutan man står i är med, även om mitten ligger bakom');
sant(!rutaISikte(200, 0, 0, -1, t, R), 'rutan rakt åt sidan på 200 meter är inte med');
sant(!rutaISikte(120, -200, 0, -1, t, R), 'rutan snett fram, 120 meter vid sidan, är inte med');
sant(rutaISikte(60, -200, 0, -1, t, R), 'rutan som skär bildens kant är med');
sant(rutaISikte(11, -200, 0, -1, t, R), 'rutan nära bildens mitt är med');
// samma sak åt alla håll
for (let v = 0; v < 360; v += 15) { const a = v * Math.PI / 180, fx = Math.sin(a), fz = -Math.cos(a);
  sant(rutaISikte(fx * 300, fz * 300, fx, fz, t, R), 'rakt fram i riktning ' + v);
  sant(!rutaISikte(-fx * 300, -fz * 300, fx, fz, t, R), 'rakt bakom i riktning ' + v);
  sant(!rutaISikte(-fz * 300, fx * 300, fx, fz, t, R), 'åt sidan i riktning ' + v); }
// bredare synfält tar med fler rutor
sant(rutaISikte(120, -200, 0, -1, Math.tan(30 * Math.PI / 180), R), 'med 60 graders synvinkel är rutan snett fram med');

// Rutans nivå. Gränsen för ögat är 106,6 meter (som i byn).
const G = 106.6;
lika(rutniva(50, 1, G), 0, 'nära: fin');
lika(rutniva(150, 1, G), 1, 'längre bort än gränsen: grov för ögat');
lika(rutniva(150, siktZoom(4), G), 0, '150 meter i 4 gånger: fin');
lika(rutniva(900, siktZoom(10), G), 0, '900 meter i 10 gånger: fin');
lika(rutniva(1300, siktZoom(10), G), 1, '1 300 meter i 10 gånger: grov');
lika(rutniva(150, 0.5, G), 1, 'förstoring under 1 räknas som 1');
for (let d = 10; d < 1500; d += 37) sant(rutniva(d, siktZoom(10), G) <= rutniva(d, 1, G), 'aldrig grövre i siktet än för ögat (' + d + ' m)');

console.log(fel ? fel + ' av ' + antal + ' prov FEL' : 'alla ' + antal + ' prov godkända');
process.exit(fel ? 1 : 0);
