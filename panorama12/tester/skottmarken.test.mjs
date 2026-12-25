// Prov för js/skottmarken.js: vilket märke får en yta? Körs med: node tester/skottmarken.test.mjs
// (Själva ritningen och sökningen i banan provas i webbläsaren: tester/prov/scener/skottmarken.json. Sökningen i sig: tester/ytsok.test.mjs.)
import { markeFor, MARKREGLER, BYGGDELAR, MARKBARA, SOKNING, RAKNAS_INTE } from '../js/skottmarken.js';
let antal = 0, fel = 0;
const ok = (v, text) => { antal++; if (!v) { fel++; console.log('FEL: ' + text); } };
const g = (namn, u, v) => { const m = markeFor(namn, u, v); return m === undefined ? 'räknas inte' : m.grupp === null ? 'inget' : m.grupp + (m.adring ? ':' + m.adring : '') + (m.ton ? '+ton' : ''); };

// ---- Fältets material (miljöchattens modeller) ----
ok(g('N44_stenmur') === 'sten+ton', 'stenmuren: stenmärke i väggens gula ton');
ok(g('N44_rassten') === 'sten' && g('N44_rassten_v2') === 'sten', 'rasmassor: stenmärke');
ok(g('N44_tak') === 'sten', 'skiffertaket: stenmärke');
ok(g('N44_bark2') === 'tra:upp', 'trädstammen: trämärke med ådringen uppåt');
for (const n of ['N44_lov2', 'N44_lov2_platt', 'N44_lovskrap', 'N44_grastuva', 'N44_vete', 'N44_mark_gras', 'N44_mark_grus', 'N44_mark_vag', 'N44_skugga']) ok(g(n) === 'räknas inte', n + ' räknas inte: kulan går igenom, eller så är det marken');
// ---- husens gemensamma bild N44_byggdelar: platsen i bilden avgör ----
ok(g('N44_byggdelar', 0.5, 0.07) === 'puts' && g('N44_byggdelar', 0.5, 0.21) === 'puts', 'byggdelar, de två översta banden: puts');
ok(g('N44_byggdelar', 0.5, 0.35) === 'tra:u' && g('N44_byggdelar', 0.5, 0.49) === 'tra:u', 'byggdelar, plankorna (omålade och blå): trä med ådringen längs bildens bredd');
ok(g('N44_byggdelar', 0.5, 0.63) === 'tegel', 'byggdelar, tegelbandet: tegelmärke');
ok(g('N44_byggdelar', 0.1, 0.85) === 'inget', 'byggdelar, fönsterglaset: inget märke');
ok(g('N44_byggdelar', 0.6, 0.85) === 'inget' && markeFor('N44_byggdelar', 0.6, 0.85).fx === 'sack', 'byggdelar, halmen: inget märke, men ljust damm');
ok(g('N44_byggdelar', 0.85, 0.78) === 'plat' && g('N44_byggdelar', 0.85, 0.9) === 'plat', 'byggdelar, zinkplåten och rosten: plåtmärke');
ok(g('N44_byggdelar', 0.95, 0.85) === 'inget' && g('N44_byggdelar', 0.85, 0.97) === 'inget', 'byggdelar, det svarta: inget märke');
ok(g('N44_byggdelar', 3.5, 0.35) === 'tra:u' && g('N44_byggdelar', -0.5, 1.63) === 'tegel', 'en bild som upprepas: bara platsen inom bilden räknas');
{ let hal = 0; for (let v = 0.005; v < 1; v += 0.01) for (let u = 0.005; u < 1; u += 0.01) if (markeFor('N44_byggdelar', u, v) === undefined) hal++; ok(hal === 0, 'banden täcker hela bilden: ingen plats saknar svar'); }
ok(BYGGDELAR.every(b => b.v[0] < b.v[1] && (!b.u || b.u[0] < b.u[1])), 'varje band har rimliga gränser');
// ---- Byns material (js/hus.js) ----
const BY = { 'vagg:vit-puts': 'puts', 'vagg:gul-sten': 'sten+ton', 'vagg:gra-sten': 'sten', 'vagg:tegel': 'tegel', 'tak:tegelpannor': 'tegel', 'tak:skiffer': 'sten', 'tak:halm': 'inget', kalksten: 'sten+ton', sten: 'sten', sockel: 'sten',
  tegel: 'tegel', betong: 'puts', omfattning: 'puts', vit: 'puts', dorr: 'tra:u', planka: 'tra:u', lucka_bla: 'tra:u', lucka_rod: 'tra:u', port: 'tra:v', bjalke: 'tra:v', tra: 'tra:v', karm: 'tra:upp', takfot: 'tra:upp',
  jarn: 'jarn', stal: 'jarn', rost: 'plat', tunna: 'plat', nockplat: 'plat', zinkranna: 'plat', band: 'jarn', massing: 'jarn', vrak: 'jarn', pansar: 'jarn', glas: 'inget', mork: 'inget', kol: 'inget', svart: 'inget', sack: 'inget' };
for (const [namn, vantat] of Object.entries(BY)) ok(g(namn) === vantat, `byn: ${namn} ska ge ${vantat} (gav ${g(namn)})`);
ok(g('') === 'räknas inte' && g('okant_material') === 'räknas inte' && g('rod') === 'räknas inte', 'en yta utan känt namn räknas inte: då blir det som förut, utan märke');
ok(markeFor('tak:halm').fx === 'sack' && markeFor('glas').fx === null, 'halm ger ljust damm, glas ändrar inte dammet');
// ---- dammet stämmer med märket ----
ok(markeFor('N44_stenmur').fx === 'sten' && markeFor('vagg:tegel').fx === 'tak' && markeFor('dorr').fx === 'tra' && markeFor('jarn').fx === 'metall' && markeFor('vagg:vit-puts').fx === 'sten', 'sten och puts ger stendamm, tegel rött damm, trä flisor, plåt gnistor');
ok(markeFor('tunna').grupp === 'plat' && markeFor('vrak').grupp === 'jarn' && markeFor('vrak').fx === 'metall', 'tunn plåt får hål, tjockt gods får en buckla, båda ger gnistor');
ok(MARKREGLER.every(([m, v]) => m instanceof RegExp && (v === 'band' || (v && 'grupp' in v && 'fx' in v))), 'varje regel har ett mönster och ett svar');
ok(['sten', 'tra', 'metall', 'tak'].every(m => MARKBARA.has(m)) && !MARKBARA.has('jord') && !MARKBARA.has('lov') && !MARKBARA.has('kropp') && !MARKBARA.has('sack'), 'jord, löv, sandsäckar och kroppar får inga märken');
ok(SOKNING.bakom > 0.3 && SOKNING.fram >= 3 && SOKNING.fram <= 6, 'sökningen når förbi takfoten och in till taket, men inte genom hela huset');
ok(RAKNAS_INTE.test('N44_lov2') && !RAKNAS_INTE.test('N44_stenmur'), 'löv räknas inte, sten gör det');
console.log(fel ? `SKOTTMÄRKEN: ${fel} av ${antal} prov föll` : `SKOTTMÄRKEN: alla ${antal} prov godkända`);
process.exit(fel ? 1 : 0);
