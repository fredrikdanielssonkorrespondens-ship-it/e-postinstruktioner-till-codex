// Panorama 12 – händer och underarmar i förstaperson, byggda i kod. Varje hand är formad som ett grepp runt gevärets
// kolvhals eller framstock (oval genomskärning) och sitter fast i en grepp-punkt på vapnet – därför följer händerna
// alltid med vapnet, även när man kryper. Underarmen dras från armbågen till handleden varje bildruta.
import { mergeGeometries } from './vendor/BufferGeometryUtils.js';

// Hand som griper runt en oval stång längs z (halva bredden rx, halva höjden ry). Vinklar i grader, sett bakifrån
// (0 = höger, 90 = upp, 180 = vänster, -90 = under).
//   handflata: var handflatan ligger an.  fingrar: [från, till].  tumme: [från, till].  handled: punkt där underarmen tar vid.
export function greppHand(THREE, o) {
  const D = Math.PI / 180, delar = [], rx = o.rx, ry = o.ry, V = THREE.Vector3, Q = THREE.Quaternion, M = THREE.Matrix4, ett = new V(1, 1, 1);
  const pa = (a, ut) => [Math.cos(a) * (rx + ut), Math.sin(a) * (ry + ut)];
  const kapsel = (r, l, x, y, z, rz) => { const g = new THREE.CapsuleGeometry(r, l, 3, 8); g.applyMatrix4(new M().compose(new V(x, y, z), new Q().setFromEuler(new THREE.Euler(0, 0, rz)), ett)); delar.push(g); };
  const bage = (a0, a1, z, tjock, led, ut = tjock * 0.9) => { const steg = (a1 - a0) / led; for (let i = 0; i < led; i++) { const p0 = pa((a0 + steg * i) * D, ut), p1 = pa((a0 + steg * (i + 1)) * D, ut), dx = p1[0] - p0[0], dy = p1[1] - p0[1]; kapsel(tjock * (1 - i * 0.06), Math.hypot(dx, dy) * 0.9, (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, z, Math.atan2(dy, dx) - Math.PI / 2); } };
  const fz = [-0.031, -0.0105, 0.0095, 0.029], langd = [0.94, 1, 0.97, 0.86];
  for (let k = 0; k < 4; k++) { const [a0, a1] = o.fingrar; bage(a0, a0 + (a1 - a0) * langd[k] * (k === 0 && o.pekfinger ? o.pekfinger : 1), fz[k], 0.0088, 4); }
  bage(o.tumme[0], o.tumme[1], o.tummeZ ?? -0.034, 0.0102, 3);
  // knogar: liten rundning där fingrarna börjar
  { const p = pa(o.fingrar[0] * D, 0.012); for (let k = 0; k < 4; k++) { const g = new THREE.SphereGeometry(0.0118, 8, 6); g.translate(p[0], p[1], fz[k]); delar.push(g); } }
  // handflata / handrygg: tillplattat klot som ligger an mot stocken
  const ap = o.handflata * D, pc = pa(ap, 0.013), pz = o.handZ ?? 0;
  { const g = new THREE.SphereGeometry(1, 14, 10); g.applyMatrix4(new M().compose(new V(pc[0], pc[1], pz), new Q().setFromEuler(new THREE.Euler(0, 0, ap)), new V(0.0165, 0.045, 0.047))); delar.push(g); }
  // handled: kort tjockare del ut mot underarmen
  const hl = new V(...o.handled), start = new V(pc[0], pc[1], pz).lerp(hl, 0.18), rikt = hl.clone().sub(start), L = rikt.length();
  { const g = new THREE.CapsuleGeometry(0.027, L, 3, 10); g.scale(1, 1, 0.8); g.applyMatrix4(new M().compose(start.clone().lerp(hl, 0.5), new Q().setFromUnitVectors(new V(0, 1, 0), rikt.clone().normalize()), ett)); delar.push(g); }
  for (const g of delar) g.deleteAttribute('uv');
  const hand = new THREE.Mesh(mergeGeometries(delar), o.material); hand.castShadow = false; hand.receiveShadow = false; hand.frustumCulled = false;
  hand.userData.handled = hl; hand.userData.ut = rikt.clone().normalize();
  return hand;
}
// Underarm i uniformstyg: avsmalnande rör med manschett. Ställs mellan armbåge och handled med stall().
export function underarm(THREE, tyg) {
  const g = new THREE.CylinderGeometry(0.037, 0.05, 1, 12, 1, false); g.translate(0, 0.5, 0);             // y = 0 vid armbågen, 1 vid handleden
  const m = new THREE.Mesh(g, tyg), manschett = new THREE.Mesh(new THREE.CylinderGeometry(0.041, 0.0405, 0.05, 12), tyg); m.add(manschett); m.frustumCulled = false; manschett.frustumCulled = false;
  const upp = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3();
  m.userData.stall = (armbage, handled) => { d.copy(handled).sub(armbage); const L = Math.max(0.05, d.length()); m.position.copy(armbage); m.quaternion.setFromUnitVectors(upp, d.multiplyScalar(1 / L)); m.scale.set(1, L, 1); manschett.scale.set(1, 1 / L, 1); manschett.position.y = 1 - 0.028 / L; };
  return m;
}
export function handmaterial(THREE) {
  return { hud: new THREE.MeshStandardMaterial({ color: 0xa98468, roughness: 0.62, metalness: 0, envMapIntensity: 0.45 }), tyg: new THREE.MeshStandardMaterial({ color: 0x66643f, roughness: 1, metalness: 0, envMapIntensity: 0.2 }) };
}
