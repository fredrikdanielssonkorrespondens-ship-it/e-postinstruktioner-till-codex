// Panorama 12 – spår i terrängen: nedtryckt gräs och vete, kängavtryck i marken och strån som darrar där någon rör sig.
// Fredrik 28 december: mer finess än breda mörka fält. Riktiga avtryck av kängor, smala ojämna krypspår, och en försiktig rörelse som syns i kikarsiktet.
//   1. Spårkartan: en liten bild över hela banan. R = hur nertryckt, G och B = åt vilket håll, A = när. Bara den lilla rutan runt ett nytt spår skickas till grafikkretsen.
//      Växterna läser kartan i js/bana/vind.js (sparkod). Ett spår reser sig sakta men försvinner inte förrän omgången börjar om.
//   2. Darret: en grov karta över var någon rör sig just nu.
//   3. Kängorna: avtryck i ETT ritanrop. När platserna är slut byts det äldsta ut. Amerikansk gummisula, tysk sula med spik och klackjärn.
// Allt räknas ur var soldaterna är. Inget skickas mellan telefonerna: båda ser samma soldater gå, och får därför samma spår så när som på någon decimeter.
export const SPAR = {
  ruta: 0.25, storst: 1600, tid: 4,                        // meter per bildpunkt, högst så många bildpunkter åt ett håll, sekunder per steg i A
  reser: [4, 45], kvar: 0.4,                              // stråna reser sig mellan de här tiderna (s) och så mycket av spåret är kvar sedan
  kryp: { steg: 0.2, radie: 0.4, kraft: 0.9 }, fot: { radie: 0.24, kraft: 0.5 },
  steglangd: { sta: 0.74, kna: 0.52 }, bredd: 0.1,         // meter mellan avtrycken, och så långt från mitten foten sätts
  darr: { ruta: 1, tid: 0.1, tyst: 0.5, kraft: { ligg: 0.75, kna: 0.8, sta: 1 } },
  kanga: { max: 360, langd: 0.31, vidd: 0.118, syns: { grus: 0.62, jord: 0.72, sand: 0.75, lera: 0.8, gras: 0.26 } }
};
export const sortUnderlag = u => /sand|klapper/.test(u) ? 'sand' : /grus|vag/.test(u) ? 'grus' : /ler/.test(u) ? 'lera' : /jord|skog|forna/.test(u) ? 'jord' : /gras|ang/.test(u) ? 'gras' : null;

// Spårkartan, ren räkning. grans = { x0, x1, z0, z1 }.
export function skapaSparkarta(grans) {
  const L = Math.max(grans.x1 - grans.x0, grans.z1 - grans.z0), r = Math.max(SPAR.ruta, L / SPAR.storst), b = Math.ceil((grans.x1 - grans.x0) / r), h = Math.ceil((grans.z1 - grans.z0) / r), data = new Uint8Array(b * h * 4);
  // Lägger ett tryck. Ger rutan som ändrades { x, y, b, h } eller null utanför banan.
  function tryck(x, z, dx, dz, radie, kraft, tid) {
    const u = (x - grans.x0) / r - 0.5, v = (z - grans.z0) / r - 0.5, R = radie / r, a0 = Math.max(0, Math.ceil(u - R)), a1 = Math.min(b - 1, Math.floor(u + R)), c0 = Math.max(0, Math.ceil(v - R)), c1 = Math.min(h - 1, Math.floor(v + R)); if (a1 < a0 || c1 < c0) return null;
    const l = Math.hypot(dx, dz) || 1, nu = Math.min(255, 1 + Math.floor(tid / SPAR.tid));
    for (let c = c0; c <= c1; c++) for (let a = a0; a <= a1; a++) { const d = Math.hypot(a - u, c - v) / R; if (d >= 1) continue; const i = 4 * (c * b + a), w = Math.round(255 * kraft * (1 - d * d)), G = data[i]; if (w < G * 0.6) continue;
      data[i] = Math.max(w, G); data[i + 1] = Math.round(127.5 + 127.5 * dx / l); data[i + 2] = Math.round(127.5 + 127.5 * dz / l); data[i + 3] = nu; }
    return { x: a0, y: c0, b: a1 - a0 + 1, h: c1 - c0 + 1 };
  }
  const las = (x, z) => { const a = Math.floor((x - grans.x0) / r), c = Math.floor((z - grans.z0) / r); return a < 0 || c < 0 || a >= b || c >= h ? 0 : data[4 * (c * b + a)] / 255; };
  return { data, b, h, r, grans, tryck, las, rensa() { data.fill(0); } };
}

// Var en person sätter ner sig. Ger listan över nya märken: { typ: 'fot' | 'kryp', x, z, dx, dz, sida }.
export function skapaGang() {
  const minne = new Map();
  function steg(id, x, z, st) {
    let m = minne.get(id); if (!m) { minne.set(id, { x, z, sida: 1, st }); return []; } const ut = [], L = Math.hypot(x - m.x, z - m.z); if (L > 3 || m.st !== st) { m.x = x; m.z = z; m.st = st; return ut; }      // ny plats eller ny ställning: börja om
    const s = st === 'ligg' ? SPAR.kryp.steg : SPAR.steglangd[st] || SPAR.steglangd.sta; if (L < s) return ut; const dx = (x - m.x) / L, dz = (z - m.z) / L, n = Math.floor(L / s);
    for (let i = 0; i < n; i++) { m.x += dx * s; m.z += dz * s; m.sida = -m.sida; const o = st === 'ligg' ? m.sida * 0.07 : m.sida * SPAR.bredd; ut.push({ typ: st === 'ligg' ? 'kryp' : 'fot', x: m.x - dz * o, z: m.z + dx * o, dx, dz, sida: m.sida }); }
    return ut;
  }
  return { steg, glom() { minne.clear(); } };
}

// Sulorna, ritade i kod. Vänster halva: amerikansk. Höger: tysk. RGB = ljus kant, A = hur mörkt avtrycket är. 64 × 160 bildpunkter var.
export function sulbild(B = 64, H = 160) {
  const d = new Uint8Array(B * 2 * H * 4), kant = (x, y) => {      // x −1..1, y 0 (häl) .. 1 (tå): avstånd innanför sulans kant
    const w = y < 0.27 ? 0.6 : y < 0.42 ? 0.6 - 0.14 * Math.sin((y - 0.27) / 0.15 * Math.PI / 2) : 0.46 + 0.36 * Math.sin(Math.min(1, (y - 0.42) / 0.3) * Math.PI / 2); let e = w; if (y > 0.76) e = w * Math.sqrt(Math.max(0, 1 - ((y - 0.76) / 0.22) ** 2)); if (y < 0.1) e = w * Math.sqrt(Math.max(0, 1 - ((0.1 - y) / 0.09) ** 2)); const mitt = y > 0.42 ? 0.1 * (y - 0.42) : 0; return e - Math.abs(x + mitt); };
  for (let t = 0; t < 2; t++) for (let j = 0; j < H; j++) for (let i = 0; i < B; i++) {
    const x = (i + 0.5) / B * 2 - 1, y = (j + 0.5) / H, e = kant(x, y), k = 4 * (j * B * 2 + t * B + i), brus = 0.82 + 0.18 * Math.sin(i * 1.7 + j * 0.9) * Math.sin(j * 0.37 + i * 0.21); let a = 0;
    const hal = y < 0.27, valv = y > 0.27 && y < 0.42; if (e > 0) { a = Math.min(1, e / 0.1) * (valv ? 0.22 : 0.5); if (e < 0.13 && !valv) a = 0.85 * Math.min(1, e / 0.05);
      if (t === 0) { if (!valv && e > 0.12 && ((y * (hal ? 21 : 17)) % 1) < 0.5) a = 0.95; }                                                  // tvärgående ribbor
      else { const gx = hal ? 0.3 : 0.27, gy = hal ? 0.09 : 0.075, rad = Math.round(y / gy), px = x + (rad % 2 ? gx / 2 : 0), nx = px - Math.round(px / gx) * gx, ny = (y - rad * gy) * 5; if (!valv && e > 0.1 && Math.hypot(nx, ny) < 0.09) a = 1; if (hal && e < 0.17 && y < 0.17) a = 1; } }        // spikar och klackjärn
    const ljus = e <= 0 && e > -0.12 ? (1 + e / 0.12) * 0.34 : 0; d[k] = d[k + 1] = d[k + 2] = ljus ? 255 : 0; d[k + 3] = Math.round(255 * Math.max(a * brus, ljus)); }
  return { data: d, b: B * 2, h: H };
}

export function skapaSpar(THREE, { scen, renderer, grans, vind, markhojd, underlag, max = SPAR.kanga.max }) {
  const karta = skapaSparkarta(grans), gang = skapaGang(), tex = new THREE.DataTexture(karta.data, karta.b, karta.h, THREE.RGBAFormat); tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true;
  const D = SPAR.darr, db = Math.ceil((grans.x1 - grans.x0) / D.ruta), dh = Math.ceil((grans.z1 - grans.z0) / D.ruta), dd = new Uint8Array(db * dh * 4), darr = new THREE.DataTexture(dd, db, dh, THREE.RGBAFormat); darr.magFilter = darr.minFilter = THREE.LinearFilter; darr.needsUpdate = true;
  const U = vind && vind.spar ? vind.spar({ karta: tex, darr, grans }) : null, punkt = new THREE.Vector2(); let tid = 0, darrT = 0, fanns = false, fore = true;
  // skicka bara den ändrade rutan
  function ladda(q) { if (!q || fore) { tex.needsUpdate = true; return; } const u = new Uint8Array(q.b * q.h * 4); for (let j = 0; j < q.h; j++) u.set(karta.data.subarray(4 * ((q.y + j) * karta.b + q.x), 4 * ((q.y + j) * karta.b + q.x + q.b)), 4 * j * q.b); const s = new THREE.DataTexture(u, q.b, q.h, THREE.RGBAFormat); renderer.copyTextureToTexture(punkt.set(q.x, q.y), s, tex); }

  // ---------- kängorna ----------
  const sb = sulbild(), sula = new THREE.DataTexture(sb.data, sb.b, sb.h, THREE.RGBAFormat); sula.magFilter = THREE.LinearFilter; sula.minFilter = THREE.LinearMipmapLinearFilter; sula.generateMipmaps = true; sula.anisotropy = 4; sula.needsUpdate = true;
  const geo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), data = new Float32Array(max * 3), at = new THREE.InstancedBufferAttribute(data, 3); geo.setAttribute('avtryck', at);      // styrka, född (s), tysk
  const mat = new THREE.MeshLambertMaterial({ map: sula, color: 0x7d6c50, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), Tid = { value: 0 }; mat.name = 'kangavtryck';
  mat.onBeforeCompile = s => { s.uniforms.uTidK = Tid; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 avtryck; uniform float uTidK; varying float vStyrka;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv.x = vMapUv.x * 0.5 + avtryck.z * 0.5; vStyrka = avtryck.x * ( 1.0 - 0.55 * smoothstep( 20.0, 300.0, uTidK - avtryck.y ) );');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vStyrka;').replace('#include <map_fragment>', 'vec4 su = texture2D( map, vMapUv ); diffuseColor.rgb = mix( vec3( 0.035, 0.027, 0.018 ), diffuseColor.rgb, su.r ); diffuseColor.a = su.a * vStyrka;'); };
  mat.customProgramCacheKey = () => 'kangavtryck1'; const mesh = new THREE.InstancedMesh(geo, mat, max); mesh.count = 0; mesh.frustumCulled = false; mesh.renderOrder = 1; mesh.name = 'kangavtryck'; scen.add(mesh);
  const M = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(); let nasta = 0;
  function kanga(q, tysk) {
    const s = sortUnderlag(underlag(q.x, q.z)); if (!s) return; const e = 0.12, h = markhojd(q.x, q.z), v = q.sida * 0.1 + (Math.sin(q.x * 37.1 + q.z * 17.3) * 0.06), c = Math.cos(v), n = Math.sin(v), fx = q.dx * c - q.dz * n, fz = q.dz * c + q.dx * n;      // tårna pekar lite utåt
    Y.set((markhojd(q.x - e, q.z) - markhojd(q.x + e, q.z)) / (2 * e), 1, (markhojd(q.x, q.z - e) - markhojd(q.x, q.z + e)) / (2 * e)).normalize(); Z.set(-fx, 0, -fz); Z.addScaledVector(Y, -Z.dot(Y)).normalize(); X.crossVectors(Y, Z);
    M.makeBasis(X.multiplyScalar(SPAR.kanga.vidd * 1.25 * q.sida), Y, Z.multiplyScalar(SPAR.kanga.langd)); M.setPosition(q.x, h + (s === 'gras' ? 0.012 : 0.036), q.z); mesh.setMatrixAt(nasta, M); at.setXYZ(nasta, SPAR.kanga.syns[s] * (0.8 + 0.2 * Math.sin(q.x * 51 + q.z * 29)), tid, tysk ? 1 : 0); mesh.instanceMatrix.needsUpdate = at.needsUpdate = true; nasta = (nasta + 1) % max; mesh.count = Math.max(mesh.count, nasta || max);
  }
  mat.side = THREE.DoubleSide;      // vänster fot är höger fot speglad

  // personer: [{ id, x, z, stallning, lever, tysk, inne }]
  function uppdatera(dt, personer) {
    tid += dt; Tid.value = tid; if (U) U.tid(tid); const ror = [];
    for (const p of personer) {
      if (!p.lever || p.inne) continue; const m = gang.steg(p.id, p.x, p.z, p.stallning);
      for (const q of m) { const k = q.typ === 'kryp' ? SPAR.kryp : SPAR.fot; ladda(karta.tryck(q.x, q.z, q.dx, q.dz, k.radie, k.kraft, tid)); if (q.typ === 'fot') kanga(q, p.tysk); }
      ror.push(p);
    }
    darrT += dt; if (darrT >= D.tid) { steglaDarr(ror, darrT); darrT = 0; }
  }
  const forr = new Map();
  function steglaDarr(ror, d) {
    let nagon = false; dd.fill(0);
    for (const p of ror) { let f = forr.get(p.id); if (!f) forr.set(p.id, f = { x: p.x, z: p.z, k: 0 }); const v = Math.min(8, Math.hypot(p.x - f.x, p.z - f.z) / d); f.x = p.x; f.z = p.z; const mal = v > 0.05 ? (D.kraft[p.stallning] || 1) * Math.min(1, 0.22 + v * 0.7) : 0; f.k += (mal - f.k) * Math.min(1, d / (mal > f.k ? 0.15 : D.tyst)); if (f.k < 0.03) continue; nagon = true;
      const u = (p.x - grans.x0) / D.ruta - 0.5, w = (p.z - grans.z0) / D.ruta - 0.5, a = Math.floor(u), c = Math.floor(w); for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const X = a + i, Zz = c + j; if (X < 0 || Zz < 0 || X >= db || Zz >= dh) continue; const n = 4 * (Zz * db + X), q = 255 * f.k * (i ? u - a : 1 - u + a) * (j ? w - c : 1 - w + c); dd[n] = Math.min(255, dd[n] + q); } }
    if (nagon || fanns) darr.needsUpdate = true; fanns = nagon;
  }
  return { karta, tex, mesh, uppdatera, darr: dd, ritad() { fore = false; }, nollstall() { karta.rensa(); tex.needsUpdate = true; gang.glom(); forr.clear(); mesh.count = nasta = 0; tid = 0; }, satt(pa) { mesh.visible = pa; if (U) U.pa(pa); }, get tid() { return tid; } };
}
