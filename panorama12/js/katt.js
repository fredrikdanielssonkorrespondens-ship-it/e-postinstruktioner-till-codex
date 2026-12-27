// Panorama 12 – gårdskatten Minou (Fredriks modell från ChatGPT, mejl 26 december). En katt per bana, i en av byarna (KATTPLATSER i js/djurregler.js).
// Den sitter och tittar, går en bit, jamar ibland och springer undan när det smäller. Den kan träffas (Fredriks önskemål 27 december).
// Katten finns bara hos den som ser den: den skickas inte mellan telefonerna, precis som fåglarna.
// Modellen tittar mot +x och har tre rörelser: Idle (4 s), Walk (1 s på stället, 0,34 m/s) och Courtyard (8 s, går 2,04 m och jamar efter 3,55 s).
import { hojd, normal as marknormal } from './mark.js';
import { skapaBlobbskuggor } from './bana/ljus.js';
import { klona } from './faglar.js';
import { flyktvag, slumpare, slumpMellan, vridMot, riktningTillVinkel } from './fagelregler.js';
import { DJURTRAFF, KATT, KATTPLATSER, kulaMotDjur, fallgrad } from './djurregler.js';

const TOM = { djur: null, uppdatera() {}, small() {}, strale: () => null, traffad() {}, sprang: () => 0, satt() {}, nollstall() {}, tillstand: () => null };
export function skapaKatt(THREE, { scen, K, modell, bana, fro = 1945, pa = true, vid = () => {}, fx = null }) {
  const plats = KATTPLATSER[bana]; if (!plats || !modell) return TOM;
  const slump = slumpare(fro), yttre = new THREE.Group(), kropp = klona(modell.scene), mixer = new THREE.AnimationMixer(kropp), klipp = {}, nrm = { x: 0, y: 1, z: 0 }; kropp.rotation.y = Math.PI / 2; yttre.rotation.order = 'YXZ'; yttre.name = 'katt'; yttre.add(kropp); scen.add(yttre);
  kropp.traverse(o => { if (!o.isMesh) return; o.castShadow = false; o.receiveShadow = true; o.frustumCulled = false; o.userData.roll = 'rorlig'; for (const m of [].concat(o.material)) { m.envMapIntensity = 0.4; m.side = THREE.FrontSide; } });
  for (const k of modell.animations) klipp[k.name] = mixer.clipAction(k);
  const flack = skapaBlobbskuggor(THREE, 1, 0.45); scen.add(flack.mesh); let igang = !!pa, syns = false, tid = 0, jamad = -99, ovriga = null, rotV = 0;
  const fri = (x, z, r) => { const y = hojd(x, z); return !K.blockerad(x, z, r, y + 0.05, y + 0.6); }, hinder = (x, z, dx, dz, l) => !!K.strale(x, hojd(x, z) + 0.2, z, dx, 0, dz, l, 'ga', { mark: false });
  function hitta(cx, cz, radie) { for (let i = 0; i < 40; i++) { const a = slump() * 6.283, r = radie * Math.sqrt(slump()), x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r; if (fri(x, z, 0.45)) return { x, z }; } return { x: cx, z: cz }; }
  const hem = hitta(plats.x, plats.z, 2.5), f = { art: 'katt', x: hem.x, y: 0, z: hem.z, vinkel: slump() * 6.283, lage: 'vila', t: 3, mx: 0, mz: 0, nu: '', rull: 0, lyft: 0, sida: 1, koll: 0, x0: 0, z0: 0, mjauat: false }; const v0 = f.vinkel;
  function spela(namn, takt = 1, engang = false) { const a = klipp[namn]; if (!a) return; a.timeScale = takt; if (f.nu === namn && !engang) return; const forr = klipp[f.nu]; a.reset(); a.setLoop(engang ? THREE.LoopOnce : THREE.LoopRepeat, Infinity); a.clampWhenFinished = engang; if (forr && forr !== a) { forr.fadeOut(0.25); a.fadeIn(0.25); } a.play(); f.nu = namn; }
  function vila(t = slumpMellan(KATT.vila, slump)) { f.lage = 'vila'; f.t = t; spela('Idle'); }
  function valj() {
    if (slump() < KATT.jamar && tid - jamad > KATT.jamPaus) {      // hela klivet med jamandet, om vägen är fri framåt
      const hx = -Math.sin(f.vinkel), hz = -Math.cos(f.vinkel); if (!hinder(f.x, f.z, hx, hz, KATT.kliv + 0.6) && fri(f.x + hx * KATT.kliv, f.z + hz * KATT.kliv, 0.4)) { f.lage = 'jamar'; f.t = 0; f.x0 = f.x; f.z0 = f.z; f.mjauat = false; jamad = tid; spela('Courtyard', 1, true); return; }
    }
    const p = hitta(plats.x, plats.z, KATT.radie); f.mx = p.x; f.mz = p.z; f.lage = 'gar'; f.t = 26; spela('Walk');
  }
  function fly(x, z) {
    if (f.lage === 'dod') return; if (f.lage === 'jamar') { const u = Math.min(1, f.t / KATT.klivtid) * KATT.kliv; f.x = f.x0 - Math.sin(f.vinkel) * u; f.z = f.z0 - Math.cos(f.vinkel) * u; klipp.Courtyard.stop(); f.nu = ''; }
    const [dx, dz] = flyktvag(f.x, f.z, x, z, 0.8, slump); f.mx = f.x + dx * KATT.flykt; f.mz = f.z + dz * KATT.flykt; f.hx = x; f.hz = z; f.lage = 'flyr'; f.t = slumpMellan(KATT.flykttid, slump); f.koll = 0; spela('Walk', KATT.flykttakt);
  }
  function traffad(_, dx = 0, dz = 0) {
    if (f.lage === 'dod') return false; if (f.lage === 'jamar') { fly(f.x + 1, f.z); } const hx = Math.cos(f.vinkel), hz = -Math.sin(f.vinkel); f.lage = 'dod'; f.t = 0; f.sida = dx * hx + dz * hz > 0 ? -1 : 1; spela('Walk', 5); vid('traffad', { x: f.x, y: f.y, z: f.z, art: 'katt' });
    if (fx) fx.fx.spela('p12_blod', { huvud: false, pos: new THREE.Vector3(f.x, f.y + 0.2, f.z), riktning: new THREE.Vector3(dx, 0.2, dz).normalize() }); return true;
  }
  function strale(o, d, langd) { if (!igang || !syns || f.lage === 'dod') return null; const t = kulaMotDjur(DJURTRAFF.katt, f.x, f.y, f.z, f.vinkel, o.x, o.y, o.z, d.x, d.y, d.z, langd); return t === null ? null : { djur: f, t }; }
  function sprang(x, z) { if (!igang) return 0; const ax = f.x - x, az = f.z - z, l = Math.hypot(ax, az); return l < DJURTRAFF.granat && traffad(f, ax / (l || 1), az / (l || 1)) ? 1 : 0; }
  function small(x, z, sort = 'skott') { if (!igang || f.lage === 'dod') return; const d = Math.hypot(f.x - x, f.z - z); if (d < (sort === 'granat' ? KATT.granatInom : sort === 'traff' ? KATT.traffInom : KATT.skottInom)) fly(x, z); }
  function ror(dt, fart, vrid) {
    const mx = f.mx - f.x, mz = f.mz - f.z, l = Math.hypot(mx, mz); if (l < 0.15) return false; f.vinkel = vridMot(f.vinkel, riktningTillVinkel(mx / l, mz / l), vrid * dt); const hx = -Math.sin(f.vinkel), hz = -Math.cos(f.vinkel);
    if ((f.koll -= dt) <= 0) { f.koll = 0.12; if (hinder(f.x, f.z, hx, hz, 0.5 + fart * 0.25)) { if (f.lage === 'flyr') { const a = f.vinkel + (Math.hypot(f.x - hz * 3 - f.hx, f.z + hx * 3 - f.hz) >= Math.hypot(f.x + hz * 3 - f.hx, f.z - hx * 3 - f.hz) ? 1 : -1) * 1.5; f.mx = f.x - Math.sin(a) * 4; f.mz = f.z - Math.cos(a) * 4; if (hinder(f.x, f.z, -Math.sin(a), -Math.cos(a), 0.8)) return false; } else return false; } }
    const s = Math.min(l, fart * dt); if (hinder(f.x, f.z, hx, hz, 0.32)) return true; f.x += hx * s; f.z += hz * s; return true;
  }
  function uppdatera(dt, px, pz, andra = null) {
    if (!igang) return; dt = Math.min(dt, 0.1); tid += dt; ovriga = andra; const d = Math.hypot(f.x - px, f.z - pz), ny = d < KATT.synsInom + (syns ? KATT.marginal : 0); if (ny !== syns) { syns = ny; yttre.visible = syns; if (!syns) flack.dolj(0); }
    f.t += f.lage === 'jamar' || f.lage === 'dod' ? dt : -dt;
    if (f.lage !== 'dod' && f.lage !== 'flyr') { let n = d < KATT.narma ? [px, pz] : null; if (!n && ovriga) for (const s of ovriga) if (s && s.lever !== false && s.synlig !== false && Math.hypot(s.x - f.x, s.z - f.z) < KATT.narma) { n = [s.x, s.z]; break; } if (n) fly(n[0], n[1]); }
    let rx = f.x, rz = f.z;
    if (f.lage === 'vila') { if (f.t <= 0) valj(); }
    else if (f.lage === 'gar') { if (f.t <= 0 || !ror(dt, KATT.gafart, KATT.vrid)) vila(); rx = f.x; rz = f.z; }
    else if (f.lage === 'flyr') { if (f.t <= 0 || !ror(dt, KATT.flyktfart, KATT.vrid * 3)) vila(slumpMellan(KATT.lugnTid, slump)); rx = f.x; rz = f.z; }
    else if (f.lage === 'jamar') {      // rörelsen flyttar själva kroppen 2,04 m. När den är klar flyttas katten dit och nästa rörelse börjar där
      if (!f.mjauat && f.t >= KATT.mjau) { f.mjauat = true; vid('jamar', { x: f.x, y: f.y + 0.3, z: f.z }); }
      if (f.t >= KATT.klivtid) { f.x = f.x0 - Math.sin(f.vinkel) * KATT.kliv; f.z = f.z0 - Math.cos(f.vinkel) * KATT.kliv; klipp.Courtyard.stop(); f.nu = ''; vila(); } rx = f.x; rz = f.z;
    } else if (f.lage === 'dod') { const k = fallgrad(f.t); f.rull = f.sida * 1.5 * k; f.lyft = DJURTRAFF.liggHojd.katt * k; mixer.timeScale = f.t > DJURTRAFF.fall + DJURTRAFF.sprattel ? 0 : 1; }
    f.y = hojd(f.x, f.z) + f.lyft; if (!syns) return;
    mixer.update(dt); yttre.position.set(f.x, f.y, f.z); marknormal(f.x, f.z, nrm); const hx = -Math.sin(f.vinkel), hz = -Math.cos(f.vinkel), mal = Math.atan2(-(nrm.x * hx + nrm.z * hz), nrm.y); rotV += (mal - rotV) * Math.min(1, dt * 6); yttre.rotation.set(rotV, f.vinkel, f.rull);
    const u = f.lage === 'jamar' ? Math.min(1, f.t / KATT.klivtid) * KATT.kliv : 0; flack.satt(0, rx + hx * u, f.y - f.lyft, rz + hz * u, 0.3, 0.62, f.vinkel, nrm);
  }
  function nollstall() { mixer.stopAllAction(); mixer.timeScale = 1; f.nu = ''; f.x = hem.x; f.z = hem.z; f.vinkel = v0; f.rull = f.lyft = 0; jamad = -99; vila(3); }
  function satt(nu) { igang = !!nu; yttre.visible = igang && syns; if (!igang) flack.dolj(0); }
  yttre.visible = false; vila(3); satt(igang);
  return { djur: f, grupp: yttre, flack, uppdatera, small, strale, traffad, sprang, satt, nollstall, tillstand: () => ({ lage: f.lage, x: +f.x.toFixed(2), y: +f.y.toFixed(2), z: +f.z.toFixed(2), syns, rorelse: f.nu, t: +f.t.toFixed(2) }) };
}
