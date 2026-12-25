// Prov av den gemensamma leveransstandarden (provscen/standard.js). Körs med: node tester/provscen.test.mjs
// Första delen larmar om spelets ljus, kamera eller vapenläge ändras utan att provscenen följer med.
import { readFileSync } from 'node:fs';
import { SPEL, TAK, GRANS, ROLLER, kontrollera, summera, somText } from '../provscen/standard.js';
import { BEN } from '../js/klippkarta.js';

let fel = 0, antal = 0; const ok = (v, text) => { antal++; if (!v) { fel++; console.log('FEL:', text); } };
const las = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8'), talI = (text, re) => { const m = re.exec(text); return m ? m.slice(1).map(Number) : null; }, lika = (a, b) => !!a && a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) < 1e-9);

// --- spelet och provscenen har samma inställningar ---
const huvud = las('js/huvud.js'), varld = las('js/varld.js'), spelare = las('js/spelare.js'), vapen = las('js/vapen.js'), laddare = las('js/laddare.js'), natur = las('js/natur.js'), scen = las('provscen/provscen.js');
ok(lika(talI(huvud, /toneMappingExposure = ([\d.]+)/), [SPEL.exponering]), 'exponeringen är densamma som i spelet');
ok(/renderer\.toneMapping = THREE\.ACESFilmicToneMapping/.test(huvud) && /renderer\.toneMapping = THREE\.ACESFilmicToneMapping/.test(scen), 'samma tonmappning');
ok(/shadowMap\.type = THREE\.PCFShadowMap/.test(huvud) && /shadowMap\.type = THREE\.PCFShadowMap/.test(scen), 'samma sorts skuggor');
ok(lika(talI(varld, /multiplyScalar\(([\d.]+)\)\.getHex\(\), ([\d.]+)\)/), [SPEL.disTon, SPEL.dis]), 'diset är detsamma som i spelet');
ok(lika(talI(huvud, /PerspectiveCamera\(60, innerWidth \/ innerHeight, ([\d.]+), kval\.synvidd\)/), [SPEL.nara]), 'kamerans närgräns är densamma');
ok(lika(talI(laddare, /mellan: \{ namn: 'mellan', pixlar: ([\d.e]+),[^}]*synvidd: (\d+)/), [SPEL.pixlar, SPEL.synvidd]), 'bildpunkter och synvidd som bildkvalitet mellan');
ok(lika(talI(spelare, /Math\.tan\(([\d.]+) \* Math\.PI \/ 180\) \/ a\)[^;]*; fovBas = Math\.max\((\d+), Math\.min\(a < 1 \? I\.synfaltUppratt : (\d+), v\)\)/), [SPEL.halvBredd, SPEL.fovMin, SPEL.fovMax]), 'synfältet räknas som i spelet');
ok(lika(talI(readFileSync(new URL('../js/installningar.js', import.meta.url), 'utf8'), /id: 'synfaltUppratt',[^}]*varde: (\d+)/), [SPEL.fovMaxUppratt]) && /kamera\.aspect < 1 \? SPEL\.fovMaxUppratt : SPEL\.fovMax/.test(scen), 'synfältet med telefonen upprätt är detsamma som i spelet');
ok(lika(talI(spelare, /OGA = \{ sta: ([\d.]+), kna: ([\d.]+), ligg: ([\d.]+) \}/), [SPEL.oga.sta, SPEL.oga.kna, SPEL.oga.ligg]), 'ögats höjd är densamma');
ok(lika(talI(spelare, /P\.vapenSkala = 1 \+ ([\d.]+) \* P\.sikt/), [SPEL.siktskala - 1]), 'vapnet förstoras lika mycket i siktläget');
ok(lika(talI(vapen, /hoft: \[([-\d.]+), ([-\d.]+), ([-\d.]+), ([-\d.]+), ([-\d.]+), ([-\d.]+)\]/), SPEL.hoft), 'gevärets höftläge är detsamma');
ok(lika(talI(natur, /an = Math\.min\((\d+), renderer\.capabilities\.getMaxAnisotropy\(\)\)/), [SPEL.skarpa]), 'samma skärpa på ytor sedda snett');
ok(/from '\.\.\/js\/himmel\.js'/.test(scen) && /skapaLjus\(THREE, scen, himmel, 'mellan'\)/.test(scen) && /skapaOmgivning\(THREE, renderer, himmel\)/.test(scen), 'himmel, sol och omgivningsbild hämtas ur spelets egen kod');

// --- kontrollen ---
const yta = (o = {}) => ({ namn: 'tra', sort: 'MeshStandardMaterial', egnaYtor: true, farg: true, normal: true, rahet: true, metall: true, ao: true, packad: true, genomskinlig: false, utanUV: false, ...o });
const modell = (o = {}) => ({ filer: [{ namn: 'gevar.glb', kb: 1400 }], tillagg: [], krav: [], trianglar: 14000, horn: 9000, ritningar: 3, material: [yta(), yta({ namn: 'stal' })], bilder: [{ namn: 'farg', w: 2048, h: 2048 }, { namn: 'orm', w: 1024, h: 1024 }], bildMB: 28, leder: ['bolt'], klipp: [], min: [-0.04, 0.0, -0.56], max: [0.04, 0.22, 0.55], lampor: 0, kameror: 0, laddfel: [], ...o });
const k = (m, val) => kontrollera(m, val), niva = (r, n, del) => r.some(x => x.niva === n && (!del || x.text.includes(del)));
{ const r = k(modell({ punkter: { p_mynning: [-0.013, 0.16, -0.56], p_oga: [-0.013, 0.22, 0.3], p_hylsa: [0.012, 0.17, 0.1], p_bakpunkt: [-0.013, 0.15, 0.2], p_grepp_h: [-0.013, 0.1, 0.29], p_grepp_v: [-0.013, 0.15, -0.16] } }), { typ: 'vapen', roll: 'eget_vapen' }), s = summera(r); ok(s.fel === 0 && s.kolla === 0 && s.ok >= 6, 'ett gevär som följer standarden får inga anmärkningar: ' + JSON.stringify(s)); ok(somText(modell(), r, { typ: 'vapen', roll: 'eget_vapen' }).includes('Resultat: 0 fel'), 'texten sammanfattar resultatet'); }
for (const t of ['KHR_draco_mesh_compression', 'EXT_meshopt_compression', 'KHR_texture_basisu']) ok(niva(k(modell({ krav: [t] }), { typ: 'vapen', roll: 'eget_vapen' }), 'FEL', t), t + ' ger fel');
ok(!niva(k(modell({ tillagg: ['KHR_mesh_quantization', 'EXT_texture_webp', 'KHR_texture_transform'] }), { typ: 'vapen', roll: 'eget_vapen' }), 'FEL'), 'tillägg som spelet kan läsa ger inget fel');
ok(niva(k(modell({ tillagg: ['KHR_materials_transmission'] }), { typ: 'vapen', roll: 'eget_vapen' }), 'KOLLA', 'transmission'), 'tunga ytor ska ses över');
ok(niva(k(modell({ laddfel: ['gevar.glb: trasig'] }), { typ: 'vapen' }), 'FEL', 'laddare'), 'en fil som inte går att läsa ger fel');
ok(niva(k(modell({ filer: [{ namn: 'a.glb', kb: 3001 }] }), { typ: 'vapen', roll: 'eget_vapen' }), 'FEL', '3 001 KB') && !niva(k(modell({ filer: [{ namn: 'a.glb', kb: 3000 }] }), { typ: 'vapen', roll: 'eget_vapen' }), 'FEL'), 'filgränsen går vid 3000 KB');
ok(!niva(k(modell({ filer: [{ namn: 'ek.glb', kb: 3900 }], min: [-3, 0, -3], max: [3, 9, 3] }), { typ: 'miljo', roll: 'trad' }), 'FEL', 'KB') && niva(k(modell({ filer: [{ namn: 'ek.glb', kb: 4100 }] }), { typ: 'miljo', roll: 'trad' }), 'FEL', 'KB'), 'träd får väga 4000 KB');
ok(niva(k(modell({ trianglar: 20001 }), { typ: 'vapen', roll: 'eget_vapen' }), 'KOLLA', 'trianglar') && niva(k(modell({ trianglar: 30001 }), { typ: 'vapen', roll: 'eget_vapen' }), 'FEL', 'trianglar') && niva(k(modell({ trianglar: 20000 }), { typ: 'vapen', roll: 'eget_vapen' }), 'OK', 'trianglar'), 'trianglar: ok upp till riktvärdet, kolla strax över, fel långt över');
ok(niva(k(modell(), { typ: 'vapen' }), 'KOLLA', 'Ingen roll') && niva(k(modell(), { typ: 'vapen', roll: 'kanon' }), 'KOLLA', 'finns inte'), 'saknad eller okänd roll påpekas');
ok(niva(k(modell({ bilder: [{ namn: 'farg', w: 1000, h: 1024 }] }), { typ: 'vapen', roll: 'eget_vapen' }), 'FEL', 'tvåpotenser') && niva(k(modell({ bilder: [{ namn: 'farg', w: 4096, h: 4096 }] }), { typ: 'vapen', roll: 'eget_vapen' }), 'FEL', 'Störst'), 'bildernas storlek kontrolleras');
ok(niva(k(modell({ min: [-3, 0, -3], max: [3, 5, 3] }), { typ: 'miljo', roll: 'hus_lod0' }), 'KOLLA', '2048') && !niva(k(modell(), { typ: 'vapen', roll: 'eget_vapen' }), 'KOLLA', '2048'), '2048 är bara till för vapen, händer och soldater');
ok(niva(k(modell({ material: [yta({ egnaYtor: false })] }), { typ: 'vapen', roll: 'eget_vapen' }), 'FEL', 'egnaYtor'), 'omärkt material ger fel');
ok(niva(k(modell({ material: [yta({ normal: false, packad: false, ao: false })] }), { typ: 'vapen', roll: 'eget_vapen' }), 'KOLLA', 'ingen normalbild') && niva(k(modell({ material: [yta({ utanUV: true })] }), { typ: 'vapen', roll: 'eget_vapen' }), 'FEL', 'UV'), 'saknade bilder och saknade UV påpekas');
ok(niva(k(modell({ min: [-0.5, 0, -0.04], max: [0.6, 0.22, 0.04] }), { typ: 'vapen', roll: 'eget_vapen' }), 'FEL', 'längs z') && niva(k(modell({ min: [-4, 0, -56], max: [4, 22, 55] }), { typ: 'vapen', roll: 'eget_vapen' }), 'KOLLA', 'skalan'), 'vapnets riktning och skala kontrolleras');
const PK = { p_mynning: [-0.013, 0.16, -0.56], p_oga: [-0.013, 0.22, 0.3], p_hylsa: [0.012, 0.17, 0.1], p_bakpunkt: [-0.013, 0.15, 0.2], p_grepp_h: [-0.013, 0.1, 0.29], p_grepp_v: [-0.013, 0.15, -0.16] };
ok(niva(k(modell({ punkter: PK }), { typ: 'vapen', roll: 'eget_vapen' }), 'OK', 'alla 6 punkter') && niva(k(modell({ punkter: PK }), { typ: 'vapen', roll: 'eget_vapen' }), 'OK', 'åt −z'), 'ett vapen med alla punkter godkänns');
ok(niva(k(modell({ punkter: { ...PK, p_oga: undefined } }), { typ: 'vapen', roll: 'eget_vapen' }), 'KOLLA', 'p_oga') && niva(k(modell({ punkter: { ...PK, p_mynning: [0, 0.16, 0.5] } }), { typ: 'vapen', roll: 'eget_vapen' }), 'FEL', 'bakfram'), 'saknad punkt påpekas, och ett bakvänt vapen ger fel');
ok(niva(k(modell({ punkter: PK, material: [yta(), yta({ namn: 'lins' })] }), { typ: 'vapen', roll: 'eget_vapen' }), 'KOLLA', 'p_lins') && !niva(k(modell({ punkter: { ...PK, p_lins: [-0.013, 0.22, 0.19] }, material: [yta(), yta({ namn: 'lins' })] }), { typ: 'vapen', roll: 'eget_vapen' }), 'KOLLA', 'p_lins'), 'en lins ska ha sin punkt');
const KRAV = [BEN.brost, BEN.hals, BEN.huvud, BEN.backen, ...BEN.arm.h, ...BEN.arm.v], soldat = o => modell({ filer: [{ namn: 'soldat.glb', kb: 900 }], trianglar: 7000, min: [-0.4, 0, -0.2], max: [0.4, 1.84, 0.2], leder: KRAV, klipp: [{ namn: 'Idle', sek: 3 }], ...o });
ok(summera(k(soldat(), { typ: 'figur', roll: 'soldat_lod0', kravLeder: KRAV })).fel === 0, 'en soldat som följer standarden godkänns');
ok(niva(k(soldat({ leder: KRAV.slice(2) }), { typ: 'figur', roll: 'soldat_lod0', kravLeder: KRAV }), 'FEL', KRAV[0]) && niva(k(soldat({ leder: [] }), { typ: 'figur', roll: 'soldat_lod0', kravLeder: KRAV }), 'FEL', 'inget skelett'), 'saknade leder ger fel');
ok(niva(k(soldat({ max: [0.4, 184, 0.2] }), { typ: 'figur', roll: 'soldat_lod0', kravLeder: KRAV }), 'FEL', 'hög') && niva(k(soldat({ min: [-0.4, 0.3, -0.2], max: [0.4, 2.1, 0.2] }), { typ: 'figur', roll: 'soldat_lod0', kravLeder: KRAV }), 'KOLLA', 'Fötterna'), 'figurens höjd och fötter kontrolleras');
ok(niva(k(modell({ leder: [], klipp: [], min: [-0.2, -0.3, 0], max: [0.2, 0.1, 0.5] }), { typ: 'vapen', roll: 'hander' }), 'FEL', 'inga leder') && !niva(k(modell({ min: [-0.2, -0.3, 0], max: [0.2, 0.4, 0.3] }), { typ: 'vapen', roll: 'hander' }), 'FEL', 'längs z'), 'händer måste ha leder, men behöver inte vara längst i z');
ok(niva(k(modell({ lampor: 2, kameror: 1 }), { typ: 'miljo', roll: 'hus_lod0' }), 'KOLLA', 'lampor'), 'lampor och kameror i filen påpekas');
const ark = (o = {}) => ({ ark: { namn: 'explosion.png', kb: 800, w: 2048, h: 2048, kol: 8, rad: 8, rutor: 64, alfa: 0.6, kantkvot: 0.95, ...o }, laddfel: [] });
ok(summera(k(ark(), { typ: 'effekt' })).fel === 0 && summera(k(ark(), { typ: 'effekt' })).kolla === 0, 'ett effektark som följer standarden godkänns');
ok(niva(k(ark({ w: 2000 }), { typ: 'effekt' }), 'FEL', 'tvåpotenser') && niva(k(ark({ kol: 7 }), { typ: 'effekt' }), 'FEL', 'jämnt') && niva(k(ark({ rutor: 70 }), { typ: 'effekt' }), 'FEL', 'rutor används') && niva(k(ark({ alfa: 0 }), { typ: 'effekt' }), 'FEL', 'genomskinlighet') && niva(k(ark({ kantkvot: 0.2 }), { typ: 'effekt' }), 'KOLLA', 'mörkare'), 'arkets mått, rutnät och genomskinlighet kontrolleras');
ok(ROLLER.includes('trad') && Object.values(TAK).every(v => v > 0) && GRANS.maxKB === 3000, 'rollerna och gränserna finns');

console.log(fel ? `${fel} av ${antal} prov misslyckades` : `Alla ${antal} prov klarades`); process.exit(fel ? 1 : 0);
