// Panorama 12 – ensam: ensamspelet. Datorstyrda motståndare som tar skydd, skjuter från skyddet och rycker fram i tur.
// Egen del som kan användas i andra spel. Ren räkning: filen rör varken bild, ljud eller sida.
//
// Den här filen bestämmer VAD soldaterna gör: vart de går, när de reser sig och skjuter, och när de trycker.
//   HUR de ser, siktar, missar och faller sköter js/soldat.js (som också används i byn och i duellen).
//   VAR det går att gå, och var det finns skydd och eldplatser, räknar js/gangnat.js ut.
//
// Så tänker en soldat:
//   vakt      står på sin post och spanar. Hör han skott eller ser han spelaren tar han skydd.
//   gar       springer till ett skydd (en plats där han är dold för spelaren när han sitter på knä eller ligger).
//   nere      sitter i skydd. Efter en stund reser han sig för att skjuta.
//   tillEld   går de sista stegen till eldplatsen, om den ligger runt murens ände eller bredvid trädstammen.
//   uppe      står vid eldplatsen. Ser han spelaren skjuter han ett eller två skott. Sedan ner igen.
//   tillbaka  går tillbaka in i skyddet.
// Går en kula nära trycker han (ner i skydd och stannar där en stund). Skyddar platsen inte längre söker han en ny.
//
// Uppdragen: 'uppvarmning' (tre soldater som stannar vid sina skydd) och 'anfall' (två grupper som turas om: en rycker
// fram till nästa skydd medan den andra skjuter). Nya uppdrag läggs till i SCENARIER, nya svårigheter i SVARIGHET.

// traff: träffsäkerhet (större = träffar oftare).  upptackt: hur fort de upptäcker.  takt: tid mellan skotten (större = långsammare).
// nedtryckt: sekunder i skydd efter en kula nära.  uppe / nere: sekunder uppe vid eldplatsen och nere i skyddet.
// stopp: så nära spelaren rycker de som närmast (m).  extra: fler soldater i anfallet.  paus: sekunder mellan rycken.  skott: skott per gång uppe.
// Huset vid bron: vägarna fram till huset, punkt för punkt, för vägsökningen räcker inte 400 m i ett stycke. Muren har en öppning vid x -0,75 och grinden vid x 63.
// Fredrik 31 december: "de ska ta sig ner gradvis i grupper om fyra, söka skydd bakom träd och buskar och komma närmare och närmare" (js/sprangvis.js).
// Platser som kamraterna kan namnge i sina utrop (js/utrop.js). Den första som stämmer gäller; resten av vetet känns igen på underlaget.
// Spanaren med kikaren (js/spanare.js): hållet fienden kommer ifrån (radianer från norr), och vad ställena heter när han berättar var han ser någon.
export const HUSBROSPANA = { framat: 0.06, mark: { vete: 'i vetet', grus: 'på vägen' }, fran: [[50, 'på krönet'], [15, 'i backen']], annars: 'på fältet',
  ord: [{ ord: 'på bron', x0: 57, x1: 71, z0: 95, z1: 117 }, { ord: 'på krönet', x0: -88, x1: 32, z0: -178, z1: -108 }, { ord: 'vid ån', x0: -114, x1: 114, z0: 82, z1: 107, sist: true }, { ord: 'på ängen', x0: -114, x1: 114, z0: 107, z1: 166, sist: true }] };
export const HUSBROPLATSER = [{ id: 'bas', x0: -88, x1: 32, z0: -178, z1: -98 }, { id: 'bron', x0: 51, x1: 77, z0: 93, z1: 119 }, { id: 'garden', x0: -78, x1: 62, z0: 169.6, z1: 232 }, { id: 'muren', x0: -78, x1: 62, z0: 146, z1: 169.6 }];
// Lederna går där man syns från muren (mätt i spelets egna bilder), inte bakom träden i östra lunden.
// sten: över krönet öster om basen, ner bland stenblocken, till häcken, buskaget mitt i vetet, vägens diken och bron.  vast: över krönet i väster, ner genom
// buskarna, längs västra diket till ån.  mitt: ut genom öppningen i skyttegraven, längs stigen ner för sluttningen och genom vetet.  vag: från lastbilen, längs vägens diken, till bron.
const HUSBROLED = {
  sten: [[16, -128], [14, -108], [4, -97], [12, -86], [23, -76], [6, -66], [-14, -58], [-8, -44], [2, -41], [16, -26], [28, -9], [24, 4], [24, 19], [34, 24], [44, 38], [58, 50], [68, 62], [72, 78], [68, 96], [64, 118], [70, 130], [80, 137], [72, 150]],
  vast: [[-58, -140], [-62, -118], [-56, -104], [-52, -94], [-44, -76], [-42, -62], [-48, -44], [-60, -36], [-65, -22], [-65, -4], [-65, 14], [-65, 30], [-66, 46], [-66, 62], [-62, 80], [-54, 92], [-44, 110], [-34, 122], [-46, 135], [-38, 149]],
  mitt: [[-20.5, -129.5], [-18, -121], [-18, -113], [-21.6, -108.7], [-30, -107.6], [-36.2, -102.9], [-42, -97.6], [-46, -93], [-39.5, -87], [-29.5, -80.5], [-20.4, -73.1], [-18, -67], [-26, -48], [-34, -38], [-30, -14], [-20, 14], [-24, 26], [-10, 40], [-8, 56], [-4, 72], [4, 84], [0, 96], [-6, 112], [-10, 128], [-4, 142], [0, 151]],
  vag: [[90, -35], [96, -18], [94, 4], [92, 26], [88, 44], [80, 62], [76, 78], [72, 90], [67, 98], [64, 118], [70, 130], [80, 137], [72, 150]]
};
export const SVARIGHET = {
  latt: { namn: 'Lätt', traff: 0.55, inrikt: 0.65, upptackt: 0.6, takt: 1.5, nedtryckt: 6, uppe: [3.5, 5], nere: [4, 7], stopp: 32, extra: 0, skott: [1, 1], paus: [5, 9] },
  normal: { namn: 'Normal', traff: 1, inrikt: 1, upptackt: 1, takt: 1, nedtryckt: 4, uppe: [3, 4.5], nere: [2.5, 5], stopp: 25, extra: 1, skott: [1, 2], paus: [3, 6] },
  svar: { namn: 'Svår', traff: 1.5, inrikt: 1.55, upptackt: 1.5, takt: 0.75, nedtryckt: 2.5, uppe: [3, 4], nere: [1.5, 3.5], stopp: 18, extra: 2, skott: [2, 3], paus: [2, 4] }
};
// start: var spelaren börjar ('A' = södra byn).  poster: där soldaterna kan stå (tre väljs varje omgång).
// grupper: var varje grupp samlas, och åt vilket håll om spelaren den går.  antal: soldater på lätt (svårigheten lägger till).
import { BANOR } from './bana.js';
export const SCENARIER = {
  uppvarmning: { namn: 'uppvarmning', titel: 'Uppvärmning', bana: 'falt', rad: 'Tre soldater ute på fältet. De är långsamma och stannar vid sina skydd.', mal: 'Fäll alla tre. De står ute på fältet, norr om byn.', start: 'A',
    trog: { traff: 0.85, inrikt: 0.8, upptackt: 0.7, takt: 1.4 }, antal: 3,
    poster: [[-2, 6], [-13, 22], [26.2, 40.1], [24.3, 19.1], [-39.7, -22], [-54, -20], [54, 18], [-8, -28]] },
  anfall: { namn: 'anfall', titel: 'Anfall', bana: 'falt', rad: 'Två grupper rycker fram mot byn, en på var sida om vägen. De turas om: en grupp springer medan den andra skjuter.', mal: 'Stoppa anfallet: fäll alla. De kommer norrifrån.', start: 'A',
    antal: 6, anfaller: true, grupper: [{ x: -30, z: -42, sida: -14 }, { x: 22, z: -42, sida: 14 }] },
  // grupp: true = uppdraget sköts av js/gruppstrid.js: spelaren har tre medspelare, och båda sidor har grupper med egen ledare (js/grupp.js).
  //   fiender: hur många tyskar på varje svårighet.  samtidigt: högst så många levande på en gång (telefonen ska orka).
  //   tillbaka: sekunder tills en fälld medspelare kommer tillbaka.  grupper: samlingsplats, uppgift och från vilket håll de kommer.
  //   vantar: gruppen kommer först när så många har fallit, eller efter så många sekunder.
  //   borja: spelaren och kamraterna börjar här i stället för på banans startplats. Den gäller fortfarande som platsen anfallet går mot.
  gruppstrid: { namn: 'gruppstrid', titel: 'Gruppstrid', bana: 'falt', grupp: true, sarade: true, start: 'A', borja: { x: -13.5, z: 79.5, riktning: 0.2 }, rad: 'Du och tre kamrater mot flera tyska grupper. Kamraterna följer dig, tar skydd och täcker dig. En av dem har kulspruta.', mal: 'Fäll alla. Dina tre kamrater följer dig.',
    fiender: { latt: 8, normal: 10, svar: 16 }, fonster: { latt: 1, normal: 2, svar: 3 }, samtidigt: 12, tillbaka: { latt: 20, normal: 30, svar: 45 },
    grupper: [{ x: 18, z: -62, sida: 1, lage: 'anfall' }, { x: -30, z: -45, sida: -1, lage: 'anfall' }, { x: 9, z: 2, sida: 0, lage: 'forsvar' }, { x: 2, z: -84, sida: 1, lage: 'anfall', vantar: { fallna: 5, tid: 100 } }] },
  bystrid: { namn: 'bystrid', titel: 'Strid i byn', bana: 'byn', grupp: true, sarade: true, start: 'A', rad: 'Du och tre kamrater mot tyska grupper bland husen. Korta håll: gå från knut till knut.', mal: 'Fäll alla. De finns i byn.',
    fiender: { latt: 8, normal: 10, svar: 16 }, fonster: { latt: 1, normal: 2, svar: 3 }, samtidigt: 12, tillbaka: { latt: 20, normal: 30, svar: 45 },
    grupper: [{ x: 22, z: -50, sida: 1, lage: 'anfall' }, { x: -1, z: -30, sida: 0, lage: 'forsvar' }, { x: -40, z: -56, sida: -1, lage: 'anfall', vantar: { fallna: 4, tid: 90 } }, { x: 41, z: -24, sida: 1, lage: 'anfall', vantar: { fallna: 8, tid: 200 } }] },
  prickstrid: { namn: 'prickstrid', titel: 'Strid över fältet', bana: 'prick', grupp: true, sarade: true, start: 'A', borja: { x: 3.5, z: 156.5, riktning: 0.08 }, rad: 'Du och tre kamrater mot tyska grupper i andra byn. 250 meter öppen säd emellan: skjut på långt håll, eller kryp fram i säden.', mal: 'Fäll alla. De finns i norra byn och i säden.',
    fiender: { latt: 8, normal: 10, svar: 16 }, fonster: { latt: 1, normal: 2, svar: 3 }, samtidigt: 12, tillbaka: { latt: 20, normal: 30, svar: 45 },
    grupper: [{ x: 10, z: -40, sida: 1, lage: 'anfall' }, { x: -7, z: -118, sida: 0, lage: 'anfall' }, { x: -33, z: -50, sida: -1, lage: 'anfall', vantar: { fallna: 4, tid: 120 } }, { x: 30, z: -90, sida: 1, lage: 'anfall', vantar: { fallna: 6, tid: 220 } }] },
  // Vägskälet mot datorn: samma uppställning som i spelet för två, bakom murarna. Fyra åt gången kommer genom vetet från vägskälet.
  vagskalstrid: { namn: 'vagskalstrid', titel: 'Vägskälet', bana: 'vagskal', grupp: true, sarade: true, haller: true, start: 'A', folk: BANOR.vagskal.spel.lag[0].folk.map((d, i) => ({ ...d, figur: ['usa_a', 'usa_c', 'usa_b'][i] })), borja: { ...BANOR.vagskal.spel.start.vard, egna: BANOR.vagskal.spel.lag[0].folk.map(d => d.plats.slice(0, 2)) }, rad: 'Du och tre kamrater håller byns murar. Fyra tyskar åt gången kommer genom vetet från vägskälet, 140 meter bort.', mal: 'Fäll alla. De kommer från vägskälet i söder.',
    fiender: { latt: 4, normal: 8, svar: 12 }, samtidigt: 8, tillbaka: { latt: 20, normal: 30, svar: 45 },
    grupper: [{ x: 35.5, z: 5, sida: 1, lage: 'anfall', sprang: true, led: [[34, -20], [33, -45], [30, -62], [28, -88], [18, -108]] }, { x: -30, z: 8, sida: -1, lage: 'anfall', sprang: true, led: [[-32, -20], [-33, -45], [-34, -60], [-33, -88], [-24, -110]], vantar: { fallna: 2, tid: 75 } }, { x: 10, z: 14, sida: 0, lage: 'anfall', sprang: true, led: [[6, -20], [5, -45], [8, -60], [8, -88], [4, -112]], vantar: { fallna: 5, tid: 150 } }] },
  husbrostrid: { namn: 'husbrostrid', titel: 'Huset vid bron', bana: 'husbro', grupp: true, sarade: true, basen: true, gomlage: true, granater: true, start: 'B', utrop: HUSBROPLATSER, spana: HUSBROSPANA, borja: { x: -28, z: 169.75, riktning: -0.02, egna: [[-33.6, 169.9], [-22.6, 169.9], [-30.4, 172.6]] }, rad: 'Du och tre kamrater ligger vid muren framför huset. Tyskarna anfaller genom vetet och över bron, och från basen på höjden skjuter en kulspruta.', mal: 'Stoppa anfallet och slå ut basen på höjden. Faller kulspruteskytten springer en annan dit.',
    fiender: { latt: 12, normal: 17, svar: 22 }, basliv: { latt: 4, normal: 5, svar: 6 }, samtidigt: 14, tillbaka: { latt: 20, normal: 30, svar: 45 },      // basliv: så många håller basen från början (js/basliv.js). Resten är grupper om fyra
    kurir: { vag: 'kurir', hem: [[-21.8, -138.5], [-27.5, -138.9], [-33.6, -139.8]], tid: [30, 44], drojer: 80, antal: { latt: 0, normal: 2, svar: 2 } },      // kuriren på motorcykel (js/kurir.js): kommer han fram startar lastbilen genast, annars dröjer den så här många sekunder extra. På lätt kommer ingen lastbil och därför ingen kurir
    grupper: [{ x: -20.5, z: -129.5, sida: 0, lage: 'anfall', sprang: true, led: HUSBROLED.mitt }, { x: -58, z: -140, sida: -1, lage: 'anfall', sprang: true, led: HUSBROLED.vast, vilar: { fallna: 1, tid: 22 } }, { x: 91, z: -28, sida: 1, lage: 'anfall', sprang: true, led: HUSBROLED.vag, vantar: { fallna: 4, tid: 100 }, lastbil: { vag: 'lastbil', stopp: [90, -35] } }, { x: 16, z: -128, sida: 0, lage: 'anfall', sprang: true, led: HUSBROLED.sten, vantar: { fallna: 6, tid: 170 } }] },
  skogsstrid: { namn: 'skogsstrid', titel: 'Skogsstrid', bana: 'skog', grupp: true, start: 'A', rad: 'Du och tre kamrater mot tyska grupper i skogen, på ängen och vid gården. Korta håll bland stammarna, långa över ängen.', mal: 'Fäll alla. De finns i skogen, vid gården och på andra sidan ängen.',
    fiender: { latt: 8, normal: 10, svar: 16 }, fonster: { latt: 1, normal: 2, svar: 3 }, skarpa: { svar: 1.35 }, samtidigt: 12, tillbaka: { latt: 20, normal: 30, svar: 45 },
    grupper: [{ x: 4, z: -60, sida: 1, lage: 'anfall' }, { x: -35, z: -40, sida: -1, lage: 'anfall' }, { x: 40, z: 3, sida: 0, lage: 'forsvar' }, { x: -5, z: -82, sida: 1, lage: 'anfall', vantar: { fallna: 5, tid: 100 } }] },
  kyrkstrid: { namn: 'kyrkstrid', titel: 'Strid vid kyrkan', bana: 'kyrkby', grupp: true, sarade: true, start: 'A', rad: 'Du och tre kamrater mot tyska grupper runt kyrkan. Korta håll längs bygatan, långa över åkrarna.', mal: 'Fäll alla. De finns på kyrkogården, vid torget och i norr.',
    fiender: { latt: 8, normal: 10, svar: 16 }, fonster: { latt: 1, normal: 2, svar: 3 }, samtidigt: 12, tillbaka: { latt: 20, normal: 30, svar: 45 },
    grupper: [{ x: -12.6, z: -64.6, sida: -1, lage: 'anfall' }, { x: 25, z: 9, sida: 0, lage: 'forsvar' }, { x: 36.6, z: -73.6, sida: 1, lage: 'anfall', vantar: { fallna: 4, tid: 110 } }, { x: -20, z: -83, sida: -1, lage: 'anfall', vantar: { fallna: 7, tid: 220 } }] },
  strandstrid: { namn: 'strandstrid', titel: 'Upp från stranden', bana: 'strand', grupp: true, start: 'A', rad: 'Du och tre kamrater går i land. Ta skydd i groparna och bakom stenvallen, och rensa skyttegravarna och bunkrarna däruppe.', mal: 'Fäll alla. De finns i skyttegravarna, vid bunkrarna och på gården.',
    fiender: { latt: 8, normal: 10, svar: 16 }, gluggar: { latt: 1, normal: 1, svar: 2 }, fonster: { latt: 0, normal: 0, svar: 1 }, skarpa: { svar: 1.35 }, samtidigt: 12, tillbaka: { latt: 20, normal: 30, svar: 45 },      // gluggar: kulsprutor i bunkrarna
    grupper: [{ x: -36, z: -19, sida: -1, lage: 'forsvar' }, { x: 34, z: -18, sida: 1, lage: 'forsvar' }, { x: -30, z: -43, sida: -1, lage: 'anfall', vantar: { fallna: 4, tid: 150 } }, { x: 30, z: -45, sida: 1, lage: 'anfall', vantar: { fallna: 8, tid: 280 } }] },
  brostrid: { namn: 'brostrid', titel: 'Över floden', bana: 'bron', grupp: true, start: 'A', rad: 'Du och tre kamrater ska över floden. Välj väg: stenbron i mitten, träbron i väster eller vadstället i öster.', mal: 'Fäll alla. De håller broarna, vadstället och gården.',
    fiender: { latt: 8, normal: 10, svar: 16 }, fonster: { latt: 0, normal: 1, svar: 2 }, samtidigt: 12, tillbaka: { latt: 20, normal: 30, svar: 45 },
    grupper: [{ x: 9, z: -20, sida: 0, lage: 'forsvar' }, { x: 41, z: -22, sida: 1, lage: 'anfall' }, { x: -40, z: -22, sida: -1, lage: 'anfall', vantar: { fallna: 4, tid: 110 } }, { x: -14, z: -62, sida: 0, lage: 'anfall', vantar: { fallna: 8, tid: 220 } }] }
};

// Valet står i adressen efter # (bredvid nyckeln, så det skickas aldrig till webbservern):  ensam=anfall&niva=svar
const adressdelar = plats => (String(plats.search || '').replace(/^\?/, '') + '&' + String(plats.hash || '').replace(/^#/, '')).split('&');
const finns = (o, n) => Object.prototype.hasOwnProperty.call(o, n);
export function lasEnsamval(plats = globalThis.location) {
  let sc = '', niva = 'normal'; for (const d of adressdelar(plats)) { let m = /^ensam=([a-z0-9_]{1,20})$/.exec(d); if (m) sc = m[1]; m = /^niva=([a-z]{1,10})$/.exec(d); if (m) niva = m[1]; }
  return finns(SCENARIER, sc) ? { scenario: sc, niva: finns(SVARIGHET, niva) ? niva : 'normal' } : null;
}
// Adressen till samma sida med ett uppdrag valt, på uppdragets bana. val = null: samma sida utan ensamspel (banan står kvar).
// Det som redan står efter # (nyckeln först) står kvar.
export function ensamlank(val, plats = globalThis.location) {
  const bort = val ? /^(ensam|niva|bana)=/ : /^(ensam|niva)=/, efter = String(plats.hash || '').replace(/^#/, '').split('&').filter(d => d && !bort.test(d)), fraga = String(plats.search || '').replace(/^\?/, '').split('&').filter(d => d && !bort.test(d));
  if (val && finns(SCENARIER, val.scenario)) { const b = SCENARIER[val.scenario].bana; if (b && b !== 'by') efter.push('bana=' + b); efter.push('ensam=' + val.scenario); if (val.niva && val.niva !== 'normal' && finns(SVARIGHET, val.niva)) efter.push('niva=' + val.niva); }
  return plats.origin + plats.pathname + (fraga.length ? '?' + fraga.join('&') : '') + (efter.length ? '#' + efter.join('&') : '');
}

// Förvalet på startsidan. Den som öppnar sidan själv (ingen inbjudan i länken) får "Spela ensam" förvalt, med det uppdrag och den
// svårighet som valdes senast. Den som senast valde duellen får duellen. Valet sparas bara i telefonen (sparaSpelval).
// Ger adressen som sidan ska ställas om till, eller null när inget ska ändras.  ensam=nej i adressen betyder duell.
const VALMINNE = 'panorama12:spelval';
// Det sparade valet: { lage: 'ensam' eller 'duell', scenario, niva }, eller null när inget är sparat. Uppdraget finns kvar också efter en duell.
function hamtaLagring(namn) { try { return globalThis[namn]; } catch { return null; } }
export function lasSpelval(lagring = hamtaLagring('localStorage')) {
  let m = null; try { m = JSON.parse(lagring.getItem(VALMINNE) || 'null'); } catch (e) { m = null; }
  if (!m || typeof m !== 'object') return null;
  return { lage: m.lage === 'duell' ? 'duell' : 'ensam', scenario: finns(SCENARIER, m.scenario) ? m.scenario : Object.keys(SCENARIER)[0], niva: finns(SVARIGHET, m.niva) ? m.niva : 'normal' };
}
// val = { scenario, niva } när man väljer att spela ensam, null när man väljer duellen.
export function sparaSpelval(val, lagring = hamtaLagring('localStorage')) {
  const forr = val ? null : lasSpelval(lagring), ny = val ? { lage: 'ensam', scenario: val.scenario, niva: val.niva } : { lage: 'duell', ...(forr ? { scenario: forr.scenario, niva: forr.niva } : {}) };
  try { lagring.setItem(VALMINNE, JSON.stringify(ny)); } catch (e) { /* lagring avstängd: då gäller förvalet nästa gång */ }
}
export function forvalEnsam(plats = globalThis.location, lagring = hamtaLagring('localStorage')) {
  if (adressdelar(plats).some(d => /^(ensam|rum|gast)=/.test(d))) return null;                      // valet står redan i länken, eller så är det en inbjudan
  const m = lasSpelval(lagring); if (m && m.lage === 'duell') return null;
  return ensamlank(m ? { scenario: m.scenario, niva: m.niva } : { scenario: Object.keys(SCENARIER)[0], niva: 'normal' }, plats);
}

const mellan = (v, s) => v[0] + (v[1] - v[0]) * s;
// soldater: från js/soldat.js.  spelare: { P }.  nat: gångnätet.  K: kollisionen.  start: banans startplatser { A, B }.
// vid(typ, data): 'borjar' | 'fallen' | 'vunnet' | 'forlorat'.  slump: byts i proven mot en som ger samma tal varje gång.
export function skapaEnsam({ soldater, spelare, nat, K, hojd, start, vid = () => {}, slump = Math.random }) {
  const P = spelare.P, L = { scenario: null, niva: null, N: null, fas: 'vila', tid: 0, lag: [], alla: [], fallna: 0, kand: null, kandTid: 1e9, tur: 0, turT: 0, sok: 0, skott: 0, omgang: 0, slut: null };
  const lever = s => s.lever && s.synlig !== false, avst = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  // det soldaterna tror om var spelaren är: ögats plats när någon senast såg eller hörde honom
  const hot = () => L.kand || L.malpunkt;
  function vet(x, y, z) { L.kand = { x, y, z }; L.kandTid = 0; }
  const vetSpelaren = fel => vet(P.x + (slump() - 0.5) * 2 * fel, P.y + Math.max(0.6, P.oga), P.z + (slump() - 0.5) * 2 * fel);

  function starta(namn, niva = 'normal') {
    const sc = SCENARIER[namn], N = SVARIGHET[niva] || SVARIGHET.normal; if (!sc) return false;
    const st = start[sc.start] || start.A; Object.assign(L, { scenario: sc, niva: SVARIGHET[niva] ? niva : 'normal', N, fas: 'spel', fasA: 'stod', rycker: 0, tid: 0, fallna: 0, kand: null, kandTid: 1e9, tur: 0, turT: 2, sok: 0, ryck: 0, byten: 0, skott: 0, slut: null, omgang: L.omgang + 1 });
    L.malpunkt = { x: st.x, y: hojd(st.x, st.z) + 1.5, z: st.z };
    const T = sc.trog || {}; soldater.sattSvarighet({ traff: N.traff * (T.traff || 1), inrikt: N.inrikt * (T.inrikt || 1), upptackt: N.upptackt * (T.upptackt || 1), takt: N.takt * (T.takt || 1) });
    const defs = [], lagAv = [];
    if (sc.poster) {                       // tre poster väljs: minst 28 m från varandra
      const kvar = sc.poster.map(p => nat.narmast(p[0], p[1], 6)).filter(Boolean), valda = []; let varv = 0;
      while (valda.length < sc.antal && kvar.length && varv++ < 200) { const p = kvar.splice(Math.floor(slump() * kvar.length), 1)[0]; if (valda.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) >= 28) || kvar.length < sc.antal - valda.length) valda.push(p); }
      for (const p of valda) { defs.push({ x: p[0], z: p[1], riktning: Math.atan2(st.x - p[0], -(st.z - p[1])) + (slump() - 0.5) * 1.2, stallning: slump() < 0.5 ? 'sta' : 'kna', uppgift: 'vakt' }); lagAv.push(0); }
    } else {                               // grupperna ställs upp i skydd, dolda för den som står vid spelarens start
      const antal = sc.antal + N.extra, upptaget = [];
      for (let i = 0; i < antal; i++) { const g = i % sc.grupper.length, G = sc.grupper[g], c = nat.narmast(G.x + (slump() - 0.5) * 8, G.z + (slump() - 0.5) * 6, 8) || nat.narmast(G.x, G.z, 20);
        const sk = nat.skydd({ x: c[0], z: c[1], hot: L.malpunkt, radie: 16, upptaget, narmastHot: 40 }), p = sk ? [sk.x, sk.z] : c; upptaget.push(p);
        defs.push({ x: p[0], z: p[1], riktning: Math.atan2(st.x - p[0], -(st.z - p[1])), stallning: sk ? sk.lag : 'kna', uppgift: 'vakt', skydd: sk || null }); lagAv.push(g); }
    }
    L.alla = soldater.stallUpp(defs); L.lag = (sc.grupper || [0]).map(() => []);
    L.alla.forEach((s, i) => { const d = defs[i]; s.hallLarm = !!sc.anfaller; s.ai = { lage: sc.anfaller ? 'nere' : 'vakt', t: sc.anfaller ? 1.5 + slump() * 2 : 0, lag: lagAv[i], skydd: d.skydd ? { x: d.x, z: d.z, lag: d.skydd.lag, eld: d.skydd.eld || null, mot: { ...L.malpunkt } } : null, sett: 0, nedtryckt: 0, skott0: 0, kvarSkott: 1, miss: 0, reagera: -1, koll: slump(), ryckt: false, fragad: false, sag: false, uppeUtan: 0 };
      L.lag[lagAv[i]].push(s); if (sc.anfaller) { soldater.larma(s, { x: L.malpunkt.x, y: L.malpunkt.y - 1.5, z: L.malpunkt.z }); s.eldForbud = true; } });
    P.bas = { x: st.x, z: st.z, riktning: st.riktning || 0 }; vid('borjar', lage()); return true;
  }

  // ---------- order ----------
  // Att leta skydd kostar några millisekunder. Därför görs högst en sökning per bildruta: den som inte får söka nu försöker nästa bildruta.
  let sokt = false; const farSoka = () => !sokt;
  const andras = s => L.alla.filter(o => o !== s && lever(o) && o.ai.skydd).map(o => [o.ai.skydd.x, o.ai.skydd.z]);
  function gaTill(s, sk, satt) { const a = s.ai; a.skydd = { x: sk.x, z: sk.z, lag: sk.lag, eld: sk.eld || null, mot: { ...hot() } }; a.lage = 'gar'; a.miss = 0; s.framme = s.fast = false; s.eldForbud = true; s.order = { vag: sk.vag, i: 0, satt }; }
  // Sök skydd mot det soldaten vet om spelaren. mal: dit han vill närma sig (anfallet).  Ger true om han fick en order.
  function sokSkydd(s, { mal = null, framat = null, radie = 26, satt = 'spring', narmast = 14 } = {}) {
    const h = hot(), bas = { x: s.x, z: s.z, hot: h, radie, mal, framat, upptaget: andras(s), narmastHot: narmast };
    sokt = true; const sk = nat.skydd({ ...bas, maste: 'skjuta' }) || nat.skydd(bas); L.sok++; if (!sk) return false;
    if (Math.hypot(sk.x - s.x, sk.z - s.z) < 0.6 && !mal) { s.ai.skydd = { x: sk.x, z: sk.z, lag: sk.lag, eld: sk.eld || null, mot: { ...h } }; s.ai.lage = 'nere'; s.ai.t = mellan(L.N.nere, slump()) * 0.6; return true; }
    gaTill(s, sk, satt); return true;
  }
  // Han har rest sig flera gånger utan att se spelaren: en annan plats där det går att skjuta. Finns ingen sådan i skydd går
  // den som anfaller fram längs vägen mot spelaren tills han ser honom (utan skydd), skjuter, och söker sedan skydd igen.
  function nyPlats(s) {
    const a = s.ai, h = hot(), egen = a.skydd ? [[a.skydd.x, a.skydd.z]] : [], narm = L.scenario.anfaller ? Math.max(6, L.N.stopp * 0.4) : 14;
    if (L.scenario.anfaller && avst(s, h) > L.N.stopp + 15) return false;       // långt kvar: då rycker gruppen fram tillsammans i stället
    sokt = true; const sk = nat.skydd({ x: s.x, z: s.z, hot: h, radie: 24, upptaget: [...andras(s), ...egen], narmastHot: narm, maste: 'skjuta' }); L.sok++;
    if (sk) { gaTill(s, sk, 'spring'); return true; }
    if (!L.scenario.anfaller) return false;
    const u = nat.framTillSikt({ x: s.x, z: s.z, hot: h, narmastHot: 7, upptaget: andras(s) }); if (!u) return false;
    a.skydd = { x: u.x, z: u.z, lag: 'kna', eld: { x: u.x, z: u.z, st: u.st }, mot: { ...h }, oppen: true }; a.lage = 'gar'; a.miss = 0; s.framme = s.fast = false; s.eldForbud = true; s.order = { vag: u.vag, i: 0, satt: 'spring' }; L.storm = (L.storm || 0) + 1; return true;
  }
  const dold = s => { const a = s.ai, h = hot(), y = hojd(s.x, s.z); return (a.skydd && a.skydd.lag === 'ligg' ? [0.3] : [0.5, 1.0]).every(d => !K.fritt(h.x, h.y, h.z, s.x, y + d, s.z, 'kula')); };
  function ner(s, tid) { const a = s.ai, sk = a.skydd; s.eldForbud = true; if (sk && Math.hypot(sk.x - s.x, sk.z - s.z) > 0.5) { a.lage = 'tillbaka'; s.framme = s.fast = false; s.order = { vag: [[sk.x, sk.z]], i: 0, satt: 'huka' }; } else { a.lage = 'nere'; if (sk) s.stallning = sk.lag; } a.t = tid; }

  // ---------- en soldat ----------
  function styr(s, dt) {
    const a = s.ai, N = L.N, nytt = (s.beskjuten || 0) - a.sett; a.sett = s.beskjuten || 0;
    if (nytt > 0) a.nedtryckt = N.nedtryckt * (0.8 + slump() * 0.4);
    else if (a.nedtryckt > 0) a.nedtryckt -= dt;
    a.t -= dt;
    switch (a.lage) {
      case 'vakt':                       // ovetande. Skott, larm eller en kula nära: reagera efter en liten stund, och ta skydd.
        if (a.reagera < 0 && (s.larm || s.vaksam > 0 || nytt > 0)) a.reagera = (0.5 + slump() * 0.9) * (nytt > 0 ? 0.4 : 1) * Math.max(0.6, N.takt);
        if (a.reagera >= 0 && (a.reagera -= dt) <= 0 && farSoka()) { if (!L.kand) vet(s.sedd.x, s.sedd.y + 1.5, s.sedd.z); soldater.larma(s, null); s.hallLarm = true; if (!sokSkydd(s)) { a.lage = 'nere'; a.skydd = null; s.stallning = 'kna'; a.t = 2; } }
        break;
      case 'gar': case 'tillbaka': case 'tillEld':
        if (s.framme) { s.framme = false; const var_ = a.lage; if (var_ === 'tillEld' || (var_ === 'gar' && a.skydd.oppen)) { a.lage = 'uppe'; a.t = mellan(N.uppe, slump()); a.skott0 = s.skott || 0; a.kvarSkott = Math.round(mellan(N.skott, slump())); s.stallning = a.skydd.eld.st; s.eldForbud = false; } else { a.lage = 'nere'; s.stallning = a.skydd.lag; if (var_ === 'gar') a.t = mellan(N.nere, slump()) * (a.ryckt ? 0.5 : 1); if (a.skydd.tillfallig) { a.skydd = null; a.t = 0; } } }
        else if (s.fast || !s.order) {      // fastnade eller tappade ordern: försök en gång till med en ny väg, annars ett annat skydd
          if (!farSoka()) break; sokt = true; s.fast = false; a.miss++; const sk = a.skydd, v = sk && a.miss <= 2 ? nat.vag(s.x, s.z, sk.x, sk.z, { max: 8000 }) : null;
          if (v) s.order = { vag: v, i: 0, satt: a.lage === 'gar' ? 'spring' : 'huka' }; else if (!sokSkydd(s, { radie: 18 })) { a.lage = 'nere'; a.skydd = null; s.stallning = 'kna'; a.t = 3; }
        } else if (a.lage === 'gar' && nytt > 0 && s.order.vag.length - s.order.i > 0) {       // beskjuten på väg: är det långt kvar tar han närmaste skydd i stället
          const sk = a.skydd; if (Math.hypot(sk.x - s.x, sk.z - s.z) > 14 && farSoka()) sokSkydd(s, { radie: 12 });
        }
        break;
      case 'nere': {
        s.eldForbud = true; if (a.skydd) s.stallning = a.skydd.lag;
        if (!a.skydd && (nytt > 0 || a.t <= 0) && farSoka()) { if (!sokSkydd(s)) a.t = 2; break; }
        // skyddar platsen fortfarande? (spelaren kan ha flyttat sig, eller skjuter från sidan)
        if ((a.koll -= dt) <= 0 && farSoka()) { a.koll = 0.9 + slump() * 0.5; const m = a.skydd && a.skydd.mot, h = hot(); if (!a.skydd || (Math.hypot(h.x - m.x, h.z - m.z) > 6 && !dold(s)) || (nytt > 0 && !dold(s))) { if (sokSkydd(s)) break; } else if (a.skydd && Math.hypot(h.x - m.x, h.z - m.z) > 6) { a.skydd.eld = nat.eldplats(a.skydd.x, a.skydd.z, hojd(a.skydd.x, a.skydd.z), a.skydd.lag, h); a.skydd.mot = { ...h }; } }
        if (a.nedtryckt > 0 || a.t > 0 || !farSoka()) break;
        const e = a.skydd && a.skydd.eld;
        if (!e || a.uppeUtan >= 2) { a.uppeUtan = !e ? a.uppeUtan + 1 : a.uppeUtan; if (a.uppeUtan >= 2 && nyPlats(s)) { a.uppeUtan = 0; break; } if (e) a.uppeUtan = 0; a.t = mellan(N.nere, slump()); if (a.skydd && !e) a.skydd.eld = nat.eldplats(a.skydd.x, a.skydd.z, hojd(a.skydd.x, a.skydd.z), a.skydd.lag, hot()); break; }
        if (Math.hypot(e.x - s.x, e.z - s.z) > 0.4) { a.lage = 'tillEld'; s.framme = s.fast = false; s.order = { vag: [[e.x, e.z]], i: 0, satt: e.st === 'sta' ? 'ga' : 'huka' }; }
        else { a.lage = 'uppe'; a.t = mellan(N.uppe, slump()); a.skott0 = s.skott || 0; a.skymd0 = s.skymd || 0; a.kvarSkott = Math.round(mellan(N.skott, slump())); s.stallning = e.st; s.eldForbud = false; }
        break; }
      case 'uppe':
        if (s.serNu) a.sag = true;
        if ((s.skymd || 0) > a.skymd0) { a.skydd.eld = null; a.uppeUtan++; a.sag = false; L.skymda = (L.skymda || 0) + 1; if (a.skydd.oppen) { a.skydd = null; a.lage = 'nere'; s.stallning = 'kna'; s.eldForbud = true; a.t = 0; } else ner(s, 0.6); break; }      // geväret pekade in i skyddet: eldplatsen duger inte
        if (nytt > 0 || (s.skott || 0) - a.skott0 >= a.kvarSkott || a.t <= 0) {      // en kula nära, skotten avlossade eller tiden ute: ner i skydd
          if (nytt === 0) { if (a.sag) a.uppeUtan = 0; else a.uppeUtan++; } a.sag = false;
          if (a.skydd.oppen) { a.skydd = null; a.lage = 'nere'; s.stallning = 'kna'; s.eldForbud = true; a.t = 0; }       // stod utan skydd: sök skydd (görs i 'nere', när det finns tid att söka)
          else ner(s, nytt > 0 ? a.nedtryckt : mellan(N.nere, slump()) * (s.serNu ? 0.6 : 1));
        }
        break;
    }
  }

  // ---------- anfallet: grupperna turas om ----------
  function anfall(dt) {
    const lag = L.lag.map(l => l.filter(lever)); let levande = lag.filter(l => l.length).length;
    if (levande === 1 && lag.find(l => l.length).length > 1) {       // en grupp är borta: den som är kvar delar sig i två som turas om
      const kvar = lag.find(l => l.length); L.lag = [[], []]; kvar.forEach((s, i) => { s.ai.lag = i % 2; L.lag[i % 2].push(s); }); L.tur = 0; L.turT = 1; L.byten = (L.byten || 0) + 1; return;
    }
    if (!levande) return; if (!lag[L.tur] || !lag[L.tur].length) L.tur = lag.findIndex(l => l.length);
    const fram = lag[L.tur], h = hot(), sida = (L.scenario.grupper[L.tur % L.scenario.grupper.length] || {}).sida || 0, osedd = L.kandTid, stopp = Math.max(8, L.N.stopp - Math.max(0, osedd - 12) * 1.2);
    const mal = { x: Math.max(-55, Math.min(55, h.x + sida)), z: h.z };
    L.turT -= dt;
    if (L.fasA !== 'rycker') {
      if (L.turT > 0) return;
      // gruppen i tur rycker: var och en som inte är nedtryckt springer till ett skydd närmare målet
      // (en i taget, en per bildruta, så att uträkningen inte märks)
      const s = fram.find(q => !q.ai.fragad); if (!s) { for (const q of fram) q.ai.fragad = false; if (L.rycker) { L.fasA = 'rycker'; L.turT = 9; L.ryck = (L.ryck || 0) + 1; } else { L.tur = (L.tur + 1) % lag.length; L.turT = 1.2 + slump(); } L.rycker = 0; return; }
      if (!farSoka()) return; s.ai.fragad = true;
      { const a = s.ai; a.ryckt = false; if (a.nedtryckt > 0 || (a.lage !== 'nere' && a.lage !== 'uppe')) return; if (avst(s, h) <= stopp + 4) return;
        const langd = Math.min(24, Math.max(8, avst(s, h) - stopp)); if (sokSkydd(s, { mal, framat: Math.min(6, langd * 0.5), radie: langd + 4, narmast: stopp })) { a.ryckt = true; L.rycker = (L.rycker || 0) + 1; }
        else {       // inget skydd framåt inom räckhåll (till exempel instängd bakom en häck): spring en bit längs gångvägen mot målet ändå, och sök skydd där
          const v = nat.vag(s.x, s.z, mal.x, mal.z, { max: 12000, rak: false }), bit = v ? v.slice(0, Math.min(v.length, 22)) : null; sokt = true;
          if (bit && bit.length > 3 && Math.hypot(bit[bit.length - 1][0] - h.x, bit[bit.length - 1][1] - h.z) >= stopp) { const p = bit[bit.length - 1]; a.skydd = { x: p[0], z: p[1], lag: 'kna', eld: null, mot: { ...h }, tillfallig: true }; a.lage = 'gar'; a.miss = 0; s.framme = s.fast = false; s.eldForbud = true; s.order = { vag: bit, i: 0, satt: 'spring' }; a.ryckt = true; L.rycker = (L.rycker || 0) + 1; L.utanSkydd = (L.utanSkydd || 0) + 1; } } }
    } else if (L.turT <= 0 || fram.every(s => s.ai.lage !== 'gar')) {       // framme (eller så har det gått nio sekunder): nästa grupp
      L.fasA = 'stod'; L.tur = (L.tur + 1) % lag.length; L.turT = mellan(L.N.paus, slump());
    }
  }

  function uppdatera(dt) {
    if (L.fas !== 'spel') return; L.tid += dt; L.kandTid += dt;
    // det en ser vet alla (de ropar till varandra)
    let ser = false; for (const s of L.alla) if (lever(s) && s.larm && s.serNu) { vet(P.x, P.y + Math.max(0.6, P.oga), P.z); ser = true; break; }
    // den som är larmad och nära hör spelaren: alltid inom tolv meter, och inom trettio om han går eller springer
    if (!ser && L.kandTid > 6 && P.lever) for (const s of L.alla) { if (!lever(s) || !s.larm) continue; const d = avst(s, P); if (d < 12 || (d < 30 && Math.abs(P.fartNu || 0) > 0.9)) { vetSpelaren(Math.min(3, d * 0.2)); break; } }
    if (L.kand) for (const s of L.alla) if (lever(s) && s.larm && !s.serNu) s.sedd.set(L.kand.x, L.kand.y - 1.5, L.kand.z);
    sokt = false; for (const s of L.alla) if (lever(s)) styr(s, dt);
    if (L.scenario.anfaller) anfall(dt);
    const kvar = L.alla.filter(lever).length; if (kvar !== L.alla.length - L.fallna) { L.fallna = L.alla.length - kvar; vid('fallen', lage()); }
    if (!kvar) { L.fas = 'slut'; L.slut = 'vunnet'; vid('vunnet', lage()); }
    else if (!P.lever) { L.fas = 'slut'; L.slut = 'forlorat'; vid('forlorat', lage()); }
  }
  // Spelaren sköt: de som hör skottet vet ungefär varifrån det kom.
  function hordSkott() { if (L.fas !== 'spel') return; L.skott++; const nara = L.alla.reduce((m, s) => lever(s) ? Math.min(m, avst(s, P)) : m, 1e9); if (nara < 240) vetSpelaren(Math.min(4, nara * 0.05)); }
  const lage = () => ({ fas: L.fas, slut: L.slut, scenario: L.scenario && L.scenario.namn, titel: L.scenario && L.scenario.titel, mal: L.scenario && L.scenario.mal, niva: L.niva, nivanamn: L.N && L.N.namn, antal: L.alla.length, kvar: L.alla.filter(lever).length, fallna: L.fallna, tid: L.tid, skott: L.skott, omgang: L.omgang });
  const text = () => L.scenario ? `${L.scenario.titel}: ${L.alla.filter(lever).length} kvar av ${L.alla.length}` : '';
  const startplats = namn => { const sc = SCENARIER[namn], st = sc && (start[sc.start] || start.A); return st ? { x: st.x, z: st.z, riktning: st.riktning || 0 } : null; };
  return { starta, uppdatera, hordSkott, lage, text, startplats, get L() { return L; }, sluta() { L.fas = 'vila'; soldater.stallUpp([]); } };
}
