// Panorama 12 – motståndarna: tyska skyttar med Kar98k.
// Kroppen rörs av färdiga klipp (se klippkarta.js). Armarna räknas ut i stället: geväret ställs dit soldaten bär eller
// siktar, och sedan läggs båda händerna på geväret (tvåledad IK). Därför sitter greppet i alla ställningar.
const SIDPAR = Object.freeze(['h', 'v']);
import { SPARLJUS } from './sparljus.js';
import { I } from './installningar.js';
import { hojd as mark, normal as marknormal, vattendjup, vadfart, LIGGDJUP } from './mark.js';
import { FIENDER } from './karta.js';
import { KLIPP, HORNVARIANTER, KLIPPFART, FRYS, BEN, GEVAR98, KIND, TRAFFYTOR, EN_GANG, DYK, FALLPLATS, FALLJUD, FALLSTART, RAS, FONSTERKLIPP } from './klippkarta.js';
import { traffskada, traffRaknas, sartak } from './traffregler.js';
import { motStracka, kroppstraff } from './traffyta.js';
import { skapaBlod } from './blod.js';
import { mergeGeometries } from './vendor/BufferGeometryUtils.js';
import { FALL, FALLKLIPP, valjFall, fallstart, marklut, sarzon, froslump } from './fallen.js';
import { stegaVag, stodhojd, STODNARA, kvarAvVagen, vidVagg, VAGGSTEG, INSTEG, inISkydd, SPRANGSTEG, sprangfart, bromsfart } from './gangnat.js';
import { vidSidan } from './gomlage.js';
import { SARAD } from './sarad.js';
import { skapaForband } from './forband.js';
import { SLUTSCEN } from './slutscen.js';
import { MUROVER, overfram, overhojd, overmark, overlyft, overfall } from './murover.js';
import { FIENDEKAST } from './fiendekast.js';
import { nyInriktning, stegaInriktning, egetSkott, lardeAvSkott, riktfel, varningssida, grundfel } from './inriktning.js';
import { skapaBlobbskuggor } from './bana/ljus.js';
import { HJALM, skapaHjalmar } from './hjalm.js';
import { SOLDATNIVA, valjNiva, greppglid, GLID, FLACK } from './soldatniva.js';
import { skapaLag, malAvSpelare, malAvSoldat, HUVUDRADIE } from './lag.js';
import { SOLDATVAPEN, GEVARSTAKT, HOFTLAGE, skurtakt, figurvapen } from './soldatvapen.js';
import { LADDVAG, BULTVAG, stegILista, laddblick } from './laddrorelse.js';
import { GRUPPER } from './ljudkarta.js';
import { stegaHornplats, hornSkjuter } from './hornplats.js';
import { HORNFIGUR, nyttHorn, foljHorn, hornklipp, harHornklipp, skjuterVid, hogerAxel, hornDel, kasthand, huvudflytt, delaFlytt, knaplats } from './hornfigur.js';

const OGA = { sta: 1.6, kna: 1.08, ligg: 0.34 };
// Övningsdockor på testbanan: står, knäar och ligger. De skjuter inte och reser sig igen efter en stund.
const DOCKOR = [{ x: 352.2, z: -52, stallning: 'sta' }, { x: 354.4, z: -52, stallning: 'kna' }, { x: 357.4, z: -52, stallning: 'ligg' }];
const SYNVIDD = { sta: 150, kna: 110, ligg: 62 };          // hur långt bort spelaren kan upptäckas (m), efter spelarens ställning
const HOFT = { x: -0.07, y: -0.2, z: 0.03 };               // kolvens plats i höftställningen, räknat från höger axel (figurens vänster, upp, framåt, m)
const BLAD = { sta: 0.55, kna: 0.42, ligg: 0.1 };          // hur mycket kroppen vrids åt höger i skjutställning (rad)
// Ensamspelet (js/ensam.js) ger soldaten en väg att följa: så fort går han, och med vilket klipp och i vilken ställning.
const GANG = { spring: { fart: 4.3, bas: 'spring', st: 'sta' }, ga: { fart: 1.3, bas: 'ga', st: 'sta' }, huka: { fart: 1.0, bas: 'knaGa', st: 'kna' }, kryp: { fart: KLIPPFART.kryp, bas: 'kryp', st: 'ligg' }, framVagg: { fart: VAGGSTEG.fart, bas: 'ga', st: 'sta' }, inISkydd: { fart: INSTEG.fart, bas: 'knaGa', st: 'kna' }, sprangStart: { fart: SPRANGSTEG.in.fart, bas: 'sprangStart', st: 'kna' }, sprangIn: { fart: SPRANGSTEG.in.fart, bas: 'sprangIn', st: 'kna' }, haltar: { fart: 0, bas: 'ga', st: 'sta' } };      // haltar: sårad, så fort som såret tillåter
const TECKEN = { fram: 'teckenFram', dar: 'teckenDar', halt: 'teckenHalt', pekar: 'pekarRopar' }, RYCK = { sta: 'traffad', kna: 'traffadKna', ligg: 'traffadLigg' }, vinkel = v => Math.atan2(Math.sin(v), Math.cos(v));
const RESA = 0.35;                                        // den som ligger och ska springa eller gå kommer först upp på knä (s)
const SITT = { lar: -1.42, vad: 1.34, fall: 0.6 };            // i lastbilen: så mycket viks höften och knäet, och så långt fram faller den som träffas (rad)
const FOTHOJD = 0.026;                                     // fotledens höjd över marken när soldaten står (m)
// Bakom en mur ligger motspelarens öga lägre eller högre än vanligt (js/stod.js). VANLIG = spelets vanliga ögonhöjd (OGA i js/spelare.js),
// FIGUR = figurens ögonhöjd när han siktar i samma ställning (m). Höften flyttas så att figurens öga hamnar där spelarens är.
const MUR = { vanlig: { sta: 1.66, kna: 1.06 }, figur: { sta: 1.56, kna: 1.03 }, ner: -0.62, upp: 0.42, minst: 0.03, vanta: 0.45, tid: 0.09 };
// Finjusteringen: det som ögat hamnar fel rättas bit för bit, så att figurens öga till slut är där spelarens är (m, s). liggBak = så långt
// bakom hörnet han ligger innan han lutar sig ut, så att pipan inte sticker fram.
const FINJUST = { mest: 0.2, tid: 0.12, liggBak: 0.62 };
// Liggande är figurens öga så här långt framför sin punkt och åt höger om den (m, uppmätt). Spelarens egen kamera är i punkten. Därför flyttas
// en motspelare som ligger lika långt bakåt: annars stack huvudet ut genom väggen, häcken eller busken som hen låg bakom.
const LIGGFRAM = { fram: 0.655, hoger: 0.095, tid: 0.3, sank: 0.2 };      // sank: så mycket sänks överkroppen (radianer). Klippets öga är 11 cm för högt
// När någon lägger sig eller reser sig går knäna genom marken mitt i övergången, som mest 23 cm. Då lyfts kroppen så mycket som fattas (hallKnanOvanMark).
// Så länge efter ett byte av ställning gäller det (s), så lågt får knäleden vara (m över marken, på knä är den på 0), och så fort lyfts och sänks kroppen (m/s).
const KNALYFT = { tid: 0.9, lagst: -0.01, upp: 3, ner: 0.7 };
const GRANATHAND = { fran: 0.28, till: 0.63, ut: 0.035 };                              // granaten syns i handen mellan de här tiderna i klippet hornKast (s), och så långt ut från handflatan sitter den (m)
const mjukt = v => v * v * (3 - 2 * v);
// En träff knuffar kroppen åt kulans håll: luta och vrid = så mycket (rad), sank = så mycket sjunker höften när benet viker sig (m), slut = sedan är det över (s).
const KNUFF = { luta: 0.34, vrid: 0.3, sank: 0.34, slut: 0.95, avst: 130 };      // sank: så djupt viker sig knäna när benet träffas (m)
// Träffad i magen: han viker sig framåt och håller för såret med vänster hand. in, ut = tiden dit och tillbaka, kvar = så länge han är nere (s), luta = radianer.
const MAGE = { in: 0.22, kvar: 0.75, ut: 0.6, luta: 0.72, dod: 0.5, doTid: 1.1 };                 // avst: blodet i luften och på marken görs inte längre bort än så från spelaren (m)
// En motspelare som nyss har börjat om är skyddad en stund och blinkar, så att man ser att skotten inte räknas. Bara figurer som visas över nätet (styrd):
// de egna kamraterna är också skyddade medan man väntar på motspelaren, men de ska inte blinka.
export const blinkarBort = (s, t) => !!s.styrd && !!s.skyddad && s.lever && Math.floor(t * 5) % 2 === 1;
// gltf = de tyska soldaterna.  amerikaner = filen med usa_a_lod0 och uppåt.  soldatvapen = modeller/soldatvapen.glb (js/soldatvapen.js).
// De två sista får saknas: då bär alla tyska uniformer och de vapen som finns.
export function skapaSoldater(THREE, { scen, K, spelare, gltf, gevar, kulspruta = null, amerikaner = null, soldatvapen = null, extraKlipp = null, fonsterKlipp = null, hornKlipp = null, laddDelar = null, fx, ljud, vid = () => {}, fiender = true }) {
  const hojd = K.vaning ? K.vaning.bottenhojd : mark;                    // vid och i ett hus med golv: stegen och golvet, inte marken under
  const V = THREE.Vector3, Q = THREE.Quaternion, M4 = THREE.Matrix4, P = spelare.P, UPP = new V(0, 1, 0), XAX = new V(1, 0, 0), ZAX = new V(0, 0, 1);
  const a = new V(), b = new V(), c = new V(), d = new V(), e = new V(), f = new V(), n = new V(), p0 = new V(), p1 = new V(), pB = new V(), pS = new V(), skala = new V(), axel = new V();
  const q1 = new Q(), q2 = new Q(), q3 = new Q(), q4 = new Q(), qB = new Q(), qS = new Q(), qKropp = new Q(), qKant = new Q().setFromAxisAngle(ZAX, -0.07), m1 = new M4(), m2 = new M4(), RS = { t: 0, d: 0 };
  const KOLV = new V(...GEVAR98.kolv), MYN = new V(...GEVAR98.mynning);
  const LADDKLIPP = { vapen: { garand: 'laddaGarand' }, tona: 0.15, in: 0.25, ut: 0.3 };      // vilka vapen som har klipp, och hur mjukt de tonas in och ut (s)
  const lista = [], nrm = { x: 0, y: 1, z: 0 };
  const flackar = skapaBlobbskuggor(THREE, 48, FLACK.styrka); flackar.mesh.renderOrder = -1; scen.add(flackar.mesh); const blod = skapaBlod(THREE, { scen, K, hojd, fx }); const hjalmar = skapaHjalmar(THREE, { scen, hojd }); let tid = 0;        // ritas före rök och annat genomskinligt

  // Slår ihop delar till en enda del med färgerna i hörnen: en ritning i stället för många. platt = gör om till vanliga hörn (utan leder).
  const LAS = ['getX', 'getY', 'getZ', 'getW'];
  const PLATT = (g, namn) => { const ut = new THREE.BufferGeometry(), n = g.attributes.position.count; for (const nm of namn) { const k = g.attributes[nm]; if (!k) continue; const heltal = nm === 'skinIndex', arr = heltal ? new Uint16Array(n * k.itemSize) : new Float32Array(n * k.itemSize); for (let i = 0; i < n; i++) for (let j = 0; j < k.itemSize; j++) arr[i * k.itemSize + j] = k[LAS[j]](i); ut.setAttribute(nm, new THREE.BufferAttribute(arr, k.itemSize)); } const ix = g.index ? Array.from(g.index.array) : Array.from({ length: n }, (_, i) => i); ut.setIndex(ix); return ut; };
  const farga = (g, farg) => { const n = g.attributes.position.count, arr = new Float32Array(n * 3); for (let i = 0; i < n; i++) { arr[i * 3] = farg.r; arr[i * 3 + 1] = farg.g; arr[i * 3 + 2] = farg.b; } g.setAttribute('color', new THREE.BufferAttribute(arr, 3)); return g; };

  // ---------- geväret som en vanlig modell (inga leder behövs) ----------
  gevar.scene.updateMatrixWorld(true); const gDelar = [];
  gevar.scene.traverse(o => { if (!o.isMesh) return; const g = PLATT(o.geometry, ['position', 'normal']); g.applyMatrix4(o.isSkinnedMesh ? m1.multiplyMatrices(o.skeleton.bones[0].matrixWorld, o.skeleton.boneInverses[0]) : o.matrixWorld); gDelar.push(farga(g, o.material.color)); });
  const gevarMall = new THREE.Mesh(mergeGeometries(gDelar, false), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.25, envMapIntensity: 0.5 })); gevarMall.castShadow = true;

  // Kulsprutan till skytten i nästet: samma grepp som geväret, så modellen skjuts så att pistolgreppet hamnar i handen.
  let kspMall = null; const KSP_MYN = new V(-0.013, 0.168, -0.86);
  if (kulspruta) { kulspruta.scene.updateMatrixWorld(true); const dl = []; kulspruta.scene.traverse(o => { if (!o.isMesh) return; const g = PLATT(o.geometry, ['position', 'normal']); g.applyMatrix4(o.isSkinnedMesh ? m1.multiplyMatrices(o.skeleton.bones[0].matrixWorld, o.skeleton.boneInverses[0]) : o.matrixWorld); g.translate(-0.0325 - 0.013, 0.021, 0.02); dl.push(farga(g, o.material.color)); }); kspMall = new THREE.Mesh(mergeGeometries(dl, false), gevarMall.material); kspMall.castShadow = true; }

  // ---------- vapnen: en mall för varje vapen (js/soldatvapen.js) ----------
  // geo = [nära, håll, nära med benstödet nere, håll med benstödet nere]. Saknas de lätta vapnen gäller geväret och kulsprutan ovan.
  const VM = { gevar: { namn: 'gevar', geo: [gevarMall.geometry], mat: gevarMall.material, myn: MYN, kolv: KOLV, oga: null, G: GEVAR98, ljud: 'skott_kar98k', bult: true } };
  if (kspMall) VM.ksp = { ...VM.gevar, namn: 'ksp', geo: [kspMall.geometry], myn: KSP_MYN, ljud: 'skott_mg42', bult: false, ksp: true, hoft: true, kadens: SOLDATVAPEN.mg42.kadens };
  if (soldatvapen) {
    soldatvapen.scene.updateMatrixWorld(true); const del = {}; let mat = null;
    soldatvapen.scene.traverse(o => { if (!o.isMesh) return; const g = PLATT(o.geometry, ['position', 'normal', 'uv']); g.applyMatrix4(o.matrixWorld); del[o.name] = g; mat = mat || o.material; }); if (mat) mat.envMapIntensity = 0.6;
    for (const [namn, v] of Object.entries(SOLDATVAPEN)) {
      const m = v.modell || namn; if (!del[m + '_nara']) continue; const bygg = (niva, ben) => { const l = [del[m + '_' + niva] || del[m + '_nara'], v.sikte && del[`${m}_sikte_${niva}`], del[`${m}_magasin_${niva}`], del[`${m}_benstod_${ben}_${niva}`]].filter(Boolean); return l.length > 1 ? mergeGeometries(l, false) : l[0]; };
      VM[namn] = { ...v, namn, mat, geo: v.benstod ? [bygg('nara', 'upp'), bygg('hall', 'upp'), bygg('nara', 'ner'), bygg('hall', 'ner')] : [bygg('nara'), bygg('hall')], myn: new V(...v.mynning), kolv: new V(...v.kolv), oga: new V(...v.oga), G: v, ljud: GRUPPER[v.ljud] ? v.ljud : v.reserv };
    }
    if (VM.kar98k) VM.gevar = VM.kar98k; if (VM.mg42) VM.ksp = VM.mg42;          // också de andra soldaterna får de nya
  }
  const vapenAv = def => VM[def.vapen] || (def.ksp || (SOLDATVAPEN[def.vapen] || {}).ksp ? VM.ksp : null) || VM.gevar;
  // Vapnet som ligger närmast på marken eller golvet, från en som har fallit och som ingen redan har tagit.
  function vapenVid(x, y, z, r = 1.3) { let b = null, bd = r; for (const s of lista) { if (s.lever || s.vapenTaget || s.dodT < 0.7 || !s.vap || !s.gevar.visible) continue; const g = s.gevar.position, d = Math.min(Math.hypot(g.x - x, g.z - z), Math.hypot(s.x - x, s.z - z)); if (d < bd && Math.abs(g.y - y) < 0.9) { bd = d; b = s; } } return b && { soldat: b, vapen: b.vap.namn }; }
  function bytVapen(s, vap) { s.kpist = !!vap.kpist; if (s.vap === vap) return; s.vap = vap; s.vapNiva = 0; s.gevar.geometry = vap.geo[0]; s.gevar.material = vap.mat; }

  // ---------- soldaterna: varianter i tre nivåer. Alla i en familj (tysk, usa) delar skelett, klipp och de tre bilderna (färg, yta, normal) ----------
  // Näten heter tysk_a_lod0 … tysk_d_lod2, och usa_a_lod0 …. Färgtonen per hörn i filen gångras med färgbilden, så att varianterna skiljer sig i färg.
  const FAM = {}, IDM = new M4();
  function laddaFamilj(namn, fil) {
    fil.scene.updateMatrixWorld(true); const F = { namn, kroppar: {}, knuten: {}, kikhand: {}, vila: {}, Mbar: new Map(), klipp: {} }, re = new RegExp('^' + namn + '_([a-z])_lod(\\d)$'); let mall = null;
    fil.scene.traverse(o => { if (!o.isSkinnedMesh) return; const m = re.exec(o.name); if (!m) return; (F.kroppar[m[1]] || (F.kroppar[m[1]] = []))[+m[2]] = { geo: o.geometry, mat: o.material }; mall = mall || o.skeleton; });
    F.varianter = SOLDATNIVA.varianter.filter(v => F.kroppar[v] && F.kroppar[v][0]); if (!F.varianter.length) return null;
    F.benNamn = mall.bones.map(bn => bn.name); F.bindInv = mall.boneInverses;
    for (const l of Object.values(F.kroppar)) for (const k of l) if (k) { k.mat.vertexColors = !!k.geo.attributes.color; k.mat.envMapIntensity = 0.45; blod.gor(k.mat); k.geo.boundingSphere = new THREE.Sphere(new V(0, 0.9, 0), 2.8); }
    F.benMall = fil.scene.clone(true); { const bort = []; F.benMall.traverse(o => { if (o.isMesh) bort.push(o); }); for (const o of bort) o.parent.remove(o); }
    // klippen: fingrarna styrs inte av klipp, händerna är alltid knutna om geväret (utom vänster hand i handtecknen). Saknas ett klipp i filen tas det ur den tyska.
    for (const [vad, onskan] of [...Object.entries(KLIPP), ...Object.entries(HORNVARIANTER)]) { const k = onskan.map(nm => (fil.animations || []).find(x => x.name === nm) || gltf.animations.find(x => x.name === nm) || (extraKlipp ? extraKlipp.animations : []).find(x => x.name === nm) || ((fonsterKlipp && fonsterKlipp[namn] || {}).animations || []).find(x => x.name === nm) || ((hornKlipp && hornKlipp[namn] || {}).animations || []).find(x => x.name === nm)).find(Boolean); if (!k || (namn !== 'usa' && vad.startsWith('sar'))) continue; const kk = k.clone(); kk.tracks = kk.tracks.filter(tr => !BEN.allaFingrar.test(tr.name) || vad.startsWith('sar') || ((vad.startsWith('tecken') || vad === 'murOver') && /_l\./.test(tr.name)) || (vad === 'murGranat' && /_r\./.test(tr.name)) || vad.startsWith('slut') || vad.startsWith('fonster') || vad.startsWith('horn') || vad.startsWith('ladda') || vad.startsWith('bil') || vad === 'barLada' || vad === 'pekarRopar'); F.klipp[vad] = kk; }
    return FAM[namn] = F;
  }
  if (!laddaFamilj('tysk', gltf)) throw new Error('soldatfilen saknar näten tysk_a_lod0 och uppåt');
  if (amerikaner) laddaFamilj('usa', amerikaner);

  // ---------- greppen i gevärets mått ----------
  // Greppen är lika för alla som bär samma vapen, och fingrarnas böjning för alla i en familj. De räknas därför ut en gång (och om igen från provsidan, när ett grepp ställs in).
  const YAX = new V(0, 1, 0), KIKFINGER = [0.5, 0.95, 0.55];
  function byggGrepp() {
    for (const vm of Object.values(VM)) { vm.grepp = {}; for (const [s, g] of [['h', vm.G.greppH], ['v', vm.G.greppV]]) {
      const F = new V(...g.pekar).normalize(), N = new V(...g.handflata); N.addScaledVector(F, -N.dot(F)).normalize();
      vm.grepp[s] = { handled: new V(...g.punkt).addScaledVector(F, -g.bak).addScaledVector(N, -g.ut), Q: new Q().setFromRotationMatrix(new M4().makeBasis(F, N, new V().crossVectors(F, N))) };
    }
      // samma sak för varje punkt på handens väg när han laddar om eller drar slutstycket (js/laddrorelse.js)
      const dz = vm.G.bultz || 0, vag = (l, s) => l && l.map(([t, p, pk, hf]) => { if (!p) return { t, ...vm.grepp[s] }; const F = new V(...pk).normalize(), N = new V(...hf); N.addScaledVector(F, -N.dot(F)).normalize(); return { t, handled: new V(p[0], p[1], p[2] + dz).addScaledVector(F, -0.075).addScaledVector(N, -0.024), Q: new Q().setFromRotationMatrix(new M4().makeBasis(F, N, new V().crossVectors(F, N))) }; });
      const L = LADDVAG[vm.namn] || (vm.ksp ? LADDVAG.mg42 : LADDVAG.kar98k); vm.ladd = { langd: L.langd, h: vag(L.h, 'h'), v: vag(L.v, 'v') }; vm.bultvag = vm.bult ? { langd: BULTVAG.langd, h: vag(BULTVAG.h, 'h') } : null;
    }
    // Varje fingerled böjs kring sin egen axel (benets x), räknat från viloläget. Skelettet är speglat, så böjningen har samma tecken
    // på båda händerna, medan tummens rörelse inåt och vridning byter tecken på höger hand.
    for (const F of Object.values(FAM)) F.benMall.traverse(o => {
      if (o.isBone && BEN.fingrar.test(o.name)) { const [, , led] = BEN.fingrar.exec(o.name); F.kikhand[o.name] = o.quaternion.clone().multiply(new Q().setFromAxisAngle(XAX, -KIKFINGER[led - 1])); }      // händerna om en fältkikare
      if (!o.isBone) return; const mf = BEN.fingrar.exec(o.name), mt = mf ? null : BEN.tumme.exec(o.name); if (!mf && !mt) return;
      const hoger = (mf ? mf[3] : mt[2]) === 'r', g = hoger ? GEVAR98.greppH : GEVAR98.greppV, led = +(mf ? mf[2] : mt[1]), sp = hoger ? -1 : 1, q = o.quaternion.clone();
      if (mf) { const v = g.fingrar[mf[1]]; if (led === 1 && v[3]) q.multiply(q2.setFromAxisAngle(ZAX, -sp * v[3])); q.multiply(q2.setFromAxisAngle(XAX, -v[led - 1])); }
      else if (led === 1) { const r = g.tumme.rot; q.multiply(q2.setFromAxisAngle(ZAX, sp * r[1])).multiply(q2.setFromAxisAngle(XAX, -r[0])).multiply(q2.setFromAxisAngle(YAX, sp * r[2])); }
      else q.multiply(q2.setFromAxisAngle(XAX, -g.tumme.yttre[led - 2]));
      F.knuten[o.name] = q;
    });
  }
  byggGrepp();
  // åt vilket håll armbågen pekar (figurens egna mått: +x är figurens vänster, +z framåt)
  // Åt vilket håll armbågen pekar, i figurens egna mått (x vänster, y upp, z framåt). Höger armbåge hålls ut åt sidan när soldaten står eller
  // knäböjer, som man lärde ut 1944. Pekar den rakt ner blir handleden böjd i mer än rät vinkel om kolvhalsen.
  const POL = { sta: { h: new V(-0.8, -0.45, -0.4).normalize(), v: new V(0.25, -0.95, 0.1).normalize() }, ligg: { h: new V(-0.8, -0.55, 0.1).normalize(), v: new V(0.75, -0.6, 0.1).normalize() } }; POL.kna = POL.sta;

  // mäts en gång per familj, på första soldaten i viloläget
  function matVila(fam, B) {
    for (const s of ['h', 'v']) {
      const [ua, la, ha] = BEN.arm[s].map(nm => B[nm]); ua.getWorldPosition(a); la.getWorldPosition(b); ha.getWorldPosition(c); B[BEN.fingerMitt[s]].getWorldPosition(d);
      const F = d.clone().sub(c).normalize(), N = new V(0, -1, 0); N.addScaledVector(F, -N.dot(F)).normalize();
      fam.vila[s] = { L1: a.distanceTo(b), L2: b.distanceTo(c), Qc: new Q().setFromRotationMatrix(new M4().makeBasis(F, N, new V().crossVectors(F, N))).invert().multiply(ha.getWorldQuaternion(new Q())), hand: ha.quaternion.clone() };
    }
    // en fältkikare som hänger i remmen: mitt på bröstet, linserna nedåt
    { const br = B.spine_03, p = B[BEN.huvud].getWorldPosition(new V()); p.y -= 0.27; p.z += 0.19; fam.hang = { p: br.worldToLocal(p), q: br.getWorldQuaternion(new Q()).invert().multiply(new Q().setFromRotationMatrix(new M4().makeBasis(new V(1, 0, 0), new V(0, 0, 1), new V(0, -1, 0)))) }; }
    // bärläget: geväret snett över bröstet med pipan upp åt vänster. Sparas i bröstbenets mått så att det följer kroppen.
    const dB = new V(0.62, 0.62, 0.3).normalize(), zr = dB.clone().negate(), xr = new V().crossVectors(UPP, zr).normalize(), yr = new V().crossVectors(zr, xr), qb = new Q().setFromRotationMatrix(new M4().makeBasis(xr, yr, zr));
    for (const vm of Object.values(VM)) { const pb = new V(-0.16, 1.02, 0.2).sub(new V(...vm.G.greppH.punkt).applyQuaternion(qb)); fam.Mbar.set(vm, new M4().copy(B[BEN.brost].matrixWorld).invert().multiply(new M4().compose(pb, qb, new V(1, 1, 1)))); }
  }
  function knytHander(fam, B) { for (const nm in fam.knuten) if (B[nm]) B[nm].quaternion.copy(fam.knuten[nm]); }

  // Vilken kropp? def.figur = 'usa_b' eller 'tysk_c'. Annars: egna sidan i ett lag är amerikaner om de finns, alla andra tyskar.
  const familjAv = def => FAM[String(def.figur || '').split('_')[0]] || (def.sida === 0 && FAM.usa) || FAM.tysk, variantAv = (F, def) => { const v = String(def.figur || '').split('_')[1]; return F.kroppar[v] ? v : null; };
  function skapa(def, i, omrade, passiv) {
    const F = familjAv(def), modell = F.benMall.clone(true), rot = new THREE.Group(); rot.rotation.order = 'YXZ'; rot.add(modell); scen.add(rot); rot.updateMatrixWorld(true);
    const B = {}; modell.traverse(o => { if (o.isBone) B[o.name] = o; });
    // samma skelett till soldatens tre nivåer: bara en av dem ritas åt gången (valjNivaer)
    const variant = variantAv(F, def) || F.varianter[i % F.varianter.length], skelett = new THREE.Skeleton(F.benNamn.map(nm => B[nm]), F.bindInv), nivaer = [];
    for (const k of F.kroppar[variant]) { if (!k) continue; const kr = new THREE.SkinnedMesh(k.geo, k.mat); kr.castShadow = true; kr.receiveShadow = false; kr.visible = !nivaer.length; kr.bind(skelett, IDM); kr.boundingSphere = new THREE.Sphere(new V(0, 0.9, 0), 2.8); rot.add(kr); nivaer.push(kr); }      // sfären rymmer också liggande och fallna
    if (!F.vila.h) matVila(F, B);
    knytHander(F, B);
    const sk = SOLDATNIVA.skala[0] + (i * 0.6180339887 % 1) * (SOLDATNIVA.skala[1] - SOLDATNIVA.skala[0]); rot.scale.setScalar(sk); rot.updateMatrixWorld(true);       // efter mätningen, som görs i full storlek
    const mixer = new THREE.AnimationMixer(modell), akt = {};
    // en rörelse kopplas till skelettet (70 spår) först när den behövs. Fråga s.F.klipp om den finns, inte s.akt
    for (const vad in F.klipp) Object.defineProperty(akt, vad, { enumerable: true, configurable: true, get() { const k = mixer.clipAction(F.klipp[vad]); if (EN_GANG.has(vad)) { k.setLoop(THREE.LoopOnce, 1); k.clampWhenFinished = true; } Object.defineProperty(akt, vad, { value: k, enumerable: true }); return k; } });
    const vap = vapenAv(def), g = new THREE.Mesh(vap.geo[0], vap.mat); g.castShadow = true; scen.add(g);
    const linjer = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(22 * 3), 3)), new THREE.LineBasicMaterial({ color: 0xff3df0, depthTest: false, fog: false, toneMapped: false })); linjer.frustumCulled = false; linjer.visible = false; linjer.renderOrder = 30; scen.add(linjer);
    const s = { sk0: sk, prop: modell.getObjectByName(FONSTERKLIPP.led), fk: null, fkV: 0, fkW: null, gom: null, gomF: null, gomV: 0, gomD: 0, gomX: 0, gomZ: 0, gomR: 0, hm: null, hn: null, hnW: null, hnK: 0, hnF: 0, hnH: 0, hnOga: new V(), hnKlipp: false, tvist: 0, ogaIn: 0, ogaD: 0, ogaT: 0, just: new V(), dold: false, i, F, vap, vapNiva: 0, ilag: false, def, omrade, passiv, rot, modell, B, mixer, akt, gevar: g, linjer, variant, sk, nivaer, niva: [-1, -1], visad: 0, glid: 0, gp: new V(), gq: new Q(), sd: new V(0, 0, 1), sedd: new V(), fp0: new V(), fp1: new V(), fq0: new Q(), fq1: new Q(),
      arm: { h: BEN.arm.h.map(nm => B[nm]), v: BEN.arm.v.map(nm => B[nm]) },
      // leder som spelet ställer om för hand efter klippet (hals, huvud, armar), och klippets eget värde för var och en
      egnaBen: [B[BEN.hals], B[BEN.huvud], ...BEN.arm.h.map(nm => B[nm]), ...BEN.arm.v.map(nm => B[nm]), B[BEN.hoft.h], B[BEN.hoft.v], B[BEN.fot.h], B[BEN.fot.v], B.spine_01, B.spine_02, B[BEN.kna.h], B[BEN.kna.v]], fotter: [B[BEN.fot.h], B[BEN.fot.v], B[BEN.backen]], fotP: [new V(), new V(), new V()], klippQ: [], klippKand: false, toner: [], tonT: 1, tonTid: 1,
      tp: { huvud: new V(), hals: new V(), backen: new V(), hoftH: new V(), hoftV: new V(), knaH: new V(), knaV: new V(), fotH: new V(), fotV: new V(), hk: new V(), axelH: new V(), axelV: new V(), armbH: new V(), armbV: new V(), handH: new V(), handV: new V() } };
    aterstall(s); return s;
  }
  function aterstall(s) {
    const D = s.def; Object.assign(s, { x: D.x, z: D.z, golv: D.golv, y: D.golv ?? hojd(D.x, D.z), riktning: D.riktning ?? Math.PI, malR: D.riktning ?? Math.PI, stallning: D.stallning || 'sta', lage: D.uppgift === 'patrull' ? 'patrull' : 'vakt',
      halsa: 100, lever: true, klar: false, sikt: 0, ik: 1, upptackt: 0, larm: false, vaksam: 0, serNu: false, osedd: 0, tank: Math.random() * 0.3, nastaSkott: 0, rekyl: 0, bult: -1, dodT: 0, dodLangd: 1, vag: 0, paus: 0, forstaSkott: true, kroppsvinkel: 0, rorSig: false, hopp: s.i % 3, sparat: 0, knaOm: -1, skur: 0, bas: null, laddT: -1, bultT: -1, laddV: 0, laddade: false, kurar: false, kuraV: 0, sidled: 0, dyk: -1, dykO: null, tecken: null, vinka: null, friV: 0, fallM: null, fk: null, fkV: 0, hm: null, hn: null, hnK: 0, hnF: 0, hnH: 0, hnKlipp: false, tvist: 0, ogaIn: 0, ogaD: 0, gom: null, gomF: null, gomV: 0, gomD: 0, gomX: 0, gomZ: 0, gomR: 0, dold: false, skyddad: false, klattrar: null, kastar: null, friH: 0, fallH: 0, aker: null, forbunden: 0, bar: false, utanK: 0, inr: nyInriktning() }); if (s.ladNat) s.ladNat.visible = false; if (s.kikNat) s.kikNat.visible = false; if (s.kikF) { kikfingrar(s, 0, 0); s.kikF = null; } Object.assign(s, { kikar: null, kikV: 0, kikSank: false, kikHang: null, lutat: null, lutP: null }); renSoldat(s); s.just.set(0, 0, 0); s.rot.scale.setScalar(s.sk = s.sk0);
    if (s.passiv || s.stallning === 'ligg') s.sikt = 1;
    s.mixer.stopAllAction(); s.klippKand = false; s.mixer.timeScale = 1; bytBas(s, s.stallning, 0); s.rot.visible = s.gevar.visible = true; s.sedd.set(s.x + Math.sin(s.riktning) * 40, s.y, s.z - Math.cos(s.riktning) * 40);
  }
  function bytBas(s, namn, tid = 0.3) {
    if (s.laddKl) { namn = s.laddKl; tid = Math.min(tid, LADDKLIPP.tona); }      // hela kroppen laddar om med ett eget klipp (stegaLaddklipp)
    if (s.bas === namn || !s.F.klipp[namn]) return; const ny = s.akt[namn], syns = !EN_GANG.has(namn) && s.toner.some(q => q.a === ny && q.v > 0.02); if (!syns) ny.reset(); ny.setEffectiveTimeScale(1);
    if (FRYS[namn] !== undefined) { ny.time = ny.getClip().duration * FRYS[namn]; ny.setEffectiveTimeScale(0); } else if ((namn === 'sta' || namn.startsWith('bilS') || namn === 'bilForare') && !syns) ny.time = (s.i * 0.37 % 1) * ny.getClip().duration;
    ny.play(); tona(s, ny, s.bas && s.akt[s.bas] ? tid : 0, syns); s.bas = namn;
  }
  // Tonar över till en rörelse. Varje rörelse tonas från den vikt den har just då, och summan är alltid ett. Three.js egen övertoning börjar alltid om från
  // noll och ett: när ett byte avbröt ett annat hoppade kroppen (huvudet 41 cm på en bild vid ett hushörn). s.toner = rörelserna som syns, den nya sist.
  // syns = den nya rörelsen är redan på väg ut och fortsätter där den är. Annars börjar den om, och de andra delar på hela vikten.
  function tona(s, ny, tid, syns = false) {
    const T = s.toner, i = T.findIndex(q => q.a === ny), v = i >= 0 && syns ? T[i].v : 0; if (i >= 0) T.splice(i, 1); let sum = v; for (const q of T) sum += q.v;
    if (tid <= 0 || sum < 1e-4) { for (const q of T) q.a.stop(); T.length = 0; T.push({ a: ny, v: 1, v0: 1 }); s.tonT = s.tonTid = 1; ny.setEffectiveWeight(1); return; }
    for (const q of T) q.v0 = q.v /= sum; T.push({ a: ny, v: v / sum, v0: v / sum }); s.tonT = 0; s.tonTid = tid; for (const q of T) q.a.setEffectiveWeight(q.v);
  }
  function stegaToner(s, dt) {
    const T = s.toner, n = T.length - 1; if (n < 1) return; s.tonT += dt; const p = Math.min(1, s.tonT / s.tonTid);
    for (let j = 0; j <= n; j++) { const q = T[j]; q.v = j === n ? q.v0 + (1 - q.v0) * p : q.v0 * (1 - p); if (p < 1 || j === n) q.a.setEffectiveWeight(q.v); else q.a.stop(); } if (p >= 1) T.splice(0, n);
  }

  // ---------- hjälp: stråle mot sträcka, vrida ben ----------
  const IDENT = new Q();
  // vrid ett ben i världen med qd (vikt 0–1) och räkna om det till benets egna mått
  function vridVarld(bn, qd, vikt = 1) { if (vikt < 1) qd = q4.copy(IDENT).slerp(qd, vikt); bn.getWorldQuaternion(q2); q2.premultiply(qd); bn.parent.getWorldQuaternion(q3); bn.quaternion.copy(q3.invert().multiply(q2)); bn.updateMatrixWorld(true); }

  // ---------- armarna: axel → armbåge → handled mot en punkt på geväret ----------
  // Handen på väg mellan greppet, slutstycket och bältet. Ger null när den bara ska hålla i vapnet.
  const VAGG = { handled: new V(), Q: new Q() }, VAGS = {};
  function handensVag(s, sida) {
    const l = s.laddT >= 0 ? s.vap.ladd[sida] : s.bultT >= 0 && s.vap.bultvag ? s.vap.bultvag[sida] : null; if (!l) return null;
    const { i, u } = stegILista(l, s.laddT >= 0 ? s.laddT : s.bultT, VAGS); VAGG.handled.lerpVectors(l[i].handled, l[i + 1].handled, u); VAGG.Q.slerpQuaternions(l[i].Q, l[i + 1].Q, u); return VAGG;
  }
  // Klockorna för de två rörelserna. s.laddar sätts av regin (js/grupp.js, js/fonster.js, js/nat/gruppnat.js), slutstycket börjar vid skottet.
  function stegaHander(s, dt) {
    if (s.laddT >= 0) { s.laddT += dt * s.vap.ladd.langd / (s.laddTid || s.vap.ladd.langd); if (s.laddT >= s.vap.ladd.langd) s.laddT = -1; } else if (s.laddar && !s.laddade) { s.laddT = 0; s.bultT = -1; } s.laddade = !!s.laddar;
    if (s.bultT >= 0 && (s.bultT += dt) >= BULTVAG.langd) s.bultT = -1; s.laddV = laddblick(s.laddT, s.vap.ladd.langd); s.kuraV = Math.max(0, Math.min(1, (s.kuraV || 0) + (s.bas === 'kura' ? dt : -dt) * 3.4));
  }
  // Omladdning med hela kroppen: finns ett klipp för vapnet och ställningen spelas det i stället för den uträknade handrörelsen. Leden Prop_R bär
  // geväret och händerna följer klippet. laddK = 0–1, hur mycket av klippet som gäller. Vid ett fönster, ett hörn eller i rörelse används den vanliga.
  function stegaLaddklipp(s, dt) {
    const namn = s.laddT >= 0 && LADDKLIPP.vapen[s.vap.namn] ? LADDKLIPP.vapen[s.vap.namn] + { sta: 'Sta', kna: 'Kna', ligg: 'Ligg' }[s.stallning] : null, hindrad = s.rorSig || s.fart > 0.1 || s.fk || s.hn || s.fkV > 0 || s.hnK > 0;
    if (s.laddT < 0) s.laddStopp = false; else s.laddStopp = hindrad || (s.laddStopp && s.laddT > 0.9);      // stannar han tidigt i omladdningen hinner klippet med
    const kl = namn && !s.laddStopp && s.prop && s.F.klipp[namn] ? namn : null; if (kl !== s.laddKl) { s.laddKl = kl; if (kl) bytBas(s, kl, LADDKLIPP.tona); }
    const L = s.vap.ladd.langd, mal = kl ? Math.max(0, Math.min(1, (s.laddT - LADDKLIPP.tona) / LADDKLIPP.in, (L - s.laddT) / LADDKLIPP.ut)) : 0; s.laddK = kl ? mjukt(mal) : Math.max(0, (s.laddK || 0) - dt / 0.15);
    if (kl) { const ak = s.akt[kl]; ak.setEffectiveTimeScale(0); ak.time = Math.min(ak.getClip().duration, s.laddT / L * ak.getClip().duration); }
    if (s.laddK > 0) s.laddV *= 1 - s.laddK; const d = s.laddDel;
    if (kl && laddDelar && s.visad <= 1 && !d) { const g = laddDelar.scene.clone(true); g.rotation.y = Math.PI; const b = g.getObjectByName('Garand_Bolt'); if (b) b.visible = false; s.gevar.add(g); s.laddDel = { g, mixer: new THREE.AnimationMixer(g), a: {} }; }
    if (d) { const n = kl && 'N44_C03_Garand_' + kl.replace('laddaGarand', '') + '_Parts', k = n && laddDelar.animations.find(q => q.name === n); d.g.visible = !!k && s.laddK > 0.5; if (k) { if (d.nu !== n) { d.mixer.stopAllAction(); d.nu = n; d.mixer.clipAction(k).play(); } d.mixer.setTime(Math.min(k.duration - 0.001, s.laddT / L * k.duration)); } }
  }
  function laddGevar(s) { s.prop.matrixWorld.decompose(FP, FQ, skala); s.gp.lerp(FP, s.laddK); s.gq.slerp(FQ, s.laddK); s.gevar.position.copy(s.gp); s.gevar.quaternion.copy(s.gq); }
  // I lastbilen och på väg ner ur den följer geväret klippets led, och händerna sitter som i klippet. Efteråt går det mjukt över till bärläget.
  function stegaBil(s, dt) { const pa = !!(s.aker && s.aker.klipp); if (pa) s.bilK = 1; else if (s.bilK > 0) s.sarG = null; if (pa && s.aker.gevar && s.sarG) s.sarG.k = Math.min(1, s.sarG.k + dt / 0.5); if (!pa && s.bilK > 0) s.bilK = Math.max(0, s.bilK - dt / 0.32); return s.bilK > 0 ? mjukt(s.bilK) : 0; }
  function bilGevar(s, k) {
    s.rot.matrixWorld.decompose(FR0, FRQ, skala); if (!s.bilP) { s.bilP = new V(); s.bilQ = new Q(); }
    if (s.aker && s.aker.klipp) { s.prop.matrixWorld.decompose(FP, FQ, skala); if (s.bas === 'slutGer' || s.bas === 'slutUppe') laggNer(s); else if (s.aker.gevar) kroppsgevar(s, s.aker.gevar); FRQ.invert(); s.bilP.copy(FP).sub(FR0).applyQuaternion(FRQ); s.bilQ.copy(FRQ).multiply(FQ); } else { FP.copy(s.bilP).applyQuaternion(FRQ).add(FR0); FQ.copy(FRQ).multiply(s.bilQ); }
    s.gp.lerp(FP, k); s.gq.slerp(FQ, k); s.gevar.position.copy(s.gp); s.gevar.quaternion.copy(s.gq);
  }
  const FR0 = new V(), FRQ = new Q();
  // Medan någon är sårad (js/sarad.js) bärs geväret på kroppen: på hjälparens rygg, och på den sårades bröst. Det glider dit från händerna på en halv sekund.
  // När han sitter mot muren ligger det på marken vid hans högra sida (mark), och när han tar det följer det handen (hand).
  // Måtten räknas från mitten mellan axlarna: ut = framåt från bröstet, upp = längs ryggraden, sida = mot vänster axel (m), luta = hur snett pipan pekar (rad), flat = vilken sida av geväret som ligger mot kroppen.
  const SARGEVAR = { rygg: { ut: -0.2, upp: -0.16, sida: 0, luta: 0.62, flat: -1 }, brost: { ut: 0.15, upp: -0.3, sida: 0.03, luta: -0.2, flat: 1 }, mark: { p: new V(-0.57, 0.0375, 0.405), q: new Q().setFromEuler(new THREE.Euler(0, Math.PI, -Math.PI / 2, 'ZYX')) }, hand: { p: new V(), q: new Q() } }, SX = new V(), UX = new V(), FX = new V(), sM = new M4(), s0 = new M4(), m3 = new M4(), sP = new V(), sQ = new Q(), EN3 = new V(1, 1, 1);
  function kroppsgevar(s, plats) {
    const K = SARGEVAR[plats], [hx, vx] = [s.arm.h[0], s.arm.v[0]]; if (plats === 'hand') sM.compose(FP, FQ, EN3); else if (plats === 'mark') markgevar(s.aker.mark, K); else { s.B.spine_02.getWorldPosition(a); s.B.neck_01.getWorldPosition(b); UX.copy(b).sub(a).normalize(); hx.getWorldPosition(c); vx.getWorldPosition(d);
    SX.copy(d).sub(c); SX.addScaledVector(UX, -SX.dot(UX)).normalize(); FX.crossVectors(SX, UX); sM.makeBasis(SX, UX, FX).setPosition(c.add(d).multiplyScalar(0.5)); }
    if (!s.sarG || s.sarG.plats !== plats) {
      // från händerna, eller från där det låg nyss
      const f = s.sarG, sk = s.gevar.scale.x; if (f) m3.compose(f.P, f.Q, EN3); else { s.gevar.updateMatrixWorld(true); m3.copy(s.gevar.matrixWorld); } const G = s.sarG = { plats, k: 0, P0: new V(), Q0: new Q(), P1: new V(), Q1: new Q(), P: new V(), Q: new Q() }; m2.copy(sM).invert().multiply(m3).decompose(G.P0, G.Q0, skala);
      if (K.p) { G.P1.copy(K.p); G.Q1.copy(K.q); } else { const bak = new V(-Math.sin(K.luta), -Math.cos(K.luta), 0), ut = new V(0, 0, K.flat), upp = new V().crossVectors(bak, ut); G.Q1.setFromRotationMatrix(new M4().makeBasis(ut, upp, bak)); G.P1.set(K.sida, K.upp, K.ut).addScaledVector(bak, -(bakkantAv(s) + s.vap.G.mynning[2]) / 2 * sk); }      // mitt på geväret ligger mitt för kroppen
    }
    const G = s.sarG, k = mjukt(G.k); sP.copy(G.P0).lerp(G.P1, k); sQ.copy(G.Q0).slerp(G.Q1, k); m2.compose(sP, sQ, EN3).premultiply(sM).decompose(FP, FQ, skala); G.P.copy(FP); G.Q.copy(FQ);
  }
  // platsen på marken räknas från där han sitter. På en sluttning följer geväret markens höjd och lutning under pipan och kolven
  function markgevar(m, K) {
    sM.makeRotationY(Math.PI - m.r).setPosition(m.x, m.y, m.z); sP.copy(K.p).applyMatrix4(sM); const fx = Math.sin(m.r), fz = -Math.cos(m.r), h0 = hojd(sP.x - fx * 0.3, sP.z - fz * 0.3), h1 = hojd(sP.x + fx * 0.6, sP.z + fz * 0.6), l = Math.max(-0.35, Math.min(0.35, Math.atan2(h1 - h0, 0.9))), y = h0 + (h1 - h0) / 3;
    SX.set(-fz, 0, fx); sQ.setFromAxisAngle(SX, l); m2.makeRotationFromQuaternion(sQ).multiply(s0.makeRotationY(Math.PI - m.r)); a.copy(K.p).applyMatrix4(m2); sM.copy(m2).setPosition(sP.x - a.x, y + K.p.y - a.y, sP.z - a.z);
  }
  // Den som ger upp lägger geväret på marken (js/slutscen.js). Klippet är gjort för plan mark: på en sluttning följer geväret markens höjd och lutning när det är nere.
  function laggNer(s) {
    const [t0, t1] = SLUTSCEN.gevar.ner, k = s.bas === 'slutUppe' ? 1 : mjukt(Math.max(0, Math.min(1, (s.akt.slutGer.time - t0) / (t1 - t0)))); if (!k) return; const h = (x, z) => hojd(FP.x + x, FP.z + z);
    a.set(h(-0.4, 0) - h(0.4, 0), 0.8, h(0, -0.4) - h(0, 0.4)).normalize(); q1.identity().slerp(q2.setFromUnitVectors(UPP, a), k); FQ.premultiply(q1); FP.y += (h(0, 0) - s.y) * k;
  }
  // Vänsterhänt: samma grepp, spegelvänt i vapnets mittplan (x = mitt).
  const HALVT = new Q(0, 1, 0, 0), SPEGEL = { handled: new V(), Q: new Q() };
  const speglat = (G, mitt) => { SPEGEL.handled.set(2 * mitt - G.handled.x, G.handled.y, G.handled.z); SPEGEL.Q.set(G.Q.x, -G.Q.y, -G.Q.z, G.Q.w).multiply(HALVT); return SPEGEL; };
  // eget = { handled, Q, pol }: ett annat grepp än vapnets, till exempel det som handen har i ett klipp (fonsterArmar).
  // spegel: handen tar den andra handens grepp, spegelvänt. Så hålls vapnet i klippen för ett hörn till vänster (hornArmar).
  function arm(s, sida, vikt, eget = null, spegel = false) {
    const tar = spegel ? (sida === 'h' ? 'v' : 'h') : sida, R = s.F.vila[sida], pavag = eget || handensVag(s, tar), G0 = pavag || s.vap.grepp[tar], G = spegel ? speglat(G0, s.vap.G.mynning[0]) : G0, [ua, la, ha] = s.arm[sida], L1 = R.L1 * s.sk, L2 = R.L2 * s.sk;
    c.copy(G.handled).applyQuaternion(s.gq).add(s.gp);                     // dit handleden ska
    ua.getWorldPosition(a); d.subVectors(c, a);
    if (tar === 'v' && !pavag) {                                           // armen räcker inte alltid fram till framstocken: då glider greppet bakåt längs geväret
      n.set(0, 0, 1).applyQuaternion(s.gq); s.glid = greppglid(d.x, d.y, d.z, n.x, n.y, n.z, (L1 + L2) * GLID.rackvidd, GLID.mest); if (s.glid > 0) { c.addScaledVector(n, s.glid); d.subVectors(c, a); }
    }
    let L = d.length(); n.copy(d).multiplyScalar(1 / (L || 1));
    L = Math.max(Math.abs(L1 - L2) + 0.03, Math.min((L1 + L2) * 0.985, L)); c.copy(a).addScaledVector(n, L);
    const aL = (L1 * L1 - L2 * L2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, L1 * L1 - aL * aL));
    if (eget && eget.pol) f.copy(eget.pol); else { f.copy(POL[s.stallning][tar]); if (spegel) f.x = -f.x; else if (s.hnH > 0 && sida === 'v') f.x += (HOGER.armbage - f.x) * s.hnH; f.applyQuaternion(qKropp); } f.addScaledVector(n, -f.dot(n)); if (f.lengthSq() < 1e-6) f.set(0, -1, 0).addScaledVector(n, n.y); f.normalize();
    e.copy(a).addScaledVector(n, aL).addScaledVector(f, h);                // armbågen
    la.getWorldPosition(b); q1.setFromUnitVectors(b.sub(a).normalize(), d.subVectors(e, a).normalize()); vridVarld(ua, q1, vikt);
    la.getWorldPosition(b); ha.getWorldPosition(d); q1.setFromUnitVectors(d.sub(b).normalize(), f.subVectors(c, b).normalize()); vridVarld(la, q1, vikt);
    // handen ska ligga an mot geväret. En del av vridningen läggs i underarmen så att handleden inte ser avsnörd ut.
    q1.copy(s.gq).multiply(G.Q).multiply(R.Qc);                            // handens riktning i världen
    la.getWorldQuaternion(q2); q2.multiply(R.hand); q3.copy(q1).multiply(q2.invert());            // skillnad mot en rak handled
    const pr = q3.x * f.x + q3.y * f.y + q3.z * f.z; q2.set(f.x * pr, f.y * pr, f.z * pr, q3.w); if (q2.lengthSq() > 1e-8) { q2.normalize(); if (q2.w < 0) q2.set(-q2.x, -q2.y, -q2.z, -q2.w); vridVarld(la, q2, 0.55 * vikt); }
    ha.parent.getWorldQuaternion(q2); q3.copy(q2.invert()).multiply(q1); if (vikt < 1) ha.quaternion.slerp(q3, vikt); else ha.quaternion.copy(q3); ha.updateMatrixWorld(true);
  }

  // ---------- fältkikaren ----------
  // s.kikar = { x, y, z }, dit han spanar (js/basliv.js). Båda händerna håller i kikaren framför ögonen. Så länge står geväret lutat mot vallen och syns inte.
  const KIK = { bredvid: 0.5, fot: 0.36, sankt: 0.4, in: 0.55, ut: 0.4, fram: 0.022, brost: [-0.34, 0.18], halv: 0.035, flat: [0.103, -0.004, 0.034], fing: [0.12, 0.84, 0.5], led: 0.078 }, kE = new V(), kN = new V(), kP = new V(), kH = { h: { handled: new V(), Q: new Q(), pol: new V() }, v: { handled: new V(), Q: new Q(), pol: new V() } }, kO = new V(), kF = new V(), kX = new V(), kY = new V(), kQ = new Q(), kG = new Q(), kI = new Q(), kM = new M4(); let kikmodell = null;
  // Spanaren vid muren (js/spanare.js) ställer geväret mot muren bredvid sig så länge. s.lutat = hållet mot muren (radianer). Pipan är −z i vapnet.
  // Så långt bakom handen slutar kolven, i gevärets mått
  function bakkantAv(s) { if (s.vap.bakkant === undefined) { let kz = 0.3; s.gevar.updateMatrixWorld(true); const inv = s.gevar.matrixWorld.clone().invert(); s.gevar.traverse(o => { if (!o.isMesh) return; const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); kz = Math.max(kz, g.boundingBox.clone().applyMatrix4(new M4().multiplyMatrices(inv, o.matrixWorld)).max.z); }); s.vap.bakkant = Math.min(0.9, kz); } return s.vap.bakkant; }
  function lutaGevar(s, k) {
    if (!s.lutP) {
      const r = s.lutat, f = new V(Math.sin(r), 0, -Math.cos(r)), x = s.x - Math.cos(r) * KIK.bredvid, z = s.z - Math.sin(r) * KIK.bredvid, y = s.golv ?? hojd(x, z), m = K.strale(x, y + 0.55, z, f.x, 0, f.z, 1.6, 'kula'), d = (m ? m.t : 0.75) - KIK.fot, v = Math.atan2(KIK.fot - 0.04, 1);
      const pipa = f.clone().multiplyScalar(Math.sin(v)).addScaledVector(UPP, Math.cos(v)), upp = f.clone().multiplyScalar(-Math.cos(v)).addScaledVector(UPP, Math.sin(v)), bak = pipa.clone().negate();
      s.lutP = { p: new V(x, y + 0.01, z).addScaledVector(f, d).addScaledVector(pipa, bakkantAv(s) * s.gevar.scale.x), q: new Q().setFromRotationMatrix(new M4().makeBasis(new V().crossVectors(upp, bak), upp, bak)) };
    }
    s.gevar.position.lerpVectors(s.gp, s.lutP.p, k); s.gevar.quaternion.slerpQuaternions(s.gq, s.lutP.q, k);
  }
  // Fingrarna om kikaren (vh = höger hand, vv = vänster). Klippens spelare skriver bara det som har ändrats, så läget före sparas och läggs tillbaka.
  function kikfingrar(s, vh, vv) {
    const F = s.kikF || (s.kikF = {});
    for (const nm in s.F.kikhand) { const b = s.B[nm]; if (!b) continue; const o = F[nm] || (F[nm] = { fore: b.quaternion.clone(), satt: null }), v = nm.endsWith('_l') ? vv : vh; if (o.satt && !b.quaternion.equals(o.satt)) o.fore.copy(b.quaternion); b.quaternion.copy(o.fore); if (v > 0) b.quaternion.slerp(s.F.kikhand[nm], v); (o.satt || (o.satt = new Q())).copy(b.quaternion); }
  }
  // Den som faller har kikaren kvar i remmen om halsen: den dras in mot bröstet och följer kroppen. Ligger han inte på rygg glider den ner på marken bredvid.
  function hangKikare(s, dt) {
    const B = s.B.spine_03, n = s.kikNat, H = s.F.hang; let h = s.kikHang; B.getWorldQuaternion(kQ);
    if (!h) h = s.kikHang = { t: 0, v: 0, ner: 0, flat: 0, p: B.worldToLocal(n.position.clone()), q: kQ.clone().invert().multiply(n.quaternion) };
    h.t = Math.min(1, h.t + dt / 0.45); const k = mjukt(h.t); n.position.lerpVectors(h.p, H.p, k).applyMatrix4(B.matrixWorld); n.quaternion.copy(kQ).multiply(kI.copy(h.q).slerp(H.q, k));
    kF.set(0, 1, 0).applyQuaternion(n.quaternion); if (h.t >= 1 && kF.y < 0.5) { h.v += 9.8 * dt; h.ner = Math.min(1.5, h.ner + h.v * dt); }      // kikarens ovansida pekar ut från bröstet
    const m = (s.golv ?? hojd(n.position.x, n.position.z)) + KIK.halv; n.position.y -= h.ner; if (n.position.y <= m) { n.position.y = m; if (h.ner > 0) h.flat = Math.min(1, h.flat + dt / 0.16); }
    if (h.flat > 0) { kF.set(0, 0, 1).applyQuaternion(n.quaternion).setY(0); if (kF.lengthSq() < 0.01) kF.set(Math.sin(s.riktning), 0, -Math.cos(s.riktning)); kF.normalize(); n.quaternion.slerp(kG.setFromRotationMatrix(kM.makeBasis(kX.crossVectors(UPP, kF), UPP, kF)), h.flat); }
    n.visible = s.rot.visible;
  }
  function hallKikare(s, dt) {
    const vill = kikmodell && s.kikar && s.lever && !s.rorSig && s.sikt < 0.05 && !s.tecken, till = !vill ? 0 : s.kikSank ? KIK.sankt : 1; s.kikV = Math.max(0, Math.min(1, (s.kikV || 0) + Math.max(-dt / KIK.ut, Math.min(dt / KIK.in, till - (s.kikV || 0))))); if (!s.lever) s.kikV = 0; if (s.kikar) s.kikMal = s.kikar;
    if (Number.isFinite(s.lutat)) { lutaGevar(s, mjukt(Math.min(1, s.kikV / 0.34))); if (!(s.kikV > 0) && !s.kikar) s.lutat = s.lutP = null; }
    else if (s.kikV > 0.3) { s.gevar.visible = false; s.kikDolt = true; } else if (s.kikDolt) { s.gevar.visible = s.rot.visible; s.kikDolt = false; } if (s.kikV > 0 && !s.kikNat) { s.kikNat = kikmodell.clone(); scen.add(s.kikNat); } if (s.kikNat && s.lever) { s.kikNat.visible = s.rot.visible && s.kikV > 0.25; s.kikHang = null; } if (!(s.kikV > 0) || !s.kikMal) { if (s.kikF) { kikfingrar(s, 0, 0); s.kikF = null; } return; }
    const k = mjukt(s.kikV), m = s.kikMal; s.B[BEN.huvud].getWorldPosition(kO); const d = Math.hypot(m.x - kO.x, m.z - kO.z) || 1, st = Math.atan2(m.y - kO.y, d); kF.set(Math.sin(s.riktning), Math.tan(Math.max(-0.7, Math.min(0.5, st))), -Math.cos(s.riktning)).normalize();
    kX.crossVectors(UPP, kF).normalize(); kY.crossVectors(kF, kX); kQ.setFromRotationMatrix(kM.makeBasis(kX, kY, kF)); kE.set(0, KIND.oga[1], KIND.oga[2]).applyMatrix4(s.B[BEN.huvud].matrixWorld).addScaledVector(kF, KIK.fram * s.sk); kO.addScaledVector(UPP, KIK.brost[0] * s.sk).addScaledVector(kF, KIK.brost[1] * s.sk).lerp(kE, k); s.kikNat.position.copy(kO); s.kikNat.quaternion.copy(kQ);      // framför ögonen, eller sänkt mot bröstet
    kI.copy(s.gq).invert();
    const pekar = s.bas === 'teckenRopar' && s.akt.teckenRopar.time > 0.12 && s.akt.teckenRopar.time < 1.7; s.kikVan = Math.max(0, Math.min(1, (s.kikVan ?? 1) + (pekar ? -dt : dt) / 0.24));      // pekar han med vänster hand håller högern kikaren
    for (const [sida, t] of [['h', -1], ['v', 1]]) { const G = kH[sida], vikt = k * (sida === 'v' ? mjukt(s.kikVan) : 1); if (vikt < 0.002) continue; kP.copy(kX).multiplyScalar(-t * KIK.fing[0]).addScaledVector(kY, KIK.fing[1]).addScaledVector(kF, KIK.fing[2]).normalize(); kN.copy(kX).multiplyScalar(-t); kN.addScaledVector(kP, -kN.dot(kP)).normalize(); kG.setFromRotationMatrix(kM.makeBasis(kP, kN, kE.crossVectors(kP, kN)));      // handflatan mot pipans utsida, fingrarna uppåt och över
      G.handled.copy(kO).addScaledVector(kX, t * KIK.flat[0]).addScaledVector(kY, KIK.flat[1]).addScaledVector(kF, KIK.flat[2]).addScaledVector(kP, -KIK.led).sub(s.gp).applyQuaternion(kI); G.Q.copy(kI).multiply(kG); G.pol.copy(kX).multiplyScalar(t * 0.55).addScaledVector(UPP, -1); arm(s, sida, vikt, G); }
    const v = mjukt(Math.min(1, s.kikV / 0.35)); kikfingrar(s, v, v * mjukt(s.kikVan));
  }

  // ---------- utan gevär i händerna ----------
  // Två rörelser i basen görs med båda händerna fria (js/basliv.js): s.bar = bär en låda (klippet barLada, lådan sitter i leden Prop_R), och tecknet
  // 'pekar' (klippet pekarRopar). Armarna följer klippet och geväret syns inte så länge. Släpper han lådan, eller faller han, faller den till marken.
  const UTAN = { in: 0.25, ut: 0.3, synsFran: 0.35, sida: 0.093 }; let ladmodell = null;
  function utanGevar(s, dt) {
    const vill = s.lever && s.prop && ((s.bar && s.bas === 'barLada') || (s.tecken && s.tecken.vad === 'pekar' && s.tecken.t < s.tecken.langd - 0.25)); s.utanK = Math.max(0, Math.min(1, (s.utanK || 0) + (vill ? dt / UTAN.in : -dt / UTAN.ut))); if (!s.lever) s.utanK = 0;
    if (s.utanK > UTAN.synsFran) { s.gevar.visible = false; s.utanDolt = true; } else if (s.utanDolt) { s.gevar.visible = s.rot.visible; s.utanDolt = false; }
    if (s.bar && !s.ladNat && ladmodell) { s.ladNat = ladmodell.clone(true); s.ladNat.visible = false; scen.add(s.ladNat); } const l = s.ladNat; if (!l) return mjukt(s.utanK);
    if (s.bar && s.lever && s.utanK > UTAN.synsFran) { s.prop.matrixWorld.decompose(l.position, l.quaternion, skala); l.visible = s.rot.visible; s.ladV = 0; }
    else if (l.visible) { const y = (s.golv ?? hojd(l.position.x, l.position.z)) + UTAN.sida; if (l.position.y > y) { s.ladV += 9.8 * dt; l.position.y = Math.max(y, l.position.y - s.ladV * dt); q1.setFromAxisAngle(UPP, 2 * Math.atan2(l.quaternion.y, l.quaternion.w)); l.quaternion.slerp(q1, Math.min(1, dt * 9)); } }
    return mjukt(s.utanK);
  }

  // Lågt läge, i figurens egna mått (x vänster, y upp, z framåt): pipans riktning, och höger hand räknad från höger axel (m).
  const lage3 = (hand, rikt) => ({ hand: new V(...hand), Q: (() => { const z = new V(...rikt).normalize().negate(), x = new V().crossVectors(UPP, z).normalize(); return new Q().setFromRotationMatrix(new M4().makeBasis(x, new V().crossVectors(z, x), z)); })() });
  const LAGT = lage3([0.07, -0.36, 0.08], [0.5, 0.1, 0.86]);
  // Laddläge: vapnet framför magen med mynningen snett uppåt, så att han ser vad händerna gör.
  const LADDAT = lage3([0.12, -0.3, 0.2], [0.42, 0.36, 0.83]);
  // Kurar: vapnet tvärs över knäna, tätt intill kroppen.
  const KURAT = lage3([0.02, -0.4, 0.02], [0.86, 0.12, 0.5]);
  // Vid ett hushörn: vapnet upprätt tätt framför kroppen, så att pipan inte går in i väggen.
  const UPPRATT = lage3([0.13, -0.33, 0.2], [0.1, 0.95, 0.28]);
  // Kulspruteskytten som står vid en mur lägger vapnet på kanten. Ger kolvens höjd då, eller 0 när höften räcker. Mäts några gånger i sekunden.
  function stodlyft(s, t) {
    if (!(t < s.stodT) || s.stodT - t > 1) { s.stodT = t + 0.2; const m = s.mal, L = m ? Math.hypot(m.x - s.x, m.z - s.z) : 99; s.stodH = s.rorSig ? 0 : stodhojd(K, s.x, s.y, s.z, Math.sin(s.riktning), -Math.cos(s.riktning), s.stodFall || 0, L < STODNARA && L > 2 ? { x: m.x, y: m.y + (m.oga ?? 1.6) * 0.62, z: m.z } : null) || 0; }
    const kk = 1 - Math.exp(-Math.max(0, Math.min(0.1, t - (s.stodSist ?? t))) * 7); s.stodSist = t; s.stodNu = (s.stodNu || 0) + ((s.stodH ? 1 : 0) - (s.stodNu || 0)) * kk; if (s.stodH) s.stodVid = s.stodH;
    if (s.stodNu < 0.01) return 0; const lag = s.B[BEN.backen].getWorldPosition(b).y + HOFTLAGE.over * s.sk, hog = s.y + s.stodVid + (s.vap.kolv.y - s.vap.myn.y) + 0.02; return lag + (Math.max(lag, hog) - lag) * s.stodNu;
  }
  // ---------- geväret: bärläge (följer bröstet) eller siktläge (kolven i axeln, pipan mot målet) ----------
  function stallGevar(s, t) {
    const k = s.hnH > 0 ? 1 : s.sikt * s.sikt * (3 - 2 * s.sikt);
    qKropp.setFromAxisAngle(UPP, s.hnH > 0 ? Math.PI - s.riktning - HOGER.vrid[s.stallning] : s.rot.rotation.y - s.tvist);              // tvist och hnH: vid ett hushörn är överkroppen vriden mer än benen
    m1.multiplyMatrices(s.B[BEN.brost].matrixWorld, s.F.Mbar.get(s.vap)).decompose(pB, qB, skala); s.hoft = !!s.vap.hoft && s.ilag && s.stallning === 'sta';
    if (s.lagB > 0.001) {
      const l = s.lagB * s.lagB * (3 - 2 * s.lagB); s.arm.h[0].getWorldPosition(a); qS.copy(qKropp).multiply(LAGT.Q); pS.copy(LAGT.hand).multiplyScalar(s.sk).applyQuaternion(qKropp).add(a);
      pS.sub(b.set(...s.vap.G.greppH.punkt).applyQuaternion(qS)); pB.lerp(pS, l); qB.slerp(qS, l);
    }
    const iLage = (M, v) => { s.arm.h[0].getWorldPosition(a); qS.copy(qKropp).multiply(M.Q); pS.copy(M.hand).multiplyScalar(s.sk).applyQuaternion(qKropp).add(a); pS.sub(b.set(...s.vap.G.greppH.punkt).applyQuaternion(qS)); pB.lerp(pS, v); qB.slerp(qS, v); };
    if (s.kuraV > 0.001) iLage(KURAT, s.kuraV * s.kuraV * (3 - 2 * s.kuraV)); if (s.laddV > 0.001 && s.stallning !== 'ligg') iLage(LADDAT, s.laddV);
    if (s.hnF > 0.001 && s.stallning !== 'ligg' && s.hnW && !s.hnW.nere) iLage(UPPRATT, mjukt(s.hnF));
    // Höftställning, bara för den som styrs av en annan spelare: geväret pekar dit hen tittar, med kolven under armen. Utan den stod
    // geväret snett uppåt över bröstet också när motspelaren sköt utan att sikta.
    const hk = s.styrd && s.hoftV && k < 0.999 ? s.hoftV * s.hoftV * (3 - 2 * s.hoftV) : 0;
    if (hk > 0.001) {
      s.arm.h[0].getWorldPosition(a); a.add(b.set(HOFT.x, HOFT.y, HOFT.z).applyQuaternion(qKropp));
      const st = Math.max(-0.6, Math.min(0.6, s.stig)) + Math.sin(t * 1.7 + s.i * 2.1) * 0.006, sv = s.riktning + Math.sin(t * 1.3 + s.i) * 0.006;
      e.set(-Math.sin(sv) * Math.cos(st), -Math.sin(st), Math.cos(sv) * Math.cos(st)); f.crossVectors(UPP, e).normalize(); n.crossVectors(e, f); qS.setFromRotationMatrix(m2.makeBasis(f, n, e)).multiply(qKant);
      pS.copy(s.vap.kolv).applyQuaternion(qS); pS.subVectors(a, pS); pB.lerp(pS, hk); qB.slerp(qS, hk);
    }
    if (k > 0.001) {
      s.arm.h[0].getWorldPosition(a);
      if (s.hoft) { a.y = s.B[BEN.backen].getWorldPosition(b).y + HOFTLAGE.over * s.sk; a.y += Math.max(0, stodlyft(s, t) - a.y); a.add(b.set(HOFTLAGE.x, 0, HOFTLAGE.z).applyQuaternion(qKropp)); }                  // kulsprutan hålls vid höften när han står
      else a.add(b.set(0.045, s.stallning === 'ligg' ? 0 : 0.04, 0.035).applyQuaternion(qKropp));              // axelgropen
      if (s.ilag) siktpunkt(s, c); else if (s.styrd) c.set(a.x + Math.sin(s.riktning) * Math.cos(s.stig) * 50, a.y + Math.sin(s.stig) * 50, a.z - Math.cos(s.riktning) * Math.cos(s.stig) * 50);      // dit motspelaren tittar
      else if (s.larm && s.serNu) c.set(P.x, P.y + P.oga * 0.7, P.z); else if (s.larm || s.vaksam > 0) c.set(s.sedd.x, s.sedd.y + 0.9, s.sedd.z); else c.set(s.x + Math.sin(s.riktning) * 50, a.y - 0.6, s.z - Math.cos(s.riktning) * 50);
      d.subVectors(c, a); let stig = Math.atan2(d.y, Math.hypot(d.x, d.z)), sv = Math.atan2(d.x, -d.z) - s.riktning; sv = Math.atan2(Math.sin(sv), Math.cos(sv));
      stig = Math.max(-0.6, Math.min(0.6, stig)); sv = Math.max(-0.45, Math.min(0.45, sv));
      if (s.ilag) { const kk = 1 - Math.exp(-Math.max(0, Math.min(0.1, t - s.stT)) * 9); s.stT = t; if (k < 0.05) { s.stigJ = stig; s.svJ = sv; } else { stig = s.stigJ += (stig - s.stigJ) * kk; sv = s.svJ += (sv - s.svJ) * kk; } }      // pipan flyttas mjukt från ett mål till nästa
      stig += Math.sin(t * 1.7 + s.i * 2.1) * 0.003; sv = s.riktning + sv + Math.sin(t * 1.3 + s.i) * 0.0035;
      d.set(Math.sin(sv) * Math.cos(stig), Math.sin(stig), -Math.cos(sv) * Math.cos(stig)); s.sd.copy(d);
      e.copy(d).negate(); f.crossVectors(UPP, e).normalize(); n.crossVectors(e, f); qS.setFromRotationMatrix(m2.makeBasis(f, n, e)).multiply(qKant);
      pS.copy(s.vap.kolv).applyQuaternion(qS); pS.subVectors(a, pS);
      s.gp.lerpVectors(pB, pS, k); s.gq.slerpQuaternions(qB, qS, k);
    } else { s.gp.copy(pB); s.gq.copy(qB); }
    if (s.rekyl > 0) { s.gp.add(b.set(0, 0.006, 0.04).multiplyScalar(s.rekyl).applyQuaternion(s.gq)); s.gq.multiply(q1.setFromAxisAngle(XAX, 0.04 * s.rekyl)); }
    s.gevar.position.copy(s.gp); s.gevar.quaternion.copy(s.gq);
  }

  // ---------- huvudet: kinden mot kolven och ögat i siktlinjen ----------
  // Geväret står redan med kolven i axeln. Huvudet vrids mot målet och lutas mot kolven, halsen böjs så långt den tål, och den sista
  // biten flyttas geväret, så att siktlinjen går genom höger öga. Allt räknas från klippets ställning, inget från förra bilden.
  const OGAP = new V(...KIND.oga), SIKTP = new V(...KIND.plats), hT = new V(), hH = new V(), hN = new V(), hU0 = new V(), hU = new V(), hE = new V(), hX = new V(), hY = new V(), qH = new Q(), qN = new Q(), qD = new Q(), qT = new Q();
  // Vrid huvudet mot en riktning i världen, upprätt. Halsen tar sin andel av vridningen. k = 0–1.
  function vandHuvud(s, rikt, k, andel) {
    const hals = s.B[BEN.hals], huvud = s.B[BEN.huvud]; hX.crossVectors(UPP, rikt).normalize(); hY.crossVectors(rikt, hX); qH.setFromRotationMatrix(m2.makeBasis(hX, hY, rikt)).multiply(qT.setFromAxisAngle(XAX, 0.06));
    huvud.getWorldQuaternion(qN); qD.copy(qH).multiply(qN.invert()); if (qD.w < 0) qD.set(-qD.x, -qD.y, -qD.z, -qD.w); vridVarld(hals, qT.copy(IDENT).slerp(qD, andel * k)); hals.getWorldQuaternion(qN); qD.copy(qN.invert()).multiply(qH); huvud.quaternion.slerp(qD, k); huvud.updateMatrixWorld(true);
  }
  // En soldat i ett lag som inte siktar ser sig om: ett håll i taget, med pauser, mest åt det håll han vaktar. Då och då mot spelaren när hen är nära.
  const hSe = new V();
  // Medan han laddar tittar han på sina händer, med en snabb blick upp då och då.
  function serPaVapnet(s, t) {
    if (!(s.laddV > 0.02)) return; hSe.set(0, 0.16, 0.16).applyQuaternion(s.gq).add(s.gp); s.B[BEN.huvud].getWorldPosition(hE); hSe.sub(hE).normalize(); hSe.y = Math.max(-0.72, hSe.y) + Math.max(0, Math.sin(t * 2.1 + s.i * 1.3) - 0.72) * 1.8;
    const r = s.riktning, fx0 = Math.sin(r), fz0 = -Math.cos(r); if (hSe.x * fx0 + hSe.z * fz0 < 0.35) { hSe.x += fx0 * 0.5; hSe.z += fz0 * 0.5; } vandHuvud(s, hSe.normalize(), 0.85 * s.laddV, 0.5);
  }
  function serSigOm(s, dt) {
    const sikt = s.sikt * s.sikt * (3 - 2 * s.sikt), k = (1 - sikt) * (s.stallning === 'kna' ? 0.94 : s.rorSig ? 0.6 : 0.8) * (1 - (s.laddV || 0)) * (s.bas === 'kura' || s.bas === 'murTryckt' ? 0.25 : 1) * (s.gom && s.gom.mot ? 1 : 1 - s.gomV); if (k < 0.02) return;
    if (s.gom && s.gom.mot) { s.seT = 0.2; s.seUpp = 0; s.seMal = Math.max(-1.15, Math.min(1.15, vinkel(vridMot(s, s.gom.mot) - s.riktning))); }      // tittar dit han ska springa
    else if (s.tecken) { const p = s.tecken.vad === 'dar' ? s.titta : s.tecken.mot; s.seT = 0.3; s.seUpp = 0; if (p) s.seMal = Math.max(-1.15, Math.min(1.15, vinkel(vridMot(s, p) - s.riktning))); }      // pekar han tittar han dit, annars mot sina egna
    else if ((s.seT -= dt) <= 0) { const p = s.titta || (s.vaksam > 0 ? s.hort : null), till = p && !s.rorSig ? Math.atan2(Math.sin(vridMot(s, p) - s.riktning), Math.cos(vridMot(s, p) - s.riktning)) : 0, vidd = s.rorSig ? 0.35 : s.larm ? 0.4 : 0.85, dP = Math.hypot(P.x - s.x, P.z - s.z);
      s.seMal = till + (Math.random() * 2 - 1) * vidd; s.seUpp = (Math.random() - 0.5) * 0.12 - 0.02; s.seT = 0.8 + Math.random() * (s.larm ? 1.4 : 2.6);
      if (s.sida === 0 && P.lever && dP < 7 && !s.larm && Math.random() < 0.2) { const r = vridMot(s, P); s.seMal = Math.atan2(Math.sin(r - s.riktning), Math.cos(r - s.riktning)); s.seUpp = Math.atan2(P.y + P.oga - s.y - OGA[s.stallning], dP); }
      s.seMal = Math.max(-1.15, Math.min(1.15, s.seMal)); }
    const kk = 1 - Math.exp(-Math.min(0.1, dt) * 6); s.seNu += (s.seMal - s.seNu) * kk; s.seUppNu += (s.seUpp - s.seUppNu) * kk; const r = s.riktning + s.seNu, cu = Math.cos(s.seUppNu);
    vandHuvud(s, hSe.set(Math.sin(r) * cu, Math.sin(s.seUppNu), -Math.cos(r) * cu), k, 0.45);
  }
  function laggKind(s, vikt = 1) {
    const k = (s.hnH > 0 ? 1 : s.sikt * s.sikt * (3 - 2 * s.sikt)) * vikt; s.kindFlytt = 0; s.halsBoj = 0; if (k < 0.004) return;
    const K = KIND[s.stallning] || KIND.sta, hals = s.B[BEN.hals], huvud = s.B[BEN.huvud];
    if (s.hoft) {      // från höften: huvudet hålls högt och tittar mot målet. Halsen tar en tredjedel av vridningen
      vandHuvud(s, s.sd, k, 0.33); return;
    }
    hT.copy(s.vap.oga || SIKTP).applyQuaternion(s.gq).add(s.gp);                                                         // dit ögat ska
    hX.crossVectors(UPP, s.sd).normalize(); hY.crossVectors(s.sd, hX);
    qH.setFromRotationMatrix(m2.makeBasis(hX, hY, s.sd)).multiply(qT.setFromAxisAngle(ZAX, K.rulla)).multiply(qT.setFromAxisAngle(XAX, K.nicka));     // huvudets riktning
    hH.copy(OGAP).multiplyScalar(s.sk).applyQuaternion(qH); hH.subVectors(hT, hH);                          // dit huvudleden då ska
    hals.getWorldPosition(hN); huvud.getWorldPosition(hU0); hU0.sub(hN).normalize(); hU.subVectors(hH, hN).normalize();
    const v = Math.acos(Math.max(-1, Math.min(1, hU0.dot(hU)))); s.halsBoj = Math.min(v, K.halsMest) * k;
    if (v > 1e-4) vridVarld(hals, qT.copy(IDENT).slerp(qD.setFromUnitVectors(hU0, hU), Math.min(1, K.halsMest / v) * k));
    // halsen tar en del av huvudets vridning kring sin egen längd, så att huden inte vrids av vid nacken
    hals.getWorldQuaternion(qN); qD.copy(qH).multiply(qN.invert()); huvud.getWorldPosition(hU).sub(hN).normalize();
    const pr = qD.x * hU.x + qD.y * hU.y + qD.z * hU.z; qT.set(hU.x * pr, hU.y * pr, hU.z * pr, qD.w);
    if (qT.lengthSq() > 1e-8) { qT.normalize(); if (qT.w < 0) qT.set(-qT.x, -qT.y, -qT.z, -qT.w); vridVarld(hals, qT, KIND.halsvrid * k); }
    hals.getWorldQuaternion(qN); qD.copy(qN.invert()).multiply(qH); if (k < 1) huvud.quaternion.slerp(qD, k); else huvud.quaternion.copy(qD); huvud.updateMatrixWorld(true);
    // där ögat hamnade: flytta geväret den sista biten, tvärs siktlinjen
    huvud.getWorldPosition(hE); huvud.getWorldQuaternion(qN); hE.add(hH.copy(OGAP).multiplyScalar(s.sk).applyQuaternion(qN)).sub(hT); hE.addScaledVector(s.sd, -hE.dot(s.sd));
    const L = hE.length(); s.kindFlytt = L; if (L > K.flyttMest) hE.multiplyScalar(K.flyttMest / L);
    s.gp.addScaledVector(hE, k); s.gevar.position.copy(s.gp);
  }

  // ---------- upptäcka spelaren ----------
  const S = { traff: 1, upptackt: 1, takt: 1 };                    // ensamspelets svårighet: träffsäkerhet, hur fort de upptäcker, tid mellan skotten
  function sattSvarighet(o) { Object.assign(S, { traff: 1, upptackt: 1, takt: 1, inrikt: 1 }, o || {}); }
  // Den som ligger i högt gräs upptäcks på kortare håll, ju mindre som sticker upp (js/hoggras.js)
  const grasvidd = s => K.hoggras && P.sedanSkott > 3.5 ? K.hoggras.avstand({ x: P.x, y: P.y, z: P.z, oga: P.oga, fart: P.fartNu }, s.x, s.y + OGA[s.stallning], s.z) : 1;
  function serSpelaren(s) { return P.lever && (K.fritt(s.x, s.y + OGA[s.stallning], s.z, P.x, P.y + Math.max(0.22, P.oga - 0.1), P.z, 'sikt') || (!!P.huvud && K.fritt(s.x, s.y + OGA[s.stallning], s.z, P.huvud.x, P.huvud.y, P.huvud.z, 'sikt'))); }
  function larma(s, pos) { if (!s.lever || s.passiv) return; if (!s.larm) { s.larm = true; s.lage = 'larm'; s.nastaSkott = 0.9 + Math.random() * 0.8; s.forstaSkott = true; s.osedd = 0; if (!s.ensam && s.stallning === 'sta' && Math.random() < 0.55) s.knaOm = 1 + Math.random() * 1.5; } if (pos) s.sedd.copy(pos); s.upptackt = 1; }
  function larmaNara(s) { for (const o of lista) { if (o === s || !o.lever || o.passiv || o.styrd || o.ilag || o.omrade !== s.omrade || Math.hypot(o.x - s.x, o.z - s.z) > 45) continue; o.vaksam = 10; if (!o.larm) o.sedd.set(P.x, P.y, P.z); o.upptackt = Math.max(o.upptackt, 0.7); } }
  function tank(s, avst, dts) {
    if (s.passiv) return;
    const st = P.oga > 1.4 ? 'sta' : P.oga > 0.8 ? 'kna' : 'ligg', vidd = SYNVIDD[st], ror = Math.min(1, Math.abs(P.fartNu || 0) / 2), vaken = s.larm || s.vaksam > 0; let ser = false;
    if (avst < vidd * (1 + 0.25 * ror) * (vaken ? 1.4 : 1) * grasvidd(s)) { let dv = Math.atan2(P.x - s.x, -(P.z - s.z)) - s.riktning; dv = Math.atan2(Math.sin(dv), Math.cos(dv)); if (vaken || Math.abs(dv) < 1.15 || avst < 9) ser = serSpelaren(s); }
    s.serNu = ser;
    if (ser) {
      if (s.ensam && s.larm && s.osedd > 1.2) { s.nastaSkott = Math.max(s.nastaSkott, (0.55 + Math.random() * 0.6) * S.takt); s.forstaSkott = true; }       // ensamspelet: det tar en stund att få in siktet när han får syn på spelaren igen
      s.osedd = 0; if (s.larm) s.sedd.set(P.x, P.y, P.z);
      else { const nara = Math.max(0, 1 - avst / vidd); s.upptackt += dts * (0.18 + 1.2 * nara * nara + 0.5 * ror + (avst < 14 ? 2.5 : 0)) * (st === 'ligg' ? 0.45 : st === 'kna' ? 0.75 : 1) * (s.vaksam > 0 ? 2 : 1) * (s.ensam ? S.upptackt : 1); if (s.upptackt >= 1) { larma(s, a.set(P.x, P.y, P.z)); larmaNara(s); } }
    } else { s.osedd += dts; if (!s.larm) s.upptackt = Math.max(0, s.upptackt - dts * 0.2); else if (s.osedd > 14 && !s.hallLarm) { s.larm = false; s.upptackt = 0.5; s.vaksam = 8; s.lage = s.def.uppgift === 'patrull' ? 'patrull' : 'vakt'; } }
  }

  // ---------- skjuta ----------
  const gauss = () => (Math.random() + Math.random() + Math.random() + Math.random() - 2) * 0.87;       // ungefär normalfördelat, spridning 0,5
  let tur = 0;                                         // skyttarna turas om: så här länge till nästa får skjuta (kulsprutan går utanför turordningen)
  function skjut(s) {
    const ksp = s.def.ksp; a.copy(s.vap.myn).applyQuaternion(s.gq).add(s.gp);                                                        // mynningen
    const hv = P.huvud && !K.fritt(a.x, a.y, a.z, P.x, P.y + P.oga * 0.62, P.z, 'kula') ? P.huvud : null;                            // spelaren lutar sig ut runt ett hörn: bara huvudet syns
    if (hv) b.set(hv.x - a.x, hv.y - a.y, hv.z - a.z); else b.set(P.x - a.x, P.y + P.oga * 0.62 - a.y, P.z - a.z); const L = b.length(); b.multiplyScalar(1 / L);
    if (s.ensam && K.strale(a.x, a.y, a.z, b.x, b.y, b.z, Math.min(2.5, L - 0.5), 'kula')) { s.skymd = (s.skymd || 0) + 1; s.nastaSkott = 0.5; return; }       // geväret pekar in i det egna skyddet: inget skott. Regin flyttar honom
    // den dolda regeln (inriktning.js): innan soldaten har riktat in sig går skotten med flit vid sidan av, hörbart nära
    const rf = riktfel(s.inr, { avstand: L }), fel = grundfel({ forsta: s.forstaSkott, fart: P.fartNu, skadad: s.halsa < 60, ksp, traff: I.fiendeTraff * (s.ensam ? S.traff : 1) }) * (rf.varning ? 0.35 : rf.faktor);
    c.crossVectors(b, UPP).normalize(); d.crossVectors(c, b);
    if (rf.varning) b.addScaledVector(c, (Math.random() < 0.5 ? -1 : 1) * varningssida(rf, gauss() * fel * 2 * L) / L).addScaledVector(d, (Math.random() * 0.7 - 0.15) / L + gauss() * fel * 1.4);
    else b.addScaledVector(c, gauss() * fel * 2).addScaledVector(d, gauss() * fel * 1.4);
    if (I.fiendeTraff <= 0) b.y += 0.06; b.normalize(); lardeAvSkott(s.inr);
    const tr = K.strale(a.x, a.y, a.z, b.x, b.y, b.z, L + 60, 'kula');
    if (hv) { p0.set(hv.x, hv.y - 0.02, hv.z); p1.set(hv.x, hv.y + 0.02, hv.z); } else { p0.set(P.x, P.y + 0.1, P.z); p1.set(P.x, P.y + P.oga + 0.08, P.z); } motStracka(a, b, p0, p1, RS);
    // Om kulan stannar före närmaste punkten på strålen måste den ha hunnit in i spelarens träffyta vid stoppet.
    const radie = hv ? HUVUDRADIE : P.oga < 0.6 ? 0.3 : 0.27;
    const stoppad = tr && tr.t < RS.t && (tr.t < RS.t - 0.3 || Math.hypot(tr.x - p0.x, Math.max(0, p0.y - tr.y, tr.y - p1.y), tr.z - p0.z) >= radie);
    if (!stoppad && !rf.varning && RS.d < radie && P.lever) spelare.skada(traffskada('kropp', 'spelare'), { x: s.x, y: s.y, z: s.z }, true);
    else {
      if (tr) { c.set(tr.x, tr.y, tr.z); d.set(tr.nx, tr.ny, tr.nz); const yta = fx.traff(tr.material, c, d, b); ljud.S.traff(tr.material, c.clone(), { yta, namn: tr.form && tr.form.namn }); }
      if (!stoppad && RS.d < 8) { const np = new V().copy(a).addScaledVector(b, RS.t); np.avst = RS.d; vid('nara', np); }      // kulan ven förbi: 8 m = yttersta bandet i ljud.js (VIN)
    }
    fx.mynning(a, b); s.skott = (s.skott || 0) + 1; const takt = s.ensam ? S.takt : 1; if (!ksp) { s.forstaSkott = false; tur = I.fiendeTakt * takt * (0.8 + Math.random() * 0.4); }
    if (ksp) { ljud.S.skott('skott_mg42', a.clone(), !s.skur); if (!s.skur) larmaNara(s); s.skur = (s.skur || 0) + 1; s.rekyl = 0.35; if (s.skur >= 12) { s.skur = 0; ljud.S.skurSlut(a.clone()); s.forstaSkott = false; s.nastaSkott = 2.8 + Math.random() * 1.8; } else s.nastaSkott = 0.08; return; }
    ljud.S.skott('skott_kar98k', a.clone()); s.rekyl = 1; s.bult = 0.55 + Math.random() * 0.2; if (s.vap.bult) s.bultT = 0; s.nastaSkott = (1.55 + Math.random()) * takt; larmaNara(s);
  }

  // ---------- träffad och fallen ----------
  function rycka(s) { if (s.sarPlats === 'mage' && s.lever) s.mageT = 0; if (s.fk || s.fkV > 0.5 || s.hnK > 0.5 || s.hnF > 0.5) return; const n = RYCK[s.stallning]; if (s.F.klipp[n]) s.akt[n].reset().setEffectiveWeight(0.85).fadeOut(0.45).play(); }
  function renSoldat(s) { Object.assign(s, { filmfall: null, fallD: null, handBlod: false, fallY: 0, knuff: null, sarZon: '', sarPlats: '', sarHoger: false, mageT: -1, ras: false, polad: false, sarBen: null, sarDel: '', sarFran: null, sarTid: -99, flackTid: -99, traffTid: -99 }); blod.tvatta(s); hjalmar.aterstall(s); }
  // Träffen syns: blod där kulan gick genom kroppen, och en knuff åt kulans håll. r = kulans riktning (annars räknas den ut från fran, platsen där den som sköt
  // står), p = platsen där kulan tog (annars någonstans på den delen). Fläcken följer den led i kroppen som är närmast.
  const tR = new V(), tP = new V(), tC = new V(), tD = new V();
  function traffbild(s, del, fran, r = null, p = null) {
    if (r) tR.copy(r); else if (fran) tR.set(s.x - fran.x, s.y - (fran.y ?? s.y) - 0.3, s.z - fran.z); else return; if (tR.lengthSq() < 1e-6) return; tR.normalize();
    const T = s.tp, huvud = del === 'huvud'; let ben = BEN.huvud, mest = 0.05, hojdU = 0;
    if (huvud) tC.copy(T.hk);
    else if (del === 'ben') { let bast = 9; for (const [s0, s1, bn] of [[T.hoftH, T.knaH, BEN.hoft.h], [T.knaH, T.fotH, BEN.kna.h], [T.hoftV, T.knaV, BEN.hoft.v], [T.knaV, T.fotV, BEN.kna.v]]) { let u = 0.3 + Math.random() * 0.4, d = Math.random(); tD.subVectors(s1, s0); if (p) { u = Math.max(0.05, Math.min(0.95, tP.subVectors(p, s0).dot(tD) / tD.lengthSq())); d = tP.copy(s0).addScaledVector(tD, u).distanceTo(p); } if (d < bast) { bast = d; ben = bn; tC.copy(s0).addScaledVector(tD, u); } } mest = 0.035; }
    else { tD.subVectors(T.hals, T.backen); const u = p ? Math.max(0.05, Math.min(0.95, tP.subVectors(p, T.backen).dot(tD) / tD.lengthSq())) : 0.35 + Math.random() * 0.45; tC.copy(T.backen).addScaledVector(tD, u); ben = u < 0.2 ? BEN.backen : u < 0.55 ? 'spine_02' : BEN.brost; mest = 0.1; hojdU = u; }
    if (p) tD.subVectors(p, tC); else tD.set(Math.random() - 0.5, (Math.random() - 0.5) * 0.6, Math.random() - 0.5).multiplyScalar(mest * 2); tD.addScaledVector(tR, -tD.dot(tR)); const vidSidan = p ? tD.length() : Math.random() < 0.2 ? 0.15 : 0.03; tD.clampLength(0, mest); tP.copy(tC).add(tD);      // kulans linje dras in mot mitten, så att fläcken hamnar på tyget
    const h = Math.hypot(tR.x, tR.z) || 1; s.knuff = { t: 0, ax: tR.z / h, az: -tR.x / h, styrka: huvud ? 1.3 : del === 'ben' ? 0.35 : 0.85 + Math.random() * 0.3, vrid: Math.max(-1, Math.min(1, (tD.z * tR.x - tD.x * tR.z) / 0.07)) * KNUFF.vrid, ben: del === 'ben' };
    s.sarBen = ben; s.sarPlats = huvud ? 'huvud' : del === 'ben' ? 'ben' : del === 'arm' ? 'arm' : ben === BEN.brost ? 'brost' : 'mage'; s.sarZon = huvud ? 'huvud' : del === 'ben' ? 'ben' : del === 'arm' ? 'axel' : sarzon(hojdU, vidSidan); s.sarHoger = ben === BEN.hoft.h || ben === BEN.kna.h; s.sarDel = del; s.sarFran = fran || P; if (tid - s.flackTid < 0.15) return; s.flackTid = tid; const langt = r || !s.ilag ? Math.max(0, Math.min(1, (Math.hypot(P.x - s.x, P.z - s.z) - 60) / 150)) : 0; blod.sar(s, ben, tP, tR, del, langt);
    if (Math.hypot(P.x - s.x, P.z - s.z) < KNUFF.avst || p) { blod.moln(tP, tR, huvud, false, langt); blod.stank(tP, tR, s.golv, huvud); }
  }
  // Knuffen, efter klippet: överkroppen kastas åt kulans håll och huvudet kommer efter. Ger hur mycket höften sjunker när benet viker sig (m). fri = 0 vid ett hörn eller ett fönster, där klippet håller vapnet.
  function stegaKnuff(s, dt, fri) {
    const k = s.knuff, B = s.B; k.t += dt; if (k.t > KNUFF.slut || !s.lever) { s.knuff = null; return 0; } const e = v => v <= 0 ? 0 : v < 0.07 ? mjukt(v / 0.07) : Math.exp((0.07 - v) / 0.17), v = e(k.t), L = s.stallning === 'ligg' ? 0.2 : 1, m = KNUFF.luta * k.styrka * L * fri * v;
    if (m > 0.001) { vridVarld(B.spine_01, q1.setFromAxisAngle(a.set(k.ax, 0, k.az), m * 0.45)); vridVarld(B.spine_02, q1.setFromAxisAngle(a, m * 0.55)); vridVarld(B.spine_02, q1.setFromAxisAngle(UPP, k.vrid * L * fri * v)); }
    vridVarld(B[BEN.hals], q1.setFromAxisAngle(a.set(k.ax, 0, k.az), (1.1 * e(k.t - 0.08) - 0.7 * v) * KNUFF.luta * k.styrka));
    return k.ben && L === 1 ? KNUFF.sank * fri * mjukt(Math.min(1, k.t / 0.13)) * (1 - mjukt(Math.max(0, Math.min(1, (k.t - 0.24) / 0.6)))) : 0;
  }
  // Den som träffas i huvudet är slapp innan han når marken: huvudet slängs åt kulans håll och armarna hänger. Nära marken tar klippet över.
  function slapp(s) {
    const B = s.B, m = s.golv ?? hojd(s.x, s.z), t = s.dodT, k = s.knuff; if (t > s.dodLangd) return;
    if (k) vridVarld(B[BEN.hals], q1.setFromAxisAngle(a.set(k.ax, 0, k.az), 0.62 * (t < 0.06 ? t / 0.06 : Math.exp((0.06 - t) / 0.22))));
    B.spine_02.getWorldPosition(tD); for (const sd of ['h', 'v']) { const [ua, la, ha] = s.arm[sd], over = Math.max(0, Math.min(1, (ua.getWorldPosition(a).y - m - 0.4) / 0.4)) * (1 - s.ik); if (over < 0.01) continue; tC.set(a.x - tD.x, 0, a.z - tD.z).normalize().multiplyScalar(0.3);          // utåt från kroppen, så att händerna inte går in i benen
      for (const [b0, b1, vikt] of [[ua, la, 0.9], [la, ha, 0.75]]) { b0.getWorldPosition(a); b1.getWorldPosition(b).sub(a).normalize(); c.set(b.x * 0.3, -1, b.z * 0.3).add(tC).normalize(); vridVarld(b0, q1.setFromUnitVectors(b, c), vikt * over); } }
  }
  // Hur kroppen rasar när kulan tog i huvudet: där han står, åt ett håll där det finns plats.
  let slumpa = Math.random;      // i filmen för två är slumpen densamma på båda telefonerna (s.filmfall, se js/fallen.js)
  function rasval(s, sprang, fran) {
    const kr = s.riktning + s.kroppsvinkel, H = s.F.klipp, kan = (n, r, d) => H[n] && fallfritt(s, r, d) ? n : null, v = fran ? Math.abs(vinkel(Math.atan2(fran.x - s.x, -(fran.z - s.z)) - kr)) : 1, sl = slumpa();
    const fram = () => kan('fallerFram', kr, FALLPLATS.fram), bak = () => kan('fallerSnabbt', kr + Math.PI, FALLPLATS.sida), sida = () => sl < 0.5 ? kan('fallerV', kr - Math.PI / 2, FALLPLATS.sida) || kan('fallerH', kr + Math.PI / 2, FALLPLATS.sida) : kan('fallerH', kr + Math.PI / 2, FALLPLATS.sida) || kan('fallerV', kr - Math.PI / 2, FALLPLATS.sida);
    const l = sprang || v > 2 ? [fram, sida, bak] : slumpa() < 0.5 ? [sida, bak, fram] : [bak, sida, fram]; for (const f of l) { const n = f(); if (n) return n; } return H.fallerV ? 'fallerV' : H.fallerSnabbt ? 'fallerSnabbt' : 'faller';
  }
  // Träffad i magen viker han sig framåt och går ner. Träffad i benet viker sig det benet, så han faller åt det hållet. null = det vanliga fallet.
  function sarfall(s, sprang) {
    if (sprang) return null; const kr = s.riktning + s.kroppsvinkel, H = s.F.klipp; if (s.sarPlats === 'mage' && H.fallerFram && fallfritt(s, kr, FALLPLATS.fram)) return 'fallerFram';
    if (s.sarPlats === 'ben') { const n = s.sarHoger ? 'fallerH' : 'fallerV'; if (H[n] && fallfritt(s, kr + (s.sarHoger ? 1 : -1) * Math.PI / 2, FALLPLATS.sida)) return n; } return null;
  }
  // Framåtböjningen och handen mot magen, 0–1, efter klippet och efter det vanliga greppet.
  function magvikt(s) { if (s.sarPlats !== 'mage' || s.stallning === 'ligg' || s.fallD) return 0; if (!s.lever) return s.dodT < MAGE.doTid ? mjukt(Math.min(1, s.dodT / MAGE.in)) * (1 - mjukt(Math.max(0, (s.dodT - MAGE.doTid * 0.55) / (MAGE.doTid * 0.45)))) : 0; const t = s.mageT; return t < 0 ? 0 : t < MAGE.in ? mjukt(t / MAGE.in) : 1 - mjukt(Math.max(0, Math.min(1, (t - MAGE.in - MAGE.kvar) / MAGE.ut))); }
  const magHand = { handled: new V(), Q: new Q(), pol: new V() };
  function hallForMagen(s, v) {
    const y = s.rot.rotation.y, fx = Math.sin(y), fz = Math.cos(y); s.B.spine_01.getWorldPosition(tD); tD.x += fx * 0.17; tD.z += fz * 0.17; tD.y += 0.02; tD.x += fz * 0.05; tD.z -= fx * 0.05;      // en bit framför magen, lite åt vänster
    q4.copy(s.gq).invert(); magHand.handled.copy(tD).sub(s.gp).applyQuaternion(q4); magHand.Q.copy(s.vap.grepp.v.Q); magHand.pol.set(fz, -0.7, -fx); arm(s, 'v', v, magHand);
  }
  // Går det att falla d meter åt det hållet? Inget i vägen i knähöjd, och ungefär lika högt.
  function fallfritt(s, r, d) {
    const fx = Math.sin(r), fz = -Math.cos(r); if (!K.fritt(s.x, s.y + 0.5, s.z, s.x + fx * d, s.y + 0.5, s.z + fz * d, 'kula')) return false;
    return s.golv != null || [0.5, 1].every(k => Math.abs(hojd(s.x + fx * d * k, s.z + fz * d * k) - s.y) < 0.4);
  }
  // En mur eller vägg strax bakom honom, minst midjehög: platsen och riktningen när han glider ner längs den.
  function murBakom(s, kr) {
    const bx = -Math.sin(kr), bz = Math.cos(kr); let f0 = null; for (const h of [0.35, 0.85, 1.2]) { const t = K.strale(s.x, s.y + h, s.z, bx, 0, bz, 1.2, 'kula'); if (!t || Math.abs(t.ny) > 0.3 || t.nx * bx + t.nz * bz > -0.8 || (f0 && Math.abs(t.t - f0.t) > 0.12)) return null; f0 = f0 || t; }
    const L = Math.hypot(f0.nx, f0.nz), nx = f0.nx / L, nz = f0.nz / L; return { x: s.x + bx * f0.t + nx * FALLPLATS.mur, z: s.z + bz * f0.t + nz * FALLPLATS.mur, r: Math.atan2(nx, -nz) };
  }
  // Hur han faller: den som springer faller framåt i farten. Annars bort från skottet, om det finns plats åt det hållet: bakåt, ner längs muren
  // bakom honom, framåt eller åt sidan. fran = { x, z } där skottet eller smällen kom ifrån. Finns ingen plats blir det som förut, bakåt.
  function fallval(s, sprang, fran) {
    const kr = s.riktning + s.kroppsvinkel, H = s.F.klipp, sl = slumpa(), kan = (namn, r, d) => H[namn] && fallfritt(s, r, d) ? namn : null, bak = H.fallerSnabbt && slumpa() < 0.4 ? 'fallerSnabbt' : 'faller';
    const fram = () => kan('fallerFram', kr, FALLPLATS.fram), vanster = () => kan('fallerV', kr - Math.PI / 2, FALLPLATS.sida), hoger = () => kan('fallerH', kr + Math.PI / 2, FALLPLATS.sida);
    if (sprang) { const r = s.styrd ? s.riktning : s.malR; for (const d of [0.9, 0]) if (H.fallerFram && fallfritt(s, r, FALLPLATS.fram + d)) { if (!s.styrd) s.fallM = { T: 0.55, x0: s.x, z0: s.z, r0: s.riktning, dx: Math.sin(r) * d, dz: -Math.cos(r) * d, dr: vinkel(r - s.kroppsvinkel - s.riktning) }; return 'fallerFram'; } }
    const v = fran ? vinkel(Math.atan2(fran.x - s.x, -(fran.z - s.z)) - kr) : (sl - 0.5) * 6.2;      // skottets håll räknat från kroppen: 0 rakt framifrån, plus från hans högra sida
    if (Math.abs(v) > 2.3) return fram() || bak;
    if (Math.abs(v) > 0.85) return (v > 0 ? vanster() : hoger()) || (sl < 0.5 ? fram() : null) || bak;
    if (H.sjunkerMotMur && !s.styrd) { const m = murBakom(s, kr); if (m) { s.fallM = { T: 0.6, mjuk: true, x0: s.x, z0: s.z, r0: s.riktning, dx: m.x - s.x, dz: m.z - s.z, dr: vinkel(m.r - s.kroppsvinkel - s.riktning) }; return 'sjunkerMotMur'; } }
    return (sl < 0.22 ? fram() : sl < 0.36 ? vanster() : sl < 0.5 ? hoger() : null) || bak;
  }
  // Fallen i modeller/soldatfall.glb (js/fallen.js). null = det blir ett av de gamla: vid ett hörn, i ett fönster, när han glider ner längs en mur bakom sig, eller när filen saknas.
  let provfall = null; const nyssFallna = [], platsFri = (s, kr, x, z) => {      // x åt hans vänster, z framåt. Fri linje i knähöjd, och marken får luta men inte ha ett steg
    const X = s.x + Math.sin(kr) * z - Math.cos(kr) * x, Z = s.z - Math.cos(kr) * z - Math.sin(kr) * x, d = Math.hypot(x, z); if (d < 0.35) return true; const y1 = s.golv ?? hojd(X, Z); if (!K.fritt(s.x, s.y + 0.55, s.z, X, y1 + 0.4, Z, 'kula')) return false; if (s.golv != null) return true;
    return Math.abs(y1 - s.y) < 1.05 * d && Math.abs(hojd((X + s.x) / 2, (Z + s.z) / 2) - (y1 + s.y) / 2) < 0.24; };
  function varnFramfor(s, kr) {
    // jordkanten är marken själv, säckar och murar är klossar: ta det högsta av dem, bit för bit framåt
    const V0 = FALL.varn, fx = Math.sin(kr), fz = -Math.cos(kr); let d0 = 0, topp = 0;
    for (let d = V0.fran; d < V0.till + 1; d += 0.08) {
      let y = (s.golv ?? hojd(s.x + fx * d, s.z + fz * d)) - s.y; for (let h = V0.hogst + 0.1; h > Math.max(y, 0.5); h -= 0.06) if (K.strale(s.x + fx * (d - 0.05), s.y + h, s.z + fz * (d - 0.05), fx, 0, fz, 0.1, 'kula')) { y = h; break; }
      if (!d0) { if (y < V0.lagst) { if (d > V0.till) return null; continue; } d0 = d; } if (d < d0 + 0.5) topp = Math.max(topp, y); else if (y > topp + 0.12) return null; else if (d > d0 + 0.9) break; }
    return d0 && topp <= V0.hogst ? { d: d0 - 0.04, topp } : null;
  }
  function nyttFall(s, sprang, fran, film) {
    const kr = s.riktning + s.kroppsvinkel, start = s.styrd ? s.stallning : fallstart(s.stallning, s.tp && s.tp.hk ? s.tp.hk.y - s.y : null), v = fran ? vinkel(Math.atan2(fran.x - s.x, -(fran.z - s.z)) - kr) : (slumpa() - 0.5) * 6.2; if (start === 'sta' && !sprang && !s.styrd && Math.abs(v) <= 0.85 && s.F.klipp.sjunkerMotMur && slumpa() < 0.6 && murBakom(s, kr)) return null;
    const vn = start === 'sta' && !sprang ? varnFramfor(s, kr) : null, fart = sprang ? s.styrd ? s.riktning : s.malR : kr;
    const k = provfall ? FALLKLIPP.find(q => q.namn === provfall) : valjFall({ zon: s.sarZon || 'brost', v, start, varn: !!vn, sprang, avstand: film && fran ? Math.hypot(fran.x - s.x, fran.z - s.z) : Math.hypot(P.x - s.x, P.z - s.z), film: !!s.styrd && !s.medspelare, finns: n => !!s.F.klipp[n], nyss: film ? [] : nyssFallna, slump: slumpa,
      fritt: q => { if (q.varn) return true; const [x0, x1, z0, z1] = q.plats, f = sprang ? FALL.sprang[q.namn] : 0, r = 0.2; return q.hall === 'stallet' || (platsFri(s, fart, q.hall === 'vanster' ? x1 - r : q.hall === 'hoger' ? x0 + r : 0, (q.hall === 'fram' ? z1 - r : q.hall === 'bak' ? z0 + r : 0) + f) && (q.hall === 'fram' || q.hall === 'bak' || (platsFri(s, fart, 0, z1 - r) && platsFri(s, fart, 0, z0 + r)))); } });
    if (!k) return null; nyssFallna.unshift(k.namn); nyssFallna.length = Math.min(nyssFallna.length, FALL.minne);
    if (sprang && !s.styrd) { const f = FALL.sprang[k.namn]; s.fallM = { T: 0.35 + f * 0.4, x0: s.x, z0: s.z, r0: s.riktning, dx: Math.sin(fart) * f, dz: -Math.cos(fart) * f, dr: vinkel(fart - s.kroppsvinkel - s.riktning) }; }
    else if (k.varn && !s.styrd) { const f = vn.d - FALL.varn.avstand; s.fallM = { T: 0.26 + 0.4 * Math.abs(f), mjuk: true, x0: s.x, z0: s.z, r0: s.riktning, dx: Math.sin(kr) * f, dz: -Math.cos(kr) * f, dr: 0 }; s.fallY = vn.topp - FALL.varn.topp; }
    return k;
  }
  // Kroppen följer med i fallet: glider vidare i farten, eller backar mot muren.
  function stegaFall(s) { const m = s.fallM, u = Math.min(1, s.dodT / m.T), k = m.mjuk ? u * u * (3 - 2 * u) : 1 - (1 - u) * (1 - u); s.x = m.x0 + m.dx * k; s.z = m.z0 + m.dz * k; s.riktning = m.r0 + m.dr * k; if (s.golv == null) s.y = hojd(s.x, s.z); if (u >= 1) s.fallM = null; }
  // del = 'huvud': då rasar han ihop där han står, utan att snubbla eller ta ett steg.
  function fall(s, fran = null, del = '') {
    const av = s.aker && !s.aker.sitter && s.aker.av || null; if (s.aker) { if (s.aker.sitter) { Object.assign(s, { lever: false, lage: 'dod', larm: false, dodT: 0, dodLangd: 0.6, rorSig: false, serNu: false, ras: false, polad: true, duns: null, vapenTaget: true }); if (s.aker.klipp) bytBas(s, s.aker.klipp = 'bilTraffad', 0.12); vid('fallen', s); return; } s.golv = av ? undefined : s.aker.golv; s.aker = null; s.y = s.golv ?? hojd(s.x, s.z); if (av) { s.stallning = 'sta'; s.fart = Math.hypot(av.vx, av.vz); s.rorSig = s.fart > 2.5; } }      // i lastbilen sjunker han ihop på sin plats (sitt), och från motorcykeln faller han av i farten (js/kurir.js)
    const liggHorn = !!s.hn && s.hnKlipp && s.stallning === 'ligg'; if (liggHorn) s.liggB = 0; if (s.hn) { s.riktning = s.hn.riktning; s.kroppsvinkel = 0; s.hn = s.hm = null; }             // vid ett hushörn står kroppen längs väggen, också när blicken går runt hörnet
    if (s.gomF || s.gomR > 0) { s.riktning += Math.PI * mjukt(s.gomR); s.x += s.gomX; s.z += s.gomZ; s.y = s.golv ?? hojd(s.x, s.z); s.gom = s.gomF = s.huvud = null; s.gomX = s.gomZ = s.gomR = 0; }      // i gömläget: han faller där han satt
    if (s.kastar) { const k = s.kastar; s.kastar = null; s.friH = 0; if (s.nade) s.nade.visible = false; if (!k.slappt && k.t >= FIENDEKAST.hand) k.slapp(handlage(s), s.falldAv); }      // träffas han med granaten i handen tappar han den vid fötterna
    let mur = null; s.fallH = av ? av.h : 0; if (s.klattrar) { const { q, t } = s.klattrar, f = overfall(t); mur = { x0: s.x, z0: s.z, r0: s.riktning }; s.klattrar = null; s.x = q.ax + Math.sin(q.r) * f; s.z = q.az - Math.cos(q.r) * f; s.y = hojd(s.x, s.z); s.fallH = Math.max(0, s.tp.backen.y - s.y - 0.95); s.stallning = 'sta'; s.fart = 0; }      // på väg över en mur: han faller ner på den sida han är närmast (fallH = så högt är han)
    const sprang = s.rorSig && s.fart > 2.5 && !s.backar; s.dyk = -1; s.tecken = null; s.friV = 0; s.fallM = null;
    const film = s.filmfall; s.filmfall = null; slumpa = film ? froslump(film.fro) : Math.random; if (film && film.zon) s.sarZon = film.zon;
    s.lever = false; s.fk = null; s.dold = false; s.lage = 'dod'; s.larm = false; s.dodT = 0; s.rorSig = false; s.serNu = false; s.ras = del === 'huvud';
    // geväret faller ur händerna och blir liggande på marken
    s.fp0.copy(s.gp); s.fq0.copy(s.gq); const sid = s.rot.rotation.y + 1.2 + slumpa() * 0.8; s.fp1.set(s.x - Math.cos(sid) * 0.55, 0, s.z + Math.sin(sid) * 0.55); s.fp1.y = (s.golv ?? hojd(s.fp1.x, s.fp1.z)) + 0.03;
    s.fq1.setFromAxisAngle(UPP, sid).multiply(q1.setFromAxisAngle(ZAX, Math.PI / 2));
    if (liggHorn) { a.set(0, 0, -1).applyQuaternion(s.gq); b.set(1, 0, 0).applyQuaternion(s.gq); s.fp1.set(s.gp.x, (s.golv ?? hojd(s.gp.x, s.gp.z)) + 0.03, s.gp.z); s.fq1.setFromAxisAngle(UPP, Math.atan2(-a.x, -a.z)).multiply(q1.setFromAxisAngle(ZAX, b.y < 0 ? -Math.PI / 2 : Math.PI / 2)); }      // liggande vid ett hushörn: geväret ligger kvar där det är
    s.duns = null; const nytt = liggHorn || s.fkV > 0.3 ? null : nyttFall(s, sprang, fran, !!film); s.fallD = nytt; s.handBlod = false;
    if (nytt) { const ak = s.akt[nytt.namn], lj = FALL.ljud[nytt.hall]; ak.reset(); ak.setEffectiveTimeScale(1); ak.play(); tona(s, ak, s.akt[s.bas] ? (s.ras ? 0.07 : 0.12) : 0); s.dodLangd = nytt.langd; s.bas = nytt.namn; s.duns = { vad: lj[0], om: Math.max(0, nytt.duns - lj[1]) }; }
    else if (s.stallning === 'ligg') s.dodLangd = s.ras ? 0.4 : 0.7;
    else { const namn = s.ras ? rasval(s, sprang, fran) : sarfall(s, sprang) || fallval(s, sprang, fran), ak = s.akt[namn], lj = FALLJUD[namn], R = s.ras && RAS[namn], fart = R ? R.fart : s.sarPlats === 'mage' ? 0.72 : s.sarPlats === 'ben' ? 1.15 : 1; if (ak) { ak.reset(); ak.setEffectiveTimeScale(fart); if (R) ak.time = s.stallning === 'kna' ? R.kna : R.fran; else if (s.stallning === 'kna') ak.time = FALLSTART[namn] || ak.getClip().duration * 0.24; ak.play(); tona(s, ak, s.akt[s.bas] ? (R ? 0.1 : 0.18) : 0); s.dodLangd = (ak.getClip().duration - ak.time) / fart; s.bas = namn; if (lj) s.duns = { vad: lj[0], om: Math.max(0, lj[1] - ak.time) / fart }; } }      // duns: vilket ljud kroppen gör, och om hur länge
    if (s.golv == null) s.fq1.premultiply(q1.setFromUnitVectors(UPP, marknormal(s.fp1.x, s.fp1.z, a)));      // geväret ligger efter marken, också i en backe
    if (mur) { const m = s.fallM || { dx: 0, dz: 0, dr: 0, T: 0 }; s.fallM = { ...mur, T: Math.max(0.42, m.T), mjuk: false, dx: s.x + m.dx - mur.x0, dz: s.z + m.dz - mur.z0, dr: m.dr }; s.x = mur.x0; s.z = mur.z0; }
    if (av) { const m = s.fallM || { dx: 0, dz: 0, dr: 0, T: 0 }; s.fallM = { x0: s.x, z0: s.z, r0: s.riktning, T: Math.max(0.9, m.T), mjuk: false, dx: m.dx + av.vx * 0.42, dz: m.dz + av.vz * 0.42, dr: m.dr }; }
    if ((film || Math.hypot(P.x - s.x, P.z - s.z) < 340) && slumpa() < (s.ras ? HJALM.huvud : HJALM.annars)) { const d = fran ? Math.hypot(s.x - fran.x, s.z - fran.z) || 1 : 1; hjalmar.tappa(s, fran ? tR.set((s.x - fran.x) / d, 0, (s.z - fran.z) / d) : tR.set(0, 0, 0), s.ras); }
    slumpa = Math.random; vid('fallen', s);
  }
  // Spelarens egen kula tog i soldaten. punkt = var. Reglerna för hur mycket en träff tar står i js/traffregler.js.
  function traffad(s, del, riktning, punkt = null, kikare = false) {
    if (!s.lever) return; const knuff = s.knuff; traffbild(s, del, P, riktning, punkt); if (s.styrd) { s.knuff = knuff; return; } s.beskjuten = (s.beskjuten || 0) + 1; const m = traffskada(del, 'soldat', kikare); if (s.ilag) return skadaLag(s, m, { av: 'jag', del, fran: P, sedd: true });           // en motspelare över nätet äger sin egen hälsa: träffen skickas till hen (js/nat/natspel.js)
    if (!traffRaknas(s, m, tid)) return; s.halsa -= m; if (s.halsa <= 0) return fall(s, P, del);
    rycka(s);
    larma(s, a.set(P.x, P.y, P.z)); s.nastaSkott = Math.max(s.nastaSkott, 1.1 + Math.random()); larmaNara(s);
  }
  // Kulans stråle mot soldaternas träffytor. Ger närmaste träff: { t, soldat, del }. hinder = där kulan tar i en mur eller i marken (js/traffyta.js).
  let egenEld = false;      // sant mot datorn: spelarens kula tar i de egna kamraterna också (Fredrik 1 januari: "det blir ingen träff fast man träffar")
  function strale(o, r, tmax, hinder = Infinity) {
    let bast = null;
    for (const s of lista) {
      if (!s.lever || s.omrade !== P.omrade || s.synlig === false || s.skyddad || (s.ilag && s.sida === 0 && (!egenEld || (s.aker && s.aker.sar)))) continue;      // skyddad: en motspelare som nyss har börjat om
      const lg = s.stallning === 'ligg', R1 = lg ? 2.3 : 1.82, cx = s.x - o.x, cy = s.y + (lg ? 0.2 : 0.85) - o.y, cz = s.z - o.z, tm = cx * r.x + cy * r.y + cz * r.z; if (tm < -R1 || tm > tmax + R1 || cx * cx + cy * cy + cz * cz - tm * tm > R1 * R1) continue;      // en liggande kropp sträcker sig två meter bakåt från huvudet
      const h = kroppstraff(o, r, s.tp, tmax, hinder); if (h && (!bast || h.t < bast.t) && !(s.ilag && s.sida === 0 && h.t < 1.2)) bast = { t: h.t, soldat: s, del: h.del };      // en kamrat tätt intill, axel mot axel, är inte i vägen
    }
    return bast;
  }
  // Kamraten som står i skottlinjen, eller null: namnet visas i siktet innan man skjuter.
  function kamratUnder(o, r, langst = 420) {
    let b = null, bt = langst; for (const s of lista) {
      if (!s.ilag || s.sida !== 0 || !s.lever || s.synlig === false || s.omrade !== P.omrade) continue; const h = s.stallning === 'ligg' ? 0.2 : s.stallning === 'kna' ? 0.65 : 0.95, x = s.x - o.x, y = s.y + h - o.y, z = s.z - o.z, l = x * r.x + y * r.y + z * r.z; if (l < 1.2 || l > bt) continue;
      if (!kroppstraff(o, r, s.tp, langst, Infinity) && (l < 8 || Math.hypot(x - r.x * l, (y - r.y * l) * 0.55, z - r.z * l) > 0.3 + l * 0.0015)) continue; if (!K.strale(o.x, o.y, o.z, r.x, r.y, r.z, Math.max(0.1, l - 0.6), 'kula', { mark: false })) { b = s; bt = l; }
    } return b;
  }
  // Vilken del av soldaten är närmast kulans linje, och hur långt bort? Används när en synlig fiende ligger under hårkorset fast linjen går strax utanför de enkla träffytorna.
  function narmastDel(s, o, r) {
    const tp = s.tp, Y = TRAFFYTOR; let b = null; const prova = (s0, s1, radie, namn) => { motStracka(o, r, s0, s1, RS); const m = RS.d - radie; if (!b || m < b.m) b = { m, t: Math.max(0, RS.t - radie * 0.8), del: namn }; };
    prova(tp.hk, tp.hk, Y.huvud.radie + 0.02, 'huvud'); prova(tp.hals, tp.backen, Y.kropp.radie, 'kropp'); prova(tp.hoftH, tp.knaH, Y.ben.radie, 'ben'); prova(tp.knaH, tp.fotH, Y.ben.radie, 'ben'); prova(tp.hoftV, tp.knaV, Y.ben.radie, 'ben'); prova(tp.knaV, tp.fotV, Y.ben.radie, 'ben');
    prova(tp.axelH, tp.armbH, Y.arm.radie, 'arm'); prova(tp.armbH, tp.handH, Y.arm.radie, 'arm'); prova(tp.axelV, tp.armbV, Y.arm.radie, 'arm'); prova(tp.armbV, tp.handV, Y.arm.radie, 'arm'); return b;
  }
  // Fienderna i var sin ren färg, för provet under hårkorset (js/siktbild.js). De ritas sist, så att rök och glas inte blandar sig i färgen, men det som står framför dem skymmer som vanligt.
  const maskmat = [], maskspar = []; const maskvem = (r, g, b) => g === 255 && b === 0 && r && r % 4 === 0 ? lista[r / 4 - 1] || null : null;
  function maska(pa) {
    if (!pa) { for (const [n, m, ro] of maskspar) { n.material = m; n.renderOrder = ro; } maskspar.length = 0; return null; }
    for (let i = 0; i < Math.min(62, lista.length); i++) { const s = lista[i]; if (!s.lever || !s.rot.visible || s.omrade !== P.omrade || s.synlig === false || s.skyddad || (s.ilag && s.sida === 0)) continue;
      const m = maskmat[i] = maskmat[i] || new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB((i + 1) * 4 / 255, 1, 0), fog: false, toneMapped: false, transparent: true }); s.rot.traverse(n => { if (n.isMesh) { maskspar.push([n, n.material, n.renderOrder]); n.material = m; n.renderOrder = 1e6; } }); }
    return maskvem;
  }
  // mot = sidan som granaten skadar i ett lag: 1 när den är min eller en kamrats, 0 när motspelaren har kastat den.
  function explosion(pos, R0, fran, mot = 1) {
    let fallna = 0;
    for (const s of lista) {
      if (s.omrade !== P.omrade || !s.lever || s.styrd || s.synlig === false || s.skyddad || (mot === 0 && !s.ilag)) continue; const hy = s.stallning === 'ligg' ? 0.25 : 0.9, dd = Math.hypot(s.x - pos.x, s.y + hy - pos.y, s.z - pos.z);
      if (s.ilag) { s.vaksam = 12; if (dd < 60) s.hort = { x: pos.x, z: pos.z, t: 0, d: dd }; if (s.sida !== mot) continue; }
      if (dd < R0 && K.fritt(pos.x, pos.y + 0.35, pos.z, s.x, s.y + hy, s.z, 'kula')) { const k = 1 - dd / R0; s.halsa -= 260 * k * k * (s.stallning === 'ligg' ? 0.7 : 1) + (dd < R0 * 0.35 ? 100 : 0); if (s.halsa <= 0) { s.falldAv = mot === 1 ? 'jag' : 'mot'; fall(s, pos); fallna++; continue; } if (s.ilag) s.beskjuten = (s.beskjuten || 0) + 1; }
      if (dd < 130 && !s.passiv && !s.ilag) { s.vaksam = 12; if (!s.larm) s.sedd.set(fran ? fran.x : pos.x, fran ? fran.y || pos.y : pos.y, fran ? fran.z : pos.z); s.upptackt = Math.max(s.upptackt, 0.6); }
    }
    return fallna;
  }
  function hordSkott(x, z) { lag.hordes(jag, x, z); for (const s of lista) { if (!s.lever || s.passiv || s.styrd || s.ilag || s.omrade !== P.omrade) continue; if (s.larm && s.serNu) egetSkott(s.inr); const dd = Math.hypot(s.x - x, s.z - z); if (dd > 240) continue; s.vaksam = 10; if (!s.larm) s.sedd.set(x, hojd(x, z), z); s.upptackt = Math.max(s.upptackt, dd < 90 ? 0.75 : 0.45); } }

  // ---------- en soldat som styrs utifrån: motspelaren över nätet ----------
  // Samma kropp, klipp, gevär och träffytor som de datorstyrda. Skillnaden är bara vem som bestämmer: här kommer läget utifrån.
  // def: { roll, vapen, figur } för motspelarens soldater (js/nat/gruppnat.js). Utan def är det motspelaren själv.
  // slappStyrd: kroppen behövs inte längre. Nästa skapaStyrd med samma slags soldat tar den, så att byten mellan duell och ensamspel inte fyller minnet.
  const slappta = [], slag = d => [d.sida, d.figur, d.roll, d.vapen].join();
  function slappStyrd(s) { if (s && s.styrd && !slappta.includes(s)) { s.synlig = false; slappta.push(s); } }
  function skapaStyrd(def = {}) {
    const gammal = slappta.find(s => s.slag === slag(def)); if (gammal) { slappta.splice(slappta.indexOf(gammal), 1); return gammal; }
    const s = skapa({ x: 0, z: 0, riktning: 0, ...def }, lista.length, 'a', false); Object.assign(s, { styrd: true, synlig: false, fart: 0, stig: 0, villSikta: false, krypFas: 0 }); s.rot.visible = s.gevar.visible = false; s.slag = slag(def); lista.push(s); return s;
  }
  // m = { x, y, z, riktning, stig, stallning, fart, backar, siktar, lever, omrade, ksp } eller null (motspelaren syns inte).
  // ksp = motspelaren bär kulsprutan. Alla andra vapen ritas som ett gevär.
  function styr(s, m) {
    if (!m) { s.synlig = false; return; }
    s.def.ksp = !!m.ksp && !!VM.ksp; s.spelarvapen = m.spelarvapen || null; bytVapen(s, VM[m.spelarvapen ? figurvapen(m.spelarvapen) : m.vapen] || (s.def.ksp ? VM.ksp : VM.gevar));
    if (!s.synlig) { s.synlig = true; s.sikt = 0; s.liggB = m.stallning === 'ligg' ? 1 : 0; }
    if (m.lever || s.lever) s.riktning = m.riktning;                                          // den som har fallit ligger still, också när den andra spelaren vrider sin telefon
    s.omrade = m.omrade; s.x = m.x; s.y = m.y; s.z = m.z; s.stig = m.stig; s.stallning = m.stallning; s.fart = m.fart; s.backar = !!m.backar; s.villSikta = m.siktar; s.skyddad = !!m.skyddad; s.laddar = !!m.laddar; s.kurar = !!m.kurar; s.vidFonster = !!m.fonster; s.manniska = !!m.spelarvapen;
    s.hm = m.lever && m.hornSida ? Object.assign(s.hm || {}, { sida: m.hornSida, riktning: m.hornR, u: m.hornU, siktar: !!m.siktar, nere: !!m.nere, granat: !!m.granat, kastar: !!m.kastar }) : null; s.ogaIn = m.oga || 0;
    if (!m.lever && s.lever) { const nyss = tid - s.sarTid < 1.5; if (!nyss) s.filmfall = null; fall(s, nyss ? s.sarFran : null, nyss ? s.sarDel : ''); }
    else if (m.lever && !s.lever) { s.liggB = m.stallning === 'ligg' ? 1 : 0; Object.assign(s, { lever: true, klar: false, halsa: 100, ik: 1, dodT: 0, sikt: 0, rekyl: 0, bas: null }); renSoldat(s); s.mixer.stopAllAction(); s.klippKand = false; bytBas(s, s.stallning, 0); s.gevar.visible = true; }
  }
  // Motspelaren sköt: flamma vid soldatens egen mynning, rekyl och ljud därifrån. riktning = [x, y, z]. forst = första skottet i en skur. Ger mynningens plats.
  function styrdSkott(s, riktning, ljudnamn, forst) {
    if (!s.lever || s.synlig === false || s.omrade !== P.omrade) return null;
    if (s.stallning !== 'ligg') s.hoftV = 1;
    a.copy(s.vap.myn).applyQuaternion(s.gq).add(s.gp); b.set(riktning[0], riktning[1], riktning[2]); fx.mynning(a, b); s.rekyl = s.vap.ksp ? 0.35 : 1; if (s.fk) s.fk.skottT = 0; if (s.hn) s.hn.skottT = 0; if (s.medspelare && s.vap.bult) { s.bult = 0.55 + Math.random() * 0.2; s.bultT = 0; } if (ljudnamn) ljud.S.skott(ljudnamn, a.clone(), forst); return a;
  }
  // Jag träffade motspelaren, och träffen räknades: hen rycker till.
  // De andra kulorna (en kamrats, av = han som sköt) syns först här. Faller hen strax efter ett skott i huvudet rasar hen ihop också på den här telefonen.
  function styrdTraff(s, { av = 'jag', del = 'kropp', fran = null, punkt = null } = {}) { if (!s.lever) return; if (av !== 'jag') traffbild(s, del, fran, null, punkt); else { traffknuff(s, del); s.sarDel = del; s.sarFran = P; } s.sarTid = tid; rycka(s); }
  function traffknuff(s, del) { const h = Math.hypot(s.x - P.x, s.z - P.z) || 1; s.knuff = { t: 0, ax: (s.z - P.z) / h, az: -(s.x - P.x) / h, styrka: del === 'huvud' ? 1.3 : del === 'ben' ? 0.35 : 1, vrid: (Math.random() < 0.5 ? -1 : 1) * KNUFF.vrid * 0.6, ben: del === 'ben' }; }
  function styrdSteg(s, dt) {
    s.golv = s.y - hojd(s.x, s.z) > 0.15 ? s.y : undefined;            // i ett hus: kroppen lutas efter golvet, inte efter marken under
    const fart = s.fart || 0, ror = fart > 0.12; s.rorSig = ror; s.krypFas += fart * dt / 0.3;
    // Motspelaren kan titta åt ett annat håll än hen går. Då vrids höften och benen åt det håll figuren verkligen flyttar sig (högst 63 grader), och går det bakåt spelas stegen baklänges.
    if (s.manniska) { const vx = s.x - (s.fx ?? s.x), vz = s.z - (s.fz ?? s.z), hopp = Math.hypot(vx, vz) > 1; s.fx = s.x; s.fz = s.z; const tr = 1 - Math.exp(-dt / 0.1); s.rx = hopp ? 0 : (s.rx || 0) + (vx - (s.rx || 0)) * tr; s.rz = hopp ? 0 : (s.rz || 0) + (vz - (s.rz || 0)) * tr;
      let sid = 0; if (ror && Math.hypot(s.rx, s.rz) > 0.04 * dt) { const dm = vinkel(Math.atan2(s.rx, -s.rz) - s.riktning), bak = Math.abs(dm) > (s.benBak ? 1.6 : 1.9); s.benBak = bak; s.backar = bak; sid = s.stallning === 'ligg' ? 0 : Math.max(-1.1, Math.min(1.1, bak ? dm - Math.sign(dm) * Math.PI : dm)); }
      s.sidled = (s.sidled || 0) + (sid - (s.sidled || 0)) * (1 - Math.exp(-dt * 9)); }
    const bas = s.stallning === 'sta' ? (fart > 2.4 && s.F.klipp.spring && !s.backar ? s.medspelare && s.F.klipp.springLag ? 'springLag' : 'spring' : ror ? 'ga' : 'sta') : s.stallning === 'kna' ? (ror && s.F.klipp.knaGa ? 'knaGa' : s.kurar && s.F.klipp.kura ? 'kura' : 'kna') : ror && s.F.klipp.kryp ? 'kryp' : 'ligg';
    // stegen följer farten, och klippet spelas baklänges när motspelaren backar
    // vid ett fönster (m.fonster, js/nat/gruppnat.js): samma bräda på den här telefonen
    if (!s.vidFonster) s.horn = null; else if (!s.fk && !s.horn && hornplatser && s.F.klipp.hornSta) s.horn = hornNara(s);      // samma flagga för fönster och hörn: båda telefonerna har samma bana och hittar samma plats
    if (s.horn) s.hornUt = s.villSikta; stegaHornplats(s, dt);
    if (s.vidFonster && !s.fk && !s.horn && s.F.klipp.fonsterSta) { const w = fonsterNara(s); if (w) s.fk = { w, vill: 'nere', nu: s.kurar ? 'nere' : s.stallning === 'sta' ? 'sta' : 'kna' }; } else if (!s.vidFonster) s.fk = null; if (!s.fk) s.dold = false;
    if (s.fk) { s.fk.vill = s.kurar ? 'nere' : s.stallning === 'sta' ? 'sta' : 'kna'; stegaFonster(s, dt); } else if (!stegaHorn(s, dt)) bytBas(s, bas, 0.22); if (!s.fk && !s.hnKlipp && KLIPPFART[bas] && s.akt[bas]) s.akt[bas].setEffectiveTimeScale((s.backar ? -1 : 1) * Math.max(0.3, Math.min(2.3, fart / KLIPPFART[bas])));
    if (s.bult > 0) { s.bult -= dt; if (s.bult <= 0) ljud.S.fiendeBult(s.gp.clone()); }
    const uppratt = s.hn && !s.hn.nere && s.stallning !== 'ligg';                             // vid ett hushörn hålls vapnet upprätt tills han är nästan ute med siktet inne
    const vill = uppratt ? (s.hn.siktar && s.hn.vu > 0.5 ? 1 : 0) : s.villSikta || s.stallning === 'ligg' || (s.stallning === 'kna' && !ror && !s.medspelare && !s.kurar) ? 1 : 0; s.sikt += Math.max(-dt * 1.6, Math.min(dt * 2.6, vill - s.sikt));
    const hoft = s.stallning !== 'ligg' && bas !== 'spring' && !uppratt ? 1 : 0; s.hoftV = Math.max(0, Math.min(1, (s.hoftV || 0) + (hoft ? dt * 4 : -dt * 3)));
    const v = Math.max(s.sikt, 0.85 * s.hoftV); s.kroppsvinkel = BLAD[s.stallning] * v * v * (3 - 2 * v) * (s.manniska ? 1 - Math.min(1, Math.abs(s.sidled) / 1.1) : 1) + (s.manniska ? s.sidled : 0);
    // Bakom en mur, en vall eller en fönsterbräda: ögats höjd kommer över nätet, och höften höjs eller sänks lika mycket (flyttaKropp).
    if (s.ogaSt !== s.stallning) { s.ogaSt = s.stallning; s.ogaT = 0; } else s.ogaT += dt;
    const od = s.ogaIn && MUR.vanlig[s.stallning] && !s.hn && !s.fk && !ror && s.ogaT > MUR.vanta && Math.abs(s.ogaIn - MUR.vanlig[s.stallning]) > MUR.minst ? Math.max(MUR.ner, Math.min(MUR.upp, s.ogaIn - MUR.figur[s.stallning])) : 0;
    s.ogaD += (od - s.ogaD) * (1 - Math.exp(-dt / MUR.tid)); if (!od && Math.abs(s.ogaD) < 0.003) s.ogaD = 0;
  }

  // ---------- vid ett hushörn (js/hornfigur.js) ----------
  // Motspelaren står i hörnläget. Finns figurens egna klipp för hörnet och ställningen spelas de. Annars står han som vanligt och flyttaKropp
  // lutar honom så att huvudet hamnar där spelarens öga är. Ger true när ett av hörnets klipp spelas.
  const q3b = new Q(), q4b = new Q(), HF1 = new THREE.Matrix4(), HF2 = new THREE.Matrix4(), HK = {}, gevarslikt = v => !v.ksp && !v.kpist && !/^(colt|p38)$/.test(v.namn);
  const stallningstid = (s, bada) => !/Ligg/.test(bada) ? HORNFIGUR.stallning : /Kna/.test(bada) || (s.styrd && !s.medspelare) ? HORNFIGUR.stallningLigg : HORNFIGUR.staLigg;       // bada = från och till
  function stegaHorn(s, dt) {
    if (!s.hm) { s.hn = null; s.hnKlipp = false; s.hnDel = null; return false; } if (!s.hn) s.hn = s.hnW = nyttHorn(s.hm); const h = foljHorn(s.hn, s.hm, dt);
    s.hnKlipp = !h.nere && harHornklipp(h, s.stallning, s.F.klipp) && !!s.prop;
    const bak = s.stallning === 'ligg' && !h.nere && !s.hnKlipp ? FINJUST.liggBak * (1 - mjukt(Math.min(1, h.vu / 0.6))) : 0; s.hnBak = s.hnF > 0.01 ? (s.hnBak || 0) + (bak - (s.hnBak || 0)) * (1 - Math.exp(-dt / 0.1)) : bak;
    if (!s.hnKlipp) { s.hnDel = null; s.hnByt = 0; return false; }
    const del = hornDel(h, s.stallning), k = hornklipp(h, dt, n => s.F.klipp[n].duration, HK, del); s.hnByt = typeof s.hnDel === 'string' && s.hnDel !== del ? stallningstid(s, s.hnDel + del) : Math.max(0, (s.hnByt || 0) - dt); bytBas(s, k.namn, Math.max(k.ton, s.hnByt)); s.hnDel = del; if (k.tid !== null) { const ak = s.akt[k.namn]; ak.setEffectiveTimeScale(0); ak.time = k.tid; } return true;
  }
  // Flyttar överkroppen utan att fötterna flyttas: höften en bit, knäna räknas om, och ryggen lutar resten. k = hur mycket av hörnläget som gäller.
  const FL = {}, DF = {}, KN = {}, BENEN = { h: { L1: 0, L2: 0, kna: new V(), fot: new V(), pol: new V(), dir: new V() }, v: { L1: 0, L2: 0, kna: new V(), fot: new V(), pol: new V(), dir: new V() } };
  // Var ögat ska vara i hörnläget: spelarens ögonväg (js/horn.js). Den som ligger och inte är ute ligger en bit längre bak.
  function malOga(s, ut) {
    const h = s.hnW, st = s.stallning; huvudflytt(h, st, FL); const bak = s.hnBak || 0;
    return ut.set(s.x + FL.x - Math.sin(h.riktning) * bak, s.y + (st === 'ligg' ? 0.33 : MUR.vanlig[st]) + FL.y, s.z + FL.z + Math.cos(h.riktning) * bak);
  }
  function finjustera(s, hf, hh, dt) {
    const r = 1 - Math.exp(-dt / FINJUST.tid), J = s.just, horn = hf > 0.98 && s.hnW && s.hn, mur = !horn && Math.abs(s.ogaD) > 0.02 && s.ogaIn;
    if (hh > 0.02) { hogerOga(s, hh, a); J.addScaledVector(b.copy(s.hnOga).sub(a), r).clampLength(0, FINJUST.mest); if (s.stallning === 'ligg') J.y = 0; return; }
    if (!horn && !mur) { if (hf < 0.01) { J.x -= J.x * r; J.z -= J.z * r; } J.y -= J.y * r; if (J.lengthSq() < 1e-7) J.set(0, 0, 0); return; }
    a.set(...KIND.oga).applyMatrix4(s.B[BEN.huvud].matrixWorld); if (horn) malOga(s, b); else b.set(a.x, s.y + s.ogaIn, a.z); J.addScaledVector(b.sub(a), r); if (s.stallning === 'ligg') J.y = 0;
    J.x = Math.max(-FINJUST.mest, Math.min(FINJUST.mest, J.x)); J.y = Math.max(-FINJUST.mest, Math.min(FINJUST.mest, J.y)); J.z = Math.max(-FINJUST.mest, Math.min(FINJUST.mest, J.z));
  }
  // mal = dit ögat ska, när kroppen kommer från ett av hörnets klipp (siktaHoger).
  function flyttaKropp(s, k, mal = null) {
    const B = s.B, huvud = B[BEN.huvud], hoft = B[BEN.backen], rygg = B.spine_01, liggande = s.stallning === 'ligg'; let x = 0, y = s.ogaD + s.just.y, z = 0;
    if (mal) { hogerOga(s, k, a); x = mal.x - a.x + s.just.x * k; y = mal.y - a.y + s.just.y * k; z = mal.z - a.z + s.just.z * k; }
    else if (Math.abs(s.tvist) > 0.002) { vridVarld(B.spine_02, q1.setFromAxisAngle(UPP, -s.tvist * 0.5)); vridVarld(rygg, q1.setFromAxisAngle(UPP, -s.tvist * 0.5)); }
    if (!mal && k > 0 && s.hnW) { malOga(s, c); a.set(...KIND.oga).applyMatrix4(huvud.matrixWorld); x = (c.x - a.x + s.just.x) * k; z = (c.z - a.z + s.just.z) * k; y += FL.y * k; }
    if (liggande) { s.rot.position.x += x; s.rot.position.z += z; s.rot.updateMatrixWorld(true); return; }
    FL.x = x; FL.y = y; FL.z = z; delaFlytt(FL, huvud.getWorldPosition(b).y - rygg.getWorldPosition(a).y, DF);
    for (const sd of SIDPAR) { const L = BENEN[sd]; B[BEN.hoft[sd]].getWorldPosition(a); B[BEN.kna[sd]].getWorldPosition(L.kna); B[BEN.fot[sd]].getWorldPosition(L.fot); L.L1 = a.distanceTo(L.kna); L.L2 = L.kna.distanceTo(L.fot); L.dir.subVectors(L.fot, L.kna).normalize();
      L.pol.addVectors(a, L.fot).multiplyScalar(-0.5).add(L.kna).multiplyScalar(6); const v = s.rot.rotation.y; L.pol.x += Math.sin(v) * 0.25; L.pol.z += Math.cos(v) * 0.25; }      // knät fortsätter peka dit det pekar. Är benet rakt pekar det framåt
    hoft.getWorldPosition(a); a.x += DF.hx; a.y += DF.hy; a.z += DF.hz; hoft.position.copy(hoft.parent.worldToLocal(a)); hoft.updateMatrixWorld(true);
    for (const sd of SIDPAR) {
      const L = BENEN[sd], lar = B[BEN.hoft[sd]], vad = B[BEN.kna[sd]], fot = B[BEN.fot[sd]]; lar.getWorldPosition(a); knaplats(a, L.fot, L.L1, L.L2, L.pol, KN);
      if (KN.fattas > 0.002) { d.subVectors(a, L.fot).normalize(); L.fot.addScaledVector(d, KN.fattas); fot.position.copy(fot.parent.worldToLocal(b.copy(L.fot))); fot.updateMatrixWorld(true); }      // benet räcker inte: hälen lyfter lite
      vad.getWorldPosition(b); q1.setFromUnitVectors(b.sub(a).normalize(), c.set(KN.x, KN.y, KN.z).sub(a).normalize()); vridVarld(lar, q1);
      vad.getWorldPosition(b); f.copy(L.dir).applyQuaternion(q1); q1.setFromUnitVectors(f, c.subVectors(L.fot, b).normalize()); vridVarld(vad, q1);
    }
    if (DF.vinkel > 0.001) vridVarld(rygg, q1.setFromAxisAngle(a.set(DF.ax, 0, DF.az), DF.vinkel));
  }
  // Vid ett hörn till vänster är klippen vänsterhänta, men ingen skjuter från vänster axel. Benen, höften och platsen kommer från klippet där han
  // tittar ut. Här vrids bröstet så att höger axel får kolven, och ögat hålls kvar där klippet har det. k = 0–1 (hogerAxel i js/hornfigur.js).
  // Sedan läggs geväret, kinden och händerna som på den vanliga figuren (stallGevar, laggKind och arm).
  const HOGER = { vrid: { sta: 0.55, kna: 0.6, ligg: 0.15 }, mest: 1.1, armbage: -1.7, bage: { sta: 0.06, kna: 0.08, ligg: 0.16 }, oga: [0, 0.075, 0.085] };      // axlarna åt höger om skottlinjen (radianer), högst så mycket vridning, vänster armbåge in under geväret (husväggen är till vänster), så långt förbi hörnet går geväret på vägen från marken till axeln (m), och kamerans plats i klippens huvud (m)
  const hogerOga = (s, k, ut) => ut.set(...HOGER.oga).lerp(b.set(...KIND.oga), k).applyMatrix4(s.B[BEN.huvud].matrixWorld);      // från kamerans plats i klippets huvud till ögat som siktar
  function siktaHoger(s, k, hk) {
    const B = s.B; s.hnOga.set(...HOGER.oga).applyMatrix4(B[BEN.huvud].matrixWorld); huvudflytt(s.hnW, s.stallning, FL); s.hnOga.addScaledVector(c.set(FL.x, FL.y, FL.z), hk); huvudflytt(s.hnW, s.stallning, FL, 0); s.hnOga.addScaledVector(c.set(FL.x, FL.y, FL.z), -hk);      // den som siktar lutar sig lite längre ut än den som tittar
    s.arm.v[0].getWorldPosition(a); s.arm.h[0].getWorldPosition(b);
    const v = Math.max(-HOGER.mest, Math.min(HOGER.mest, vinkel(s.riktning + HOGER.vrid[s.stallning] - Math.atan2(b.z - a.z, b.x - a.x)))) * k; q1.setFromAxisAngle(UPP, -v * 0.5); vridVarld(B.spine_01, q1); vridVarld(B.spine_02, q1.setFromAxisAngle(UPP, -v * 0.5)); flyttaKropp(s, k, s.hnOga);
  }
  // Geväret följer klippets led (Prop_R). Andra vapen än gevär läggs med sitt grepp där gevärets grepp är, och händerna tar sina egna grepp.
  function hornGevar(s, k) {
    if (s.hnKlipp) { (s.hnVrid ? HF1.multiplyMatrices(s.hnV, s.prop.matrixWorld) : s.prop.matrixWorld).decompose(FP, FQ, skala); (s.hnP || (s.hnP = new V())).copy(FP); (s.hnQ || (s.hnQ = new Q())).copy(FQ); } else { FP.copy(s.hnP); FQ.copy(s.hnQ); }      // på väg därifrån: där geväret senast låg
    if (!gevarslikt(s.vap)) { a.set(...GEVAR98.greppH.punkt).sub(b.set(...s.vap.G.greppH.punkt)); if (kasthand(s.hnW) === 'v') a.x = 2 * (GEVAR98.mynning[0] - s.vap.G.mynning[0]) - a.x; FP.add(a.applyQuaternion(FQ)); }
    s.gp.lerp(FP, k); s.gq.slerp(FQ, k); if (s.hnH > 0) s.gp.add(a.set(Math.sin(s.hnW.riktning), 0.4, -Math.cos(s.hnW.riktning)).multiplyScalar(4 * k * (1 - k) * HOGER.bage[s.stallning])); s.gevar.position.copy(s.gp); s.gevar.quaternion.copy(s.gq);
  }
  // Vid ett hörn till vänster är klippen vänsterhänta (geväret i vänster hand, höger hand håller i när vänster kastar): då byter händerna grepp
  // (spegel). Siktet är inte med här: där är det vanligt grepp och höger axel (siktaHoger).
  function hornArmar(s, k) {
    const eget = !gevarslikt(s.vap), T = s.hnW ? s.hnW.kastT : -1, kast = T < 0 ? 0 : Math.max(0, Math.min(1, T / 0.15, (1.42 - T) / 0.15)), kh = kasthand(s.hnW), byter = eget && kh === 'v';
    const lyft = s.stallning === 'ligg' && s.hnW ? !skjuterVid(s.hnW) ? 0 : s.hnW.m * mjukt(Math.max(0, Math.min(1, (s.hnW.vu - RIKT.liggLyft[0]) / (RIKT.liggLyft[1] - RIKT.liggLyft[0])))) : 1;      // liggande ligger vapnet på marken tills han siktar: då gäller klippets händer
    for (const sd of SIDPAR) {
      const haller = eget ? (sd === kh ? 1 - kast : 1) * lyft : 0, vanligt = Math.max(1 - k, byter ? 0 : haller);      // ena handen kastar, den andra håller vapnet
      if (vanligt > 0.001) arm(s, sd, s.ik * vanligt); if (byter && k * haller > 0.001) arm(s, sd, s.ik * k * haller, null, true);
    }
  }
  // I klippet pekar geväret rakt längs väggen runt hörnet. Här vrids överkroppen så att pipan pekar mot målet, eller dit motspelaren tittar.
  const RIKT = { gir: 0.6, stig: 0.3, stigNer: 0.3, stigNerLigg: 0.1, tid: 0.09, fran: 0.55, franLigg: 0.68, till: 0.95, liggLyft: [0.6, 0.8] };      // högst så här mycket (radianer), så mjukt (s), och hur långt ute han är när det börjar och är klart. Liggande kommer kolven till axeln först vid 0,62, och bröstet kan inte tryckas ner i marken
  function riktaHorn(s, k, dt) {
    const h = s.hnW, ligg = s.stallning === 'ligg', v0 = ligg ? RIKT.franLigg : RIKT.fran, w = s.hn && s.hnKlipp && skjuterVid(h) ? k * h.m * mjukt(Math.max(0, Math.min(1, (h.vu - v0) / (RIKT.till - v0)))) : 0; let gir = 0, stig = 0;
    if (w > 0.01) {
      s.prop.matrixWorld.decompose(FP, FQ, skala); a.set(0, 0, -1).applyQuaternion(FQ); const g0 = Math.atan2(a.x, -a.z), st0 = Math.asin(Math.max(-1, Math.min(1, a.y))); let g1 = s.riktning, st1 = s.stig || 0;
      if (!s.styrd) { if (s.mal || s.eldMot) { siktpunkt(s, c); g1 = Math.atan2(c.x - FP.x, -(c.z - FP.z)); st1 = Math.atan2(c.y - FP.y, Math.hypot(c.x - FP.x, c.z - FP.z)); } else { g1 = s.riktning; st1 = 0; } }
      gir = Math.max(-RIKT.gir, Math.min(RIKT.gir, vinkel(g1 - g0))); stig = Math.max(ligg ? -RIKT.stigNerLigg : -RIKT.stigNer, Math.min(RIKT.stig, st1 - st0));
    }
    const kk = 1 - Math.exp(-Math.min(0.1, dt) / RIKT.tid); s.hnGir = (s.hnGir || 0) + (gir * w - (s.hnGir || 0)) * kk; s.hnStig = (s.hnStig || 0) + (stig * w - (s.hnStig || 0)) * kk; s.hnVrid = Math.abs(s.hnGir) + Math.abs(s.hnStig) > 0.002; if (!s.hnVrid) return;
    const r = h.riktning + h.sida * Math.PI / 2 + s.hnGir; q3b.setFromAxisAngle(UPP, -s.hnGir * 0.5); q4b.setFromAxisAngle(a.set(Math.cos(r), 0, Math.sin(r)), s.hnStig * 0.5);      // axeln åt höger om siktriktningen: mynningen upp när stig är större än noll
    // geväret hänger i en egen led bredvid kroppen: det flyttas lika mycket som bröstet (hornGevar)
    HF1.copy(s.B[BEN.brost].matrixWorld).invert(); for (const bn of [s.B.spine_01, s.B.spine_02]) { vridVarld(bn, q3b); vridVarld(bn, q4b); } HF2.multiplyMatrices(s.B[BEN.brost].matrixWorld, HF1); (s.hnV || (s.hnV = new THREE.Matrix4())).copy(HF2);
  }
  // Granaten i figurens hand (kasthand), från att han har tagit den tills han släpper den. Sedan ritas den som flyger (js/granat.js).
  let granatform = null;
  function granatIHanden(s) {
    const h = s.hn, k = s.kastar, syns = !!granatform && (k ? !k.slappt && k.t >= FIENDEKAST.hand : s.hnKlipp && !!h && h.kastT >= GRANATHAND.fran && h.kastT < GRANATHAND.till); if (!syns) { if (s.nade) s.nade.visible = false; return; }
    if (!s.nade) { s.nade = granatform(); scen.add(s.nade); } const sd = k ? 'h' : kasthand(h), ha = s.arm[sd][2]; ha.getWorldPosition(c); s.B[BEN.fingerMitt[sd]].getWorldPosition(d); ha.getWorldQuaternion(q1).multiply(q2.copy(s.F.vila[sd].Qc).invert());
    s.nade.visible = s.rot.visible; s.nade.position.lerpVectors(c, d, 0.75).addScaledVector(n.set(0, 1, 0).applyQuaternion(q1), GRANATHAND.ut); q2.setFromUnitVectors(s.nade.userData.axel || UPP, b.set(0, 0, sd === 'v' ? -1 : 1)); s.nade.quaternion.copy(q1).multiply(q2);      // granatens topp åt tummen, i båda händerna
  }

  // Springklippet trycker ner ena foten under marken. Lyft kroppen så mycket som behövs, direkt, och släpp ner den mjukt igen.
  function hallFotenOvanMark(s, dt) {
    if (s.stallning !== 'sta') { s.lyft = 0; return; }
    const lagst = Math.min(e.setFromMatrixPosition(s.B[BEN.fot.h].matrixWorld).y, e.setFromMatrixPosition(s.B[BEN.fot.v].matrixWorld).y) - s.y;
    s.lyft = Math.max(FOTHOJD - lagst, (s.lyft || 0) - dt * 0.5, 0); if (s.lyft > 0.001) { s.rot.position.y = s.y + s.lyft; s.rot.updateMatrixWorld(true); }
  }

  // Ett klipp tonas till ett annat: på vägen från knä till mage hamnar knäna under marken. Då hålls hela kroppen uppe tills benen är bakom honom.
  function hallKnanOvanMark(s, dt) {
    if (s.knaSt !== s.stallning) { s.knaT = s.knaSt === undefined ? 9 : 0; s.knaSt = s.stallning; } else s.knaT += dt; let fattas = 0;
    if (s.knaT < KNALYFT.tid) for (const sd of SIDPAR) { e.setFromMatrixPosition(s.B[BEN.kna[sd]].matrixWorld); fattas = Math.max(fattas, (s.golv ?? hojd(e.x, e.z)) + KNALYFT.lagst - e.y); }
    s.knaL = Math.max(Math.min(fattas, (s.knaL || 0) + dt * KNALYFT.upp), (s.knaL || 0) - dt * KNALYFT.ner, 0); if (s.knaL > 0.001) { s.rot.position.y += s.knaL; s.rot.updateMatrixWorld(true); }
  }

  // ---------- soldater i ett lag ----------
  // js/lag.js säger vem han ser, vem han får skjuta på och var kulan tar. js/grupp.js säger vad han ska göra: s.order (en väg), s.stallning,
  // s.eldForbud, s.mal (målet), s.eldMot (en punkt att hålla nere) och s.titta (dit han håller utkik). Här går, vänder, siktar och skjuter kroppen.
  const lag = skapaLag({ K, hojd }), jag = lag.lagg(malAvSpelare(P, { id: 'jag', sida: 0, skada: (m, o) => spelare.skada(m, o.fran, true) }));
  const vridMot = (s, p) => Math.atan2(p.x - s.x, -(p.z - s.z));
  function nollaLag(s) { Object.assign(s, { order: null, framme: false, fast: false, eldForbud: true, hallLarm: false, fart: 0, lyft: 0, skymd: 0, synliga: [], mal: null, eldMot: null, titta: null, hort: null, syn: null, inr: null, inrMal: undefined, inrMinne: null, minnsMal: false, laddar: false, kurar: false, laddT: -1, bultT: -1, laddV: 0, kuraV: 0, sidled: 0, duckar: 0, falldAv: null, fk: null, dold: false, skottT: 9, flinchT: 0, stT: 0, stigJ: 0, svJ: 0, benNer: false, kadens: null, felK: 1, stodFall: 0, stF: s.stallning, lagB: s.stallning === 'kna' ? 1 : 0, seT: 0, seMal: 0, seUpp: 0, seNu: 0, seUppNu: 0 }); }
  function iLaget(s, def) {
    Object.assign(s, { ilag: true, sida: def.sida, roll: def.roll || 'skytt', chef: !!def.chef, vapen: def.vapen, traffMot: def.sida === 1 ? m => m.arSpelare ? Math.max(0, I.fiendeTraff) : 1 : null }); nollaLag(s); s.hornklipp = !!s.prop && s.roll !== 'ksp' && !s.vap.ksp ? (h, st = 'sta') => skjuterVid(h) && harHornklipp(h, st, s.F.klipp) : null; s.gomklipp = !!s.prop && !s.vap.ksp && s.roll !== 'ksp' && ['gomUpp', 'gomSpana', 'gomNer', 'gomSikta', 'tradSpana', 'tradSikta', 'tradIn', 'sittSko', 'sittAxel', 'lagVila', 'lagUpp', 'lagSpana', 'lagNer', 'lagSikta', 'lagSiktaNer', 'tradVila', 'tradSpanaV', 'tradSiktaV', 'teckenRopar'].every(k => s.F.klipp[k]); s.fonsterklipp = !!s.F.klipp.fonsterSta && !!s.prop && s.roll !== 'ksp' && !s.vap.ksp && !s.kpist && !/^(colt|p38)$/.test(s.vap.namn);
    s.malet = s.malet || malAvSoldat(s, { id: 's' + s.i, skada: (m, o) => skadaLag(s, m, o) }); lag.lagg(s.malet);
  }
  function urLaget(s) { s.ilag = false; if (s.malet) lag.taBort(s.malet); }
  // Samma kropp börjar om på en ny plats: en kamrat som kommer tillbaka, eller förstärkning. Regin ser till att ingen ser det.
  function nyttLiv(s, p) { s.skal = null; hjalmar.kla(s); s.def = { ...s.def, golv: p.golv, x: p.x, z: p.z, riktning: p.riktning || 0, stallning: p.stallning || 'sta' }; aterstall(s); nollaLag(s); lag.lagg(s.malet); }
  // Spelaren lämnar sin kropp och datorn tar över den (js/kroppsbyte.js): samma soldat ställs där spelaren stod, med spelarens vapen, ställning och hälsa.
  function nyKropp(s, q) { const v = VM[q.vapen] ? q.vapen : s.vapen, ksp = !!(VM[v] || {}).ksp; s.def = { ...s.def, x: q.x, z: q.z, golv: q.golv, riktning: q.riktning, stallning: q.stallning, vapen: v, roll: ksp ? 'ksp' : 'skytt' }; bytVapen(s, vapenAv(s.def)); aterstall(s); iLaget(s, s.def); s.halsa = q.halsa; s.synliga = []; }
  // Han tar ett annat vapen där han sitter: kulsprutan i värnet när skytten har fallit (js/basliv.js).
  function taVapen(s, namn) { const v = VM[namn]; if (!v) return; s.vapen = namn; s.roll = v.ksp ? 'ksp' : 'skytt'; s.def = { ...s.def, vapen: namn, roll: s.roll }; bytVapen(s, v); s.skur = 0; s.hornklipp = null; s.fonsterklipp = s.gomklipp = false; s.nastaSkott = Math.max(s.nastaSkott, 1.2); }
  // Den sårade som ingen kan hjälpa: han ligger kvar som han ligger, och räknas som nere (js/sarad.js).
  function somna(s) { Object.assign(s, { lever: false, lage: 'dod', larm: false, halsa: 0, dodT: 0, dodLangd: 0.6, rorSig: false, serNu: false, ras: false, polad: true, duns: null, vapenTaget: true, order: null, mal: null, eldMot: null, aker: { klipp: 'sarLigger', tona: 0.3, still: true, gevar: 'brost' } }); vid('fallen', s); }
  // Innan någon låses till ett klipp: ur hörnläget och gömläget, så att han är där han syns.
  function losgor(s) { if (s.hn) { s.riktning = s.hn.riktning; s.kroppsvinkel = 0; s.hn = s.hm = null; } if (s.gomF || s.gomR > 0) { s.riktning += Math.PI * mjukt(s.gomR); s.x += s.gomX; s.z += s.gomZ; s.y = s.golv ?? hojd(s.x, s.z); s.gomX = s.gomZ = s.gomR = 0; } s.gom = s.gomF = s.huvud = null; s.order = s.kart = s.horn = s.titta = s.tecken = null; s.hornUt = s.laddar = s.kurar = false; }
  const forband = skapaForband(THREE); let saras = null;      // (s, { del, av, fran }) => sant om medspelaren blir sårad i stället för att falla
  // av = vem som sköt, del = var kulan tog, fran = varifrån, sedd = träffen syns redan (spelarens egen kula)
  function skadaLag(s, mangd, { av, del = 'kropp', fran = null, sedd = false }) {
    if (!s.lever || (s.aker && s.aker.sar)) return; if (!sedd) traffbild(s, del, fran); if (!traffRaknas(s, mangd, tid)) return; s.halsa -= mangd; if (saras && s.sida === 0 && (s.halsa <= SARAD.under || Math.random() < SARAD.direkt) && saras(s, { del, av, fran })) return; if (s.halsa <= 0) { s.falldAv = av; s.order = null; s.mal = s.eldMot = null; fall(s, fran, del); return; }
    if (!s.fk && s.dyk < 0) s.sikt = Math.min(s.sikt, 0.5); if (s.flinchT <= 0 && !s.order && s.dyk < 0) { s.flinchT = 0.7; rycka(s); } s.nastaSkott = Math.max(s.nastaSkott, 0.7 + Math.random() * 0.6);
  }
  // Dit vapnet pekar: målet, platsen han håller nere, eller dit han håller utkik.
  function siktpunkt(s, ut) {
    const m = s.mal && s.mal.lever ? lag.trorPlats(s, s.mal, TROR) : null; if (m) return ut.set(m.x, m.y + m.oga * 0.66, m.z); if (s.eldMot) return ut.set(s.eldMot.x, s.eldMot.y, s.eldMot.z);
    const p = s.titta || (s.vaksam > 0 ? s.hort : null); if (p) { const d = Math.max(6, Math.hypot(p.x - s.x, p.z - s.z)), r = vridMot(s, p); return ut.set(s.x + Math.sin(r) * d, hojd(p.x, p.z) + 1.1, s.z - Math.cos(r) * d); }
    return ut.set(s.x + Math.sin(s.riktning) * 50, s.y + (s.stallning === 'ligg' ? 0.3 : 1), s.z - Math.cos(s.riktning) * 50);
  }
  const TROR = {};      // där han tror att målet är (js/lag.js)
  // ---------- handtecken ----------
  // js/grupp.js säger vem som ger tecken och vilket (s.vinka = { vad: 'fram' | 'dar' | 'halt', mot }). Vänster arm lämnar geväret och följer klippet,
  // höger hand håller kvar det sänkt. Den som börjar gå, sikta eller kura avbryter tecknet.
  function stegaTecken(s, dt, g) {
    if (s.vinka && s.vinka.vad === 'pekar' && !(s.stallning === 'sta' && s.F.klipp.pekarRopar && s.prop)) s.vinka.vad = 'dar';      // utan det klippet: det vanliga tecknet
    if (s.vinka) { const { vad, mot } = s.vinka, namn = TECKEN[vad] + (s.stallning === 'kna' ? 'Kna' : ''); s.vinka = null; if (!g && s.F.klipp[namn] && s.stallning !== 'ligg' && s.sikt < 0.1 && !s.kurar && !s.laddar) s.tecken = { vad, mot, namn, st: s.stallning, t: 0, langd: s.F.klipp[namn].duration }; }
    const k = s.tecken; if (k) { k.t += dt; if (g || s.kurar || s.stallning !== k.st || s.sikt > 0.25 || k.t > k.langd - 0.05) s.tecken = null; }
    const fri = (s.tecken && k.t < k.langd - 0.15) || (s.spr && s.spr.vad === 'sprangIn' && s.spr.t > 0.4 && s.spr.t < 0.86) || (s.gom && s.gomF && s.bas === 'teckenRopar' && s.akt.teckenRopar.time > 0.3 && s.akt.teckenRopar.time < 1.45) ? 1 : 0; s.friV += Math.max(-dt / 0.15, Math.min(dt / 0.12, fri - s.friV));
  }
  // Språnget på håll (SPRANGSTEG i js/gangnat.js): han kommer upp ur huket, tar fart, och bromsar in bakom skyddet i stället för att tvärstanna. Ger högsta farten just nu (m/s).
  // s.spr = { vad: 'sprangStart' | 'sprangIn', t } medan något av de två klippen spelas.
  function stegaSprang(s, g, dt) {
    const S0 = SPRANGSTEG, o = s.order, forr = s.fart || 0, kan = s.vana && s.dyk < 0 && (g === GANG.spring || g === GANG.framVagg || g === GANG.inISkydd); if (!kan) { s.spr = null; return Infinity; }
    if (!o.tagit) { o.tagit = true; const e = o.vag[o.vag.length - 1]; s.spr = s.prop && s.F.klipp.sprangStart && s.stallning === 'kna' && forr < 0.5 && Math.hypot(e[0] - s.x, e[1] - s.z) > S0.minst ? { vad: 'sprangStart', t: o.blick ? S0.blick : 0, ny: true } : null; }
    if (s.spr && s.spr.vad === 'sprangStart') { if ((s.spr.t += dt) < S0.start.langd) return sprangfart(S0.start.punkter, s.spr.t); s.spr = null; return S0.in.fart; }
    const kvar = kvarAvVagen(s); if (s.spr) { s.spr.t += dt; return Math.max(0.3, sprangfart(S0.in.punkter, s.spr.t)); }
    const ner = o.slut === 'kna' && s.grp && s.grp.plats && !s.grp.plats.oppen && !s.grp.plats.horn, v = Math.max(0.8, forr + S0.acc * dt); if (kvar > 4) return v;
    if (ner && s.prop && s.F.klipp.sprangIn && rakPa(s)) { if (kvar <= S0.in.fran && forr > 1.2) { s.spr = { vad: 'sprangIn', t: 0, ny: true }; return S0.in.fart; } return Math.min(v, bromsfart(kvar, S0.in.fart, S0.in.fran)); }
    return ner ? Math.min(v, bromsfart(kvar, INSTEG.fart, INSTEG.fran)) : o.slut === 'sta' ? Math.min(v, bromsfart(kvar, VAGGSTEG.fart, VAGGSTEG.fran)) : v;
  }
  // Kommer han rakt mot skyddet, så att handen når kanten i klippet?
  function rakPa(s) { const p = s.grp.plats, v = s.order.vag, e = v[v.length - 1], h = p.mot; return !!h && Math.abs(vinkel(Math.atan2(e[0] - s.x, -(e[1] - s.z)) - Math.atan2(h.x - e[0], -(h.z - e[1])))) < SPRANGSTEG.vinkel; }
  // Får huvud och bröst plats där dyket slutar? Han landar i farten, så det är vägens sista bit som avgör hållet.
  function dykfritt(s) {
    const v = s.order.vag, e = v[v.length - 1], r = Math.atan2(e[0] - s.x, -(e[1] - s.z)), x = e[0] + Math.sin(r) * 0.95, z = e[1] - Math.cos(r) * 0.95, y = s.golv ?? hojd(e[0], e[1]);
    return [0.25, 0.5].every(h => K.fritt(e[0], y + h, e[1], x, y + h, z, 'kula')) && Math.abs(hojd(x, z) - hojd(e[0], e[1])) < 0.45;
  }
  // ---------- över stenmuren (js/murover.js) ----------
  // s.klattrar = { q: stället, t: tid i klippet (s), dx, dz: så långt från ansatsen han stod, lyft }. Klippet bär geväret i höger hand, och vänster hand stöder sig på krönet.
  // Inget avbryter honom när han väl är på väg: han är över på 1,6 s. Faller han hamnar han på den sida han är närmast (fall).
  const ansatsfart = s => { const v = s.order.vag, i = s.order.i || 0, n = v[i + 1]; return n && n.over ? bromsfart(Math.hypot(v[i][0] - s.x, v[i][1] - s.z), MUROVER.punkter[0][2], 0.15) : Infinity; };      // klippet börjar i språng, men inte i full fart
  function borjaKlattra(s) {
    const o = s.order, p = o.vag[o.i], q = p.over; if (!s.prop || !s.F.klipp.murOver || !p.ta || !p.ta(s)) return false;
    s.klattrar = { q, o, t: 0, dx: s.x - q.ax, dz: s.z - q.az, lyft: 0 }; s.spr = s.tecken = s.gom = s.fk = null; s.dyk = -1; return true;
  }
  function stegaMur(s, dt) {
    const k = s.klattrar, q = k.q, M = MUROVER, t0 = k.t, f0 = overfram(t0); k.t += dt; const f = overfram(k.t), u = 1 - mjukt(Math.min(1, k.t / 0.3)), forbi = v => t0 < v && k.t >= v; k.lyft = overlyft(k.t, q.d) - overhojd(k.t, q.d);
    s.x = q.ax + Math.sin(q.r) * f + k.dx * u; s.z = q.az - Math.cos(q.r) * f + k.dz * u; s.y = overmark(k.t, q.ya, q.yb) + overlyft(k.t, q.d); s.fart = dt > 0 ? (f - f0) / dt : 0; s.rorSig = true; s.backar = false; s.malR = q.r; s.stallning = k.t < 1.25 ? 'sta' : 'kna';
    const dv = vinkel(q.r - s.riktning); s.riktning += Math.max(-9 * dt, Math.min(9 * dt, dv)); s.sidled = (s.sidled || 0) * Math.exp(-dt * 9); s.sikt = Math.max(0, s.sikt - dt * 4); s.kroppsvinkel = BLAD[s.stallning] * s.sikt * s.sikt * (3 - 2 * s.sikt) + s.sidled; s.nastaSkott = Math.max(s.nastaSkott - dt, 0.35); s.skottT += dt;
    s.friV += Math.max(-dt / 0.15, Math.min(dt / 0.12, (k.t > M.fri[0] && k.t < M.fri[1] ? 1 : 0) - s.friV)); bytBas(s, 'murOver', 0.16);
    for (const [t, del] of M.ljud) if (forbi(t)) ljud.S.overMur(del === 'mark' ? { x: s.x, y: q.yb, z: s.z } : { x: q.x, y: q.ya + 1.1, z: q.z }, del);
    if (k.t < M.langd) return; s.klattrar = null; s.x = q.bx; s.z = q.bz; s.y = hojd(s.x, s.z); s.stallning = 'kna'; if (s.order && s.order === k.o && ++s.order.i >= s.order.vag.length) { s.order = null; s.framme = true; }
  }
  // ---------- granaten från skyddet (js/fiendekast.js) ----------
  // s.kastar = { r, bak, slapp(p, tappad), t, slappt }: han reser sig bakom skyddet, kastar över det med höger hand och hukar igen. Vänster hand bär geväret (klippet).
  function kastaGranat(s, q, slapp) {
    if (!s.prop || !s.F.klipp.murGranat || !s.lever || s.order || s.kastar || s.klattrar) return false; s.kastar = { r: q.r, bak: q.bak || 0, slapp, t: 0, slappt: false, res: s.stallning === 'ligg' ? FIENDEKAST.res : 0 }; s.spr = s.tecken = s.gom = s.fk = null; s.eldForbud = true; s.laddar = s.kurar = false; return true;
  }
  const handlage = s => { s.arm.h[2].getWorldPosition(c); return [c.x, c.y, c.z]; };
  function stegaKast(s, dt) {
    const k = s.kastar, F = FIENDEKAST, dv = vinkel(k.r - s.riktning); s.malR = k.r; s.riktning += Math.max(-4.5 * dt, Math.min(4.5 * dt, dv)); s.fart = 0; s.rorSig = false; s.sidled = (s.sidled || 0) * Math.exp(-dt * 9); s.sikt = Math.max(0, s.sikt - dt * 3); s.kroppsvinkel = BLAD[s.stallning] * s.sikt * s.sikt * (3 - 2 * s.sikt) + s.sidled; s.nastaSkott = Math.max(s.nastaSkott - dt, 0.4); s.skottT += dt; s.mal = s.eldMot = null;
    if (k.res > 0 || (k.t === 0 && Math.abs(dv) > 0.5)) { k.res -= dt; s.y = hojd(s.x, s.z); s.stallning = 'kna'; bytBas(s, 'kna', 0.3); return; }      // han kommer upp på knä och vänder sig dit först
    const t0 = k.t; k.t += dt; if (k.bak > 0 && t0 < 0.32) { const b = k.bak * (mjukt(Math.min(1, k.t / 0.32)) - mjukt(Math.min(1, t0 / 0.32))), p = K.flytta(s.x, s.z, s.x - Math.sin(k.r) * b, s.z + Math.cos(k.r) * b, 0.28, s.y, 1.2); s.x = p.x; s.z = p.z; }
    s.y = hojd(s.x, s.z); s.stallning = k.t > F.uppe[0] && k.t < F.uppe[1] ? 'sta' : 'kna'; bytBas(s, 'murGranat', 0.18); s.friH = mjukt(Math.max(0, Math.min(1, k.t / 0.16, (F.langd - k.t) / 0.22)));      // höger hand lämnar geväret, som vänster bär
    if (t0 < 0.12 && k.t >= 0.12) ljud.S.granatsnore({ x: s.x, y: s.y + 1, z: s.z }); if (!k.slappt && k.t >= F.slapp) { k.slappt = true; k.slapp(handlage(s), false); }
    if (k.t >= F.langd) { s.kastar = null; s.friH = 0; s.stallning = 'kna'; }
  }
  // Kulorna slår in: han kurar. Varannan gör det tätt intill muren med geväret i famnen (klippet Mur_Tryckt), när muren är hög nog och står på rätt avstånd.
  function kurklipp(s) {
    if (s.bas === 'kura' || s.bas === 'murTryckt') return s.bas; if (s.i % 2 || !s.prop || !s.F.klipp.murTryckt) return 'kura'; const m = K.strale(s.x, s.y + 0.92, s.z, Math.sin(s.riktning), 0, -Math.cos(s.riktning), 1.25, 'kula'); return m && m.t > 0.72 ? 'murTryckt' : 'kura';
  }
  function lagSteg(s, dt, t) {
    if ((s.tank -= dt) <= 0) { const steg = 0.16 + Math.random() * 0.08; s.tank = steg; lag.se(s, steg); } if (s.vaksam > 0) s.vaksam -= dt; if (s.flinchT > 0) s.flinchT -= dt; if (s.klattrar) return stegaMur(s, dt); if (s.kastar) return stegaKast(s, dt);
    let g = null; s.rorSig = false; if (s.order) s.fk = s.gom = null; else if (s.spr && (s.spr.vad !== 'sprangIn' || (s.spr.t += dt) >= SPRANGSTEG.in.langd)) s.spr = null; if (!s.fk) s.dold = false;
    const djup = vattendjup(s.x, s.z);                       // i vatten: långsammare, och ingen lägger sig
    if (s.dyk >= 0 && ((s.dyk += dt) > DYK.langd || (s.order && s.order !== s.dykO))) s.dyk = -1;
    if (s.order && s.dyk < 0 && !s.order.upp) { s.order.upp = true; s.resT = s.stallning === 'ligg' && (GANG[s.order.satt] || GANG.ga).st !== 'ligg' ? RESA : 0; }
    if (s.order && s.resT > 0) { s.resT -= dt; s.stallning = 'kna'; s.fart = 0; s.rorSig = true; } else if (s.order) {
      g = GANG[s.order.satt] || GANG.ga; if (djup > LIGGDJUP && g.st === 'ligg') g = GANG.huka; if (g === GANG.spring && vidVagg(s)) g = GANG.framVagg; else if (g === GANG.spring && inISkydd(s)) g = s.order.slut === 'sta' ? GANG.framVagg : GANG.inISkydd; const mest = GANG.spring.fart * sartak(s.halsa); if (g === GANG.spring && mest < g.fart) g = GANG.haltar; const sprF = stegaSprang(s, g, dt); if (s.spr) g = GANG[s.spr.vad];
      // ska han lägga sig där vägen tar slut kastar han sig ner i farten den sista dryga metern (s.order.slut sätts av js/grupp.js)
      if (s.dyk < 0 && s.order.slut === 'ligg' && g === GANG.spring && s.fart > 3.5 && djup < 0.05 && s.F.klipp.dyk && kvarAvVagen(s) < g.fart * DYK.broms / 2 && (s.order.dykfri ??= dykfritt(s))) { s.dyk = 0; s.dykO = s.order; }
      const r = stegaVag(s, s.order, s.dyk >= 0 ? Math.max(0.35, g.fart * (1 - s.dyk / DYK.broms)) : Math.min(mest, s.order.fart || g.fart || mest, sprF, ansatsfart(s)) * vadfart(djup), dt, K, hojd);
      if (r === 'over') { if (borjaKlattra(s)) return stegaMur(s, dt); s.stallning = 'kna'; g = null; if ((s.order.vantar = (s.order.vantar || 0) + dt) > MUROVER.vanta) { s.order = null; s.fast = true; } }      // någon är i vägen: han väntar hukad vid muren ett slag, och letar sedan en annan väg
      else if (r === 'gar') { s.rorSig = true; s.stallning = s.dyk >= 0 ? 'ligg' : g.st; } else { s.order = null; g = null; if (r === 'framme') s.framme = true; else s.fast = true; } } else s.fart = 0;
    if (djup > LIGGDJUP && s.stallning === 'ligg') s.stallning = 'kna'; stegaTecken(s, dt, g);
    // Korta steg mellan skyddet och eldplatsen: han vänder inte ryggen till utan går i sidled eller baklänges med blicken mot fienden (s.order.mot)
    let sid = 0; s.backar = false; if (g && s.order.mot) { const r = vridMot(s, s.order.mot), dm = Math.atan2(Math.sin(s.malR - r), Math.cos(s.malR - r)); s.backar = Math.abs(dm) > 1.9; sid = Math.max(-1, Math.min(1, s.backar ? dm - Math.sign(dm) * Math.PI : dm)); }
    s.sidled = (s.sidled || 0) + (sid - (s.sidled || 0)) * (1 - Math.exp(-dt * 9));
    let mal = s.riktning; if (g && s.order.mot) mal = vridMot(s, s.order.mot); else if (g) mal = s.malR; else if (s.mal) mal = vridMot(s, lag.trorPlats(s, s.mal, TROR)); else if (s.eldMot) mal = vridMot(s, s.eldMot); else if (s.titta) mal = vridMot(s, s.titta) + Math.sin(t * 0.37 + s.i * 1.7) * (s.larm ? 0.05 : 0.2); else if (s.vaksam > 0 && s.hort) mal = vridMot(s, s.hort);
    if (s.tecken && s.tecken.vad === 'dar') mal += 0.42; else if (s.tecken && s.tecken.vad === 'pekar') mal -= 0.59;          // i klippen pekar armen 24 grader åt vänster om rakt fram, respektive 34 åt höger
    const dv = Math.atan2(Math.sin(mal - s.riktning), Math.cos(mal - s.riktning)), maxv = (g ? 7 : s.larm ? 3.4 : 1.6) * dt; s.riktning += Math.max(-maxv, Math.min(maxv, dv));
    if (s.fk) { const r0 = s.fk.w.riktning, vr = s.fk.w.k.vrid; s.riktning = r0 + Math.max(-vr, Math.min(vr, vinkel(s.riktning - r0))); }      // vid brädan: så långt åt sidan som öppningen tillåter
    const steg = !g ? null : s.bar && g.st === 'sta' && s.F.klipp.barLada ? 'barLada' : g.bas === 'spring' && s.larm && s.F.klipp.springLag ? 'springLag' : s.F.klipp[g.bas] ? g.bas : null;      // i strid springer han hopkrupen
    const vidHorn = !g && stegaHornplats(s, dt); if (!vidHorn && s.hornU !== undefined) { s.horn = null; stegaHornplats(s, dt); }
    if (s.fk) stegaFonster(s, dt); else if (!stegaHorn(s, dt) && !(s.spr && !steg) && !stegaGom(s, dt)) bytBas(s, s.dyk >= 0 ? 'dyk' : steg || (s.tecken ? s.tecken.namn : s.kurar && s.stallning === 'kna' && s.F.klipp.kura ? kurklipp(s) : s.stallning), s.dyk >= 0 ? 0.12 : steg ? 0.22 : s.kurar || s.bas === 'kura' || s.bas === 'murTryckt' ? 0.28 : 0.35);
    if (s.spr && s.spr.ny && s.bas === s.spr.vad) { s.akt[s.bas].time = s.spr.t; s.spr.ny = false; }
    if (steg && s.dyk < 0 && KLIPPFART[steg]) s.akt[steg].setEffectiveTimeScale((s.backar ? -1 : 1) * Math.max(0.4, Math.min(2.3, (s.fart || g.fart) / KLIPPFART[steg])));
    if (s.stF !== s.stallning) { s.stF = s.stallning; s.sikt = Math.min(s.sikt, 0.35); }          // den som reser eller lägger sig tar om siktet
    const vill = s.fk ? (s.fk.nu !== 'nere' && !s.fk.gar && s.larm && !s.eldForbud ? 1 : 0) : s.gomF ? (s.gomF.redo && s.larm && !s.eldForbud ? 1 : 0) : s.dyk >= 0 ? (s.dyk > 0.45 ? 1 : 0) : (g && s.stallning !== 'ligg') || s.tecken || s.spr ? 0 : vidHorn ? (s.hornUt && s.hornU > 0.5 ? 1 : 0) : s.stallning === 'ligg' ? 1 : s.eldForbud ? 0 : s.larm ? 1 : 0; s.sikt += Math.max(-dt * 1.6, Math.min(dt * 2.6, vill - s.sikt)); s.lagB += Math.max(-dt * 3, Math.min(dt * 3, (s.stallning === 'kna' ? 1 : 0) - s.lagB)); s.kroppsvinkel = BLAD[s.stallning] * s.sikt * s.sikt * (3 - 2 * s.sikt) + s.sidled;
    s.benNer = !!s.vap.benstod && s.stallning === 'ligg' && !g; lag.rikta(s, dt); s.nastaSkott -= dt; s.skottT += dt;
    if (s.skur && s.skottT > 0.4) { s.skur = 0; if (!s.kpist) ljud.S.skurSlut(s.gp.clone(), s.vap.ljud); }          // skuren bröts innan den var slut
    if (s.nastaSkott <= 0 && s.sikt > 0.95 && Math.abs(dv) < 0.12 && !s.rorSig && hornSkjuter(s)) skjutLag(s);
    if (s.bult > 0) { s.bult -= dt; if (s.bult <= 0) ljud.S.fiendeBult(s.gp.clone()); }
  }
  function skjutLag(s) {
    const v = s.vap; if (s.skal && s.skal.mynning) s.skal.mynning(a); else a.copy(v.myn).applyQuaternion(s.gq).add(s.gp); const p = lag.far(s, a); if (!p) return;
    const r = lag.skott(s, a, p), ksp = s.roll === 'ksp', kp = s.kpist, forst = !s.skur; b.set(r.r[0], r.r[1], r.r[2]); fx.mynning(a, b);
    if (ksp && fx.sparljus && (s.sparN = (s.sparN || 0) + 1) % SPARLJUS.var === 1) fx.sparljus(a, b, r.stoppT || 600, { sida: s.sida, traff: r.tr });
    if (r.tr) { const dn = Math.hypot(r.tr.x - P.x, r.tr.z - P.z); if (dn < 60 || (dn < 130 && (!(ksp || kp) || s.skur % 2))) { c.set(r.tr.x, r.tr.y, r.tr.z); d.set(r.tr.nx, r.tr.ny, r.tr.nz); const yta = fx.traff(r.tr.material, c, d, b); if (dn < 45) ljud.S.traff(r.tr.form && r.tr.form.yta || r.tr.material, c.clone(), { yta, namn: r.tr.form && r.tr.form.namn }); } }
    for (const f of r.forbi) if (f.mal === jag && P.lever) { const np = new V().copy(a).addScaledVector(b, f.t); np.avst = f.avst; vid('nara', np); }
    const slut = (ksp || kp) && skurtakt(s, s.kadens || v.kadens || SOLDATVAPEN.mg42.kadens); if (!kp || forst) ljud.S.skott(v.ljud, a.clone(), forst, ksp || kp ? s.skurMax : 0); lag.hordes(s.malet, s.x, s.z); s.skottT = 0; if (forst) vid('skott', s);      // kulsprutepistolens korta skur är ett enda ljud
    if (s.sida === 0) vid('egetskott', { s, m: a, r: r.r, langd: r.stoppT, tr: r.tr || (r.traff ? { x: a.x + b.x * r.stoppT, y: a.y + b.y * r.stoppT, z: a.z + b.z * r.stoppT, material: 'kropp' } : null) });      // till motspelarens telefon
    if (kp) s.rekyl = 0.5; else if (ksp) { s.rekyl = 0.35; if (slut) ljud.S.skurSlut(a.clone(), v.ljud); }
    else { if (s.fk) s.fk.skottT = 0; if (s.hn) s.hn.skottT = 0; s.rekyl = 1; s.nastaSkott = GEVARSTAKT[0] + (GEVARSTAKT[1] - GEVARSTAKT[0]) * Math.random(); if (v.bult) { s.bult = 0.55 + Math.random() * 0.2; s.bultT = 0; } }
  }

  // En liggande eller fallen soldat följer marken: överkroppen marken under sig, benen marken bakom höften. Med en stel kropp svävade
  // bröstet över dikeskanten. Lutningen räknas från höftens läge i förra bilden. benBoj = så mycket låren vrids (se vikBenen).
  function lutaMotMarken(s, dt, hk = 0) {
    const ox = s.rot.position.x, oz = s.rot.position.z;                                                       // figurens rot: ligger den bakom punkten (LIGGFRAM) räknas marken därifrån
    const mal = !s.lever ? (s.fallD ? marklut(s.fallD, s.dodT) : Math.min(1, s.dodT / 0.9)) : s.stallning === 'ligg' ? 1 : 0; s.lutV = (s.lutV || 0) + Math.max(-dt * 2.6, Math.min(dt * 2.6, mal - (s.lutV || 0))); const w = s.lutV; s.benBoj = 0; if (w < 0.001) { s.rot.rotation.x = 0; s.markM = s.plan = null; s.planV = 0; return; } if (s.lever && s.stallning === 'ligg') s.planV = hk; const p = s.planV || 0;
    const y = s.rot.rotation.y, fx0 = Math.sin(y), fz0 = Math.cos(y), T = s.tp, nara = Math.hypot(T.backen.x - ox, T.backen.z - oz) < (s.fallD && !s.lever ? 2.8 : 1.2), cx = nara ? T.backen.x : ox, cz = nara ? T.backen.z : oz;
    const fram = nara ? (T.huvud.x - cx) * fx0 + (T.huvud.z - cz) * fz0 : 0; if (Math.abs(fram) > 0.25) s.lutF = fram < 0 ? -1 : 1; const f = s.lutF || 1;      // huvudet framåt (på mage) eller bakåt (föll baklänges)
    const h = (f0, v0) => s.golv ?? hojd(cx + fx0 * f0 + fz0 * v0, cz + fz0 * f0 - fx0 * v0), kl = v => Math.max(-0.6, Math.min(0.6, v)), h0 = h(0, 0), hV = h(0, 0.3), hH = h(0, -0.3), n = [kl((h(f * 0.75, 0) - h0) / 0.75), kl((h(-f * 0.85, 0) - h0) / 0.85), kl((hV - hH) / 0.6)];
    if (!s.markM) s.markM = n; else { const k = 1 - Math.exp(-dt * 10); for (let i = 0; i < 3; i++) s.markM[i] += (n[i] - s.markM[i]) * k; } const [gT, gL, gV] = s.markM, eT = Math.atan(gT);
    const dF = (cx - ox) * fx0 + (cz - oz) * fz0, dV = (cx - ox) * fz0 - (cz - oz) * fx0, y0 = Math.max(h0, (hV + hH) / 2) - f * gT * dF - gV * dV;
    s.rot.rotation.x = -f * eT * w * (1 - p); s.rot.rotation.z += Math.atan(gV) * w * (1 - p); s.rot.position.y += Math.max(-0.5, Math.min(0.5, y0 - s.y)) * w * (1 - p); s.benBoj = f * Math.max(-0.7, Math.min(0.5, Math.atan(gL) + eT)) * w * (1 - p);
    if (p > 0) { const q = planUnder(s, dt); s.rot.rotation.x -= Math.atan(q[1]) * w * p; s.rot.rotation.z += Math.asin(q[0] / Math.hypot(1, q[0], q[1])) * w * p; s.rot.position.y += Math.max(-0.5, Math.min(0.5, q[2])) * w * p; }
  }
  // Liggande vid ett hushörn (js/hornfigur.js) flyttar sig hela kroppen i klippen, och när han siktar ligger den tvärs mot väggen. Då läggs hela
  // figuren efter marken under kroppen, var den än är: ett plan genom fyra punkter vid axlarna och knäna. Ger markens lutning åt figurens vänster
  // och framåt, och hur mycket högre planet ligger än marken vid fötternas punkt (s.x, s.z).
  function planUnder(s, dt) {
    const T = s.tp, y = s.rot.rotation.y, sy = Math.sin(y), cy = Math.cos(y), kx = (T.knaH.x + T.knaV.x) / 2, kz = (T.knaH.z + T.knaV.z) / 2; let ax = T.hals.x, az = T.hals.z, fx = ax - kx, fz = az - kz, L = Math.hypot(fx, fz);
    if (!(L > 0.4 && L < 2)) { L = 1; fx = sy; fz = cy; } fx /= L; fz /= L; const bx = ax - fx * L, bz = az - fz * L, b0 = 0.28, h = (x, z) => s.golv ?? hojd(x, z);
    const h1 = h(ax + fz * b0, az - fx * b0), h2 = h(ax - fz * b0, az + fx * b0), h3 = h(bx + fz * b0, bz - fx * b0), h4 = h(bx - fz * b0, bz + fx * b0), gl = (h1 + h2 - h3 - h4) / 2 / L, gt = (h1 - h2 + h3 - h4) / 4 / b0;
    const gx = Math.max(-0.6, Math.min(0.6, gl * fx + gt * fz)), gz = Math.max(-0.6, Math.min(0.6, gl * fz - gt * fx)), n = [gx * cy - gz * sy, gx * sy + gz * cy, (h1 + h2 + h3 + h4) / 4 + gx * (s.rot.position.x - (ax + bx) / 2) + gz * (s.rot.position.z - (az + bz) / 2) - s.y];
    if (!s.plan) s.plan = n; else { const k = 1 - Math.exp(-dt * 12); for (let i = 0; i < 3; i++) s.plan[i] += (n[i] - s.plan[i]) * k; } return s.plan;
  }
  // Sitter i lastbilen: låren rakt fram och vaderna ner. Har han fallit sjunker överkroppen framåt mot ratten.
  function sitt(s) {
    const y = s.rot.rotation.y, hx = Math.cos(y), hz = -Math.sin(y); for (const sd of SIDPAR) { const lar = s.B[BEN.hoft[sd]], kna = s.B[BEN.kna[sd]], fot = s.B[BEN.fot[sd]]; a.setFromMatrixPosition(lar.matrixWorld); c.setFromMatrixPosition(fot.matrixWorld); vridVarld(lar, q1.setFromAxisAngle(e.set(hx, 0, hz), SITT.lar)); vridVarld(kna, q1.setFromAxisAngle(e, SITT.vad)); b.setFromMatrixPosition(kna.matrixWorld); c.y = b.y - Math.max(0.3, Math.abs(a.y - c.y) - 0.46); c.x = b.x; c.z = b.z; fot.position.copy(fot.parent.worldToLocal(c)); fot.updateMatrixWorld(true); }
    if (!s.lever) { const k = mjukt(Math.min(1, s.dodT / 0.55)); vridVarld(s.B.spine_01, q1.setFromAxisAngle(e.set(hx, 0, hz), SITT.fall * k)); vridVarld(s.B[BEN.hals], q1.setFromAxisAngle(e, 0.5 * k)); vridVarld(s.B[BEN.huvud], q1.setFromAxisAngle(e, 0.35 * k)); }
  }
  // Benen viks i höften. Foten hänger i skelettets rot, inte i vaden, så den flyttas med för hand.
  function vikBenen(s) {
    if (Math.abs(s.benBoj || 0) < 0.01) return; const y = s.rot.rotation.y; q1.setFromAxisAngle(a.set(Math.cos(y), 0, -Math.sin(y)), s.benBoj);
    for (const sd of SIDPAR) { const lar = s.B[BEN.hoft[sd]], fot = s.B[BEN.fot[sd]]; a.setFromMatrixPosition(lar.matrixWorld); b.setFromMatrixPosition(fot.matrixWorld).sub(a).applyQuaternion(q1).add(a); vridVarld(lar, q1); vridVarld(fot, q1); fot.position.copy(fot.parent.worldToLocal(b)); fot.updateMatrixWorld(true); }
  }

  // ---------- gömläget på håll (js/gomlage.js) ----------
  // s.gom = { typ: 'over' | 'lag' | 'sida' | 'sidaV' | 'sitt', vill: 'nere' | 'spana' | 'snegla' | 'ropar' | 'sikta' | 'sko' | 'axel', dy, dx, dz, mot (dit han tittar när han sneglar) } sätts av js/grupp.js. Här spelas klippen i rätt ordning:
  // [klipp, toning, fart (minus = baklänges), börja vid (s, −1 = sista bilden), byt vid (s)]. s.gomF = var han är. uppe: 0 = gömd, 1 = huvudet framme. redo: geväret är så högt att han kan sikta.
  function gomko(typ, fran, vill) {
    if (typ === 'lag') {      // bakom ett lågt skydd: tätt mot marken, huvudet upp, och geväret upp från båda knäna
      if (vill === 'nere') return fran === 'sikta' ? [['lagSiktaNer', 0.12, 1.1, 0], ['lagNer', 0.06, 1.1, 0], ['lagVila', 0.1, 1, 0]] : fran === 'spana' || fran === 'snegla' ? [['lagNer', 0.18, 1, 0], ['lagVila', 0.1, 1, 0]] : [['lagVila', fran ? 0.6 : 0.45, 1, 0]];
      if (vill === 'sikta') return fran === 'spana' ? [['lagSikta', 0.18, 1, 0]] : [['lagUpp', 0.15, 1.5, 0], ['lagSikta', 0.12, 1.15, 0]];
      return fran === 'sikta' ? [['lagSiktaNer', 0.15, 1, 0], ['lagSpana', 0.1, 1, 0]] : fran === 'spana' ? [['lagSpana', 0.2, 1, 0]] : [['lagUpp', 0.15, 1, 0], ['lagSpana', 0.08, 1, 0]];
    }
    if (typ === 'sidaV') {      // runt stammens vänstra sida. Klippen går baklänges när han drar sig in
      const in_ = [['tradSpanaV', 0.2, -1.6, 1.5], ['tradVila', 0.12, 1, 0]]; if (vill === 'nere') return fran === 'sikta' ? [['tradSiktaV', 0.12, -1.7, -1], ...in_] : fran === 'spana' || fran === 'snegla' ? in_ : [['tradVila', fran ? 0.6 : 0.45, 1, 0]];
      if (vill === 'sikta') return fran === 'spana' ? [['tradSiktaV', 0.18, 1, 0]] : [['tradSpanaV', 0.15, 1.4, 0, 1.45], ['tradSiktaV', 0.15, 1.15, 0]];
      return fran === 'sikta' ? [['tradSiktaV', 0.12, -1.3, -1], ['tradSpanaV', 0.15, 1, 1.5]] : fran === 'spana' ? [['tradSpanaV', 0.2, 1, 1.5]] : [['tradSpanaV', 0.15, 1.1, 0]];
    }
    const o = typ === 'over', in_ = o ? 'gomNer' : 'tradIn'; if (vill === 'ropar') return o ? [['teckenRopar', 0.24, 1, 0]] : gomko(typ, fran, 'spana'); if (vill === 'sko' || vill === 'axel') return [[vill === 'sko' ? 'sittSko' : 'sittAxel', 0.7, 1, 0]];
    if (vill === 'nere' && !o) return fran === 'sikta' || fran === 'spana' || fran === 'snegla' ? [[in_, fran === 'sikta' ? 0.16 : 0.2, 1, 0], ['tradVila', 0.45, 1, 0]] : [['tradVila', fran ? 0.6 : 0.45, 1, 0]];
    if (vill === 'nere') return fran === 'sikta' || fran === 'spana' ? [[in_, fran === 'sikta' ? 0.16 : 0.2, 1, 0]] : [[in_, fran ? 0.6 : 0.35, 1, -1]];
    if (vill === 'snegla') return fran === 'spana' || fran === 'sikta' || fran === 'ropar' ? [[o ? 'gomUpp' : 'tradSpana', 0.35, 1, o ? -1 : 0.9]] : [[o ? 'gomUpp' : 'tradSpana', o ? 0.15 : 0.3, 1.1, 0]];
    if (vill === 'spana') return fran === 'sikta' || fran === 'ropar' ? [o ? ['gomSpana', fran === 'sikta' ? 0.5 : 0.3, 1, 0] : ['tradSpana', 0.5, 1, 0.95]] : o ? [['gomUpp', 0.15, 1, 0], ['gomSpana', 0.08, 1, 0]] : [['tradSpana', 0.3, 1, 0]];
    return fran === 'spana' || fran === 'ropar' ? [[o ? 'gomSikta' : 'tradSikta', fran === 'spana' ? 0.18 : 0.3, 1, 0]] : o ? [['gomUpp', 0.15, 1.6, 0], ['gomSikta', 0.12, 1.15, 0]] : [['tradSpana', 0.3, 1.3, 0, 0.9], ['tradSikta', 0.15, 1.15, 0]];
  }
  function nastaGom(s, f) { const [namn, ton, fart, fran] = f.ko[++f.i], ak = s.akt[namn], L = ak.getClip().duration; if (s.bas === namn) s.bas = null; bytBas(s, namn, ton); ak.paused = false; ak.time = fran < 0 ? L - 0.001 : fran; ak.setEffectiveTimeScale(fart); }
  function stegaGom(s, dt) {
    const g = s.gom; if (!g || !s.gomklipp) { if (s.gomF) s.gomF = s.huvud = null; return false; } const f = s.gomF || (s.gomF = { typ: '', nu: '', ko: [], i: -1, uppe: 0, redo: false });
    if (f.typ !== g.typ || f.nu !== g.vill) { f.ko = gomko(g.typ, f.typ === g.typ ? f.nu : '', g.vill); f.i = -1; f.typ = g.typ; f.nu = g.vill; nastaGom(s, f); }
    const [namn, , , , till] = f.ko[f.i], ak = s.akt[namn], L = ak.getClip().duration; if (s.bas !== namn && !s.laddKl) bytBas(s, namn, 0.2);
    if (f.i < f.ko.length - 1) { if (f.ko[f.i][2] < 0 ? ak.time <= (till ?? 0) + 0.04 : ak.time >= (till ?? L) - 0.04) nastaGom(s, f); }
    else if (namn === 'tradSpana' || namn === 'tradSpanaV') { const ute = namn === 'tradSpana' ? 1 : 1.6; if (ak.time > L - 0.08) { ak.paused = false; ak.setEffectiveTimeScale(-1); } else if (ak.timeScale < 0 && ak.time < ute) ak.setEffectiveTimeScale(1); }      // han tittar fram och tillbaka tills han får veta något annat
    f.uppe = namn === 'gomUpp' || namn === 'lagUpp' ? ak.time / L : namn === 'tradSpana' ? Math.min(1, ak.time / 0.9) : namn === 'tradSpanaV' ? Math.min(1, ak.time / 1.35) : namn === 'gomNer' || namn === 'tradIn' || namn === 'lagNer' ? 1 - ak.time / L : g.typ === 'sitt' || namn === 'lagVila' || namn === 'tradVila' ? 0 : 1; f.redo = ((namn === 'gomSikta' || namn === 'tradSikta' || namn === 'lagSikta') && ak.time > 0.4) || (namn === 'tradSiktaV' && ak.timeScale > 0 && ak.time > 0.7);
    s.dold = !vidSidan(g) && f.uppe < 0.5; s.huvud = f.uppe > 0.6 && s.gomV > 0.5 ? Object.assign(s.gomH || (s.gomH = {}), { x: s.tp.hk.x, y: s.tp.hk.y, z: s.tp.hk.z }) : null; return true;
  }
  // Så mycket av gömläget som syns (0–1), och hans flytt: dy = kroppen sänks eller höjs efter skyddets kant, dx och dz = dit han sätter sig mot skyddet, gomR = han vänder ryggen till.
  function stegaGomplats(s, dt) {
    const g = s.lever && s.gomF ? s.gom : null; s.gomV = Math.max(0, Math.min(1, s.gomV + (g || (s.lever && (s.spr || s.klattrar || s.kastar || s.bas === 'murTryckt')) ? dt / 0.28 : -dt / 0.3)));      // också i språngets början och slut, över muren och i granatkastet bär klippet geväret
    if (!g && !s.gomD && !s.gomR && !s.gomX && !s.gomZ) return mjukt(s.gomV);
    const k1 = 1 - Math.exp(-dt / 0.13), k2 = 1 - Math.exp(-dt / 0.28), sitt = g && g.typ === 'sitt' ? 1 : 0; s.gomD += ((g ? g.dy : 0) - s.gomD) * k1; s.gomX += ((g ? g.dx : 0) - s.gomX) * k2; s.gomZ += ((g ? g.dz : 0) - s.gomZ) * k2; s.gomR = Math.max(0, Math.min(1, s.gomR + (sitt ? dt : -dt) / 0.8));
    if (!g) { if (Math.abs(s.gomD) < 0.003) s.gomD = 0; if (Math.abs(s.gomX) + Math.abs(s.gomZ) < 0.004) s.gomX = s.gomZ = 0; } return mjukt(s.gomV);
  }
  // Innan han siktar bär klippet geväret (leden Prop_R). När han siktar tar spelets eget sikte över.
  function gomGevar(s, k, gd) {
    if (k <= 0.001) return; s.prop.matrixWorld.decompose(FP, FQ, skala); FP.y += gd; if (!gevarslikt(s.vap)) FP.add(a.set(...GEVAR98.greppH.punkt).sub(b.set(...s.vap.G.greppH.punkt)).applyQuaternion(FQ));
    s.gp.lerp(FP, k); s.gq.slerp(FQ, k); s.gevar.position.copy(s.gp); s.gevar.quaternion.copy(s.gq);
  }

  // ---------- vid fönstret: geväret på brädan ----------
  // js/fonster.js säger vad han ska göra (s.fk.vill). Här spelas klippen i rätt ordning: från det ena läget till det andra går han alltid via nerduckad.
  let hornplatser = null; const hornNara = s => { const h = hornplatser.nara(s.x, s.z, 0.3), w = h && fonsterNara(s); return h && skjuterVid(h) && harHornklipp(h, 'sta', s.F.klipp) && Math.abs(h.y - s.y) < 0.7 && !(w && Math.hypot(w.eld.x - s.x, w.eld.z - s.z) < Math.hypot(h.x - s.x, h.z - s.z)) ? h : null; };
  let fonsterlista = []; const fonsterNara = s => { let b = null, bd = 0.7; for (const w of fonsterlista) if (w.k && Math.abs(w.y - s.y) < 0.7) { const d = Math.hypot(w.eld.x - s.x, w.eld.z - s.z); if (d < bd) { bd = d; b = w; } } return b; };
  function stegaFonster(s, dt) {
    const f = s.fk, K0 = FONSTERKLIPP, langd = n => s.F.klipp[n].duration; let tid = 0.08; if (!f.nu) { f.nu = f.vill || 'nere'; f.gar = null; } if (s.bas !== f.bas) tid = K0.tona;      // kommer han gående tonas klippet in
    if (f.gar) {
      f.T += dt; if (f.gar.till !== 'nere' && f.vill === 'nere' && f.T < 0.6 * f.gar.L) { const n = K0.ner[f.gar.till], L = langd(n); f.gar = { till: 'nere', namn: n, L, fran: (1 - f.T / f.gar.L) * L }; f.T = f.gar.fran; tid = 0.15; }      // ångrar sig på vägen upp
      if (f.gar.oppna && !f.oppnad && f.T >= K0.grepp) { f.oppnad = true; vid('fonsterupp', { s, id: f.w.k.id }); }
      if (f.T >= f.gar.L) { f.nu = f.gar.till; if (f.gar.oppna) f.oppna = f.oppnad = false; f.gar = null; tid = 0.06; } }
    if (!f.gar && f.oppna && f.nu === 'nere') { f.gar = { till: 'nere', namn: 'fonsterOppna', L: langd('fonsterOppna'), oppna: true }; f.T = 0; }
    else if (!f.gar && f.vill !== f.nu) { const n = f.nu === 'nere' ? K0.upp[f.vill] : K0.ner[f.nu]; f.gar = { till: f.nu === 'nere' ? f.vill : 'nere', namn: n, L: langd(n) }; f.T = 0; f.skottT = -1; if (f.nu !== 'nere') tid = 0.15; }
    if (f.skottT >= 0 && !f.gar && f.nu !== 'nere') { const n = K0.skott[f.nu]; if (f.skottT === 0 && s.bas === n) s.bas = null; f.skottT += dt; if (f.skottT >= langd(n)) f.skottT = -1; else tid = 0.03; } else f.skottT = -1;
    const namn = f.gar ? f.gar.namn : f.skottT >= 0 ? K0.skott[f.nu] : K0.lage[f.nu], ny = s.bas !== namn; bytBas(s, namn, tid); if (ny && f.gar && f.gar.fran) s.akt[namn].time = f.gar.fran; f.bas = s.bas;
    f.uppe = f.gar ? (f.gar.oppna ? 0 : f.gar.till === 'nere' ? 1 - f.T / f.gar.L : f.T / f.gar.L) : f.nu === 'nere' ? 0 : 1; s.dold = f.uppe < 0.45;
  }
  // Figuren ställs vid brädan och vrids kring punkten där geväret går över den. k = 0–1: hur långt han har kommit från sin vanliga plats.
  function stallVidFonster(s, k) {
    const w = s.fkW.k, sr = Math.sin(s.riktning), cr = -Math.cos(s.riktning), F0 = FONSTERKLIPP, x = w.x - sr * F0.bak + cr * F0.vanster, z = w.z - cr * F0.bak - sr * F0.vanster;
    s.fkLyft = (s.fkH || 0) * k; s.rot.position.set(s.x + (x - s.x) * k, s.y + (w.y - F0.brada - s.y) * k + s.fkLyft, s.z + (z - s.z) * k); s.rot.scale.setScalar(s.sk = s.sk0 + (1 - s.sk0) * k);
  }
  // Geväret följer klippets led. Siktar han uppåt eller nedåt vrids det kring brädan (på knä) eller kring axeln (stående), och händerna följer med.
  const FP = new V(), FQ = new Q(), FR = new Q(), FA = new V(), FM = new V(), HAND = { h: { handled: new V(), Q: new Q(), pol: new V() }, v: { handled: new V(), Q: new Q(), pol: new V() } };
  function fonsterGevar(s, k, dt) {
    const f = s.fk, w = s.fkW.k, sr = Math.sin(s.riktning), cr = -Math.cos(s.riktning); if (f) { s.prop.matrixWorld.decompose(FP, FQ, skala); (s.fkP || (s.fkP = new V())).copy(FP); (s.fkQ || (s.fkQ = new Q())).copy(FQ); } else { FP.copy(s.fkP); FQ.copy(s.fkQ); }      // på väg därifrån: där geväret senast låg
    // händernas grepp så som klippet har dem, räknat från geväret
    for (const sd of SIDPAR) { const H = HAND[sd], [ua, la, ha] = s.arm[sd]; ua.getWorldPosition(a); la.getWorldPosition(b); ha.getWorldPosition(c); d.subVectors(c, a).normalize(); H.pol.subVectors(b, a); H.pol.addScaledVector(d, -H.pol.dot(d)).normalize(); q1.copy(FQ).invert(); H.handled.copy(c).sub(FP).applyQuaternion(q1); H.Q.copy(q1).multiply(ha.getWorldQuaternion(q2)).multiply(q3.copy(s.F.vila[sd].Qc).invert()); }
    FP.y -= s.fkLyft || 0; let mal = 0; if (f && f.uppe > 0.98) { if (s.styrd) mal = s.stig || 0; else if (s.mal || s.eldMot) { siktpunkt(s, c); mal = Math.atan2(c.y - FP.y, Math.hypot(c.x - FP.x, c.z - FP.z)); } } const sta = !f || (f.gar ? f.gar.namn === 'fonsterUpp' || f.gar.namn === 'fonsterNer' : f.nu === 'sta');
    mal = Math.max(sta ? -0.24 : -0.075, Math.min(sta ? 0.24 : 0.12, mal)); s.fkStig = (s.fkStig || 0) + (mal - (s.fkStig || 0)) * (1 - Math.exp(-dt * 7)); const st = s.fkStig; s.fkH = 0;
    if (Math.abs(st) > 0.002) {
      FA.set(-cr, 0, sr); FR.setFromAxisAngle(FA, st);      // kring linjen åt höger: mynningen upp när st är större än noll
      if (sta) FM.copy(s.vap.kolv).applyQuaternion(FQ).add(FP); else { const u = st < 0 ? w.djup : 0; FM.set(w.x + sr * u, FP.y, w.z + cr * u); s.fkH = -(FONSTERKLIPP.axel + u) * Math.sin(st); }      // på knä: kroppen följer med kolven upp eller ner (i nästa bild)
      FP.sub(FM).applyQuaternion(FR).add(FM); FQ.premultiply(FR);
    }
    s.gp.lerp(FP, k); s.gq.slerp(FQ, k); s.gevar.position.copy(s.gp); s.gevar.quaternion.copy(s.gq);
  }
  function fonsterArmar(s, k) {
    if (k < 0.999) { arm(s, 'h', s.ik * (1 - k)); arm(s, 'v', s.ik * (1 - k)); return; }
    if (Math.abs(s.fkStig || 0) > 0.002) { arm(s, 'h', 1, HAND.h); arm(s, 'v', 1, HAND.v); }
    if (s.bultT >= 0 && s.vap.bultvag) { const v = Math.max(0, Math.min(1, s.bultT / 0.14, (BULTVAG.langd - s.bultT) / 0.14)); if (v > 0) arm(s, 'h', v); }      // slutstycket dras med höger hand, geväret ligger kvar
  }

  // ---------- varje bildruta ----------
  function uppdateraEn(s, dt, t) {
    const B = s.B, avst = Math.hypot(P.x - s.x, P.z - s.z); let dv = 0;
    if (s.lever && s.aker) { Object.assign(s, { order: null, fk: null, larm: false, serNu: false, mal: null, eldMot: null, rorSig: false, fart: 0, sikt: 0, kroppsvinkel: 0, stallning: s.aker.sitter ? 'sta' : 'kna' }); const ab = s.aker.klipp || s.aker.bas || s.stallning; bytBas(s, ab, s.aker.tona ?? 0.25); if (s.aker.fart && KLIPPFART[ab]) s.akt[ab].setEffectiveTimeScale(s.aker.fart / KLIPPFART[ab]); }      // han åker med lastbilen (js/lastbil.js): ser inget och skjuter inte
    else if (s.lever && s.styrd) styrdSteg(s, dt);
    else if (s.lever && s.ilag) lagSteg(s, dt, t);
    else if (s.lever) {
      s.tank -= dt; if (s.tank <= 0) { const steg = 0.16 + Math.random() * 0.08; tank(s, avst, steg); s.tank = steg; }
      if (s.vaksam > 0) s.vaksam -= dt;
      // patrull
      s.rorSig = false;
      if (s.lage === 'patrull' && !s.larm && s.vaksam <= 0 && s.def.till) {
        if (s.paus > 0) s.paus -= dt;
        else { const mal = s.vag === 0 ? s.def.till : [s.def.x, s.def.z], mx = mal[0] - s.x, mz = mal[1] - s.z, L = Math.hypot(mx, mz);
          if (L < 0.4) { s.vag = 1 - s.vag; s.paus = 2.5 + Math.random() * 3; }
          else { const steg = Math.min(L, 1.15 * dt), r = K.flytta(s.x, s.z, s.x + mx / L * steg, s.z + mz / L * steg, 0.3, s.y, 1.7); s.x = r.x; s.z = r.z; s.y = hojd(s.x, s.z); s.malR = Math.atan2(mx, -mz); s.rorSig = true; } }
      }
      // ensamspelet: gå längs en uträknad väg. Den som springer bär geväret och tittar dit han springer.
      let gang = null;
      if (s.order) { gang = GANG[s.order.satt] || GANG.ga; const mest = GANG.spring.fart * sartak(s.halsa); if (gang === GANG.spring && mest < gang.fart) gang = GANG.haltar; const r = stegaVag(s, s.order, Math.min(mest, gang.fart || mest), dt, K, hojd); if (r === 'gar') { s.rorSig = true; s.stallning = gang.st; } else { s.order = null; gang = null; if (r === 'framme') s.framme = true; else s.fast = true; } }
      // vända sig: mot det han sett eller hört, annars längs vägen eller spanande åt sitt håll
      let mal = s.malR; if (gang) mal = s.malR; else if (s.larm || s.vaksam > 0) mal = Math.atan2(s.sedd.x - s.x, -(s.sedd.z - s.z)); else if (!s.rorSig && s.lage !== 'patrull') mal = (s.def.riktning ?? Math.PI) + (s.passiv ? 0 : Math.sin(t * 0.21 + s.i * 1.7) * 0.5);
      dv = mal - s.riktning; dv = Math.atan2(Math.sin(dv), Math.cos(dv)); const maxv = (gang ? 7 : s.larm ? 3.4 : 1.6) * dt; s.riktning += Math.max(-maxv, Math.min(maxv, dv));
      // en stående soldat som blivit beskjuten går ofta ner på knä
      if (s.knaOm > 0 && s.larm) { s.knaOm -= dt; if (s.knaOm <= 0 && s.stallning === 'sta' && K.fritt(s.x, s.y + OGA.kna, s.z, P.x, P.y + Math.max(0.22, P.oga - 0.1), P.z, 'sikt')) s.stallning = 'kna'; }
      bytBas(s, gang ? gang.bas : s.rorSig ? 'ga' : s.stallning, gang ? 0.22 : 0.35); if (gang && s.akt[gang.bas] && KLIPPFART[gang.bas]) s.akt[gang.bas].setEffectiveTimeScale(Math.max(0.4, Math.min(2.3, (s.fart || gang.fart) / KLIPPFART[gang.bas])));
      const vill = gang || s.eldForbud ? 0 : s.larm || s.passiv || s.stallning === 'ligg' ? 1 : 0; s.sikt += Math.max(-dt * 1.6, Math.min(dt * 2.6, vill - s.sikt));
      s.kroppsvinkel = BLAD[s.stallning] * s.sikt * s.sikt * (3 - 2 * s.sikt);
      if (s.larm) { const pst = P.oga > 1.3 ? 'sta' : P.oga > 0.7 ? 'kna' : 'ligg'; stegaInriktning(s.inr, dt, { ser: s.serNu && P.lever, osedd: s.osedd, egetSkydd: !!s.eldForbud, x: P.x, z: P.z, avstand: Math.hypot(P.x - s.x, P.z - s.z), fart: P.fartNu, stallning: pst, takt: s.ensam ? S.inrikt : 1 }); } else s.inr.v = 0;
      if (s.larm) { s.nastaSkott -= dt; if (s.nastaSkott <= 0 && (tur <= 0 || s.def.ksp) && s.sikt > 0.95 && s.serNu && Math.abs(dv) < 0.12 && P.lever && !s.rorSig && !s.eldForbud) skjut(s); }
      if (s.bult > 0) { s.bult -= dt; if (s.bult <= 0) ljud.S.fiendeBult(s.gp.clone()); }
    } else { s.dodT += dt; s.ik = Math.max(0, s.ik - dt * (s.ras ? 10 : s.fallD ? 6.5 : 4.5)); if (s.fallM) stegaFall(s); }
    s.rekyl = Math.max(0, s.rekyl - dt * 5); if (s.lever) { stegaHander(s, dt); stegaLaddklipp(s, dt); } else { s.laddT = s.bultT = -1; s.laddKl = null; s.laddK = 0; if (s.laddDel) s.laddDel.g.visible = false; }
    s.fkV = Math.max(0, Math.min(1, s.fkV + (s.fk ? dt : -dt) / FONSTERKLIPP.in)); const fk = s.fkV * s.fkV * (3 - 2 * s.fkV); if (s.fk) s.fkW = s.fk.w;
    // vid ett hushörn: hk = hörnets egna klipp, hf = den vanliga figuren lutad ut. Benen står halvvägs mellan väggen och blicken, och överkroppen vrids resten (tvist)
    const F0 = HORNFIGUR, hs = (v, pa) => Math.max(0, Math.min(1, v + (pa ? dt / F0.in : -dt / F0.ut))); s.hnK = hs(s.hnK, s.lever && s.hn && s.hnKlipp); s.hnF = hs(s.hnF, s.lever && s.hn && !s.hnKlipp); const hk = mjukt(s.hnK), hf = mjukt(s.hnF);
    { const h = s.lever && s.hn && s.hnKlipp && s.styrd && s.prop ? hogerAxel(s.hn, s.stallning) : 0, d = dt / F0.hogerTid; s.hnH += Math.max(-d, Math.min(d, h - s.hnH)); if (s.hnH < 1e-4) s.hnH = 0; } const hh = hk * s.hnH, hv = hk - hh;      // hh = så mycket av siktet från höger axel (siktaHoger), hv = så mycket av klippets egna händer och gevär
    const gk = stegaGomplats(s, dt), gd = s.gomD * (s.lever ? gk : 1); let kr = s.riktning + s.kroppsvinkel * (1 - fk) * (1 - gk) + Math.PI * mjukt(s.gomR); s.tvist = 0; if (hf > 0) { const v = vinkel(s.hnW.riktning - kr) * hf * (s.stallning === 'ligg' ? 0.75 : 0.5), m = s.stallning === 'ligg' ? 0.5 : 0.85; kr += v; s.tvist = Math.max(-m, Math.min(m, -v)) * (1 - hk); } if (hk > 0) kr += vinkel(s.hnW.riktning - kr) * hk;
    s.rot.position.set(s.x + s.gomX, s.y + (s.gomX || s.gomZ ? (s.golv ?? hojd(s.x + s.gomX, s.z + s.gomZ)) - (s.golv ?? hojd(s.x, s.z)) : 0) + (s.fallD && s.fallY ? s.fallY * mjukt(Math.min(1, s.dodT / 0.4)) : 0) - (s.klattrar ? s.klattrar.lyft : 0) + (s.fallH && !s.lever ? Math.max(0, s.fallH * Math.min(1, s.dodT / 0.12) - 4.9 * s.dodT * s.dodT) : 0), s.z + s.gomZ); s.rot.rotation.y = Math.PI - kr;
    if (s.styrd && !s.medspelare) { if (s.lever) s.liggB = Math.max(0, Math.min(1, (s.liggB || 0) + (s.stallning === 'ligg' ? dt : -dt) / LIGGFRAM.tid)); const lb = mjukt(s.liggB) * (1 - hk); if (lb > 0) { const sk0 = Math.sin(kr), ck0 = Math.cos(kr); s.rot.position.x -= (sk0 * LIGGFRAM.fram + ck0 * LIGGFRAM.hoger) * lb; s.rot.position.z += (ck0 * LIGGFRAM.fram - sk0 * LIGGFRAM.hoger) * lb; } }
    if (fk > 0) stallVidFonster(s, fk); else if (hk > 0) s.rot.scale.setScalar(s.sk = s.sk0 + (1 - s.sk0) * hk); else if (s.aker && s.aker.hel) s.rot.scale.setScalar(s.sk = s.sk0 + (1 - s.sk0) * s.aker.hel); else if (s.sk !== s.sk0) s.rot.scale.setScalar(s.sk = s.sk0); s.rot.rotation.z = s.styrd && s.lever && s.stallning === 'ligg' && s.bas !== 'kryp' ? Math.sin(s.krypFas * Math.PI) * 0.07 * Math.min(1, s.fart / 0.06) : 0; lutaMotMarken(s, dt, hk); if (s.aker && s.aker.lutad) s.rot.quaternion.copy(s.aker.q);
    // Klippen skriver bara om en led när dess värde har ändrats sedan förra bilden. Lederna som ställs om för hand nedan sätts därför
    // först tillbaka till klippets värde. Annars läggs varje bilds vridning ovanpå den förra: halsen snurrade ett varv på 23 bilder.
    const eb = s.egnaBen, kq = s.klippQ; if (s.klippKand) { for (let j = 0; j < eb.length; j++) eb[j].quaternion.copy(kq[j]); s.fotter.forEach((q, j) => q.position.copy(s.fotP[j])); }
    { const d = !s.lever && s.aker && !s.aker.klipp ? 0 : s.lever || s.stallning !== 'ligg' || s.fallD ? dt : 0; stegaToner(s, d); s.mixer.update(d); }
    for (let j = 0; j < eb.length; j++) (kq[j] || (kq[j] = new Q())).copy(eb[j].quaternion); s.fotter.forEach((q, j) => s.fotP[j].copy(q.position)); s.klippKand = true;
    s.rot.updateMatrixWorld(true); vikBenen(s); const bilG = s.lever && s.prop ? stegaBil(s, dt) : 0, bilK = s.bar || s.utanK > 0 || s.ladNat || s.utanDolt ? Math.max(bilG, utanGevar(s, dt)) : bilG; if (s.aker && s.aker.sitter && !s.aker.klipp) sitt(s); if ((s.styrd || s.bas === 'spring' || s.bas === 'springLag' || s.spr) && s.lever && fk < 0.01 && hk < 0.01) hallFotenOvanMark(s, dt); else if (s.lyft) s.lyft = 0; if (s.lever && fk < 0.01 && !(s.aker && s.aker.klipp)) hallKnanOvanMark(s, dt); if (s.lever && s.mageT >= 0 && (s.mageT += dt) > MAGE.in + MAGE.kvar + MAGE.ut) s.mageT = -1; { const mv = magvikt(s) * (1 - fk) * (1 - hk); if (mv > 0.01) { const y = s.rot.rotation.y, l = MAGE.luta * (s.lever ? 1 : MAGE.dod) * mv; a.set(Math.cos(y), 0, -Math.sin(y)); vridVarld(B.spine_01, q1.setFromAxisAngle(a, l * 0.55)); vridVarld(B.spine_02, q1.setFromAxisAngle(a, l * 0.45)); } } const sjunk = s.knuff && s.lever ? stegaKnuff(s, dt, (1 - fk) * (1 - hk) * (1 - hf)) : 0;
    if (s.liggB > 0 && s.lever && s.styrd && !s.medspelare) { const v = LIGGFRAM.sank * mjukt(s.liggB) * (1 - hk); if (v > 0.001) vridVarld(B.spine_01, q1.setFromAxisAngle(a.set(Math.cos(s.rot.rotation.y), 0, -Math.sin(s.rot.rotation.y)), v)); }
    const lut = hk > 0 && s.lever && s.styrd && s.hn && s.hnKlipp && !skjuterVid(s.hn) && (hh > 0 || s.hn.m > 0.004);      // siktar vid ett hörn till vänster
    if (!lut && ((s.lever && (sjunk > 0.002 || (s.styrd && (hf > 0 || s.ogaD || s.just.y || Math.abs(s.tvist) > 0.002)))) || Math.abs(gd) > 0.004)) { s.ogaD += gd - sjunk; flyttaKropp(s, hf * (1 - hk)); s.ogaD -= gd - sjunk; }
    if (lut) siktaHoger(s, hh, hk); if (hk > 0 && s.lever && s.hnW && s.prop) riktaHorn(s, hk, dt); if (s.lever || s.ik > 0) stallGevar(s, t); const lk = s.lever && s.laddKl ? s.laddK : 0; if (lk > 0) laddGevar(s); if (bilG > 0) bilGevar(s, bilG); if (gk > 0 && s.lever) gomGevar(s, gk * (1 - mjukt(s.sikt)) * (1 - (s.laddV || 0)), gd); const fg = fk * (1 - (s.laddV || 0)); if (fg > 0 && s.lever) fonsterGevar(s, fg, dt); const kind = v => laggKind(s, (s.lever ? 1 - 0.85 * (s.laddV || 0) : s.ik) * (1 - fg) * (1 - lk) * (1 - bilK) * v); if (hh > 0) kind(1 - hv); if (hk > 0 && s.lever) hornGevar(s, hv);      // siktar han från höger axel läggs kinden mot kolven innan geväret blandas med klippets
    if (s.lever || s.ik > 0.001) { if (fg < 1 && hv < 1 && !hh) kind(1 - hv); if ((s.ilag || s.medspelare) && s.lever) { if (s.ilag && fg < 0.5 && hk < 0.5 && lk < 0.05) serSigOm(s, dt); serPaVapnet(s, t); } }          // en träffad soldat släpper kinden från kolven i samma takt som händerna
    if (fg > 0 && s.lever) fonsterArmar(s, fg); else if (hk > 0 && s.lever) hornArmar(s, hv); else { const mv = magvikt(s); const ik = s.ik * (1 - lk) * (1 - bilK); if (ik > 0.001) { if (s.friH < 0.999) arm(s, 'h', ik * (1 - s.friH)); const v = ik * (1 - s.friV) * (1 - mv); if (v > 0.001) arm(s, 'v', v); } if (mv > 0.01) hallForMagen(s, mv); if (s.kikar || s.kikV > 0) hallKikare(s, dt); }
    if (!s.lever && s.kikNat && (s.kikNat.visible || s.kikHang)) hangKikare(s, dt);
    if (s.aker) { if (!s.lever && s.aker.still && s.dodT > 1.4) s.klar = true; } else if (!s.lever) {
      // geväret faller, och en liggande soldat sjunker ihop
      const D = s.fallD, k = Math.max(0, Math.min(1, (s.dodT - (D ? D.slapp : 0)) / 0.5)), kk = k * k; s.gevar.position.lerpVectors(s.fp0, s.fp1, k); s.gevar.position.y = s.fp0.y + (s.fp1.y - s.fp0.y) * kk; s.gevar.quaternion.slerpQuaternions(s.fq0, s.fq1, k);
      if (D && D.hand && !s.handBlod && s.dodT > D.hander + 0.25) { s.handBlod = true; for (const sd of D.hand === 'bada' ? ['h', 'v'] : [D.hand]) { const hb = BEN.arm[sd][2]; B[hb].getWorldPosition(a); B.spine_02.getWorldPosition(b).sub(a).normalize(); blod.sar(s, hb, a, b, 'hand'); } }      // handen som tar sig för såret blir blodig
      if (s.stallning === 'ligg' && !D) { a.set(1, 0, 0).applyQuaternion(qKropp.setFromAxisAngle(UPP, s.rot.rotation.y)); const kd = Math.min(1, s.dodT / (s.ras ? 0.3 : 0.6)); vridVarld(B.spine_01, q1.setFromAxisAngle(a, Math.max(s.styrd && !s.medspelare ? LIGGFRAM.sank * mjukt(s.liggB || 0) : 0, 0.42 * kd * kd))); vridVarld(B[BEN.huvud], q1.setFromAxisAngle(a, 0.3 * kd)); }
      if (s.ras && s.stallning !== 'ligg' && !D) slapp(s);
      if (!s.polad && s.dodT > (D ? D.duns + 0.3 : s.dodLangd * 0.8 + 0.25)) { s.polad = true; if (vattendjup(s.x, s.z) < 0.03) { B[s.sarBen || 'spine_02'].getWorldPosition(a); blod.pol(a.x, a.y, a.z, s.sarDel === 'huvud', s.golv); } }
      if (s.dodT > s.dodLangd + 0.6) s.klar = true;
    }
    if (s.kastar || (!s.styrd && s.nade && s.nade.visible)) granatIHanden(s); if (s.styrd) { granatIHanden(s); if (s.lever) finjustera(s, hf * (1 - hk), hh, dt); }
    // träffytornas lägen (används när spelaren skjuter)
    const tp = s.tp; B[BEN.huvud].getWorldPosition(tp.huvud); B[BEN.hals].getWorldPosition(tp.hals); B[BEN.backen].getWorldPosition(tp.backen);
    for (const sd of SIDPAR) { const S = sd.toUpperCase(), A = BEN.arm[sd]; tp['axel' + S].setFromMatrixPosition(B[A[0]].matrixWorld); tp['armb' + S].setFromMatrixPosition(B[A[1]].matrixWorld); tp['hand' + S].setFromMatrixPosition(B[A[2]].matrixWorld); tp['hoft' + S].setFromMatrixPosition(B[BEN.hoft[sd]].matrixWorld); tp['kna' + S].setFromMatrixPosition(B[BEN.kna[sd]].matrixWorld); tp['fot' + S].setFromMatrixPosition(B[BEN.fot[sd]].matrixWorld); }
    tp.hk.set(0, TRAFFYTOR.huvud.upp, TRAFFYTOR.huvud.fram).applyMatrix4(B[BEN.huvud].matrixWorld);
    // provläge: visa träffytorna
    const visa = !!I.visaFormer && s.lever; if (s.linjer.visible !== visa) s.linjer.visible = visa;
    if (visa) { const pa = s.linjer.geometry.attributes.position; let i = 0; const lin = (u, v) => { pa.setXYZ(i++, u.x, u.y, u.z); pa.setXYZ(i++, v.x, v.y, v.z); }, r = TRAFFYTOR.huvud.radie;
      lin(tp.hals, tp.backen); lin(tp.hoftH, tp.knaH); lin(tp.knaH, tp.fotH); lin(tp.hoftV, tp.knaV); lin(tp.knaV, tp.fotV);
      lin(a.copy(tp.hk).setX(tp.hk.x - r), b.copy(tp.hk).setX(tp.hk.x + r)); lin(a.copy(tp.hk).setY(tp.hk.y - r), b.copy(tp.hk).setY(tp.hk.y + r)); lin(a.copy(tp.hk).setZ(tp.hk.z - r), b.copy(tp.hk).setZ(tp.hk.z + r));
      const rk = TRAFFYTOR.kropp.radie; c.subVectors(tp.hals, tp.backen).multiplyScalar(0.5).add(tp.backen); lin(a.copy(c).setX(c.x - rk), b.copy(c).setX(c.x + rk)); lin(a.copy(c).setZ(c.z - rk), b.copy(c).setZ(c.z + rk)); pa.needsUpdate = true; s.linjer.geometry.setDrawRange(0, i); }
  }
  // Alla lugnar sig, till exempel när man börjar om från byn.
  function lugna() { for (const s of lista) if (s.lever && !s.passiv && !s.styrd && !s.ilag) { s.larm = false; s.upptackt = 0; s.vaksam = 0; s.skur = 0; s.forstaSkott = true; s.lage = s.def.uppgift === 'patrull' ? 'patrull' : 'vakt'; } }
  // Skuggfläcken ligger under bäckenet. Liggande och fallna får en avlång fläck i kroppens riktning.
  function flack(s, k) {
    if (!s.rot.visible) return; const tp = s.tp, lang = !s.lever || s.stallning === 'ligg', F = !s.lever ? FLACK.fallen : FLACK[s.stallning] || FLACK.sta;
    const hx = tp.huvud.x - tp.backen.x, hz = tp.huvud.z - tp.backen.z, x = tp.backen.x + (lang ? hx * 0.2 : 0), z = tp.backen.z + (lang ? hz * 0.2 : 0);
    flackar.satt(k, x, s.golv ?? hojd(x, z), z, F[0] * s.sk, F[1] * s.sk, lang ? Math.atan2(hx, hz) : s.rot.rotation.y, marknormal(x, z, nrm));
  }
  function uppdatera(dt, t) {
    tid += dt; tur -= dt; lag.uppdatera(dt); blod.steg(dt); hjalmar.steg(dt);
    for (let k = 0; k < lista.length; k++) {
      const s = lista[k], aktiv = s.omrade === P.omrade && s.synlig !== false, syns = aktiv && !s.skal && !blinkarBort(s, t);
      if (s.rot.visible !== syns) { s.rot.visible = syns; s.gevar.visible = syns; if (!syns) { s.linjer.visible = false; if (s.nade) s.nade.visible = false; if (s.kikNat) s.kikNat.visible = false; flackar.dolj(k); } }
      if (s.forbunden > 0 || s.forbandNat) forband.steg(s, s.forbunden, s.visad);
      if (s.aker || s.akte) { s.gevar.visible = syns && !(s.aker && s.aker.utanVapen); s.akte = !!s.aker; }
      if (s.vapenTaget) { if (s.lever) s.vapenTaget = false; s.gevar.visible = syns && s.lever; }
      if (!aktiv) continue;
      if (s.klar) { if (s.passiv && (s.dodT += dt) > 6) aterstall(s); continue; }
      // långt borta och ovetande: räkna bara var tredje bildruta
      if (s.lever && !s.larm && !s.styrd && !s.aker && Math.hypot(P.x - s.x, P.z - s.z) > 160) { s.hopp = (s.hopp + 1) % 3; s.sparat += dt; if (s.hopp) continue; uppdateraEn(s, s.sparat, t); flack(s, k); s.sparat = 0; continue; }
      uppdateraEn(s, dt + s.sparat, t); flack(s, k); s.sparat = 0;
    }
  }
  // Kulan i repris (js/repris.js): bara de här soldaterna, blodet och hjälmarna rör sig. Resten av världen står still.
  function filma(l, dt, t) { tid += dt; for (const s of lista) if (s.styrd && !l.includes(s)) s.sarTid += dt;      // motspelaren väntar utanför filmen: hur hen träffades ska inte hinna glömmas bort (se nyss i styr)
    blod.steg(dt); hjalmar.steg(dt); for (const s of l) { if (s.klar) continue; s.rot.visible = s.gevar.visible = true; if (s.vapenTaget) s.gevar.visible = false; uppdateraEn(s, dt, t); } }
  // Väljer detaljnivå för varje soldat efter avståndet till kameran delat med förstoringen. Anropas före varje ritning (js/huvud.js):
  // vy 0 = den vanliga bilden, vy 1 = kikarsiktets bild. De minns sin nivå var för sig, så att marginalen fungerar i båda.
  function valjNivaer(kx, ky, kz, zoom = 1, vy = 0) {
    for (const s of lista) {
      if (!s.rot.visible) continue; const n = s.niva[vy] = valjNiva(Math.hypot(s.x - kx, s.y + 0.9 - ky, s.z - kz) / zoom, s.niva[vy]), m = Math.min(n, s.nivaer.length - 1);
      if (m !== s.visad) { s.nivaer[s.visad].visible = false; s.nivaer[m].visible = true; s.visad = m; hjalmar.niva(s); }
      const g = s.vap.geo; if (g.length > 1) { const gi = (g.length > 2 && s.benNer ? 2 : 0) + (n > 0 ? 1 : 0); if (gi !== s.vapNiva) { s.vapNiva = gi; s.gevar.geometry = g[gi]; } }
    }
  }
  // ---------- ensamspelet ----------
  // Ställer upp de här soldaterna och gömmer dem som blir över. Samma soldater används om från omgång till omgång.
  // En def med sida (0 = spelarens, 1 = motståndarnas) är en soldat i ett lag: han styrs av js/grupp.js och följer reglerna i js/lag.js.
  //   { x, z, riktning, stallning, sida, roll: 'skytt' | 'ksp', vapen: 'garand' | 'bar' | 'kar98k' | 'mg42', figur: 'usa_a', grupp }
  //   golv: höjden han står på, när det inte är marken (inne i ett hus, se js/fonster.js)
  const ensamma = [];
  function stallUpp(defs) { saras = null;
    blod.rensa(); hjalmar.rensa();
    const tagna = new Set(), ut = defs.map(def => {
      const F = familjAv(def), v = variantAv(F, def); let s = ensamma.find(q => !tagna.has(q) && q.F === F && (!v || q.variant === v)); if (!s) { s = skapa(def, lista.length, 'a', false); s.ensam = true; ensamma.push(s); lista.push(s); }
      tagna.add(s); s.def = def; s.skal = null; s.synlig = true; hjalmar.kla(s); bytVapen(s, vapenAv(def)); aterstall(s); Object.assign(s, { order: null, framme: false, fast: false, saradNar: 0, forbunden: 0, eldForbud: false, hallLarm: false, beskjuten: 0, skott: 0, fart: 0, lyft: 0, ai: null, kikar: null, kikV: 0 });
      if (def.sida === undefined) urLaget(s); else iLaget(s, def); return s; });
    for (const s of ensamma) if (!tagna.has(s)) { urLaget(s); Object.assign(s, { synlig: false, lever: false, klar: true, order: null, larm: false }); }
    uppdatera(0.001, 0); return ut;
  }
  // Spelarens kula gick förbi (eller tog i skyddet framför): soldater som den passerade nära märker det.
  function forbi(o, r, tmax) { lag.forbi(0, o, r, tmax); for (const s of ensamma) { if (!s.lever || s.synlig === false || s.ilag) continue; const cx = s.x - o.x, cy = s.y + 0.9 - o.y, cz = s.z - o.z, tm = cx * r.x + cy * r.y + cz * r.z; if (tm < 2 || tm > tmax + 1.2) continue; if (cx * cx + cy * cy + cz * cz - tm * tm < 4.8) s.beskjuten = (s.beskjuten || 0) + 1; } }
  const kvar = grupp => lista.reduce((nn, s) => nn + (s.lever && !s.passiv && !s.styrd && !s.ilag && s.omrade === 'a' && (!grupp || s.def.grupp === grupp) ? 1 : 0), 0);
  function nollstall() { for (const s of lista) if (!s.styrd && !s.ensam) aterstall(s); }       // ensamspelets soldater ställs upp av stallUpp

  if (fiender) FIENDER.forEach((def, i) => lista.push(skapa(def, i, 'a', false)));
  DOCKOR.forEach((def, i) => lista.push(skapa({ ...def, riktning: Math.PI, uppgift: 'vakt' }, FIENDER.length + i, 't', true)));
  uppdatera(0.001, 0);
  return { set egenEld(v) { egenEld = !!v; }, get egenEld() { return egenEld; }, kamratUnder, set saras(f) { saras = f; }, get kanSaras() { const F = FAM.usa; return !!(F && F.klipp.sarFaller && F.klipp.sarDras && F.klipp.sarSatts && F.benNamn.includes(FONSTERKLIPP.led)); }, somna, losgor, maska, narmastDel, set provfall(n) { provfall = n; }, set kikare(m) { kikmodell = m; }, set lada(m) { ladmodell = m; }, get harLada() { return !!ladmodell; }, kastaGranat, get geUpp() { return !!(FAM.tysk.klipp.slutGer && FAM.tysk.klipp.slutUppe && FAM.tysk.benNamn.includes(FONSTERKLIPP.led)); }, get jublar() { const F = FAM.usa || FAM.tysk; return !!(F.klipp.slutJubel && F.klipp.slutAndas && F.benNamn.includes(FONSTERKLIPP.led)); }, get kastar() { return !!(FAM.tysk.klipp.murGranat && FAM.tysk.benNamn.includes(FONSTERKLIPP.led)); }, get klattrar() { return !!(FAM.tysk.klipp.murOver && FAM.tysk.benNamn.includes(FONSTERKLIPP.led)); }, hjalmar, sattFonster(l) { fonsterlista = l || []; }, sattHornplatser(h) { hornplatser = h; }, sattGranatform(f) { granatform = f; }, vapenVid, lugna, lista, uppdatera, filma, valjNivaer, flackar, provgrepp: { G98: GEVAR98, POL, KIND, om() { byggGrepp(); for (const s of lista) knytHander(s.F, s.B); } }, strale, traffad, explosion, hordSkott, kvar, nollstall, larma, fall, blod, skapaStyrd, slappStyrd, styr, styrdSkott, styrdTraff, stallUpp, sattSvarighet, forbi, lag, jag, nyttLiv, nyKropp, taVapen, FAM, VM };
}
