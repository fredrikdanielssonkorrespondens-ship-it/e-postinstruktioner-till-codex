// Panorama 12 – hjälmen eller mössan flyger av när någon faller (Fredrik 28 december). Egen del.
// I soldatfilerna är hjälmen en lös del av kroppens nät: ytor som inte hänger ihop med resten, som bara följer huvudet och når över hjässan.
// Delarna letas fram en gång per nät. Den som tappar hjälmen får samma nät utan de ytorna, och en egen liten hjälm som flyger, studsar och blir liggande.
export const HJALM = { huvud: 0.75, annars: 0.3, topp: 1.775, minst: 60, liv: 45, flest: 6, studs: 0.32 };      // chansen att den åker av (huvudskott, andra träffar), höjden i viloläget (m), minsta antal ytor, så länge ligger den (s)

// Trianglarna som är hjälm: [index till resten, index till hjälmen] eller null. huvud = numret på huvudets led.
export function delaNat(pos, skinI, skinW, index, huvud) {
  const n = pos.count, id = new Int32Array(n), far = new Int32Array(n), nyckel = new Map(); for (let i = 0; i < n; i++) { const k = `${Math.round(pos.getX(i) * 2e4)},${Math.round(pos.getY(i) * 2e4)},${Math.round(pos.getZ(i) * 2e4)}`; if (!nyckel.has(k)) nyckel.set(k, i); id[i] = nyckel.get(k); far[i] = i; }
  const hitta = x => { while (far[x] !== x) { far[x] = far[far[x]]; x = far[x]; } return x; }, I = index.array; for (let t = 0; t < I.length; t += 3) { const a = hitta(id[I[t]]); far[hitta(id[I[t + 1]])] = a; far[hitta(id[I[t + 2]])] = hitta(a); }
  const D = new Map(); for (let i = 0; i < n; i++) { const r = hitta(id[i]); let d = D.get(r); if (!d) D.set(r, d = { bara: true, y1: -9, y0: 9, ytor: 0 }); let v = 0; for (let k = 0; k < 4; k++) if (skinI.getComponent(i, k) === huvud) v += skinW.getComponent(i, k); if (v < 0.98) d.bara = false; const y = pos.getY(i); d.y1 = Math.max(d.y1, y); d.y0 = Math.min(d.y0, y); }
  for (let t = 0; t < I.length; t += 3) D.get(hitta(id[I[t]])).ytor++;
  const hj = d => d.bara && d.y1 > HJALM.topp - 0.045 && d.y0 > 1.6 && d.ytor >= 12, rem = d => d.bara && d.y0 < 1.6 && d.y1 > 1.64 && d.ytor < 150, ar = d => hj(d) || rem(d);      // hakremmen följer med
  let ytor = 0; for (const d of D.values()) if (hj(d)) ytor += d.ytor; if (ytor < HJALM.minst) return null;
  const kvar = [], lost = []; for (let t = 0; t < I.length; t += 3) (ar(D.get(hitta(id[I[t]]))) ? lost : kvar).push(I[t], I[t + 1], I[t + 2]); return kvar.length ? [kvar, lost] : null;
}

export function skapaHjalmar(THREE, { scen, hojd, ljud = () => {} }) {
  // Under hjälmen slutar huvudet platt: håret är en egen liten kalott som sätts på huvudets led.
  const harG = new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.56), harM = [0x1c130c, 0x2b1d10, 0x120e0b].map(f => new THREE.MeshStandardMaterial({ color: f, roughness: 0.92 }));
  { const p = harG.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + 0.035 * Math.sin(p.getX(i) * 23 + p.getZ(i) * 31) * Math.cos(p.getZ(i) * 17); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } harG.computeVertexNormals(); }
  const HAR = { y: 1.722, z: -0.022, rx: 0.077, ry: 0.06, rz: 0.1 };
  const klara = new WeakMap(), luft = [], V = THREE.Vector3, v = new V(), q = new THREE.Quaternion(), ax = new V();
  function delar(nat) {
    const g = nat.geometry; if (klara.has(g)) return klara.get(g); let ut = null; const b = nat.skeleton.bones.findIndex(l => l.name === 'Head'), D = b >= 0 && g.index ? delaNat(g.attributes.position, g.attributes.skinIndex, g.attributes.skinWeight, g.index, b) : null;
    if (D) {
      const utan = new THREE.BufferGeometry(); for (const k in g.attributes) utan.setAttribute(k, g.attributes[k]); utan.setIndex(D[0]); utan.boundingSphere = g.boundingSphere;
      const nr = new Map(), id = [], lista = []; for (const i of D[1]) { if (!nr.has(i)) { nr.set(i, lista.length); lista.push(i); } id.push(nr.get(i)); }
      const los = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'uv', 'color', 'tangent']) { const a = g.attributes[k]; if (!a) continue; const m = new Float32Array(lista.length * a.itemSize); lista.forEach((i, j) => { for (let c = 0; c < a.itemSize; c++) m[j * a.itemSize + c] = a.getComponent(i, c); }); los.setAttribute(k, new THREE.BufferAttribute(m, a.itemSize)); }
      los.setIndex(id); los.computeBoundingBox(); const mitt = los.boundingBox.getCenter(new V()); los.translate(-mitt.x, -mitt.y, -mitt.z); los.computeBoundingSphere(); ut = { utan, los, mitt, hel: g };
    }
    klara.set(g, ut); return ut;
  }
  // Kulans riktning r skjuter iväg den. Ger true om soldaten hade en hjälm som gick att ta av.
  function tappa(s, r, hart) {
    if (s.utanHjalm || !s.nivaer) return false; const nat = s.nivaer.map(delar), d = nat[0]; if (!d) return false; s.utanHjalm = nat; s.nivaer.forEach((m, i) => { if (nat[i]) m.geometry = nat[i].utan; });
    const n0 = s.nivaer[0], hb = n0.skeleton.bones.findIndex(l => l.name === 'Head'), M = new THREE.Matrix4().multiplyMatrices(n0.skeleton.bones[hb].matrixWorld, n0.skeleton.boneInverses[hb]), m = new THREE.Mesh(d.los, n0.material); m.castShadow = true;
    { const h = s.har || (s.har = new THREE.Mesh(harG, harM[(s.i || 0) % harM.length])); const T0 = new THREE.Matrix4().compose(new V(0, HAR.y, HAR.z), new THREE.Quaternion(), new V(HAR.rx, HAR.ry, HAR.rz)).premultiply(n0.skeleton.boneInverses[hb]); T0.decompose(h.position, h.quaternion, h.scale); n0.skeleton.bones[hb].add(h); h.visible = true; }
    M.decompose(m.position, m.quaternion, m.scale); m.position.copy(v.copy(d.mitt).applyMatrix4(M)); scen.add(m); const f = hart ? 2.4 : 0.9;
    luft.push({ m, v: new V(r.x * f + (Math.random() - 0.5) * 0.8, hart ? 2.6 : 1.3, r.z * f + (Math.random() - 0.5) * 0.8), snurr: new V(Math.random() - 0.5, (Math.random() - 0.5) * 0.6, Math.random() - 0.5).normalize(), w: hart ? 11 : 6, t: 0, golv: s.golv ?? null, ligger: false }); if (luft.length > HJALM.flest) bort(0); return true;
  }
  function bort(i) { const [h] = luft.splice(i, 1); scen.remove(h.m); }
  return {
    delar, tappa, get antal() { return luft.length; }, lista: luft,
    aterstall(s) { if (!s.utanHjalm) return; s.nivaer.forEach((m, i) => { if (s.utanHjalm[i]) m.geometry = s.utanHjalm[i].hel; }); s.utanHjalm = null; if (s.har && s.har.parent) s.har.parent.remove(s.har); },
    rensa() { while (luft.length) bort(0); },
    steg(dt) {
      for (let i = luft.length - 1; i >= 0; i--) {
        const h = luft[i]; h.t += dt; if (h.t > HJALM.liv) { bort(i); continue; } if (h.ligger) continue; h.v.y -= 9.81 * dt; h.m.position.addScaledVector(h.v, dt); h.m.quaternion.premultiply(q.setFromAxisAngle(h.snurr, h.w * dt));
        const mark = (h.golv ?? hojd(h.m.position.x, h.m.position.z)) + 0.075; if (h.m.position.y > mark) continue; h.m.position.y = mark; const fart = -h.v.y; if (fart > 0.8) { ljud(h.m.position, Math.min(1, fart / 4)); h.v.set(h.v.x * 0.55, fart * HJALM.studs, h.v.z * 0.55); h.w *= 0.55; }
        else { h.v.y = 0; h.v.multiplyScalar(Math.exp(-dt * 6)); h.w *= Math.exp(-dt * 6); ax.set(0, 1, 0).applyQuaternion(h.m.quaternion); q.setFromUnitVectors(ax, v.set(0, ax.y < -0.2 ? -1 : 1, 0)); h.m.quaternion.slerp(q.multiply(h.m.quaternion), Math.min(1, dt * 7)); if (h.v.lengthSq() < 0.004 && Math.abs(ax.y) > 0.97) h.ligger = true; }      // lägger sig rätt upp eller upp och ner
      }
    }
  };
}
