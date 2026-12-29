// Panorama 12 – grammofonen på en bänk vid en husvägg. Egen enkel modell tills en finare finns. Skivan snurrar när musiken spelar (js/musik.js).
// Platsen: mitt på bänken (x, z) och rot = åt vilket håll den som sitter på bänken tittar (0 = −z, medsols, som soldaternas riktning).
export const GRAMMOFONPLATS = { falt: { x: -16.02, z: 89.34, rot: 0.07 }, byn: { x: -17.68, z: 11.95, rot: 4.672 }, prick: { x: -5.04, z: 150.4, rot: 1.571 } };
export function skapaGrammofon(THREE, { scen, K, hojd, plats }) {
  const { x, z, rot } = plats, mark = hojd(x, z), g = new THREE.Group(); g.position.set(x, mark, z); g.rotation.y = -rot;
  const tra = new THREE.MeshStandardMaterial({ color: 0x6b5138, roughness: 0.85 }), lada = new THREE.MeshStandardMaterial({ color: 0x4a2817, roughness: 0.45 }), massing = new THREE.MeshStandardMaterial({ color: 0xa8843f, roughness: 0.32, metalness: 0.85, side: THREE.DoubleSide }), svart = new THREE.MeshStandardMaterial({ color: 0x111112, roughness: 0.28 }), lapp = new THREE.MeshStandardMaterial({ color: 0x8e2f26, roughness: 0.7 });
  const del = (geo, m, px, py, pz, till = g) => { const o = new THREE.Mesh(geo, m); o.position.set(px, py, pz); o.castShadow = o.receiveShadow = true; till.add(o); return o; }, box = (b, h, d) => new THREE.BoxGeometry(b, h, d);
  for (const s of [-1, 0, 1]) del(box(1.5, 0.035, 0.115), tra, 0, 0.45, s * 0.125); for (const s of [-1, 1]) { del(box(0.06, 0.44, 0.34), tra, s * 0.62, 0.215, 0); } del(box(1.2, 0.06, 0.04), tra, 0, 0.25, 0);
  // lådan med skivtallrik, arm, vev och tratt. Tratten pekar framåt, ut från väggen.
  const L = new THREE.Group(); L.position.set(0.28, 0.468, 0); g.add(L); del(box(0.34, 0.15, 0.34), lada, 0, 0.075, 0, L); del(box(0.37, 0.022, 0.37), lada, 0, 0.011, 0, L); del(box(0.37, 0.018, 0.37), lada, 0, 0.156, 0, L);
  const tallrik = new THREE.Group(); tallrik.position.set(-0.01, 0.17, -0.02); L.add(tallrik); del(new THREE.CylinderGeometry(0.128, 0.128, 0.008, 28), svart, 0, 0, 0, tallrik); del(new THREE.CylinderGeometry(0.043, 0.043, 0.0095, 20), lapp, 0, 0, 0, tallrik); del(box(0.03, 0.0102, 0.012), massing, 0.024, 0, 0, tallrik);
  const vev = del(new THREE.CylinderGeometry(0.006, 0.006, 0.1, 8), massing, 0.22, 0.08, 0, L); vev.rotation.z = Math.PI / 2; del(new THREE.CylinderGeometry(0.006, 0.006, 0.08, 8), massing, 0.268, 0.045, 0, L); const handtag = del(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 10), tra, 0.29, 0.008, 0, L); handtag.rotation.z = Math.PI / 2;
  const hals = new THREE.CatmullRomCurve3([[0.03, 0.18, 0.02], [0.13, 0.2, 0.1], [0.13, 0.27, 0.15], [0.08, 0.36, 0.13], [0.02, 0.41, 0.03]].map(p => new THREE.Vector3(...p))); del(new THREE.TubeGeometry(hals, 24, 0.013, 10), massing, 0, 0, 0, L);
  const profil = []; for (let i = 0; i <= 14; i++) { const u = i / 14; profil.push(new THREE.Vector2(0.014 + 0.205 * u ** 2.3, u * 0.36)); } const tratt = del(new THREE.LatheGeometry(profil, 24), massing, 0.02, 0.41, 0.03, L); tratt.rotation.x = -1.02;      // öppningen framåt och uppåt
  // tre skivor i fodral bredvid
  const kraft = new THREE.MeshStandardMaterial({ color: 0xa88f66, roughness: 0.95 }); [[-0.3, 0.03, 0.2], [-0.33, -0.01, -0.15], [-0.28, 0, 0.5]].forEach(([px, pz, v], i) => { const o = del(box(0.26, 0.006, 0.26), kraft, px, 0.472 + i * 0.0065, pz); o.rotation.y = v; });
  scen.add(g); K.laggLada({ x, z, bx: 0.76, bz: 0.2, rot, y0: mark - 0.2, y1: mark + 0.62, material: 'tra', namn: 'bänk' });
  return { x, z, mark, rot, grupp: g, ljudpunkt: { x, y: mark + 0.95, z }, steg(dt, spelar) { if (spelar) { tallrik.rotation.y -= dt * 8.17; } } };      // 78 varv i minuten
}
