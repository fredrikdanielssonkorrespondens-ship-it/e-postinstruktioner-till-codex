// Panorama 12 – banvärld: en bana från miljöchatten (mappen banor/<namn>/) som värld i spelet.
// Lämnar samma saker som varld.js gör för byn, så att spelare, vapen, granater, soldater och duell fungerar oförändrade.
//
// Filerna är packade av verktyg/packa_bana.py: modellerna har bara sin form, varje bild ligger en gång i bilder/ och ytornas
// inställningar står i material.json. Här sätts ytorna ihop igen, på samma sätt som GLTFLoader skulle ha gjort ur de
// ursprungliga filerna. Banan ställs ut av miljöchattens egen kod (js/bana/falt_ritare.js, oförändrad).
import { ettMark, ettSaker, rumsljus } from './ett.js';
import { skapaVaningshus } from './vaningshus.js';
import { skapaKollision } from './kollision.js';
import { medGomstallen } from './gomstallen.js';
import { skapaHimmel, skapaLjus, skapaOmgivning } from './himmel.js';
import { skapaBanmark, ytorAvSaker } from './banmark.js';
import { sattMark, LIGGDJUP } from './mark.js';
import { skapaFormlinjer } from './formlinjer.js';
import { skapaRok } from './rok.js';
import { skapaFalt } from './bana/falt_ritare.js';
import { narsten } from './bana/narsten.js';
import { skapaHoggras } from './hoggras.js';
import { skapaVind } from './bana/vind.js';
import { akerkarta } from './bana/akerkarta.js';
import { aMark, skapaAa, falt as AAFALT } from './aa.js';
import { laggBro, klippGras } from './bro.js';
import { skapaVagbom } from './vagbom.js';
import { skapaHimmelsljus, samlaFasta } from './bana/ljus.js';
import { siktZoom } from './sikteniva.js';
import { laddaFjarran, skapaFjarran } from './fjarran.js';
import { skapaNargras, makroMark, naraMark, naraYta } from './nargras.js';
import { mjukKant } from './mjukkant.js';
import { gorGraskarta } from './graskarta.js';
import { vetetakYta, bergYta, kortUnderTak } from './vetetak.js';

// Ljuset som banorna är byggda och godkända i: byggmetodens "eftermiddag". Samma sol och solriktning som i byn, men starkare
// sol, svagare ljus från himlen (mer skillnad mellan sol och skugga) och dis som börjar på 60 m och är tät på 420 m.
// golv: så mycket mjukt ljus som finns kvar där himlen inte syns alls (under tak och täta kronor).
export const BANLJUS = { sol: 0xffe6bd, solStyrka: 4.4, himmel: 0xb4c8e8, mark: 0x70694a, himmelStyrka: 0.55, zenit: 0x4f86c9, horisont: 0xcdd9e4, dis: [0xc3ccd0, 60, 420], golv: [0.16, 0.15, 0.17] };
// Fotograferade himlar från Poly Haven (CC0): styrka per färg, och så högt upp diset vid horisonten når (sinus för höjden).
export const FOTOHIMMEL = { dag: [1.46, 1.6, 1.42, 0.1], kvall: [1.02, 1.0, 1.06, 0.1] };
export const BAKRUTA = 2;               // meter per ruta när himmelsljuset räknas ut (verktyg/baka_himmel.sh)
const BILDSLAG = ['farg', 'normal', 'orm'];

// Banans datafiler. Ger null om någon saknas. På sidan med egen länk hämtas banans paket först (laddare.bana).
export async function laddaBandata(laddare, info) {
  const m = info.mapp, n = info.filer || info.namn; await laddare.bana(n);
  const [bana, hojdnat, kollision, ytor, material] = await Promise.all(['_bana', '_hojd', '_kollision', '_ytor'].map(s => laddare.json(m + n + s + '.json')).concat(laddare.json(m + 'material.json')));
  if (!(bana && hojdnat && kollision && ytor && material)) return null;
  const skydd = info.skydd ? await laddare.json(m + info.skydd) : null;            // färdiga skyddsplatser för de datorstyrda. Utan dem letar de själva (js/gangnat.js)
  return { bana, hojdnat, kollision, ytor, material: material.material, skydd };
}
// Växternas bilder får inte börja om i höjdled: på håll blandades stammarnas mörka nederkant in som en rand ovanför varje topp, och vetet såg ut som tegel.
// Marken och häckvallarna upprepar sina bilder och lämnas som de är.
export function utanRand(material) {
  const ja = new Set(), nej = new Set(); for (const [namn, r] of Object.entries(material)) if (r && r.farg) (r.urklipp > 0 && !/mark_|hackvall/.test(namn) ? ja : nej).add(r.farg);
  for (const f of nej) ja.delete(f); return ja;
}
// Varje bild hämtas en gång och delas av alla modeller. halva = sänk upplösningen på ytkartorna (låg bildkvalitet: sparar minne).
async function laddaBilder(THREE, laddare, mapp, material, halva, halvFarg = false, pack = null) {
  const slag = new Map(), ut = new Map(), klam = utanRand(material); for (const rad of Object.values(material)) for (const s of BILDSLAG) if (rad[s]) slag.set(rad[s], s);
  await Promise.all([...slag].map(async ([fil, s]) => {
    const t = await laddare.textur(mapp + 'bilder/' + fil); t.name = fil; t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; if (klam.has(fil)) t.wrapT = THREE.ClampToEdgeWrapping; t.colorSpace = s === 'farg' ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    const b = t.image, liten = s === 'farg' ? halvFarg && !/\.webp$/i.test(fil) : halva;       // genomskinliga bilder (webp) halveras aldrig: kanterna blir mörka
    if (liten && b && b.width > 512 && typeof document !== 'undefined') { const c = document.createElement('canvas'); c.width = b.width >> 1; c.height = b.height >> 1; c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); t.image = c; }
    t.needsUpdate = true; ut.set(fil, pack ? await pack.gor(t) : t);      // packad: en fjärdedel av minnet (js/bildpack.js)
  }));
  return ut;
}
// En yta per namn och sorts form (med eller utan hörnfärger), precis som GLTFLoader delar upp dem.
function skapaYtor(THREE, bilder, material, mjuk = true) {
  const ytor = new Map();
  return function yta(namn, geometri) {
    const rad = material[namn]; if (!rad) return null;
    const A = geometri.attributes, nyckel = namn + (A.color ? '|f' : '') + (A.tangent ? '|t' : '') + (A.normal ? '' : '|p'); let m = ytor.get(nyckel); if (m) return m;
    m = new THREE.MeshStandardMaterial({ name: namn, metalness: rad.metall, roughness: rad.strav }); m.color.setRGB(rad.fargtal[0], rad.fargtal[1], rad.fargtal[2], THREE.LinearSRGBColorSpace); m.opacity = rad.fargtal[3]; if (rad.tunn) m.userData.tunn = rad.tunn;
    if (rad.farg) m.map = bilder.get(rad.farg);
    if (rad.orm) { m.roughnessMap = m.metalnessMap = bilder.get(rad.orm); if (rad.skugga) { m.aoMap = bilder.get(rad.orm); m.aoMapIntensity = rad.skugga; } }
    if (rad.normal) { m.normalMap = bilder.get(rad.normal); m.normalScale.set(rad.normalskala, A.tangent ? rad.normalskala : -rad.normalskala); }      // utan tangenter i modellen vänds y, som i GLTFLoader
    // Foder, hörnstenar och bjälkar ligger 1–2 cm utanför väggen. På håll räcker inte djupets steg till, så de får ett litet försprång och blinkar inte mot väggen.
    if (/byggdelar|korsvirke/.test(namn)) { m.polygonOffset = true; m.polygonOffsetFactor = 0; m.polygonOffsetUnits = -4; }
    if (!rad.blandad && !rad.urklipp) narsten(m);      // korn och gropar i stenen på nära håll
    if (rad.blandad) { m.transparent = true; m.depthWrite = false; } else if (rad.urklipp) { m.alphaTest = rad.urklipp; mjukKant(THREE, m, mjuk); }
    if (rad.dubbel) { m.side = THREE.DoubleSide; if (rad.blandad && /taggtrad/i.test(namn)) m.forceSinglePass = true; }      // taggtråden ritas en gång, inte baksidan först
    m.vertexColors = !!A.color; m.flatShading = !A.normal; ytor.set(nyckel, m); return m;
  };
}

// Skyddsplatser där man skulle ligga under vatten räknas bort: man kan inte ligga där det är djupt.
const torra = (S, mark) => { const l = S && (Array.isArray(S) ? S : S.platser); if (!l) return S || null; const kvar = l.filter(s => !(s.lag === 'ligg' && mark.vattendjup(s.x, s.z) > LIGGDJUP)); return Array.isArray(S) ? kvar : { ...S, platser: kvar }; };
// res: { data (från laddaBandata), laddare, info (raden i BANOR), himmel (false = läs inte det förräknade himmelsljuset) }
export async function skapaBanvarld(THREE, renderer, res, kval) {
  const { data, laddare, info, bildpack = null } = res, { bana, hojdnat, kollision, ytor, material } = data, mapp = info.mapp;
  const scen = new THREE.Scene(), himmel = skapaHimmel(THREE, BANLJUS); scen.add(himmel.kupol);
  { const h = res.fotohimmel && FOTOHIMMEL[res.fotohimmel], [b, ton] = h ? await Promise.all([laddare.textur('texturer/himmel/' + res.fotohimmel + '_moln.webp'), laddare.buffert('texturer/himmel/' + res.fotohimmel + '_ton.bin')]) : []; if (b) { b.colorSpace = THREE.NoColorSpace; himmel.foto(bildpack ? await bildpack.gor(b, { enkel: true }) : b, h, ton); } }      // före omgivningsbilden, så att metall och glas speglar samma himmel
  const smafagel = (bana.extrafiler || []).includes('modeller/smafagel.glb') ? laddare.glb(mapp + 'modeller/smafagel.glb').catch(() => null) : null;      // flockar som sitter dolda i vetet (js/smafaglar.js)
  const kikfil = (bana.extrafiler || []).includes('modeller/kikare.glb') ? laddare.glb(mapp + 'modeller/kikare.glb') : null;      // befälets fältkikare (js/soldat.js hallKikare)
  const fjarrfiler = bana.fjarran ? await laddaFjarran(laddare, mapp, bildpack) : null;          // det riktiga landskapet utanför banan (js/fjarran.js)
  scen.fog = new THREE.Fog(BANLJUS.dis[0], ...(fjarrfiler ? fjarrfiler.info.dis : bana.dis || BANLJUS.dis.slice(1)));      // bana.dis = [börjar, tätt] i meter, för banor med långa avstånd
  const ljus = skapaLjus(THREE, scen, himmel, kval.namn, BANLJUS);
  const omgivning = () => { try { const gammal = scen.environment; scen.environment = skapaOmgivning(THREE, renderer, himmel); if (gammal) gammal.dispose(); } catch (e) { console.warn('ingen omgivningsbild', e); } }; omgivning();

  // ---------- mark och hinder ----------
  const mark = skapaBanmark({ hojdnat, ytor: { ...ytor, ...ytorAvSaker(bana) } }); if (bana.ett) ettMark(mark, bana.ett); sattMark(mark);            // från och med nu räknar hela spelet på banans mark
  // Ån och ekbron på Fältet (js/aa.js, js/bro.js). Vattnet läggs i marken innan kollisionen byggs. Saknas filerna i paketet blir det ett torrt dike som förut.
  const rinner = bana.namn === 'falt' && res.a !== false ? { botten: mark.hojd, punkter: AAFALT } : null, a = rinner ? await skapaAa(THREE, { scen, laddare, hojd: rinner.botten, punkter: rinner.punkter }) : null; if (a) aMark(mark, rinner.punkter);
  const K = skapaKollision({ hojd: mark.hojd, vatten: mark.vatten, markslag: mark.markslag });
  // Bron ligger 21 m in längs ån: enda stället där det är fritt åt båda hållen, vid öppningen i häcken mot vetet.
  const bro = a ? await laggBro(THREE, { scen, laddare, mark, K, punkter: rinner.punkter, meter: 21 }).catch(e => { console.warn('ingen ekbro', e); return null; }) : null;
  if (a) ytor.rinner = { punkter: rinner.punkter.map(p => [p[0], p[2]]), bredd: 2.4, bro: bro && { punkter: [-1, 1].map(s => bro.xy(0, s * bro.langd / 2)), bredd: bro.bredd } };      // till papperskartan
  for (const l of kollision.lador || []) K.laggLada(/^vagn:(vägg|gavel|skjutdörr|över)/.test(l.namn || '') ? { ...l, yta: 'godsvagn' } : /^bro:kant/.test(l.namn || '') ? { ...l, y0: l.y0 - 4 } : l);      // yta: eget träffljud (traffgrupp i ljudkarta.js). Broräcket går ner i ån, annars lyfts den som går under bron upp på däcket
  for (const c of kollision.cylindrar || []) K.laggCylinder(c);
  for (const l of kollision.veteLador || []) K.laggLada(l);             // vetet: skymmer den som hukar eller ligger, men stoppar varken steg eller kulor

  // Hus man kan gå in i (js/vaningshus.js): golv, trappor och dörrar. Banor utan listan påverkas inte.
  const vaning = (kollision.vaningshus || []).length ? skapaVaningshus(kollision.vaningshus, { hojd: mark.hojd, K }) : null; K.vaning = vaning;

  // ---------- ytor och modeller ----------
  const bilder = await laddaBilder(THREE, laddare, mapp, material, kval.banbilder < 1, kval.banfarg < 1, bildpack), yta = skapaYtor(THREE, bilder, material, kval.namn !== 'lag');
  async function ladda(fil) {
    const g = await laddare.glb(mapp + fil); if (!g) throw new Error('banans fil ' + fil + ' gick inte att hämta');
    g.scene.traverse(o => { if (!o.isMesh) return; const m = yta(o.material.name, o.geometry); if (m) { o.material.dispose(); o.material = m; } }); return g;
  }
  const falt = await skapaFalt(THREE, { bana, ladda, skugga: ljus.R + 5 });       // bara det som står inom solskuggans ruta kastar skugga
  { const hg = skapaHoggras({ hojd: mark.hojd, ...bana.bana }); for (const l of falt.grupp.children) if (l.isLOD && /^tuvor/.test(l.name) && l.levels.length) { l.updateMatrixWorld(true); l.levels[0].object.traverse(o => { if (o.isMesh) hg.laggNat(o.geometry.attributes.position.array, o.geometry.index && o.geometry.index.array, o.matrixWorld.elements); }); } K.hoggras = hg.antal ? hg : null; }       // de höga tuvorna gömmer den som ligger ner (js/hoggras.js)
  // Dörrbladen: en egen modell var, med nollpunkten i gångjärnet. De vrids efter vinkeln i js/vaningshus.js. Varje fil läses en gång, och alla blad av samma sort delar form.
  const bladfiler = new Map(), blad = m => { if (!bladfiler.has(m)) bladfiler.set(m, ladda(m + '_lod0.glb')); return bladfiler.get(m); };
  const dorrblad = []; if (vaning) for (const q of [...vaning.dorrar, ...vaning.bagar]) { if (!q.d.modell) continue; const g = (await blad(q.d.modell)).scene.clone(true); g.position.set(q.x, q.y, q.z); g.rotation.y = q.hem + q.v; g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); falt.grupp.add(g); dorrblad.push([q, g]); }
  const dorrar = (dt, personer) => { if (vaning && vaning.uppdatera(dt, personer)) for (const [q, g] of dorrblad) g.rotation.y = q.hem + q.v; };
  // Vind i gräs, vete och löv (js/bana/vind.js). Läggs på ytorna här, innan himmelsljuset ansluts: det bygger vidare på samma shader.
  // res.vind === false: ingen vind läggs in alls, och då kostar den ingenting. bana.vindMot = dit vinden blåser, i grader (0 = norr).
  scen.onBeforeRender = r => falt.skuggpass(r.shadowMap.enabled && (r.shadowMap.autoUpdate || r.shadowMap.needsUpdate));      // det som står bakom ryggen är med bara när skuggorna ritas om
  const vind = res.vind === false ? null : skapaVind(THREE, { motGrader: bana.vindMot, styrka: res.vindStyrka ?? 1, medSpar: !!res.spar }); if (vind) { if (res.spar) vind.aker(akerkarta(ytor)); vind.anslut(falt.grupp); }
  { const klara = new Set(); let tak = false; falt.grupp.traverse(o => { if (o.isMesh && (/^N44_berg(hall)?$/.test(o.material.name) || (o.material.name === 'N44_granit' && bana.makro)) && !klara.has(o.material)) { klara.add(o.material); bergYta(THREE, o.material); } if (o.isMesh && o.material.name === 'N44_vetetak' && !klara.has(o.material)) { klara.add(o.material); vetetakYta(THREE, o.material, { spar: vind && res.spar ? vind.Sp : null, vind: vind ? vind.U : null }); tak = true; } }); if (tak) falt.grupp.traverse(o => { if (o.isMesh && /^N44_vete/.test(o.material.name) && o.material.name !== 'N44_vetetak' && !klara.has(o.material)) { klara.add(o.material); kortUnderTak(o.material); } }); }      // vetefältens tak av ax
  // lastbilen med förstärkning (js/lastbil.js): tre nivåer. Saknas någon av dem kommer förstärkningen till fots som förut.
  const lastbil = (bana.extrafiler || []).includes('modeller/lastbil_lod0.glb') ? await Promise.all([0, 1, 2].map(i => ladda('modeller/lastbil_lod' + i + '.glb'))).catch(e => { console.warn('lastbilen', e); return null; }) : null;
  const motorcykel = (bana.extrafiler || []).includes('modeller/mc_lod0.glb') ? await Promise.all([0, 1, 2].map(i => ladda('modeller/mc_lod' + i + '.glb'))).catch(e => { console.warn('motorcykeln', e); return null; }) : null;      // kurirens motorcykel (js/kurir.js)
  if (motorcykel && (bana.extrafiler || []).includes('modeller/mc_rorelser.glb')) motorcykel.klipp = await ladda('modeller/mc_rorelser.glb').then(g => g.animations).catch(e => { console.warn('motorcykelns rörelser', e); return null; });
  if (lastbil && (bana.extrafiler || []).includes('modeller/lastbil_rorelser.glb')) lastbil.klipp = await ladda('modeller/lastbil_rorelser.glb').then(g => g.animations).catch(e => { console.warn('lastbilens rörelser', e); return null; });      // sitta, köra och kliva av
  // vägbommen vid basens infart (js/vagbom.js): armen är en egen modell, stolparna och vaktkuren ligger bland banans vanliga saker
  const bomfiler = bana.bom && (bana.extrafiler || []).includes('stab/vagbom_arm_lod0.glb') ? await Promise.all([0, 1, 2].map(i => ladda('stab/vagbom_arm_lod' + i + '.glb'))).catch(e => { console.warn('vägbommen', e); return null; }) : null;
  // basens rörelser och ammunitionslådan (js/basliv.js). Saknas de bär ingen fram ammunition.
  const har = f => (bana.extrafiler || []).includes('modeller/' + f), hamta = f => ladda('modeller/' + f).catch(e => { console.warn(f, e); return null; });
  const [basfil, ladfil] = har('bas_rorelser.glb') && har('ammolada.glb') ? await Promise.all([hamta('bas_rorelser.glb'), hamta('ammolada.glb')]) : [], basklipp = basfil && ladfil ? { klipp: basfil.animations, lada: ladfil.scene } : null;
  if (bana.ett) await ettSaker(THREE, { scen: falt.grupp, laddare, mapp, ett: bana.ett, himmel, grans: bana.bana, placering: bana.placering });
  if (bro) klippGras(THREE, falt.grupp, bro);
  // Murar, väggar, tak och stenras ses ofta snett och på långt håll (kikarsiktet): sned filtrering 8, som marken redan har. Sätts här, före första bilden.
  { const an = Math.min(8, renderer.capabilities.getMaxAnisotropy()), klara = new Set(); falt.grupp.traverse(o => { const m = o.isMesh && o.material; if (!m || klara.has(m) || !/stenmur|byggdelar|tak|rassten/.test(m.name || '')) return; klara.add(m); for (const b of ['map', 'normalMap', 'roughnessMap']) if (m[b] && m[b].anisotropy < an) m[b].anisotropy = an; }); }
  const omr = { a: new THREE.Group() }; omr.a.name = 'bana-' + bana.namn; omr.a.add(falt.grupp); scen.add(omr.a); const vagbom = bomfiler ? skapaVagbom(THREE, { grupp: omr.a, nivaer: bomfiler, bom: bana.bom, K }) : null;
  // markens färgkarta och gräs närmast spelaren (js/nargras.js)
  const grasbild = async (fil, upprepa) => { if (!(kval.gras > 0) || !(bana.extrafiler || []).includes('bilder/' + fil)) return null; const t = await laddare.textur(mapp + 'bilder/' + fil); if (!t.image || !(t.image.width > 8)) return null; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (upprepa) t.wrapS = t.wrapT = THREE.RepeatWrapping; return bildpack ? bildpack.gor(t) : t; };
  const [topp, orter, sval] = await Promise.all([grasbild('N44_svaltopp.webp', true), grasbild('angstuvor.webp'), grasbild('N44_sval.webp')]);
  let ritaGraskarta = null, gras = null, sadfalt = null; if (bana.makro) { const [mk, gk, vk] = await Promise.all(['makro', 'graskarta', 'vetekarta'].map(b => laddare.textur(mapp + 'bilder/' + b + '.webp'))); if (mk.image && mk.image.width > 8 && gk.image && gk.image.width > 8) {
    const axkarta = vk && vk.image && vk.image.width > 8 ? vk : null; for (const b of [mk, gk, axkarta]) if (b) { b.flipY = false; b.wrapS = b.wrapT = THREE.ClampToEdgeWrapping; b.needsUpdate = true; } mk.colorSpace = THREE.SRGBColorSpace; mk.anisotropy = 4; const mkp = bildpack ? await bildpack.gor(mk) : mk; gk.colorSpace = THREE.NoColorSpace; gk.generateMipmaps = false; gk.minFilter = THREE.LinearFilter; if (axkarta) { axkarta.colorSpace = THREE.NoColorSpace; axkarta.generateMipmaps = false; axkarta.minFilter = THREE.LinearFilter; }
    const g = bana.bana, omr = new THREE.Vector4(g.x0, g.z0, 1 / (g.x1 - g.x0), 1 / (g.z1 - g.z0)), klara = new Set();
    falt.grupp.traverse(o => { if (o.isMesh && /mark_gras$/.test(o.material.name || '') && !klara.has(o.material)) { klara.add(o.material); makroMark(THREE, o.material, mkp, omr, topp, gk, vind && res.spar ? vind.Sp : null); } });
    const kullar = []; falt.grupp.traverse(o => { if (o.isLOD && /^hackmark/.test(o.name) && o.levels[0]) { const m = o.levels[0].object, g = m.geometry; if (g && g.index) kullar.push({ pos: g.attributes.position.array, ix: g.index.array, x: o.position.x + m.position.x, y: o.position.y + m.position.y, z: o.position.z + m.position.z }); } });
    if (kval.gras > 0) { gras = skapaNargras(THREE, { kullar, mjuk: kval.namn !== 'lag', perM: bana.ett && bana.ett.stab ? 2 : 1, orter, sval, grans: g, hojd: mark.hojd, karta: gk, makro: mkp, antal: kval.gras, vete: axkarta, vetelappar: bana.placering.filter(p => /vetegras/.test(p.modell)) }); if (vind) gras.anslutSpar(vind.Sp); scen.add(gras.mesh); if (axkarta && vind && res.spar) sadfalt = { vete: axkarta, omr, oppning: vind.Sp.uSparO }; } } }
  // Banor utan egna kartor: gräskartan och färgen ritas av från marken själv (js/graskarta.js)
  if (!gras && !bana.makro && kval.gras > 0) try {
    const g = bana.bana, underlag = { grupp: falt.grupp, grans: g, hojd: mark.hojd, lador: kollision.lador, cylindrar: kollision.cylindrar, rum: bana.rum || [], hus: kollision.vaningshus || [], vete: bana.placering.filter(p => /vetegras/.test(p.modell)), land: bana.placering.filter(p => /koksland/.test(p.modell)), veteLador: kollision.veteLador || [] }, k = gorGraskarta(THREE, renderer, underlag);
    if (k) { ritaGraskarta = () => gorGraskarta(THREE, renderer, underlag, k.mal); const omr = new THREE.Vector4(g.x0, g.z0, 1 / (g.x1 - g.x0), 1 / (g.z1 - g.z0)), klara = new Set(); falt.grupp.traverse(o => { if (o.isMesh && /mark_gras/.test(o.material.name || '') && !klara.has(o.material)) { klara.add(o.material); naraMark(THREE, o.material, k.karta, omr, topp, k.farg, vind && res.spar ? vind.Sp : null); } }); gras = skapaNargras(THREE, { perM: 2, mjuk: kval.namn !== 'lag', orter, sval, grans: g, hojd: mark.hojd, karta: k.karta, makro: k.farg, antal: kval.gras }); gras.kartor = k; if (vind) gras.anslutSpar(vind.Sp); scen.add(gras.mesh); }
  } catch (e) { console.warn('gräskartan', e); }
  if (kval.gras > 0) { const klara = new Set(); falt.grupp.traverse(o => { const m = o.isMesh && o.material; if (m && m.map && /mark_(stubb|grus|jord|lera|lov)/.test(m.name || '') && !klara.has(m)) { klara.add(m); naraYta(THREE, m, sadfalt); } }); }
  let fjarran = null; if (fjarrfiler) { let gm = null; falt.grupp.traverse(o => { if (!gm && o.isMesh && /mark_gras$/.test(o.material.name || '')) gm = o.material; }); if (gm) { fjarran = skapaFjarran(THREE, fjarrfiler, { markmaterial: gm, solRiktning: himmel.solRiktning, himmel }); omr.a.add(fjarran.grupp); } }
  const rok = (bana.brander || []).length ? skapaRok(THREE, bana.brander.map(([x, z, h, styrka]) => ({ x, y: mark.hojd(x, z) + h, z, styrka }))) : null; if (rok) omr.a.add(rok.grupp);      // brander: [x, z, höjd över marken, styrka]

  // ---------- platser: start, omstart i duellen och kartan ----------
  const G = bana.bana, mot = (x, z, m) => Math.atan2(m[0] - x, -(m[1] - z)), namn = (bana.namn === 'husbro' && bana.platsnamn?.hojden && bana.platsnamn?.huset ? bana.platsnamn : info.platsnamn) || {};
  const S = info.spel || null, start = n => { if (S) return S.start[n === 'A' ? 'vard' : 'gast']; const s = bana.start[n]; return { x: s.x, z: s.z, riktning: mot(s.x, s.z, s.titta || [0, 0]) }; }, A = start('A'), B = start('B');
  const platser = S ? S.platser.map(([namn, x, z]) => ({ id: [A, B].find(s => s.namn === namn)?.id || namn, namn, x, z, riktning: [A, B].find(s => s.namn === namn)?.riktning ?? mot(x, z, [0, -62]) })) : (bana.platser || []).map(([id, x, z]) => { const s = [A, B].find(s => Math.hypot(s.x - x, s.z - z) < 0.5); return { id, namn: namn[id] || 'på en ny plats', x, z, riktning: s ? s.riktning : mot(x, z, [0, 0]) }; });
  const hitta = s => platser.find(p => Math.hypot(p.x - s.x, p.z - s.z) < 0.5) || { ...s, id: 'start', namn: 'vid starten' };

  // ---------- mjukt himmelsljus: mörkare under kronor, vid väggfoten och i hörn ----------
  // Byggmetodens himmelsljus (js/bana/ljus.js, oförändrad). Det räknas ut i förväg med verktyg/baka_himmel.sh och ligger i <namn>_himmel.bin,
  // så att telefonen slipper räkna när banan laddas. Saknas filen ser banan ut som utan himmelsljus.
  const himmelsljus = skapaHimmelsljus(THREE, { golv: BANLJUS.golv, rum: bana.ett ? rumsljus(bana.ett) : null }); let anslutet = false;
  if (res.himmel !== false) { const buf = await laddare.buffert(mapp + bana.namn + '_himmel.bin'); if (buf) { try { himmelsljus.ladda(buf); } catch (e) { console.warn('himmelsljuset gick inte att läsa', e); } } }
  // Körs sist, när vapen och soldater finns i scenen. pa = false släcker det i bilden (kostar lika mycket: ladda om för att mäta utan).
  function anslutHimmelsljus(pa = true) { if (!himmelsljus.klar) return false; if (pa && !anslutet) { himmelsljus.anslutScen(scen); anslutet = true; } himmelsljus.visa(pa); return anslutet; }
  // Det som verktyget behöver för att räkna ut himmelsljuset: alla fasta saker i sin näst finaste nivå, och rutan som ska räknas.
  function bakning() { falt.tillBakning(); scen.updateMatrixWorld(true); return { himmel: himmelsljus, fasta: samlaFasta(scen), bakval: { ...(bana.bakning || { mitt: [0, 5, 0], storlek: [G.x1 - G.x0 + 4, 14, G.z1 - G.z0 + 4] }), cell: BAKRUTA } }; }

  // Vattnet: reliefbilden glider sakta åt två håll, så att ytan rör sig. Skummet vid vattenbrynet andas lite. Kostar ingenting att rita.
  const vattenytor = [], skum = []; falt.grupp.traverse(o => { const m = o.isMesh && o.material; if (!m || !m.name) return; if (/_vatten$/.test(m.name) && m.normalMap && !vattenytor.includes(m)) vattenytor.push(m); if (/_skum$/.test(m.name) && !skum.includes(m)) skum.push(m); });
  // En flod (bana.flod) rinner längs x åt samma håll som dess linje är ritad, ungefär tre decimeter i sekunden. Ytans bild är sex meter bred.
  const flod = bana.flod && bana.flod.linje, strom = flod ? Math.sign(flod[flod.length - 1][0] - flod[0][0]) * 0.3 / 6 : 0;
  const ror = t => { for (const m of vattenytor) if (strom) m.normalMap.offset.set(-(t * strom) % 1, Math.sin(t * 0.21) * 0.03); else m.normalMap.offset.set(Math.sin(t * 0.13) * 0.06 + t * 0.006, t * 0.021 % 1); for (const m of skum) m.opacity = 0.78 + 0.22 * Math.sin(t * 0.55); };
  const visaFormer = skapaFormlinjer(THREE, scen, K);
  function uppdatera(kamPos, t, kamera) { if (vind) vind.tid(t); himmel.uppdatera(t, { position: kamPos }); if (vattenytor.length || skum.length) ror(t); if (a) a.steg(t, kamPos); if (fjarran) fjarran.steg(t); if (gras) gras.uppdatera(kamPos, t); ljus.folj(kamPos); if (kamera) { falt.uppdatera(kamera); if (fjarran) fjarran.valj(kamera); if (rok) rok.uppdatera(kamera, t); } }
  // Kikarsiktet ritar världen en gång till, förstorad. Då väljs detaljnivåerna som om allt stod närmare: träd långt bort blir runda i siktet och gräset syns längre.
  // andel = hur mycket av förstoringen som räknas (inställningen siktDetalj): 1 är lika fint som på nära håll, lägre är lättare för telefonen.
  // Gräs och annat som tar slut på ett visst avstånd för blotta ögat tar slut på samma avstånd i siktet. Annars skymmer högt gräs
  // långt bort den man siktar på, fast gräset inte finns där utan sikte: då vore siktet sämre än ögat, och de två spelarna såg olika saker.
  // Undantag: växter som kan dölja en soldat har inget slut alls, varken för ögat eller i siktet (GOMVAXT i js/bana/falt_ritare.js).
  const medSlut = falt.grupp.children.filter(o => o.isLOD && o.levels.length > 1 && (q => !q.isMesh && !q.children.length)(o.levels[o.levels.length - 1].object));
  let lantTillSikte = false;
  function forSikte(siktkamera, forstoring, andel = 1) {
    if (!(andel > 0)) { if (gras) gras.gallra(siktkamera, true); return; }      // inställningen siktDetalj på 0: nivåerna som för blotta ögat, alltså ingenting att göra
    lantTillSikte = true; falt.uppdatera(siktkamera, false, siktZoom(forstoring, andel)); if (fjarran) fjarran.valj(siktkamera); const e = siktkamera.matrixWorld.elements;
    if (gras && forstoring > 1.5) gras.sikte(forstoring); if (gras) gras.gallra(siktkamera, true);
    for (const l of medSlut) { const sist = l.levels[l.levels.length - 1]; if (Math.hypot(l.position.x - e[12], l.position.y - e[13], l.position.z - e[14]) >= sist.distance) for (const q of l.levels) q.object.visible = q === sist; }
  }
  function efterSikte(kamera) { if (gras) gras.sikte(0, kamera.position); if (lantTillSikte) { lantTillSikte = false; falt.uppdatera(kamera); if (fjarran) fjarran.valj(kamera); } }
  // Före första bilden: alla modeller visas en gång och alla bilder lämnas till grafikkortet. Annars hackar det första gången man vänder sig om.
  function forvarm(kamera) { falt.allaINiva(0); try { for (const t of bilder.values()) renderer.initTexture(t); renderer.compile(scen, kamera); } catch (e) { console.warn(e); } falt.uppdatera(kamera, true); if (fjarran) fjarran.valj(null); }
  // Telefonen kan ta tillbaka grafikminnet en stund (man byter app, eller minnet tar slut). three.js laddar upp bilderna igen, men inte det som spelet
  // självt har räknat ut i grafikkortet. Utan omgivningsbilden saknas himlens ljus i alla skuggor och hela banan blir mörk (Fredriks bilder 30 december).
  function aterskapa() { omgivning(); if (ritaGraskarta) try { ritaGraskarta(); } catch (e) { console.warn('gräskartan', e); } }
  return { scen, K, vaning, dorrar, aterskapa, kikare: kikfil, basklipp, smafagel, lastbil, motorcykel, vagbom, forrad: { x: 0, y: 0, z: 0, satt() {} }, himmel, ljus, natur: null, gras, fjarran, omr, mal: [], falt, vind, mark, bana, himmelsljus, anslutHimmelsljus, bakning, uppdatera, forSikte, efterSikte, forvarm, bytOmrade() {}, visaFormer, gallra(kamera) { if (gras) gras.gallra(kamera); }, get omrade() { return 'a'; },
    plats: { start: hitta(A), grans: S ? S.grans : { x0: G.x0 + 0.6, x1: G.x1 - 0.6, z0: G.z0 + 0.6, z1: G.z1 - 0.6 } },
    bryn: mark.bryn(bana.vatten), duell: { platser, start: { vard: hitta(A), gast: hitta(B) } }, skyddsplatser: medGomstallen(a ? torra(data.skydd, mark) : data.skydd || null, bana.gomstallen, mark.hojd),
    karta: { vagar: ytor.vagar || [], placering: bana.placering || [], ytor, platser: ((namn === bana.platsnamn && Array.isArray(bana.karttext) ? bana.karttext : info.karttext) || []).map(([n, x, z]) => ({ namn: n, x, z, omrade: 'a' })), omraden: { a: { x0: G.x0 - 4, x1: G.x1 + 4, z0: G.z0 - 4, z1: (S ? S.grans.z1 : G.z1) + 4 } } },
    info: { modeller: falt.antal, medSlut: medSlut.length, former: K.former.length, bilder: bilder.size, ytor: Object.keys(material).length, get himmelsljus() { return himmelsljus.klar ? (anslutet ? 'på' : 'läst') : 'saknas'; } } };
}
