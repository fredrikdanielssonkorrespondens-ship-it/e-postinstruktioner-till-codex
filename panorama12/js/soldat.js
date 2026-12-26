// Panorama 12 – motståndarna: tyska skyttar med Kar98k.
// Kroppen rörs av färdiga klipp (se klippkarta.js). Armarna räknas ut i stället: geväret ställs dit soldaten bär eller
// siktar, och sedan läggs båda händerna på geväret (tvåledad IK). Därför sitter greppet i alla ställningar.
import { I } from './installningar.js';
import { hojd, normal as marknormal } from './mark.js';
import { FIENDER } from './karta.js';
import { KLIPP, KLIPPFART, FRYS, BEN, GEVAR98, KIND, TRAFFYTOR } from './klippkarta.js';
import { mergeGeometries } from './vendor/BufferGeometryUtils.js';
import { stegaVag } from './gangnat.js';
import { nyInriktning, stegaInriktning, egetSkott, lardeAvSkott, riktfel, varningssida, grundfel } from './inriktning.js';
import { skapaBlobbskuggor } from './bana/ljus.js';
import { SOLDATNIVA, valjNiva, greppglid, GLID, FLACK } from './soldatniva.js';

const OGA = { sta: 1.6, kna: 1.08, ligg: 0.34 };
// Övningsdockor på testbanan: står, knäar och ligger. De skjuter inte och reser sig igen efter en stund.
const DOCKOR = [{ x: 352.2, z: -52, stallning: 'sta' }, { x: 354.4, z: -52, stallning: 'kna' }, { x: 357.4, z: -52, stallning: 'ligg' }];
const SYNVIDD = { sta: 150, kna: 110, ligg: 62 };          // hur långt bort spelaren kan upptäckas (m), efter spelarens ställning
const HOFT = { x: -0.07, y: -0.2, z: 0.03 };               // kolvens plats i höftställningen, räknat från höger axel (figurens vänster, upp, framåt, m)
const BLAD = { sta: 0.55, kna: 0.42, ligg: 0.1 };          // hur mycket kroppen vrids åt höger i skjutställning (rad)
// Ensamspelet (js/ensam.js) ger soldaten en väg att följa: så fort går han, och med vilket klipp och i vilken ställning.
const GANG = { spring: { fart: 4.3, bas: 'spring', st: 'sta' }, ga: { fart: 1.3, bas: 'ga', st: 'sta' }, huka: { fart: 1.0, bas: 'knaGa', st: 'kna' } };
const FOTHOJD = 0.026;                                     // fotledens höjd över marken när soldaten står (m)
export function skapaSoldater(THREE, { scen, K, spelare, gltf, gevar, kulspruta = null, fx, ljud, vid = () => {}, fiender = true }) {
  const V = THREE.Vector3, Q = THREE.Quaternion, M4 = THREE.Matrix4, P = spelare.P, UPP = new V(0, 1, 0), XAX = new V(1, 0, 0), ZAX = new V(0, 0, 1);
  const a = new V(), b = new V(), c = new V(), d = new V(), e = new V(), f = new V(), n = new V(), p0 = new V(), p1 = new V(), pB = new V(), pS = new V(), skala = new V(), axel = new V();
  const q1 = new Q(), q2 = new Q(), q3 = new Q(), q4 = new Q(), qB = new Q(), qS = new Q(), qKropp = new Q(), qKant = new Q().setFromAxisAngle(ZAX, -0.07), m1 = new M4(), m2 = new M4(), Mbar = new M4(), RS = { t: 0, d: 0 };
  const KOLV = new V(...GEVAR98.kolv), MYN = new V(...GEVAR98.mynning);
  const lista = [], vila = {}, nrm = { x: 0, y: 1, z: 0 };
  const flackar = skapaBlobbskuggor(THREE, 48, FLACK.styrka); flackar.mesh.renderOrder = -1; scen.add(flackar.mesh);        // ritas före rök och annat genomskinligt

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

  // ---------- soldaten: fyra varianter i tre nivåer. Alla delar skelett, klipp och de tre bilderna (färg, yta, normal) ----------
  // Näten heter tysk_a_lod0 … tysk_d_lod2. Färgtonen per hörn i filen gångras med färgbilden, så att varianterna skiljer sig i färg.
  gltf.scene.updateMatrixWorld(true); const kroppar = {}; let mallSkelett = null;
  gltf.scene.traverse(o => { if (!o.isSkinnedMesh) return; const m = /^tysk_([a-z])_lod(\d)$/.exec(o.name); if (!m) return; (kroppar[m[1]] || (kroppar[m[1]] = []))[+m[2]] = { geo: o.geometry, mat: o.material }; mallSkelett = mallSkelett || o.skeleton; });
  const VARIANTER = SOLDATNIVA.varianter.filter(v => kroppar[v] && kroppar[v][0]); if (!VARIANTER.length) throw new Error('soldatfilen saknar näten tysk_a_lod0 och uppåt');
  const benNamn = mallSkelett.bones.map(bn => bn.name), bindInv = mallSkelett.boneInverses, IDM = new M4();
  for (const v of VARIANTER) for (const k of kroppar[v]) if (k) { k.mat.vertexColors = !!k.geo.attributes.color; k.mat.envMapIntensity = 0.45; k.geo.boundingSphere = new THREE.Sphere(new V(0, 0.9, 0), 2.8); }
  const benMall = gltf.scene.clone(true); { const bort = []; benMall.traverse(o => { if (o.isMesh) bort.push(o); }); for (const o of bort) o.parent.remove(o); }

  // ---------- klippen: fingrarna styrs inte av klipp, händerna är alltid knutna om geväret ----------
  const klipp = {};
  for (const [vad, onskan] of Object.entries(KLIPP)) { const k = onskan.map(nm => gltf.animations.find(x => x.name === nm)).find(Boolean); if (!k) continue; const kk = k.clone(); kk.tracks = kk.tracks.filter(tr => !BEN.allaFingrar.test(tr.name)); klipp[vad] = kk; }

  // ---------- greppen i gevärets mått ----------
  // Greppen och fingrarnas böjning är lika för alla soldater och räknas därför ut en gång (och om igen från provsidan, när ett grepp ställs in).
  const GREPP = {}, KNUTEN = {}, YAX = new V(0, 1, 0);
  function byggGrepp() {
    for (const [s, g] of [['h', GEVAR98.greppH], ['v', GEVAR98.greppV]]) {
      const F = new V(...g.pekar).normalize(), N = new V(...g.handflata); N.addScaledVector(F, -N.dot(F)).normalize();
      GREPP[s] = { handled: new V(...g.punkt).addScaledVector(F, -g.bak).addScaledVector(N, -g.ut), Q: new Q().setFromRotationMatrix(new M4().makeBasis(F, N, new V().crossVectors(F, N))) };
    }
    // Varje fingerled böjs kring sin egen axel (benets x), räknat från viloläget. Skelettet är speglat, så böjningen har samma tecken
    // på båda händerna, medan tummens rörelse inåt och vridning byter tecken på höger hand.
    benMall.traverse(o => {
      if (!o.isBone) return; const mf = BEN.fingrar.exec(o.name), mt = mf ? null : BEN.tumme.exec(o.name); if (!mf && !mt) return;
      const hoger = (mf ? mf[3] : mt[2]) === 'r', g = hoger ? GEVAR98.greppH : GEVAR98.greppV, led = +(mf ? mf[2] : mt[1]), sp = hoger ? -1 : 1, q = o.quaternion.clone();
      if (mf) { const v = g.fingrar[mf[1]]; if (led === 1 && v[3]) q.multiply(q2.setFromAxisAngle(ZAX, -sp * v[3])); q.multiply(q2.setFromAxisAngle(XAX, -v[led - 1])); }
      else if (led === 1) { const r = g.tumme.rot; q.multiply(q2.setFromAxisAngle(ZAX, sp * r[1])).multiply(q2.setFromAxisAngle(XAX, -r[0])).multiply(q2.setFromAxisAngle(YAX, sp * r[2])); }
      else q.multiply(q2.setFromAxisAngle(XAX, -g.tumme.yttre[led - 2]));
      KNUTEN[o.name] = q;
    });
  }
  byggGrepp();
  // åt vilket håll armbågen pekar (figurens egna mått: +x är figurens vänster, +z framåt)
  // Åt vilket håll armbågen pekar, i figurens egna mått (x vänster, y upp, z framåt). Höger armbåge hålls ut åt sidan när soldaten står eller
  // knäböjer, som man lärde ut 1944. Pekar den rakt ner blir handleden böjd i mer än rät vinkel om kolvhalsen.
  const POL = { sta: { h: new V(-0.8, -0.45, -0.4).normalize(), v: new V(0.25, -0.95, 0.1).normalize() }, ligg: { h: new V(-0.8, -0.55, 0.1).normalize(), v: new V(0.75, -0.6, 0.1).normalize() } }; POL.kna = POL.sta;

  // mäts en gång, på första soldaten i viloläget
  function matVila(B) {
    for (const s of ['h', 'v']) {
      const [ua, la, ha] = BEN.arm[s].map(nm => B[nm]); ua.getWorldPosition(a); la.getWorldPosition(b); ha.getWorldPosition(c); B[BEN.fingerMitt[s]].getWorldPosition(d);
      const F = d.clone().sub(c).normalize(), N = new V(0, -1, 0); N.addScaledVector(F, -N.dot(F)).normalize();
      vila[s] = { L1: a.distanceTo(b), L2: b.distanceTo(c), Qc: new Q().setFromRotationMatrix(new M4().makeBasis(F, N, new V().crossVectors(F, N))).invert().multiply(ha.getWorldQuaternion(new Q())), hand: ha.quaternion.clone() };
    }
    // bärläget: geväret snett över bröstet med pipan upp åt vänster. Sparas i bröstbenets mått så att det följer kroppen.
    const dB = new V(0.62, 0.62, 0.3).normalize(), zr = dB.clone().negate(), xr = new V().crossVectors(UPP, zr).normalize(), yr = new V().crossVectors(zr, xr), qb = new Q().setFromRotationMatrix(new M4().makeBasis(xr, yr, zr));
    const pb = new V(-0.16, 1.02, 0.2).sub(new V(...GEVAR98.greppH.punkt).applyQuaternion(qb));
    Mbar.copy(B[BEN.brost].matrixWorld).invert().multiply(new M4().compose(pb, qb, new V(1, 1, 1)));
  }
  function knytHander(B) { for (const nm in KNUTEN) if (B[nm]) B[nm].quaternion.copy(KNUTEN[nm]); }

  function skapa(def, i, omrade, passiv) {
    const modell = benMall.clone(true), rot = new THREE.Group(); rot.add(modell); scen.add(rot); rot.updateMatrixWorld(true);
    const B = {}; modell.traverse(o => { if (o.isBone) B[o.name] = o; });
    // samma skelett till soldatens tre nivåer: bara en av dem ritas åt gången (valjNivaer)
    const variant = VARIANTER[i % VARIANTER.length], skelett = new THREE.Skeleton(benNamn.map(nm => B[nm]), bindInv), nivaer = [];
    for (const k of kroppar[variant]) { if (!k) continue; const kr = new THREE.SkinnedMesh(k.geo, k.mat); kr.castShadow = true; kr.receiveShadow = false; kr.visible = !nivaer.length; kr.bind(skelett, IDM); kr.boundingSphere = new THREE.Sphere(new V(0, 0.9, 0), 2.8); rot.add(kr); nivaer.push(kr); }      // sfären rymmer också liggande och fallna
    if (!vila.h) matVila(B);
    knytHander(B);
    const sk = SOLDATNIVA.skala[0] + (i * 0.6180339887 % 1) * (SOLDATNIVA.skala[1] - SOLDATNIVA.skala[0]); rot.scale.setScalar(sk); rot.updateMatrixWorld(true);       // efter mätningen, som görs i full storlek
    const mixer = new THREE.AnimationMixer(modell), akt = {}; for (const vad in klipp) akt[vad] = mixer.clipAction(klipp[vad]);
    for (const vad of ['traffad', 'faller', 'fallerSnabbt']) if (akt[vad]) { akt[vad].setLoop(THREE.LoopOnce, 1); akt[vad].clampWhenFinished = true; }
    const g = (def.ksp && kspMall ? kspMall : gevarMall).clone(); scen.add(g);
    const linjer = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(22 * 3), 3)), new THREE.LineBasicMaterial({ color: 0xff3df0, depthTest: false, fog: false, toneMapped: false })); linjer.frustumCulled = false; linjer.visible = false; linjer.renderOrder = 30; scen.add(linjer);
    const s = { i, def, omrade, passiv, rot, modell, B, mixer, akt, gevar: g, linjer, variant, sk, nivaer, niva: [-1, -1], visad: 0, glid: 0, gp: new V(), gq: new Q(), sd: new V(0, 0, 1), sedd: new V(), fp0: new V(), fp1: new V(), fq0: new Q(), fq1: new Q(),
      arm: { h: BEN.arm.h.map(nm => B[nm]), v: BEN.arm.v.map(nm => B[nm]) },
      // leder som spelet ställer om för hand efter klippet (hals, huvud, armar), och klippets eget värde för var och en
      egnaBen: [B[BEN.hals], B[BEN.huvud], ...BEN.arm.h.map(nm => B[nm]), ...BEN.arm.v.map(nm => B[nm])], klippQ: [], klippKand: false,
      tp: { huvud: new V(), hals: new V(), backen: new V(), hoftH: new V(), hoftV: new V(), knaH: new V(), knaV: new V(), fotH: new V(), fotV: new V(), hk: new V() } };
    aterstall(s); return s;
  }
  function aterstall(s) {
    const D = s.def; Object.assign(s, { x: D.x, z: D.z, y: hojd(D.x, D.z), riktning: D.riktning ?? Math.PI, malR: D.riktning ?? Math.PI, stallning: D.stallning || 'sta', lage: D.uppgift === 'patrull' ? 'patrull' : 'vakt',
      halsa: 100, lever: true, klar: false, sikt: 0, ik: 1, upptackt: 0, larm: false, vaksam: 0, serNu: false, osedd: 0, tank: Math.random() * 0.3, nastaSkott: 0, rekyl: 0, bult: -1, dodT: 0, dodLangd: 1, vag: 0, paus: 0, forstaSkott: true, kroppsvinkel: 0, rorSig: false, hopp: s.i % 3, sparat: 0, knaOm: -1, skur: 0, bas: null, inr: nyInriktning() });
    if (s.passiv || s.stallning === 'ligg') s.sikt = 1;
    s.mixer.stopAllAction(); s.klippKand = false; s.mixer.timeScale = 1; bytBas(s, s.stallning, 0); s.rot.visible = s.gevar.visible = true; s.sedd.set(s.x + Math.sin(s.riktning) * 40, s.y, s.z - Math.cos(s.riktning) * 40);
  }
  function bytBas(s, namn, tid = 0.3) {
    if (s.bas === namn || !s.akt[namn]) return; const ny = s.akt[namn]; ny.reset().setEffectiveTimeScale(1).setEffectiveWeight(1);
    if (FRYS[namn] !== undefined) { ny.time = ny.getClip().duration * FRYS[namn]; ny.setEffectiveTimeScale(0); } else if (namn === 'sta') ny.time = (s.i * 0.37 % 1) * ny.getClip().duration;
    ny.play(); if (s.bas && s.akt[s.bas]) { if (tid > 0) ny.crossFadeFrom(s.akt[s.bas], tid, false); else s.akt[s.bas].stop(); } s.bas = namn;
  }

  // ---------- hjälp: stråle mot sträcka, vrida ben ----------
  // Närmaste avstånd mellan strålen o + t·r och sträckan p0–p1. Ger t på strålen och avståndet d.
  function motStracka(o, r, s0, s1, ut) {
    const ux = s1.x - s0.x, uy = s1.y - s0.y, uz = s1.z - s0.z, wx = o.x - s0.x, wy = o.y - s0.y, wz = o.z - s0.z;
    const Bv = r.x * ux + r.y * uy + r.z * uz, C = ux * ux + uy * uy + uz * uz, D = r.x * wx + r.y * wy + r.z * wz, E = ux * wx + uy * wy + uz * wz, den = C - Bv * Bv;
    let sc = den > 1e-9 ? (E - Bv * D) / den : 0; sc = sc < 0 ? 0 : sc > 1 ? 1 : sc; let t = sc * Bv - D; if (t < 0) t = 0;
    ut.t = t; ut.d = Math.hypot(o.x + r.x * t - s0.x - ux * sc, o.y + r.y * t - s0.y - uy * sc, o.z + r.z * t - s0.z - uz * sc); return ut;
  }
  const IDENT = new Q();
  // vrid ett ben i världen med qd (vikt 0–1) och räkna om det till benets egna mått
  function vridVarld(bn, qd, vikt = 1) { if (vikt < 1) qd = q4.copy(IDENT).slerp(qd, vikt); bn.getWorldQuaternion(q2); q2.premultiply(qd); bn.parent.getWorldQuaternion(q3); bn.quaternion.copy(q3.invert().multiply(q2)); bn.updateMatrixWorld(true); }

  // ---------- armarna: axel → armbåge → handled mot en punkt på geväret ----------
  function arm(s, sida, vikt) {
    const R = vila[sida], G = GREPP[sida], [ua, la, ha] = s.arm[sida], L1 = R.L1 * s.sk, L2 = R.L2 * s.sk;
    c.copy(G.handled).applyQuaternion(s.gq).add(s.gp);                     // dit handleden ska
    ua.getWorldPosition(a); d.subVectors(c, a);
    if (sida === 'v') {                                                    // armen räcker inte alltid fram till framstocken: då glider greppet bakåt längs geväret
      n.set(0, 0, 1).applyQuaternion(s.gq); s.glid = greppglid(d.x, d.y, d.z, n.x, n.y, n.z, (L1 + L2) * GLID.rackvidd, GLID.mest); if (s.glid > 0) { c.addScaledVector(n, s.glid); d.subVectors(c, a); }
    }
    let L = d.length(); n.copy(d).multiplyScalar(1 / (L || 1));
    L = Math.max(Math.abs(L1 - L2) + 0.03, Math.min((L1 + L2) * 0.985, L)); c.copy(a).addScaledVector(n, L);
    const aL = (L1 * L1 - L2 * L2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, L1 * L1 - aL * aL));
    f.copy(POL[s.stallning][sida]).applyQuaternion(qKropp); f.addScaledVector(n, -f.dot(n)); if (f.lengthSq() < 1e-6) f.set(0, -1, 0).addScaledVector(n, n.y); f.normalize();
    e.copy(a).addScaledVector(n, aL).addScaledVector(f, h);                // armbågen
    la.getWorldPosition(b); q1.setFromUnitVectors(b.sub(a).normalize(), d.subVectors(e, a).normalize()); vridVarld(ua, q1, vikt);
    la.getWorldPosition(b); ha.getWorldPosition(d); q1.setFromUnitVectors(d.sub(b).normalize(), f.subVectors(c, b).normalize()); vridVarld(la, q1, vikt);
    // handen ska ligga an mot geväret. En del av vridningen läggs i underarmen så att handleden inte ser avsnörd ut.
    q1.copy(s.gq).multiply(G.Q).multiply(R.Qc);                            // handens riktning i världen
    la.getWorldQuaternion(q2); q2.multiply(R.hand); q3.copy(q1).multiply(q2.invert());            // skillnad mot en rak handled
    const pr = q3.x * f.x + q3.y * f.y + q3.z * f.z; q2.set(f.x * pr, f.y * pr, f.z * pr, q3.w); if (q2.lengthSq() > 1e-8) { q2.normalize(); if (q2.w < 0) q2.set(-q2.x, -q2.y, -q2.z, -q2.w); vridVarld(la, q2, 0.55 * vikt); }
    ha.parent.getWorldQuaternion(q2); q3.copy(q2.invert()).multiply(q1); if (vikt < 1) ha.quaternion.slerp(q3, vikt); else ha.quaternion.copy(q3); ha.updateMatrixWorld(true);
  }

  // ---------- geväret: bärläge (följer bröstet) eller siktläge (kolven i axeln, pipan mot målet) ----------
  function stallGevar(s, t) {
    const k = s.sikt * s.sikt * (3 - 2 * s.sikt);
    qKropp.setFromAxisAngle(UPP, s.rot.rotation.y);
    m1.multiplyMatrices(s.B[BEN.brost].matrixWorld, Mbar).decompose(pB, qB, skala);
    // Höftställning, bara för den som styrs av en annan spelare: geväret pekar dit hen tittar, med kolven under armen. Utan den stod
    // geväret snett uppåt över bröstet också när motspelaren sköt utan att sikta.
    const hk = s.styrd && s.hoft && k < 0.999 ? s.hoft * s.hoft * (3 - 2 * s.hoft) : 0;
    if (hk > 0.001) {
      s.arm.h[0].getWorldPosition(a); a.add(b.set(HOFT.x, HOFT.y, HOFT.z).applyQuaternion(qKropp));
      const st = Math.max(-0.6, Math.min(0.6, s.stig)) + Math.sin(t * 1.7 + s.i * 2.1) * 0.006, sv = s.riktning + Math.sin(t * 1.3 + s.i) * 0.006;
      e.set(-Math.sin(sv) * Math.cos(st), -Math.sin(st), Math.cos(sv) * Math.cos(st)); f.crossVectors(UPP, e).normalize(); n.crossVectors(e, f); qS.setFromRotationMatrix(m2.makeBasis(f, n, e)).multiply(qKant);
      pS.copy(KOLV).applyQuaternion(qS); pS.subVectors(a, pS); pB.lerp(pS, hk); qB.slerp(qS, hk);
    }
    if (k > 0.001) {
      s.arm.h[0].getWorldPosition(a); a.add(b.set(0.045, s.stallning === 'ligg' ? 0 : 0.04, 0.035).applyQuaternion(qKropp));              // axelgropen
      if (s.styrd) c.set(a.x + Math.sin(s.riktning) * Math.cos(s.stig) * 50, a.y + Math.sin(s.stig) * 50, a.z - Math.cos(s.riktning) * Math.cos(s.stig) * 50);      // dit motspelaren tittar
      else if (s.larm && s.serNu) c.set(P.x, P.y + P.oga * 0.7, P.z); else if (s.larm || s.vaksam > 0) c.set(s.sedd.x, s.sedd.y + 0.9, s.sedd.z); else c.set(s.x + Math.sin(s.riktning) * 50, a.y - 0.6, s.z - Math.cos(s.riktning) * 50);
      d.subVectors(c, a); let stig = Math.atan2(d.y, Math.hypot(d.x, d.z)), sv = Math.atan2(d.x, -d.z) - s.riktning; sv = Math.atan2(Math.sin(sv), Math.cos(sv));
      stig = Math.max(-0.6, Math.min(0.6, stig)) + Math.sin(t * 1.7 + s.i * 2.1) * 0.003; sv = s.riktning + Math.max(-0.45, Math.min(0.45, sv)) + Math.sin(t * 1.3 + s.i) * 0.0035;
      d.set(Math.sin(sv) * Math.cos(stig), Math.sin(stig), -Math.cos(sv) * Math.cos(stig)); s.sd.copy(d);
      e.copy(d).negate(); f.crossVectors(UPP, e).normalize(); n.crossVectors(e, f); qS.setFromRotationMatrix(m2.makeBasis(f, n, e)).multiply(qKant);
      pS.copy(KOLV).applyQuaternion(qS); pS.subVectors(a, pS);
      s.gp.lerpVectors(pB, pS, k); s.gq.slerpQuaternions(qB, qS, k);
    } else { s.gp.copy(pB); s.gq.copy(qB); }
    if (s.rekyl > 0) { s.gp.add(b.set(0, 0.006, 0.04).multiplyScalar(s.rekyl).applyQuaternion(s.gq)); s.gq.multiply(q1.setFromAxisAngle(XAX, 0.04 * s.rekyl)); }
    s.gevar.position.copy(s.gp); s.gevar.quaternion.copy(s.gq);
  }

  // ---------- huvudet: kinden mot kolven och ögat i siktlinjen ----------
  // Geväret står redan med kolven i axeln. Huvudet vrids mot målet och lutas mot kolven, halsen böjs så långt den tål, och den sista
  // biten flyttas geväret, så att siktlinjen går genom höger öga. Allt räknas från klippets ställning, inget från förra bilden.
  const OGAP = new V(...KIND.oga), SIKTP = new V(...KIND.plats), hT = new V(), hH = new V(), hN = new V(), hU0 = new V(), hU = new V(), hE = new V(), hX = new V(), hY = new V(), qH = new Q(), qN = new Q(), qD = new Q(), qT = new Q();
  function laggKind(s, vikt = 1) {
    const k = s.sikt * s.sikt * (3 - 2 * s.sikt) * vikt; s.kindFlytt = 0; s.halsBoj = 0; if (k < 0.004) return;
    const K = KIND[s.stallning] || KIND.sta, hals = s.B[BEN.hals], huvud = s.B[BEN.huvud];
    hT.copy(SIKTP).applyQuaternion(s.gq).add(s.gp);                                                         // dit ögat ska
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
  function serSpelaren(s) { return P.lever && K.fritt(s.x, s.y + OGA[s.stallning], s.z, P.x, P.y + Math.max(0.22, P.oga - 0.1), P.z, 'sikt'); }
  function larma(s, pos) { if (!s.lever || s.passiv) return; if (!s.larm) { s.larm = true; s.lage = 'larm'; s.nastaSkott = 0.9 + Math.random() * 0.8; s.forstaSkott = true; s.osedd = 0; if (!s.ensam && s.stallning === 'sta' && Math.random() < 0.55) s.knaOm = 1 + Math.random() * 1.5; } if (pos) s.sedd.copy(pos); s.upptackt = 1; }
  function larmaNara(s) { for (const o of lista) { if (o === s || !o.lever || o.passiv || o.styrd || o.omrade !== s.omrade || Math.hypot(o.x - s.x, o.z - s.z) > 45) continue; o.vaksam = 10; if (!o.larm) o.sedd.set(P.x, P.y, P.z); o.upptackt = Math.max(o.upptackt, 0.7); } }
  function tank(s, avst, dts) {
    if (s.passiv) return;
    const st = P.oga > 1.4 ? 'sta' : P.oga > 0.8 ? 'kna' : 'ligg', vidd = SYNVIDD[st], ror = Math.min(1, Math.abs(P.fartNu || 0) / 2), vaken = s.larm || s.vaksam > 0; let ser = false;
    if (avst < vidd * (1 + 0.25 * ror) * (vaken ? 1.4 : 1)) { let dv = Math.atan2(P.x - s.x, -(P.z - s.z)) - s.riktning; dv = Math.atan2(Math.sin(dv), Math.cos(dv)); if (vaken || Math.abs(dv) < 1.15 || avst < 9) ser = serSpelaren(s); }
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
    const ksp = s.def.ksp; a.copy(ksp ? KSP_MYN : MYN).applyQuaternion(s.gq).add(s.gp);                                                        // mynningen
    b.set(P.x - a.x, P.y + P.oga * 0.62 - a.y, P.z - a.z); const L = b.length(); b.multiplyScalar(1 / L);
    if (s.ensam && K.strale(a.x, a.y, a.z, b.x, b.y, b.z, Math.min(2.5, L - 0.5), 'kula')) { s.skymd = (s.skymd || 0) + 1; s.nastaSkott = 0.5; return; }       // geväret pekar in i det egna skyddet: inget skott. Regin flyttar honom
    // den dolda regeln (inriktning.js): innan soldaten har riktat in sig går skotten med flit vid sidan av, hörbart nära
    const rf = riktfel(s.inr, { avstand: L }), fel = grundfel({ forsta: s.forstaSkott, fart: P.fartNu, skadad: s.halsa < 60, ksp, traff: I.fiendeTraff * (s.ensam ? S.traff : 1) }) * (rf.varning ? 0.35 : rf.faktor);
    c.crossVectors(b, UPP).normalize(); d.crossVectors(c, b);
    if (rf.varning) b.addScaledVector(c, (Math.random() < 0.5 ? -1 : 1) * varningssida(rf, gauss() * fel * 2 * L) / L).addScaledVector(d, (Math.random() * 0.7 - 0.15) / L + gauss() * fel * 1.4);
    else b.addScaledVector(c, gauss() * fel * 2).addScaledVector(d, gauss() * fel * 1.4);
    if (I.fiendeTraff <= 0) b.y += 0.06; b.normalize(); lardeAvSkott(s.inr);
    const tr = K.strale(a.x, a.y, a.z, b.x, b.y, b.z, L + 60, 'kula');
    p0.set(P.x, P.y + 0.1, P.z); p1.set(P.x, P.y + P.oga + 0.08, P.z); motStracka(a, b, p0, p1, RS);
    const stoppad = tr && tr.t < RS.t - 0.3;
    if (!stoppad && !rf.varning && RS.d < (P.oga < 0.6 ? 0.3 : 0.27) && P.lever) spelare.skada(ksp ? 6 + Math.random() * 4 : 22 + Math.random() * 12, { x: s.x, y: s.y, z: s.z });
    else {
      if (tr) { c.set(tr.x, tr.y, tr.z); d.set(tr.nx, tr.ny, tr.nz); fx.traff(tr.material, c, d, b); ljud.S.traff(tr.material, c.clone()); }
      if (!stoppad && RS.d < 8) { const np = new V().copy(a).addScaledVector(b, RS.t); np.avst = RS.d; vid('nara', np); }      // kulan ven förbi: 8 m = yttersta bandet i ljud.js (VIN)
    }
    fx.mynning(a, b); s.skott = (s.skott || 0) + 1; const takt = s.ensam ? S.takt : 1; if (!ksp) { s.forstaSkott = false; tur = I.fiendeTakt * takt * (0.8 + Math.random() * 0.4); }
    if (ksp) { ljud.S.skott('skott_mg42', a.clone(), !s.skur); if (!s.skur) larmaNara(s); s.skur = (s.skur || 0) + 1; s.rekyl = 0.35; if (s.skur >= 12) { s.skur = 0; ljud.S.skurSlut(a.clone()); s.forstaSkott = false; s.nastaSkott = 2.8 + Math.random() * 1.8; } else s.nastaSkott = 0.08; return; }
    ljud.S.skott('skott_kar98k', a.clone()); s.rekyl = 1; s.bult = 0.55 + Math.random() * 0.2; s.nastaSkott = (1.55 + Math.random()) * takt; larmaNara(s);
  }

  // ---------- träffad och fallen ----------
  function fall(s) {
    s.lever = false; s.lage = 'dod'; s.larm = false; s.dodT = 0; s.rorSig = false; s.serNu = false;
    // geväret faller ur händerna och blir liggande på marken
    s.fp0.copy(s.gp); s.fq0.copy(s.gq); const sid = s.rot.rotation.y + 1.2 + Math.random() * 0.8; s.fp1.set(s.x - Math.cos(sid) * 0.55, 0, s.z + Math.sin(sid) * 0.55); s.fp1.y = hojd(s.fp1.x, s.fp1.z) + 0.03;
    s.fq1.setFromAxisAngle(UPP, sid).multiply(q1.setFromAxisAngle(ZAX, Math.PI / 2));
    if (s.stallning === 'ligg') s.dodLangd = 0.7;
    else { const namn = s.akt.fallerSnabbt && Math.random() < 0.4 ? 'fallerSnabbt' : 'faller', ak = s.akt[namn]; if (ak) { ak.reset().setEffectiveWeight(1); if (s.stallning === 'kna') ak.time = ak.getClip().duration * 0.24; ak.play(); if (s.akt[s.bas]) ak.crossFadeFrom(s.akt[s.bas], 0.18, false); s.dodLangd = ak.getClip().duration - ak.time; s.bas = namn; } }
    vid('fallen', s);
  }
  // faktor = hur hårt vapnets kula slår (1 = gevär, se skada i js/vapenlista.js)
  function traffad(s, del, riktning, faktor = 1) {
    if (!s.lever || s.styrd) return; s.beskjuten = (s.beskjuten || 0) + 1; s.halsa -= (TRAFFYTOR[del] || TRAFFYTOR.kropp).skada * faktor;           // en motspelare över nätet äger sin egen hälsa: träffen skickas till hen (js/nat/natspel.js)
    if (s.halsa <= 0) return fall(s);
    if (s.akt.traffad && s.stallning === 'sta') s.akt.traffad.reset().setEffectiveWeight(0.85).fadeOut(0.45).play();
    larma(s, a.set(P.x, P.y, P.z)); s.nastaSkott = Math.max(s.nastaSkott, 1.1 + Math.random()); larmaNara(s);
  }
  // Kulans stråle mot soldaternas träffytor. Ger närmaste träff: { t, soldat, del }.
  function strale(o, r, tmax) {
    let bast = null; const Y = TRAFFYTOR;
    for (const s of lista) {
      if (!s.lever || s.omrade !== P.omrade || s.synlig === false || s.skyddad) continue;      // skyddad: en motspelare som nyss har börjat om
      const cx = s.x - o.x, cy = s.y + 0.85 - o.y, cz = s.z - o.z, tm = cx * r.x + cy * r.y + cz * r.z; if (tm < -1.8 || tm > tmax + 1.8 || cx * cx + cy * cy + cz * cz - tm * tm > 3.3) continue;
      const tp = s.tp; let t = Infinity, del = '';
      const prova = (s0, s1, radie, namn) => { motStracka(o, r, s0, s1, RS); if (RS.d < radie) { const tt = RS.t - Math.sqrt(radie * radie - RS.d * RS.d) * 0.8; if (tt < t) { t = Math.max(0, tt); del = namn; } } };
      prova(tp.hk, tp.hk, Y.huvud.radie, 'huvud'); prova(tp.hals, tp.backen, Y.kropp.radie, 'kropp');
      prova(tp.hoftH, tp.knaH, Y.ben.radie, 'ben'); prova(tp.knaH, tp.fotH, Y.ben.radie, 'ben'); prova(tp.hoftV, tp.knaV, Y.ben.radie, 'ben'); prova(tp.knaV, tp.fotV, Y.ben.radie, 'ben');
      if (del && t <= tmax && (!bast || t < bast.t)) bast = { t, soldat: s, del };
    }
    return bast;
  }
  function explosion(pos, R0, fran) {
    let fallna = 0;
    for (const s of lista) {
      if (s.omrade !== P.omrade || !s.lever || s.styrd) continue; const hy = s.stallning === 'ligg' ? 0.25 : 0.9, dd = Math.hypot(s.x - pos.x, s.y + hy - pos.y, s.z - pos.z);
      if (dd < R0 && K.fritt(pos.x, pos.y + 0.35, pos.z, s.x, s.y + hy, s.z, 'kula')) { const k = 1 - dd / R0; s.halsa -= 260 * k * k * (s.stallning === 'ligg' ? 0.7 : 1) + (dd < R0 * 0.35 ? 100 : 0); if (s.halsa <= 0) { fall(s); fallna++; continue; } }
      if (dd < 130 && !s.passiv) { s.vaksam = 12; if (!s.larm) s.sedd.set(fran ? fran.x : pos.x, fran ? fran.y || pos.y : pos.y, fran ? fran.z : pos.z); s.upptackt = Math.max(s.upptackt, 0.6); }
    }
    return fallna;
  }
  function hordSkott(x, z) { for (const s of lista) { if (!s.lever || s.passiv || s.styrd || s.omrade !== P.omrade) continue; if (s.larm && s.serNu) egetSkott(s.inr); const dd = Math.hypot(s.x - x, s.z - z); if (dd > 240) continue; s.vaksam = 10; if (!s.larm) s.sedd.set(x, hojd(x, z), z); s.upptackt = Math.max(s.upptackt, dd < 90 ? 0.75 : 0.45); } }

  // ---------- en soldat som styrs utifrån: motspelaren över nätet ----------
  // Samma kropp, klipp, gevär och träffytor som de datorstyrda. Skillnaden är bara vem som bestämmer: här kommer läget utifrån.
  function skapaStyrd() {
    const s = skapa({ x: 0, z: 0, riktning: 0 }, lista.length, 'a', false); Object.assign(s, { styrd: true, synlig: false, fart: 0, stig: 0, villSikta: false, krypFas: 0 }); s.rot.visible = s.gevar.visible = false; lista.push(s); return s;
  }
  // m = { x, y, z, riktning, stig, stallning, fart, backar, siktar, lever, omrade, ksp } eller null (motspelaren syns inte).
  // ksp = motspelaren bär kulsprutan. Alla andra vapen ritas som ett gevär.
  function styr(s, m) {
    if (!m) { s.synlig = false; return; }
    const ksp = !!m.ksp && !!kspMall; if (ksp !== !!s.def.ksp) { s.def.ksp = ksp; s.gevar.geometry = (ksp ? kspMall : gevarMall).geometry; }
    if (!s.synlig) { s.synlig = true; s.sikt = 0; }
    s.omrade = m.omrade; s.x = m.x; s.y = m.y; s.z = m.z; s.riktning = m.riktning; s.stig = m.stig; s.stallning = m.stallning; s.fart = m.fart; s.backar = !!m.backar; s.villSikta = m.siktar; s.skyddad = !!m.skyddad;
    if (!m.lever && s.lever) fall(s);
    else if (m.lever && !s.lever) { Object.assign(s, { lever: true, klar: false, halsa: 100, ik: 1, dodT: 0, sikt: 0, rekyl: 0, bas: null }); s.mixer.stopAllAction(); s.klippKand = false; bytBas(s, s.stallning, 0); s.gevar.visible = true; }
  }
  // Motspelaren sköt: flamma vid soldatens egen mynning, rekyl och ljud därifrån. riktning = [x, y, z]. forst = första skottet i en skur. Ger mynningens plats.
  function styrdSkott(s, riktning, ljudnamn, forst) {
    if (!s.lever || s.synlig === false || s.omrade !== P.omrade) return null;
    if (s.stallning !== 'ligg') s.hoft = 1;
    a.copy(s.def.ksp ? KSP_MYN : MYN).applyQuaternion(s.gq).add(s.gp); b.set(riktning[0], riktning[1], riktning[2]); fx.mynning(a, b); s.rekyl = 1; if (ljudnamn) ljud.S.skott(ljudnamn, a.clone(), forst); return a;
  }
  // Jag träffade motspelaren, och träffen räknades: hen rycker till.
  function styrdTraff(s) { if (s.lever && s.akt.traffad && s.stallning === 'sta') s.akt.traffad.reset().setEffectiveWeight(0.85).fadeOut(0.45).play(); }
  function styrdSteg(s, dt) {
    const fart = s.fart || 0, ror = fart > 0.12; s.rorSig = ror; s.krypFas += fart * dt / 0.3;
    const bas = s.stallning === 'sta' ? (fart > 2.4 && s.akt.spring && !s.backar ? 'spring' : ror ? 'ga' : 'sta') : s.stallning === 'kna' ? (ror && s.akt.knaGa ? 'knaGa' : 'kna') : 'ligg';
    // stegen följer farten, och klippet spelas baklänges när motspelaren backar
    bytBas(s, bas, 0.22); if (KLIPPFART[bas] && s.akt[bas]) s.akt[bas].setEffectiveTimeScale((s.backar ? -1 : 1) * Math.max(0.3, Math.min(1.9, fart / KLIPPFART[bas])));
    const vill = s.villSikta || s.stallning === 'ligg' || (s.stallning === 'kna' && !ror) ? 1 : 0; s.sikt += Math.max(-dt * 1.6, Math.min(dt * 2.6, vill - s.sikt));
    const hoft = s.stallning !== 'ligg' && bas !== 'spring' ? 1 : 0; s.hoft = Math.max(0, Math.min(1, (s.hoft || 0) + (hoft ? dt * 4 : -dt * 3)));
    const v = Math.max(s.sikt, 0.85 * s.hoft); s.kroppsvinkel = BLAD[s.stallning] * v * v * (3 - 2 * v);
  }

  // Springklippet trycker ner ena foten under marken. Lyft kroppen så mycket som behövs, direkt, och släpp ner den mjukt igen.
  function hallFotenOvanMark(s, dt) {
    if (s.stallning !== 'sta') { s.lyft = 0; return; }
    const lagst = Math.min(e.setFromMatrixPosition(s.B[BEN.fot.h].matrixWorld).y, e.setFromMatrixPosition(s.B[BEN.fot.v].matrixWorld).y) - s.y;
    s.lyft = Math.max(FOTHOJD - lagst, (s.lyft || 0) - dt * 0.5, 0); if (s.lyft > 0.001) { s.rot.position.y = s.y + s.lyft; s.rot.updateMatrixWorld(true); }
  }

  // ---------- varje bildruta ----------
  function uppdateraEn(s, dt, t) {
    const B = s.B, avst = Math.hypot(P.x - s.x, P.z - s.z); let dv = 0;
    if (s.lever && s.styrd) styrdSteg(s, dt);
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
      if (s.order) { gang = GANG[s.order.satt] || GANG.ga; const r = stegaVag(s, s.order, gang.fart, dt, K, hojd); if (r === 'gar') { s.rorSig = true; s.stallning = gang.st; } else { s.order = null; gang = null; if (r === 'framme') s.framme = true; else s.fast = true; } }
      // vända sig: mot det han sett eller hört, annars längs vägen eller spanande åt sitt håll
      let mal = s.malR; if (gang) mal = s.malR; else if (s.larm || s.vaksam > 0) mal = Math.atan2(s.sedd.x - s.x, -(s.sedd.z - s.z)); else if (!s.rorSig && s.lage !== 'patrull') mal = (s.def.riktning ?? Math.PI) + (s.passiv ? 0 : Math.sin(t * 0.21 + s.i * 1.7) * 0.5);
      dv = mal - s.riktning; dv = Math.atan2(Math.sin(dv), Math.cos(dv)); const maxv = (gang ? 7 : s.larm ? 3.4 : 1.6) * dt; s.riktning += Math.max(-maxv, Math.min(maxv, dv));
      // en stående soldat som blivit beskjuten går ofta ner på knä
      if (s.knaOm > 0 && s.larm) { s.knaOm -= dt; if (s.knaOm <= 0 && s.stallning === 'sta' && K.fritt(s.x, s.y + OGA.kna, s.z, P.x, P.y + Math.max(0.22, P.oga - 0.1), P.z, 'sikt')) s.stallning = 'kna'; }
      bytBas(s, gang ? gang.bas : s.rorSig ? 'ga' : s.stallning, gang ? 0.22 : 0.35); if (gang && s.akt[gang.bas] && KLIPPFART[gang.bas]) s.akt[gang.bas].setEffectiveTimeScale(Math.max(0.4, Math.min(1.6, (s.fart || gang.fart) / KLIPPFART[gang.bas])));
      const vill = gang || s.eldForbud ? 0 : s.larm || s.passiv || s.stallning === 'ligg' ? 1 : 0; s.sikt += Math.max(-dt * 1.6, Math.min(dt * 2.6, vill - s.sikt));
      s.kroppsvinkel = BLAD[s.stallning] * s.sikt * s.sikt * (3 - 2 * s.sikt);
      if (s.larm) { const pst = P.oga > 1.3 ? 'sta' : P.oga > 0.7 ? 'kna' : 'ligg'; stegaInriktning(s.inr, dt, { ser: s.serNu && P.lever, osedd: s.osedd, egetSkydd: !!s.eldForbud, x: P.x, z: P.z, avstand: Math.hypot(P.x - s.x, P.z - s.z), fart: P.fartNu, stallning: pst, takt: s.ensam ? S.inrikt : 1 }); } else s.inr.v = 0;
      if (s.larm) { s.nastaSkott -= dt; if (s.nastaSkott <= 0 && (tur <= 0 || s.def.ksp) && s.sikt > 0.95 && s.serNu && Math.abs(dv) < 0.12 && P.lever && !s.rorSig && !s.eldForbud) skjut(s); }
      if (s.bult > 0) { s.bult -= dt; if (s.bult <= 0) ljud.S.fiendeBult(s.gp.clone()); }
    } else { s.dodT += dt; s.ik = Math.max(0, s.ik - dt * 4.5); }
    s.rekyl = Math.max(0, s.rekyl - dt * 5);
    s.rot.position.set(s.x, s.y, s.z); s.rot.rotation.y = Math.PI - (s.riktning + s.kroppsvinkel); if (s.styrd) s.rot.rotation.z = s.lever && s.stallning === 'ligg' ? Math.sin(s.krypFas * Math.PI) * 0.07 * Math.min(1, s.fart / 0.06) : 0;
    // Klippen skriver bara om en led när dess värde har ändrats sedan förra bilden. Lederna som ställs om för hand nedan sätts därför
    // först tillbaka till klippets värde. Annars läggs varje bilds vridning ovanpå den förra: halsen snurrade ett varv på 23 bilder.
    const eb = s.egnaBen, kq = s.klippQ; if (s.klippKand) for (let j = 0; j < eb.length; j++) eb[j].quaternion.copy(kq[j]);
    s.mixer.update(s.lever || s.stallning !== 'ligg' ? dt : 0);
    for (let j = 0; j < eb.length; j++) (kq[j] || (kq[j] = new Q())).copy(eb[j].quaternion); s.klippKand = true;
    s.rot.updateMatrixWorld(true); if ((s.styrd || s.bas === 'spring') && s.lever) hallFotenOvanMark(s, dt); else if (s.lyft) s.lyft = 0;
    if (s.lever || s.ik > 0) stallGevar(s, t);
    if (s.lever || s.ik > 0.001) laggKind(s, s.lever ? 1 : s.ik);          // en träffad soldat släpper kinden från kolven i samma takt som händerna
    if (s.ik > 0.001) { arm(s, 'h', s.ik); arm(s, 'v', s.ik); }
    if (!s.lever) {
      // geväret faller, och en liggande soldat sjunker ihop
      const k = Math.min(1, s.dodT / 0.5), kk = k * k; s.gevar.position.lerpVectors(s.fp0, s.fp1, k); s.gevar.position.y = s.fp0.y + (s.fp1.y - s.fp0.y) * kk; s.gevar.quaternion.slerpQuaternions(s.fq0, s.fq1, k);
      if (s.stallning === 'ligg') { a.set(1, 0, 0).applyQuaternion(qKropp.setFromAxisAngle(UPP, s.rot.rotation.y)); vridVarld(B[BEN.huvud], q1.setFromAxisAngle(a, 0.55 * Math.min(1, s.dodT / 0.6))); }
      if (s.dodT > s.dodLangd + 0.6) s.klar = true;
    }
    // träffytornas lägen (används när spelaren skjuter)
    const tp = s.tp; B[BEN.huvud].getWorldPosition(tp.huvud); B[BEN.hals].getWorldPosition(tp.hals); B[BEN.backen].getWorldPosition(tp.backen);
    for (const sd of ['h', 'v']) { const S = sd.toUpperCase(); tp['hoft' + S].setFromMatrixPosition(B[BEN.hoft[sd]].matrixWorld); tp['kna' + S].setFromMatrixPosition(B[BEN.kna[sd]].matrixWorld); tp['fot' + S].setFromMatrixPosition(B[BEN.fot[sd]].matrixWorld); }
    tp.hk.set(0, TRAFFYTOR.huvud.upp, TRAFFYTOR.huvud.fram).applyMatrix4(B[BEN.huvud].matrixWorld);
    // provläge: visa träffytorna
    const visa = !!I.visaFormer && s.lever; if (s.linjer.visible !== visa) s.linjer.visible = visa;
    if (visa) { const pa = s.linjer.geometry.attributes.position; let i = 0; const lin = (u, v) => { pa.setXYZ(i++, u.x, u.y, u.z); pa.setXYZ(i++, v.x, v.y, v.z); }, r = TRAFFYTOR.huvud.radie;
      lin(tp.hals, tp.backen); lin(tp.hoftH, tp.knaH); lin(tp.knaH, tp.fotH); lin(tp.hoftV, tp.knaV); lin(tp.knaV, tp.fotV);
      lin(a.copy(tp.hk).setX(tp.hk.x - r), b.copy(tp.hk).setX(tp.hk.x + r)); lin(a.copy(tp.hk).setY(tp.hk.y - r), b.copy(tp.hk).setY(tp.hk.y + r)); lin(a.copy(tp.hk).setZ(tp.hk.z - r), b.copy(tp.hk).setZ(tp.hk.z + r));
      const rk = TRAFFYTOR.kropp.radie; c.subVectors(tp.hals, tp.backen).multiplyScalar(0.5).add(tp.backen); lin(a.copy(c).setX(c.x - rk), b.copy(c).setX(c.x + rk)); lin(a.copy(c).setZ(c.z - rk), b.copy(c).setZ(c.z + rk)); pa.needsUpdate = true; s.linjer.geometry.setDrawRange(0, i); }
  }
  // Alla lugnar sig, till exempel när man börjar om från byn.
  function lugna() { for (const s of lista) if (s.lever && !s.passiv && !s.styrd) { s.larm = false; s.upptackt = 0; s.vaksam = 0; s.skur = 0; s.forstaSkott = true; s.lage = s.def.uppgift === 'patrull' ? 'patrull' : 'vakt'; } }
  // Skuggfläcken ligger under bäckenet. Liggande och fallna får en avlång fläck i kroppens riktning.
  function flack(s, k) {
    if (!s.rot.visible) return; const tp = s.tp, lang = !s.lever || s.stallning === 'ligg', F = !s.lever ? FLACK.fallen : FLACK[s.stallning] || FLACK.sta;
    const hx = tp.huvud.x - tp.backen.x, hz = tp.huvud.z - tp.backen.z, x = tp.backen.x + (lang ? hx * 0.2 : 0), z = tp.backen.z + (lang ? hz * 0.2 : 0);
    flackar.satt(k, x, hojd(x, z), z, F[0] * s.sk, F[1] * s.sk, lang ? Math.atan2(hx, hz) : s.rot.rotation.y, marknormal(x, z, nrm));
  }
  function uppdatera(dt, t) {
    tur -= dt;
    for (let k = 0; k < lista.length; k++) {
      const s = lista[k], aktiv = s.omrade === P.omrade && s.synlig !== false, syns = aktiv && !(s.skyddad && s.lever && Math.floor(t * 5) % 2 === 1);      // en skyddad motspelare blinkar
      if (s.rot.visible !== syns) { s.rot.visible = syns; s.gevar.visible = syns; if (!syns) { s.linjer.visible = false; flackar.dolj(k); } }
      if (!aktiv) continue;
      if (s.klar) { if (s.passiv && (s.dodT += dt) > 6) aterstall(s); continue; }
      // långt borta och ovetande: räkna bara var tredje bildruta
      if (s.lever && !s.larm && !s.styrd && Math.hypot(P.x - s.x, P.z - s.z) > 160) { s.hopp = (s.hopp + 1) % 3; s.sparat += dt; if (s.hopp) continue; uppdateraEn(s, s.sparat, t); flack(s, k); s.sparat = 0; continue; }
      uppdateraEn(s, dt + s.sparat, t); flack(s, k); s.sparat = 0;
    }
  }
  // Väljer detaljnivå för varje soldat efter avståndet till kameran delat med förstoringen. Anropas före varje ritning (js/huvud.js):
  // vy 0 = den vanliga bilden, vy 1 = kikarsiktets bild. De minns sin nivå var för sig, så att marginalen fungerar i båda.
  function valjNivaer(kx, ky, kz, zoom = 1, vy = 0) {
    for (const s of lista) {
      if (!s.rot.visible) continue; const n = s.niva[vy] = valjNiva(Math.hypot(s.x - kx, s.y + 0.9 - ky, s.z - kz) / zoom, s.niva[vy]), m = Math.min(n, s.nivaer.length - 1);
      if (m !== s.visad) { s.nivaer[s.visad].visible = false; s.nivaer[m].visible = true; s.visad = m; }
    }
  }
  // ---------- ensamspelet ----------
  // Ställer upp de här soldaterna och gömmer dem som blir över. Samma soldater används om från omgång till omgång.
  const ensamma = [];
  function stallUpp(defs) {
    defs.forEach((def, i) => { let s = ensamma[i]; if (!s) { s = skapa(def, lista.length, 'a', false); s.ensam = true; ensamma.push(s); lista.push(s); } s.def = def; s.synlig = true; aterstall(s); Object.assign(s, { order: null, framme: false, fast: false, eldForbud: false, hallLarm: false, beskjuten: 0, skott: 0, fart: 0, lyft: 0, ai: null }); });
    for (let i = defs.length; i < ensamma.length; i++) Object.assign(ensamma[i], { synlig: false, lever: false, klar: true, order: null, larm: false });
    uppdatera(0.001, 0); return ensamma.slice(0, defs.length);
  }
  // Spelarens kula gick förbi (eller tog i skyddet framför): soldater som den passerade nära märker det.
  function forbi(o, r, tmax) { for (const s of ensamma) { if (!s.lever || s.synlig === false) continue; const cx = s.x - o.x, cy = s.y + 0.9 - o.y, cz = s.z - o.z, tm = cx * r.x + cy * r.y + cz * r.z; if (tm < 2 || tm > tmax + 1.2) continue; if (cx * cx + cy * cy + cz * cz - tm * tm < 4.8) s.beskjuten = (s.beskjuten || 0) + 1; } }
  const kvar = grupp => lista.reduce((nn, s) => nn + (s.lever && !s.passiv && !s.styrd && s.omrade === 'a' && (!grupp || s.def.grupp === grupp) ? 1 : 0), 0);
  function nollstall() { for (const s of lista) if (!s.styrd && !s.ensam) aterstall(s); }       // ensamspelets soldater ställs upp av stallUpp

  if (fiender) FIENDER.forEach((def, i) => lista.push(skapa(def, i, 'a', false)));
  DOCKOR.forEach((def, i) => lista.push(skapa({ ...def, riktning: Math.PI, uppgift: 'vakt' }, FIENDER.length + i, 't', true)));
  uppdatera(0.001, 0);
  return { lugna, lista, uppdatera, valjNivaer, flackar, provgrepp: { G98: GEVAR98, POL, KIND, om() { byggGrepp(); for (const s of lista) knytHander(s.B); } }, strale, traffad, explosion, hordSkott, kvar, nollstall, larma, fall, skapaStyrd, styr, styrdSkott, styrdTraff, stallUpp, sattSvarighet, forbi };
}
