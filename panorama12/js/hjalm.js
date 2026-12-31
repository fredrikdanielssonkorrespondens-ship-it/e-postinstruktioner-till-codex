// Panorama 12 – hjälmen eller mössan flyger av när någon faller (Fredrik 28 december). Egen del.
// I soldatfilerna är hjälmen en lös del av kroppens nät: ytor som inte hänger ihop med resten, som bara följer huvudet och når över hjässan.
// Delarna letas fram en gång per nät. Den som tappar hjälmen får samma nät utan de ytorna, och en egen liten hjälm som flyger, studsar och blir liggande.
export const HJALM = { huvud: 0.75, annars: 0.3, topp: 1.775, minst: 60, liv: 45, flest: 6, studs: 0.32 };      // chansen att den åker av (huvudskott, andra träffar), höjden i viloläget (m), minsta antal ytor, så länge ligger den (s)

import { skapaHar } from './har.js';

// Nätet på hjälmen: bara knutet nät, med löv eller med strån (Spelstudions Hjalmnat_V1, modeller/hjalmnat.glb). Delarna är gjorda på hjälmen i viloläget och sätts på huvudets led
// med ledens bindmatris. Den finaste figuren får den fina delen, nästa den enkla och den grövsta ingen: där ligger hjässan lägre. topp, sida, bak = hjälmen de är gjorda för (m).
export const HJALMNAT = { delar: ['Nat', 'Nat_Lov', 'Nat_Stra'], andel: [0.16, 0.36, 0.24], matt: { x: [-0.1199, 0.1247], y1: 1.8325, z: [-0.1643, 0.1186] }, fel: 0.004 };
export const passarNat = (min, max, val = HJALMNAT) => [min.x - val.matt.x[0], max.x - val.matt.x[1], max.y - val.matt.y1, min.z - val.matt.z[0], max.z - val.matt.z[1]].every(d => Math.abs(d) < val.fel);
export function valjNat(slump, val = HJALMNAT) { let r = slump(); for (let i = 0; i < val.andel.length; i++) if ((r -= val.andel[i]) < 0) return i; return -1; }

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
  const har = skapaHar(THREE);      // under hjälmen slutar huvudet platt: resten av skallen med håret (js/har.js) sätts på huvudets led
  const klara = new WeakMap(), luft = [], V = THREE.Vector3, v = new V(), q = new THREE.Quaternion(), ax = new V();
  function delar(nat) {
    const g = nat.geometry; if (klara.has(g)) return klara.get(g); let ut = null; const b = nat.skeleton.bones.findIndex(l => l.name === 'Head'), D = b >= 0 && g.index ? delaNat(g.attributes.position, g.attributes.skinIndex, g.attributes.skinWeight, g.index, b) : null;
    if (D) {
      const utan = new THREE.BufferGeometry(); for (const k in g.attributes) utan.setAttribute(k, g.attributes[k]); utan.setIndex(D[0]); utan.boundingSphere = g.boundingSphere;
      const nr = new Map(), id = [], lista = []; for (const i of D[1]) { if (!nr.has(i)) { nr.set(i, lista.length); lista.push(i); } id.push(nr.get(i)); }
      const los = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'uv', 'color', 'tangent']) { const a = g.attributes[k]; if (!a) continue; const m = new Float32Array(lista.length * a.itemSize); lista.forEach((i, j) => { for (let c = 0; c < a.itemSize; c++) m[j * a.itemSize + c] = a.getComponent(i, c); }); los.setAttribute(k, new THREE.BufferAttribute(m, a.itemSize)); }
      los.setIndex(id); los.computeBoundingBox(); const mitt = los.boundingBox.getCenter(new V()); los.translate(-mitt.x, -mitt.y, -mitt.z); los.computeBoundingSphere(); ut = { utan, los, mitt, hel: g };
      // en punkt mitt i pannan, för färgen på huden bakom hålen
      const P = g.attributes.position, U = g.attributes.uv, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight; let bast = 9, bi = -1, fram = 0; for (const i of new Set(D[0])) { if (SI.getX(i) !== b || SW.getX(i) < 0.9) continue; const x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (z < 0.05) continue; if (Math.abs(x) < 0.035 && Math.abs(y - 1.68) < 0.011) fram = Math.max(fram, z); const e = Math.abs(Math.abs(x) - 0.02) + Math.abs(y - 1.695) * 1.5; if (e < bast) { bast = e; bi = i; } } if (bi >= 0 && U) { const F = g.attributes.color; ut.form = har.form(fram > 0.09 ? 'usa' : 'tysk'); ut.panna = ut.form.panna(U.getX(bi), U.getY(bi), F ? Array.from({ length: F.itemSize }, (_, c) => F.getComponent(bi, c)) : null); }
    }
    klara.set(g, ut); return ut;
  }
  // Kulans riktning r skjuter iväg den. Ger true om soldaten hade en hjälm som gick att ta av.
  function tappa(s, r, hart) {
    if (s.utanHjalm || !s.nivaer) return false; const nat = s.nivaer.map(delar), d = nat[0]; if (!d) return false; s.utanHjalm = nat; s.nivaer.forEach((m, i) => { if (nat[i]) m.geometry = nat[i].utan; });
    const n0 = s.nivaer[0], hb = n0.skeleton.bones.findIndex(l => l.name === 'Head'), M = new THREE.Matrix4().multiplyMatrices(n0.skeleton.bones[hb].matrixWorld, n0.skeleton.boneInverses[hb]), m = new THREE.Mesh(d.los, n0.material); m.castShadow = true;
    { const h = s.har || (s.har = new THREE.Mesh((d.form || har.form('tysk')).under, har.botten(s.i || 0)).add(new THREE.Mesh((d.form || har.form('tysk')).geo, har.material(s.i || 0)))); n0.skeleton.boneInverses[hb].decompose(h.position, h.quaternion, h.scale); n0.skeleton.bones[hb].add(h); h.visible = true; if (d.panna && h.children.length < 2) h.add(new THREE.Mesh(d.panna, n0.material)); }
    if (s.natm && s.natval >= 0 && natdelar) { const k = new THREE.Mesh(natdelar[s.natval][0].geo, natdelar[s.natval][0].mat); k.position.copy(d.mitt).negate(); m.add(k); } niva(s);
    M.decompose(m.position, m.quaternion, m.scale); m.position.copy(v.copy(d.mitt).applyMatrix4(M)); scen.add(m); const f = hart ? 2.4 : 0.9;
    luft.push({ m, v: new V(r.x * f + (Math.random() - 0.5) * 0.8, hart ? 2.6 : 1.3, r.z * f + (Math.random() - 0.5) * 0.8), snurr: new V(Math.random() - 0.5, (Math.random() - 0.5) * 0.6, Math.random() - 0.5).normalize(), w: hart ? 11 : 6, t: 0, golv: s.golv ?? null, ligger: false }); if (luft.length > HJALM.flest) bort(0); return true;
  }
  function bort(i) { const [h] = luft.splice(i, 1); scen.remove(h.m); }
  // ---------- nätet på hjälmen ----------
  let natdelar = null; const v2 = new V();
  function sattNat(fil) { const hitta = n => { const o = fil.scene.getObjectByName(n); return o && (o.isMesh ? o : o.getObjectByProperty('isMesh', true)); }, l = HJALMNAT.delar.map(n => [0, 1].map(i => hitta(n + '_lod' + i))); if (l.some(d => d.some(m => !m))) return; const mat = l[0][0].material; mat.envMapIntensity = 0.45; natdelar = l.map(d => d.map(m => { m.updateMatrixWorld(true); const g = m.geometry.clone().applyMatrix4(m.matrixWorld); g.computeBoundingSphere(); return { geo: g, mat }; })); }
  // Ny soldat eller nytt liv: vilket nät får han? Mössorna och de andra hjälmarna får inget.
  function kla(s, slump = Math.random) {
    if (!natdelar || !s.nivaer) return; const d = s.utanHjalm ? s.utanHjalm[0] : delar(s.nivaer[0]); if (!d) return; if (d.passar === undefined) { const b = d.los.boundingBox; d.passar = passarNat(v.copy(b.min).add(d.mitt), v2.copy(b.max).add(d.mitt)); } if (!d.passar) return; s.natval = valjNat(slump);
    if (s.natval >= 0 && !s.natm) { const n0 = s.nivaer[0], hb = n0.skeleton.bones.findIndex(l => l.name === 'Head'), m = s.natm = new THREE.Mesh(natdelar[0][0].geo, natdelar[0][0].mat); m.name = 'hjalmnat'; m.matrixAutoUpdate = false; m.matrix.copy(n0.skeleton.boneInverses[hb]); n0.skeleton.bones[hb].add(m); } niva(s);
  }
  function niva(s) { if (!s.natm) return; const n = s.visad || 0, pa = s.natval >= 0 && !s.utanHjalm && n < 2; s.natm.visible = pa; if (pa) s.natm.geometry = natdelar[s.natval][n].geo; }
  return {
    delar, tappa, kla, niva, set nat(fil) { sattNat(fil); }, get harNat() { return !!natdelar; }, get antal() { return luft.length; }, lista: luft,
    aterstall(s) { if (!s.utanHjalm) return; s.nivaer.forEach((m, i) => { if (s.utanHjalm[i]) m.geometry = s.utanHjalm[i].hel; }); s.utanHjalm = null; if (s.har && s.har.parent) s.har.parent.remove(s.har); niva(s); },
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
