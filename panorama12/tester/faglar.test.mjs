// Prov av reglerna för fåglarna (js/fagelregler.js). Körs med: node tester/faglar.test.mjs
import { FAGLAR, FAGELPLATSER, skramsAv, flyktvag, flygfart, vingtakt, arBorta, inflygning, valjSynliga, vridMot, riktningTillVinkel, slumpare } from '../js/fagelregler.js';
let fel = 0, antal = 0;
const sant = (v, vad) => { antal++; if (!v) { fel++; console.log('FEL:', vad); } };
const nara = (a, b, vad, tol = 1e-9) => sant(Math.abs(a - b) <= tol, vad + ' | fick ' + a + ' väntade ' + b);

// Vad som skrämmer
sant(skramsAv(24.9, 'skott') && !skramsAv(25.1, 'skott'), 'ett skott skrämmer inom 25 meter');
sant(skramsAv(5.9, 'traff') && !skramsAv(6.1, 'traff'), 'en träff skrämmer inom 6 meter');
sant(skramsAv(39, 'granat') && !skramsAv(41, 'granat'), 'en granat skrämmer inom 40 meter');
sant(skramsAv(6.5, 'steg', 'kraka') && !skramsAv(7.5, 'steg', 'kraka'), 'kråkan lyfter när någon kommer inom 7 meter');
sant(skramsAv(1.5, 'steg', 'hona') && !skramsAv(2, 'steg', 'hona'), 'hönan går undan först på en dryg meter');
sant(!skramsAv(1, 'okänt') && !skramsAv(NaN, 'skott') && !skramsAv(-1, 'skott'), 'okänd sort och trasiga avstånd skrämmer inte');
sant(!skramsAv(1, 'steg', 'struts'), 'okänd art blir inte skrämd av steg');

// Flyktvägen: bort från smällen, längd 1, inom spridningen
const sl = slumpare(7);
for (let i = 0; i < 400; i++) {
  const fx = sl() * 100 - 50, fz = sl() * 100 - 50, hx = fx + (sl() * 40 - 20), hz = fz + (sl() * 40 - 20), [dx, dz] = flyktvag(fx, fz, hx, hz, FAGLAR.spridning, sl);
  nara(Math.hypot(dx, dz), 1, 'flyktvägen har längden 1', 1e-9);
  const bx = fx - hx, bz = fz - hz, l = Math.hypot(bx, bz); if (l > 0.02) sant((dx * bx + dz * bz) / l >= Math.cos(FAGLAR.spridning) - 1e-9, 'flyktvägen viker högst spridningen från rakt bort');
}
{ const [dx, dz] = flyktvag(3, 3, 3, 3, 0.5, sl); nara(Math.hypot(dx, dz), 1, 'en smäll precis där fågeln sitter ger ändå en riktning', 1e-9); }
{ const [dx, dz] = flyktvag(0, 0, 0, 10, 0, sl); nara(dx, 0, 'utan spridning: rakt bort (x)', 1e-9); nara(dz, -1, 'utan spridning: rakt bort (z)', 1e-9); }

// Farten i luften
for (const topp of FAGLAR.flygfart) {
  let forra = 0; for (let t = 0; t <= 20; t += 0.05) { const [fram, upp] = flygfart(t, topp); sant(fram >= forra - 1e-9, 'farten framåt ökar eller står still'); sant(fram <= topp + 1e-9 && fram >= FAGLAR.startfart - 1e-9, 'farten ligger mellan avstamp och toppfart'); sant(upp > 0 && upp <= FAGLAR.stigning[0] + 1e-9, 'den stiger hela tiden, som mest i början'); forra = fram; }
  nara(flygfart(5, topp)[0], topp, 'full fart efter en dryg sekund', 1e-9); nara(flygfart(0, topp)[0], FAGLAR.startfart, 'avstampets fart', 1e-9);
  sant(Math.abs(flygfart(FAGLAR.stigTid, topp)[1] - flygfart(FAGLAR.stigTid - 1e-6, topp)[1]) < 1e-3, 'stigningen hoppar inte när den brantaste delen tar slut');
}
// En hel flykt: långt bort och högt upp inom rimlig tid, och aldrig under marken
for (const topp of FAGLAR.flygfart) {
  let d = 0, y = 0, t = 0; while (!arBorta(d, t) && t < 60) { const [fram, upp] = flygfart(t, topp); d += fram * 0.02; y += upp * 0.02; t += 0.02; }
  sant(t < FAGLAR.bortaTid + 0.1, 'kråkan är borta inom ' + FAGLAR.bortaTid + ' sekunder (tog ' + t.toFixed(1) + ')'); sant(d > 100, 'då är den minst 100 meter bort (' + d.toFixed(0) + ')'); sant(y > 15 && y < 60, 'och på rimlig höjd (' + y.toFixed(0) + ' m)');
}
sant(vingtakt(0) === FAGLAR.vingtakt[0] && Math.abs(vingtakt(10) - FAGLAR.vingtakt[1]) < 1e-9, 'vingarna slår fortast i början');
for (let t = 0; t < 6; t += 0.1) sant(vingtakt(t + 0.1) <= vingtakt(t) + 1e-9, 'vingtakten sjunker eller står still');
sant(!arBorta(50, 3) && arBorta(121, 3) && arBorta(50, 17), 'borta efter 120 meter eller 16 sekunder');

// Inflygningen
{ let forraH = Infinity; for (let kvar = FAGLAR.aterFran; kvar >= 0; kvar -= 0.5) { const [fart, h] = inflygning(kvar); sant(h <= forraH + 1e-9 && h >= 0, 'höjden sjunker hela vägen in'); sant(fart >= 3.2 - 1e-9 && fart <= 9 + 1e-9, 'farten ligger mellan 3,2 och 9'); forraH = h; }
  nara(inflygning(0)[1], 0, 'den landar på marken', 1e-9); nara(inflygning(FAGLAR.aterFran)[1], FAGLAR.aterHojd, 'den börjar på inflygningshöjden', 1e-9); sant(inflygning(1)[0] < inflygning(30)[0], 'den bromsar in på slutet'); }

// Vilka som ritas
{ const d = [10, 20, 30, 40, 50, 60, 65, 5, 15, 25, 35, 45, 55, 62, 68], v = valjSynliga(d, d.map(() => false));
  sant(FAGLAR.samtidigt === 12 && v.filter(Boolean).length === FAGLAR.samtidigt, 'högst tolv ritas'); sant(v[7] && v[0] && v[12] && v[5] && !v[6] && !v[13] && !v[14], 'de närmaste väljs');
  const v2 = valjSynliga([10, 80, Infinity, 71, 76], [false, true, true, false, true]); sant(v2[0] && !v2[1] && !v2[2] && !v2[3] && v2[4], 'gränsen 70 meter, och 8 meter till för den som redan syns');
  const v3 = valjSynliga([], []); sant(v3.length === 0, 'tom lista går bra');
  const lika = valjSynliga([30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 31, 31], [false, false, false, false, false, false, false, false, false, false, false, false, true, true]); sant(lika[12] && lika[13] && lika.filter(Boolean).length === 12, 'en som redan syns byts inte ut mot en som är en meter närmare');
  // i luften syns en fågel på längre håll, så att man ser en flock lyfta långt bort
  const v4 = valjSynliga([100, 100, 175, 180, 60], [false, false, true, false, false], [true, false, true, true, false]);
  sant(v4[0] && !v4[1], 'en fågel i luften ritas på 100 meter, en på marken gör det inte'); sant(v4[2] && !v4[3] && v4[4], 'gränsen i luften är 170 meter, och 8 meter till för den som redan syns');
  sant(FAGLAR.synsFlygInom > FAGLAR.synsInom && FAGLAR.synsFlygInom <= 200, 'fåglar i luften syns längre än de på marken, men inte över hela banan');
  const nara9 = [5, 6, 7, 20, 21, 22, 60, 61, 62, 110, 111, 112, 120, 121, 122], v5 = valjSynliga(nara9, nara9.map(() => false), nara9.map(d => d > 100));
  sant(v5.slice(0, 12).every(Boolean) && !v5.slice(12).some(Boolean), 'nio fåglar nära och en flock som lyfter längre bort får plats samtidigt, en flock till får vänta'); }
for (const art of ['kraka', 'hona', 'tupp']) sant(FAGLAR.spegling[art] > 0.1 && FAGLAR.spegling[art] <= 0.5, art + ': fjädrarna speglar himlen ungefär som soldater och natur gör');

// Vridning
nara(vridMot(0, 1, 0.25), 0.25, 'vrider högst steget'); nara(vridMot(0, 0.1, 0.25), 0.1, 'stannar på målet'); nara(vridMot(3, -3, 0.5), 3 + (2 * Math.PI - 6), 'tar kortaste vägen över halvvarvet', 1e-9); nara(vridMot(-3, 3, 0.1), -3.1, 'och åt andra hållet', 1e-9);
nara(riktningTillVinkel(0, -1), 0, 'norrut (−z) är vinkeln 0', 1e-9); nara(riktningTillVinkel(1, 0), -Math.PI / 2, 'österut', 1e-9); nara(Math.abs(riktningTillVinkel(0, 1)), Math.PI, 'söderut', 1e-9);
for (let i = 0; i < 50; i++) { const a = sl() * 6.283, dx = Math.sin(a), dz = Math.cos(a), v = riktningTillVinkel(dx, dz); nara(-Math.sin(v), dx, 'näbben (−z) hamnar åt rätt håll i x', 1e-9); nara(-Math.cos(v), dz, 'och i z', 1e-9); }

// Platserna
for (const [bana, platser] of Object.entries(FAGELPLATSER)) {
  let tot = 0; for (const p of platser) { sant(p.sort === 'hons' || p.sort === 'krakor', bana + ': känd sort'); sant(Math.abs(p.x) <= (bana === 'husbro' ? 112 : 58) && Math.abs(p.z) <= (bana === 'husbro' ? 298 : 98), bana + ': platsen ligger på banan'); tot += p.sort === 'hons' ? p.honor + p.tupp : p.antal; sant((p.sort === 'hons' ? p.honor + p.tupp : p.antal) <= FAGLAR.samtidigt, bana + ': en flock är aldrig större än det som får ritas'); sant(p.radie === undefined || (p.radie >= 1.2 && p.radie <= FAGLAR.hemRadie), bana + ': en egen radie är lagom stor'); }
  sant(tot >= 3 && tot <= 24, bana + ': lagom många fåglar (' + tot + ')');
  for (let i = 0; i < platser.length; i++) for (let j = i + 1; j < platser.length; j++) sant(Math.hypot(platser[i].x - platser[j].x, platser[i].z - platser[j].z) > 2 * FAGLAR.hemRadie + 4, bana + ': flockarna står inte i varandra');
}
// Slumparen ger samma följd för samma frö, och tal mellan 0 och 1
{ const a = slumpare(42), b = slumpare(42), c = slumpare(43); let samma = true, olika = false; for (let i = 0; i < 200; i++) { const x = a(), y = b(), z = c(); sant(x >= 0 && x < 1, 'slumptal mellan 0 och 1'); if (x !== y) samma = false; if (x !== z) olika = true; } sant(samma && olika, 'samma frö ger samma följd, annat frö en annan'); }

console.log(fel ? 'FÅGLAR: ' + fel + ' av ' + antal + ' prov FEL' : 'FÅGLAR: alla ' + antal + ' prov godkända');
process.exit(fel ? 1 : 0);
