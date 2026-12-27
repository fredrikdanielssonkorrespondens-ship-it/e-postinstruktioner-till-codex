// Prov av fingerstyrningen (ren logik). Körs med: node tester/styrning.test.mjs
import { skapaRorelse, farter, fartProcent, backFart, sidFart, kantzon, vridning, VRID_MAX, knappdrag, KNAPPDRAG, dragSidfart, dragFramfart } from '../js/styrning.js';
import { I, fart } from '../js/installningar.js';
let fel = 0, antal = 0; const ok = (v, text) => { antal++; if (!v) { fel++; console.log('FEL:', text); } };
const nara = (a, b, e = 1e-6) => Math.abs(a - b) < e;
const kor = (R, s) => { for (let i = 0; i < s * 100; i++) R.uppdatera(0.01); };
{ const R = skapaRorelse(), S = R.S;
  // dra uppåt = gå
  R.ner(1, 100, 400, 0); R.flytt(1, 102, 360, 0.1); R.upp(1, 0.2); ok(S.vaxel === 3 && !S.back, 'dra uppåt ska ge gång'); kor(R, 2); ok(nara(S.v, farter('sta')[3]), 'gångfart ' + S.v);
  // kort tryck = sakta ner, två gånger, tredje gången ligger kvar på lägsta
  R.ner(2, 50, 50, 3); R.upp(2, 3.1); ok(S.vaxel === 2, 'kort tryck = sakta'); kor(R, 1); ok(nara(S.v, farter('sta')[2]), 'långsam fart');
  R.ner(2, 50, 50, 4); R.upp(2, 4.1); ok(S.vaxel === 1, 'kort tryck igen = ännu saktare'); R.ner(2, 50, 50, 5); R.upp(2, 5.1); ok(S.vaxel === 1, 'kort tryck stannar inte');
  // håll in = stanna (utan att släppa)
  R.ner(3, 50, 50, 6); R.tick(6.2); ok(S.vaxel === 1, 'inte stopp för tidigt'); R.tick(6 + I.hallTid + 0.01); ok(S.vaxel === 0, 'håll in = stanna'); R.upp(3, 7); ok(S.vaxel === 0, 'släpp efter håll ska inte räknas som tryck'); kor(R, 1); ok(S.v === 0, 'står still');
  // dra uppåt två gånger = spring
  R.framat(); R.framat(); ok(S.vaxel === 4, 'två drag = spring'); kor(R, 3); ok(nara(S.v, I.maxFart), 'springfart');
  // dra neråt = backa, men bromsa först: farten får aldrig hoppa
  R.ner(4, 100, 100, 9); R.flytt(4, 100, 140, 9.1); R.flytt(4, 100, 220, 9.15); R.upp(4, 9.2); ok(!S.back && S.vaxel === 0, 'första draget neråt = stanna, även om draget är långt');
  R.ner(4, 100, 100, 10); R.flytt(4, 100, 140, 10.1); R.upp(4, 10.2); ok(S.back, 'andra draget neråt = backa'); let forra = S.v, storstHopp = 0, minst = S.v, vande = false;
  for (let i = 0; i < 400; i++) { R.uppdatera(0.01); storstHopp = Math.max(storstHopp, Math.abs(S.v - forra)); if (forra > 0 && S.v < 0) vande = true; forra = S.v; minst = Math.min(minst, S.v); }
  // ... och upp igen: ett drag uppåt stannar helt, också om det är långt. Nästa går framåt.
  { const Q = skapaRorelse(), T = Q.S; const upp = (t, langd) => { Q.ner(1, 100, 700, t); for (let i = 1; i <= 8; i++) Q.flytt(1, 100 + (i % 2), 700 - langd * i / 8, t + i * 0.03); Q.upp(1, t + 0.3); }; Q.bakat(); kor(Q, 2); ok(T.v < -0.1, 'backar'); upp(5, 600); ok(!T.back && T.vaxel === 0, 'backar man stannar ett långt drag uppåt, och räknas bara en gång'); kor(Q, 2); ok(T.v === 0, 'och man står still'); upp(9, 60); ok(T.vaxel === 3, 'nästa drag uppåt går framåt'); upp(12, 60); ok(T.vaxel === 4, 'och ett till ger språng');
    Q.stanna(); Q.bakat(); Q.framat(); ok(!T.back && T.vaxel === 0, 'samma sak med tangenten W'); Q.framat(); ok(T.vaxel === 3, 'W igen går framåt'); Q.dra({ sida: 0, fram: -1 }); Q.framat(); ok(!T.drag && T.vaxel === 0, 'också när man backar med en ställningsknapp'); Q.dra(null); Q.sattStallning('ligg'); Q.bakat(); Q.framat(); ok(!T.back && T.vaxel === 0, 'och liggande'); Q.framat(); ok(T.vaxel === 3, 'liggande: nästa drag kryper'); }
  ok(storstHopp <= I.broms * 0.01 + 1e-9, 'farten hoppar vid backning: ' + storstHopp); ok(!vande, 'ska stanna innan den vänder'); ok(nara(S.v, -backFart('sta')), 'backfart ' + S.v);
  R.ner(5, 5, 5, 20); R.upp(5, 20.1); ok(!S.back && S.vaxel === 0, 'kort tryck under backning = stanna');
  // kantzonerna: 17 % av skärmen på varje sida, och bara mellan kartan uppe och knapparna nere
  const W = 852, H = 393; ok(kantzon(0, W) === -1 && kantzon(144, W) === -1 && kantzon(146, W) === 0 && kantzon(426, W) === 0 && kantzon(706, W) === 0 && kantzon(708, W) === 1 && kantzon(851, W) === 1, 'kantzon 17 %');
  ok(kantzon(10, W, 60, H) === 0 && kantzon(10, W, 200, H) === -1 && kantzon(845, W, 200, H) === 1 && kantzon(845, W, 360, H) === 0, 'kantzonen gäller inte vid kartan och knapparna');
  const sparadZon = I.kantZon; I.kantZon = 10; ok(kantzon(100, W) === 0 && kantzon(84, W) === -1 && kantzon(768, W) === 1, 'kantzonens bredd går att ställa'); I.kantZon = sparadZon;
  // håll fingret i högra kantzonen = sidsteg höger så länge det ligger kvar, ungefär samma fart som snabb krypning
  R.ner(6, 800, 200, 30, kantzon(800, W)); ok(S.sida === 1, 'finger i höger kantzon = sidsteg höger'); kor(R, 2); ok(nara(S.vs, sidFart('sta')), 'sidfart'); ok(Math.abs(sidFart('sta') - fart.kryp(3)) < 0.05, 'sidfart ≈ snabb krypning');
  R.flytt(6, 700, 120); R.tick(30.2); R.tick(31.5); ok(S.sida === 1 && S.vaxel === 0 && !S.back, 'fingret i kantzonen: drag och håll in räknas inte'); R.upp(6, 32); ok(S.sida === 0, 'släpp = slut på sidsteg'); kor(R, 1); ok(S.vs === 0, 'sidfart noll');
  R.framat(); R.ner(6, 20, 200, 33, kantzon(20, W)); ok(S.sida === -1, 'vänster kantzon = sidsteg vänster'); R.upp(6, 33.05); ok(S.sida === 0 && S.vaxel === 3, 'kort tryck i kantzonen saktar inte ner'); R.stanna();
  // ett finger på var kant tar ut varandra, och sidsteg går att göra medan man går
  R.ner(6, 20, 200, 34, -1); R.ner(9, 830, 200, 34, 1); ok(S.sida === 0, 'båda kanterna samtidigt = inget sidsteg'); R.upp(6, 34.5); ok(S.sida === 1, 'ena fingret kvar'); R.avbryt(9); ok(S.sida === 0, 'avbrutet finger slutar sidstega');
  R.framat(); R.ner(6, 20, 200, 35, -1); kor(R, 2); ok(nara(S.v, farter('sta')[3]) && nara(S.vs, -sidFart('sta')), 'sidsteg medan man går'); R.upp(6, 37); R.stanna(); kor(R, 2); ok(S.v === 0 && S.vs === 0, 'stilla igen');
  // ett drag åt sidan i mitten vrider kroppen lika långt som fingret går, och rör varken fart eller sidsteg
  { let start = 0, dx = 0; const R2 = skapaRorelse((typ, S2) => { if (typ === 'vrid-start') start++; if (typ === 'vrid') dx += S2.vridDx; }); R2.ner(1, 400, 200, 0); R2.flytt(1, 430, 204); R2.flytt(1, 500, 260); R2.flytt(1, 450, 190); R2.tick(0.2); R2.tick(3); R2.upp(1, 3.1); ok(R2.S.sida === 0 && R2.S.vaxel === 0 && !R2.S.back && start === 1 && dx === 36, 'drag åt sidan vrider: ' + start + ', ' + dx); }
  { let dx = 0; const R2 = skapaRorelse((typ, S2) => { if (typ === 'vrid') dx += S2.vridDx; }); R2.ner(1, 400, 200, 0); R2.flytt(1, 300, 200); R2.upp(1, 0.05); ok(dx === -86, 'ett snabbt svep i ett enda steg vrider också: ' + dx); }
  // snabbt drag vrider mer. Mest stillastående, nästan inget extra i språng. Samma finger uppåt och neråt tittar, mjukt.
  for (const [W, H] of [[393, 739], [852, 393]]) { const drag = (ms, v) => { let s = 0; const Q = skapaRorelse((typ, S2) => { if (typ === 'vrid') s += vridning(S2.vridDx, S2.vridFart, W, H, v); }), n = Math.round(ms / 16); Q.ner(1, 100, 200, 0); for (let i = 1; i <= n; i++) Q.flytt(1, 100 + 150 * i / n, 200, i * ms / n / 1000); return s; };
    const sakta = drag(900, 0), st = drag(110, 0), ga = drag(110, 1.6), spring = drag(110, 3.6); ok(st > 130 && st <= VRID_MAX && sakta < 40, `snabbt drag vänder nästan om: ${st.toFixed(0)}, sakta ${sakta.toFixed(0)}`); ok(st > ga + 30 && ga > spring + 30 && spring < sakta + 20, `mindre extra ju fortare man går: ${ga.toFixed(0)}, ${spring.toFixed(0)}`); }
  { let u = 0; const Q = skapaRorelse((typ, S2) => { if (typ === 'vrid') u += S2.vridDy; }); Q.ner(1, 100, 300, 0); Q.flytt(1, 140, 310, 0.1); ok(u === 0, 'lite snett drag flyttar inte blicken i höjdled'); Q.flytt(1, 150, 200, 0.2); ok(u === -74 && Q.S.vaxel === 0, 'uppåt under ett sidodrag tittar uppåt: ' + u); }
  // två tryck vid samma kant = snabbare sidsteg så länge det andra hålls
  { const R3 = skapaRorelse(), S3 = R3.S; R3.ner(1, 20, 200, 0, -1); ok(!S3.sidaSnabb, 'första trycket är vanligt'); R3.upp(1, 0.1); R3.ner(1, 20, 200, 0.3, -1); ok(S3.sida === -1 && S3.sidaSnabb, 'andra trycket är snabbt'); kor(R3, 2); ok(nara(S3.vs, -sidFart('sta', true)) && sidFart('sta', true) > 3 * sidFart('sta'), 'snabb sidfart ' + S3.vs); R3.upp(1, 3);
    R3.ner(1, 20, 200, 3.1, -1); ok(!S3.sidaSnabb, 'ett långt håll räknas inte som första tryck'); R3.upp(1, 3.2); R3.ner(1, 830, 200, 3.3, 1); ok(!S3.sidaSnabb, 'andra kanten ger inte snabbt'); R3.upp(1, 3.35); R3.ner(1, 830, 200, 4.2, 1); ok(!S3.sidaSnabb, 'för sent andra tryck'); ok(sidFart('ligg', true) <= I.maxFart * 0.05 + 1e-9, 'liggande aldrig över 5 %'); }
  // tangenterna (A och D) och kantfingret räknas ihop
  R.sida(1); ok(S.sida === 1, 'tangent höger'); R.ner(6, 20, 200, 40, -1); ok(S.sida === 0, 'tangent höger + vänster kant = stilla'); R.sida(0); ok(S.sida === -1, 'bara kantfingret kvar'); R.upp(6, 41); ok(S.sida === 0, 'allt släppt');
  // krypning: tre farter, snabbaste högst 5 % av maxfart
  R.stanna(); R.sattStallning('ligg'); R.framat(); ok(S.vaxel === 3, 'liggande: dra uppåt = snabb krypning'); kor(R, 2); ok(nara(S.v, fart.kryp(3)) && S.v <= I.maxFart * 0.05 + 1e-9, 'snabb krypning ≤ 5 %: ' + S.v);
  R.sakta(); kor(R, 1); ok(nara(S.v, fart.kryp(2)), 'mellan'); R.sakta(); kor(R, 1); ok(nara(S.v, fart.kryp(1)), 'mycket sakta'); const f = farter('ligg'); ok(f[1] < f[2] && f[2] < f[3], 'tre olika farter');
  const sparad = I.krypProcent3; I.krypProcent3 = 40; ok(fart.kryp(3) <= I.maxFart * 0.05 + 1e-9, 'taket på 5 % går inte att ställa förbi'); I.krypProcent3 = sparad;
  // ställningsbyte i fart behåller rörelsen men inom den nya ställningens växlar
  R.sattStallning('sta'); R.framat(); R.framat(); R.sattStallning('kna'); ok(S.vaxel === 3, 'spring → knä ger den snabbaste hukgången');
  // två fingrar samtidigt stör inte varandra
  R.stanna(); R.ner(7, 10, 10, 40); R.ner(8, 300, 300, 40); R.flytt(8, 300, 250, 40.1); ok(S.vaxel === 2 && R.fingrar === 2, 'andra fingret drar uppåt'); R.upp(8, 40.2); R.tick(40.3); R.tick(40 + I.hallTid + 0.05); ok(S.vaxel === 0, 'första fingret håller = stanna'); R.upp(7, 41);
}
{
  const R = skapaRorelse(), S = R.S;
  R.ner(1, 100, 200, 60); R.tick(61.5); ok(S.vaxel === 0 && !S.back, 'hack i bilden: första kollen får inte tolkas som håll in'); R.flytt(1, 100, 120); ok(S.vaxel === 3, 'hack i bilden: draget uppåt gäller ändå'); R.upp(1, 61.6);
  R.ner(2, 100, 200, 62); R.upp(2, 62.07); ok(S.vaxel === 2, 'kort tryck saktar ner även om det behandlas sent');
  R.ner(3, 100, 200, 63); R.upp(3, 63.9); ok(S.vaxel === 0, 'långt tryck utan koll emellan räknas som håll in');
}
// Orken slut (S.utanOrk sätts av js/spelare.js): det går att gå, men inte att växla upp till språng
{ const sagt = [], R = skapaRorelse(typ => sagt.push(typ)), S = R.S, dra = t => { R.ner(1, 100, 400, t); R.flytt(1, 102, 360, t + 0.1); R.upp(1, t + 0.2); };
  dra(0); dra(1); ok(S.vaxel === 4, 'två drag uppåt ger språng när orken finns');
  S.vaxel = 3; S.utanOrk = true; sagt.length = 0; dra(2); ok(S.vaxel === 3 && sagt.includes('utan-ork') && !sagt.includes('framat'), 'utan ork: ett drag uppåt ger inget språng, och spelet får veta varför (' + sagt.join(',') + ')');
  R.stanna(); dra(3); ok(S.vaxel === 3, 'utan ork går det fortfarande att börja gå'); kor(R, 2); ok(nara(S.v, farter('sta')[3]), 'i vanlig gångfart');
  S.utanOrk = false; dra(6); ok(S.vaxel === 4, 'när orken är tillbaka går det att springa igen'); }
// ---------- farterna i procent av högsta fart ----------
{ ok(fartProcent('sta').join() === '0,14,24,44,100' && fartProcent('kna').join() === '0,14,24,44' && fartProcent('ligg').join() === '0,1.5,3,5,10', 'farterna i procent: ' + [fartProcent('sta'), fartProcent('kna'), fartProcent('ligg')].join(' | '));
  ok(farter('sta')[1] === farter('kna')[1] && farter('sta')[2] === farter('kna')[2], '14 och 24 procent är samma fart stående och på knä');
  for (const st of ['sta', 'kna', 'ligg']) for (let n = 1; n < farter(st).length; n++) { const R = skapaRorelse(), S = R.S; R.sattStallning(st); R.valjVaxel(n); kor(R, 3); ok(S.vaxel === n && nara(S.v, farter(st)[n]), `${st}: fart ${n} direkt från stillastående, ${S.v}`); R.valjVaxel(1); kor(R, 2); ok(nara(S.v, farter(st)[1]), st + ': och direkt till den långsammaste'); R.valjVaxel(0); kor(R, 2); ok(S.v === 0, st + ': 0 = stanna'); }
  const sagt = [], R = skapaRorelse(typ => sagt.push(typ)), S = R.S; R.valjVaxel(3); R.valjVaxel(3); ok(sagt.join() === 'fart', 'samma fart en gång till säger inget: ' + sagt); S.utanOrk = true; R.valjVaxel(4); ok(S.vaxel === 3 && sagt.includes('utan-ork'), 'utan ork går det inte att välja språng'); S.utanOrk = false; R.valjVaxel(4); ok(S.vaxel === 4 && sagt.at(-1) === 'framat', 'med ork går det');
  R.stanna(); R.bakat(); R.valjVaxel(2); ok(!S.back && S.vaxel === 2, 'en vald fart gäller även när man backade'); R.sattStallning('kna'); R.valjVaxel(4); ok(S.vaxel === 3, 'på knä finns tre farter');
    for (const [st, normal, snabb] of [['kna', 2, 3], ['ligg', 3, 4]]) { const Q = skapaRorelse(), T = Q.S; Q.sattStallning(st); Q.framat(); ok(T.vaxel === normal, st + ': första svepet ger den vanliga farten'); Q.framat(); ok(T.vaxel === snabb, st + ': ett svep till ger den snabbaste'); Q.framat(); ok(T.vaxel === snabb, st + ': och sedan händer inget mer'); kor(Q, 3); ok(nara(T.v, farter(st)[snabb]), st + ': farten nås'); Q.sakta(); ok(T.vaxel === normal, st + ': ett tryck saktar ner ett steg'); }
    const sparad4 = I.krypProcent4; I.krypProcent4 = 60; ok(fart.kryp(4) <= I.maxFart * 0.15 + 1e-9, 'snabbaste krypningen har också ett tak'); I.krypProcent4 = sparad4; }
// ---------- hålla in en ställningsknapp och dra ----------
{ const k = (x, y, rum) => knappdrag(x, y, rum), F = KNAPPDRAG.fullt; ok(k(5, 5).sida === 0 && k(5, 5).fram === 0, 'en liten rörelse gör ingenting');
  ok(k(F, 0).sida === 1 && k(F, 0).fram === 0 && k(-F, 4).sida === -1, 'rakt åt sidan, full fart'); ok(k(300, 0).sida === 1, 'aldrig mer än full fart'); let forra = 0; for (let x = 14; x <= F; x += 5) { const s = k(x, 0).sida; ok(s > forra, 'fortare ju längre man drar: ' + x + ' → ' + s); forra = s; } ok(k(14, 0).sida < 0.25, 'och sakta i början: ' + k(14, 0).sida);
  ok(k(0, -40).fram === 1 && k(0, -40).sida === 0 && k(3, 60).fram === -1 && k(3, 60).sida === 0, 'uppåt = framåt, neråt = bakåt'); const s = k(50, -50), b = k(-50, 50); ok(s.sida > 0.4 && s.fram === 1 && b.sida < -0.4 && b.fram === -1, 'snett = båda: ' + JSON.stringify([s, b])); ok(k(60, 15).fram === 0 && k(10, -60).sida === 0, 'lite snett räknas som rakt');
  ok(k(-34, 0, 34).sida === -1 && k(-20, 0, 34).sida < -0.4, 'nära skärmens kant räcker en kortare väg till full fart: ' + k(-20, 0, 34).sida);
  for (const st of ['sta', 'kna', 'ligg']) { const sagt = [], R = skapaRorelse(typ => sagt.push(typ)), S = R.S; R.sattStallning(st); sagt.length = 0; R.valjVaxel(1); R.dra({ sida: 1, fram: 0 }); kor(R, 2); ok(nara(S.vs, dragSidfart(st)) && S.v === 0 && S.vaxel === 0, `${st}: draget går rakt åt höger, ${S.vs} ${S.v}`); R.dra({ sida: 0.3, fram: 0 }); kor(R, 1); ok(nara(S.vs, 0.3 * dragSidfart(st)), st + ': kortare drag, långsammare');
    R.dra({ sida: -1, fram: 1 }); kor(R, 2); ok(nara(S.vs, -dragSidfart(st)) && nara(S.v, dragFramfart(st)), st + ': snett uppåt = åt vänster och sakta framåt'); R.dra({ sida: 0, fram: -1 }); kor(R, 2); ok(S.vs === 0 && nara(S.v, -dragFramfart(st)), st + ': neråt = sakta bakåt'); R.dra({ sida: 0, fram: 0 }); kor(R, 1); ok(S.v === 0 && S.vs === 0 && S.drag, st + ': tillbaka mot mitten = står still, men draget gäller');
    R.dra({ sida: 1, fram: 0 }); kor(R, 1); R.dra(null); ok(!S.drag && S.vaxel === 0 && sagt.at(-1) === 'drag-slut', st + ': släpp'); kor(R, 1); ok(S.v === 0 && S.vs === 0, st + ': släpp = stanna'); }
  ok(nara(dragSidfart('sta') / I.maxFart, 0.44) && nara(dragSidfart('kna') / I.maxFart, 0.24) && nara(dragSidfart('ligg') / I.maxFart, 0.05), 'högst 44, 24 och 5 procent åt sidan');
  { const R = skapaRorelse(), S = R.S; R.dra({ sida: 1, fram: 0 }); kor(R, 1); R.stanna(); R.dra({ sida: 1, fram: 0 }); kor(R, 1); ok(!S.drag && S.vs === 0, 'stoppas draget (stoppknappen, ett hörn) börjar det inte om förrän fingret har släppts'); R.dra(null); R.dra({ sida: 1, fram: 0 }); ok(S.drag, 'men sedan'); }
  { const R = skapaRorelse(), S = R.S; let storst = 0, forra = 0; R.dra({ sida: 1, fram: 1 }); for (let i = 0; i < 400; i++) { if (i === 150) R.dra({ sida: -1, fram: -1 }); if (i === 280) R.dra(null); R.uppdatera(0.01); storst = Math.max(storst, Math.abs(S.vs - forra)); forra = S.vs; } ok(storst <= I.broms * 0.01 + 1e-9, 'farten åt sidan hoppar aldrig: ' + storst); } }
// ---------- kartläget går åt spelaren (R.led) ----------
{ const nytt = () => { const sagt = [], R = skapaRorelse(typ => sagt.push(typ)); return { R, S: R.S, sagt }; };
  { const { R, S, sagt } = nytt(); R.valjVaxel(2); R.led = { yaw: 1 }; kor(R, 2); ok(nara(S.v, farter('sta')[2]), 'utan fart gäller den valda växeln'); R.valjVaxel(3); kor(R, 2); ok(R.led && nara(S.v, farter('sta')[3]) && !sagt.includes('led-slut'), 'att byta fart släpper inte vägen'); R.sattStallning('kna'); ok(R.led, 'inte heller att byta ställning'); R.led = null; ok(!sagt.includes('led-slut'), 'kartläget kan släppa själv utan händelse'); }
  { const { R, S } = nytt(); R.led = { yaw: 0, fart: 1.6 }; kor(R, 2); ok(nara(S.v, 1.6) && S.vaxel === 3, 'med fart gäller den, och växeln följer med: ' + S.v + ' ' + S.vaxel); R.led = { yaw: 0, fart: 3.6 }; ok(S.vaxel === 4, 'språng'); S.utanOrk = true; R.led = { yaw: 0, fart: 3.6 }; kor(R, 3); ok(S.vaxel === 3 && nara(S.v, farter('sta')[3]), 'inget språng utan ork'); R.led = { yaw: 0, fart: 0 }; kor(R, 2); ok(S.v === 0 && S.vaxel === 0, 'fart 0 = står'); }
  for (const [namn, gor] of [['svänger', R => { R.ner(1, 200, 300, 0); R.flytt(1, 260, 300, 0.1); }], ['tar sidsteg', R => R.ner(1, 5, 300, 0, -1)], ['drar i en knapp', R => R.dra({ sida: 1, fram: 0 })], ['stannar', R => R.stanna()], ['drar neråt', R => { R.ner(1, 200, 300, 0); R.flytt(1, 200, 360, 0.1); }]]) { const { R, sagt } = nytt(); R.valjVaxel(3); R.led = { yaw: 1 }; gor(R); ok(R.led === null && sagt.filter(t => t === 'led-slut').length === 1, namn + ' = tar över styrningen: ' + sagt); }
  { const { R, sagt } = nytt(); R.valjVaxel(2); R.led = { yaw: 1 }; R.ner(1, 200, 300, 0); R.flytt(1, 203, 240, 0.1); R.upp(1, 0.2); ok(R.led && R.S.vaxel === 3, 'ett drag uppåt ändrar bara farten'); R.ner(1, 200, 300, 1); R.upp(1, 1.1); ok(R.led && R.S.vaxel === 2 && !sagt.includes('led-slut'), 'ett kort tryck också'); } }
console.log(fel ? `STYRNING: ${fel} FEL av ${antal}` : `STYRNING: alla ${antal} prov godkända`); process.exit(fel ? 1 : 0);
