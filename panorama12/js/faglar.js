// Panorama 12 – fåglar som blir skrämda (Fredriks kommentar 43 från telefonprovet).
// Kråkor sitter på marken och lyfter när det smäller nära eller när någon kommer gående. Höns och en tupp går och pickar på bygatan och springer undan.
// Reglerna (avstånd, farter, platser) står i js/fagelregler.js och provas i tester/faglar.test.mjs. Modellerna är fria (CC0), se KALLOR.md.
// Fåglarna finns bara hos den som ser dem: de skickas inte mellan telefonerna i en duell.
import { hojd, normal as marknormal, stegunderlag } from './mark.js';
import { skapaBlobbskuggor } from './bana/ljus.js';
import { FX_V2 } from './delat/effekter_v2d_defs.js';
import { DJURTRAFF, kulaMotDjur, fallgrad } from './djurregler.js';
import { FAGLAR, FAGELPLATSER, skramsAv, flyktvag, flygfart, vingtakt, arBorta, inflygning, valjSynliga, vridMot, riktningTillVinkel, slumpare, slumpMellan, stegInom } from './fagelregler.js';

// En egen kopia av en modell med skelett. (Three.js egen clone låter kopiorna dela skelett, och då rör sig alla likadant.)
export function klona(kalla) {
  const kopia = kalla.clone(true), a = [], b = [], till = new Map(); kalla.traverse(o => a.push(o)); kopia.traverse(o => b.push(o));
  for (let i = 0; i < a.length; i++) till.set(a[i], b[i]);
  for (let i = 0; i < a.length; i++) { const o = a[i], k = b[i]; if (!o.isSkinnedMesh) continue; k.skeleton = o.skeleton.clone(); k.skeleton.bones = o.skeleton.bones.map(ben => till.get(ben)); k.bindMatrix.copy(o.bindMatrix); k.bind(k.skeleton, k.bindMatrix); }
  return kopia;
}
// Fjädrar som yr när en fågel blir träffad: några ljusa dun som bromsas i luften och singlar ner.
const DUN = { kraka: [0.09, 0.09, 0.1], hona: [0.72, 0.5, 0.32], tupp: [0.62, 0.3, 0.14] };
FX_V2.effekter.p12_fjadrar = {
  id: 'p12.fjadrar', handelse: () => 'traff.kula', budget: { max_partiklar: 22, draw_calls: 1 }, skala: () => 1, parametrar: ['art', 'pos', 'riktning'],
  valj: d => {
    const c = DUN[d.art] || DUN.hona, L = [
      { grupp: 'klump', add: 0, antal: 11, liv: 1.9, fart: 2.1, kon: 62, gravity: 1.1, drag: 3.2, snurr: 5, vind: true, storlek: [0.05, 0.045], farg0: [...c, 1], farg1: [...c, 0.5] },
      { grupp: 'rok', add: 0, antal: 2, liv: 0.45, fart: 0.8, kon: 50, drag: 3.5, vind: true, in: 0.02, storlek: [0.1, 0.32], farg0: [...c, 0.45], farg1: [...c, 0] }];
    const sk = 1 / (FX_V2.storlek_skala || 1); for (const e of L) e.storlek = e.storlek.map(v => v * sk); return L;
  } };
const TOM = { antal: 0, lista: [], grupp: null, flackar: null, uppdatera() {}, small() {}, strale: () => null, traffad() {}, sprang: () => 0, satt() {}, nollstall() {}, tillstand: () => [] };
const MATT = { kraka: [0.36, 0.24], hona: [0.3, 0.24], tupp: [0.36, 0.26] };   // skuggfläckens bredd och längd i meter

// modeller = { kraka, hona, tupp } som GLTFLoader ger dem (scene och animations). bana = banans namn i FAGELPLATSER. K = banans kollision.
// vid(typ, d) anropas när något hörs: 'lyfter' (en flock kråkor, d = { x, y, z, antal }) och 'kackel' (skrämda höns, d = { x, y, z }).
export function skapaFaglar(THREE, { scen, K, modeller, bana, fro = 1944, pa = true, vid = () => {}, fx = null }) {
  const platser = FAGELPLATSER[bana] || []; if (!platser.length || !modeller || !modeller.kraka || !modeller.hona || !modeller.tupp) return TOM;
  const slump = slumpare(fro), grupp = new THREE.Group(), lista = [], flockar = [], nrm = { x: 0, y: 1, z: 0 }; grupp.name = 'faglar'; scen.add(grupp);
  let tid = 0, valT = 0, naraT = 0, igang = !!pa, ovriga = null;
  // Fjädrarna speglar himlen lika lite som soldater och natur gör. Kopiorna delar material med modellen, så det räcker att sätta det här.
  for (const art of ['kraka', 'hona', 'tupp']) modeller[art].scene.traverse(o => { if (o.isMesh && o.material) for (const m of [].concat(o.material)) m.envMapIntensity = FAGLAR.spegling[art]; });

  // Är fläcken fri från sådant man inte kan gå igenom (murar, hus, stammar) inom r meter?
  const fri = (x, z, r) => { const y = hojd(x, z); return !K.blockerad(x, z, r, y + 0.05, y + 0.5); };
  const hinder = (x, z, dx, dz, langd) => !!K.strale(x, hojd(x, z) + 0.12, z, dx, 0, dz, langd, 'ga', { mark: false });
  // En fri fläck inom radien från (cx, cz), helst inte i gräs (där står tuvor som gömmer en liten fågel).
  function hittaPlats(cx, cz, radie, undvik = []) {
    let reserv = null;
    for (let i = 0; i < 40; i++) {
      const a = slump() * Math.PI * 2, r = radie * Math.sqrt(slump()), x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r;
      if (!fri(x, z, 0.3) || undvik.some(u => Math.hypot(u.x - x, u.z - z) < 0.7)) continue;
      if (stegunderlag(x, z) !== 'gras') return { x, z }; if (!reserv) reserv = { x, z };
    }
    return reserv || { x: cx, z: cz };
  }
  function nyFagel(art, flock, plats) {
    const m = modeller[art], rot = klona(m.scene), mixer = new THREE.AnimationMixer(rot), klipp = {};
    rot.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; o.userData.roll = 'rorlig'; } }); rot.rotation.order = 'YXZ'; rot.name = 'fagel_' + art; rot.visible = false;
    for (const k of m.animations) { klipp[k.name] = mixer.clipAction(k); klipp[k.name].pose = k.duration < 0.02; }
    const f = { art, flock, rot, mixer, klipp, nu: '', x: plats.x, z: plats.z, y: hojd(plats.x, plats.z), hx: plats.x, hz: plats.z, vinkel: slump() * Math.PI * 2, lutning: 0, rull: 0, lyft: 0,
      lage: art === 'kraka' ? 'sitter' : 'sta', t: 1 + slump() * 6, ror: null, luft: 0, toppfart: 9, fas: 0, bortX: 0, bortZ: 1, mx: plats.x, mz: plats.z, hotX: 0, hotZ: 0, koll: 0, fas2: 0, varv: 0, v0: 0 };
    f.v0 = f.vinkel; grupp.add(rot); lista.push(f); flock.faglar.push(f); spela(f, 'sta'); return f;
  }
  // Byter rörelse med en kort övertoning. En rörelse utan längd (en ren pose) spelas en gång och hålls kvar.
  function spela(f, namn, takt = 1, engang = false) {
    const a = f.klipp[namn]; if (!a) return; a.timeScale = takt; if (f.nu === namn) return;
    const forr = f.klipp[f.nu], en = engang || a.pose; a.reset(); a.setLoop(en ? THREE.LoopOnce : THREE.LoopRepeat, Infinity); a.clampWhenFinished = en;
    if (forr) { forr.fadeOut(0.15); a.fadeIn(0.15); } a.play(); f.nu = namn;
  }
  for (const p of platser) {
    const flock = { sort: p.sort, x: p.x, z: p.z, radie: p.radie ?? FAGLAR.hemRadie, faglar: [], hot: { x: p.x, z: p.z }, senast: -99 }; flockar.push(flock);
    const lagg = (art, radie) => nyFagel(art, flock, hittaPlats(p.x, p.z, radie, flock.faglar));
    if (p.sort === 'krakor') for (let i = 0; i < p.antal; i++) lagg('kraka', Math.min(2.2, flock.radie));
    else { for (let i = 0; i < p.honor; i++) lagg('hona', Math.min(2.5, flock.radie)); for (let i = 0; i < p.tupp; i++) lagg('tupp', Math.min(2.5, flock.radie)); }
  }
  const flackar = skapaBlobbskuggor(THREE, lista.length, FAGLAR.flack); grupp.add(flackar.mesh);
  const avst = lista.map(() => Infinity), luft = lista.map(() => false); let syns = lista.map(() => false);
  // Avståndet från (x, z) till den närmaste som går på banan: spelaren (px, pz) eller en soldat
  const gar = s => s && s.lever !== false && s.synlig !== false;
  const narmastGaende = (x, z, px, pz) => { let d = Math.hypot(px - x, pz - z); if (ovriga) for (const s of ovriga) if (gar(s)) d = Math.min(d, Math.hypot(s.x - x, s.z - z)); return d; };

  // ---------- träffade fåglar ----------
  // En träffad fågel ramlar på sidan, sprattlar till och ligger kvar tills omgången börjar om. En kråka i luften störtar först.
  function dod(f, dt) {
    f.t += dt; const mark = hojd(f.x, f.z);
    if (f.luften) {
      f.fallfart += DJURTRAFF.tyngd * dt; f.x += f.vx * dt; f.z += f.vz * dt; f.y -= f.fallfart * dt; f.lutning += 5 * dt; f.rull += 7 * dt; f.klipp.flyg.timeScale = Math.max(0, f.klipp.flyg.timeScale - dt * 6);
      if (f.y <= hojd(f.x, f.z) + 0.05) { f.luften = false; f.t = DJURTRAFF.fall * 0.7; f.lutning = 0; f.lyft = 0; f.mixer.timeScale = 0; vid('faller', { x: f.x, y: f.y, z: f.z, art: f.art }); } return;
    }
    const k = fallgrad(f.t); f.rull = f.sida * 1.5 * k; f.lutning = 0; f.lyft = DJURTRAFF.liggHojd[f.art] * k; f.y = mark + f.lyft; f.mixer.timeScale = f.t > DJURTRAFF.fall + DJURTRAFF.sprattel ? 0 : 1;
  }
  function traffad(f, dx = 0, dz = 0) {
    if (f.lage === 'dod' || f.lage === 'borta') return false; const flog = f.lage === 'flyger' || f.lage === 'landar', hx = Math.cos(f.vinkel), hz = -Math.sin(f.vinkel);
    f.lage = 'dod'; f.t = 0; f.ror = null; f.luften = flog; f.fallfart = 0; f.vx = -Math.sin(f.vinkel) * (flog ? 4 : 0) + dx; f.vz = -Math.cos(f.vinkel) * (flog ? 4 : 0) + dz; f.sida = dx * hx + dz * hz > 0 ? -1 : 1;      // faller bort från den som sköt
    if (!flog) { if (f.klipp.gar) spela(f, 'gar', 6); else spela(f, 'sta'); }
    if (fx) fx.fx.spela('p12_fjadrar', { art: f.art, pos: nyPos.set(f.x, f.y + 0.16, f.z), riktning: nyRikt.set(dx * 0.6, 0.7, dz * 0.6).normalize() }); vid('traffad', { x: f.x, y: f.y, z: f.z, art: f.art }); return true;
  }
  const nyPos = new THREE.Vector3(), nyRikt = new THREE.Vector3();
  // Första fågeln längs en kulbana: { djur, t } eller null. o = där kulan börjar, d = riktningen (enhetsvektor).
  function strale(o, d, langd) {
    if (!igang) return null; let b = null;
    for (let i = 0; i < lista.length; i++) { const f = lista[i]; if (!syns[i] || f.lage === 'dod' || f.lage === 'borta') continue; const t = kulaMotDjur(DJURTRAFF[f.lage === 'flyger' || f.lage === 'landar' ? 'kraka_flyger' : f.art], f.x, f.y, f.z, f.vinkel, o.x, o.y, o.z, d.x, d.y, d.z, b ? b.t : langd); if (t !== null) b = { djur: f, t }; }
    return b;
  }
  function sprang(x, z) { if (!igang) return 0; let n = 0; for (const f of lista) if (f.lage !== 'flyger' && f.lage !== 'landar') { const ax = f.x - x, az = f.z - z, l = Math.hypot(ax, az); if (l < DJURTRAFF.granat && traffad(f, ax / (l || 1), az / (l || 1))) n++; } return n; }

  // ---------- kråkor ----------
  function lyft(f) {
    const [dx, dz] = flyktvag(f.x, f.z, f.flock.hot.x, f.flock.hot.z, FAGLAR.spridning, slump);
    f.vinkel = riktningTillVinkel(dx, dz); f.bortX = dx; f.bortZ = dz; f.toppfart = slumpMellan(FAGLAR.flygfart, slump); f.luft = 0; f.fas = slump() * 6.283; f.ror = null; f.lyft = 0; f.lage = 'flyger'; spela(f, 'flyg', vingtakt(0));
  }
  function kraka(f, dt, px, pz) {
    if (f.lage === 'sitter') {
      if (f.ror) {
        const r = f.ror; r.t += dt; const k = Math.min(1, r.t / r.tid), mjuk = k * k * (3 - 2 * k);
        if (r.hopp) { f.x = r.x0 + (r.x1 - r.x0) * k; f.z = r.z0 + (r.z1 - r.z0) * k; f.lyft = Math.sin(k * Math.PI) * 0.07; } else f.vinkel = r.v0 + (r.v1 - r.v0) * mjuk;
        if (k >= 1) { f.ror = null; f.lyft = 0; }
      } else if ((f.t -= dt) <= 0) {
        f.t = slumpMellan(FAGLAR.hopp, slump);
        if (slump() < 0.4) {       // ett litet hopp framåt, om det är fritt och inte för långt hemifrån
          const l = 0.25 + slump() * 0.25, x1 = f.x - Math.sin(f.vinkel) * l, z1 = f.z - Math.cos(f.vinkel) * l;
          if (Math.hypot(x1 - f.flock.x, z1 - f.flock.z) < f.flock.radie && fri(x1, z1, 0.25)) f.ror = { hopp: true, t: 0, tid: 0.26, x0: f.x, z0: f.z, x1, z1 };
          else f.ror = { t: 0, tid: 0.3, v0: f.vinkel, v1: f.vinkel + Math.PI * (0.6 + slump() * 0.5) };
        } else f.ror = { t: 0, tid: 0.22 + slump() * 0.2, v0: f.vinkel, v1: f.vinkel + (slump() < 0.5 ? -1 : 1) * (0.4 + slump()) };
      }
      f.y = hojd(f.x, f.z) + f.lyft; f.lutning = 0; f.rull = 0;
    } else if (f.lage === 'vantar') { if ((f.t -= dt) <= 0) lyft(f); }
    else if (f.lage === 'flyger') {
      f.luft += dt; const [fram, upp] = flygfart(f.luft, f.toppfart), sving = Math.sin(f.luft * 0.9 + f.fas) * 0.22;
      f.vinkel += sving * dt; f.x -= Math.sin(f.vinkel) * fram * dt; f.z -= Math.cos(f.vinkel) * fram * dt; f.y += upp * dt;
      f.lutning += (Math.atan2(upp, fram) * 0.8 - f.lutning) * Math.min(1, dt * 4); f.rull += (-sving * 1.2 - f.rull) * Math.min(1, dt * 3); f.klipp.flyg.timeScale = vingtakt(f.luft);
      if (arBorta(Math.hypot(f.x - f.hx, f.z - f.hz), f.luft)) { f.lage = 'borta'; f.t = slumpMellan(FAGLAR.ater, slump); }
    } else if (f.lage === 'borta') {
      if ((f.t -= dt) <= 0 && narmastGaende(f.hx, f.hz, px, pz) > FAGLAR.aterFritt && tid - f.flock.senast > 20) {
        f.x = f.hx + f.bortX * FAGLAR.aterFran; f.z = f.hz + f.bortZ * FAGLAR.aterFran; f.y = hojd(f.x, f.z) + FAGLAR.aterHojd; f.vinkel = riktningTillVinkel(-f.bortX, -f.bortZ); f.lutning = 0; f.rull = 0; f.lage = 'landar'; f.nu = ''; spela(f, 'flyg', FAGLAR.vingtakt[1]);
      }
    } else if (f.lage === 'landar') {
      const mx = f.hx - f.x, mz = f.hz - f.z, kvar = Math.hypot(mx, mz), [fart, h] = inflygning(kvar);
      if (kvar < 0.3 || Math.hypot(px - f.hx, pz - f.hz) < 4) {       // framme (eller någon står där: då sätter den sig ändå, och lyfter igen av närheten)
        f.x = f.hx; f.z = f.hz; f.y = hojd(f.x, f.z); f.lutning = 0; f.rull = 0; f.lage = 'sitter'; f.t = slumpMellan(FAGLAR.hopp, slump); spela(f, 'sta');
      } else {
        f.vinkel = vridMot(f.vinkel, riktningTillVinkel(mx / kvar, mz / kvar), 2.5 * dt); const steg = Math.min(kvar, fart * dt);
        f.x += mx / kvar * steg; f.z += mz / kvar * steg; const mal = hojd(f.x, f.z) + h; f.y += (mal - f.y) * Math.min(1, dt * 3);
        f.lutning += ((kvar < 6 ? 0.35 : -0.12) - f.lutning) * Math.min(1, dt * 3); f.klipp.flyg.timeScale = kvar < 8 ? FAGLAR.vingtakt[0] : FAGLAR.vingtakt[1] * 0.8;
      }
    }
  }
  function skramKrakor(flock, x, z) {
    flock.hot.x = x; flock.hot.z = z; let droj = 0, antal = 0, forst = null;
    for (const f of flock.faglar) {
      if (f.lage === 'sitter') { f.lage = 'vantar'; f.t = droj; droj += slump() * FAGLAR.lyftDroj; f.ror = null; f.lyft = 0; antal++; forst = forst || f; }
      else if (f.lage === 'landar') { const [dx, dz] = flyktvag(f.x, f.z, x, z, FAGLAR.spridning, slump); f.vinkel = riktningTillVinkel(dx, dz); f.bortX = dx; f.bortZ = dz; f.luft = FAGLAR.farttid; f.lage = 'flyger'; }
    }
    if (antal) vid('lyfter', { x: forst.x, y: forst.y, z: forst.z, antal });
  }

  // ---------- höns och tupp ----------
  function tillStilla(f, tid2) { f.lage = 'sta'; f.t = tid2; spela(f, 'sta'); }
  function nyttMal(f, radie) { const p = hittaPlats(f.flock.x, f.flock.z, radie); f.mx = p.x; f.mz = p.z; }
  function valjNytt(f) {
    const s = slump();
    if (s < 0.45) { nyttMal(f, f.flock.radie); f.lage = 'gar'; f.t = 12; spela(f, 'gar', FAGLAR.gatakt[f.art]); }
    else if (s < 0.8) { f.lage = 'picka'; f.varv = 2 + Math.floor(slump() * 4); if (f.klipp.picka_borja) { f.fas2 = 0; f.t = f.klipp.picka_borja.getClip().duration; spela(f, 'picka_borja', 1, true); } else { f.fas2 = 1; f.t = f.varv * f.klipp.picka.getClip().duration; spela(f, 'picka'); } }
    else tillStilla(f, 1.5 + slump() * 4);
  }
  function springUndan(f, x, z, lage) {
    const [dx, dz] = flyktvag(f.x, f.z, x, z, 0.7, slump), langd = lage === 'undan' ? 1.6 : 6; let mx = f.x + dx * langd, mz = f.z + dz * langd;
    const cx = f.flock.x, cz = f.flock.z, d = Math.hypot(mx - cx, mz - cz); if (d > FAGLAR.flyktRadie) { mx = cx + (mx - cx) / d * FAGLAR.flyktRadie; mz = cz + (mz - cz) / d * FAGLAR.flyktRadie; }
    f.mx = mx; f.mz = mz; f.hotX = x; f.hotZ = z; f.lage = lage; f.t = slumpMellan(lage === 'undan' ? FAGLAR.undanTid : FAGLAR.springTid, slump); f.koll = 0; spela(f, 'gar', FAGLAR.springtakt[f.art]);
  }
  function hons(f, dt) {
    f.t -= dt;
    if (f.lage === 'sta') { if (f.t <= 0) valjNytt(f); }
    else if (f.lage === 'picka') {
      if (f.t <= 0) {
        if (f.fas2 === 0) { f.fas2 = 1; f.t = f.varv * f.klipp.picka.getClip().duration; spela(f, 'picka'); }
        else if (f.fas2 === 1 && f.klipp.picka_sluta) { f.fas2 = 2; f.t = f.klipp.picka_sluta.getClip().duration; spela(f, 'picka_sluta', 1, true); }
        else tillStilla(f, 0.6 + slump() * 2.5);
      }
    } else {       // gar, hem, springer, undan: mot målet
      const fort = f.lage === 'springer' || f.lage === 'undan', fart = fort ? FAGLAR.springfart[f.art] : FAGLAR.gafart[f.art], mx = f.mx - f.x, mz = f.mz - f.z, l = Math.hypot(mx, mz);
      if (l < 0.12 || f.t <= 0) {
        if (Math.hypot(f.x - f.flock.x, f.z - f.flock.z) > f.flock.radie) { nyttMal(f, f.flock.radie * 0.7); f.lage = 'hem'; f.t = 60; spela(f, 'gar', FAGLAR.gatakt[f.art]); } else tillStilla(f, fort ? 0.4 + slump() : 1 + slump() * 3);
        return;
      }
      f.vinkel = vridMot(f.vinkel, riktningTillVinkel(mx / l, mz / l), FAGLAR.vrid * (fort ? 2.5 : 1) * dt);
      const fx = -Math.sin(f.vinkel), fz = -Math.cos(f.vinkel), steg = Math.min(l, fart * dt);
      if ((f.koll -= dt) <= 0) { f.koll = 0.2; if (hinder(f.x, f.z, fx, fz, 0.3 + fart * 0.25)) { if (fort) { const s = Math.hypot(f.x - fz * 3 - f.hotX, f.z + fx * 3 - f.hotZ) >= Math.hypot(f.x + fz * 3 - f.hotX, f.z - fx * 3 - f.hotZ) ? 1 : -1; f.mx = f.x - fz * 3 * s; f.mz = f.z + fx * 3 * s; } else nyttMal(f, f.flock.radie); return; } }
      f.x += fx * steg; f.z += fz * steg; f.y = hojd(f.x, f.z);
    }
  }
  function skramHons(flock, x, z) { let n = 0; for (const f of flock.faglar) { if (f.lage === 'dod') continue; if (f.lage !== 'springer') n++; springUndan(f, x, z, 'springer'); } if (n) vid('kackel', { x: flock.x, y: hojd(flock.x, flock.z), z: flock.z }); }

  // ---------- gemensamt ----------
  function skram(flock, x, z) { flock.senast = tid; if (flock.sort === 'krakor') skramKrakor(flock, x, z); else skramHons(flock, x, z); }
  // Något smäller: sort = 'skott' (någon skjuter), 'traff' (en kula slår ner) eller 'granat'. Hela flocken blir skrämd om den närmaste fågeln är nära nog.
  function small(x, z, sort = 'skott') {
    if (!igang) return;
    for (const flock of flockar) { let narmast = Infinity, art = 'kraka'; for (const f of flock.faglar) { if (f.lage === 'borta' || f.lage === 'dod') continue; const d = Math.hypot(f.x - x, f.z - z); if (d < narmast) { narmast = d; art = f.art; } } if (skramsAv(narmast, sort, art)) skram(flock, x, z); }
  }
  function placera(f, i) {
    f.rot.position.set(f.x, f.y, f.z); f.rot.rotation.set(f.lutning, f.vinkel, f.rull);
    if (f.lage === 'flyger' || f.lage === 'landar' || f.lage === 'borta' || f.luften) flackar.dolj(i); else { const m = MATT[f.art]; flackar.satt(i, f.x, f.y - f.lyft, f.z, m[0], m[1], f.vinkel, marknormal(f.x, f.z, nrm)); }
  }
  // Någon som går kommer nära (x, z): kråkorna lyfter, hönsen går undan.
  const senastPlats = new Map();    // var var och en gick vid förra kollen: ger farten, så att den som kryper inte skrämmer kråkorna
  function fartAv(vem, x, z) { const f = senastPlats.get(vem); senastPlats.set(vem, { x, z, t: tid }); if (!f || tid - f.t > 1 || tid <= f.t) return 0; const v = Math.hypot(x - f.x, z - f.z) / (tid - f.t); return v > 12 ? 0 : v; }
  function nara(x, z, vem) {
    const inom = stegInom(fartAv(vem, x, z));
    for (const flock of flockar) for (const f of flock.faglar) {
      const d = Math.hypot(f.x - x, f.z - z); if (f.art === 'kraka' ? d >= inom : !skramsAv(d, 'steg', f.art)) continue;
      if (f.art === 'kraka') { if (f.lage === 'sitter') { skram(flock, x, z); break; } } else if (f.lage === 'sta' || f.lage === 'gar' || f.lage === 'picka' || f.lage === 'hem') springUndan(f, x, z, 'undan');
    }
  }
  // px, pz = spelarens plats. andra = de övriga som går på banan (soldater): en lista med { x, z }. Den som har lever === false eller
  // synlig === false räknas inte. Fåglarna skräms av dem som av spelaren, så en flock som lyfter visar att någon rör sig där. Anropas varje bildruta.
  function uppdatera(dt, px, pz, andra = null) {
    if (!igang) return; dt = Math.min(dt, 0.1); tid += dt; ovriga = andra;
    if ((valT -= dt) <= 0) {
      valT = 0.4; for (let i = 0; i < lista.length; i++) { const f = lista[i]; avst[i] = f.lage === 'borta' ? Infinity : Math.hypot(f.x - px, f.z - pz); luft[i] = f.lage === 'flyger' || f.lage === 'landar'; }
      const v = valjSynliga(avst, syns, luft); for (let i = 0; i < lista.length; i++) if (v[i] !== syns[i]) { lista[i].rot.visible = v[i]; if (!v[i]) flackar.dolj(i); } syns = v;
    }
    if ((naraT -= dt) <= 0) { naraT = 0.25; nara(px, pz, 'jag'); if (andra) for (const s of andra) if (gar(s)) nara(s.x, s.z, s); }
    for (let i = 0; i < lista.length; i++) { const f = lista[i]; if (f.lage === 'dod') dod(f, dt); else if (f.art === 'kraka') kraka(f, dt, px, pz); else hons(f, dt); if (syns[i]) { f.mixer.update(dt); placera(f, i); } }
  }
  function nollstall() {
    for (let i = 0; i < lista.length; i++) { const f = lista[i]; f.x = f.hx; f.z = f.hz; f.y = hojd(f.x, f.z); f.lutning = 0; f.rull = 0; f.lyft = 0; f.ror = null; f.vinkel = f.v0; f.nu = ''; f.luften = false; f.mixer.timeScale = 1; f.mixer.stopAllAction(); f.lage = f.art === 'kraka' ? 'sitter' : 'sta'; f.t = 1 + slump() * 5; spela(f, 'sta'); }
    for (const flock of flockar) flock.senast = -99; valT = 0; senastPlats.clear();
  }
  function satt(nu) { igang = !!nu; grupp.visible = igang; }
  satt(igang);
  return { antal: lista.length, lista, flockar, grupp, flackar, uppdatera, small, strale, traffad, sprang, satt, nollstall,
    tillstand: () => lista.map((f, i) => ({ art: f.art, lage: f.lage, x: +f.x.toFixed(2), y: +f.y.toFixed(2), z: +f.z.toFixed(2), syns: !!syns[i], rorelse: f.nu })) };
}
