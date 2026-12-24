// Panorama 12 – kikarsikte för Kar 98k, byggt i kod: rör, okular, objektiv, fästen, zoomratt och hårkors med tre stolpar.
// Bilden i linsen ritas av siktbild.js. Samma gränssnitt som rödpunktsiktet (sikte.js).
import { I } from './installningar.js';
import { skapaZoomratt } from './sikte.js';

export const KIKARLAGE = { x: -0.0134, y: 0.223, z: 0 };       // siktets axel i gevärets mått

function harkors(THREE) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), v = g.createRadialGradient(256, 256, 205, 256, 256, 256); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(0.55, 'rgba(0,0,0,0.35)'); v.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = v; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = g.fillStyle = '#080807'; g.lineWidth = 7; for (const [a, b, d, e] of [[0, 256, 176, 256], [336, 256, 512, 256]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(d, e); g.stroke(); }
  g.fillRect(252, 300, 8, 212); g.beginPath(); g.moveTo(256, 256); g.lineTo(260, 302); g.lineTo(252, 302); g.fill();          // spetsen på den nedre stolpen är siktpunkten
  g.lineWidth = 1.6; g.beginPath(); g.moveTo(176, 256); g.lineTo(244, 256); g.moveTo(268, 256); g.lineTo(336, 256); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export function skapaKikarsikte(THREE, bildTextur) {
  const g = new THREE.Group(); g.name = 'kikarsikte'; g.position.set(KIKARLAGE.x, KIKARLAGE.y, KIKARLAGE.z);
  const svart = new THREE.MeshStandardMaterial({ color: 0x1b1c1e, roughness: 0.5, metalness: 0.75, envMapIntensity: 0.9, side: THREE.DoubleSide }), blank = new THREE.MeshStandardMaterial({ color: 0x34363a, roughness: 0.42, metalness: 0.85, side: THREE.DoubleSide });
  const lagg = (geo, mat, x = 0, y = 0, z = 0, rx = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.x = rx; m.frustumCulled = false; g.add(m); return m; };
  const ror = (r0, r1, z0, z1, mat = svart) => lagg(new THREE.CylinderGeometry(r1, r0, z1 - z0, 32, 1, true), mat, 0, 0, (z0 + z1) / 2, Math.PI / 2);      // r0 vid z0 (fram), r1 vid z1 (bak)
  ror(0.0185, 0.0185, -0.13, -0.085); ror(0.0185, 0.0125, -0.085, -0.065); ror(0.0125, 0.0125, -0.065, 0.125); ror(0.0125, 0.0175, 0.125, 0.15); ror(0.0175, 0.0175, 0.15, 0.2);
  lagg(new THREE.RingGeometry(0.0145, 0.0175, 40), svart, 0, 0, 0.2); lagg(new THREE.CircleGeometry(0.0185, 28), svart, 0, 0, -0.128);
  for (const z of [-0.035, 0.085]) { ror(0.015, 0.015, z - 0.008, z + 0.008, blank); lagg(new THREE.BoxGeometry(0.012, 0.032, 0.014), blank, 0, -0.027, z); }
  lagg(new THREE.CylinderGeometry(0.008, 0.009, 0.014, 18), blank, 0, 0.018, 0.03);
  const { grupp: ratt, stall } = skapaZoomratt(THREE, blank); ratt.position.set(0.0255, 0, 0.165); ratt.rotation.z = -Math.PI / 2; g.add(ratt);
  // linsen: bilden, och hårkorset ovanpå
  const lins = lagg(new THREE.CircleGeometry(0.0147, 48), new THREE.MeshBasicMaterial({ map: bildTextur, fog: false }), 0, 0, 0.195), kors = lagg(new THREE.CircleGeometry(0.0147, 48), new THREE.MeshBasicMaterial({ map: harkors(THREE), transparent: true, depthWrite: false, fog: false, toneMapped: false }), 0, 0, 0.1953); kors.renderOrder = 22;
  const mork = new THREE.Color(0x0a0d10), ljus = new THREE.Color(0xffffff);
  return { grupp: g, rattZoom: ratt, zoomId: 'kikarZoom', uppdatera(dt, _px, ads) { stall(I.kikarZoom, dt); lins.material.color.copy(mork).lerp(ljus, Math.max(0, ads * 4 - 3)); kors.material.opacity = 1; } };      // linsen är mörk tills ögat är bakom den
}
