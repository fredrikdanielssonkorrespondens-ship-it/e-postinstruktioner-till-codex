// Panorama 12 – effekter. Studions gemensamma effektmodul (delat/effekter_v2d.js) används OFÖRÄNDRAD; här läggs bara
// spelets egna effekter till som data (träff per material, handgranat) plus tre små egna saker: tryckvåg, hylsor och splitter.
import { skapaEffekterV2d } from './delat/effekter_v2d.js';
import { FX_V2 } from './delat/effekter_v2d_defs.js';
import { I } from './installningar.js';
import { skapaMynningseld } from './mynningseld.js';
import { skapaSparljus } from './sparljus.js';
import { hojd, normal as marknormal } from './mark.js';

const fm = (c, a) => [c[0], c[1], c[2], a];
const SKUM = [0.86, 0.9, 0.92], BETONG = [0.7, 0.69, 0.66], BRUN = [0.36, 0.28, 0.19], MORK = [0.2, 0.155, 0.11], DAMM = [0.62, 0.54, 0.42], STEN = [0.66, 0.64, 0.6], TRA = [0.74, 0.58, 0.36], SAND = [0.78, 0.68, 0.46], TEGEL = [0.62, 0.36, 0.27], TYG = [0.3, 0.31, 0.26];
// Byggbitar för kulträffar. Måtten är i verkliga meter och räknas om till modulens skala i valj() nedan.
const damm = (c, antal, s, fart = 1.3, liv = 0.6) => ({ grupp: 'rok', add: 0, antal, liv, fart, kon: 42, drag: 2.3, lyft: 0.2, vind: true, in: 0.03, storlek: [s * 0.45, s * 1.25], farg0: fm(c, 0.75), farg1: fm(c, 0) });      // bolmande dammpuff
const sprut = (c, antal, s, fart = 3) => ({ grupp: 'markdamm', add: 0, antal, liv: 0.5, fart, kon: 16, drag: 1.8, gravity: 4, rot0: -0.2, rotvar: 0.4, storlek: [s * 0.5, s * 1.3], farg0: fm(c, 0.9), farg1: fm(c, 0) });           // smal stråle rakt ut från ytan
const flis = (c, antal, fart, s = 0.18) => ({ grupp: 'klump', add: 0, antal, liv: 0.55, fart, kon: 38, gravity: 9.81, drag: 0.5, snurr: 6, storlek: [s, s * 0.7], farg0: fm(c, 1), farg1: fm(c, 0.3) });                          // flisor och smulor
const gnista = (antal, fart, liv = 0.16) => ({ grupp: 'gnista', add: 1, strak: true, antal, liv, fart, kon: 34, gravity: 9.81, drag: 1.1, storlek: [0.3, 0.08], farg0: [2.4, 1.85, 0.95, 1], farg1: [1.2, 0.4, 0.08, 0] });

// Färgen på dammet som hänger kvar (null = inget).
const MULL = [0.42, 0.3, 0.17], KVAR = { sten: [0.92, 0.84, 0.7], tak: [0.46, 0.23, 0.15], tra: null, metall: null, betong: [0.88, 0.84, 0.76], sand: [0.56, 0.44, 0.26], vatten: null, sack: [0.56, 0.44, 0.26], kropp: null };
// --- spelets egna effekter, som data i samma format som studions ---
FX_V2.effekter.p12_traff = {
  id: 'p12.traff_kula', handelse: () => 'traff.kula', budget: { max_partiklar: 14, draw_calls: 1 }, skala: () => 1, parametrar: ['material: jord|sten|betong|tra|metall|sack|sand|vatten|tak|kropp', 'pos', 'riktning (ytans normal)'],
  valj: (d) => {
    const L = (() => {
      switch (d.material) {
        case 'sten': return [damm(STEN, 4, 0.65, 1.9), flis(STEN, 4, 3.4), gnista(2, 5, 0.1)];                                  // stendamm, skärvor och en gnista
        case 'tak': return [damm(TEGEL, 3, 0.55, 1.7), flis(TEGEL, 4, 3)];                                                      // rött tegeldamm
        case 'tra': return [damm(TRA, 2, 0.35, 1.1, 0.4), flis(TRA, 5, 3.6, 0.16)];                                             // ljusa träflisor, lite damm
        case 'metall': return [gnista(8, 7), { grupp: 'stjarna', add: 1, antal: 1, liv: 0.06, fart: 0, kon: 0, storlek: [0.5, 0.75], farg0: [1.8, 1.5, 1.1, 1], farg1: [1.2, 0.6, 0.2, 0] }, damm([0.5, 0.5, 0.5], 1, 0.3, 0.6, 0.35)];   // gnistor och en blixt
        case 'betong': return [damm(BETONG, 5, 0.6, 2.0), flis(BETONG, 4, 3.2), gnista(1, 5, 0.1)];                              // ljusgrått damm och små flisor
        case 'sand': return [damm(SAND, 4, 0.6, 1.5, 0.75), { ...flis(SAND, 6, 2.6, 0.12), kon: 30, liv: 0.6 }];                 // en stråle sand och lite damm
        case 'vatten': return [                                                                                                // en smal pelare av droppar, och skum som breder ut sig på ytan
          { grupp: 'droppe', add: 0, antal: 9, liv: 0.75, fart: 5.2, kon: 9, gravity: 9.81, drag: 0.4, storlek: [0.42, 0.2], farg0: fm(SKUM, 0.9), farg1: fm(SKUM, 0.15) },
          { grupp: 'droppe', add: 0, antal: 6, liv: 0.5, fart: 2.6, kon: 42, gravity: 9.81, drag: 0.4, storlek: [0.24, 0.12], farg0: fm(SKUM, 0.8), farg1: fm(SKUM, 0.1) },
          { grupp: 'slinga', add: 0, antal: 1, liv: 1.1, fart: 0.1, kon: 80, mark: true, drag: 1, storlek: [0.35, 1.3], farg0: fm(SKUM, 0.55), farg1: fm(SKUM, 0) }];
        case 'sack': return [damm(SAND, 3, 0.55, 1.2, 0.7), { ...flis(SAND, 4, 1.4, 0.14), kon: 60, liv: 0.7 }];                // sand som rinner ut
        case 'kropp': return [{ ...damm(TYG, 1, 0.16, 0.7, 0.3), farg0: fm(TYG, 0.4) }];                                   // lite tygdamm. Blodet är en egen effekt (js/blod.js)
        default: return [damm(DAMM, 4, 0.7, 1.6), sprut(MORK, 2, 0.8, 3.2), flis(MORK, 3, 2.8, 0.2)];                           // jord: dammpuff och en stråle jord
      }
    })();
    if (d.kvar && KVAR[d.material] !== null) { const c = KVAR[d.material] || MULL; L.push({ ...damm(c, 5, 1.15, 2.7, 1.5), kon: 20, drag: 2.6, lyft: 0.28, farg0: fm(c, 0.95), farg1: fm(c.map(v => v * 1.25), 0) }, { ...damm(c, 3, 1.5, 0.9, 1.9), farg0: fm(c.map(v => v * 1.15), 0.7) }); }      // sett i siktet på långt håll: ett moln som hänger kvar
    const sk = Math.max(0.3, d.storlek || 1) / (FX_V2.storlek_skala || 1); for (const e of L) { e.storlek = e.storlek.map(v => v * sk); if (!e.add) e.liv *= 1.3; }
    return L;
  } };

FX_V2.effekter.p12_granat = {
  id: 'p12.handgranat', handelse: () => 'explosion', budget: { max_partiklar: 420, draw_calls: 1 }, skala: () => 1, parametrar: ['pos', 'underlag: jord|grus|sten|sand|vatten'],
  blixt: { typ: 'PointLight', liv_s: 0.12, intensitet: 190, radie_m: 28, farg: '#ffc27a' },
  // Alla mått här är i verkliga meter; de räknas om till modulens skala längst ner.
  valj: (d) => {
    const hard = d.underlag === 'grus' || d.underlag === 'sten', iVatten = d.underlag === 'vatten', iSand = d.underlag === 'sand';
    const jord = hard ? STEN : iVatten ? SKUM : iSand ? [0.56, 0.47, 0.32] : MORK, mull = hard ? [0.5, 0.47, 0.42] : iVatten ? [0.74, 0.8, 0.83] : iSand ? [0.62, 0.53, 0.37] : [0.27, 0.21, 0.15], dm = hard ? [0.74, 0.71, 0.65] : iVatten ? SKUM : iSand ? [0.8, 0.72, 0.55] : DAMM, brun = iVatten ? SKUM : iSand ? SAND : BRUN, k = Math.max(0.25, Math.min(1, (d.tak || 420) / 420));
    const A = n => Math.max(1, Math.round(n * k));
    const L = [
      { grupp: 'stjarna', add: 1, antal: 2, liv: 0.1, fart: 0, kon: 0, storlek: [9, 14], farg0: [2.4, 2.1, 1.6, 1], farg1: [1.4, 0.8, 0.3, 0] },                                            // blixten
      { grupp: 'eldklot', add: 1, antal: 3, liv: 0.17, fart: 0.8, kon: 60, spridning_m: 0.25, storlek: [4.4, 7.4], farg0: [2.2, 1.8, 1.3, 1], farg1: [1.1, 0.5, 0.2, 0] },                    // kort eldklot
      { grupp: 'explosion', add: 0, anim: true, antal: 1, liv: 1.1, fart: 0.6, kon: 5, lyft: 1.3, storlek: [4.6, 8.2], farg0: [1.1, 1.05, 1, 1], farg1: [0.85, 0.85, 0.85, 0.12] },       // eld som blir svart rök
      { grupp: 'markdamm', add: 0, antal: A(hard ? 6 : 9), liv: 1.5, fart: 7.5, kon: 30, gravity: 7, drag: 1.1, spridning_m: 0.5, rot0: -0.3, rotvar: 0.6, storlek: [1.7, 4.6], farg0: fm(mull, 0.95), farg1: fm(jord, 0) },   // jordfontän: höga smala pelare
      { grupp: 'rok', add: 0, antal: A(10), liv: 4.2, fart: 3.2, kon: 70, drag: 2.2, lyft: 0.35, vind: true, spridning_m: 1.0, in: 0.06, storlek: [1.9, 5.2], farg0: fm(dm, 0.78), farg1: fm(dm, 0) },                       // dammoln som bolmar ut
      { grupp: 'rok', add: 0, antal: A(14), liv: 1.9, fart: 11, kon: 88, mark: true, vid_mark: true, spridning_m: 0.5, drag: 3.0, vind: true, in: 0.08, storlek: [1.1, 3.6], farg0: fm(dm, 0.6), farg1: fm(dm, 0) },                  // dammring längs marken
      { grupp: 'klump', add: 0, antal: A(hard ? 18 : 28), liv: 1.9, fart: 13, kon: 48, gravity: 9.81, drag: 0.25, snurr: 5, storlek: [0.75, 0.55], farg0: fm(jord, 1), farg1: fm(jord, 0.7) },                               // jordklumpar / sten
      { grupp: 'klump', add: 0, antal: A(16), liv: 2.3, fart: 8, kon: 30, gravity: 9.81, drag: 0.35, snurr: 6, storlek: [0.4, 0.3], farg0: fm(jord, 1), farg1: fm(brun, 0.6) },
      { grupp: 'jordkast', add: 0, antal: A(hard ? 4 : 7), liv: 1.15, fart: 9.5, kon: 24, gravity: 9.81, drag: 0.6, storlek: [1.7, 3.6], farg0: fm(hard ? STEN : brun, 0.95), farg1: fm(hard ? STEN : brun, 0) },
      { grupp: 'gnista', add: 1, strak: true, antal: A(hard ? 24 : 16), liv: 0.26, fart: 38, kon: 80, gravity: 9.81, drag: 0.9, storlek: [0.6, 0.15], farg0: [2.3, 1.8, 1, 1], farg1: [1.2, 0.45, 0.1, 0] },                // splitter
      { grupp: 'slinga', add: 0, antal: A(6), liv: 8, fart: 1.3, kon: 40, drag: 0.7, lyft: 0.5, vind: true, spridning_m: 1.3, in: 0.1, storlek: [2.6, 8], farg0: [0.5, 0.47, 0.42, 0.42], farg1: [0.6, 0.58, 0.55, 0] },       // rök som ligger kvar
      { grupp: 'rok', add: 0, antal: A(4), liv: 6.5, fart: 1.2, kon: 30, drag: 0.6, lyft: 0.7, vind: true, spridning_m: 0.8, in: 0.1, storlek: [2.4, 7], farg0: [0.55, 0.53, 0.5, 0.42], farg1: [0.7, 0.69, 0.66, 0] },
      { grupp: 'brannmarke', ligg: true, add: 0, antal: 1, liv: 45, fart: 0, kon: 0, vid_mark: true, rotvar: 6.283, storlek: [3.4, 3.4], farg0: hard ? [0.13, 0.12, 0.11, 0.8] : iSand ? [0.16, 0.13, 0.1, 0.75] : [0.07, 0.06, 0.05, 0.9], farg1: [0.08, 0.07, 0.06, 0] }
    ].filter(e => !iVatten || !e.ligg);      // i vatten blir det ingen svart fläck
    const st = Math.max(0.3, d.storlek || 1), sk = st / (FX_V2.storlek_skala || 1); for (const e of L) e.storlek = e.storlek.map(v => v * (e.ligg ? st : sk));
    return L;
  } };

export function skapaEffekter(THREE, scen, kamera, renderer, atlas, kvalitet) {
  // Studions effektmodul räknar atlasens rutor uppifrån (som i bildfilen). Bilden får därför inte vändas vid inläsningen.
  atlas.colorSpace = THREE.SRGBColorSpace; atlas.flipY = false; atlas.needsUpdate = true;
  const mn = { x: 0, y: 1, z: 0 }, nv = new THREE.Vector3();
  const fx = skapaEffekterV2d(THREE, scen, { atlas, kamera, renderer, kvalitet: kvalitet === 'lag' ? 'lag' : kvalitet === 'hog' ? 'hog' : 'mellan', maxPartiklar: 700, ljus: true, markHojd: hojd,
    markNormal: (x, z) => { marknormal(x, z, mn); return nv.set(mn.x, mn.y, mn.z); }, markRutSteg: 2, markRutStart: [0, 0], markMax: 48 });
  const upp = new THREE.Vector3(0, 1, 0), tp = new THREE.Vector3(), tr = new THREE.Vector3();
  // --- tryckvåg: en ring längs marken och ett kort ljust skal ---
  const ringGeo = new THREE.RingGeometry(0.82, 1, 48, 1); ringGeo.rotateX(-Math.PI / 2);
  const vagor = []; for (let i = 0; i < 3; i++) { const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xfff1d6, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false, blending: THREE.AdditiveBlending })); const skal = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, fog: false, side: THREE.DoubleSide, toneMapped: false })); ring.visible = skal.visible = false; ring.renderOrder = skal.renderOrder = 6; scen.add(ring, skal); vagor.push({ ring, skal, t: 9 }); }
  function tryckvag(pos) { const v = vagor.reduce((a, b) => b.t > a.t ? b : a); v.t = 0; v.ring.position.set(pos.x, hojd(pos.x, pos.z) + 0.06, pos.z); v.skal.position.set(pos.x, hojd(pos.x, pos.z), pos.z); v.ring.visible = v.skal.visible = true; }
  // --- hylsor: små mässingsbitar som kastas ut åt höger ---
  const hylsGeo = new THREE.CylinderGeometry(0.006, 0.006, 0.062, 8), hylsMat = new THREE.MeshStandardMaterial({ color: 0xc9a24e, roughness: 0.35, metalness: 1, envMapIntensity: 1.2 });
  const hylsor = []; for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(hylsGeo, hylsMat); m.visible = false; m.frustumCulled = false; scen.add(m); hylsor.push({ m, v: new THREE.Vector3(), t: 9, s: new THREE.Vector3() }); }
  function hylsa(pos, hoger, uppat, fram) { const h = hylsor.reduce((a, b) => b.t > a.t ? b : a); h.t = 0; h.m.position.copy(pos); h.v.copy(hoger).multiplyScalar(2.3 + Math.random() * 0.8).addScaledVector(uppat, 1.9 + Math.random() * 0.6).addScaledVector(fram, -0.5 + Math.random()); h.s.set(Math.random() * 22, Math.random() * 22, Math.random() * 22); h.m.visible = true; }
  // ytan: spelet kopplar in en funktion som letar upp den riktiga ytan där kulan träffar och lägger ett skottmärke där (js/skottmarken.js).
  // Den svarar var dammet ska komma och vilken sorts damm det blir, eller null: då blir allt som kollisionen säger.
  let ytan = null; const synlig = { material: '', yta: '' };        // vad som syns där kulan tog: ljudet går efter det (en dörr i ett stenhus låter som trä)
  function traff(material, pos, normalV, anflyg) {
    let n = normalV || upp, p = pos; synlig.material = material; synlig.yta = '';
    if (ytan && I.skottmarkenPa) { const y = ytan(material, pos, n, anflyg); if (y) { p = y.pos; n = y.normal; synlig.yta = y.yta; if (y.fx) synlig.material = material = y.fx; } }
    if (!I.traffEffektPa) material = 'jord';
    const m = material === 'lov' ? null : material; if (!m) return synlig;
    tr.copy(n); if (anflyg) { const d = anflyg.dot(tr); tr.multiplyScalar(1.4).addScaledVector(anflyg, 0.5).addScaledVector(n, -d * 0.5).normalize(); }      // lite åt det håll kulan studsar
    const ppr = iSiktet(p), langt = ppr ? p.distanceTo(sikte.p) : 0;      // i siktet: lika många korn som på nära håll, och dammet hänger kvar så att man hinner se var skottet tog
    if (ppr) { const nara = langt * skarmU.value / renderer.getPixelRatio() / ppr; fx.sattTvingadLod(nara <= 60 ? 0 : nara <= 200 ? 1 : 2); }
    fx.spela('p12_traff', { material: m, pos: tp.copy(p).addScaledVector(n, 0.03), riktning: tr, storlek: I.traffStorlek, kvar: langt > 70 }); if (ppr) fx.sattTvingadLod(null); return synlig;
  }
  // Kikarsiktets bild ritas av en egen kamera med stark förstoring. Partiklarna är punkter vars storlek räknas i den stora bildens bildpunkter, så i
  // siktet blev damm, rök och flammor lika små som för blotta ögat, och man såg inte var ens egna skott tog. Medan siktets bild ritas gäller siktets mått.
  const sikte = { pa: false, ppr: 0, tan: 0, p: new THREE.Vector3(), r: new THREE.Vector3(), v: new THREE.Vector3() }, skarmU = fx.material.uniforms.skarm; let skarmFore = 0;
  function forSikte(kam, px) { sikte.tan = Math.tan(kam.fov * Math.PI / 360); skarmFore = skarmU.value; skarmU.value = px / (2 * sikte.tan); fx.material.uniformsNeedUpdate = true; spar.hojd(px); sikte.ppr = skarmU.value / renderer.getPixelRatio(); kam.getWorldPosition(sikte.p); kam.getWorldDirection(sikte.r); }
  function efterSikte(ritad) { sikte.pa = !!ritad; if (!skarmFore) return; skarmU.value = skarmFore; skarmFore = 0; fx.material.uniformsNeedUpdate = true; spar.hojd(0); }
  // Bildpunkter per radian där punkten p syns i siktets bild, eller 0 när den ligger utanför (då gäller den stora bilden).
  function iSiktet(p) { if (!sikte.pa) return 0; const l = sikte.v.copy(p).sub(sikte.p).dot(sikte.r); return l > 1 && sikte.v.lengthSq() - l * l < (l * sikte.tan * 1.15) ** 2 ? sikte.ppr : 0; }
  const eld = skapaMynningseld(THREE, fx, kamera, renderer, iSiktet), mynning = eld.mynning;      // js/mynningseld.js
  const spar = skapaSparljus(THREE, scen, renderer);      // js/sparljus.js: kulsprutornas lysande kulor
  function granat(pos, underlag) { FX_V2.effekter.p12_granat.budget.max_partiklar = I.granatMaxPartiklar; fx.spela('p12_granat', { pos, underlag, tak: I.granatMaxPartiklar, storlek: I.granatStorlek }); tryckvag(pos); }
  function uppdatera(dt) {
    fx.uppdatera(dt); eld.uppdatera(dt); spar.uppdatera(dt);
    for (const v of vagor) { if (v.t > 1) continue; v.t += dt; const a = v.t / 0.42; if (a >= 1) { v.ring.visible = v.skal.visible = false; v.t = 9; continue; } const r = 0.6 + 15 * (1 - Math.pow(1 - a, 2.2)); v.ring.scale.set(r, 1, r); v.ring.material.opacity = 0.5 * (1 - a) * (1 - a); const sa = v.t / 0.14; v.skal.visible = sa < 1; if (sa < 1) { const sr = 0.5 + 7 * sa; v.skal.scale.set(sr, sr * 0.75, sr); v.skal.material.opacity = 0.1 * (1 - sa); } }
    for (const h of hylsor) { if (h.t > 2) continue; h.t += dt; if (h.t > 1.2) { h.m.visible = false; h.t = 9; continue; } h.v.y -= 9.81 * dt; h.m.position.addScaledVector(h.v, dt); const g = hojd(h.m.position.x, h.m.position.z) + 0.01; if (h.m.position.y < g) { h.m.position.y = g; if (!h.landat) { h.landat = true; h.v.multiplyScalar(0.25); h.v.y = Math.abs(h.v.y) * 0.3; } else { h.v.set(0, 0, 0); h.s.set(0, 0, 0); } } else h.landat = h.landat && h.t > 0.05; h.m.rotation.x += h.s.x * dt; h.m.rotation.y += h.s.y * dt; h.m.rotation.z += h.s.z * dt; if (h.t < dt * 1.5) h.landat = false; }
  }
  return { fx, traff, mynning, forSikte, efterSikte, iSiktet, sparljus: spar.skjut, granat, tryckvag, hylsa, uppdatera, statistik: () => fx.statistik ? fx.statistik() : null, set ytan(f) { ytan = f; }, get ytan() { return ytan; } };
}
