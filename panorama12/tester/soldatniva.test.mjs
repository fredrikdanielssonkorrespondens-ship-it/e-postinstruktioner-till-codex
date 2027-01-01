// Prov av soldaternas detaljnivåer, greppglidning och inställningar för grepp och siktställning: node tester/soldatniva.test.mjs
// Finns soldatfilen (modeller/soldater_tyska.glb, sparas inte i arkivet) kontrolleras också att den har alla nät, klipp och leder som spelet läser.
import fs from 'node:fs';
import { SOLDATNIVA, valjNiva, greppglid, GLID, FLACK } from '../js/soldatniva.js';
import { KLIPP, HORNVARIANTER, BEN, GEVAR98, KIND, EN_GANG, FALLSTART, FALLPLATS, DYK } from '../js/klippkarta.js';
import { HORNRORELSER } from '../js/hornfigur.js';

let fel = 0, antal = 0; const ok = (v, text, mer = '') => { antal++; if (!v) fel++; console.log((v ? 'ok   ' : 'FEL  ') + text + (mer ? '  → ' + mer : '')); };

// ---------- detaljnivåer ----------
const [g0, g1] = SOLDATNIVA.granser, m = SOLDATNIVA.marginal;
ok(valjNiva(1) === 0 && valjNiva(g0 - 0.1) === 0, 'nära soldater ritas med finaste nivån');
ok(valjNiva(g0 + 0.1) === 1 && valjNiva(g1 - 0.1) === 1, 'mellan gränserna ritas mellannivån');
ok(valjNiva(g1 + 0.1) === 2 && valjNiva(5000) === 2, 'långt bort ritas enklaste nivån');
ok(valjNiva(g0 * (1 + m) - 0.01, 0) === 0 && valjNiva(g0 * (1 + m) + 0.01, 0) === 1, 'nivån byts först en bit förbi gränsen på väg bort', `${g0} m + ${m * 100} %`);
ok(valjNiva(g0 * (1 - m) + 0.01, 1) === 1 && valjNiva(g0 * (1 - m) - 0.01, 1) === 0, 'och först en bit innanför gränsen på väg tillbaka');
{ let n = -1, byten = 0; for (let i = 0; i < 400; i++) { const d = g0 + Math.sin(i * 0.7) * g0 * m * 0.9, ny = valjNiva(d, n); if (n >= 0 && ny !== n) byten++; n = ny; } ok(byten === 0, 'en soldat som står vid gränsen byter inte nivå fram och tillbaka', `${byten} byten på 400 bilder`); }
ok(valjNiva(1, 2) === 0 && valjNiva(5000, 0) === 2, 'ett stort hopp i avstånd går direkt till rätt nivå');
ok(valjNiva(NaN) === 0 || valjNiva(NaN) === 2, 'ett trasigt avstånd ger ändå en nivå som finns', String(valjNiva(NaN)));
ok(SOLDATNIVA.varianter.length === 4 && SOLDATNIVA.skala[0] < 1 && SOLDATNIVA.skala[1] > 1 && SOLDATNIVA.skala[1] - SOLDATNIVA.skala[0] <= 0.1, 'fyra varianter, storlek högst fem procent från medel', SOLDATNIVA.skala.join('–'));

// ---------- vänster hand glider bakåt när armen inte räcker ----------
ok(greppglid(0, 0, -0.4, 0, 0, 1, 0.5, 0.17) === 0, 'räcker armen fram glider handen inte');
{ const s = greppglid(0, 0, -0.6, 0, 0, 1, 0.5, 0.17); ok(Math.abs(s - 0.1) < 1e-9, 'rakt framför: handen glider precis så långt att armen räcker', s.toFixed(3) + ' m'); }
{ const dx = 0.2, dy = -0.1, dz = -0.62, r = 0.55, s = greppglid(dx, dy, dz, 0, 0, 1, r, 0.5), L = Math.hypot(dx, dy, dz + s); ok(s > 0 && Math.abs(L - r) < 1e-9, 'snett framför: efter glidningen är avståndet lika med räckvidden', `gled ${s.toFixed(3)} m, avstånd ${L.toFixed(3)} m`); }
ok(greppglid(0, 0, -0.9, 0, 0, 1, 0.5, GLID.mest) === GLID.mest, 'handen glider aldrig längre än det tillåtna', GLID.mest + ' m');
{ const s = greppglid(0.7, 0, -0.1, 0, 0, 1, 0.5, 0.17); ok(s >= 0 && s <= 0.17 && Number.isFinite(s), 'går målet inte att nå alls blir svaret ändå ett rimligt tal', s.toFixed(3)); }
ok(GLID.rackvidd > 0.8 && GLID.rackvidd < 1 && GLID.mest > 0 && GLID.mest <= 0.2, 'räckvidd och längsta glidning är rimliga', `${GLID.rackvidd}, ${GLID.mest} m`);

// ---------- inställningar som koden läser ----------
const tre = v => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite);
for (const [namn, g] of [['höger hand', GEVAR98.greppH], ['vänster hand', GEVAR98.greppV]]) {
  ok(tre(g.punkt) && tre(g.pekar) && tre(g.handflata) && g.bak > 0 && g.ut >= 0, `greppet för ${namn} har punkt, riktning och handflata`);
  ok(Math.abs(g.pekar[0] * g.handflata[0] + g.pekar[1] * g.handflata[1] + g.pekar[2] * g.handflata[2]) < 0.75, `  handflatan pekar inte samma håll som handen (${namn})`);
  ok(['index', 'middle', 'ring', 'pinky'].every(f => Array.isArray(g.fingrar[f]) && g.fingrar[f].length >= 3 && g.fingrar[f].every(x => x >= -0.3 && x <= 2)), `  alla fyra fingrar har tre leder med rimlig böjning (${namn})`);
  ok(tre(g.tumme.rot) && g.tumme.yttre.length === 2, `  tummen har rot och två yttre leder (${namn})`);
}
ok(GEVAR98.greppH.punkt[2] > 0.15 && GEVAR98.greppV.punkt[2] < 0, 'höger hand sitter om kolvhalsen och vänster under framstocken');
ok(tre(KIND.oga) && KIND.oga[0] < 0 && KIND.oga[2] > 0.05, 'ögat som siktar är det högra och sitter framtill på huvudet', KIND.oga.join(', '));
ok(tre(KIND.plats) && KIND.plats[2] > 0.25 && KIND.plats[2] < GEVAR98.kolv[2] && KIND.plats[1] > GEVAR98.mynning[1], 'ögats plats ligger över pipan, mellan siktet och kolvens bakkant', KIND.plats.join(', '));
for (const st of ['sta', 'kna', 'ligg']) ok(KIND[st] && KIND[st].halsMest > 0 && KIND[st].halsMest < 1 && KIND[st].flyttMest > 0 && KIND[st].flyttMest <= 0.08 && Math.abs(KIND[st].rulla) < 0.6 && Math.abs(KIND[st].nicka) < 0.6, `siktställningen ${st} har rimliga gränser`);
for (const st of ['sta', 'kna', 'ligg', 'fallen']) ok(Array.isArray(FLACK[st]) && FLACK[st].length === 2 && FLACK[st].every(x => x > 0.3 && x < 2.5), `skuggfläcken har ett mått för ${st}`);

// ---------- soldatfilen, om den finns här ----------
// Händerna när soldaten laddar om (js/laddrorelse.js)
{ const { LADDVAG, BULTVAG, stegILista, laddblick } = await import('../js/laddrorelse.js'), { SOLDATVAPEN } = await import('../js/soldatvapen.js'); let fel = [], n = 0;
  for (const [namn, L] of [...Object.entries(LADDVAG), ['bult', BULTVAG]]) for (const sida of ['h', 'v']) { const l = L[sida]; if (!l) continue; n++;
    if (l[0].length !== 1 || l[l.length - 1].length !== 1 || l[0][0] !== 0 || Math.abs(l[l.length - 1][0] - L.langd) > 1e-9) fel.push(namn + sida + ' börjar eller slutar inte i greppet'); for (let i = 1; i < l.length; i++) { if (!(l[i][0] > l[i - 1][0])) fel.push(namn + sida + ' tiden går bakåt'); const a = l[i - 1][1], b = l[i][1]; if (a && b) { const v = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / (l[i][0] - l[i - 1][0]); if (v > 2.2) fel.push(`${namn}${sida} ${l[i][0]} s: ${v.toFixed(1)} m/s`); } if (b && Math.hypot(...b) > 0.45) fel.push(namn + sida + ' utom räckhåll'); } }
  ok(fel.length === 0, 'händernas väg när soldaterna laddar: börjar och slutar i greppet, lugn fart, inom räckhåll', fel.join(', ') || n + ' vägar'); ok(Object.keys(SOLDATVAPEN).every(k => LADDVAG[k]), 'varje soldatvapen har en egen omladdning', Object.keys(SOLDATVAPEN).join(' '));
  const l = [{ t: 0 }, { t: 1 }, { t: 3 }], q = stegILista(l, 2); ok(q.i === 1 && Math.abs(q.u - 0.5) < 1e-9 && stegILista(l, 9).i === 1 && stegILista(l, 9).u === 1 && laddblick(-1, 2.7) === 0 && laddblick(1.3, 2.7) === 1 && laddblick(2.7, 2.7) === 0, 'vägen läses rätt mellan punkterna och blicken går ner och upp'); }
// Rörelserna: allt som spelas en gång finns i klippkartan, dyket hinner bromsa, och fallen från knä börjar en bit in i klippet
ok([...EN_GANG].every(k => KLIPP[k]) && Object.keys(FALLSTART).every(k => EN_GANG.has(k)), 'engångsrörelserna och fallen finns i klippkartan'); ok(DYK.broms > 0.3 && DYK.broms < DYK.langd && FALLPLATS.mur > 0.3 && FALLPLATS.mur < 0.6 && FALLPLATS.fram >= 1.9 && FALLPLATS.sida >= 1.6, 'dyket hinner bromsa innan det är slut, och fallen kräver den plats som klippen tar');
{ const { TYSK_GRUPP } = await import('../js/gruppstrid.js'); ok(TYSK_GRUPP.filter(d => d.chef).length === 1 && TYSK_GRUPP[0].chef && TYSK_GRUPP[0].figur === 'tysk_e' && !SOLDATNIVA.varianter.includes('e'), 'varje tysk grupp har en gruppchef, och hans figur lottas inte ut till någon annan'); }
const fil = new URL('../modeller/soldater_tyska.glb', import.meta.url);
if (fs.existsSync(fil)) {
  const b = fs.readFileSync(fil), j = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8')), noder = new Set(j.nodes.map(n => n.name)), klipp = new Set((j.animations || []).map(a => a.name)); const extra = new URL('../modeller/soldatklipp.glb', import.meta.url); if (fs.existsSync(extra)) { const e = fs.readFileSync(extra); for (const a of JSON.parse(e.subarray(20, 20 + e.readUInt32LE(12)).toString('utf8')).animations) klipp.add(a.name); }      // rörelser som bara gäller striden i grupp ligger för sig
  const BASKLIPP = new Set(['sta', 'kna', 'ligg', 'ga', 'knaGa', 'spring', 'traffad', 'faller', 'fallerSnabbt']);      // resten ligger i modeller/soldatklipp.glb, och utan den faller spelet tillbaka på dessa
  const saknas = []; for (const v of [...SOLDATNIVA.varianter, 'e']) for (let n = 0; n < 3; n++) if (!noder.has(`tysk_${v}_lod${n}`)) saknas.push(`tysk_${v}_lod${n}`);
  ok(saknas.length === 0, 'soldatfilen har alla fyra varianter och gruppchefen (e) i tre nivåer', saknas.join(' ') || '15 nät');
  // Rörelserna vid fönsterbrädan ligger i två egna filer, en per sida. Finns de inte står soldaterna i fönstren som förut, och då krävs inte klippen
  const fonsterfiler = ['tysk', 'usa'].map(n => new URL(`../modeller/klipp_fonster_${n}.glb`, import.meta.url)).filter(u => fs.existsSync(u)).map(u => { const e = fs.readFileSync(u); return new Set(JSON.parse(e.subarray(20, 20 + e.readUInt32LE(12)).toString('utf8')).animations.map(a => a.name)); });
  // Rörelserna vid ett hushörn ligger i två egna filer, en per sida. Finns de inte lutas den vanliga figuren (js/hornfigur.js)
  const hornfil = new URL('../modeller/klipp_horn_tysk.glb', import.meta.url), hornklipp = fs.existsSync(hornfil) ? new Set(JSON.parse((e => e.subarray(20, 20 + e.readUInt32LE(12)))(fs.readFileSync(hornfil)).toString('utf8')).animations.map(a => a.name)) : null;
  const laddfil = new URL('../modeller/klipp_ladda.glb', import.meta.url), harLadd = fs.existsSync(laddfil); if (harLadd) { const e = fs.readFileSync(laddfil); for (const q of JSON.parse(e.subarray(20, 20 + e.readUInt32LE(12)).toString('utf8')).animations) klipp.add(q.name); }      // omladdningen med hela kroppen: får saknas
  const fallfil = new URL('../modeller/soldatfall.glb', import.meta.url), harFall = fs.existsSync(fallfil); if (harFall) { const e = fs.readFileSync(fallfil); for (const q of JSON.parse(e.subarray(20, 20 + e.readUInt32LE(12)).toString('utf8')).animations) klipp.add(q.name); }      // de nitton fallen (js/fallen.js): saknas filen används de gamla
  const gomfil = new URL('../modeller/gomrorelser.glb', import.meta.url), harGom = fs.existsSync(gomfil), iGom = k => /^(gom(Upp|Spana|Ner|Sikta)|trad(Spana|Sikta|In)|sitt(Sko|Axel))$/.test(k); if (harGom) { const e = fs.readFileSync(gomfil); for (const q of JSON.parse(e.subarray(20, 20 + e.readUInt32LE(12)).toString('utf8')).animations) klipp.add(q.name); }      // gömläget på håll (js/gomlage.js): saknas filen gör de som förut
  const vidFonster = k => k.startsWith('fonster'), utan = Object.keys(KLIPP).filter(k => iGom(k) ? harGom && !KLIPP[k].some(n => klipp.has(n)) : k.startsWith('bil') || /^mc[A-Z]/.test(k) || /^sar[A-Z]/.test(k) || k === 'barLada' || k === 'pekarRopar' ? false : k.startsWith('Fall_') ? harFall && !KLIPP[k].some(n => klipp.has(n)) : k.startsWith('ladda') ? harLadd && !KLIPP[k].some(n => klipp.has(n)) : k.startsWith('horn') ? hornklipp && !KLIPP[k].some(n => hornklipp.has(n)) : vidFonster(k) ? fonsterfiler.some(s => !KLIPP[k].some(n => s.has(n))) : !KLIPP[k].some(n => klipp.has(n)) && (fs.existsSync(extra) || BASKLIPP.has(k))); ok(utan.length === 0, 'varje rörelse spelet använder finns som klipp i filen', utan.join(' ') || `${klipp.size} klipp`);
  ok(fonsterfiler.length !== 1, 'rörelserna vid fönsterbrädan finns för båda sidor eller för ingen', fonsterfiler.length + ' filer');
  // De andra hörnen (vänster, på knä, liggande): en påbörjad uppsättning ska vara hel, annars används den inte, och filerna ska ha samma rörelser
  { const usafil = new URL('../modeller/klipp_horn_usa.glb', import.meta.url), usa = fs.existsSync(usafil) ? new Set(JSON.parse((e => e.subarray(20, 20 + e.readUInt32LE(12)))(fs.readFileSync(usafil)).toString('utf8')).animations.map(a => a.name)) : null;
    ok(!hornklipp === !usa && (!usa || [...hornklipp].every(n => usa.has(n)) && usa.size === hornklipp.size), 'rörelserna vid ett hushörn är desamma för båda sidor', usa ? [...usa].join(' ') : 'inga filer');
    if (hornklipp) { const halva = []; for (const del of ['V', 'Kna', 'KnaV', 'Ligg', 'LiggV']) { const n = HORNRORELSER.map(r => HORNVARIANTER[r + del][0]), finns = n.filter(k => hornklipp.has(k)).length; if (finns && finns < n.length) halva.push(del + ': ' + n.filter(k => !hornklipp.has(k)).join(' ')); } ok(halva.length === 0, 'och ingen uppsättning är halv', halva.join(' | ')); } }
  const leder = [BEN.brost, BEN.hals, BEN.huvud, BEN.backen, ...BEN.arm.h, ...BEN.arm.v, BEN.fingerMitt.h, BEN.fingerMitt.v, ...Object.values(BEN.hoft), ...Object.values(BEN.kna), ...Object.values(BEN.fot)].filter(n => !noder.has(n));
  ok(leder.length === 0, 'alla leder spelet ställer om finns i skelettet', leder.join(' '));
  ok(j.skins.length === 1 && j.skins[0].joints.length === 63, 'ett enda skelett med 63 leder delas av alla', `${j.skins.length} skelett`);
  ok((j.images || []).length <= 3 && b.length < 4608 * 1024, 'bilderna ligger bara en gång och filen håller sig under 4,5 MB', `${(j.images || []).length} bilder, ${(b.length / 1024 / 1024).toFixed(2)} MB`);
  const tri = n => { const p = j.meshes[n.mesh].primitives; return p.reduce((s, q) => s + j.accessors[q.indices].count / 3, 0); };
  const tunga = j.nodes.filter(n => /^tysk_[a-e]_lod\d$/.test(n.name)).filter(n => tri(n) > [10000, 4000, 2500][+n.name.slice(-1)]);
  ok(tunga.length === 0, 'varje nivå håller sin gräns för trianglar (10 000, 4 000, 2 500)', tunga.map(n => n.name).join(' '));
} else console.log('hoppar över kontrollen av soldatfilen: modeller/soldater_tyska.glb finns inte här');

// ---------- soldaternas vapen ----------
{ const { SOLDATVAPEN, figurvapen, skurtakt } = await import('../js/soldatvapen.js'), { VAPEN } = await import('../js/vapenlista.js'), { LADDNING } = await import('../js/laddrorelse.js').then(m => ({ LADDNING: m.LADDNING || m.LADDRORELSE || null }), () => ({ LADDNING: null }));
  const alla = Object.entries(SOLDATVAPEN), trasiga = alla.filter(([, v]) => ![v.mynning, v.kolv, v.oga, v.greppH.punkt, v.greppH.pekar, v.greppV.punkt, v.greppV.pekar].every(tre) || !v.ljud || !v.reserv || v.mynning[2] >= 0).map(([n]) => n); ok(!trasiga.length, 'varje soldatvapen har mynning, kolv, öga och två grepp', trasiga.join(' ') || alla.length + ' vapen');
  const utan = Object.keys(VAPEN).filter(id => !SOLDATVAPEN[figurvapen(id)]); ok(!utan.length, 'motspelaren kan visas med alla vapen som går att välja', utan.join(' ') || Object.keys(VAPEN).join(' ')); ok(figurvapen('kar98k') === 'kar98kz' && SOLDATVAPEN.kar98kz.sikte && !SOLDATVAPEN.kar98k.sikte, 'spelarens karbin har kikarsikte, soldaternas har det inte');
  const s = {}, skur = []; let i = 0; for (let n = 0; n < 4000; n++) { i++; if (skurtakt(s, SOLDATVAPEN.mp40.kadens)) { skur.push(i); i = 0; } } ok(Math.min(...skur) === 3 && Math.max(...skur) === 5, 'kulsprutepistolen skjuter tre till fem skott i taget', `${skur.length} skurar`);
  const vfil = new URL('../modeller/soldatvapen.glb', import.meta.url); if (fs.existsSync(vfil)) { const b = fs.readFileSync(vfil), j = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8')), namn = new Set(j.nodes.map(n => n.name)); const borta = alla.flatMap(([id, v]) => { const m = v.modell || id; return [`${m}_nara`, `${m}_hall`, ...(v.sikte ? [`${m}_sikte_nara`, `${m}_sikte_hall`] : []), ...(v.benstod ? [`${m}_benstod_ner_nara`, `${m}_benstod_upp_nara`] : []), ...(v.magasin ? [`${m}_magasin_nara`] : [])].filter(x => !namn.has(x)); }); ok(!borta.length, 'och alla delar finns i vapenfilen', borta.join(' ') || namn.size + ' delar'); } }

console.log(fel ? `SOLDATNIVA: ${fel} FEL av ${antal}` : `SOLDATNIVA: alla ${antal} prov godkända`); process.exit(fel ? 1 : 0);
