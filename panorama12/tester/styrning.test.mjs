// Prov av fingerstyrningen (ren logik). Körs med: node tester/styrning.test.mjs
import { skapaRorelse, farter, backFart, sidFart } from '../js/styrning.js';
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
  // sidsteg så länge fingret ligger kvar, och ungefär samma fart som snabb krypning
  R.ner(6, 200, 200, 30); R.flytt(6, 240, 204, 30.1); ok(S.sida === 1, 'dra åt höger = sidsteg höger'); kor(R, 2); ok(nara(S.vs, sidFart('sta')), 'sidfart'); ok(nara(sidFart('sta'), fart.kryp(3)) || Math.abs(sidFart('sta') - fart.kryp(3)) < 0.05, 'sidfart ≈ snabb krypning');
  R.flytt(6, 160, 204, 31); ok(S.sida === -1, 'byta sida'); R.upp(6, 32); ok(S.sida === 0, 'släpp = slut på sidsteg'); kor(R, 1); ok(S.vs === 0, 'sidfart noll');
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
