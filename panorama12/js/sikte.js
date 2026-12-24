// Panorama 12 – rödpunktsikte byggt i kod: fäste, tub, glas och en ratt till höger för zoomen.
// Den röda pricken ligger "i oändligheten" längs siktets axel och syns bara genom glaset (som i ett riktigt sikte).
// Vrid ratten uppåt för att zooma in och neråt för att zooma ut. Den klickar och vrids synligt.
import { I } from './installningar.js';

export const SIKTLAGE = { x: -0.0125, y: 0.221, z: -0.06 };       // siktets mitt i gevärets mått (m): framme på handskyddet, så att laddluckan är fri
const TUB_R = 0.0215, GLAS_R = 0.0185, TUB_L = 0.064, RATT_R = 0.0092, RATT_H = 0.011, KLICK_VARV = 16, PRICK_AVST = 80;
export const ZOOMSTEG = 0.1;           // så mycket ändrar ett klick
// Zoomratten: samma ratt sitter på båda siktena. stall() vrider den mjukt till rätt läge.
export function skapaZoomratt(THREE, blank) {
  const r = new THREE.Group(), sm = new THREE.MeshStandardMaterial({ map: rander(THREE, 24), roughness: 0.5, metalness: 0.8, envMapIntensity: 0.9 }), tm = new THREE.MeshStandardMaterial({ map: rattTopp(THREE, 'Z'), roughness: 0.5, metalness: 0.5, envMapIntensity: 0.6 });
  const c = new THREE.Mesh(new THREE.CylinderGeometry(RATT_R, RATT_R, RATT_H, 20), [sm, tm, tm]), fot = new THREE.Mesh(new THREE.CylinderGeometry(RATT_R * 0.72, RATT_R * 0.8, 0.005, 16), blank); fot.position.y = -RATT_H / 2 - 0.0022; c.frustumCulled = fot.frustumCulled = false; r.add(c, fot); let visad = null;
  return { grupp: r, stall(zoom, dt) { const m = (zoom - 1) / ZOOMSTEG; if (visad === null) visad = m; visad += (m - visad) * (1 - Math.exp(-dt / 0.045)); c.rotation.y = -visad / KLICK_VARV * Math.PI * 2; } };
}

function rander(THREE, antal, ljus = '#5b5d60', mork = '#1b1c1e') { const c = document.createElement('canvas'); c.width = 128; c.height = 16; const g = c.getContext('2d'); g.fillStyle = mork; g.fillRect(0, 0, 128, 16); g.fillStyle = ljus; for (let i = 0; i < antal; i++) g.fillRect(i * 128 / antal, 0, 128 / antal * 0.5, 16); const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; }
function rattTopp(THREE, text) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#232427'; g.beginPath(); g.arc(64, 64, 64, 0, 7); g.fill(); g.strokeStyle = '#8b8d90'; g.lineWidth = 3; for (let i = 0; i < KLICK_VARV; i++) { const a = i / KLICK_VARV * Math.PI * 2; g.beginPath(); g.moveTo(64 + Math.cos(a) * 50, 64 + Math.sin(a) * 50); g.lineTo(64 + Math.cos(a) * 61, 64 + Math.sin(a) * 61); g.stroke(); } g.fillStyle = '#f2f2ee'; g.fillRect(60, 6, 8, 40); g.font = 'bold 34px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 64, 84); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function pricktextur(THREE) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,120,95,1)'); gr.addColorStop(0.3, 'rgba(255,45,30,1)'); gr.addColorStop(0.46, 'rgba(235,20,12,0.95)'); gr.addColorStop(0.6, 'rgba(60,0,0,0.5)'); gr.addColorStop(1, 'rgba(30,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

export function skapaSikte(THREE, bildTextur) {
  const g = new THREE.Group(); g.name = 'sikte'; g.position.set(SIKTLAGE.x, SIKTLAGE.y, SIKTLAGE.z);
  const svart = new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.55, metalness: 0.75, envMapIntensity: 0.9, side: THREE.DoubleSide }), blank = new THREE.MeshStandardMaterial({ color: 0x3a3c3f, roughness: 0.4, metalness: 0.9, envMapIntensity: 1, side: THREE.DoubleSide });
  const lagg = (geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = false; m.frustumCulled = false; g.add(m); return m; };
  // tub (öppen i båda ändar), ändringar och fäste
  lagg(new THREE.CylinderGeometry(TUB_R, TUB_R, TUB_L, 28, 1, true), svart, 0, 0, 0, Math.PI / 2);
  lagg(new THREE.CylinderGeometry(GLAS_R, GLAS_R, TUB_L, 28, 1, true), svart, 0, 0, 0, Math.PI / 2);
  for (const z of [-TUB_L / 2, TUB_L / 2]) lagg(new THREE.RingGeometry(GLAS_R, TUB_R, 28), svart, 0, 0, z, 0, z < 0 ? Math.PI : 0);
  for (const z of [-0.019, 0.019]) { lagg(new THREE.CylinderGeometry(TUB_R + 0.0028, TUB_R + 0.0028, 0.011, 24, 1, true), blank, 0, 0, z, Math.PI / 2); for (const dz of [-0.0055, 0.0055]) lagg(new THREE.RingGeometry(TUB_R, TUB_R + 0.0028, 24), blank, 0, 0, z + dz, 0, dz < 0 ? Math.PI : 0); lagg(new THREE.BoxGeometry(0.02, 0.017, 0.011), blank, 0, -TUB_R - 0.006, z); }
  lagg(new THREE.BoxGeometry(0.026, 0.008, 0.092), svart, 0, -TUB_R - 0.0165, 0);                           // skena mot handskyddet
  lagg(new THREE.CylinderGeometry(0.007, 0.007, 0.009, 14), blank, -TUB_R - 0.004, 0, 0, 0, 0, Math.PI / 2); // batterilock till vänster
  // glas: svagt tonat, och det märker ut var pricken får synas
  const glasMat = new THREE.MeshBasicMaterial({ color: 0xffb36b, transparent: true, opacity: 0.07, depthWrite: false, fog: false, toneMapped: false, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp, stencilZFail: THREE.KeepStencilOp, stencilFail: THREE.KeepStencilOp });
  const glas = lagg(new THREE.CircleGeometry(GLAS_R, 28), glasMat, 0, 0, 0.012); glas.renderOrder = 20;
  // pricken
  const prickMat = new THREE.SpriteMaterial({ map: pricktextur(THREE), transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc, stencilZPass: THREE.KeepStencilOp, stencilFail: THREE.KeepStencilOp, stencilZFail: THREE.KeepStencilOp });
  const prick = new THREE.Sprite(prickMat); prick.position.set(0, 0, -PRICK_AVST); prick.renderOrder = 21; prick.frustumCulled = false; g.add(prick);
  // bilden i glaset: syns bara när man siktar. Vid 1× är den likadan som omgivningen.
  const bildMat = new THREE.MeshBasicMaterial({ map: bildTextur, transparent: true, opacity: 0, depthWrite: false, fog: false }), bild = lagg(new THREE.CircleGeometry(GLAS_R, 36), bildMat, 0, 0, 0.0118); bild.renderOrder = 19;
  const { grupp: rattZoom, stall } = skapaZoomratt(THREE, blank); rattZoom.position.set(TUB_R + 0.0045 + RATT_H / 2, 0, 0); rattZoom.rotation.z = -Math.PI / 2; g.add(rattZoom);
  function uppdatera(dt, radPerPx, ads) {
    stall(I.siktZoom, dt); bild.visible = ads > 0.85; bildMat.opacity = Math.max(0, Math.min(1, (ads - 0.85) / 0.12));
    const s = I.prickStorlek * radPerPx * PRICK_AVST / 0.5; prick.scale.set(s, s, 1); prickMat.opacity = Math.min(1, I.prickLjus);      // pricken är lika många bildpunkter stor oavsett förstoring
  }
  return { grupp: g, rattZoom, zoomId: 'siktZoom', uppdatera };
}
