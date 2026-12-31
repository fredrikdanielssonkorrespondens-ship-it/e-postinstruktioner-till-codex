// Panorama 12 – blod vid träffar. Återhållet och verkligt: ett litet mörkrött moln, en fläck som sitter kvar på uniformen, några droppar bakom och en pöl under den som ligger.
// Av och på med I.blod (js/installningar.js). js/soldat.js anropar:
//   gor(material)              soldaternas material får fläckarna i sin shader. Alla delar samma program, så att inget kompileras mitt i spelet
//   fargning(s) / tvatta(s)    soldaten s får egna material när han träffas, och blir ren igen när kroppen börjar om
//   sar(s, ben, p, r, stor)    en fläck där kulans linje (punkten p, riktningen r) gick genom kroppen. ben = leden den följer
//   moln(p, r, huvud)          molnet och dropparna i luften: bakom kroppen där kulan gick ut, och ett mindre på den sida skytten ser
//   stank(p, r, golv, huvud)   dropparna på väggen bakom eller på marken
//   pol(x, y, z, stor, golv)   pölen som växer under den som ligger
import { I } from './installningar.js';
import { FX_V2 } from './delat/effekter_v2d_defs.js';

export const BLOD = {
  flackar: 4,                                        // högst så många sår per soldat
  kropp: { in: 0.125, ut: 0.17 }, huvud: { in: 0.07, ut: 0.12 }, ben: { in: 0.1, ut: 0.125 },      // fläckarnas radie när de har vuxit klart (m), där kulan gick in och ut
  vaxer: 8, borjar: 0.55,                            // så länge växer fläcken (s), och så stor är den från början (andel)
  hand: { in: 0.085, ut: 0.085 },                    // handen som tar sig för såret
  // Träffen på långt håll, genom kikarsiktet. Fredrik 31 december: "man ska veta direkt om man träffar, det ska inte vara nåt man behöver fundera på". En man 250 m bort är
  // sju millimeter hög på telefonen: molnet måste nå utanför kroppen, vara rödare och hänga kvar lite längre. 60 m = som nära, 210 m och bortåt = fullt ut (se traffbild).
  //   ut/in = molnen bakom och framför kroppen: antal, storlek från och till (m), fart (m/s), kon (grader), liv (s), täthet.  droppe = så mycket större droppar.  flack = så mycket större fläck
  langt: { farg: [0.4, 0.01, 0.0085], ut: { antal: 17, storlek: [0.36, 0.98], fart: 2.4, kon: 68, liv: 0.86, a: 1 }, in: { antal: 7, storlek: [0.23, 0.62], fart: 1.1, kon: 60, liv: 0.64, a: 1 }, droppe: 0.9, flack: 0.45 },
  levande: 0.36,                                     // den som lever får bara så stor fläck (andel). Först när han har fallit växer den till full storlek (Fredrik 30 december: med så mycket blod går ingen)
  djup: { kropp: 0.3, huvud: 0.2, ben: 0.16 },       // så långt från såret längs kulans linje blir tyget blodigt (m)
  stank: 64, polar: 16, polTid: 18, pol: 0.68, polHuvud: 0.62,      // platser för stänk och pölar, så länge växer pölen (s), och dess radie (m)
  bakom: 3                                           // så långt bakom den träffade kan dropparna ta i en vägg (m)
};
const rad = (c, a) => [c[0], c[1], c[2], a], ROD = [0.135, 0.011, 0.009], MORK = [0.09, 0.007, 0.006];
FX_V2.effekter.p12_blod = {
  id: 'p12.blod', handelse: () => 'traff.kula', budget: { max_partiklar: 40, draw_calls: 1 }, skala: () => 1, parametrar: ['huvud: bool', 'in: bool (där kulan gick in, mot skytten)', 'pos', 'riktning'],
  valj: d => {
    const h = !!d.huvud, L = d.in ? [
      { grupp: 'rok', add: 0, antal: h ? 4 : 2, liv: h ? 0.42 : 0.34, fart: 0.7, kon: 40, drag: 4, lyft: 0, vind: true, in: 0.02, storlek: h ? [0.1, 0.3] : [0.08, 0.24], farg0: rad(ROD, h ? 0.6 : 0.55), farg1: rad(ROD, 0) },
      { grupp: 'droppe', add: 0, antal: h ? 9 : 7, liv: 0.55, fart: 2.1, kon: 48, gravity: 9.81, drag: 0.9, storlek: h ? [0.07, 0.04] : [0.055, 0.035], farg0: rad(MORK, 0.95), farg1: rad(MORK, 0.5) }] : [
      { grupp: 'rok', add: 0, antal: h ? 6 : 4, liv: h ? 0.6 : 0.46, fart: h ? 2.1 : 1.5, kon: h ? 30 : 24, drag: 3.4, lyft: 0, vind: true, in: 0.02, storlek: h ? [0.13, 0.46] : [0.09, 0.28], farg0: rad(ROD, h ? 0.62 : 0.5), farg1: rad(ROD, 0) },
      { grupp: 'droppe', add: 0, antal: h ? 16 : 10, liv: 0.65, fart: h ? 3.4 : 2.6, kon: h ? 30 : 22, gravity: 9.81, drag: 0.9, storlek: h ? [0.085, 0.05] : [0.06, 0.035], farg0: rad(MORK, 0.95), farg1: rad(MORK, 0.5) },
      { grupp: 'klump', add: 0, antal: h ? 9 : 4, liv: 0.6, fart: h ? 3 : 2.2, kon: 34, gravity: 9.81, drag: 0.7, snurr: 5, storlek: [0.035, 0.025], farg0: rad(MORK, 1), farg1: rad(MORK, 0.6) }];
    if (d.langt > 0) for (const e of L) {
      const k = d.langt, m = (a, b) => a + (b - a) * k, q = BLOD.langt; if (e.grupp !== 'rok') { e.storlek = e.storlek.map(v => v * (1 + q.droppe * k)); e.farg0 = [m(MORK[0], q.farg[0] * 0.7), m(MORK[1], q.farg[1]), m(MORK[2], q.farg[2]), e.farg0[3]]; continue; }
      const o = d.in ? q.in : q.ut, f = [0, 1, 2].map(i => m(ROD[i], q.farg[i])); Object.assign(e, { antal: Math.round(m(e.antal, o.antal)), storlek: e.storlek.map((v, i) => m(v, o.storlek[i])), fart: m(e.fart, o.fart), kon: m(e.kon, o.kon), liv: m(e.liv, o.liv), farg0: rad(f, m(e.farg0[3], o.a)), farg1: rad(f, 0) });
    }
    if (d.nara) for (const e of L) { const m = e.grupp === 'rok' ? 0.8 : 0.34; e.storlek = e.storlek.map(v => v * m); if (e.grupp !== 'rok') e.antal = Math.round(e.antal * 1.4); }
    const sk = 1 / (FX_V2.storlek_skala || 1); for (const e of L) e.storlek = e.storlek.map(v => v * sk); return L;
  } };

// ---------- fläckarna i soldaternas shader ----------
// blodP = sårets punkt i figurens viloläge (m) och fläckens storlek 0–1. blodD = kulans riktning där. blodR = radien in, radien ut, djupet och ett slumptal.
// vVila är hörnets plats i viloläget: därför följer fläcken kroppen när den rör sig. Kanten är ojämn, och blodet rinner neråt.
const VERTEX = 'varying vec3 vVila; varying vec3 vVilaN;', FRAGMENT = `varying vec3 vVila; varying vec3 vVilaN; uniform vec4 blodP[ ${BLOD.flackar} ]; uniform vec4 blodD[ ${BLOD.flackar} ]; uniform vec4 blodR[ ${BLOD.flackar} ]; uniform float blodN; float blodK = 0.0;
float blodH( vec3 p ) { p = fract( p * vec3( 0.1031, 0.1030, 0.0973 ) ); p += dot( p, p.yxz + 33.33 ); return fract( ( p.x + p.y ) * p.z ); }
float blodB( vec3 p ) { vec3 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( mix( blodH( i ), blodH( i + vec3( 1, 0, 0 ) ), f.x ), mix( blodH( i + vec3( 0, 1, 0 ) ), blodH( i + vec3( 1, 1, 0 ) ), f.x ), f.y ), mix( mix( blodH( i + vec3( 0, 0, 1 ) ), blodH( i + vec3( 1, 0, 1 ) ), f.x ), mix( blodH( i + vec3( 0, 1, 1 ) ), blodH( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z ); }`;
const FARG = `#include <color_fragment>
if ( blodN > 0.5 ) {
  float br = blodB( vVila * 34.0 + 7.0 ) * 0.6 + blodB( vVila * 95.0 + 31.0 ) * 0.4, mitt = 0.0;
  for ( int i = 0; i < ${BLOD.flackar}; i ++ ) { if ( float( i ) + 0.5 > blodN ) break;
    vec3 d = vVila - blodP[ i ].xyz, r = blodD[ i ].xyz; float t = dot( d, r ); d -= r * t; d.y *= d.y < 0.0 ? 0.62 : 1.12; if ( abs( t ) > blodR[ i ].z ) continue;
    float ut = step( 0.0, t ), R = mix( blodR[ i ].x, blodR[ i ].y, ut ) * blodP[ i ].w, q = length( d ) / R + ( br - 0.5 ) * 0.95 + max( 0.0, 0.12 - dot( vVilaN, r ) * ( ut * 2.0 - 1.0 ) ) * 1.6;
    blodK = max( blodK, 1.0 - smoothstep( 0.72, 1.08, q ) ); mitt = max( mitt, 1.0 - smoothstep( 0.1, 0.55, q ) ); }
  float ljus = dot( diffuseColor.rgb, vec3( 0.3, 0.6, 0.1 ) ); vec3 tyg = vec3( 0.105, 0.0052, 0.0042 ) * ( 0.55 + 3.2 * min( ljus, 0.4 ) );
  diffuseColor.rgb = mix( diffuseColor.rgb, mix( tyg, tyg * 0.42, mitt ), blodK * 0.93 );
}`;
const byt = (s, fran, till) => { if (!s.includes(fran)) throw new Error('blod: shadern saknar ' + fran); return s.replace(fran, till); };

export function skapaBlod(THREE, { scen, K, hojd, fx }) {
  const N = BLOD.flackar, V = THREE.Vector3, v4 = n => Array.from({ length: n }, () => new THREE.Vector4()), TOM = { blodP: { value: v4(N) }, blodD: { value: v4(N) }, blodR: { value: v4(N) }, blodN: { value: 0 } };
  const p = new V(), r = new V(), x = new V(), y = new V(), z = new V(), M = new THREE.Matrix4(), klara = new WeakSet(), vaxande = new Set(), vantar = [], polar = [];

  function gor(mat) {
    if (klara.has(mat)) return mat; klara.add(mat); const forr = mat.onBeforeCompile, nyckel = Object.prototype.hasOwnProperty.call(mat, 'customProgramCacheKey') ? mat.customProgramCacheKey : null;
    mat.onBeforeCompile = function (s, rit) {
      forr.call(this, s, rit); Object.assign(s.uniforms, TOM);
      s.vertexShader = byt(byt(s.vertexShader, '#include <common>', '#include <common>\n' + VERTEX), '#include <begin_vertex>', '#include <begin_vertex>\nvVila = position; vVilaN = normal;');
      s.fragmentShader = byt(byt(byt(s.fragmentShader, '#include <common>', '#include <common>\n' + FRAGMENT), '#include <color_fragment>', FARG), '#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix( roughnessFactor, 0.38, blodK * 0.8 );');
    };
    mat.customProgramCacheKey = function () { return (nyckel ? nyckel.call(this) : '') + '|blod1'; }; return mat;
  }
  // Soldatens egna material: kopior med egna fläckar men samma program. De sparas på soldaten och används om.
  function fargning(s) {
    if (s.blod) { s.nivaer.forEach((m, i) => { m.material = s.blod.mat[i]; }); return s.blod; }
    const U = { blodP: { value: v4(N) }, blodD: { value: v4(N) }, blodR: { value: v4(N) }, blodN: { value: 0 } }, kop = new Map();
    const mat = s.nivaer.map(m => { const bas = m.material; let k = kop.get(bas); if (!k) { k = bas.clone(); k.onBeforeCompile = function (sh, rit) { bas.onBeforeCompile.call(this, sh, rit); Object.assign(sh.uniforms, U); }; k.customProgramCacheKey = () => bas.customProgramCacheKey(); kop.set(bas, k); } return k; });
    s.blod = { U, mat, bas: s.nivaer.map(m => m.material), n: 0, tid: [] }; s.nivaer.forEach((m, i) => { m.material = mat[i]; }); return s.blod;
  }
  // Den senaste fläcken väntar med att synas tills kulan har kommit fram (js/repris.js).
  function vanta(s, ja) { if (s.blod) s.blod.U.blodN.value = ja ? Math.max(0, s.blod.n - 1) : s.blod.n; }
  function tvatta(s) { if (!s.blod || !s.blod.n) return; s.blod.n = 0; s.blod.U.blodN.value = 0; vaxande.delete(s); s.nivaer.forEach((m, i) => { m.material = s.blod.bas[i]; }); }
  function sar(s, ben, punkt, rikt, del, langt = 0) {
    if (!I.blod) return; const inv = s.F.bindInv[s.F.benNamn.indexOf(ben)]; if (!inv) return; M.multiplyMatrices(s.B[ben].matrixWorld, inv).invert(); p.copy(punkt).applyMatrix4(M); r.copy(rikt).transformDirection(M);
    const b = fargning(s), i = b.n < N ? b.n++ : 1 + Math.floor(Math.random() * (N - 1)), m = BLOD[del] || BLOD.kropp, st = (0.85 + Math.random() * 0.3) * (1 + BLOD.langt.flack * langt); b.U.blodN.value = b.n; b.tid[i] = 0;
    b.U.blodP.value[i].set(p.x, p.y, p.z, BLOD.borjar * (s.lever ? BLOD.levande : 1)); b.U.blodD.value[i].set(r.x, r.y, r.z, 0); b.U.blodR.value[i].set(m.in * st, m.ut * st, BLOD.djup[del] || BLOD.djup.kropp, Math.random()); vaxande.add(s);
  }

  // ---------- stänk och pölar: en bild med fyra rutor, ritad här, och ett enda ritanrop ----------
  const max = BLOD.stank + BLOD.polar, geo = new THREE.PlaneGeometry(1, 1), ruta = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); geo.setAttribute('ruta', ruta);
  const bild = new THREE.CanvasTexture(ritaBild()); bild.colorSpace = THREE.SRGBColorSpace; bild.anisotropy = 4;
  const mat = new THREE.MeshStandardMaterial({ map: bild, roughness: 0.62, metalness: 0, envMapIntensity: 0.12, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); mat.name = 'blod';
  mat.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 ruta;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = ruta.xy + uv * ruta.zw;'); s.fragmentShader = byt(s.fragmentShader, '#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directSpecular *= 0.25; reflectedLight.indirectSpecular *= 0.25;'); };      // annars tar blänket över den mörka färgen
  mat.customProgramCacheKey = () => 'blodflack1';
  const nat = new THREE.InstancedMesh(geo, mat, max); nat.name = 'blod'; nat.frustumCulled = false; nat.count = 0; nat.renderOrder = 2; nat.receiveShadow = true; nat.castShadow = false; nat.userData.roll = 'effekt'; scen.add(nat);
  M.makeScale(0, 0, 0); for (let i = 0; i < max; i++) nat.setMatrixAt(i, M); let nStank = 0, nPol = 0;
  // i = platsen, n = ytans normal, st = bredden, lang = så mycket längre åt hållet h (droppar som kom snett)
  function lagg(i, punkt, n, st, k, vrid, lang = 1) {
    z.copy(n).normalize(); if (Math.abs(z.y) > 0.9) y.set(0, 0, 1); else y.set(0, 1, 0); y.addScaledVector(z, -y.dot(z)).normalize(); x.crossVectors(y, z);
    const c = Math.cos(vrid), s = Math.sin(vrid); p.copy(x).multiplyScalar(c).addScaledVector(y, s).multiplyScalar(st); r.copy(y).multiplyScalar(c).addScaledVector(x, -s).multiplyScalar(st * lang);
    M.makeBasis(p, r, z).setPosition(punkt.x + z.x * 0.012, punkt.y + z.y * 0.012, punkt.z + z.z * 0.012); nat.setMatrixAt(i, M); nat.instanceMatrix.needsUpdate = true; nat.count = Math.max(nat.count, i + 1);
    if (k !== null) { ruta.setXYZW(i, (k % 2) / 2, 1 - ((k >> 1) + 1) / 2, 0.5, 0.5); ruta.needsUpdate = true; }
  }
  // Marken under en punkt: golvet, den ritade marken eller höjdkartan. Ger höjden och lägger lutningen i ut.
  function mark(X, Y, Z, golv, ut) {
    if (golv != null) { ut.set(0, 1, 0); return golv; } const E = 0.15, YM = fx.ytan && fx.ytan.mark, t = YM ? YM.sok(X, Y + 0.6, Z, 0, -1, 0, 2.2) : null;
    ut.set(hojd(X - E, Z) - hojd(X + E, Z), 2 * E, hojd(X, Z - E) - hojd(X, Z + E)).normalize(); return t ? t.y : hojd(X, Z);
  }
  const a = new V(), b = new V(), n = new V();
  // nara: kameran är alldeles intill (js/repris.js). Då är dropparna små och fler, för annars ser de ut som kulor.
  function moln(punkt, rikt, huvud, nara = false, langt = 0) { if (I.blod) fx.fx.spela('p12_blod', { nara, huvud, langt, pos: a.copy(punkt).addScaledVector(rikt, huvud ? 0.1 : 0.14), riktning: b.copy(rikt) }); if (I.blod) fx.fx.spela('p12_blod', { nara, huvud, langt, in: true, pos: a.copy(punkt).addScaledVector(rikt, huvud ? -0.13 : -0.17), riktning: b.copy(rikt).negate() }); }
  function stank(punkt, rikt, golv, huvud) {
    if (!I.blod) return; const t = K.strale(punkt.x + rikt.x * 0.25, punkt.y + rikt.y * 0.25, punkt.z + rikt.z * 0.25, rikt.x, rikt.y, rikt.z, BLOD.bakom, 'kula', { mark: false }), Y = fx.ytan && fx.ytan.vagg;
    if (t && Math.abs(t.ny) < 0.5 && !/lov|jord|vatten|sack/.test(t.material || '')) {
      const q = Y ? Y.sok(t.x - rikt.x * 0.6, t.y - rikt.y * 0.6, t.z - rikt.z * 0.6, rikt.x, rikt.y, rikt.z, 1.6) : null;
      if (q || !Y) { const u = q || t; vantar.push({ t: 0.05 + t.t * 0.03, p: new V(u.x, u.y - t.t * 0.04, u.z), n: new V(u.nx, u.ny, u.nz), st: (huvud ? 0.46 : 0.3) * (0.8 + t.t * 0.15), k: Math.random() < 0.5 ? 0 : 1, vrid: (Math.random() - 0.5) * 0.8, lang: 1.25 }); return; }
    }
    for (let i = 0; i < (huvud ? 4 : 3); i++) { const d = 0.4 + Math.random() * 0.4 + i * 0.38, X = punkt.x + rikt.x * d + (Math.random() - 0.5) * (0.35 + d * 0.6), Z = punkt.z + rikt.z * d + (Math.random() - 0.5) * (0.35 + d * 0.6), h = mark(X, punkt.y - 0.8, Z, golv, n);
      if (K.fritt && !K.fritt(punkt.x, punkt.y, punkt.z, X, h + 0.15, Z, 'kula')) continue; vantar.push({ t: 0.32 + i * 0.08, p: new V(X, h, Z), n: n.clone(), st: (huvud ? 0.34 : 0.22) * (0.45 + Math.random() * 0.9), k: Math.random() < 0.5 ? 0 : 1, vrid: Math.atan2(-rikt.x, rikt.z) + (Math.random() - 0.5) * 0.5, lang: 1.4 }); }
  }
  function pol(X, Y, Z, huvud, golv) {
    if (!I.blod) return; const h = mark(X, Y, Z, golv, n), i = BLOD.stank + nPol; nPol = (nPol + 1) % BLOD.polar; for (let j = polar.length - 1; j >= 0; j--) if (polar[j].i === i) polar.splice(j, 1);
    polar.push({ i, t: 0, p: new V(X, h, Z), n: n.clone(), st: 2 * (huvud ? BLOD.polHuvud : BLOD.pol) * (0.85 + Math.random() * 0.35), k: 2 + Math.floor(Math.random() * 2), vrid: Math.random() * 6.28 });
  }
  function rensa() { M.makeScale(0, 0, 0); for (let i = 0; i < max; i++) nat.setMatrixAt(i, M); nat.instanceMatrix.needsUpdate = true; nat.count = 0; nStank = nPol = 0; vantar.length = polar.length = 0; }
  function steg(dt) {
    for (const s of vaxande) { const b = s.blod, mal = s.lever ? BLOD.levande : 1, takt = 1 - Math.exp(-dt * 3.2 / BLOD.vaxer); let kvar = s.lever; for (let i = 0; i < b.n; i++) { const P = b.U.blodP.value[i]; b.tid[i] += dt; if (P.w < mal - 0.003) { P.w += (mal - P.w) * takt; kvar = true; } } if (!kvar) vaxande.delete(s); }      // en levande står kvar i listan: faller han växer fläckarna klart
    for (let j = vantar.length - 1; j >= 0; j--) { const v = vantar[j]; if ((v.t -= dt) > 0) continue; vantar.splice(j, 1); lagg(nStank, v.p, v.n, v.st, v.k, v.vrid, v.lang); nStank = (nStank + 1) % BLOD.stank; }
    for (let j = polar.length - 1; j >= 0; j--) { const v = polar[j], ny = v.t === 0; v.t += dt; const u = Math.min(1, v.t / BLOD.polTid); lagg(v.i, v.p, v.n, v.st * (0.12 + 0.88 * Math.sqrt(1 - (1 - u) * (1 - u))), ny ? v.k : null, v.vrid); if (u >= 1) polar.splice(j, 1); }
  }
  return { gor, vanta, sar, tvatta, moln, stank, pol, steg, rensa, nat, get vantar() { return vantar.length; } };
}

// Bilden: två rutor med stänk och två med pölar. Ritas en gång när spelet startar, alltid likadan.
function ritaBild() {
  const S = 256, C = document.createElement('canvas'); C.width = C.height = S * 2; const g = C.getContext('2d'); let f = 7; const sl = () => (f = (f * 16807) % 2147483647) / 2147483647;
  const klick = (x, y, r, a, lut = 1, v = 0) => { g.save(); g.translate(x, y); g.rotate(v); g.scale(1, lut); g.beginPath(); for (let i = 0; i <= 26; i++) { const w = i / 26 * 6.2832, q = r * (1 + 0.16 * Math.sin(w * 3 + x) + 0.09 * Math.sin(w * 5 + y) + 0.05 * Math.sin(w * 9 + r)); g[i ? 'lineTo' : 'moveTo'](Math.cos(w) * q, Math.sin(w) * q); } g.closePath(); g.fillStyle = `rgba(${98 + sl() * 22 | 0},${9 + sl() * 5 | 0},${8 + sl() * 4 | 0},${a})`; g.fill(); g.restore(); };
  for (let k = 0; k < 4; k++) {
    const cx = (k % 2 + 0.5) * S, cy = ((k >> 1) + 0.5) * S; g.save(); g.beginPath(); g.rect(cx - S / 2 + 3, cy - S / 2 + 3, S - 6, S - 6); g.clip();
    if (k < 2) {      // stänk: några större droppar i mitten och många små runt om, avlånga ut från mitten
      for (let i = 0; i < 7; i++) klick(cx + (sl() - 0.5) * S * 0.24, cy + (sl() - 0.5) * S * 0.24, S * (0.018 + sl() * 0.035), 0.88);
      for (let i = 0; i < 110; i++) { const w = sl() * 6.2832, d = S * 0.44 * Math.pow(sl(), 0.75); klick(cx + Math.cos(w) * d * 0.8, cy + Math.sin(w) * d, S * (0.0035 + sl() * sl() * 0.016) * (1.2 - d / S), 0.9, 1 + sl() * 1.2, w + 1.57); }
    } else {      // pöl: en tät ojämn fläck med några utlöpare
      const kant = (r, a, rod) => { g.beginPath(); for (let i = 0; i <= 90; i++) { const w = i / 90 * 6.2832, q = r * (1 + 0.13 * Math.sin(w * 2 + k) + 0.1 * Math.sin(w * 3 + k * 2.1) + 0.06 * Math.sin(w * 5 + k * 4) + 0.03 * Math.sin(w * 11 + k)); g[i ? 'lineTo' : 'moveTo'](cx + Math.cos(w) * q, cy + Math.sin(w) * q); } g.closePath(); g.fillStyle = `rgba(${rod},${a})`; g.fill(); };
      for (let i = 0; i < 7; i++) kant(S * (0.36 - i * 0.008), 0.32, '104,10,8'); kant(S * 0.29, 0.5, '84,7,6');          // ljusare än man tror: annars blir den ett svart hål i skuggan
      for (let i = 0; i < 14; i++) { const w = sl() * 6.2832, d = S * (0.36 + sl() * 0.08); klick(cx + Math.cos(w) * d, cy + Math.sin(w) * d, S * (0.004 + sl() * 0.012), 0.85); }
    } g.restore();
  } return C;
}
