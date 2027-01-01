// Panorama 12 – kikarsikte för Kar 98k, byggt i kod: rör, okular, objektiv, fästen, zoomratt och hårkors med tre stolpar.
// Bilden i linsen ritas av siktbild.js. Samma gränssnitt som rödpunktsiktet (sikte.js).
import { I } from './installningar.js';
import { laggIhop, skapaZoomratt } from './sikte.js';

export const KIKARLAGE = { x: -0.0134, y: 0.223, z: 0 };       // siktets axel i gevärets mått
const RATT_SKALA = 0.62;                                          // zoomvredets storlek (1 = som det var från början)

function harkors(THREE, typ) {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); g.scale(2, 2); const v = g.createRadialGradient(256, 256, 205, 256, 256, 256); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(0.55, 'rgba(0,0,0,0.35)'); v.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = v; g.fillRect(0, 0, 512, 512);
  if (typ === 'stolpar') {          // tre grova stolpar, tunna trådar och en röd punkt i mitten
    g.fillStyle = g.strokeStyle = '#070706'; for (const [x, y, b, h] of [[0, 251, 150, 10], [362, 251, 150, 10], [251, 362, 10, 150]]) g.fillRect(x, y, b, h);
    g.lineWidth = 1.1; for (const [x0, y0, x1, y1] of [[150, 256, 244, 256], [268, 256, 362, 256], [256, 268, 256, 362], [256, 60, 256, 244]]) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
    g.fillStyle = '#ff2a1c'; g.beginPath(); g.arc(256, 256, 2.6, 0, 7); g.fill();
  } else if (typ === 'skala') {     // fin röd skala med siffror nedåt, och tre ihåliga stolpar
    g.strokeStyle = '#070706'; g.lineWidth = 1.4; for (const [x, y, b, h] of [[14, 251, 84, 10], [414, 251, 84, 10], [251, 414, 10, 84]]) g.strokeRect(x, y, b, h);
    const s = (x0, y0, x1, y1, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }; g.strokeStyle = g.fillStyle = '#e0261a'; s(98, 256, 248, 256, 1.1); s(264, 256, 414, 256, 1.1); s(256, 140, 256, 248, 1.1); s(256, 264, 256, 414, 1.1);
    g.font = '600 11px system-ui, sans-serif'; g.textBaseline = 'middle'; for (let i = 1; i <= 10; i++) { const l = i % 2 ? 5 : 10, d = i * 15; s(256 - d, 256 - l, 256 - d, 256 + l, 0.9); s(256 + d, 256 - l, 256 + d, 256 + l, 0.9); s(256 - l, 256 + d, 256 + l, 256 + d, 0.9); if (i % 2 === 0) g.fillText(String(i), 272, 256 + d); }
    g.beginPath(); g.arc(256, 256, 1.5, 0, 7); g.fill();
  } else if (typ === 'tunt') {      // tunt svart kors rakt igenom
    g.strokeStyle = '#070706'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(0, 256); g.lineTo(512, 256); g.moveTo(256, 0); g.lineTo(256, 512); g.stroke();
  } else if (typ === 'zf39') {
  g.strokeStyle = g.fillStyle = '#080807'; g.lineWidth = 3.4; for (const [a, b, d, e] of [[0, 256, 176, 256], [336, 256, 512, 256]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(d, e); g.stroke(); }
  g.fillRect(254.2, 300, 3.6, 212); g.beginPath(); g.moveTo(256, 256); g.lineTo(257.8, 302); g.lineTo(254.2, 302); g.fill();          // spetsen på den nedre stolpen är siktpunkten
  g.lineWidth = 0.9; g.beginPath(); g.moveTo(176, 256); g.lineTo(244, 256); g.moveTo(268, 256); g.lineTo(336, 256); g.stroke();
  } else if (typ === 'm84') {       // lodrät stolpe och en vågrät tråd. Stolpens topp är siktpunkten
    g.fillStyle = g.strokeStyle = '#080807'; g.beginPath(); g.moveTo(256, 256); g.lineTo(258.6, 264); g.lineTo(258.6, 512); g.lineTo(253.4, 512); g.lineTo(253.4, 264); g.fill(); g.lineWidth = 1; g.beginPath(); g.moveTo(0, 256); g.lineTo(512, 256); g.stroke();
  } else {        // tunna hårkors: 'm1903' har korta streck utåt, 'mil' har tätare streck på båda axlarna
    const linje = (x0, y0, x1, y1) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }, mil = typ === 'mil', steg = mil ? 22 : 40;
    for (const [bredd, farg] of [[mil ? 2.2 : 2.4, 'rgba(235,235,225,0.16)'], [mil ? 0.95 : 1.1, '#070706']]) {
      g.strokeStyle = farg; g.lineWidth = bredd; linje(20, 256, 492, 256); linje(256, 20, 256, 492);
      for (let i = 1; i * steg < 200; i++) { const l = (mil ? i % 2 === 0 : i % 2 === 0) ? 8 : 4; for (const s of [-1, 1]) { linje(256 + s * i * steg, 256 - l, 256 + s * i * steg, 256 + (mil ? l : 0)); linje(256 - (mil ? l : 0), 256 + s * i * steg, 256 + l, 256 + s * i * steg); } }
    }
    g.fillStyle = '#070706'; g.beginPath(); g.arc(256, 256, mil ? 1.7 : 2, 0, 7); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// En genomskinlig punkt tills vapnet används första gången. Då ritas hårkorset: fem färdiga hårkors tog annars 5 MB bildminne var, fast bara ett syns.
function tomBild(THREE) { const t = new THREE.DataTexture(new Uint8Array(4), 1, 1); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; }
// val: typ = hårkors, zoomId = vilken inställning ratten ändrar, front = objektivets radie, langd = hur långt fram röret når.
export function skapaKikarsikte(THREE, bildTextur, { typ = 'zf39', zoomId = 'kikarZoom', front = 0.0185, langd = 0 } = {}) {
  const fasta = [], g = new THREE.Group(); g.name = 'kikarsikte'; g.position.set(KIKARLAGE.x, KIKARLAGE.y, KIKARLAGE.z);
  const svart = new THREE.MeshStandardMaterial({ color: 0x1b1c1e, roughness: 0.5, metalness: 0.75, envMapIntensity: 0.9, side: THREE.DoubleSide }), blank = new THREE.MeshStandardMaterial({ color: 0x34363a, roughness: 0.42, metalness: 0.85, side: THREE.DoubleSide });
  const lagg = (geo, mat, x = 0, y = 0, z = 0, rx = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.x = rx; m.frustumCulled = false; g.add(m); if (mat === svart || mat === blank) fasta.push(m); return m; };
  const ror = (r0, r1, z0, z1, mat = svart) => lagg(new THREE.CylinderGeometry(r1, r0, z1 - z0, 32, 1, true), mat, 0, 0, (z0 + z1) / 2, Math.PI / 2);      // r0 vid z0 (fram), r1 vid z1 (bak)
  ror(front, front, -0.13 - langd, -0.085); ror(front, 0.0125, -0.085, -0.065); ror(0.0125, 0.0125, -0.065, 0.125); ror(0.0125, 0.0175, 0.125, 0.15); ror(0.0175, 0.0175, 0.15, 0.2);
  lagg(new THREE.RingGeometry(0.0145, 0.0175, 40), svart, 0, 0, 0.2); lagg(new THREE.CircleGeometry(front, 28), svart, 0, 0, -0.128 - langd);
  for (const z of [-0.035, 0.085]) { ror(0.015, 0.015, z - 0.008, z + 0.008, blank); lagg(new THREE.BoxGeometry(0.012, 0.032, 0.014), blank, 0, -0.027, z); }
  lagg(new THREE.CylinderGeometry(0.008, 0.009, 0.014, 18), blank, 0, 0.018, 0.03);
  const { grupp: ratt, stall } = skapaZoomratt(THREE, blank); ratt.scale.setScalar(RATT_SKALA); ratt.position.set(0.0255 - 0.0055 * (1 - RATT_SKALA), 0, 0.165); ratt.rotation.z = -Math.PI / 2; g.add(ratt); laggIhop(THREE, g, fasta);
  // linsen: bilden, och hårkorset ovanpå
  const lins = lagg(new THREE.CircleGeometry(0.0147, 48), new THREE.MeshBasicMaterial({ map: bildTextur, fog: false }), 0, 0, 0.195), kors = lagg(new THREE.CircleGeometry(0.0147, 48), new THREE.MeshBasicMaterial({ map: tomBild(THREE), transparent: true, depthWrite: false, fog: false, toneMapped: false }), 0, 0, 0.1953); kors.renderOrder = 22;
  const mork = new THREE.Color(0x0a0d10), ljus = new THREE.Color(0xffffff);
  let kt = null; const bilder = {}, vilket = () => I.harkors && I.harkors !== 'eget' && I.harkors !== 'vapnets' ? I.harkors : typ;      // hårkorset går att byta i inställningarna
  return { grupp: g, rattZoom: ratt, zoomId, korsbild: () => I.harkors && I.harkors !== 'eget' ? kors.material.map : null, uppdatera(dt, _px, ads) { stall(I[zoomId], dt); const v = vilket(); if (v !== kt) { kt = v; kors.material.map = bilder[v] = bilder[v] || harkors(THREE, v); kors.material.needsUpdate = true; } lins.material.color.copy(mork).lerp(ljus, Math.max(0, ads * 4 - 3)); kors.material.opacity = 1; } };      // linsen är mörk tills ögat är bakom den
}
