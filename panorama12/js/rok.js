// Panorama 12 – rökpelare och eld som brinner hela tiden. Alla rökmoln ritas i ett anrop, och alla lågor i ett till.
// Plattorna vänds mot kameran. Styrkan bestämmer hur hög och tät pelaren är.
const PER = 34, LAGOR = 7;
export function skapaRok(THREE, brander) {
  const puff = ljus => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); for (let i = 0; i < (ljus ? 9 : 26); i++) { const a = i * 2.4, r = ljus ? i * 2.2 : 7 * Math.sqrt(i), x = 64 + Math.cos(a) * r, y = 64 + Math.sin(a) * r, R = (ljus ? 34 : 32) - i * 0.5, gr = g.createRadialGradient(x, y, 0, x, y, R), s = 200 + (i * 37) % 55; gr.addColorStop(0, ljus ? 'rgba(255,255,255,0.35)' : `rgba(${s},${s},${s},0.3)`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const lager = (n, tex, add) => {
    const g = new THREE.BufferGeometry(), pos = new Float32Array(n * 12), farg = new Float32Array(n * 16), uv = new Float32Array(n * 8), ix = []; for (let i = 0; i < n; i++) { uv.set([0, 0, 1, 0, 1, 1, 0, 1], i * 8); const a = i * 4; ix.push(a, a + 1, a + 2, a, a + 2, a + 3); }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(farg, 4).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(ix);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, vertexColors: true, transparent: true, depthWrite: false, fog: !add, toneMapped: !add, side: THREE.DoubleSide, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); m.frustumCulled = false; m.renderOrder = add ? 9 : 8; return { m, pos, farg, g };
  };
  const rok = lager(brander.length * PER, puff(false), false), eld = lager(brander.length * LAGOR, puff(true), true), grupp = new THREE.Group(); grupp.name = 'rök och eld'; grupp.add(rok.m, eld.m);
  const h = new THREE.Vector3(), u = new THREE.Vector3(), brus = i => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };
  function platta(L, i, x, y, z, bx, by, vrid, r, g, b, a) {
    const c = Math.cos(vrid), s = Math.sin(vrid); let k = i * 12, f = i * 16;
    for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const e = (p * c - q * s) * bx, o = (p * s + q * c) * by; L.pos[k++] = x + h.x * e + u.x * o; L.pos[k++] = y + h.y * e + u.y * o; L.pos[k++] = z + h.z * e + u.z * o; L.farg[f++] = r; L.farg[f++] = g; L.farg[f++] = b; L.farg[f++] = a; }
  }
  function uppdatera(kamera, t) {
    h.setFromMatrixColumn(kamera.matrixWorld, 0); u.setFromMatrixColumn(kamera.matrixWorld, 1); let i = 0, j = 0;
    for (const b of brander) {
      // äldst först, så att nya moln hamnar framför
      const liv = 13, d0 = Math.floor(t / liv * PER);
      for (let n = PER - 1; n >= 0; n--) { const nr = d0 - n, al = (t / liv * PER - nr) / PER, q = brus(nr + b.x), hojd = b.styrka * 30 * Math.pow(al, 0.8), st = (1.5 + 7.5 * al) * (0.6 + 0.4 * b.styrka) * (0.8 + 0.5 * q), mork = 0.07 + 0.3 * al; platta(rok, i++, b.x + al * al * 15 + (q - 0.5) * (0.8 + 5 * al), b.y + hojd + 0.4, b.z - al * al * 6 + (brus(nr + 5) - 0.5) * 2 * al, st, st, q * 6 + al * 0.7, mork, mork * 0.97, mork * 0.93, Math.min(1, al * 9) * (1 - al) * (1 - al) * 0.6 * (0.5 + 0.5 * b.styrka)); }
      for (let n = 0; n < LAGOR; n++) { const f = t * (1.5 + brus(n) * 0.7) + brus(n + 7), nr = Math.floor(f), al = f - nr, q = brus(nr * 3 + n), st = (0.55 - 0.32 * al) * (0.7 + 0.5 * b.styrka); platta(eld, j++, b.x + (q - 0.5) * 1.5, b.y + al * 1.7, b.z + (brus(nr + n * 5) - 0.5) * 1.1, st, st * 1.5, 0, 1.5, 0.62 - 0.3 * al, 0.12, (1 - al) * Math.min(1, al * 6) * 0.85); }
    }
    for (const L of [rok, eld]) { L.g.attributes.position.needsUpdate = true; L.g.attributes.color.needsUpdate = true; }
  }
  return { grupp, uppdatera };
}
