// Panorama 12 – kulan i repris. Kameran följer kulan från mynningen till träffen medan resten av världen står still.
//   Ensamspelet:  vid ett dödande huvudskott på långt håll, ibland ett mycket långt skott i kroppen, och alltid stridens sista kula om den gick en bit.
//   Två spelare:  varje gång den ena spelaren skjuter ner den andra. Båda ser samma film (js/nat/natspel.js skickar den), och båda är skyddade så länge.
// Filmen använder spelets vanliga kamera: gräs, skuggor och detaljnivåer följer den av sig själva. Kulans bana, farten och kamerans väg räknas ut i förväg av siffrorna i start(),
// så två telefoner med samma siffror visar samma sak. Allt är egna former och egen kod.
import { hojd, stegunderlag } from './mark.js';
import { filmzon } from './fallen.js';

export const REPRIS = {
  huvudFran: 55, kroppFran: 200, sistaFran: 35,      // meter: ett huvudskott, ett skott i kroppen, och stridens sista kula
  paus: 14,                                          // sekunder mellan filmerna i ensamspelet, så att de inte tröttar. Ett huvudskott över 150 m får alltid sin film
  tid: { fore: 0.42, kortast: 1.3, langst: 2.2, natet: 1.5, efter: 1.5, efterMest: 4.3, efterNatet: 1.85, efterGroda: 1.15 },      // sekunder: skytten siktar (bara över nätet), kulans färd, och det som händer efter träffen
  sakta: 3.4,                                        // m/s i filmens tid: kulans fart precis vid mynningen och precis före träffen
  hoppaTidigast: 0.35                                // så länge syns filmen minst innan ett tryck kan avsluta den
};
// Ska det här skottet få en film i ensamspelet? sedan = sekunder sedan förra filmen, sista = det var den sista fienden
export function villRepris({ avstand, del, sista = false, sedan = 1e9, auto = false }) {
  if (auto || !(avstand > 0)) return false; if (sista && avstand >= REPRIS.sistaFran) return true;
  if (del === 'huvud' && avstand >= 150) return true; if (sedan < REPRIS.paus) return false;
  return del === 'huvud' ? avstand >= REPRIS.huvudFran : avstand >= REPRIS.kroppFran;
}
// Kulans väg i filmen: sakta ut ur mynningen, rasande fort över fälten och sakta igen de sista metrarna. s(u) = meter från mynningen när andelen u av färden har gått.
export function kulfard(langd, natet = false) {
  const R = REPRIS.tid, tid = Math.max(R.kortast, Math.min(natet ? R.natet : R.langst, 1.3 + langd / 260)), sakta = Math.min(REPRIS.sakta, 0.5 * langd / tid), n = 96, v = [], S = [0];
  for (let i = 0; i <= n; i++) { const u = i / n; v.push(u ** 3.1 * (1 - u) ** 2.1); } let sum = 0; for (let i = 0; i < n; i++) { sum += (v[i] + v[i + 1]) / 2 / n; S.push(sum); }
  const topp = (langd - sakta * tid) / (tid * sum), las = (l, u) => { const x = Math.max(0, Math.min(1, u)) * n, i = Math.min(n - 1, Math.floor(x)); return l[i] + (l[i + 1] - l[i]) * (x - i); };
  return { tid, topp: sakta + topp * Math.max(...v), s: u => sakta * tid * Math.max(0, Math.min(1, u)) + topp * tid * las(S, u), fart: u => sakta + topp * las(v, u) };
}
// ---------- filmen över nätet: siffror i en kort lista, kontrollerade när de kommer in ----------
const ST = ['sta', 'kna', 'ligg'], r3 = v => Math.round((+v || 0) * 1000) / 1000;
export const packaFilmlage = l => [r3(l.x), r3(l.y), r3(l.z), r3(l.riktning), r3(l.stig), Math.max(0, ST.indexOf(l.stallning)), r3(l.oga), (l.siktar ? 1 : 0) | (l.stod ? 2 : 0) | (l.nere ? 4 : 0), l.hornSida | 0, r3(l.hornR), r3(l.hornU)];
export function lasFilmlage(a) {
  if (!Array.isArray(a) || a.length !== 11 || !a.every(v => Number.isFinite(v) && Math.abs(v) < 5000)) return null;
  return { x: a[0], y: a[1], z: a[2], riktning: a[3], stig: Math.max(-1.5, Math.min(1.5, a[4])), stallning: ST[a[5] | 0] || 'sta', oga: Math.max(0, Math.min(2.2, a[6])), siktar: !!(a[7] & 1), stod: !!(a[7] & 2), nere: !!(a[7] & 4), hornSida: Math.sign(a[8]), hornR: a[9], hornU: Math.max(0, Math.min(1, a[10])), fart: 0, lever: true };
}

const mjuk = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;

// Hur skytten står just när skottet går: samma siffror i ensamspelet och över nätet.
export function skyttLage(P, stallning) {
  const f = P.fram, h = P.lever && P.horn && P.horn.aktiv ? P.horn : null;
  return { x: P.x, y: P.y, z: P.z, riktning: Math.atan2(f.x, -f.z), stig: Math.asin(Math.max(-1, Math.min(1, f.y))), stallning, oga: P.oga || 0, siktar: true, stod: !!P.stod && stallning !== 'ligg', nere: false, hornSida: h ? h.sida : 0, hornR: h ? h.riktning : 0, hornU: h ? h.u : 0 };
}

const MYNNING = { sken: 0.02, stjarna: 0.02, kula: 0.10, tid: 0.09 };      // bara röken används (p12_flamma_film)
export function skapaRepris(THREE, { scen, kamera, renderer, K, soldater, fx, ljud, dolj = () => {}, vidTraff = () => {}, varld }) {
  const V = THREE.Vector3, UPP = new V(0, 1, 0), M = new V(), E = new V(), r = new V(), h = new V(), B = new V(), C = new V(), T = new V(), a = new V(), b = new V(), B2 = new V(), q = new THREE.Quaternion();
  let F = null, kropp = null, bildtex = null, kant = null;

  // ---------- kulan ----------
  // En spetsig gevärskula i koppar, ritad tre och en halv gånger så stor som i verkligheten: annars är den bara några bildpunkter. Räfflornas spår syns när den snurrar.
  function byggKula() {
    const G = new THREE.Group(); G.name = 'reprisKula'; G.visible = false; const p = []; for (let i = 0; i <= 14; i++) { const u = i / 14; p.push(new THREE.Vector2(0.0136 * Math.sqrt(Math.max(0, 1 - (1 - u) ** 1.9)) + 0.0004, 0.052 - u * 0.062)); } p.push(new THREE.Vector2(0.0138, -0.032), new THREE.Vector2(0.0118, -0.052), new THREE.Vector2(0.0104, -0.054), new THREE.Vector2(0, -0.0535));
    const g = new THREE.LatheGeometry(p, 48); g.rotateX(Math.PI / 2); const pos = g.attributes.position, f = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), v = Math.atan2(y, x) + z * 9, sp = z < 0.006 && z > -0.034 ? Math.max(0, Math.cos(v * 5) - 0.72) / 0.28 : 0, bas = z < -0.0525 ? 0.45 : 1; f.set([0.60 * (1 - 0.6 * sp) * bas, 0.235 * (1 - 0.6 * sp) * bas, 0.082 * (1 - 0.55 * sp) * bas], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(f, 3)); g.computeVertexNormals();
    const kula = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ name: 'repris_kula', vertexColors: true, metalness: 0.88, roughness: 0.36, envMapIntensity: 0.8 })); kula.castShadow = false; kula.raycast = () => {}; G.add(kula);
    // luften bakom kulan: en tunn strimma som vrider sig och löses upp, på två korslagda band
    const bg = new THREE.PlaneGeometry(1, 1, 1, 1); bg.translate(0, -0.5, 0); const sm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, langd: { value: 1.6 } },
      vertexShader: 'varying vec2 st; uniform float langd; void main(){ st = vec2(uv.x * 2.0 - 1.0, -position.y); vec3 p = position; p.x *= 0.018 + 0.16 * st.y; p.z = p.y * langd - 0.05; p.y = 0.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
      fragmentShader: 'varying vec2 st; uniform float t; float hs(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); } float br(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + vec2(1, 1)), f.x), f.y); } void main(){ float y = st.y, x = st.x + 0.35 * sin(y * 13.0 - t * 21.0) * y; float a = (1.0 - smoothstep(0.35, 1.0, abs(x))) * (0.35 + 0.65 * br(vec2(x * 3.0, y * 9.0 - t * 14.0))) * smoothstep(0.0, 0.03, y) * pow(1.0 - y, 1.6); gl_FragColor = vec4(vec3(0.80, 0.84, 0.88), a * 0.42); }' });
    const spar = new THREE.Group(); for (const v of [0, Math.PI / 2]) { const o = new THREE.Mesh(bg, sm); o.rotation.z = v; o.frustumCulled = false; o.raycast = () => {}; o.renderOrder = 7; spar.add(o); } G.add(spar);
    // mynningsflamman i närbild: en egen stjärna, för spelets vanliga är gjord för att synas på håll och fyller hela bilden här
    const fm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { a: { value: 0 }, fro: { value: 1 } }, vertexShader: 'varying vec2 st; void main(){ st = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec2 st; uniform float a, fro; float hs(float n){ return fract(sin(n * 12.9898 + fro) * 43758.5453); } float br(float x, float o){ float i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(hs(mod(i, 9.0) + o), hs(mod(i + 1.0, 9.0) + o), f); }
        void main(){ float d = length(st), v = atan(st.y, st.x) / 6.2831853 + 0.5, k = 0.30 + 0.34 * br(v * 9.0, 0.0) + 0.42 * pow(max(br(v * 9.0, 40.0) * (1.0 - abs(fract(v * 9.0) - 0.5)), 0.0), 2.6); k *= (0.55 + 0.45 * a) ; float inre = 1.0 - smoothstep(k * 0.25, k, d), ut = exp(-d * d * 6.0);
          float liv = (1.0 - a) * (1.0 - a); vec3 f = mix(vec3(1.0, 0.33, 0.05), vec3(1.0, 0.86, 0.52), smoothstep(0.35, 0.95, inre)) * (0.35 + 0.95 * inre * inre) * smoothstep(0.0, 0.25, inre) * liv + vec3(1.0, 0.45, 0.14) * ut * 0.42 * liv; f *= 1.0 - smoothstep(0.82, 1.0, d); gl_FragColor = vec4(f, 1.0);\n#include <colorspace_fragment>\n}` });
    const flamma = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), fm); flamma.name = 'reprisFlamma'; flamma.visible = false; flamma.frustumCulled = false; flamma.raycast = () => {}; flamma.renderOrder = 9; scen.add(G, flamma);
    return { G, kula, sm, flamma, fm };
  }
  // ---------- suddet mot kanterna ----------
  // Den färdiga bilden kopieras och dras ut från mitten: skarpt i mitten, fartstreck och mörker mot kanterna.
  function byggKant() {
    const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { bild: { value: null }, sudd: { value: 0 }, mork: { value: 1 }, kvot: { value: 1 }, blixt: { value: 0 } },
      vertexShader: 'varying vec2 st; void main(){ st = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: `uniform sampler2D bild; uniform float sudd, mork, kvot, blixt; varying vec2 st;
        void main(){ vec2 c = st - vec2(0.5, 0.52); vec2 e = c * vec2(min(1.0, kvot * 1.25), min(1.0, 1.25 / kvot)); float d = length(e) * 2.0, k = smoothstep(0.24, 0.95, d) * sudd; vec3 f = vec3(0.0); float n = 0.0;
          float br = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
          if (k < 0.004) f = texture2D(bild, st).rgb; else { for (int i = 0; i < 9; i++) { float u = (float(i) + br) / 9.0, v = 1.0 - 0.5 * u; f += texture2D(bild, st - c * k * 0.17 * u).rgb * v; n += v; } f /= n; }
          f *= 1.0 - mork * smoothstep(0.42, 1.12, d) * 0.86; gl_FragColor = vec4(mix(f, vec3(1.0, 0.96, 0.9), blixt), 1.0); }` });
    const s = new THREE.Scene(), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); const o = new THREE.Mesh(g, m); o.frustumCulled = false; s.add(o); return { s, m, k: new THREE.Camera() };
  }
  const forbered = () => { if (!kropp) { kropp = byggKula(); kant = byggKant(); kropp.G.visible = kropp.flamma.visible = true; try { renderer.compile(scen, kamera); renderer.compile(kant.s, kant.k); } catch (e) { console.warn('reprisen', e); } kropp.G.visible = kropp.flamma.visible = false; } };

  // Figuren som står modell i filmen: skytten, och över nätet också den som träffas. Några steg i förväg, så att hållningen är färdig.
  function figur(namn, lage, vapen, omrade) { const s = soldater.skapaStyrd({ figur: namn }), m = { ...lage, lever: true, fart: 0, omrade, spelarvapen: vapen, ksp: vapen === 'mg42' }; if (!s.lever) { soldater.styr(s, { ...m }); } s.synlig = false; soldater.styr(s, m); for (let i = 0; i < 26; i++) { soldater.styr(s, m); soldater.filma([s], 1 / 24, 0); } return s; }

  // d = { M, E: [x, y, z], del, v0, skytt: läge, skyttFigur, vapen, offer: läge eller null, offerFigur, soldat: den riktiga soldaten (ensamspelet), omrade, natet, egetLjud }. klar() körs när filmen är slut.
  function start(d, klar = () => {}) {
    if (F) return false; forbered(); E.set(...d.E); M.set(...d.M); const natet = !!d.natet;
    F = { d, klar, t: 0, natet, traffad: false, skjutit: false, fov: kamera.fov, l: [], skytt: null, offer: d.soldat || null, bort: [], slump: 1 };
    if (d.skytt) { F.skytt = figur(d.skyttFigur, d.skytt, d.vapen, d.omrade); F.l.push(F.skytt); F.bort.push(F.skytt); const v = F.skytt.vap; a.copy(v.myn).applyQuaternion(F.skytt.gq).add(F.skytt.gp); if (a.distanceTo(M) < 1.2) M.copy(a); }      // kulan ska komma ur pipan på figuren som syns
    if (!F.offer && d.offer) { F.offer = figur(d.offerFigur, d.offer, d.offerVapen, d.omrade); F.bort.push(F.offer); }
    if (F.offer) F.l.push(F.offer);
    r.subVectors(E, M); F.L = Math.max(1, r.length()); r.multiplyScalar(1 / F.L); h.crossVectors(r, UPP); if (h.lengthSq() < 1e-4) h.set(1, 0, 0); h.normalize(); F.fard = kulfard(F.L, natet); F.sank = Math.min(0.6, 9.81 / 8 * (F.L / (d.v0 || 800)) ** 2);
    F.t0 = natet ? REPRIS.tid.fore : 0; F.t1 = F.t0 + F.fard.tid; F.groda = stegunderlag(E.x, E.z) === 'vete';      // i hög gröda faller han ner och försvinner: kameran stannar strax ovanför axen och filmen slutar tidigare
    F.t2 = F.t1 + (F.groda ? REPRIS.tid.efterGroda : natet ? REPRIS.tid.efterNatet : Math.max(REPRIS.tid.efter, Math.min(REPRIS.tid.efterMest, d.soldat && d.soldat.fallD ? d.soldat.fallD.duns / 0.85 + 0.7 : 0)));      // ensam: hela fallet syns, ända tills han har slagit i marken
    // Vilken sida är fri framme vid träffen, och hur långt ifrån kan kameran stå? Vid skytten: åt det håll där inget skymmer pipan.
    const fritt = (p, x, y, z) => K.fritt(p.x, p.y, p.z, x, y, z, 'sikt'), plats = (sida, v, D) => slutplats(a, sida, v, D); F.sida = 1; F.D = 2.3; let bast = -1;
    for (const D of [2.3, 1.7, 1.2]) for (const s of [1, -1]) { let n = 0; for (const v of [0, 0.35, 0.7]) { plats(s, v, D); if (a.y > hojd(a.x, a.z) + 0.15 && fritt(E, a.x, a.y, a.z)) n++; } n -= (2.3 - D) * 0.6; if (n > bast) { bast = n; F.sida = s; F.D = D; } } F.sving = bast >= 2 ? 0.7 : bast >= 1 ? 0.35 : 0.1;
    // Efter träffen lyfter kameran och går närmare, precis så mycket att den som ligger ner syns också bakom säckar och murar.
    F.dit = new THREE.Vector3(); F.b0 = null; F.golv = F.offer ? Math.max(F.offer.y || -1e9, hojd(E.x, E.z)) : hojd(E.x, E.z); F.slut = [0.9, 1.95]; if (!F.groda) { const p = b.set(E.x + r.x * 0.45, F.golv + 0.35, E.z + r.z * 0.45); for (const [k, y] of [[0.9, 1.95], [0.9, 2.3], [0.7, 2.3], [0.55, 2.5], [0.4, 2.6], [0.25, 2.7]]) { slutplats(a, F.sida, F.sving, F.D * k); a.y = Math.max(a.y, F.golv + y); if (fritt(p, a.x, a.y, a.z) && fritt(E, a.x, a.y, a.z)) { F.slut = [k, y]; break; } } }
    F.vid = -1; { let n0 = -1; for (const s of [-1, 1]) { skyttplats(a, s); const ok = (fritt(M, a.x, a.y, a.z) ? 2 : 0) + (s < 0 ? 1 : 0); if (ok > n0) { n0 = ok; F.vid = s; } } }
    if (d.soldat && d.soldat.blod) soldater.blod.vanta(d.soldat, true);      // fläcken från just den här kulan syns först när den slår in
    dolj(true); for (let i = 0; i < 14; i++) fx.fx.uppdatera(0.1);      // rök, blod och flammor från själva skottet hör inte till filmen: filmen gör sina egna
    kropp.G.visible = kropp.flamma.visible = false; bildyta();
    if (ljud.film) ljud.film('flyg'); steg(0); return true;
  }
  function bildyta() { const s = renderer.getDrawingBufferSize(new THREE.Vector2()); bildtex = new THREE.FramebufferTexture(s.x, s.y); bildtex.minFilter = bildtex.magFilter = THREE.LinearFilter; bildtex.generateMipmaps = false; bildtex.colorSpace = THREE.NoColorSpace; kant.m.uniforms.bild.value = bildtex; kant.m.uniforms.kvot.value = s.x / s.y; F.bw = s.x; F.bh = s.y; }
  // En scen utan kula (js/slutscen.js): kameran går sakta runt någon som spelar en rörelse, i vanlig fart.
  // d = { l: [soldater], p: { x, y, z }, kam: { v, D }, hojd: (x, z) => kamerans höjd, sving, tid, upp: [målets höjd i början, i slutet], vid: t => {} }
  function startScen(d, klar = () => {}) {
    if (F) return false; forbered(); F = { d, klar, scen: true, t: 0, natet: false, traffad: true, fov: kamera.fov, l: d.l, skytt: null, offer: null, bort: [], takt: 1, sudd: 0.1, t1: 0, t2: d.tid };
    dolj(true); kropp.G.visible = kropp.flamma.visible = false; bildyta(); scensteg(0); return true;
  }
  function scensteg(dt) {
    F.t += dt; const d = F.d, u = mjuk(F.t / F.t2), v = d.kam.v + d.sving * (u - 0.5), D = d.kam.D * mix(1.05, 0.93, u), [h0, h1] = d.upp || [1.1, 1.25]; if (d.vid) d.vid(F.t);
    soldater.filma(F.l, dt, F.t); fx.uppdatera(dt); C.set(d.p.x + Math.sin(v) * D, 0, d.p.z - Math.cos(v) * D); C.y = Math.max(d.hojd(C.x, C.z), hojd(C.x, C.z) + 0.3); T.set(d.p.x, d.p.y + mix(h0, h1, u), d.p.z);
    const fov = 2 * Math.atan((d.ruta || 1.5) / Math.max(1.5, C.distanceTo(T))) * 180 / Math.PI; kamera.position.copy(C);      // ruta: halva höjden av det som syns där han står (m), lika stor hur nära kameran än måste stå
     kamera.up.set(0, 1, 0); kamera.lookAt(T); if (Math.abs(kamera.fov - fov) > 0.01) { kamera.fov = fov; kamera.updateProjectionMatrix(); } kamera.updateMatrixWorld(true);
    if (F.t >= F.t2) slut();
  }
  const skyttplats = (ut, sida) => ut.copy(M).addScaledVector(r, -0.80).addScaledVector(h, 0.135 * sida).addScaledVector(UPP, 0.115);
  const slutplats = (ut, sida, v, D) => ut.copy(E).addScaledVector(r, -D * Math.cos(v)).addScaledVector(h, sida * (0.34 + D * Math.sin(v))).addScaledVector(UPP, 0.28 + 0.45 * v);
  const banan = (ut, s) => { const x = s / F.L; return ut.copy(M).addScaledVector(r, s).addScaledVector(UPP, 4 * F.sank * x * (1 - x)); };

  function steg(dt) {
    if (!F) return; if (F.scen) return scensteg(dt); F.t += dt; const t = F.t, d = F.d; let takt = 1;
    if (!F.skjutit && t >= F.t0) { F.skjutit = true; fx.fx.spela('p12_flamma_film', { pos: M.clone(), riktning: r.clone(), matt: MYNNING, f: 1, rok: 0.34 }); kropp.fm.uniforms.fro.value = (F.L * 7.31) % 9; if (F.skytt) { F.skytt.rekyl = 1; F.skytt.hoftV = 0; } if (F.natet && d.skottljud) ljud.S.skott(d.skottljud); if (ljud.filmljud) ljud.filmljud(F.fard.tid); }
    const u = (t - F.t0) / F.fard.tid, s = F.fard.s(u), flyger = t >= F.t0 && t < F.t1; banan(B, s);
    if (t >= F.t0) takt = flyger ? mix(0.5, 0.12, mjuk((t - F.t0) / 0.3)) : 0;
    // ---------- träffen ----------
    if (!F.traffad && t >= F.t1) { F.traffad = true; if (ljud.film) ljud.film('traff'); const o = F.offer; if (o) { if (!d.soldat) { const fran = { x: d.M[0], y: d.M[1], z: d.M[2] }; soldater.styrdTraff(o, { av: 'film', del: d.del, fran, punkt: E }); o.filmfall = d.fro == null ? null : { fro: d.fro, zon: filmzon(d.del, d.M, d.E, d.offer) }; soldater.fall(o, fran, d.del); } soldater.blod.moln(E, r, d.del === 'huvud', true); if (o.blod) soldater.blod.vanta(o, false); } vidTraff(d); }
    if (F.traffad) { const e = t - F.t1; takt = F.natet && !F.groda ? mix(0.16, 1, mjuk((e - 0.12) / 0.45)) : mix(0.16, F.groda ? 0.62 : 0.85, mjuk((e - 0.18) / 0.55)); }      // över nätet är tiden kort: fallet går snabbare upp i fart, så att han hinner landa
    F.takt = takt; const stegas = F.traffad ? F.l : F.skytt ? [F.skytt] : []; soldater.filma(stegas, dt * takt, t); fx.uppdatera(dt * takt);
    // ---------- kulan ----------
    const G = kropp.G, fl = (t - F.t0) / 0.3; G.visible = flyger; kropp.flamma.visible = fl >= 0 && fl < 1; if (kropp.flamma.visible) { kropp.fm.uniforms.a.value = fl; kropp.flamma.position.copy(M).addScaledVector(r, 0.05); kropp.flamma.quaternion.copy(kamera.quaternion); kropp.flamma.scale.setScalar(0.42); }
    if (flyger) {
      banan(B2, Math.min(F.L, s + 0.2)); a.subVectors(B2, B).normalize(); if (a.lengthSq() < 0.5) a.copy(r); G.position.copy(B); G.quaternion.setFromUnitVectors(b.set(0, 0, 1), a); kropp.kula.rotation.z = -s * 1.7 - t * 9;
      kropp.sm.uniforms.t.value = t; kropp.sm.uniforms.langd.value = Math.min(1.5, s);
    }
    // ---------- kameran ----------
    // Först bredvid pipan, sedan bakom kulan, och till sist en lugn sväng runt den som träffades.
    const fart = flyger ? F.fard.fart(u) / F.fard.topp : 0, ut = mjuk(u * 1.0), in_ = mjuk((u - 0.72) / 0.28), k = mjuk((t - F.t0 - 0.16) / 0.42), H = Math.abs(F.fov) > 70 ? 0.92 : 1; let fov = 0;
    if (!F.traffad) {
      C.copy(B).addScaledVector(r, -mix(mix(0.5, 0.8, fart), F.D, in_)).addScaledVector(UPP, mix(mix(0.105, 0.15, ut), 0.28, in_)).addScaledVector(h, mix(-0.07 * F.vid * -1, F.sida * 0.34, in_)); skyttplats(a, F.vid); a.addScaledVector(r, 0.05 * Math.min(1, t)); C.lerpVectors(a, C, k);
      T.copy(B).addScaledVector(r, mix(1.1, 7, ut)); T.lerp(E, mjuk((u - 0.35) / 0.4)); b.copy(M).addScaledVector(r, 1.5).addScaledVector(h, 0.02 * F.vid); T.lerpVectors(b, T, k); fov = mix(mix(55, 64, fart), 40, in_);
    } else {
      const e = (t - F.t1) / (F.t2 - F.t1), v = F.sving * mjuk(e * 0.9), upp = mjuk((e - 0.12) / 0.6) * (F.groda ? 0.12 : 1); slutplats(C, F.sida, v, F.D * mix(1, F.slut[0], upp)); C.y = mix(C.y, Math.max(C.y, F.golv + F.slut[1]), upp); const o = F.offer;
      if (o && o.tp && !F.groda) { if (!F.b0) F.b0 = o.tp.backen.clone(); a.copy(o.tp.backen).sub(F.b0).setY(0); const g = a.dot(r); a.copy(r).setY(0).multiplyScalar(Math.min(0, g) * 1.15); F.dit.lerp(a, 1 - Math.exp(-dt * 7)); C.add(F.dit); }      // den som vacklar fram mot skytten: kameran backar lika mycket
      if (o && o.tp) b.copy(o.tp.hk).add(o.tp.backen).multiplyScalar(0.5); else b.set(E.x, Math.max(E.y - 1.1, F.golv + 0.35), E.z); T.copy(E).lerp(b, (F.groda ? 0.5 : 0.92) * (o && o.fallD && !F.groda ? mjuk((t - F.t1 - 0.15) / 0.7) : mjuk((e - 0.12) / 0.6))); fov = mix(40, 47, upp);
      const sk = Math.exp(-(t - F.t1) * 9) * 0.02; C.x += Math.sin(t * 91) * sk; C.y += Math.sin(t * 77 + 1) * sk;      // en kort stöt när kulan slår in
    }
    const mark = hojd(C.x, C.z) + 0.16; if (C.y < mark) C.y = mark; kamera.position.copy(C); kamera.up.set(0, 1, 0); kamera.lookAt(T); if (Math.abs(kamera.fov - fov * H) > 0.01) { kamera.fov = fov * H; kamera.updateProjectionMatrix(); } kamera.updateMatrixWorld(true);
    F.sudd = F.traffad ? 0.22 * Math.exp(-(t - F.t1) * 3) + 0.12 : mix(0.22, 1, fart) * mjuk((t + 0.12) / 0.2); F.blixt = Math.max(0, 1 - Math.abs(t - F.t2 + 0.02) / 0.1) * 0;
    if (t >= F.t2) slut();
  }
  // Efter att världen är ritad: kopiera bilden och lägg suddet över.
  function efterbild() { if (!F || !bildtex) return; const U = kant.m.uniforms; U.sudd.value = F.sudd; U.mork.value = F.scen ? 0.55 : 1; renderer.copyFramebufferToTexture(new THREE.Vector2(0, 0), bildtex); const ac = renderer.autoClear; renderer.autoClear = false; renderer.render(kant.s, kant.k); renderer.autoClear = ac; }
  function slut() {
    if (!F) return; const f = F; F = null; kropp.G.visible = kropp.flamma.visible = false; for (const s of f.bort) { s.synlig = false; s.rot.visible = s.gevar.visible = false; if (s.linjer) s.linjer.visible = false; soldater.slappStyrd(s); } if (ljud.film) ljud.film(''); if (!f.traffad) { if (f.d.soldat && f.d.soldat.blod) soldater.blod.vanta(f.d.soldat, false); vidTraff(f.d); }
    if (bildtex) { bildtex.dispose(); bildtex = null; } kamera.fov = f.fov; kamera.updateProjectionMatrix(); dolj(false); f.klar(f.d);
  }
  return { start, startScen, steg, efterbild, forbered, avbryt(tvinga = false) { if (F && (tvinga || F.t > REPRIS.hoppaTidigast)) { slut(); return true; } return false; }, get pa() { return !!F; }, get F() { return F; }, get kula() { return kropp; } };
}
