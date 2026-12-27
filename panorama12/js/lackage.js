// Panorama 12 – tunnor som läcker (Fredriks önskemål 27 december: "När man skjuter på en tunna som är stängd så ska det bli hål och rinna ut vatten").
// Alla tunnor på banorna har lock och är fulla. En kula gör ett hål (märket kommer från js/skottmarken.js) och vattnet sprutar ut i en båge,
// svagare ju mindre vatten som är kvar över hålet. Sjunker vattnet under hålet slutar det rinna. Ett hål längre ner tömmer mer.
// Gäller den som skjuter, datorstyrda soldater och motspelaren: modulen hakar på träffeffekten (fx.traff), som glaset gör.
// Ritning: högst tre ritanrop (strålarna, den blöta randen på tunnan, pölarna), och inget alls när ingen tunna läcker.
import { FX_V2 } from './delat/effekter_v2d_defs.js';

export const LACKAGE = {
  hojd: 0.95, hojdOmkull: 0.8, radie: 0.36, midja: 0.055,   // tunnans mått i meter. midja = så mycket smalare den är i ändarna
  full: 0.93, botten: 0.04,                                  // vattnets höjd i en orörd tunna och lägsta nivå (andel av höjden)
  max: 10, perTunna: 4,                                      // så många strålar samtidigt, och hål som läcker i en tunna
  minst: 0.03,                                               // meter vatten över hålet som minst behövs för att det ska rinna
  rinner: 0.55,                                              // långsammare än så (m/s): det rinner längs tunnan i stället för att spruta
  tomning: 0.0042,                                           // meter vatten som försvinner per sekund och m/s i ett hål. Ett hål mitt på tar ungefär en och en halv minut
  marginal: 0.16,                                            // så nära tunnan räknas en träff
  pol: 0.62, polTid: 40                                      // pölens radie i meter och tiden tills den är fullt stor
};
// Tunnorna ur banans kollision: namnen innehåller "tunna". Kollisionen kan gå ner i marken, därför räknas höjden uppifrån.
export function tunnorUr(former, L = LACKAGE) {
  return (former || []).filter(f => /tunna/.test(f.namn || '') && f.material === 'tra').map(f => { const omkull = /omkull/.test(f.namn), h = omkull ? L.hojdOmkull : L.hojd; return { x: f.x, z: f.z, rot: f.rot || 0, omkull, topp: f.y1, botten: f.y1 - h, h, niva: f.y1 - h * (1 - L.full), hal: 0 }; });
}
export function tunnaVid(tunnor, x, y, z, L = LACKAGE) {
  let b = null, bd = L.radie + L.marginal; for (const t of tunnor) { if (y < t.botten - 0.1 || y > t.topp + 0.1) continue; const d = Math.hypot(t.x - x, t.z - z); if (d < bd) { bd = d; b = t; } } return b;
}
// Farten ut ur hålet efter vattnets höjd över det (Torricelli), lite lägre för att hålet är trasigt trä.
export const stralfart = (niva, y, L = LACKAGE) => niva - y < L.minst ? 0 : 0.85 * Math.sqrt(2 * 9.81 * (niva - y));
// Så långt tid tar droppen ner till marken: startar vy uppåt på höjden h över marken.
export const falltid = (h, vy = 0) => (vy + Math.sqrt(Math.max(0, vy * vy + 2 * 9.81 * Math.max(0.01, h)))) / 9.81;
// Tunnans radie på höjden y: smalare i ändarna.
export const tunnradie = (t, y, L = LACKAGE) => { const k = Math.min(1, Math.abs((y - t.botten) / t.h - 0.5) * 2); return L.radie - L.midja * k * k; };

const VATTEN = [0.8, 0.86, 0.88];
FX_V2.effekter.p12_vattenstank = {
  id: 'p12.vattenstank', handelse: () => 'traff.kula', budget: { max_partiklar: 12, draw_calls: 1 }, skala: () => 1, parametrar: ['pos', 'riktning', 'antal', 'fart'],
  valj: d => {
    const L = [{ grupp: 'droppe', add: 0, antal: d.antal || 2, liv: 0.34, fart: d.fart || 1.1, kon: 46, gravity: 9.81, drag: 0.3, storlek: [0.05, 0.03], farg0: [...VATTEN, 0.75], farg1: [...VATTEN, 0.2] }];
    const sk = 1 / (FX_V2.storlek_skala || 1); for (const e of L) e.storlek = e.storlek.map(v => v * sk); return L;
  } };

export function skapaLackage(THREE, { scen, K, fx, marken = null, kamera, markhojd, ljud = null, pa = true }) {
  const L = LACKAGE, tunnor = tunnorUr(K.former), stralar = [], V = THREE.Vector3; let igang = !!pa, tid = 0, polNr = 0, vaxer = 0;
  const S = 14, R = 6;                                       // bitar i strålen och i den blöta randen
  // ---------- strålarna: ett band som alltid vänds mot kameran ----------
  const band = (n, bitar, namn, mat, ordning) => {
    const g = new THREE.BufferGeometry(), v = n * (bitar + 1) * 2, ix = []; for (let i = 0; i < n; i++) for (let k = 0; k < bitar; k++) { const a = (i * (bitar + 1) + k) * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    for (const [k, d] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 4]]) { const a = new THREE.BufferAttribute(new Float32Array(v * d), d); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); }
    g.setIndex(ix); g.setDrawRange(0, 0); const m = new THREE.Mesh(g, mat); m.name = namn; m.frustumCulled = false; m.renderOrder = ordning; m.userData.roll = 'effekt'; m.castShadow = false; m.receiveShadow = true; m.visible = false; scen.add(m); return m;
  };
  const stralbild = new THREE.CanvasTexture(ritaStrale()); stralbild.wrapT = THREE.RepeatWrapping; stralbild.colorSpace = THREE.SRGBColorSpace;
  const mStrale = new THREE.MeshStandardMaterial({ map: stralbild, roughness: 0.18, metalness: 0, envMapIntensity: 0.9, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, vertexColors: true }); mStrale.name = 'vattenstrale';
  const mVat = new THREE.MeshStandardMaterial({ color: 0x120d08, roughness: 0.22, metalness: 0, envMapIntensity: 0.55, transparent: true, depthWrite: false, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); mVat.name = 'blot_rand';
  const nStrale = band(L.max, S, 'vattenstralar', mStrale, 4), nVat = band(L.max, R, 'blota_rander', mVat, 2);
  // ---------- pölarna ----------
  const polbild = new THREE.CanvasTexture(ritaPol()), mPol = new THREE.MeshStandardMaterial({ color: 0x15120d, alphaMap: polbild, roughness: 0.1, metalness: 0, envMapIntensity: 1, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); mPol.name = 'vattenpol';
  const pGeo = new THREE.PlaneGeometry(2, 2), nPol = new THREE.InstancedMesh(pGeo, mPol, L.max); nPol.name = 'vattenpolar'; nPol.count = 0; nPol.frustumCulled = false; nPol.renderOrder = 2; nPol.receiveShadow = true; nPol.userData.roll = 'effekt'; scen.add(nPol);
  const M = new THREE.Matrix4(), x = new V(), y = new V(), z = new V(), p = new V(), q = new V(), t = new V(), sida = new V(), kam = new V(), UPP = new V(0, 1, 0);

  const golv = (X, Y, Z) => { const YM = marken && marken.traff && marken.traff.mark, r = YM ? YM.sok(X, Y + 0.05, Z, 0, -1, 0, 3) : null, tak = K.strale(X, Y, Z, 0, -1, 0, 3, 'ga', { mark: false }); const h = r ? r.y : markhojd(X, Z); return tak && Y - tak.t > h + 0.03 ? Y - tak.t : h; };
  // En kula har träffat i (px, py, pz). n = ytans normal, åt den som skjuter. Svarar true om en tunna börjar läcka.
  function kula(px, py, pz, nx, ny, nz) {
    if (!igang || !tunnor.length) return false; const tu = tunnaVid(tunnor, px, py, pz); if (!tu || tu.hal >= L.perTunna) return false;
    if (stralfart(tu.niva, py) <= 0) return false;            // hålet är ovanför vattnet, eller tunnan är tom
    // Strålen går rakt ut från tunnans sida. En träff i locket (normalen uppåt) läcker inte: vattnet når inte dit.
    let hx = nx, hz = nz, l = Math.hypot(hx, hz); if (l < 0.35) return false; hx /= l; hz /= l;
    const s = { tu, x: px + hx * 0.004, y: py, z: pz + hz * 0.004, hx, hz, fas: Math.random() * 9, fart: 0, stank: 0, mark: golv(px + hx * 0.5, py, pz + hz * 0.5), pol: null, alder: 0 };
    if (stralar.length >= L.max) { const g = stralar.shift(); g.tu.hal--; } tu.hal++; stralar.push(s);
    // En pöl per tunna: fler hål ger inte fler pölar, bara en större
    let P = polar.find(o => o.tu === tu); if (!P) { P = polar[polNr] = { tu, x: 0, z: 0, t: 0, i: polNr, vrid: Math.random() * 6.28, klar: false }; polNr = (polNr + 1) % L.max; const v = stralfart(tu.niva, py), d = v * falltid(py - s.mark) * 0.8; P.x = px + hx * d; P.z = pz + hz * d; } s.pol = P; vaxer = 1;
    fx.fx.spela('p12_vattenstank', { pos: p.set(s.x, s.y, s.z), riktning: q.set(hx, 0.25, hz), antal: 7, fart: 2.4 });
    if (ljud && ljud.S.tunnaHal) ljud.S.tunnaHal(p.set(px, py, pz));
    return true;
  }
  const polar = [];
  function laggPol(P) {
    const E = 0.25, h = golv(P.x, P.tu.botten + 0.5, P.z); z.set(markhojd(P.x - E, P.z) - markhojd(P.x + E, P.z), 2 * E, markhojd(P.x, P.z - E) - markhojd(P.x, P.z + E)).normalize(); y.set(Math.sin(P.vrid), 0, Math.cos(P.vrid)); y.addScaledVector(z, -y.dot(z)).normalize(); x.crossVectors(y, z);
    const u = Math.min(1, P.t / L.polTid), r = L.pol * (0.16 + 0.84 * Math.sqrt(u)); x.multiplyScalar(r); y.multiplyScalar(r * 0.8); M.makeBasis(x, y, z).setPosition(P.x + z.x * 0.014, h + 0.014, P.z + z.z * 0.014); nPol.setMatrixAt(P.i, M); nPol.instanceMatrix.needsUpdate = true; nPol.count = Math.max(nPol.count, P.i + 1);
  }
  function uppdatera(dt) {
    if (!igang || !stralar.length) return; dt = Math.min(dt, 0.1); tid += dt; kamera.getWorldPosition(kam); let n = 0, w = 0;
    const A = nStrale.geometry.attributes, B = nVat.geometry.attributes; stralbild.offset.y = -(tid * 3.1) % 1;
    for (const s of stralar) {
      s.alder += dt; const v = s.fart = stralfart(s.tu.niva, s.y); if (v > 0) s.tu.niva = Math.max(s.tu.botten + L.botten, s.tu.niva - v * L.tomning * dt);
      const sprutar = v > L.rinner, pulserar = 1 + Math.sin(tid * 17 + s.fas) * 0.018 + Math.sin(tid * 7.3 + s.fas * 2) * 0.02, vh = v * pulserar;
      const T = falltid(s.y - s.mark), avst = Math.hypot(kam.x - s.x, kam.y - s.y, kam.z - s.z), bred = Math.max(0.0085, Math.min(0.034, avst * 0.0013));
      if (sprutar) {
        const styrka = Math.min(1, (v - L.rinner) / 0.6);
        for (let k = 0; k <= S; k++) {
          const f = k / S, tt = f * T, d = vh * tt, skak = f * f * 0.02; p.set(s.x + s.hx * d + Math.sin(tid * 23 + s.fas + k) * skak, s.y - 4.905 * tt * tt, s.z + s.hz * d + Math.cos(tid * 19 + s.fas + k * 1.7) * skak);
          t.set(s.hx * vh, -9.81 * tt, s.hz * vh).normalize(); q.copy(kam).sub(p).normalize(); sida.crossVectors(t, q).normalize(); const b = bred * (0.8 + f * 1.1), j = (n * (S + 1) + k) * 2;
          for (const [o, e] of [[0, -1], [1, 1]]) { A.position.setXYZ(j + o, p.x + sida.x * b * e, p.y + sida.y * b * e, p.z + sida.z * b * e); A.normal.setXYZ(j + o, q.x * 0.5 + sida.x * e * 0.6, q.y * 0.5 + 0.6, q.z * 0.5 + sida.z * e * 0.6); A.uv.setXY(j + o, o, d * 1.6 + tt * 1.2 + s.fas); A.color.setXYZW(j + o, 1, 1, 1, styrka * (0.95 - 0.45 * f)); }
        }
        n++;
        if ((s.stank -= dt) <= 0 && avst < 28) { s.stank = 0.11 + Math.random() * 0.06; const d = vh * T; fx.fx.spela('p12_vattenstank', { pos: p.set(s.x + s.hx * d, s.mark + 0.03, s.z + s.hz * d), riktning: UPP, antal: 2, fart: 0.9 }); }
      }
      // den blöta randen: från hålet ner till tunnans fot. Finns kvar när det slutat rinna.
      if (!s.tu.omkull) {
        const ned = Math.min(1, s.alder / 1.6), tx = -s.hz, tz = s.hx, cx = s.tu.x, cz = s.tu.z, ax = s.x - cx, az = s.z - cz, al = Math.hypot(ax, az) || 1, r0 = tunnradie(s.tu, s.y);
        for (let k = 0; k <= R; k++) { const f = k / R, Y = s.y - (s.y - s.tu.botten) * f * ned, r = al + tunnradie(s.tu, Y) - r0 + 0.006, b = 0.012 + 0.02 * f, j = (w * (R + 1) + k) * 2, X = cx + ax / al * r, Z = cz + az / al * r;
          for (const [o, e] of [[0, -1], [1, 1]]) { B.position.setXYZ(j + o, X + tx * b * e, Y, Z + tz * b * e); B.normal.setXYZ(j + o, s.hx, 0.1, s.hz); B.uv.setXY(j + o, o, f); B.color.setXYZW(j + o, 1, 1, 1, 0.62 * (1 - 0.35 * f) * ned); } }
        w++;
      }
    }
    for (const [nat, G, m, bitar] of [[nStrale, A, n, S], [nVat, B, w, R]]) { nat.visible = m > 0; nat.geometry.setDrawRange(0, m * bitar * 6); if (m) for (const k of ['position', 'normal', 'uv', 'color']) G[k].needsUpdate = true; }
    if (vaxer) { vaxer = 0; for (const P of polar) if (P && P.t < L.polTid && stralar.some(s => s.pol === P && s.fart > 0)) { P.t += dt; laggPol(P); vaxer = 1; } }
    // ljudet: den närmaste strålen som rinner (js/ljud.js, S.rinner). Saknas ljudet är det tyst.
    if (ljud && ljud.S.rinner) { let b = null, bd = 22; for (const s of stralar) if (s.fart > 0) { const d = Math.hypot(kam.x - s.x, kam.z - s.z); if (d < bd) { bd = d; b = s; } } ljud.S.rinner(b ? { x: b.x, y: b.y, z: b.z } : null, b ? Math.min(1, b.fart / 2.5) : 0); }
  }
  function nollstall() { for (const tu of tunnor) { tu.niva = tu.botten + tu.h * L.full; tu.hal = 0; } stralar.length = 0; polar.length = 0; polNr = 0; vaxer = 0; nPol.count = 0; nStrale.visible = nVat.visible = false; if (ljud && ljud.S.rinner) ljud.S.rinner(null, 0); }
  function satt(nu) { igang = !!nu; if (!igang) nollstall(); }
  return { kula, uppdatera, nollstall, satt, tunnor, stralar, polar, nat: [nStrale, nVat, nPol] };
}
// Strålens bild: ljusa trådar i en genomskinlig stråle. Ritas en gång när spelet startar, alltid likadan.
function ritaStrale() {
  const B = 32, H = 256, C = document.createElement('canvas'); C.width = B; C.height = H; const g = C.getContext('2d'), I = g.createImageData(B, H); let f = 11; const sl = () => (f = (f * 16807) % 2147483647) / 2147483647, tr = Array.from({ length: 9 }, () => [sl(), 1 + Math.floor(sl() * 4), sl() * 6.28, 0.1 + sl() * 0.25]);
  for (let j = 0; j < H; j++) for (let i = 0; i < B; i++) { const u = (i + 0.5) / B, a = j / H * 6.2832, kant = Math.sqrt(Math.max(0, 1 - (u * 2 - 1) ** 2)); let l = 0; for (const [m, n, o, b] of tr) { const d = (u - m - Math.sin(a * n + o) * 0.12) / (b * 0.22); l += Math.exp(-d * d) * (0.55 + 0.45 * Math.sin(a * n * 2 + o * 3)); } l = Math.min(1, l * 0.75); const k = (j * B + i) * 4; I.data[k] = 150 + 105 * l; I.data[k + 1] = 168 + 87 * l; I.data[k + 2] = 176 + 79 * l; I.data[k + 3] = 255 * kant * (0.34 + 0.6 * l); }
  g.putImageData(I, 0, 0); return C;
}
// Pölens form: en ojämn fläck med mjuk kant (grön kanal = täckning).
function ritaPol() {
  const S = 128, C = document.createElement('canvas'); C.width = C.height = S; const g = C.getContext('2d'), I = g.createImageData(S, S);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const u = (i + 0.5) / S * 2 - 1, v = (j + 0.5) / S * 2 - 1, a = Math.atan2(v, u), r = Math.hypot(u, v), kant = 0.78 + 0.09 * Math.sin(a * 3 + 1) + 0.06 * Math.sin(a * 5 + 2.2) + 0.04 * Math.sin(a * 9), t = Math.max(0, Math.min(1, (kant - r) / 0.16)), k = (j * S + i) * 4; I.data[k] = I.data[k + 1] = I.data[k + 2] = 255 * t * t * (3 - 2 * t); I.data[k + 3] = 255; }
  g.putImageData(I, 0, 0); return C;
}
