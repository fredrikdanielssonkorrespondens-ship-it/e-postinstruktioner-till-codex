// Panorama 12 – djuren på betet: korna (Ko_Normande) och arbetshästarna (Percheron), båda från ChatGPT. Reglerna finns i js/betesregler.js; här ritas och rörs de.
// Varje djur är en egen kopia av skelettet med tre nivåer. Nivån väljs för varje bild, så att kikarsiktet får det nära djuret fast ögat ser det långa.
// Djuren finns bara hos den som ser dem: de skickas inte mellan telefonerna, precis som fåglarna och katten.
import { hojd, normal as marknormal } from './mark.js';
import { skapaBlobbskuggor } from './bana/ljus.js';
import { klona } from './faglar.js';
import { kulaMotDjur } from './djurregler.js';
import { HAGAR, HASTPLATS, HASTMATT, hastpunkt, skapaHjord } from './betesregler.js';
import { skapaRep } from './grimskaft.js';
import { skapaKoljud } from './koljud.js';

// Grimmans ring på hästens vänstra sida, räknad ur två leder (Hast_Orolig från ChatGPT). Repet ritas inom repInom meter och blir lite tjockare på håll, så att det inte flimrar.
const RING = { a: [-0.08785702, -0.32891795, 0.31555289], b: [-0.09019329, -0.24579484, 0.18227192], del: 0.77497022 };
export const KOBILD = { repInom: 140, nivaer: [13, 34], skuggaInom: 38, synsInom: 420, granat: 5, glest: 90 };
// klot = träffytan i ledernas egna mått: [led, framåt, uppåt, radie, del]. rymd = [höjd, radie] för hela djuret. flack = skuggan på marken [bredd stående, bredd liggande, längd]. mitt = var blodet syns [stående, liggande].
export const ARTBILD = {
  ko: { fil: 'modeller/ko/ko_normande.glb', rymd: [0.75, 2.3], flack: [0.95, 1.5, 2.3], mitt: [1, 0.5], klot: [['Kropp', -0.5, 0.02, 0.4, 'kropp'], ['Kropp', 0, -0.08, 0.42, 'kropp'], ['Bringa', 0.4, -0.02, 0.38, 'kropp'], ['Hals', 0.3, 0.12, 0.22, 'kropp'], ['Huvud', 0.12, -0.08, 0.19, 'huvud']] },
  hast: { fil: 'modeller/hast/percheron.glb', rymd: [1.05, 2.3], flack: [0.95, 1.6, 2.4], mitt: [1.2, 0.5], klot: [['Kropp', -0.88, 0.02, 0.33, 'kropp'], ['Kropp', -0.5, 0, 0.43, 'kropp'], ['Kropp', -0.03, -0.06, 0.45, 'kropp'], ['Bringa', 0.36, -0.02, 0.43, 'kropp'], ['Hals', 0.24, 0, 0.31, 'kropp'], ['Hals', 0.34, 0.28, 0.25, 'kropp'], ['Hals', 0.48, 0.55, 0.2, 'kropp'], ['Huvud', 0.04, 0, 0.17, 'huvud'], ['Huvud', 0.24, -0.24, 0.15, 'huvud']] }
};
const TOM = { lista: [], uppdatera() {}, small() {}, strale: () => null, traffad() {}, sprang: () => 0, satt() {}, nollstall() {}, tillstand: () => null };
export function skapaBetesdjur(THREE, { scen, K, modell, bana, fro = 1944, pa = true, fx = null, ljud = null, underlag = null, extra = null }) {
  const plats = HAGAR[bana]; if (!plats || !modell) return TOM; const art = plats.art || 'ko', BILD = ARTBILD[art];
  const vatten = K.vatten ?? -99, grupp = new THREE.Group(); grupp.name = 'betesdjuren'; scen.add(grupp);
  const fri = (x, z) => { const y = hojd(x, z); return y > vatten + 0.15 && !K.blockerad(x, z, 0.75, y + 0.3, y + 1.5) && Math.hypot(hojd(x + 0.6, z) - hojd(x - 0.6, z), hojd(x, z + 0.6) - hojd(x, z - 0.6)) < 0.5; };
  const hjord = skapaHjord({ ...plats, fri, fro }), nrm = { x: 0, y: 1, z: 0 }, flack = skapaBlobbskuggor(THREE, plats.kor.length, 0.42), A = new THREE.Vector3(), B = new THREE.Vector3(), QY = new THREE.Quaternion(), UPP = new THREE.Vector3(0, 1, 0); scen.add(flack.mesh);
  const lat = ljud ? skapaKoljud({ ljud, art, underlag }) : null, still = new WeakMap(), jag = {}; let igang = !!pa, ram = 0, folkT = 0, sist = null;
  const djur = hjord.lista.map((k, i) => {
    const kropp = klona(modell.scene), yttre = new THREE.Group(), mixer = new THREE.AnimationMixer(kropp), klipp = {}, ben = {}, nat = [null, null, null], lod = new THREE.LOD(); yttre.rotation.order = 'YXZ'; yttre.name = art; yttre.add(kropp);
    kropp.traverse(o => { if (o.isBone) ben[o.name] = o; }); const alla = []; kropp.traverse(o => { if (o.isMesh) alla.push(o); }); const hem = alla[0].parent;
    for (const o of alla) { const m = /_([AB])_lod(\d)/.exec(o.name); o.removeFromParent(); if (!m || m[1] !== k.sort) continue; nat[+m[2]] = o; o.receiveShadow = true; o.castShadow = false; o.userData.roll = 'rorlig'; o.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, BILD.rymd[0], 0), BILD.rymd[1]); for (const q of [].concat(o.material)) { q.envMapIntensity = 0.4; q.side = THREE.FrontSide; } }
    lod.name = 'djurlod'; lod.autoUpdate = true; for (const o of nat) if (o) lod.add(o); hem.add(lod); let niva = 0;
    lod.update = kam => { const d = A.setFromMatrixPosition(yttre.matrixWorld).distanceTo(B.setFromMatrixPosition(kam.matrixWorld)) * Math.tan((kam.fov || 60) * Math.PI / 360), [a, b] = KOBILD.nivaer; niva = d < a * (niva === 0 ? 1.1 : 1) ? 0 : d < b * (niva === 1 ? 1.1 : 1) ? 1 : 2; for (let q = 0; q < 3; q++) if (nat[q]) nat[q].visible = q === niva; };
    for (const a of [...modell.animations, ...(k.bunden && extra ? extra.animations : [])]) klipp[a.name] = mixer.clipAction(a); grupp.add(yttre); let rep = null;
    if (k.bunden && HASTPLATS[bana]) { const [x, z] = hastpunkt(HASTPLATS[bana], HASTMATT.fast[0], HASTMATT.fast[2]), [bx, bz] = hastpunkt(HASTPLATS[bana], HASTMATT.bom[0], HASTMATT.bom[1]); rep = skapaRep(THREE, { langd: HASTMATT.rep, mark: hojd }); rep.fast = new THREE.Vector3(x, hojd(bx, bz) - 0.02 + HASTMATT.fast[1], z); rep.ring = new THREE.Vector3(); rep.b = new THREE.Vector3(); grupp.add(rep.mesh); }
    return { k, i, kropp, yttre, mixer, klipp, ben, nat, rep, byte: -1, nu: null, lut: 0, rull: 0, spara: 0, ren: { Hals: ben.Hals.quaternion.clone(), Huvud: ben.Huvud.quaternion.clone() } };
  });
  function bytKlipp(d) {
    const k = d.k, a = d.klipp[k.klipp]; d.byte = k.byte; if (!a) return; const forr = d.nu; a.reset(); a.enabled = true; a.setLoop(k.engang ? THREE.LoopOnce : THREE.LoopRepeat, Infinity); a.clampWhenFinished = k.engang; a.timeScale = k.bak ? -1 : 1; a.time = k.fran !== null && k.fran !== undefined ? k.fran : k.bak ? a.getClip().duration : 0;
    if (forr && forr !== a && k.tona > 0) { forr.fadeOut(k.tona); a.fadeIn(k.tona); } else if (forr && forr !== a) { forr.stop(); a.setEffectiveWeight(1); } else a.setEffectiveWeight(1); a.play(); d.nu = a;
  }
  function satt1(d, dt, px, pz) {
    const k = d.k; if (d.byte !== k.byte) bytKlipp(d); if (d.nu) d.nu.timeScale = (k.bak ? -1 : 1) * k.takt; 
    for (const n in d.ren) d.ben[n].quaternion.copy(d.ren[n]); d.mixer.update(dt); for (const n in d.ren) d.ren[n].copy(d.ben[n].quaternion);      // mixern skriver bara det som ändrats: blicken får inte läggas på blicken
    const q = k.blick * 0.5; if (Math.abs(q) > 0.01) for (const n in d.ren) d.ben[n].quaternion.premultiply(QY.setFromAxisAngle(UPP, -q));      // tittar åt sidan med hals och huvud
    k.y = hojd(k.x, k.z); marknormal(k.x, k.z, nrm); const s = Math.sin(k.v), c = -Math.cos(k.v), lut = Math.atan2(nrm.x * s + nrm.z * c, nrm.y), rull = Math.atan2(nrm.x * -c + nrm.z * s, nrm.y) * 0.8, m = Math.min(1, dt * 5) || 1; d.lut += (lut - d.lut) * m; d.rull += (rull - d.rull) * m;
    d.yttre.position.set(k.x, k.y, k.z); d.yttre.rotation.set(d.lut, Math.PI - k.v, d.rull); const nara = Math.hypot(k.x - px, k.z - pz) < KOBILD.skuggaInom; for (const o of d.nat) if (o) o.castShadow = nara;
    if (d.rep) repet(d, px, pz);
    flack.satt(d.i, k.x, k.y, k.z, k.lage === 'ligger' || k.dod ? BILD.flack[1] : BILD.flack[0], BILD.flack[2], -k.v, nrm);
  }
  function repet(d, px, pz) {
    const R = d.rep, l = Math.hypot(d.k.x - px, d.k.z - pz); R.mesh.visible = l < KOBILD.repInom; if (!R.mesh.visible && px < 1e5) return; d.yttre.updateMatrixWorld(true);
    R.ring.fromArray(RING.a).applyMatrix4(d.ben.Huvud.matrixWorld); R.b.fromArray(RING.b).applyMatrix4(d.ben.Kake.matrixWorld); R.ring.lerp(R.b, RING.del); R.satt(R.fast, R.ring, Math.max(1, l / 22)); R.mesh.castShadow = l < KOBILD.skuggaInom;
  }
  // Hur länge någon har varit på samma plats: den vänjer sig korna vid.
  const stilla = (o, fart, dT) => { const t = fart < 0.35 ? (still.get(o) || 0) + dT : 0; still.set(o, t); return t; };
  function uppdatera(dt, px, pz, soldater = null, stallning = 'sta') {
    if (!igang) { if (lat) lat.uppdatera(dt, null, 0, 0); return; } dt = Math.min(dt, 0.1); hjord.steg(dt);
    if ((folkT -= dt) <= 0) { const dT = 0.25 - folkT; folkT = 0.25; const fart = sist ? Math.hypot(px - sist[0], pz - sist[1]) / dT : 0, l = [{ x: px, z: pz, fart, stallning, still: stilla(jag, fart, dT) }]; sist = [px, pz]; if (soldater) for (const s of soldater) if (s && s.lever !== false && s.synlig !== false) l.push({ x: s.x, z: s.z, fart: s.fart || 0, stallning: s.stallning, still: stilla(s, s.fart || 0, dT) }); hjord.folk(l); }
    ram++; for (const d of djur) { const l = Math.hypot(d.k.x - px, d.k.z - pz); d.yttre.visible = l < KOBILD.synsInom; d.spara += dt; if (l > KOBILD.glest && (ram + d.i) % 2) continue; satt1(d, d.spara, px, pz); d.spara = 0; }      // långt bort räcker varannan bild
    if (lat) lat.uppdatera(dt, djur, px, pz);
  }
  // Kroppen där den är ritad just nu: bogen, buken, länden, halsen och huvudet som klot. Huvudet räknas för sig.
  function strale(o, r, langd) {
    if (!igang) return null; let b = null; for (const d of djur) { const k = d.k; if (k.dod || !d.yttre.visible || Math.hypot(k.x - o.x, k.z - o.z) > langd + 3) continue; for (const [n, fram, upp, radie, del] of BILD.klot) { const e = d.ben[n]; if (!e) continue; A.set(0, upp, fram).applyMatrix4(e.matrixWorld); const t = kulaMotDjur([[0, 0, radie]], A.x, A.y, A.z, 0, o.x, o.y, o.z, r.x, r.y, r.z, langd); if (t !== null && (!b || t < b.t)) b = { djur: k, t, del }; } }
    return b;
  }
  function traffad(k, dx = 0, dz = 0, h = null) {
    const ut = hjord.traffad(k, h ? h.del : 'kropp', k.x - dx * 20, k.z - dz * 20); if (!ut) return false; if (fx) fx.fx.spela('p12_blod', { huvud: false, pos: new THREE.Vector3(k.x, k.y + BILD.mitt[k.lage === 'ligger' ? 1 : 0], k.z), riktning: new THREE.Vector3(dx, 0.2, dz).normalize() }); hjord.small(k.x, k.z, 'traff'); return true;
  }
  function sprang(x, z) { if (!igang) return 0; let n = 0; for (const { k } of djur) { const ax = k.x - x, az = k.z - z, l = Math.hypot(ax, az); if (l < KOBILD.granat && !k.dod) { k.liv = 1; if (traffad(k, ax / (l || 1), az / (l || 1))) n++; } } return n; }
  function satt(nu) { igang = !!nu; grupp.visible = igang; if (!igang) for (const d of djur) flack.dolj(d.i); }
  function nollstall() { hjord.nollstall(); if (lat) lat.nollstall(); for (const d of djur) { d.mixer.stopAllAction(); d.nu = null; d.byte = -1; d.lut = d.rull = 0; } sist = null; }
  satt(igang); for (const d of djur) satt1(d, 0, 1e6, 1e6);
  return { art, lista: hjord.lista, grupp, djur, hjord, uppdatera, small: (x, z, sort) => { if (igang) hjord.small(x, z, sort); }, strale, traffad, sprang, satt, nollstall, tillstand: () => hjord.lista.map(k => `${k.id}${k.sort} ${k.lage} ${k.klipp} ${k.x.toFixed(1)}/${k.z.toFixed(1)}`) };
}
