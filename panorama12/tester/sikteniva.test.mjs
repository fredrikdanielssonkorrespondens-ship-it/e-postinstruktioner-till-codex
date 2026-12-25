// Prov av detaljnivån i kikarsiktet (js/sikteniva.js). Körs med: node tester/sikteniva.test.mjs
import { SIKTNIVA, siktZoom, siktAndel, rutaISikte, rutniva, grasISikte } from '../js/sikteniva.js';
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

// Eget värde på vapnet för en bana (byn)
lika(siktAndel(1, false, 0.4), 0.4, 'på vapnet med banans eget värde');
lika(siktAndel(1, true, 0.4), 1, 'i helskärm räknas hela förstoringen, vad banan än säger');
lika(siktAndel(1, false, undefined), SIKTNIVA.paVapnet, 'utan eget värde gäller det vanliga');
lika(siktAndel(1, false, 0), SIKTNIVA.paVapnet, 'ett eget värde på 0 räknas inte');
lika(siktAndel(0, false, 0.4), 0, 'inställningen 0 ger 0');

// Syns byns gräs i siktets bild? Gräset finns inom radien från spelaren. Plan mark på höjden 0 om inget annat sägs.
const plan = () => 0, grader = v => v * Math.PI / 180, rikt = (kurs, lutning) => [Math.sin(grader(kurs)) * Math.cos(grader(lutning)), Math.sin(grader(lutning)), -Math.cos(grader(kurs)) * Math.cos(grader(lutning))];
const ser = (y, kurs, lutning, tanHalv, radie, mark = plan, x = 0, z = 0) => grasISikte(x, y, z, ...rikt(kurs, lutning), tanHalv, radie, mark);
const T10 = 0.02, T4 = 0.05;     // ungefär 10 och 4 gångers förstoring
sant(!ser(1.6, 0, 0, T10, 17), 'stående, rakt fram i 10 gånger: gräset syns inte');
sant(!ser(1.6, 0, 0, T10, 23), 'samma med längre gräsradie (höga läget)');
sant(!ser(1.6, 0, 3, T10, 23), 'siktet lite uppåt: syns inte');
sant(!ser(1.6, 0, 60, T10, 23), 'siktet brant uppåt: syns inte');
sant(ser(1.6, 0, -10, T10, 17), 'siktet 10 grader nedåt: marken nås på 9 meter, gräset syns');
sant(ser(1.6, 0, -4, T10, 23), 'siktet 4 grader nedåt: marken nås på 23 meter, gräset syns');
sant(ser(1.6, 0, -89.99, T10, 17), 'rakt ner: gräset syns');
sant(ser(0.3, 0, 0, T10, 17), 'liggande: gräset står i ögonhöjd och syns');
sant(ser(0.3, 0, 30, T10, 17), 'liggande, siktet uppåt: gräset räknas ändå (hellre ett ja för mycket)');
sant(ser(1.1, 0, 0, T4, 23), 'på knä i 4 gånger: nedre kanten når gräset inom 23 meter');
sant(!ser(1.6, 0, 0, T4, 10), 'stående i 4 gånger med kort gräsradie: syns inte');
// åt alla håll lika
for (let k = 0; k < 360; k += 30) { sant(!ser(1.6, k, 0, T10, 17), 'rakt fram i kurs ' + k + ': syns inte'); sant(ser(1.6, k, -10, T10, 17), 'nedåt i kurs ' + k + ': syns'); }
// en kulle rakt fram (2 meter hög, 8–14 meter bort norrut) syns i siktet, men inte om man siktar åt ett annat håll
const kulle = (x, z) => (Math.abs(x) < 4 && z < -8 && z > -14 ? 2 : 0);
sant(ser(1.6, 0, 0, T10, 17, kulle), 'kulle rakt fram inom gräsets radie: gräset på den syns');
sant(!ser(1.6, 90, 0, T10, 17, kulle), 'samma kulle, men siktet österut: syns inte');
sant(!ser(1.6, 180, 0, T10, 17, kulle), 'samma kulle, men siktet söderut: syns inte');
// en kulle längre bort än gräset finns spelar ingen roll
const langtBort = (x, z) => (z < -40 ? 5 : 0);
sant(!ser(1.6, 0, 0, T10, 17, langtBort), 'backe som börjar 40 meter bort: där finns inget gräs att rita');
// uppförsbacke: marken stiger 1 meter på 10 meter framåt, spelaren står på den
const backe = (x, z) => -z * 0.1;
sant(ser(1.6, 0, 0, T10, 17, backe), 'uppförsbacke, siktet vågrätt: marken kommer upp i bild, gräset syns');
sant(!ser(1.6, 0, 8, T10, 17, backe), 'uppförsbacke, siktet 8 grader uppåt (brantare än backen): syns inte');
sant(!ser(1.6, 180, 0, T10, 17, backe), 'nedförsbacke bakom, siktet vågrätt: syns inte');
// spelarens egen höjd över marken räknas, inte höjden över havet
const hogt = () => 50;
sant(!ser(51.6, 0, 0, T10, 17, hogt), 'stående på en höjd: räknat från marken där man står');
sant(ser(50.3, 0, 0, T10, 17, hogt), 'liggande på en höjd: syns');
// ett ja får aldrig bli ett nej av att synfältet blir bredare, eller av att gräset räcker längre
for (const lut of [-12, -6, -3, -1, 0, 2]) for (const [ta, tb] of [[0.02, 0.05], [0.05, 0.12]]) for (const [ra, rb] of [[10, 17], [17, 23]]) {
  if (ser(1.6, 20, lut, ta, ra)) { sant(ser(1.6, 20, lut, tb, ra), 'bredare synfält ser också gräset (lutning ' + lut + ')'); sant(ser(1.6, 20, lut, ta, rb), 'längre gräsradie ser också gräset (lutning ' + lut + ')'); } }

console.log(fel ? fel + ' av ' + antal + ' prov FEL' : 'alla ' + antal + ' prov godkända');
process.exit(fel ? 1 : 0);
