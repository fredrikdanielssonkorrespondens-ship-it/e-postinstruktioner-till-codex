// Panorama 12 – kulsprutepaketet: skytt och laddare som ligger bakom sin MG 42 (Fredriks leverans "MG42 Duo", ChatGPT, 26 december).
// Fredrik 27 december: "Rättigheterna är okej så använd det som jag gjort".
//
// Två delar. skapaKspgrupp är hjärnan (ren räkning, samma yta som grupperna i js/grupp.js och js/fonster.js).
// skapaKspfigur är bilden: två vanliga soldater ligger kvar i js/soldat.js och äger sikt, hälsa, skott och träffar, men de ritas som
// Fredriks figurer så länge de ligger vid kulsprutan (s.skal). Faller en av dem syns hans vanliga kropp i stället, och laddaren tar sitt gevär och går.
//
// Bara i ensamspelet: i spelet för två räknar varje telefon inte ut samma grupper än.
const hyp = Math.hypot, vinkel = v => Math.atan2(Math.sin(v), Math.cos(v)), mellan = ([a, b], k) => a + (b - a) * k, lever = s => s.lever && s.synlig !== false;
// Platserna: x, z = skyttens huvud, riktning = dit pipan pekar, och vad de vaktar.
// Fredrik 27 december: "Kulspruteskytten kan inte bara ligga var som helst vi måste hitta nånting som den vaktar och bevakar".
// Därför ligger paret alltid vid något som är värt att hålla, med pipan längs vägen dit. Uträknat på banorna: fri sikt längs vägen, plan mark, aldrig på vägen.
export const KSPPLATSER = {
  falt: [[-13.3, -38, 3.13, 'stenbron'], [-4, -79, -2.99, 'infarten till norra byn']],
  byn: [[5, -50, -2.95, 'vägspärren'], [-8, -33, 3.01, 'torget och kyrkan']],
  prick: [[3.1, -126, -3.06, 'infarten till norra byn'], [-7, -7, 3.05, 'vägskälet']],
  husbro: []      // kulsprutorna står i värnen vid basen på höjden (typ 'glugg' i skyddsplatser.json)
};
export const KSPVAL = {
  sektor: 0.75,            // så långt åt sidan från pipans grundriktning som paret kan vrida sig (radianer)
  vrid: 0.9,               // så fort de vrider sig (radianer i sekunden): man hinner springa ur vägen
  linje: 0.07,             // skyttens pipa måste peka så här nära målet innan han får skjuta
  langst: 170, nara: 9,    // skjuter högst så långt, och reser sig ur sin plats om någon är så nära utanför sektorn
  skott: [10, 26], vila: [1.6, 3.6], magasin: 120, ladda: 6,      // skott per gång, sekunder mellan gångerna, ny låda
  tryckt: [2.2, 4.2]       // så länge trycker de när kulorna slår in nära
};
const PIVOT = { x: 0.04, z: 0.09 }, LADDARE = { x: 0.17, z: -0.48 };      // huvudenas plats i modellen, som pekar längs +x
// Var laddaren ligger när skytten ligger på (x, z) och pipan pekar åt r.
export function laddarplats(x, z, r) { const f = LADDARE.x - PIVOT.x, h = LADDARE.z - PIVOT.z, s = Math.sin(r), c = -Math.cos(r); return { x: x + s * f - c * h, z: z + c * f + s * h }; }
// Den bästa platsen i en omgång: inte för nära spelaren, och helst dold för den som står vid starten.
export function valjKspplats(platser, { fran, slump = Math.random, minst = 45 } = {}) { const l = (platser || []).filter(p => !fran || hyp(p[0] - fran.x, p[1] - fran.z) >= minst); return l.length ? l[Math.min(l.length - 1, Math.floor(slump() * l.length))] : null; }

export function skapaKspgrupp({ slump = Math.random, vid = () => {}, val = KSPVAL } = {}) {
  const G = { alla: [], strid: false, hot: null, tid: 0, ropT: 0 }; let sk = null, la = null, bas = 0;
  function satt([skytt, laddare], riktning) {
    sk = skytt; la = laddare; bas = riktning; G.alla = [sk, la];
    for (const s of G.alla) { Object.assign(s, { stallning: 'ligg', riktning, eldForbud: true, order: null, framme: false, titta: null, mal: null }); s.grp = { lage: 'uppe', t: 0, sett: s.beskjuten || 0, tryckt: 0, laddar: 0, skott0: s.skott || 0, mag0: s.skott || 0, kvar: 0 }; }
  }
  const iSektorn = m => Math.abs(vinkel(Math.atan2(m.x - sk.x, -(m.z - sk.z)) - bas)) < val.sektor;
  function valjMal() { let b = null, bp = -1e9; for (const m of [...(sk.synliga || []), ...((la && lever(la) && la.synliga) || [])]) { if (!m.lever || m.skyddad || !iSektorn(m)) continue; const d = hyp(m.x - sk.x, m.z - sk.z); if (d > val.langst) continue; const p = -d * 0.03 + (m === sk.mal ? 0.9 : 0) + (m.stallning === 'sta' ? 0.6 : 0); if (p > bp) { bp = p; b = m; } } return b; }
  function uppdatera(dt) {
    G.tid += dt; if (G.ropT > 0) G.ropT -= dt; if (G.hot) G.hot.t += dt; let nyss = false;
    for (const s of G.alla) { if (!lever(s)) continue; if ((s.beskjuten || 0) > s.grp.sett) { s.grp.sett = s.beskjuten; nyss = true; } for (const m of s.synliga || []) if (m.lever) { G.hot = { x: m.x, y: m.y + m.oga, z: m.z, t: 0, mal: m }; if (!G.strid && G.ropT <= 0) { G.ropT = 12; vid('rop', { s, vad: 'kontakt' }); } G.strid = true; break; } }
    if (nyss) G.strid = true; if (G.strid && !nyss && (!G.hot || G.hot.t > 25)) { G.strid = false; G.hot = null; }
    if (!sk || !lever(sk)) return; const a = sk.grp; a.t -= dt; if (nyss) a.tryckt = mellan(val.tryckt, slump()); else if (a.tryckt > 0) a.tryckt -= dt;
    for (const s of G.alla) if (lever(s)) { s.larm = s.hallLarm = G.strid; s.stallning = 'ligg'; s.order = null; }
    const m = valjMal(); sk.mal = m; const h = m || (G.hot && G.hot.t < 8 && iSektorn(G.hot) ? G.hot : null); sk.titta = h ? { x: h.x, z: h.z } : { x: sk.x + Math.sin(bas) * 40, z: sk.z - Math.cos(bas) * 40 };
    if (a.laddar > 0 && (a.laddar -= dt) <= 0) a.mag0 = sk.skott || 0; if (a.laddar <= 0 && (sk.skott || 0) - a.mag0 >= val.magasin) a.laddar = val.ladda * (la && lever(la) ? 1 : 1.8);
    if (a.lage === 'uppe' && (sk.skott || 0) - a.skott0 >= a.kvar && a.t <= 0) { a.lage = 'vilar'; a.t = mellan(val.vila, slump()); } else if (a.lage === 'vilar' && a.t <= 0) { a.lage = 'uppe'; a.kvar = Math.round(mellan(val.skott, slump())); a.skott0 = sk.skott || 0; }
    const pekar = !sk.skal || !m || Math.abs(vinkel(sk.skal.riktning - Math.atan2(m.x - sk.x, -(m.z - sk.z)))) < val.linje;
    sk.eldForbud = !m || a.lage !== 'uppe' || a.tryckt > 0 || a.laddar > 0 || !pekar; if (sk.eldForbud && !sk.skur) sk.nastaSkott = Math.max(sk.nastaSkott || 0, 0.12); if (la && lever(la)) { la.eldForbud = true; la.nastaSkott = 1; la.mal = null; la.titta = sk.titta; }
  }
  function larm(p) { if (p.x === undefined || (G.hot && !G.hot.osaker && G.hot.t < 4)) return; G.hot = { x: p.x, y: p.y ?? 1.4, z: p.z, t: 0, osaker: true }; G.strid = true; }
  // Paret ska lösas upp: skytten är död, eller någon har kommit in på dem från sidan. Då är de vanliga soldater igen.
  function bryt() { if (!sk) return false; if (!lever(sk)) return !!la && lever(la); return G.alla.some(s => lever(s) && (s.synliga || []).some(m => m.lever && !m.skyddad && hyp(m.x - s.x, m.z - s.z) < val.nara && !iSektorn(m))); }
  function slapp(s) { G.alla = G.alla.filter(o => o !== s); s.eldForbud = false; s.titta = s.mal = null; s.hallLarm = false; if (s === la) la = null; else if (s === sk) sk = null; }
  return { satt, uppdatera, larm, bryt, slapp, granat() {}, fallen() {}, ater() {}, get skytt() { return sk; }, get laddare() { return la; }, get G() { return G; } };
}

// ---------- bilden ----------
const NAMN = { skytt: 'GunnerRig', laddare: 'LoaderRig', vapen: 'MG42Rig' }, ELD = [2.34, 3.02], VILA = [3.3, 4.45], FART = 1.25;      // ELD: den del av klippet där han skjuter och bandet matas. VILA: den lugna delen, fram och tillbaka
export function skapaKspfigur(THREE, { scen, gltf, hojd }) {
  const V = THREE.Vector3, rot = gltf.scene, yttre = new THREE.Group(), inre = new THREE.Group(), v = new V(), v2 = new V(); yttre.add(inre); inre.add(rot); rot.position.set(-PIVOT.x, 0, -PIVOT.z); inre.rotation.y = Math.PI / 2; yttre.visible = false; scen.add(yttre);      // modellen pekar längs +x: vrids så att den pekar mot −z (norr)
  const del = n => rot.getObjectByName(n), D = { skytt: del(NAMN.skytt), laddare: del(NAMN.laddare), vapen: del(NAMN.vapen) }, flamma = del('MuzzleFlash'), mottagare = del('Receiver'); if (!D.skytt || !D.laddare || !D.vapen || !mottagare) return null;
  rot.traverse(o => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; o.frustumCulled = false; if (/Flash/.test(o.material.name)) o.visible = false; });      // spelets egen mynningseld används
  const ben = g => { const B = {}; g.traverse(o => { const n = o.name.replace(/_\d+$/, ''); if (o.isBone && !B[n]) B[n] = o; }); return B; }, bs = ben(D.skytt), bl = ben(D.laddare), mixer = new THREE.AnimationMixer(rot), akt = mixer.clipAction(gltf.animations[0]); akt.play(); const L = gltf.animations[0].duration;
  let par = null, riktning = 0, tid = VILA[0], hall = 1, eldT = 9, forraSkott = 0;
  const skal = { get riktning() { return riktning; }, mynning(ut) { flamma.getWorldPosition(ut); return ut; } }, skalL = { get riktning() { return riktning; }, mynning: null };
  function satt(skytt, laddare, r) { slapp(); par = { skytt, laddare }; riktning = r; skytt.skal = skal; laddare.skal = skalL; forraSkott = skytt.skott || 0; eldT = 9; D.skytt.visible = D.laddare.visible = D.vapen.visible = yttre.visible = true; lagg(); }
  function lagg() {      // båda på marken: skyttens plats, och lutningen fram och åt sidan
    const s = par.skytt, x = par.x ?? (par.x = s.x), z = par.z ?? (par.z = s.z), f = [Math.sin(riktning), -Math.cos(riktning)], y0 = hojd(x, z), yf = hojd(x + f[0] * 0.95, z + f[1] * 0.95), yb = hojd(x - f[0] * 1.3, z - f[1] * 1.3), sida = hojd(x + f[1] * 0.6, z - f[0] * 0.6);
    yttre.position.set(x, Math.max(y0, (yf * 1.3 + yb * 0.95) / 2.25), z); yttre.rotation.set(0, -riktning, 0, 'YXZ'); yttre.rotation.x = Math.max(-0.12, Math.min(0.12, Math.atan2(yf - yb, 2.25))); yttre.rotation.z = Math.max(-0.12, Math.min(0.12, Math.atan2(y0 - sida, 0.6)));
  }
  function ytor(s, B) { const p = s.tp, ta = (n, ut) => B[n] && B[n].getWorldPosition(ut); ta('Head', p.huvud); ta('Neck', p.hals); ta('Pelvis', p.backen); for (const [k, e] of [['H', 'R'], ['V', 'L']]) { ta('Thigh' + e, p['hoft' + k]); ta('Calf' + e, p['kna' + k]); ta('Boot' + e, p['fot' + k]); } p.hk.copy(p.huvud); v.subVectors(p.huvud, p.hals).setLength(0.09); p.hk.add(v); }
  function stega(dt) {
    if (!par) return; const s = par.skytt, l = par.laddare;
    if (s.skal && !s.lever) { s.skal = null; s.vapenTaget = true; D.skytt.visible = false; } if (l.skal && !l.lever) { l.skal = null; D.laddare.visible = false; }      // den vanliga kroppen tar över och ligger kvar. Kulsprutan står kvar på benstödet
    if (!s.skal && !l.skal) return;
    if (s.skal) { const dv = vinkel(s.riktning - riktning), m = KSPVAL.vrid * dt; if (Math.abs(dv) > 1e-4) { riktning += Math.max(-m, Math.min(m, dv)); lagg(); } if ((s.skott || 0) !== forraSkott) { forraSkott = s.skott || 0; eldT = 0; } else eldT += dt; } else eldT = 9;
    if (l.skal) { const p = laddarplats(par.x, par.z, riktning); l.x = p.x; l.z = p.z; l.y = hojd(p.x, p.z); l.riktning = riktning; }
    const eld = eldT < 0.16; if (eld) { if (tid < ELD[0] || tid >= ELD[1]) tid = ELD[0]; tid += dt * FART; if (tid >= ELD[1]) tid = ELD[0] + (tid - ELD[1]) % (ELD[1] - ELD[0]); } else { if (tid < VILA[0]) tid = Math.min(VILA[0], tid + dt * FART); else { tid += dt * 0.4 * hall; if (tid > VILA[1]) { tid = VILA[1]; hall = -1; } else if (tid < VILA[0] + 0.01 && hall < 0) { tid = VILA[0] + 0.01; hall = 1; } } }
    akt.time = tid % L; mixer.update(0); yttre.updateMatrixWorld(true); if (s.skal) ytor(s, bs); if (l.skal) ytor(l, bl);
  }
  // Bara en av dem går därifrån: hans figur vid kulsprutan försvinner, och den vanliga soldaten syns.
  function lamna(s) { if (!par || !s.skal) return; s.skal = null; if (s === par.skytt) { D.skytt.visible = false; D.vapen.visible = false; } else D.laddare.visible = false; }
  function slapp() { if (!par) return; for (const s of [par.skytt, par.laddare]) if (s.skal) s.skal = null; par = null; yttre.visible = false; }
  return { satt, stega, lamna, slapp, rot: yttre, get par() { return par; }, get riktning() { return riktning; }, get tid() { return tid; } };
}
