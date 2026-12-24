// Prov av fingerstyrningen (ren logik). Körs med: node tester/styrning.test.mjs
import { skapaRorelse, farter, backFart, sidFart, kantzon } from '../js/styrning.js';
import { I, fart } from '../js/installningar.js';
let fel = 0, antal = 0; const ok = (v, text) => { antal++; if (!v) { fel++; console.log('FEL:', text); } };
const nara = (a, b, e = 1e-6) => Math.abs(a - b) < e;
const kor = (R, s) => { for (let i = 0; i < s * 100; i++) R.uppdatera(0.01); };
{ const R = skapaRorelse(), S = R.S;
  // dra uppåt = gå
  R.ner(1, 100, 400, 0); R.flytt(1, 102, 360, 0.1); R.upp(1, 0.2); ok(S.vaxel === 3 && !S.back, 'dra uppåt ska ge gång'); kor(R, 2); ok(nara(S.v, I.gaFart), 'gångfart ' + S.v);
  // kort tryck = sakta ner, två gånger, tredje gången ligger kvar på lägsta
  R.ner(2, 50, 50, 3); R.upp(2, 3.1); ok(S.vaxel === 2, 'kort tryck = sakta'); kor(R, 1); ok(nara(S.v, I.gaLangsam), 'långsam fart');
  R.ner(2, 50, 50, 4); R.upp(2, 4.1); ok(S.vaxel === 1, 'kort tryck igen = ännu saktare'); R.ner(2, 50, 50, 5); R.upp(2, 5.1); ok(S.vaxel === 1, 'kort tryck stannar inte');
  // håll in = stanna (utan att släppa)
  R.ner(3, 50, 50, 6); R.tick(6.2); ok(S.vaxel === 1, 'inte stopp för tidigt'); R.tick(6 + I.hallTid + 0.01); ok(S.vaxel === 0, 'håll in = stanna'); R.upp(3, 7); ok(S.vaxel === 0, 'släpp efter håll ska inte räknas som tryck'); kor(R, 1); ok(S.v === 0, 'står still');
  // dra uppåt två gånger = spring
  R.framat(); R.framat(); ok(S.vaxel === 4, 'två drag = spring'); kor(R, 3); ok(nara(S.v, I.maxFart), 'springfart');
  // dra neråt = backa, men bromsa först: farten får aldrig hoppa
  R.ner(4, 100, 100, 10); R.flytt(4, 100, 140, 10.1); R.upp(4, 10.2); ok(S.back, 'dra neråt = backa'); let forra = S.v, storstHopp = 0, minst = S.v, vande = false;
  for (let i = 0; i < 400; i++) { R.uppdatera(0.01); storstHopp = Math.max(storstHopp, Math.abs(S.v - forra)); if (forra > 0 && S.v < 0) vande = true; forra = S.v; minst = Math.min(minst, S.v); }
  ok(storstHopp <= I.broms * 0.01 + 1e-9, 'farten hoppar vid backning: ' + storstHopp); ok(!vande, 'ska stanna innan den vänder'); ok(nara(S.v, -backFart('sta')), 'backfart ' + S.v);
  R.ner(5, 5, 5, 20); R.upp(5, 20.1); ok(!S.back && S.vaxel === 0, 'kort tryck under backning = stanna');
  // kantzonerna: yttersta 20 % av skärmen på varje sida
  const W = 852; ok(kantzon(0, W) === -1 && kantzon(169, W) === -1 && kantzon(171, W) === 0 && kantzon(426, W) === 0 && kantzon(681, W) === 0 && kantzon(683, W) === 1 && kantzon(851, W) === 1, 'kantzon 20 %');
  const sparadZon = I.kantZon; I.kantZon = 10; ok(kantzon(100, W) === 0 && kantzon(84, W) === -1 && kantzon(768, W) === 1, 'kantzonens bredd går att ställa'); I.kantZon = sparadZon;
  // håll fingret i högra kantzonen = sidsteg höger så länge det ligger kvar, ungefär samma fart som snabb krypning
  R.ner(6, 800, 200, 30, kantzon(800, W)); ok(S.sida === 1, 'finger i höger kantzon = sidsteg höger'); kor(R, 2); ok(nara(S.vs, sidFart('sta')), 'sidfart'); ok(Math.abs(sidFart('sta') - fart.kryp(3)) < 0.05, 'sidfart ≈ snabb krypning');
  R.flytt(6, 700, 120); R.tick(30.2); R.tick(31.5); ok(S.sida === 1 && S.vaxel === 0 && !S.back, 'fingret i kantzonen: drag och håll in räknas inte'); R.upp(6, 32); ok(S.sida === 0, 'släpp = slut på sidsteg'); kor(R, 1); ok(S.vs === 0, 'sidfart noll');
  R.framat(); R.ner(6, 20, 200, 33, kantzon(20, W)); ok(S.sida === -1, 'vänster kantzon = sidsteg vänster'); R.upp(6, 33.05); ok(S.sida === 0 && S.vaxel === 3, 'kort tryck i kantzonen saktar inte ner'); R.stanna();
  // ett finger på var kant tar ut varandra, och sidsteg går att göra medan man går
  R.ner(6, 20, 200, 34, -1); R.ner(9, 830, 200, 34, 1); ok(S.sida === 0, 'båda kanterna samtidigt = inget sidsteg'); R.upp(6, 34.5); ok(S.sida === 1, 'ena fingret kvar'); R.avbryt(9); ok(S.sida === 0, 'avbrutet finger slutar sidstega');
  R.framat(); R.ner(6, 20, 200, 35, -1); kor(R, 2); ok(nara(S.v, I.gaFart) && nara(S.vs, -sidFart('sta')), 'sidsteg medan man går'); R.upp(6, 37); R.stanna(); kor(R, 2); ok(S.v === 0 && S.vs === 0, 'stilla igen');
  // ett drag åt sidan i mitten gör ingenting (sidsteg tas vid kanten)
  { let tvars = 0; const R2 = skapaRorelse(typ => { if (typ === 'tvars') tvars++; }); R2.ner(1, 400, 200, 0); R2.flytt(1, 460, 204); R2.upp(1, 0.3); ok(R2.S.sida === 0 && R2.S.vaxel === 0 && tvars === 1, 'drag åt sidan i mitten ger inget sidsteg'); }
  // tangenterna (A och D) och kantfingret räknas ihop
  R.sida(1); ok(S.sida === 1, 'tangent höger'); R.ner(6, 20, 200, 40, -1); ok(S.sida === 0, 'tangent höger + vänster kant = stilla'); R.sida(0); ok(S.sida === -1, 'bara kantfingret kvar'); R.upp(6, 41); ok(S.sida === 0, 'allt släppt');
  // krypning: tre farter, snabbaste högst 5 % av maxfart
  R.stanna(); R.sattStallning('ligg'); R.framat(); ok(S.vaxel === 3, 'liggande: dra uppåt = snabb krypning'); kor(R, 2); ok(nara(S.v, fart.kryp(3)) && S.v <= I.maxFart * 0.05 + 1e-9, 'snabb krypning ≤ 5 %: ' + S.v);
  R.sakta(); kor(R, 1); ok(nara(S.v, fart.kryp(2)), 'mellan'); R.sakta(); kor(R, 1); ok(nara(S.v, fart.kryp(1)), 'mycket sakta'); const f = farter('ligg'); ok(f[1] < f[2] && f[2] < f[3], 'tre olika farter');
  const sparad = I.krypProcent3; I.krypProcent3 = 40; ok(fart.kryp(3) <= I.maxFart * 0.05 + 1e-9, 'taket på 5 % går inte att ställa förbi'); I.krypProcent3 = sparad;
  // ställningsbyte i fart behåller rörelsen men inom den nya ställningens växlar
  R.sattStallning('sta'); R.framat(); R.framat(); R.sattStallning('kna'); ok(S.vaxel === 2, 'spring → knä ger hukgång');
  // två fingrar samtidigt stör inte varandra
  R.stanna(); R.ner(7, 10, 10, 40); R.ner(8, 300, 300, 40); R.flytt(8, 300, 250, 40.1); ok(S.vaxel === 2 && R.fingrar === 2, 'andra fingret drar uppåt'); R.upp(8, 40.2); R.tick(40.3); R.tick(40 + I.hallTid + 0.05); ok(S.vaxel === 0, 'första fingret håller = stanna'); R.upp(7, 41);
}
{
  const R = skapaRorelse(), S = R.S;
  R.ner(1, 100, 200, 60); R.tick(61.5); ok(S.vaxel === 0 && !S.back, 'hack i bilden: första kollen får inte tolkas som håll in'); R.flytt(1, 100, 120); ok(S.vaxel === 3, 'hack i bilden: draget uppåt gäller ändå'); R.upp(1, 61.6);
  R.ner(2, 100, 200, 62); R.upp(2, 62.07); ok(S.vaxel === 2, 'kort tryck saktar ner även om det behandlas sent');
  R.ner(3, 100, 200, 63); R.upp(3, 63.9); ok(S.vaxel === 0, 'långt tryck utan koll emellan räknas som håll in');
}
console.log(fel ? `STYRNING: ${fel} FEL av ${antal}` : `STYRNING: alla ${antal} prov godkända`); process.exit(fel ? 1 : 0);
