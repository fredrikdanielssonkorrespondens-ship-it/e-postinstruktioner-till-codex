// Panorama 12 – gemensam leveransstandard i kod. Ren logik utan webbläsare (provas med: node tester/provscen.test.mjs).
// provscen.js mäter en modell eller ett effektark och frågar kontrollera() om det håller måttet.
// Alla chattar som lämnar material till spelet kör samma kontroll, så att allt bedöms på samma sätt.

// Spelets egna inställningar, som provscenen härmar. Provet larmar om spelet ändras utan att talen här följer med.
export const SPEL = {
  exponering: 1.0,                                    // js/huvud.js: ACES-tonmappning, toneMappingExposure
  dis: 0.0023, disTon: 0.97,                          // js/varld.js: FogExp2 i horisontens färg
  nara: 0.05, synvidd: 1200, pixlar: 2.0e6,           // kamerans gränser och antal bildpunkter med bildkvalitet "mellan"
  halvBredd: 47.5, fovMin: 46, fovMax: 68, fovMaxUppratt: 84,      // js/spelare.js: synfältet räknas från bredden och hålls inom 46–68 grader på höjden (upp till 84 med telefonen upprätt)
  oga: { sta: 1.66, kna: 1.06, ligg: 0.33 },          // js/spelare.js: ögats höjd över marken, meter
  hoft: [0.105, -0.238, -0.62, 0.03, 0.07, -0.05],    // js/vapen.js: gevärets läge i höften, i kamerans mått
  siktskala: 1.5,                                     // js/spelare.js: vapnet ritas 1,5 gånger större i siktläget
  skarpa: 4                                           // js/natur.js: anisotropi på ytor
};

// Riktvärden i trianglar per roll (lod0 = finast, nära kameran).
export const TAK = {
  eget_vapen: 20000, hander: 12000, fiendevapen: 2000,
  soldat_lod0: 8000, soldat_lod1: 3000, soldat_lod2: 800,
  hus_lod0: 5000, hus_lod1: 1500, hus_lod2: 300,
  fordon_lod0: 10000, fordon_lod1: 3000, fordon_lod2: 800
};
export const ROLLER = [...Object.keys(TAK), 'trad', 'rekvisita'];
export const GRANS = { maxKB: 3000, maxKBTrad: 4000, maxBild: 2048, bildVanlig: 1024, ritningar: 6, bildMB: 70 };
// Roller som får ha bilder på 2048 punkter. Allt annat ska klara sig med 1024 eller mindre.
const FAR_2048 = /^(eget_vapen|hander|soldat)/;

// Vapnets punkter: tomma noder i filen, i vapnets mått. Spelet läser dem i stället för att någon mäter för hand.
export const PUNKTER = {
  p_mynning: 'mynningens mitt', p_oga: 'ögats plats när man siktar', p_hylsa: 'där tomhylsan kastas ut', p_bakpunkt: 'kolvhalsen, som vapnet vrids kring vid ett hinder',
  p_grepp_h: 'höger handflatas mitt', p_grepp_v: 'vänster handflatas mitt', p_lins: 'kikarsiktets bakre lins (bara vapen med kikare; linsen har ett eget material som heter lins)'
};
const KRAV_PUNKTER = { eget_vapen: ['p_mynning', 'p_oga', 'p_hylsa', 'p_bakpunkt', 'p_grepp_h', 'p_grepp_v'], fiendevapen: ['p_mynning', 'p_grepp_h', 'p_grepp_v'] };

// Tillägg i filen som spelets laddare inte klarar, och tillägg som fungerar men bör ses över.
export const KAN_INTE_LASAS = {
  KHR_draco_mesh_compression: 'Draco-packad form', EXT_meshopt_compression: 'Meshopt-packad form', KHR_texture_basisu: 'KTX2-bilder',
  EXT_texture_avif: 'AVIF-bilder', MSFT_texture_dds: 'DDS-bilder'
};
export const ATT_KOLLA = {
  KHR_materials_clearcoat: 'ytan får ett extra lager och blir tyngre att rita på telefonen', KHR_materials_transmission: 'genomskinligt glas är tungt att rita på telefonen',
  KHR_materials_volume: 'tung yta på telefonen', KHR_materials_sheen: 'tung yta på telefonen', KHR_materials_iridescence: 'tung yta på telefonen',
  KHR_materials_anisotropy: 'tung yta på telefonen', KHR_materials_specular: 'ytan ritas med en tyngre sorts material', KHR_materials_ior: 'ytan ritas med en tyngre sorts material',
  KHR_materials_unlit: 'ytan påverkas inte av spelets ljus', KHR_lights_punctual: 'filen har egna lampor, men spelet har sitt eget ljus', KHR_materials_variants: 'varianter läses inte av spelet'
};

const tusen = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ' '), dec = (n, d = 2) => n.toFixed(d).replace('.', ',').replace('-', '−');
const tvapotens = n => n > 0 && (n & (n - 1)) === 0;

// m = mätningen från provscen.js. val = { typ: 'vapen' | 'figur' | 'miljo' | 'effekt', roll, kravLeder: [namn] }.
// Svaret är en lista med rader: { niva: 'OK' | 'KOLLA' | 'FEL', text }.
export function kontrollera(m, val = {}) {
  const ut = [], rad = (niva, text) => ut.push({ niva, text }), typ = val.typ || 'miljo', roll = val.roll || '';
  if (typ === 'effekt') return kontrolleraArk(m, rad), ut;
  const laddfel = m.laddfel || [], alla = [...new Set([...(m.tillagg || []), ...(m.krav || [])])], stopp = alla.filter(t => KAN_INTE_LASAS[t]);
  for (const t of stopp) rad('FEL', `Filen använder ${t} (${KAN_INTE_LASAS[t]}). Spelet kan inte läsa det. Spara som vanlig GLB med PNG, JPG eller WebP.`);
  for (const f of laddfel) rad('FEL', 'Spelets laddare kunde inte läsa filen. ' + f);
  if (!stopp.length && !laddfel.length) rad('OK', 'Vanlig GLB som spelet kan läsa' + (alla.length ? ' (tillägg: ' + alla.join(', ') + ')' : ''));
  for (const t of alla) if (ATT_KOLLA[t]) rad('KOLLA', `${t}: ${ATT_KOLLA[t]}.`);
  if (!(m.material || []).length && !m.trianglar) return ut;                       // inget gick att läsa: resten säger ingenting

  const takKB = roll === 'trad' ? GRANS.maxKBTrad : GRANS.maxKB;
  for (const f of m.filer || []) rad(f.kb > takKB ? 'FEL' : 'OK', `${f.namn} väger ${tusen(f.kb)} KB (högst ${tusen(takKB)}).`);

  if (TAK[roll]) rad(m.trianglar > TAK[roll] * 1.5 ? 'FEL' : m.trianglar > TAK[roll] ? 'KOLLA' : 'OK', `${tusen(m.trianglar)} trianglar. Riktvärdet för ${roll} är högst ${tusen(TAK[roll])}.`);
  else if (roll && !ROLLER.includes(roll)) rad('KOLLA', `Rollen "${roll}" finns inte. Välj en av: ${ROLLER.join(', ')}.`);
  else if (!roll) rad('KOLLA', `${tusen(m.trianglar)} trianglar. Ingen roll är angiven (--roll), så talet är inte jämfört med något riktvärde.`);
  rad(m.ritningar > GRANS.ritningar ? 'KOLLA' : 'OK', `${m.ritningar} ritningar: en för varje del och material. Färre är bättre på telefonen.`);

  // bilderna
  for (const b of m.bilder || []) {
    if (!tvapotens(b.w) || !tvapotens(b.h)) rad('FEL', `Bilden ${b.namn} är ${b.w} × ${b.h}. Sidorna ska vara tvåpotenser (256, 512, 1024, 2048).`);
    else if (Math.max(b.w, b.h) > GRANS.maxBild) rad('FEL', `Bilden ${b.namn} är ${b.w} × ${b.h}. Störst tillåtna är ${GRANS.maxBild}.`);
    else if (Math.max(b.w, b.h) > GRANS.bildVanlig && !FAR_2048.test(roll)) rad('KOLLA', `Bilden ${b.namn} är ${b.w} × ${b.h}. Bara eget vapen, händer och soldater får ha 2048. Annars räcker 1024.`);
  }
  if ((m.bilder || []).length) rad(m.bildMB > GRANS.bildMB ? 'KOLLA' : 'OK', `${m.bilder.length} bilder som tar cirka ${tusen(m.bildMB)} MB grafikminne. Hela spelet har 250 MB att dela på.`);

  // ytorna: en rad per material
  let hela = 0;
  for (const y of m.material || []) {
    const fel = [], kolla = [];
    if (!y.egnaYtor) fel.push('är inte märkt egnaYtor = true i materialets extras (då målar spelet över ytan)');
    if (y.utanUV && (y.farg || y.normal || y.rahet)) fel.push('har bilder men formen saknar UV-koordinater');
    if (!y.farg) kolla.push('ingen färgbild');
    if (!y.normal) kolla.push('ingen normalbild');
    if (!y.packad) kolla.push('ingen packad bild med AO i rött, råhet i grönt och metall i blått' + (y.rahet || y.metall || y.ao ? ` (finns var för sig: ${[y.ao && 'AO', y.rahet && 'råhet', y.metall && 'metall'].filter(Boolean).join(', ')})` : ''));
    if (y.sort && y.sort !== 'MeshStandardMaterial') kolla.push(`ritas som ${y.sort} i stället för MeshStandardMaterial`);
    if (y.genomskinlig) kolla.push('genomskinligt, vilket kostar mer och kan ritas i fel ordning (använd urklipp där det går)');
    if (!fel.length && !kolla.length) { hela++; continue; }
    rad(fel.length ? 'FEL' : 'KOLLA', `Materialet "${y.namn || 'utan namn'}" ${fel.join(', ')}${fel.length && kolla.length ? '. Dessutom: ' : ''}${kolla.join(', ')}.`);
  }
  if ((m.material || []).length && hela === m.material.length) rad('OK', `Alla ${hela} material har färgbild, normalbild och packad bild och är märkta egnaYtor.`);
  else if (hela) rad('OK', `${hela} av ${m.material.length} material är kompletta.`);

  // mått och riktning
  if (m.min && m.max) {
    const s = [0, 1, 2].map(i => m.max[i] - m.min[i]);
    if (typ === 'vapen' && roll !== 'hander') {
      rad(s[2] >= s[0] && s[2] >= s[1] ? 'OK' : 'FEL', `Vapnets längsta mått ligger ${s[2] >= s[0] && s[2] >= s[1] ? '' : 'inte '}längs z. Pipan ska peka mot −z och +y ska vara uppåt.`);
      if (s[2] < 0.5 || s[2] > 1.5) rad('KOLLA', `Vapnet är ${dec(s[2])} m långt. Ett gevär är 0,9–1,3 m. Är skalan i meter?`);
      const pk = m.punkter || {}, saknas = (KRAV_PUNKTER[roll] || []).filter(n => !pk[n]);
      if (pk.p_mynning) rad(pk.p_mynning[2] < (m.min[2] + m.max[2]) / 2 ? 'OK' : 'FEL', pk.p_mynning[2] < (m.min[2] + m.max[2]) / 2 ? 'Mynningen (p_mynning) ligger åt −z, som den ska.' : 'Mynningen (p_mynning) ligger åt +z. Vapnet är vänt bakfram: pipan ska peka mot −z.');
      if (saknas.length) rad('KOLLA', `Vapnet saknar punkterna ${saknas.join(', ')}. Lägg in tomma noder med de namnen (${saknas.map(n => PUNKTER[n]).join('; ')}), eller lämna måtten i en fil bredvid.`);
      else if ((KRAV_PUNKTER[roll] || []).length) rad('OK', `Vapnet har alla ${KRAV_PUNKTER[roll].length} punkter som spelet läser` + (pk.p_lins ? ', och p_lins.' : '.'));
      if ((m.material || []).some(y => y.namn === 'lins') && !pk.p_lins) rad('KOLLA', 'Vapnet har ett material som heter lins men ingen punkt p_lins.');
    }
    if (typ === 'figur') {
      rad(s[1] >= 1.6 && s[1] <= 2.0 ? 'OK' : 'FEL', `Figuren är ${dec(s[1])} m hög. En soldat med hjälm ska vara 1,6–2,0 m.`);
      if (Math.abs(m.min[1]) > 0.03) rad('KOLLA', `Fötterna står ${dec(m.min[1])} m från marken. De ska stå på y = 0.`);
    }
    if (typ === 'miljo' && (m.min[1] < -0.6 || m.min[1] > 0.25)) rad('KOLLA', `Modellens underkant ligger på y = ${dec(m.min[1])} m. Marken ska ligga på y = 0.`);
  }
  if (typ === 'figur') {
    const har = new Set(m.leder || []), saknas = (val.kravLeder || []).filter(n => !har.has(n));
    if (!(m.leder || []).length) rad('FEL', 'Figuren har inget skelett.');
    else if (saknas.length) rad('FEL', `Skelettet saknar ${saknas.length} av de leder spelet använder: ${saknas.join(', ')}.`);
    else if ((val.kravLeder || []).length) rad('OK', `Skelettet har alla ${val.kravLeder.length} leder som spelet använder (${m.leder.length} leder totalt).`);
    if (!(m.klipp || []).length) rad('KOLLA', 'Filen har inga rörelseklipp.');
  }
  if (roll === 'hander') {
    if (!(m.leder || []).length) rad('FEL', 'Händerna har inga leder. Fingrarna måste kunna röras.');
    if (!(m.klipp || []).length) rad('KOLLA', 'Händerna har inga namngivna grepp (klipp).');
  }
  if (m.lampor) rad('KOLLA', `Filen innehåller ${m.lampor} lampor. Ta bort dem: spelet har sitt eget ljus.`);
  if (m.kameror) rad('KOLLA', `Filen innehåller ${m.kameror} kameror. Ta bort dem.`);
  return ut;
}

// Effektark: m.ark = { namn, kb, w, h, kol, rad, rutor, alfa (andel punkter som inte är helt täckande), kantkvot (kantens ljushet / mittens) }.
function kontrolleraArk(m, rad) {
  const a = m.ark; if (!a || !a.w) return rad('FEL', 'Arket gick inte att läsa. ' + ((m.laddfel || [])[0] || ''));
  rad(tvapotens(a.w) && tvapotens(a.h) && Math.max(a.w, a.h) <= GRANS.maxBild ? 'OK' : 'FEL', `Arket är ${a.w} × ${a.h} punkter. Sidorna ska vara tvåpotenser och högst ${GRANS.maxBild}.`);
  const rw = a.w / a.kol, rh = a.h / a.rad;
  rad(Number.isInteger(rw) && Number.isInteger(rh) ? 'OK' : 'FEL', `${a.kol} × ${a.rad} rutor ger ${dec(rw, Number.isInteger(rw) ? 0 : 1)} × ${dec(rh, Number.isInteger(rh) ? 0 : 1)} punkter per ruta. Det ska gå jämnt ut.`);
  rad(a.rutor >= 1 && a.rutor <= a.kol * a.rad ? 'OK' : 'FEL', `${a.rutor} rutor används av ${a.kol * a.rad}. Rutorna läses från vänster till höger, uppifrån och ner.`);
  rad(a.kb > GRANS.maxKB ? 'FEL' : 'OK', `${a.namn} väger ${tusen(a.kb)} KB (högst ${tusen(GRANS.maxKB)}).`);
  if (a.alfa < 0.02) rad('FEL', 'Arket har ingen genomskinlighet. Bakgrunden måste vara genomskinlig.');
  else if (a.kantkvot !== null && a.kantkvot < 0.55) rad('KOLLA', `Kanterna är mörkare än mitten (${Math.round(a.kantkvot * 100)} % av ljusheten). Det ger mörka ränder. Använd rak alfa och låt färgen fortsätta ut förbi kanten.`);
  else rad('OK', 'Genomskinligheten ser ut som rak alfa, utan mörka kanter.');
  rad('OK', `Arket tar cirka ${tusen(a.w * a.h * 4 * 4 / 3 / 1e6)} MB grafikminne.`);
}

export const summera = rader => ({ fel: rader.filter(r => r.niva === 'FEL').length, kolla: rader.filter(r => r.niva === 'KOLLA').length, ok: rader.filter(r => r.niva === 'OK').length });

// Mätningen och kontrollen som text på enkel svenska.
export function somText(m, rader, val = {}) {
  const t = [`MÄTNING I PROVSCENEN (${val.typ || 'miljo'}${val.roll ? ', ' + val.roll : ''})`];
  if (m.ark) t.push(`Ark: ${m.ark.namn}, ${m.ark.w} × ${m.ark.h} punkter, ${m.ark.kol} × ${m.ark.rad} rutor, ${tusen(m.ark.kb)} KB`);
  else {
    t.push('Filer: ' + (m.filer || []).map(f => `${f.namn} ${tusen(f.kb)} KB`).join(', '));
    t.push(`Trianglar: ${tusen(m.trianglar || 0)} · hörn: ${tusen(m.horn || 0)} · ritningar: ${m.ritningar || 0} · material: ${(m.material || []).length}`);
    const st = (m.bilder || []).reduce((a, b) => Math.max(a, b.w, b.h), 0);
    t.push((m.bilder || []).length ? `Bilder: ${m.bilder.length} st, största sidan ${st} punkter, cirka ${tusen(m.bildMB)} MB grafikminne` : 'Bilder: inga');
    if (m.min && m.max) t.push(`Mått i meter: bredd ${dec(m.max[0] - m.min[0])} · höjd ${dec(m.max[1] - m.min[1])} · längd ${dec(m.max[2] - m.min[2])}  (x ${dec(m.min[0])} till ${dec(m.max[0])}, y ${dec(m.min[1])} till ${dec(m.max[1])}, z ${dec(m.min[2])} till ${dec(m.max[2])})`);
    if (m.punkter && Object.keys(m.punkter).length) t.push('Punkter: ' + Object.entries(m.punkter).map(([n, v]) => `${n} (${v.map(x => dec(x, 3)).join('; ')})`).join(' · '));
    t.push(`Skelett: ${(m.leder || []).length} leder · klipp: ${(m.klipp || []).length}` + ((m.klipp || []).length ? ' (' + m.klipp.map(k => `${k.namn} ${dec(k.sek, 1)} s`).join(', ') + ')' : ''));
  }
  t.push('', 'KONTROLL MOT STANDARDEN'); for (const r of rader) t.push((r.niva + '     ').slice(0, 6) + r.text);
  const s = summera(rader); t.push('', `Resultat: ${s.fel} fel, ${s.kolla} att kolla, ${s.ok} ok.` + (s.fel ? ' Rätta felen innan filen lämnas.' : ''));
  return t.join('\n');
}
