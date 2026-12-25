// Panorama 12 – gemensam provscen. Visar en modell eller ett effektark i SPELETS ljus: samma himmel, sol, dis, tonmappning,
// skuggor och synfält (himlen och ljuset hämtas direkt ur spelets egen kod, js/himmel.js). Kameran står i fasta lägen,
// så att alla som lämnar material tar samma bilder. Sidan mäter också filen och jämför den med standarden (standard.js).
// Öppnas via bild.js (tar bilderna åt dig), eller för hand: index.html?typ=vapen&modell=adress.glb
// Frågedelar: typ = vapen | figur | miljo | effekt · modell (flera går bra) · roll · oga=x,y,z · klipp=Namn@sekund ·
//   vy=namn:x,y,z:x,y,z:synfält:S eller L · ark, kol, rad, rutor, add, storlek, mitt, ljus (effekt) · ren (göm text och knappar)
import * as THREE from '../js/vendor/three.module.js';
import { GLTFLoader } from '../js/vendor/GLTFLoader.js';
import { skapaHimmel, skapaLjus, skapaOmgivning } from '../js/himmel.js';
import { BEN } from '../js/klippkarta.js';
import { SPEL, kontrollera, somText } from './standard.js';

const fraga = new URLSearchParams(location.search), typ = fraga.get('typ') || 'miljo', roll = fraga.get('roll') || '';
const tal = (namn, std) => { const v = parseFloat(fraga.get(namn)); return Number.isFinite(v) ? v : std; }, tre = s => (s || '').split(',').map(Number);
const P = { klar: false, fel: null, typ, roll, vyer: [], matt: null, rader: [], text: '', visa: null }; window.__prov = P;
if (fraga.has('ren')) document.body.classList.add('ren');

// --- samma bild som i spelet ---
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('duk'), antialias: true, stencil: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = SPEL.exponering; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scen = new THREE.Scene(), himmel = skapaHimmel(THREE); scen.add(himmel.kupol);
scen.fog = new THREE.FogExp2(himmel.farger.horisont.clone().multiplyScalar(SPEL.disTon).getHex(), SPEL.dis);
const ljus = skapaLjus(THREE, scen, himmel, 'mellan');
try { scen.environment = skapaOmgivning(THREE, renderer, himmel); } catch (e) { console.warn('ingen omgivningsbild', e); }
const kamera = new THREE.PerspectiveCamera(60, 1, SPEL.nara, SPEL.synvidd); scen.add(kamera);
const rigg = new THREE.Group(), vm = new THREE.Group(), hallare = new THREE.Group(); kamera.add(rigg); rigg.add(vm); scen.add(hallare);      // hallare bär modellerna
function storlek() { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(Math.max(0.5, Math.min(devicePixelRatio || 1, Math.sqrt(SPEL.pixlar / Math.max(1, w * h))))); renderer.setSize(w, h, false); kamera.aspect = w / h; }
const spelFov = () => Math.max(SPEL.fovMin, Math.min(kamera.aspect < 1 ? SPEL.fovMaxUppratt : SPEL.fovMax, 2 * Math.atan(Math.tan(SPEL.halvBredd * Math.PI / 180) / kamera.aspect) * 180 / Math.PI));
const kikare = ggr => 2 * Math.atan(Math.tan(spelFov() * Math.PI / 360) / ggr) * 180 / Math.PI;
function titta(p, m, fov, upp) { kamera.position.set(p[0], p[1], p[2]); kamera.up.set(...(upp || [0, 1, 0])); kamera.lookAt(m[0], m[1], m[2]); kamera.fov = typeof fov === 'string' ? kikare(+fov.replace('kikare', '')) : fov || spelFov(); kamera.updateProjectionMatrix(); }

// --- mark och mått att jämföra med ---
// Gräsets färg är medelfärgen i spelets ängsbild. En grå figur på 1,80 m och en stolpe med halvmetersränder visar skalan.
{ const mark = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), new THREE.MeshStandardMaterial({ color: 0x586127, roughness: 1, metalness: 0 })); mark.rotation.x = -Math.PI / 2; mark.receiveShadow = true; mark.name = 'mark'; scen.add(mark); }
const matfigur = new THREE.Group(); {
  const gra = new THREE.MeshStandardMaterial({ color: 0x777777, roughness: 0.9, metalness: 0 }), ljusM = new THREE.MeshStandardMaterial({ color: 0xe8e4d8, roughness: 0.9 }), mork = new THREE.MeshStandardMaterial({ color: 0x2a2a28, roughness: 0.9 });
  const kropp = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 1.12, 6, 16), gra); kropp.position.y = 0.76; const huvud = new THREE.Mesh(new THREE.SphereGeometry(0.115, 18, 12), gra); huvud.position.y = 1.685; matfigur.add(kropp, huvud);
  for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.5, 0.05), i % 2 ? ljusM : mork); b.position.set(0.45, 0.25 + i * 0.5, 0); matfigur.add(b); }
  matfigur.traverse(n => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } }); matfigur.name = 'matfigur'; scen.add(matfigur);
}
const S = [393, 852], L = [852, 393];                                                        // telefonen upprätt och på sidan, i punkter
const sol2 = new THREE.Vector2(himmel.solRiktning.x, himmel.solRiktning.z).normalize();       // hållet solen lyser från, sett uppifrån
const O = SPEL.oga.sta;

// --- läsa och mäta modeller ---
async function las(adress) {
  const namn = decodeURIComponent(adress.split('?')[0].split('/').pop()), f = { adress, namn, kb: 0, json: null, gltf: null, fel: null };
  try {
    const svar = await fetch(adress); if (!svar.ok) throw new Error('Filen gick inte att hämta (' + svar.status + ').');
    const buf = await svar.arrayBuffer(), dv = new DataView(buf); f.kb = buf.byteLength / 1024;
    try { f.json = buf.byteLength > 20 && dv.getUint32(0, true) === 0x46546C67 ? JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, dv.getUint32(12, true)))) : JSON.parse(new TextDecoder().decode(buf)); } catch (e) { /* tilläggen går då inte att lista */ }
    f.gltf = await new GLTFLoader().parseAsync(buf, adress.replace(/[^/]*$/, ''));
  } catch (e) { f.fel = `${namn}: ${String(e && e.message || e).slice(0, 300)}`; }
  return f;
}
const PLATSER = { map: 'farg', normalMap: 'normal', aoMap: 'ao', roughnessMap: 'rahet', metalnessMap: 'metall', emissiveMap: 'glod', alphaMap: 'alfa' };
function mat(filer) {
  const m = { filer: filer.map(f => ({ namn: f.namn, kb: Math.round(f.kb) })), tillagg: [], krav: [], trianglar: 0, horn: 0, ritningar: 0, material: [], bilder: [], bildMB: 0, leder: [], klipp: [], punkter: {}, min: null, max: null, lampor: 0, kameror: 0, laddfel: filer.filter(f => f.fel).map(f => f.fel) };
  const ytor = new Map(), bilder = new Map(), leder = new Set(), lada = new THREE.Box3();
  for (const f of filer) {
    for (const t of (f.json && f.json.extensionsUsed) || []) if (!m.tillagg.includes(t)) m.tillagg.push(t);
    for (const t of (f.json && f.json.extensionsRequired) || []) if (!m.krav.includes(t)) m.krav.push(t);
    if (!f.gltf) continue;
    for (const k of f.gltf.animations || []) m.klipp.push({ namn: k.name, sek: +k.duration.toFixed(2) });
    f.gltf.scene.updateMatrixWorld(true);
    f.gltf.scene.traverse(n => {
      if (n.isLight) m.lampor++; if (n.isCamera) m.kameror++; if (n.isBone) leder.add(n.name);
      if (/^p_[a-z_]+$/.test(n.name)) m.punkter[n.name] = n.getWorldPosition(new THREE.Vector3()).toArray().map(v => +v.toFixed(4));      // vapnets punkter, se PUNKTER i standard.js
      if (!n.isMesh) return;
      const g = n.geometry; m.trianglar += (g.index ? g.index.count : g.attributes.position.count) / 3; m.horn += g.attributes.position.count;
      for (const y of Array.isArray(n.material) ? n.material : [n.material]) {
        m.ritningar++; let r = ytor.get(y.uuid);
        if (!r) { r = { namn: y.name, sort: y.type, egnaYtor: !!(y.userData && y.userData.egnaYtor === true), genomskinlig: !!y.transparent, dubbelsidig: y.side === THREE.DoubleSide, utanUV: false }; ytor.set(y.uuid, r);
          for (const plats in PLATSER) { const b = y[plats]; r[PLATSER[plats]] = !!b; if (!b || !b.image) continue; const id = b.source.uuid; if (!bilder.has(id)) bilder.set(id, { namn: b.name || PLATSER[plats], w: b.image.width, h: b.image.height }); }
          r.packad = !!(y.aoMap && y.roughnessMap && y.metalnessMap && y.aoMap.source === y.roughnessMap.source && y.roughnessMap.source === y.metalnessMap.source); }
        if (!g.attributes.uv) r.utanUV = true;
      }
    });
    lada.expandByObject(f.gltf.scene, true);
  }
  m.material = [...ytor.values()]; m.bilder = [...bilder.values()]; m.bildMB = +m.bilder.reduce((s, b) => s + b.w * b.h * 4 * 4 / 3 / 1e6, 0).toFixed(1); m.leder = [...leder]; m.trianglar = Math.round(m.trianglar);
  if (!lada.isEmpty()) { m.min = lada.min.toArray().map(v => +v.toFixed(4)); m.max = lada.max.toArray().map(v => +v.toFixed(4)); }
  return { m, lada };
}
const KRAVLEDER = [BEN.brost, BEN.hals, BEN.huvud, BEN.backen, ...BEN.arm.h, ...BEN.arm.v, BEN.fingerMitt.h, BEN.fingerMitt.v, BEN.hoft.h, BEN.hoft.v, BEN.kna.h, BEN.kna.v, BEN.fot.h, BEN.fot.v];

// --- modellerna i scenen ---
let skuggar = null; const blandare = [];
function skuggor(pa) { if (skuggar === pa) return; skuggar = pa; hallare.traverse(n => { if (n.isMesh) { n.castShadow = pa; n.receiveShadow = pa; } }); }
function stallIn(filer) {
  const skarpa = Math.min(SPEL.skarpa, renderer.capabilities.getMaxAnisotropy());
  for (const f of filer) { if (!f.gltf) continue; hallare.add(f.gltf.scene);
    f.gltf.scene.traverse(n => { if (!n.isMesh) return; if (n.isSkinnedMesh || typ === 'vapen') n.frustumCulled = false; for (const y of Array.isArray(n.material) ? n.material : [n.material]) for (const plats in PLATSER) if (y[plats]) y[plats].anisotropy = skarpa; });
    if ((f.gltf.animations || []).length) blandare.push({ b: new THREE.AnimationMixer(f.gltf.scene), klipp: f.gltf.animations }); }
}
// Ställer alla modeller i ett namngivet klipp vid en viss tid. Utan namn: viloläget.
function pose(namn, tid) { for (const x of blandare) { x.b.stopAllAction(); const k = namn && x.klipp.find(c => c.name === namn); if (k) { x.b.clipAction(k).play(); x.b.setTime(tid === undefined || Number.isNaN(tid) ? k.duration / 2 : Math.min(tid, k.duration)); } } hallare.updateMatrixWorld(true); }

// --- kameralägen ---
function iHanden(sikte, oga) { return () => { vm.add(hallare); hallare.position.set(0, 0, 0); skuggor(false); matfigur.visible = false; kamera.position.set(0, O, 0); kamera.up.set(0, 1, 0); kamera.rotation.set(0, 0, 0); kamera.fov = spelFov(); kamera.updateProjectionMatrix();
  if (sikte) { rigg.scale.set(SPEL.siktskala, SPEL.siktskala, 1); vm.position.set(-oga[0], -oga[1], -oga[2]); vm.rotation.set(0, 0, 0); } else { const h = SPEL.hoft; rigg.scale.set(1, 1, 1); vm.position.set(h[0], h[1], h[2]); vm.rotation.set(h[3], h[4], h[5], 'YXZ'); } }; }
function vyerVapen(lada, punkter) {
  const langd = lada.max.z - lada.min.z, k = Math.max(langd, 0.35) / 1.1, oga = fraga.get('oga') ? tre(fraga.get('oga')) : punkter.p_oga || [(lada.min.x + lada.max.x) / 2, lada.max.y + 0.012, lada.max.z - 0.17 * langd];
  const H = 1.3, my = H + (lada.min.y + lada.max.y) / 2, mz = (lada.min.z + lada.max.z) / 2, bak = lada.max.z;
  const stall = (p, m, fov, upp) => () => { scen.add(hallare); hallare.position.set(0, H, 0); skuggor(true); matfigur.visible = false; titta(p, m, fov, upp); };
  P.oga = oga.map(v => +v.toFixed(4));
  return [
    { namn: '01_hoft_staende', storlek: S, gor: iHanden(false) }, { namn: '02_hoft_liggande', storlek: L, gor: iHanden(false) },
    { namn: '03_sikte_staende', storlek: S, gor: iHanden(true, oga) }, { namn: '04_sikte_liggande', storlek: L, gor: iHanden(true, oga) },
    { namn: '05_nara_hoger', storlek: L, gor: stall([0.62 * k, my + 0.16 * k, mz + 0.3 * k], [0, my, mz - 0.04 * k], 42) },
    { namn: '06_nara_vanster', storlek: L, gor: stall([-0.62 * k, my + 0.16 * k, mz + 0.3 * k], [0, my, mz - 0.04 * k], 42) },
    { namn: '07_las_narbild', storlek: L, gor: stall([0.27 * k, my + 0.1 * k, bak - 0.06 * langd], [0, my + 0.01, bak - 0.36 * langd], 40) },
    { namn: '08_uppifran', storlek: L, gor: stall([0, my + 1.05 * k, mz], [0, my, mz], 40, [1, 0, 0]) },
    { namn: '09_pa_10_meter', storlek: S, gor: stall([7, O, 7.2], [0, my, 0]) }
  ];
}
const fri = (p, m, fov, upp, utanFigur) => () => { scen.add(hallare); hallare.position.set(0, 0, 0); skuggor(true); matfigur.visible = !utanFigur; titta(p, m, fov, upp); };
function vyerFigur(lada) {
  const h = lada.max.y, mitt = [0, h * 0.53, 0]; matfigur.position.set(1.3, 0, 0);
  return [
    { namn: '01_pa_3_meter', storlek: S, gor: fri([0, O, 3], mitt) }, { namn: '02_pa_10_meter', storlek: S, gor: fri([0, O, 10], mitt) }, { namn: '03_pa_30_meter', storlek: S, gor: fri([0, O, 30], mitt) },
    { namn: '04_overkropp', storlek: S, gor: fri([0.28, h * 0.87, 1.15], [0, h * 0.8, 0], 45) },
    { namn: '05_sida', storlek: S, gor: fri([3, O, 0], mitt, 0, null, true) }, { namn: '06_bakifran_snett', storlek: S, gor: fri([-1.9, O, -2.3], mitt, 0, null, true) },
    { namn: '07_motljus', storlek: S, gor: fri([-sol2.x * 3, O, -sol2.y * 3], mitt, 0, null, true) },
    { namn: '08_kikare_6x_60_meter', storlek: S, gor: fri([0, O, 60], mitt, 'kikare6') },
    { namn: '09_liggande_telefon_5_meter', storlek: L, gor: fri([0, O, 5], mitt) }
  ];
}
function vyerMiljo(lada) {
  const cx = (lada.min.x + lada.max.x) / 2, cz = (lada.min.z + lada.max.z) / 2, H = lada.max.y, R = Math.hypot(lada.max.x - lada.min.x, lada.max.z - lada.min.z) / 2;
  const d = Math.max(5, Math.min(110, 1.5 * R + 3)), mitt = [cx, Math.max(0.9, Math.min(3.5, H * 0.42)), cz], a = R + d * 0.5;
  matfigur.position.set(lada.min.x - 1.4, 0, lada.max.z + 0.6);
  return [
    { namn: '01_framifran', storlek: L, gor: fri([cx, O, lada.max.z + d * 0.75], mitt) },
    { namn: '02_snett', storlek: L, gor: fri([cx + a * 0.74, O, cz + a * 0.67], mitt) },
    { namn: '03_motljus', storlek: L, gor: fri([cx - sol2.x * a, O, cz - sol2.y * a], mitt) },
    { namn: '04_staende_telefon', storlek: S, gor: fri([cx - R * 0.25, O, lada.max.z + Math.max(4, d * 0.45)], mitt) },
    { namn: '05_nara_ytan', storlek: L, gor: fri([cx + 0.5, 1.5, lada.max.z + 1.6], [cx - 0.2, Math.min(1.35, Math.max(0.3, H * 0.6)), lada.max.z], 50, null, true) },
    { namn: '06_pa_70_meter', storlek: L, gor: fri([cx + 18, O, lada.max.z + 70], mitt) },
    { namn: '07_kikare_6x_150_meter', storlek: L, gor: fri([cx + 30, O, lada.max.z + 150], mitt, 'kikare6') },
    { namn: '08_uppifran', storlek: L, gor: fri([cx, H + 2.9 * R + 3, cz], [cx, 0, cz], 40, [0, 0, -1]) }
  ];
}
// Egna kameralägen: vy=namn:x,y,z:x,y,z[:synfält][:S eller L]. Kameran, punkten den tittar på, synfält i grader (tomt = spelets).
function egnaVyer() { return fraga.getAll('vy').map((s, i) => { const d = s.split(':'); return { namn: `egen_${String(i + 1).padStart(2, '0')}_${(d[0] || 'vy').replace(/[^a-z0-9_]/gi, '')}`, storlek: d[4] === 'S' ? S : L, gor: fri(tre(d[1]), tre(d[2]), parseFloat(d[3]) || undefined) }; }).filter(v => v.gor); }

// --- effektark: en bildserie som spelas på en skylt vänd mot kameran, med spelets sätt att blanda (förmultiplicerat, add = 1 lyser) ---
async function byggEffekt() {
  const adress = fraga.get('ark'), namn = decodeURIComponent((adress || '').split('?')[0].split('/').pop()), kol = tal('kol', 8), radN = tal('rad', 8), rutor = tal('rutor', kol * radN), add = tal('add', 0), hojd = tal('storlek', 2), mittY = tal('mitt', hojd / 2), ljusK = tal('ljus', 1);
  const m = { ark: { namn, kb: 0, w: 0, h: 0, kol, rad: radN, rutor, alfa: 0, kantkvot: null }, laddfel: [] }; let bild = null;
  try { const svar = await fetch(adress); if (!svar.ok) throw new Error('Arket gick inte att hämta (' + svar.status + ').'); const blob = await svar.blob(); m.ark.kb = Math.round(blob.size / 1024); bild = await createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); }
  catch (e) { m.laddfel.push(`${namn}: ${String(e && e.message || e).slice(0, 300)}`); return { m, vyer: [] }; }
  m.ark.w = bild.width; m.ark.h = bild.height;
  { // genomskinlighet, och om kanterna mörknar (då är färgen redan multiplicerad med alfa, eller målad mot svart)
    const c = document.createElement('canvas'), s = Math.min(1, 512 / Math.max(bild.width, bild.height)); c.width = Math.max(1, bild.width * s | 0); c.height = Math.max(1, bild.height * s | 0);
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(bild, 0, 0, c.width, c.height); const d = x.getImageData(0, 0, c.width, c.height).data; let inte = 0, kant = 0, kn = 0, mitten = 0, mn = 0;
    for (let i = 0; i < d.length; i += 4) { const al = d[i + 3], l = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; if (al < 250) inte++; if (al >= 8 && al <= 48) { kant += l; kn++; } else if (al >= 150) { mitten += l; mn++; } }
    m.ark.alfa = +(inte / (d.length / 4)).toFixed(3); m.ark.kantkvot = kn > 50 && mn > 50 && mitten > 0 ? +((kant / kn) / (mitten / mn)).toFixed(2) : null;
  }
  const tex = new THREE.Texture(bild); tex.colorSpace = THREE.SRGBColorSpace; tex.flipY = false; tex.premultiplyAlpha = false; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.needsUpdate = true;
  const yta = new THREE.ShaderMaterial({ uniforms: { ark: { value: tex }, rutnat: { value: new THREE.Vector2(kol, radN) }, ruta: { value: 0 }, farg: { value: new THREE.Vector3(ljusK, ljusK, ljusK) }, add: { value: add } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D ark; uniform vec2 rutnat; uniform float ruta, add; uniform vec3 farg; varying vec2 vUv;
      void main(){ vec2 cell = vec2(mod(ruta, rutnat.x), floor(ruta / rutnat.x)); vec4 t = texture2D(ark, (cell + vec2(vUv.x, 1.0 - vUv.y)) / rutnat); float a = t.a; if (a < 0.004) discard;
        gl_FragColor = vec4(t.rgb * farg, 1.0);
        #include <colorspace_fragment>
        gl_FragColor = vec4(gl_FragColor.rgb * a, a * (1.0 - add)); }`,
    transparent: true, depthWrite: false, depthTest: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
  const bredd = hojd * (bild.width / kol) / (bild.height / radN), skyltar = [-2.7, 2.7].map(x => { const s = new THREE.Mesh(new THREE.PlaneGeometry(bredd, hojd), yta); s.position.set(x, mittY, 0); s.frustumCulled = false; s.renderOrder = 5; scen.add(s); return s; });
  const hack = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.4, 1.2), new THREE.MeshStandardMaterial({ color: 0x1b2611, roughness: 1 })); hack.position.set(-2.7, 1.7, -1.6); hack.castShadow = hack.receiveShadow = true; scen.add(hack);
  matfigur.position.set(0, 0, 0);
  const ruta = andel => { yta.uniforms.ruta.value = Math.min(rutor - 1, Math.floor(andel * rutor)); }, mot = (p, mal, andel, fov) => () => { matfigur.visible = true; titta(p, mal, fov); for (const s of skyltar) s.quaternion.copy(kamera.quaternion); ruta(andel); };
  const sikt = [0, Math.max(1.2, mittY), 0], steg = [0.04, 0.2, 0.4, 0.65, 0.9];
  P.spela = t => ruta((t * tal('fps', 24) / rutor) % 1);
  return { m, vyer: [...steg.map((a, i) => ({ namn: `0${i + 1}_ruta_${Math.round(a * 100)}_procent`, storlek: L, gor: mot([0, O, 9], sikt, a) })),
    { namn: '06_liggande_mot_himlen', storlek: L, gor: mot([1.2, SPEL.oga.ligg, 7], [1.2, mittY + 0.6, 0], 0.4) }, { namn: '07_nara_4_meter', storlek: S, gor: mot([2.7, O, 4], [2.7, Math.max(1.2, mittY), 0], 0.2) },
    { namn: '08_staende_telefon_20_meter', storlek: S, gor: mot([0, O, 20], sikt, 0.4) }] };
}

// --- bygg, mät och visa ---
let nu = null;
P.visa = namn => { const v = P.vyer.find(x => x.namn === namn); if (!v) return null; nu = v; storlek(); pose(v.klipp, v.tid); v.gor(); himmel.uppdatera(20, kamera); ljus.folj(kamera.position); scen.updateMatrixWorld(true);
  renderer.render(scen, kamera); renderer.render(scen, kamera); return { anrop: renderer.info.render.calls, trianglar: renderer.info.render.triangles }; };
async function bygg() {
  let vyer = [];
  if (typ === 'effekt') { const e = await byggEffekt(); P.matt = e.m; vyer = e.vyer; }
  else {
    const filer = await Promise.all(fraga.getAll('modell').map(las)), { m, lada } = mat(filer); P.matt = m; stallIn(filer);
    if (!lada.isEmpty()) vyer = (typ === 'vapen' ? vyerVapen : typ === 'figur' ? vyerFigur : vyerMiljo)(lada, m.punkter).concat(typ === 'vapen' ? [] : egnaVyer());
    // en extra bild för varje klipp som bads om: klipp=Namn eller klipp=Namn@sekund
    const grund = vyer[typ === 'vapen' ? 1 : 0];
    for (const s of fraga.getAll('klipp')) { const [namn, tid] = s.split('@'); if (grund && m.klipp.some(k => k.namn === namn)) vyer.push({ ...grund, namn: `klipp_${namn.replace(/[^a-z0-9_]/gi, '')}`, klipp: namn, tid: tid === undefined ? undefined : parseFloat(tid) }); else P.rader.push({ niva: 'KOLLA', text: `Klippet "${namn}" finns inte i filen.` }); }
  }
  const val = { typ, roll, kravLeder: typ === 'figur' && roll !== 'hander' ? KRAVLEDER : [] };
  P.rader = kontrollera(P.matt, val).concat(P.rader); P.text = somText(P.matt, P.rader, val); P.vyer = vyer;
  document.getElementById('rapport').textContent = P.text;
  const k = document.getElementById('knappar'); for (const v of vyer) { const b = document.createElement('button'); b.textContent = v.namn.replace(/_/g, ' '); b.onclick = () => { P.visa(v.namn); for (const x of k.children) x.classList.toggle('vald', x === b); }; k.appendChild(b); }
  if (vyer[0]) { P.visa(vyer[0].namn); if (k.firstChild) k.firstChild.classList.add('vald'); } else { storlek(); titta([0, O, 6], [0, 1, 0]); }
  addEventListener('resize', () => { if (nu) P.visa(nu.namn); else storlek(); });
  if (!fraga.has('ren')) { const start = performance.now(); (function varv() { requestAnimationFrame(varv); const t = (performance.now() - start) / 1000; if (P.spela && nu) { /* effekten spelas i sin fart */ P.spela(t); } himmel.uppdatera(20 + t, kamera); renderer.render(scen, kamera); })(); }
}
bygg().catch(e => { P.fel = String(e && e.stack || e); document.getElementById('rapport').textContent = 'Provscenen kunde inte byggas.\n' + P.fel; console.error(e); }).finally(() => { P.klar = true; });
