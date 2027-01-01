// Panorama 12 – vapnet i förstaperson: valbart gevär (vapenlista.js) med sitt sikte, händer som håller i geväret, skott med kulbana,
// omladdning, och spärren som gör att pipan aldrig går in i väggar eller mark (den dras tillbaka eller vinklas undan).
import { I, satt } from './installningar.js';
import { greppHand, underarm, handmaterial } from './hander.js';
import { skapaSikte } from './sikte.js';
import { skapaKikarsikte } from './kikarsikte.js';
import { helmatt, zoomsteg } from './helsikte.js';
import { VAPEN } from './vapenlista.js';
import { STOD, stodOver } from './stod.js';
import { HORN } from './horn.js';
import { hoftkula } from './hoftkors.js';
import { skapaVapenhander, hindersank, LADDA_NY } from './vapenhander.js';

// Helt kikarsikte: med ett kikarsikte går man alltid rakt in i det, utan något steg däremellan (Fredrik 31 december). Var det sitter på skärmen står i js/helsikte.js.
export const FORSTORING = 2;      // så många gånger mer förstorar siktena på riktigt än vad siffran vid ratten säger (Fredrik 30 december: dubbelt mot förut, siffran får stå kvar)
export const verklig = z => z > 1 ? z * FORSTORING : 1;
export const HELSIKTE = { bild: 1280, upp: 0.6, fram: 0.5 };       // bild = siktbildens största skärpa i helskärm (bildpunkter). upp = så långt ska geväret ha lyfts (0–1) innan ögat går fram till kikaren. fram = halvvägs dit byter bilden till kikaren
const POSE = {     // gevärets läge i kamerans mått: [x, y, z, lutning upp, vridning vänster, rollning]
  hoft: [0.105, -0.238, -0.62, 0.03, 0.07, -0.05], ligg: [0.078, -0.226, -0.6, 0.02, 0.05, -0.15], sikta: [0, 0, 0, 0, 0, 0],            // sikta räknas ut från vapnets riktlinje
  spring: [0.05, -0.3, -0.5, 0.36, 0.5, -0.22], ladda: [0.02, -0.255, -0.5, 0.2, 0.26, -0.36], kast: [-0.03, -0.31, -0.55, -0.1, 0.22, -0.5]
};
POSE.kna = POSE.hoft; const GRUND = { ...POSE };       // ett vapen kan ha egna lägen (D.lagen): se visaVapen
const ARMBAGE = { h: { hoft: [0.3, -0.5, 0.05], sikta: [0.31, -0.37, 0.1], ligg: [0.28, -0.3, 0.03] }, v: { hoft: [-0.15, -0.52, -0.42], sikta: [-0.1, -0.5, -0.3], ligg: [-0.2, -0.31, -0.4] } };
const mjuk = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x), del = (t, a, b) => mjuk((t - a) / (b - a));

function tratextur(THREE) { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#6b4226'; g.fillRect(0, 0, 256, 64); for (let i = 0; i < 90; i++) { const y = Math.random() * 64, l = 40 + Math.random() * 200, x = Math.random() * 256; g.strokeStyle = `rgba(${30 + Math.random() * 40 | 0},${14 + Math.random() * 20 | 0},6,${0.12 + Math.random() * 0.25})`; g.lineWidth = 0.6 + Math.random() * 1.6; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + l * 0.3, y + Math.random() * 3 - 1.5, x + l * 0.6, y + Math.random() * 3 - 1.5, x + l, y + Math.random() * 2 - 1); g.stroke(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

const LYFT = [0.05, 0.1, 0.15, 0.2];      // så mycket kan vapnet lyftas över en låg kant (meter)
const FRAMDJUP = 0.05;            // så stor del av djupet som vapnet i handen har för sig själv
export function skapaVapen(THREE, o) {
  const { kamera, K, spelare, R, blick, modeller, siktbild, fx, ljud, vid = () => {} } = o, P = spelare.P;
  const V = THREE.Vector3, Q = THREE.Quaternion, E = THREE.Euler;
  const rigg = new THREE.Group(), vm = new THREE.Group(); rigg.name = 'vapenrigg'; vm.name = 'vapen'; kamera.add(rigg); rigg.add(vm);       // riggen håller vapen och händer lika stora i bilden när siktet zoomar
  // --- gevären: en färdig grupp per val, och bara den valda syns ---
  const tra = tratextur(THREE), kropp = {};
  function laddaKropp(gltf, tomNamn, ton = 0xffffff) {
    const g = gltf ? gltf.scene : new THREE.Group(), ben = {}; g.name = tomNamn;
    if (!gltf) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, 1.08), new THREE.MeshStandardMaterial({ color: 0x4a2e1a })); m.position.set(-0.0125, 0.12, 0); g.add(m); }
    g.traverse(n => { if (n.isBone) ben[n.name] = n; if (!n.isMesh) return; n.frustumCulled = false; n.castShadow = false; n.receiveShadow = false; const m = n.material, namn = m.name;
      if (namn === 'tra') { m.map = tra; m.color.set(ton); m.roughness = 0.52; m.metalness = 0; m.envMapIntensity = 0.5; } else if (namn === 'massing') { m.roughness = 0.35; m.metalness = 1; } else { m.color.set(namn === 'stal_ljus' ? 0x4a4c4f : 0x242628); m.roughness = 0.42; m.metalness = 0.85; m.envMapIntensity = 0.9; } m.needsUpdate = true; });
    g.updateMatrixWorld(true);
    // ben som kan flyttas och vridas i gevärets egna mått (slutstycket går bakåt, handtaget fälls upp)
    const ror = b => { if (!b) return () => {}; const bas = b.position.clone(), bq = b.quaternion.clone(), qp = b.parent.getWorldQuaternion(new Q()), inv = qp.clone().invert(), sp = b.parent.getWorldScale(new V()), v = new V(), z = new V(0, 0, 1), r = new Q(); return (dz, vinkel = 0) => { v.set(0, 0, dz).applyQuaternion(inv); b.position.set(bas.x + v.x / sp.x, bas.y + v.y / sp.y, bas.z + v.z / sp.z); r.setFromAxisAngle(z, vinkel); b.quaternion.copy(inv).multiply(r).multiply(qp).multiply(bq); }; };
    const barn = (a, b) => { for (let n = a && a.parent; n; n = n.parent) if (n === b) return true; return false; }, handtag = ben.bolthandle || ben.charginghandle, foljer = barn(handtag, ben.bolt);
    const rb = ror(ben.bolt), rh = ror(handtag); vm.add(g); return { g, bult(dz, vinkel = 0) { rb(dz); rh(foljer ? 0 : dz, vinkel); } };
  }
  // Ringsiktet och kornet görs lite större än i verkligheten, så att de går att se på en telefon. Punkterna flyttas ut från mitten.
  function vidgaRiktmedel(g) { g.traverse(n => { if (!n.isMesh) return; if (n.skeleton) n.skeleton.update(); const p = n.geometry.attributes.position, v = new V(), ring = [], korn = []; for (let i = 0; i < p.count; i++) { n.getVertexPosition(i, v); v.applyMatrix4(n.matrixWorld); if (v.z > 0.19 && v.z < 0.194 && Math.hypot(v.x + 0.0127, v.y - 0.1868) < 0.0056 && v.y > 0.1833) ring.push(i); if (v.z < -0.504 && v.z > -0.512 && Math.abs(v.x + 0.0127) < 0.0012 && v.y > 0.18) korn.push(i); }
    const vidga = (l, kx, ky, kytter) => { if (!l.length) return; const m = [0, 0, 0]; for (const i of l) { m[0] += p.getX(i) / l.length; m[1] += p.getY(i) / l.length; m[2] += p.getZ(i) / l.length; } 
      const varld = l.map(i => { n.getVertexPosition(i, v); v.applyMatrix4(n.matrixWorld); return [v.x, v.y]; });       // mått i meter för att skilja hålets kant från ringens ytterkant
      for (let a = 0; a < l.length; a++) { const i = l[a], r = Math.hypot(varld[a][0] + 0.0127, varld[a][1] - 0.1868), s = kytter && r > 0.0035 ? kytter : null; p.setXYZ(i, m[0] + (p.getX(i) - m[0]) * (s || kx), m[1] + (p.getY(i) - m[1]) * (s || ky), m[2] + (p.getZ(i) - m[2]) * (s || kx)); } p.needsUpdate = true; };
    vidga(ring, 3, 3, 1.9); vidga(korn, 2, 1); }); }
  kropp.garand = laddaKropp(modeller.garand, 'garand'); kropp.kar98k = laddaKropp(modeller.kar98k, 'kar98k'); if (modeller.garandjarn) { kropp.garandjarn = laddaKropp(modeller.garandjarn, 'garandjarn'); vidgaRiktmedel(kropp.garandjarn.g); }
  for (const k of ['springfield', 'enfield', 'mg42']) if (modeller[k]) { kropp[k] = laddaKropp(modeller[k], k, VAPEN[k].ton); if (VAPEN[k].lada) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.062, 0.092), new THREE.MeshStandardMaterial({ color: 0x242628, roughness: 0.42, metalness: 0.85 })); m.position.set(-0.0134, 0.083, 0.105); m.rotation.x = -0.1; m.frustumCulled = false; kropp[k].g.add(m); } }
  const sikten = { rodpunkt: skapaSikte(THREE, siktbild.textur), kikare: skapaKikarsikte(THREE, siktbild.textur), kikare6: skapaKikarsikte(THREE, siktbild.textur, { typ: 'm1903', zoomId: 'springfieldZoom', front: 0.0155, langd: 0.05 }), kikare10: skapaKikarsikte(THREE, siktbild.textur, { typ: 'mil', zoomId: 'enfieldZoom', front: 0.0215, langd: 0.02 }), mgjarn: { grupp: new THREE.Group(), rattZoom: null, zoomId: null, uppdatera() {} }, jarn: { grupp: new THREE.Group(), rattZoom: null, zoomId: null, uppdatera() {} } }; for (const k in sikten) vm.add(sikten[k].grupp);
  // kornet: en tydlig stolpe med ljus topp, så att det går att se mot en mörk häck
  { const l = (vilket, x, z, h, y, farg) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.0034, h, 0.004), new THREE.MeshBasicMaterial({ color: farg })); m.position.set(x, y, z); m.frustumCulled = false; sikten[vilket].grupp.add(m); }; l('jarn', -0.0127, -0.5065, 0.0065, 0.1833, 0x0b0b0b); l('jarn', -0.0127, -0.5065, 0.0014, 0.1872, 0xe9dfb8); l('mgjarn', 0.0325, -0.4395, 0.0016, 0.2285, 0xe9dfb8); }
  const nya = skapaVapenhander(THREE, { filer: o.nya || {}, vm, rigg, linsbild: siktbild.textur });       // färdiga gevär med riktiga händer, om filerna finns
  let id = VAPEN[I.vapen] ? I.vapen : 'garand', D = VAPEN[id], sikte = sikten[D.sikte];            // D = det valda gevärets mått
  // --- händer och underarmar ---
  const mat = handmaterial(THREE);
  const handH = greppHand(THREE, { rx: 0.0165, ry: 0.033, handflata: -8, fingrar: [-52, -212], pekfinger: 0.6, tumme: [48, 150], handled: [0.062, -0.05, 0.075], handZ: 0.004, material: mat.hud });
  const handV = greppHand(THREE, { rx: 0.019, ry: 0.029, handflata: -92, fingrar: [-48, 58], tumme: [-132, -186], handled: [-0.034, -0.08, 0.07], material: mat.hud });
  const greppH = { p: new V(), q: new Q().setFromEuler(new E(0.285, 0, 0)) }, greppV = { p: new V(), q: new Q() };
  const armH = underarm(THREE, mat.tyg), armV = underarm(THREE, mat.tyg); rigg.add(handH, handV, armH, armV);
  // klammer (8 patroner) som syns i handen vid omladdning, och granat i handen vid kast
  const klammer = new THREE.Group(); { const m = new THREE.MeshStandardMaterial({ color: 0xc19a4a, roughness: 0.35, metalness: 1 }), s = new THREE.MeshStandardMaterial({ color: 0x2c2e30, roughness: 0.5, metalness: 0.8 }); const k = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.03, 0.062), s); klammer.add(k); for (let i = 0; i < 2; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.0058, 0.0058, 0.08, 8), m); p.rotation.x = Math.PI / 2; p.position.set(i ? 0.006 : -0.006, 0.014, -0.006); klammer.add(p); } klammer.traverse(n => { n.frustumCulled = false; }); klammer.visible = false; rigg.add(klammer); }
  const granatIHand = new THREE.Group(); { const m = new THREE.MeshStandardMaterial({ color: 0x3f4a2a, roughness: 0.75, metalness: 0.3 }), kropp = new THREE.Mesh(new THREE.SphereGeometry(0.029, 12, 9), m); kropp.scale.set(1, 1.3, 1); const topp = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.011, 0.03, 8), new THREE.MeshStandardMaterial({ color: 0x6a6c66, roughness: 0.5, metalness: 0.8 })); topp.position.y = 0.045; granatIHand.add(kropp, topp); granatIHand.traverse(n => { n.frustumCulled = false; }); granatIHand.visible = false; rigg.add(granatIHand); }

  const T = { skott: D.magasin, klamrar: D.klamrar, cykel: -1, utkast: false, sikta: false, ads: 0, laddar: -1, kast: -1, kastFas: 0, kastSlappt: false, vantarGrepp: 0, sedanSkott: 9, kick: 0, bultT: 9, tom: false, hindrad: false, hindTyp: '', knaK: 0, hindDrag: 0, hindVinkel: 0, hindLyft: 0, stodK: 0, losH: 0, spring: 0, liggK: 0, kanSkjuta: true, varfor: '', granater: 4, laddaSnart: -1, kastKlar: null, kastSank: 0, arm: 0, hallerIn: false, kastData: null, kastSlapp: 0.2, kastHorn: false, hornArm: { k: 0, runt: 0, bak: 0, sida: 1, vanster: false, mal: null }, byter: 0, ner: 0, granatUte: 0, sedanSmall: 9 };
  const pose = [...POSE.hoft], mal = [0, 0, 0, 0, 0, 0], qPose = new Q(), qSvaj = new Q(), eul = new E(0, 0, 0, 'YXZ'), pv = new V(), v1 = new V(), v2 = new V(), v3 = new V(), q1 = new Q(), q2 = new Q(), friP = new V(), friQ = new Q(), ab = new V(), hl = new V();
  // Byt gevär. Varje gevär minns sin egen ammunition.
  const lager = {};
  function visaVapen() { const ny = nya.valj(id); D = ny ? { ...VAPEN[id], ...nya.matt(id) } : VAPEN[id]; sikte = ny ? nya.sikte(id) : sikten[D.sikte]; for (const k in kropp) kropp[k].g.visible = !ny && k === (kropp[id] ? id : D.modell); for (const k in sikten) sikten[k].grupp.visible = !ny && k === D.sikte; greppH.p.set(...D.greppH); greppV.p.set(...D.greppV); Object.assign(POSE, GRUND, ny && !D.lagen ? { ladda: D.laddaPose || LADDA_NY, ...(D.springPose ? { spring: D.springPose } : {}) } : {}, D.lagen || {}); POSE.sikta = [-D.oga[0], -D.oga[1], -D.oga[2], -D.lut, 0, 0]; if (D.bild) siktbild.storlek(D.bild); }
  function valj(ny) {
    if (!VAPEN[ny] || ny === id) return false; if (T.kast >= 0) avbrytKast(); lager[id] = [T.skott, T.klamrar]; const mjukt = nya.pa || nya.finns(ny); id = ny; [T.skott, T.klamrar] = lager[id] || [VAPEN[id].magasin, VAPEN[id].klamrar];
    if (mjukt) { nya.forbered(ny); T.ner = Math.max(T.ner, mjuk(T.byter), 0.001); } else visaVapen();       // det gamla geväret sänks ur bild medan det nya packas upp
    T.tom = T.skott <= 0; T.laddar = -1; T.laddKlick = T.laddBult = false; T.cykel = -1; T.laddaSnart = T.tom ? 0.6 : -1; T.sikta = false; T.ads = 0; T.bultT = 9; T.vantarGrepp = 0.5; T.byter = mjukt ? 0 : 1; if (I.vapen !== ny) satt('vapen', ny); ljud.S.vapenbyte(); return true;
  }
  // Spelaren tog över en kamrats kropp (js/kroppsbyte.js): vapnet i händerna är hans, med hans ammunition ([skott, klamrar, granater], null = fullt).
  function tagVapen(ny, ammo = null) {
    if (T.kast >= 0) avbrytKast(); T.kast = -1; T.hallerIn = T.haller = T.eldNere = T.helVill = false; T.kastSank = 0; T.sikta = false; T.ads = 0; T.hel = P.helsikte = false; if (ny !== id) valj(ny); else { T.laddar = -1; T.cykel = -1; T.laddKlick = T.laddBult = false; }
    [T.skott, T.klamrar, T.granater] = ammo || [VAPEN[id].magasin, VAPEN[id].klamrar, 4]; T.tom = T.skott <= 0; T.laddaSnart = T.tom ? 0.6 : -1; return true;
  }
  const lagg = (k, vikt) => { const p = POSE[k]; for (let i = 0; i < 6; i++) mal[i] += p[i] * vikt; };
  // Vapnet och händerna ritas alltid framför världen: de får den närmaste biten av djupet för sig själva. Annars skär en murkant eller en jordvall av vapnet
  // mitt på när man sitter tätt intill, fast pipan går fri. Spärren längre ner sköter att den lyfts eller sänks.
  const framst = new WeakSet(), djupFram = r => r.getContext().depthRange(0, FRAMDJUP), djupAter = r => r.getContext().depthRange(0, 1);
  const ritaFramst = n => { if (!n.isMesh && !n.isSprite && !n.isLine && !n.isPoints || framst.has(n)) return; framst.add(n); const f = n.onBeforeRender, e = n.onAfterRender; n.onBeforeRender = function (r, ...a) { f.call(this, r, ...a); djupFram(r); }; n.onAfterRender = function (r, ...a) { djupAter(r); e.call(this, r, ...a); }; };
  const tillVarld = (lokal, ut) => ut.set(lokal[0], lokal[1], lokal[2]).applyQuaternion(vm.quaternion).add(vm.position).multiply(rigg.scale).applyMatrix4(kamera.matrixWorld);

  visaVapen(); if (!nya.klar(id)) T.ner = 1;       // valdes ett annat gevär medan spelet laddades: det lyfts upp när det är klart
  // ---- spärren mot väggar och mark ----
  const A = new V(), M = new V(), dA = new V(), qK = new Q(), hoger = new V();
  function fri(poseK, vinkel, drag, lyft = 0) {        // ger hur mycket som fattas (m) för att pipan ska gå fri i den här ställningen
    // geväret vrids kring kolvhalsen (bakpunkten), som ligger kvar – precis som det sedan ritas
    const p = POSE[poseK]; eul.set(p[3], p[4], p[5], 'YXZ'); q1.setFromEuler(eul);
    v1.set(...D.bakpunkt).applyQuaternion(q1); v1.x += p[0]; v1.y += p[1] + lyft - Math.abs(vinkel) * 0.05; v1.z += p[2] + drag + Math.abs(vinkel) * 0.08; A.copy(v1).applyMatrix4(kamera.matrixWorld);
    eul.set(p[3] + vinkel, p[4], p[5], 'YXZ'); q1.setFromEuler(eul);
    v2.set(D.mynning[0] - D.bakpunkt[0], D.mynning[1] - D.bakpunkt[1], D.mynning[2] - D.bakpunkt[2]).applyQuaternion(q1).add(v1); M.copy(v2).applyMatrix4(kamera.matrixWorld);
    dA.copy(M).sub(A); const L = dA.length(); dA.multiplyScalar(1 / L); 
    const tr = K.strale(A.x, A.y, A.z, dA.x, dA.y, dA.z, L + 0.06, 'ga', { utom: 'lov' }); return tr ? { fattas: L + 0.06 - tr.t, tr } : null;       // allt som stoppar kroppen stoppar geväret, utom löv: pipan sticks fram genom buskar och häckar
  }
  const HINDER = { sten: 'väggen', tra: 'träet', sack: 'sandsäckarna', metall: 'plåten', jord: 'marken', lov: 'häcken', tak: 'taket' };
  const hindernamn = tr => tr.mark ? 'marken' : HINDER[tr.material] || 'ett hinder';
  const burenPose = () => R.S.stallning === 'ligg' ? 'ligg' : R.S.stallning === 'kna' ? 'kna' : 'hoft';
  function sparr(dt) {
    // Hörnläget (js/horn.js): vapnet hålls upprätt tätt intill kroppen, så att inget sticker förbi hörnet.
    // Med siktet inne sänks det i skjutläge när man har lutat sig ut. Då gäller den vanliga spärren igen.
    const upp = P.horn ? P.horn.vapenUpp : 0;
    if (upp > 0.02) { const m = (nu, v) => nu + (v - nu) * (1 - Math.exp(-dt / 0.07)); T.hindDrag = m(T.hindDrag, 0); T.hindLyft = m(T.hindLyft, 0); T.hindVinkel = m(T.hindVinkel, 0); T.hindradSikte = true; T.hindrad = true; T.hindTyp = 'hörnet'; return; }
    const vill = T.sikta && T.laddar < 0 && T.kast < 0 ? 'sikta' : burenPose(); let drag = 0, vinkel = 0, lyft = 0, typ = '';
    let h = fri(vill, 0, 0);
    if (h && vill === 'sikta') { typ = hindernamn(h.tr); h = fri(burenPose(), 0, 0) || { fattas: 0.01, tr: h.tr }; T.hindradSikte = true; } else T.hindradSikte = false;
    if (h) {
      typ = hindernamn(h.tr); const bas = burenPose();
      drag = Math.min(h.fattas, I.vapenTillbaka);
      if (h.fattas > I.vapenTillbaka + 0.004) {
        // en låg mur eller vall: vapnet läggs upp på kanten, och man kan skjuta
        if (bas !== 'ligg') for (const l of LYFT) { const q = fri(bas, 0, 0, l); if (!q || q.fattas <= I.vapenTillbaka) { lyft = l; drag = q ? q.fattas : 0; break; } }
        // räcker det inte att dra in vapnet sänks pipan mot marken (stående och på knä) eller höjs (liggande)
        let hittad = lyft > 0; if (!hittad) vinkel = 1.4;
        if (!hittad && bas !== 'ligg') for (let a = -0.36; a >= -1.57; a -= 0.2) if (!fri(bas, a, drag)) { vinkel = a; hittad = true; break; }
        if (!hittad) for (let a = 0.22; a <= 1.4; a += 0.2) if (!fri(bas, a, drag)) { vinkel = a; break; }
      }
    }
    const k = (nu, m) => nu + (m - nu) * (1 - Math.exp(-dt / (Math.abs(m) > Math.abs(nu) ? 0.035 : 0.13)));
    T.hindDrag = k(T.hindDrag, drag); T.hindLyft = k(T.hindLyft, lyft); T.hindVinkel = k(T.hindVinkel, vinkel); T.hindrad = T.hindradSikte || Math.abs(vinkel) > 0.03 || Math.abs(T.hindVinkel) > 0.06; T.hindTyp = T.hindrad ? typ : '';
  }

  // ---- skott ----
  // Hur mycket kulan lämnar siktlinjen uppåt (radianer): inskjutningen på nollavståndet.
  const traffvinkel = v0 => I.kulfall ? 9.81 * I.nollAvstand / (2 * v0 * v0) : 0;
  const siktRiktning = ut => ut.set(0, Math.tan(D.lut), -1).applyQuaternion(vm.quaternion).multiply(rigg.scale).normalize();      // siktlinjen i kamerans mått
  const oga = new V(), rikt = new V(), fart = new V(), slut = new V(), sr = new V(), tn = new V(), uppK = new V();
  function kastaHylsa() { kamera.getWorldQuaternion(qK); hoger.set(1, 0, 0).applyQuaternion(qK); uppK.set(0, 1, 0).applyQuaternion(qK); v2.set(0, 0, -1).applyQuaternion(qK); tillVarld(D.hylsport, v3); fx.hylsa(v3, hoger, uppK, v2); ljud.S.hylsa(); }
  // Kulans väg från o åt hållet r, i korta raka bitar. Ger { traff, langd } och lämnar slutpunkten i pv och riktningen i sr. Ändrar inget: samma funktion används när träffytorna mäts (provskott).
  function banan(o, r, soldater, malLista = null, passerat = null) {
    const g = I.kulfall ? 9.81 : 0, dtS = 22 / D.v0; fart.copy(r).multiplyScalar(D.v0); pv.copy(o); let langd = 0, traff = null;
    for (let i = 0; i < 60 && !traff; i++) {
      slut.copy(pv).addScaledVector(fart, dtS); slut.y -= 0.5 * g * dtS * dtS; sr.copy(slut).sub(pv); const L = sr.length(); sr.multiplyScalar(1 / L);
      const t0 = K.strale(pv.x, pv.y, pv.z, sr.x, sr.y, sr.z, L + 0.7, 'kula'), tr = t0 && t0.t <= L ? t0 : null, ts = soldater ? soldater.strale(pv, sr, tr ? tr.t : L, t0 ? t0.t : Infinity) : null; if (passerat && soldater && soldater.forbi) soldater.forbi(pv, sr, tr ? tr.t : L);
      if (ts) traff = { typ: 'soldat', t: langd + ts.t, x: pv.x + sr.x * ts.t, y: pv.y + sr.y * ts.t, z: pv.z + sr.z * ts.t, soldat: ts.soldat, del: ts.del, material: 'kropp', nx: -sr.x, ny: -sr.y, nz: -sr.z };
      else if (tr) traff = { typ: 'form', t: langd + tr.t, x: tr.x, y: tr.y, z: tr.z, material: tr.material, form: tr.form, nx: tr.nx, ny: tr.ny, nz: tr.nz, mark: tr.mark };
      // måltavlor som kulan gick förbi (för målkikaren)
      if (malLista) for (const m of malLista) { if (m.typ !== 'tavla') continue; const a0 = pv.z - m.z, a1 = slut.z - m.z; if (a0 * a1 > 0) continue; const u = a0 / (a0 - a1), tt = L * u; if (traff && traff.t - langd < tt - 0.2) continue; const dx = pv.x + (slut.x - pv.x) * u - m.x, dy = pv.y + (slut.y - pv.y) * u - m.y; if (Math.hypot(dx, dy) < m.radie * 3.2) passerat.push({ mal: m, dx, dy, traff: Math.abs(dx) <= m.radie && Math.abs(dy) <= m.radie }); }
      langd += L; pv.copy(slut); fart.y -= g * dtS;
    }
    return { traff, langd };
  }
  // Siktlinjen i världen: o = ögat, r = riktningen. provskott(o, r, soldater) = vad en kula skulle ta i, utan att något händer.
  function siktlinje(o, r) { kamera.updateMatrixWorld(); kamera.getWorldPosition(o); kamera.getWorldQuaternion(qK); siktRiktning(r).applyQuaternion(qK); }
  const provskott = (o, r, soldater) => banan(o, r, soldater).traff;
  // Fienden som syns under hårkorsets röda punkt just nu, eller null (js/siktbild.js).
  const underPunkten = soldater => T.hel && soldater && soldater.maska && !D.auto ? siktbild.under(siktRiktning(sikV), helvinkel() / verklig(I[sikte.zoomId]), rigg, soldater.maska, 1.4 * siktbild.pixelkvot) : null;
  function skjut(soldater, malLista) {
    if (!T.kanSkjuta) { if (T.tom && T.laddar < 0 && T.sedanSkott > 0.25) { ljud.S.torrklick(); T.sedanSkott = 0; if (T.klamrar > 0) ladda(); } else if (T.hindrad && T.sedanSkott > 0.4) { T.sedanSkott = 0; vid('sparrad', T.hindTyp); } return false; }
    T.skott--; T.sedanSkott = 0; T.kick = D.auto ? 0.45 : 1; T.bultT = 0; spelare.rekyl((D.rekyl || 1) * (P.stod ? 0.45 : R.S.stallning === 'ligg' ? 0.6 : R.S.stallning === 'kna' ? 0.85 : 1)); P.hallerAndan && (P.luft = Math.max(0, P.luft - 0.08));
    kamera.getWorldPosition(oga); kamera.getWorldQuaternion(qK);
    // riktning: genom siktet när man siktar, annars någonstans innanför det breda hårkorset (T.hoft = tangens för vinkeln ut till strecken, js/hoftkors.js)
    const a = T.ads; siktRiktning(v1); { const [hx, hy] = hoftkula(T.hoft || 0.045, Math.random(), Math.random()); v2.set(hx, hy, -1).normalize(); } rikt.copy(v2).lerp(v1, a * a).normalize(); if (D.spridning) { const s = D.spridning * (P.stod ? 0.4 : 1); rikt.x += (Math.random() - 0.5) * 2 * s; rikt.y += (Math.random() - 0.5) * 2 * s; } rikt.applyQuaternion(qK);
    hoger.set(1, 0, 0).applyQuaternion(qK); uppK.set(0, 1, 0).applyQuaternion(qK);
    // Genom siktet går kulan rakt dit hårkorset pekar, på alla avstånd: det man ser i hårkorset är det man träffar (Fredrik 31 december). Bara den som slår på "Kulan faller med avståndet" får räkna med fallet.
    const rak = a > 0.5 && !I.kulfall; if (!rak && I.kulfall) rikt.addScaledVector(uppK, traffvinkel(D.v0) * (0.3 + 0.7 * a)).normalize();
    // mynningsflamma, ljud och hylsa
    tillVarld(D.mynning, M); fx.mynning(M, rikt, true, T.ads); ljud.S.skott(D.ljud); if (D.auto) T.skur = true; if (D.repeter) { T.cykel = T.skott > 0 ? 0 : -1; T.utkast = false; } else kastaHylsa();
    const sedd = underPunkten(soldater);
    const passerat = [], bana = banan(oga, rikt, soldater, malLista, passerat); let { traff, langd } = bana;
    // En synlig fiende under hårkorset är alltid en träff, också när de enkla skydds- och träffytorna säger annat. Kanten på 1,4 punkter är generös med flit (tester/skyddskant.test.mjs).
    if (sedd && (!traff || traff.soldat !== sedd)) { const n = soldater.narmastDel(sedd, oga, rikt); sr.copy(rikt); traff = { typ: 'soldat', t: n.t, x: oga.x + rikt.x * n.t, y: oga.y + rikt.y * n.t, z: oga.z + rikt.z * n.t, soldat: sedd, del: n.del, material: 'kropp', nx: -sr.x, ny: -sr.y, nz: -sr.z, sedd: true }; }
    if (traff) {
      pv.set(traff.x, traff.y, traff.z); tn.set(traff.nx, traff.ny, traff.nz); const yta = fx.traff(traff.material, pv, tn, sr);
      // Den egna träffen på en man hörs alltid, också på 250 meter: en dov duns strax efter smällen, som om han stod 40 meter bort (annars märks den inte)
      if (traff.typ === 'soldat' && traff.t > 40) ljud.S.traff('kropp', v3.copy(oga).addScaledVector(rikt, 40), { yta, egen: true, efter: Math.min(0.42, 0.13 + traff.t / 900) });
      else ljud.S.traff(traff.form && traff.form.yta || traff.material, pv, { yta, namn: traff.form && traff.form.namn, egen: true });
      if (traff.typ === 'soldat') soldater.traffad(traff.soldat, traff.del, sr, pv, T.hel);
      else if (traff.form && traff.form.mal && traff.form.mal.typ === 'plat') { const m = traff.form.mal; m.fart += 2.4 * (sr.z < 0 ? -1 : 1); vid('plat', m); }
    }
    if (passerat.length) vid('mal', passerat.find(p => p.traff) || passerat.reduce((a, b) => Math.hypot(b.dx, b.dy) / b.mal.avstand < Math.hypot(a.dx, a.dy) / a.mal.avstand ? b : a));     // bara tavlan man siktade på
    vid('skott', { hel: T.hel, styrka: D.rekyl || 1, traff, langd: traff ? traff.t : langd, mynning: M, riktning: rikt, slut: pv });
    if (T.skott <= 0) { T.tom = true; if (!D.repeter && !D.auto) ljud.S.ping(); T.laddaSnart = 0.55; }
    return true;
  }
  function ladda() { if (T.ner || T.laddar >= 0 || T.kast >= 0 || T.cykel >= 0 || T.klamrar <= 0 || T.skott >= D.magasin) return false; T.laddar = 0; T.laddaSnart = -1; ljud.S.tyg(); vid('laddar'); return true; }
  // Handgranat: börja (handen släpper geväret) – släpp (kastet) sköts av granatmodulen via T.kastKlar.
  // Efter kastet hålls vapnet nere tills spelarens egna granater har exploderat (I.vantaPaSmall, talet T.granatUte kommer från js/granat.js).
  // Under tiden är händerna fria: man kan ta fram en granat till, men inte skjuta eller sikta.
  const vantarPaSmall = () => T.kast >= 0 && T.kastFas === 2 && T.kastSlappt;
  function borjaKast() { if (T.ner || (T.kast >= 0 && !vantarPaSmall()) || T.laddar >= 0 || T.cykel >= 0 || T.granater <= 0 || !P.lever) return false; T.kast = 0; T.kastFas = 0; T.kastSlappt = false; T.haller = true; T.arm = 0; T.hallerIn = false; T.kastData = null; ljud.S.tyg(); return true; }
  function slappKast() { if (T.kast < 0) return; T.haller = false; }
  function avbrytKast() { if (T.kast >= 0 && !T.kastSlappt) { T.kast = -1; T.hallerIn = false; T.vantarGrepp = 0.25; } }
  const granatVald = () => T.kast >= 0 && T.kastFas === 0 && T.haller;       // granaten är i handen och inte kastad än
  // Kikarsiktet börjar på sin minsta förstoring varje gång man börjar sikta (I.kikarBorjarMinst). Sedan vrider man upp den med vredet.
  // Tryck på geväret i bilden (utan att sikta): 'sikte' = på kikaren, 'gevar' = på kolven, stocken eller pipan, null = bredvid. x, y i bildpunkter.
  const pektraff = new V(), P1 = { x: 0, y: 0 }, P2 = { x: 0, y: 0 };
  function pekar(x, y, bredd, hojd) {
    if (T.ner || T.byter > 0 || T.laddar >= 0 || T.kast >= 0 || T.ads > 0.3) return null;
    const skarm = (lokal, ut) => { tillVarld(lokal, pektraff).project(kamera); ut.x = (pektraff.x + 1) / 2 * bredd; ut.y = (1 - pektraff.y) / 2 * hojd; return pektraff.z < 1; };
    const nara = (a, b, r) => { if (!skarm(a, P1) || !skarm(b, P2)) return false; const dx = P2.x - P1.x, dy = P2.y - P1.y, k = Math.max(0, Math.min(1, ((x - P1.x) * dx + (y - P1.y) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - P1.x - dx * k, y - P1.y - dy * k) < r; };
    const o = D.oga, my = D.mynning; if (harKikare() && nara([o[0], o[1], D.lins[0]], [o[0], o[1], D.lins[0] - 0.24], 34)) return 'sikte';
    return nara([my[0], my[1] - 0.05, 0.12], [my[0], my[1] - 0.01, my[2] + 0.1], 30) ? 'gevar' : null;
  }
  const siktaHel = () => siktaPa(true);
  function siktaPa(pa) { const var_ = T.sikta; T.sikta = pa === undefined ? !T.sikta : !!pa; if (T.sikta && !var_ && I.kikarBorjarMinst && harKikare()) satt(sikte.zoomId, 0); T.helVill = T.sikta && harKikare(); ljud.S.sikta(T.sikta); return T.sikta; }

  // ---- uppdatering varje bildruta ----
  function uppdatera(dt, t) {
    if (T.skur && T.sedanSkott > (T.eldNere && T.skott > 0 ? 0.12 : 0.03)) { T.skur = false; ljud.S.skurSlut(); }      // skuren tog slut: ekot rullar ut
    T.sedanSkott += dt; const st = R.S.stallning, ligg = st === 'ligg';
    if (T.laddaSnart >= 0 && !T.ner) { T.laddaSnart -= dt; if (T.laddaSnart < 0 && T.tom) ladda(); }
    // omladdning
    let lad = 0, ladHand = 0, klamT = 0;
    if (T.laddar >= 0) {
      T.laddar += dt; const a = T.laddar; lad = del(a, 0, 0.3) * (1 - del(a, D.laddTid - 0.45, D.laddTid)); ladHand = del(a, 0.05, 0.35) * (1 - del(a, 1.95, 2.45)); klamT = a;
      ljud.S.laddning(id, a - dt, a);
      if (a > 1.62 && !T.laddKlick) { T.laddKlick = true; ljud.S.mekanik(); } if (a > (D.bultLjud || (D.auto ? 2.6 : 1.86)) && !T.laddBult) { T.laddBult = true; ljud.S.bult(D.auto ? undefined : 'stang'); T.skott = D.magasin; T.klamrar--; T.tom = false; }
      if (a >= D.laddTid) { T.laddar = -1; T.laddKlick = T.laddBult = false; vid('laddat'); }
    }
    // slutstycket på Kar 98k: handen till handtaget, upp, bak (hylsan ut), fram, ner, tillbaka till greppet
    let cyk = 0, bakat = 0, uppat = 0;
    if (T.cykel >= 0) {
      const c = T.cykel += dt; cyk = del(c, 0.08, 0.26) * (1 - del(c, 0.84, 1)); uppat = del(c, 0.26, 0.36) * (1 - del(c, 0.72, 0.82)); bakat = del(c, 0.36, 0.5) * (1 - del(c, 0.56, 0.72));
      if (c > 0.24 && !T.cykLjud) { T.cykLjud = true; ljud.S.bult(); } if (c > 0.48 && !T.utkast) { T.utkast = true; kastaHylsa(); } if (c >= 1) { T.cykel = -1; T.cykLjud = false; }
    }
    if (D.repeter && T.laddar >= 0) { uppat = del(T.laddar, 0.1, 0.25) * (1 - del(T.laddar, 1.98, 2.1)); bakat = del(T.laddar, 0.22, 0.4) * (1 - del(T.laddar, 1.8, 1.98)); }
    if (T.byter > 0) T.byter = Math.max(0, T.byter - dt / 0.45);
    if (T.ner > 0) { T.ner = Math.min(1, T.ner + dt / 0.18); if (T.ner >= 1 && nya.klar(id)) { T.ner = 0; T.byter = 1; visaVapen(); } }       // gevärsbyte: ner med det gamla, vänta tills det nya är klart, upp med det nya
    // handgranat: 0–0,28 handen lämnar geväret och hämtar granaten · håll · kast 0,3 s · handen borta · tillbaka till greppet
    let kast = 0, kastHand = 0;
    if (T.kast >= 0) {
      T.kast += dt; kast = 1;
      if (T.kastFas === 0) { kastHand = del(T.kast, 0, 0.28); if (T.kast > (nya.granat ? nya.granatTid : 0.34) && !T.haller) { T.kastFas = 1; T.kast = 0; T.kastSlapp = T.kastData ? 0.05 : 0.2; T.kastHorn = !!(P.horn && P.horn.aktiv); ljud.S.kast(); } }
      else if (T.kastFas === 1) { kastHand = 1; if (T.kast > T.kastSlapp && !T.kastSlappt) { T.kastSlappt = true; T.granater--; T.sikta = false; T.sedanSmall = 0; if (T.kastKlar) T.kastKlar(); } if (T.kast > 0.36) { T.kastFas = 2; T.kast = 0; } }
      else if (T.kastFas === 2) { kastHand = 1;
        // Vapnet tas inte upp förrän granaten har exploderat, och då efter en kort stund (I.efterSmall). Det går alltid upp till höften, aldrig direkt i sikte.
        // Skulle en granat aldrig smälla väntar man ändå inte längre än stubintiden och två sekunder till.
        const ute = I.vantaPaSmall && T.granatUte > 0 && T.kast < I.granatStubin + 2; T.sedanSmall = ute ? 0 : T.sedanSmall + dt;
        if (T.kast > 0.25 + I.greppFordrojning && !ute && (!I.vantaPaSmall || T.sedanSmall >= I.efterSmall)) { T.kastFas = 3; T.kast = 0; T.sikta = false; ljud.S.tyg(); } }
      else { kastHand = 1 - del(T.kast, 0, 0.36); kast = 1 - del(T.kast, 0.1, 0.42); if (T.kast > 0.42) { T.kast = -1; kast = 0; kastHand = 0; ljud.S.grepp(); } }
    }
    if (T.vantarGrepp > 0) T.vantarGrepp -= dt;
    rigg.scale.set(P.vapenSkala, P.vapenSkala, 1); rigg.traverse(ritaFramst); sparr(dt);
    // siktläge: bara när inget annat pågår
    const villAds = T.sikta && !T.ner && T.laddar < 0 && T.kast < 0 && !T.hindradSikte && Math.abs(T.hindVinkel) < 0.05 && !(st === 'sta' && R.S.vaxel === 4 && !(P.sar < 1)) && P.lever;
    T.ads += ((villAds ? 1 : 0) - T.ads) * (1 - Math.exp(-dt / 0.075)); if (T.ads < 0.002) T.ads = 0; if (T.ads > 0.998) T.ads = 1; P.sikt = T.ads; P.ksp = !!D.auto && !D.latt; P.stodOver = stodOver(id); P.stodUpp = STOD.benstod[id] ? STOD.uppBenstod : 0;
    T.stodK += ((STOD.benstod[id] && P.stod && !ligg && T.ads > 0.3 ? 1 : 0) - T.stodK) * (1 - Math.exp(-dt / 0.14));       // benstödet fälls ut när kulsprutan ställs på en mur (js/stod.js)
    // Helt kikarsikte: så fort geväret är nästan uppe går ögat fram till kikaren. Efter en omladdning fyller den skärmen igen.
    T.helVill = harKikare() && T.sikta && P.lever; T.hel = T.helVill && villAds && (T.ads > HELSIKTE.upp || T.hel); P.helsikte = T.hel;
    R.S.still = T.helVill && (T.hel || villAds);      // i kikaren står man helt stilla (js/styrning.js)
    // hur mycket vapnet måste förstoras för att linsen ska fylla skärmen
    if (harKikare()) P.helSkala = helvinkel() * (D.oga[2] - D.lins[0]) / D.lins[1];
    P.jarnZoom = sikte.zoomId ? 1 : 1 + (verklig(I.jarnZoom) - 1) * T.ads; P.zoomNu = sikte.zoomId ? 1 + (verklig(I[sikte.zoomId]) - 1) * T.ads : P.jarnZoom;      // spelaren behöver veta vapnet för svaj och skakning
    T.spring += ((st === 'sta' && R.S.vaxel === 4 && P.fartNu > 2.4 ? 1 : 0) - T.spring) * (1 - Math.exp(-dt / 0.14)); T.liggK += ((ligg ? 1 : 0) - T.liggK) * (1 - Math.exp(-dt / 0.16)); T.knaK += ((st === 'kna' ? 1 : 0) - T.knaK) * (1 - Math.exp(-dt / 0.16));
    // --- sammanvägd ställning ---
    if (nya.pa && D.laddaHall) { const i = (globalThis.innerHeight || 1) >= (globalThis.innerWidth || 1) ? 0 : 1; POSE.ladda = D.laddaHall[i]; POSE.laddaLigg = !i && D.laddaHall[2] || D.laddaHall[1]; if (D.hall) { POSE.hoft = D.hall[i]; if (!D.lagen) POSE.kna = D.hall[i]; if (D.hall[i + 2]) POSE.ligg = D.hall[i + 2]; } }       // hållningen beror på om telefonen är upprätt
    if (nya.pa) POSE.sikta[2] = -D.oga[2];       // avståndet till siktet beror på om telefonen är upprätt
    mal.fill(0); const a = mjuk(T.ads), bas = 1 - a; lagg('sikta', a); lagg('ligg', bas * T.liggK); lagg('hoft', bas * (1 - T.liggK) * (1 - T.knaK)); lagg('kna', bas * (1 - T.liggK) * T.knaK);
    const sp = T.spring * bas * (1 - lad) * (1 - kast); if (sp > 0) for (let i = 0; i < 6; i++) mal[i] += (POSE.spring[i] - mal[i]) * sp;
    if (lad > 0) { for (let i = 0; i < 6; i++) mal[i] += (POSE.ladda[i] + ((D.lagen ? D.lagen.laddaLigg[i] : nya.pa && D.laddaHall ? POSE.laddaLigg[i] : POSE.ladda[i]) - POSE.ladda[i]) * T.liggK - mal[i]) * lad; }
    if (nya.granat) { T.kastSank = T.kast < 0 ? Math.max(0, T.kastSank - dt / 0.35) : T.kastFas === 0 ? Math.max(T.kastSank, del(T.kast, 0, 0.2)) : T.kastFas < 3 ? 1 : 1 - del(T.kast, 0, 0.4); mal[1] -= T.kastSank * 0.6; mal[3] -= T.kastSank * 0.5; }       // båda händerna behövs till granaten: geväret sänks ur bild
    else if (kast > 0) for (let i = 0; i < 6; i++) mal[i] += (POSE.kast[i] - mal[i]) * kast * 0.9;
    { const hu = (P.horn ? P.horn.vapenUpp : 0) * (1 - lad) * (1 - kast) * (nya.granat ? 1 - T.kastSank : 1); if (hu > 0) for (let i = 0; i < 6; i++) mal[i] += (HORN.vapenPose[i] + (HORN.vapenPoseLigg[i] - HORN.vapenPose[i]) * (P.horn.ligg || 0)) * hu; }       // hörnläget: vapnet upprätt tätt intill kroppen, eller på marken när man ligger (js/horn.js)
    for (let i = 0; i < 6; i++) pose[i] = mal[i];
    if (T.byter > 0 || T.ner) { const b = T.ner ? mjuk(T.ner) : mjuk(T.byter); pose[1] -= b * (nya.pa ? 0.75 : 0.35); pose[3] -= b * 0.5; }          // det nya geväret lyfts upp
    // gung i steget och kryptaget (händerna sitter kvar på geväret)
    const ph = P.fas * Math.PI * 2, ror = Math.min(1, P.fartNu / (ligg ? 0.05 : 0.5)) * (1 - a * 0.85);
    if (ligg) { const s = Math.sin(ph * 0.5), c = Math.cos(ph * 0.5); pose[0] += s * 0.028 * ror; pose[1] += Math.abs(c) * 0.012 * ror - 0.008 * ror; pose[2] += c * 0.022 * ror; pose[5] += s * 0.07 * ror; pose[4] += s * 0.035 * ror; }
    else { pose[0] += Math.sin(ph * 0.5) * 0.009 * ror; pose[1] += Math.sin(ph) * 0.007 * ror; pose[5] += Math.sin(ph * 0.5) * 0.02 * ror; }
    // andning och svaj: geväret vrids kring ögat, så pricken vandrar på riktigt
    const sv = 1 + (1 - a) * 1.6; eul.set(P.svajY * sv, -P.svajX * sv, 0, 'YXZ'); qSvaj.setFromEuler(eul);
    // rekyl i vapnet
    T.kick *= Math.exp(-dt * (D.rekylTakt || 15)); const kick = T.kick * (D.auto ? 1 : Math.min(1.25, D.rekyl || 1)) * (I.rekylPa ? I.rekylStyrka : 0.35);
    // I ett starkt sikte skulle samma lyft kasta målet ur bild just när kulan träffar. Över tio gångers förstoring minskar det därför lika mycket som bilden växer.
    const kastISikte = sikte.zoomId ? 1 - a * (1 - Math.min(1, 10 / Math.max(1, P.zoomNu))) : 1;
    // vapnet vilar på en kant (js/stod.js): det sätter sig lite när det landar, och rekylen lyfter pipan mindre
    const vilar = P.stod && !ligg, landar = vilar ? Math.exp(-P.stodT * 14) * Math.sin(Math.min(1, P.stodT * 9) * Math.PI) : 0;
    eul.set(pose[3] + kick * 0.03 * (1 - a * 0.6) * (vilar ? 0.5 : 1) * kastISikte + T.hindVinkel - landar * 0.006, pose[4], pose[5], 'YXZ'); qPose.setFromEuler(eul);
    vm.position.set(pose[0], pose[1] + kick * 0.004 * kastISikte + T.hindLyft * (1 - a) - landar * 0.004, pose[2] + kick * 0.042 + T.hindDrag);
    if (Math.abs(T.hindVinkel) > 0.001) { v1.set(...D.bakpunkt); v2.copy(v1).applyQuaternion(q1.setFromEuler(eul.set(pose[3], pose[4], pose[5], 'YXZ'))); v3.copy(v1).applyQuaternion(qPose); vm.position.add(v2).sub(v3); vm.position.y -= Math.abs(T.hindVinkel) * 0.05 + (nya.pa ? hindersank(T.hindDrag, T.hindVinkel, ligg) * 0.3 : 0); vm.position.z += Math.abs(T.hindVinkel) * 0.08; }
    vm.position.applyQuaternion(qSvaj); vm.quaternion.copy(qSvaj).multiply(qPose);
    // slutstycket: far bak vid skott, står kvar bak när klammern är slut
    T.bultT += dt; let bult = T.bultT < 0.045 ? T.bultT / 0.045 : T.bultT < 0.11 ? 1 - (T.bultT - 0.045) / 0.065 : 0; if (T.tom) bult = Math.max(bult, T.bultT < 0.045 ? 0 : 1); if (T.laddar > 1.86) bult = 0;
    if (D.repeter) (kropp[id] || kropp[D.modell]).bult(bakat * 0.1, uppat * 1.2); else (kropp[id] || kropp[D.modell]).bult(D.auto ? del(T.laddar, 0.3, 0.6) * (1 - del(T.laddar, 0.7, 1)) * 0.1 : bult * 0.078);
    sikte.uppdatera(dt, 2 * Math.tan(kamera.fov * Math.PI / 360) / P.vapenSkala / Math.max(1, globalThis.innerHeight || 400), T.ads);
    // --- händer: sitter i greppen, höger hand lämnar vid omladdning och kast ---
    const hogerLos = Math.max(ladHand, kastHand, cyk); T.losH = hogerLos;
    v1.copy(greppH.p).applyQuaternion(vm.quaternion).add(vm.position); q1.copy(vm.quaternion).multiply(greppH.q);
    klammer.visible = false; granatIHand.visible = false;
    if (hogerLos > 0) {
      if (T.laddar >= 0) {      // hämta klammer nere till höger, för den till lådan, tryck ner, tillbaka
        const upp = del(klamT, 0.85, 1.3), tryck = del(klamT, 1.4, 1.62);
        v2.set(0.36, -0.5, -0.12); v3.set(0.065 - tryck * 0.045, 0.205 - tryck * 0.028, 0.085).applyQuaternion(vm.quaternion).add(vm.position); friP.copy(v2).lerp(v3, upp);
        friQ.copy(vm.quaternion).multiply(q2.setFromEuler(eul.set(0.5, 0.2, 1.15 - tryck * 0.25, 'YXZ')));
        if (klamT > 0.7 && klamT < 1.6) { klammer.visible = !D.auto; klammer.position.copy(friP).add(v2.set(-0.045, -0.012, 0).applyQuaternion(friQ)); klammer.quaternion.copy(vm.quaternion); }
      } else if (cyk > 0) {    // handen följer slutstyckets handtag
        const v = uppat * 1.2; v3.set(-0.0134 + Math.cos(v - 0.5) * 0.055, 0.158 + Math.sin(v - 0.5) * 0.055, 0.2 + bakat * 0.1).applyQuaternion(vm.quaternion).add(vm.position); friP.copy(v3); friQ.copy(vm.quaternion).multiply(q2.setFromEuler(eul.set(0.25, 0.1, 0.35 + v * 0.4, 'YXZ')));
      } else {                 // kast: armen bakåt och upp, sedan framåt
        const sving = T.kastFas === 1 ? del(T.kast, 0, 0.3) : T.kastFas >= 2 ? 1 : 0, ner = T.kastFas >= 2 ? (T.kastFas === 2 ? del(T.kast, 0, 0.22) : 1) : 0;
        v2.set(0.055 + 0.13 * T.arm, -0.1 + 0.2 * T.arm, -0.46 + 0.22 * T.arm); v3.set(0.16, 0.13, -0.72); friP.copy(v2).lerp(v3, sving); friP.y -= ner * 0.75; friP.x += ner * 0.2;
        friQ.setFromEuler(eul.set(0.2 + T.arm * 0.9 * (1 - sving) - sving * 0.8, -0.3, -0.9 + sving * 0.5, 'YXZ'));
        if (!T.kastSlappt) { granatIHand.visible = hogerLos > 0.6; granatIHand.position.copy(friP).add(v2.set(-0.012, 0.004, 0).applyQuaternion(friQ)); granatIHand.quaternion.copy(friQ); }
      }
      handH.position.copy(v1).lerp(friP, hogerLos); handH.quaternion.copy(q1).slerp(friQ, hogerLos);
    } else { handH.position.copy(v1); handH.quaternion.copy(q1); }
    handV.position.copy(greppV.p).applyQuaternion(vm.quaternion).add(vm.position); handV.quaternion.copy(vm.quaternion).multiply(greppV.q);
    // underarmar från armbågarna
    for (const [arm, hand, sida] of [[armH, handH, 'h'], [armV, handV, 'v']]) {
      const e = ARMBAGE[sida]; for (let i = 0; i < 3; i++) ab.setComponent(i, (e.hoft[i] * (1 - T.liggK) + e.ligg[i] * T.liggK) * bas + e.sikta[i] * a);
      hl.copy(hand.userData.handled).applyQuaternion(hand.quaternion).add(hand.position);
      if (sida === 'h' && hogerLos > 0) { ab.lerp(v2.copy(hl).add(v3.set(0.1, -0.3, 0.22)), hogerLos); }
      arm.userData.stall(ab, hl);
    }
    // kinden ligger mot kolven: den högra handen är under synfältet. Och slutstyckets handtag sitter bara några centimeter från ögat: där skulle handen fylla skärmen
    handH.visible = armH.visible = !((!D.lins && a > 0.6 && hogerLos === 0) || (cyk > 0.12 && a > 0.35));
    nya.uppdatera(dt, T, D, bult); handV.visible = armV.visible = !nya.pa; if (nya.pa) { handH.visible = armH.visible = kast > 0 && !nya.granat; klammer.visible = false; if (nya.granat) granatIHand.visible = false; }
    // får man skjuta?
    T.varfor = !P.lever ? 'död' : T.laddar >= 0 ? 'laddar' : T.kast >= 0 || T.vantarGrepp > 0 ? 'greppar' : T.tom ? 'tomt' : T.hindrad ? 'hinder' : T.cykel >= 0 || T.byter > 0 || T.ner ? 'väntar' : T.spring > 0.5 ? 'springer' : T.sedanSkott < D.skottTid ? 'väntar' : '';
    T.kanSkjuta = T.varfor === '';
  }
  // Bilden i siktet: ritas bara när man siktar genom ett sikte med lins.
  const sikV = new V();
  function ritaSiktbild(fore = null) { const helt = iHel(); if (!D.lins || (T.ads < 0.75 && !helt)) return false; if (D.bild) siktbild.storlek(T.hel || helt ? helBild() : D.bild); const z = verklig(I[sikte.zoomId]), f = helt ? z : 1 + (z - 1) * T.ads, avst = D.oga[2] - D.lins[0]; siktbild.rita(siktRiktning(sikV), (helt ? helvinkel() : D.lins[1] * P.vapenSkala / avst) / f, rigg, fore ? k => fore(k, f) : null); return true; }      // fore(siktkamera, förstoring): se siktbild.js
  function zooma(klick) { if (!sikte.zoomId) return false; const fore = I[sikte.zoomId]; satt(sikte.zoomId, D.sikte.startsWith('kikare') ? zoomsteg(fore, klick, 0, 99) : Math.round((fore + klick * 0.1) * 10) / 10); return I[sikte.zoomId] !== fore; }
  const zoomtext = () => sikte.zoomId ? `Zoom ${I[sikte.zoomId].toFixed(1).replace('.', ',')}×` : '';
  const harKikare = () => !!(D.lins && D.sikte && D.sikte.startsWith('kikare'));
  // Kikaren på skärmen: mitt, radie, vredet och skjutknappen (js/helsikte.js). Räknas om när telefonen vrids. T.kanter = det som telefonens hörn och kamera tar.
  let matt = null; const skarm = () => { const w = globalThis.innerWidth || 400, h = Math.max(1, globalThis.innerHeight || 400); if (!matt || matt.bredd !== w || matt.hojd !== h || matt.kanter !== T.kanter) matt = Object.assign(helmatt(w, h, T.kanter || {}), { bredd: w, hojd: h, kanter: T.kanter }); return matt; };
  const helvinkel = () => { const m = skarm(); return m.R / (m.hojd / 2) * Math.tan(kamera.fov * Math.PI / 360); };      // glasets halva synvinkel (tangens) utan förstoring
  const iHel = () => harKikare() && P.hel > HELSIKTE.fram;                   // ögat är framme vid kikaren: bara den ritas
  const helBild = () => Math.max(D.bild || 256, Math.min(HELSIKTE.bild, Math.ceil(2 * skarm().R * (siktbild.pixelkvot || globalThis.devicePixelRatio || 1) / 64) * 64));      // skärmens egna punkter, så att siktets bild inte förstoras
  // var linsen syns på skärmen: mitt i bilden när man siktar. r = radie i bildpunkter
  function linsPaSkarm(bredd, hojd) { if (!harKikare()) return { r: 0, syns: false, hel: false }; return { r: D.lins[1] * P.vapenSkala / (D.oga[2] - D.lins[0]) * (hojd / 2) / Math.tan(kamera.fov * Math.PI / 360), syns: T.ads > 0.9 || !!T.hel, hel: !!T.hel, matt: skarm(), bredd, hojd }; }
  // var zoomratten syns på skärmen (för tryckytan)
  const rp = new V();
  function rattPaSkarm(bredd, hojd) { if (!sikte.rattZoom) return { x: 0, y: 0, syns: false }; sikte.rattZoom.getWorldPosition(rp).project(kamera); return { x: Math.min(bredd - 40, (rp.x * 0.5 + 0.5) * bredd), y: (-rp.y * 0.5 + 0.5) * hojd, syns: rp.z < 1 && T.ads > 0.85 }; }
  function mynningVarld(ut) { return tillVarld(D.mynning, ut); }
  function nollstall() { T.kastSank = 0; for (const k in lager) delete lager[k]; T.cykel = -1; T.skott = D.magasin; T.klamrar = D.klamrar; T.granater = 4; T.tom = false; T.laddar = -1; T.kast = -1; T.hallerIn = false; T.haller = false; T.sikta = false; T.ads = 0; T.laddaSnart = -1; }
  return { siktlinje, provskott, underPunkten, pekar, siktaHel, skarm, iHel, harKikare, helvinkel, T, vm, rigg, valj, tagVapen, get id() { return id; }, get D() { return D; }, get sikte() { return sikte; }, zooma, zoomtext, vaxlaHel: siktaHel, linsPaSkarm, ritaSiktbild, skjut, ladda, borjaKast, slappKast, avbrytKast, granatVald, vantarPaSmall, siktaPa, uppdatera, rattPaSkarm, mynningVarld, nollstall, handH, handV, nya };
}
