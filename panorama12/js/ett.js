// PROV: banan EttHus. Gångytor, ekbro 20 m, Maison 12 och vatten. Bara i den här kopian.
import { brytUpp } from './murbrytning.js';
import { byggBro } from './bro.js';
import { skapaFlod, vassruggar } from './flod.js';
export function ettMark(mark, ett) {
  const H = ett.rahojd = mark.hojd, L = ett.gang.map(g => ({ ...g, c: Math.cos(g.rot), s: Math.sin(g.rot) }));
  const pa = (x, z) => L.find(g => { const a = x - g.x, b = z - g.z; return Math.abs(a * g.c - b * g.s) <= g.bx && Math.abs(a * g.s + b * g.c) <= g.bz; });
  // Stabsplatsen har en egen, finare höjdkarta (25 cm), så att löpgraven och värnen går att gå i. S.h är millimeter över S.y, rad för rad.
  const S = ett.stab, sc = S && Math.cos(S.rot), ss = S && Math.sin(S.rot), h0 = !S ? H : (x, z) => {
    const dx = x - S.x, dz = z - S.z; if (Math.abs(dx) > S.r || Math.abs(dz) > S.r || dx * dx + dz * dz > S.r * S.r) return H(x, z);
    const m = (S.n - 1) / 2, a = (dx * sc - dz * ss) / S.ruta + m, b = (dx * ss + dz * sc) / S.ruta + m, i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, k = j * S.n + i, h = S.h;
    return S.y + ((h[k] * (1 - u) + h[k + 1] * u) * (1 - v) + (h[k + S.n] * (1 - u) + h[k + S.n + 1] * u) * v) / 1000;
  };
  mark.hojd = (x, z) => { const g = pa(x, z); return g ? Math.max(H(x, z), g.y) : h0(x, z); };
  const vd = mark.vattendjup; mark.vattendjup = (x, z) => pa(x, z) ? 0 : vd(x, z);
  const su = mark.stegunderlag; mark.stegunderlag = (x, z) => { const g = pa(x, z); return g ? (g.namn === 'bro' ? 'trabro' : 'tra') : su(x, z); };
}
// Dagsljuset inne i Maison 12: fyra fönster och två dörrar, och en mellanvägg (js/bana/ljus.js, opt.rum). Måtten är husets egna.
export const rumsljus = ett => ({ x: ett.hus.x, y: ett.hus.y, z: ett.hus.z, rot: ett.hus.rot, hx: 4.32, hz: 2.84, y0: -0.2, y1: 2.95, vagg: 1.35, botten: 0.1, styrka: 3.4, oppningar: [[-2.65, 1.55, -2.85, 1.6], [2.85, 1.55, -2.85, 1.6], [-2.65, 1.55, 2.85, 1.6], [2.85, 1.55, 2.85, 1.6], [0, 1.1, -2.85, 2.4], [0, 1.1, 2.85, 2.4]] });
export async function ettSaker(THREE, { scen, laddare, mapp, ett, himmel = null, grans = null, placering = [] }) {
  const g = ett.gang[0], tex = await laddare.textur('texturer/aa/ek.webp'); tex.colorSpace = THREE.SRGBColorSpace;
  const bro = new THREE.Mesh(byggBro(THREE, 20.196, 5), new THREE.MeshStandardMaterial({ name: 'ekbro', map: tex, vertexColors: true, roughness: .92, side: THREE.DoubleSide }));
  bro.position.set(g.x, g.y, g.z); bro.rotation.y = g.rot; bro.castShadow = bro.receiveShadow = true; bro.name = 'Ekbro';
  // Bron i två nivåer, efter avstånd och synfält, så att kikarsiktet visar den fina
  const broF = new THREE.Mesh(byggBro(THREE, 20.196, 5, true), bro.material), broL = new THREE.LOD(), q1 = new THREE.Vector3(); broF.position.copy(bro.position); broF.rotation.copy(bro.rotation); broF.receiveShadow = true; broF.name = 'Ekbro-fjarran'; broL.name = 'Ekbron'; broL.addLevel(bro, 0); broL.addLevel(broF, 48);
  broL.update = kam => { q1.setFromMatrixPosition(kam.matrixWorld); const d = Math.hypot(q1.x - g.x, q1.z - g.z), nara = d * Math.tan((kam.fov || 60) * Math.PI / 360) / 0.577 < 48; bro.visible = nara; broF.visible = !nara; bro.castShadow = d < 75; }; scen.add(broL);      // brons skugga behövs bara när man är nära den
  // Huset i tre nivåer. Nivån väljs efter avstånd OCH synfält, så att kikarsiktet visar närnivån.
  const s = new THREE.LOD(); s.name = 'Maison12'; s.position.set(ett.hus.x, ett.hus.y, ett.hus.z); s.rotation.y = ett.hus.rot;
  // De tre filerna har samma bilder. Alla nivåer delar närnivåns, så tar huset plats en gång i bildminnet.
  const bild = new Map(), dela = m => { if (!m.map) return; const b = bild.get(m.name); if (!b) bild.set(m.name, m.map); else if (b !== m.map) { m.map.dispose(); m.map = b; } };
  for (const [i, m] of [0, 25, 60].entries()) { const h = await laddare.glb(mapp + 'Maison_12_V3_L' + i + '.glb'); if (!h) throw new Error('huset saknas'); h.scene.traverse(o => { if (o.userData && Number.isFinite(o.userData.angle)) o.rotation.y = o.userData.angle; if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = !o.isSkinnedMesh; for (const y of [].concat(o.material)) { dela(y); if (y.name === 'stone') brytUpp(THREE, y); } } }); s.addLevel(h.scene, m); }
  const p1 = new THREE.Vector3(), p2 = new THREE.Vector3(); s.update = kam => { const d = p1.setFromMatrixPosition(kam.matrixWorld).distanceTo(p2.setFromMatrixPosition(s.matrixWorld)) * Math.tan((kam.fov || 60) * Math.PI / 360) / 0.577; const n = d > 60 ? 2 : d > 25 ? 1 : 0; s.levels.forEach((l, i) => { l.object.visible = i === n; }); };
  s.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(s.levels[0].object); scen.add(s);
  for (const l of s.levels) l.object.traverse(o => { if (o.isSkinnedMesh) { o.computeBoundingSphere(); o.boundingSphere.radius += 1.5; o.frustumCulled = true; } });      // huset ritas inte när det står bakom ryggen (1,5 m är till för dörrar som öppnas)
  const v = ett.flod && himmel && grans ? skapaFlod(THREE, { hojd: ett.rahojd, omr: { x0: grans.x0, x1: grans.x1, z0: ett.flod[0], z1: ett.flod[1] }, himmel, bro: g, vass: vassruggar(placering) }) : new THREE.Mesh(new THREE.PlaneGeometry(228, 600), new THREE.MeshStandardMaterial({ name: 'ett_vatten', color: 0x2f3a2c, roughness: .12, metalness: 0, transparent: true, opacity: .86 })); if (v.name !== 'vatten') { v.rotation.x = -Math.PI / 2; v.name = 'vatten'; } scen.add(v);
  globalThis.__ett = { hus: [b.min.toArray(), b.max.toArray()], bro, s, v };
}
