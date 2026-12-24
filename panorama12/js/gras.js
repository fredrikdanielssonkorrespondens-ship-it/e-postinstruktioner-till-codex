// Panorama 12 – gräs nära spelaren. Tusentals små tuvor ritas i ett enda anrop och "följer med" kameran:
// när en tuva hamnar bakom dig dyker den upp framför dig i stället. Höjden hämtas ur samma marknät som allt annat,
// färgen ur markens textur (så att gräset smälter ihop med marken), och inget gräs växer på grus.
import { RUTA } from './mark.js';
export function skapaGras(THREE, antal, halv, texAng) {
  const STRAN = 5, pos = [], tt = [], idx = [], r = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  for (let b = 0; b < STRAN; b++) {
    const a = r(b + 1) * 6.283, d = b ? 0.04 + r(b + 9) * 0.13 : 0, ox = Math.cos(a) * d, oz = Math.sin(a) * d, f = r(b + 21) * 6.283, w = 0.011 + r(b + 33) * 0.009, h = 0.65 + r(b + 41) * 0.55, lx = Math.cos(a) * 0.16 * h, lz = Math.sin(a) * 0.16 * h, cx = Math.cos(f) * w, cz = Math.sin(f) * w, n = pos.length / 3;
    pos.push(ox - cx, 0, oz - cz, ox + cx, 0, oz + cz, ox - cx * 0.7 + lx * 0.3, h * 0.55, oz - cz * 0.7 + lz * 0.3, ox + cx * 0.7 + lx * 0.3, h * 0.55, oz + cz * 0.7 + lz * 0.3, ox + lx, h, oz + lz); tt.push(0, 0, 0.55, 0.55, 1);
    idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2, n + 2, n + 3, n + 4);
  }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(tt, 1)); g.setIndex(idx);
  const plats = new Float32Array(antal * 3); for (let i = 0; i < antal; i++) { plats[i * 3] = r(i * 3 + 1.3) * halv * 2; plats[i * 3 + 1] = r(i * 3 + 2.7) * halv * 2; plats[i * 3 + 2] = r(i * 3 + 5.1); }
  g.setAttribute('plats', new THREE.InstancedBufferAttribute(plats, 3)); g.instanceCount = antal;
  const U = { uKam: { value: new THREE.Vector3() }, uHalv: { value: halv }, uTid: { value: 0 }, tHojd: { value: null }, tKontroll: { value: null }, tAng: { value: texAng }, uHojdOmr: { value: new THREE.Vector4() }, uKontrollOmr: { value: new THREE.Vector4() }, uGrasHojd: { value: 0.34 } };
  const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      attribute vec3 plats; attribute float aT; uniform vec3 uKam; uniform float uHalv, uTid, uGrasHojd; uniform sampler2D tHojd, tKontroll, tAng; uniform vec4 uHojdOmr, uKontrollOmr; varying vec3 vGras;`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0.0, 1.0, 0.0);')
      .replace('#include <begin_vertex>', `
        vec2 rel = mod(plats.xy - uKam.xz + uHalv, 2.0 * uHalv) - uHalv; vec2 w = uKam.xz + rel; float avst = length(rel);
        vec2 hu = (w - uHojdOmr.xy) * uHojdOmr.zw; float inne = step(0.0, hu.x) * step(hu.x, 1.0) * step(0.0, hu.y) * step(hu.y, 1.0);
        float hh = textureLod(tHojd, hu, 0.0).r; vec4 kk = textureLod(tKontroll, (w - uKontrollOmr.xy) * uKontrollOmr.zw + 0.5 / float(textureSize(tKontroll, 0).x), 0.0);
        float sk = (0.62 + 0.7 * fract(plats.z * 7.31)) * smoothstep(uHalv, uHalv * 0.7, avst) * smoothstep(0.3, 0.9, avst) * (1.0 - smoothstep(0.22, 0.48, kk.r)) * (1.0 - 0.55 * kk.g) * inne;
        float rv = plats.z * 6.2831, cr = cos(rv), sr = sin(rv); vec3 lok = position; lok.xz = vec2(lok.x * cr - lok.z * sr, lok.x * sr + lok.z * cr); lok *= vec3(1.0, uGrasHojd * (1.0 + 0.45 * kk.b), 1.0) * sk;
        float vind = sin(uTid * 1.7 + w.x * 0.35 + w.y * 0.27) + 0.5 * sin(uTid * 3.1 + w.x * 0.9 - w.y * 0.5); lok.xz += vec2(0.03, 0.02) * vind * aT * aT * sk;
        vec3 transformed = vec3(w.x + lok.x, hh + lok.y - 0.02, w.y + lok.z);
        vec3 gf = textureLod(tAng, w * 0.041 + 0.37, 2.5).rgb * (0.86 + 0.5 * textureLod(tAng, w * 0.0071, 0.0).g); gf = mix(gf, gf * vec3(1.42, 1.2, 0.66), kk.b * 0.62);
        vGras = mix(gf * 0.82, gf * vec3(1.5, 1.52, 1.05) + vec3(0.02, 0.03, 0.0), aT) * (0.9 + 0.25 * fract(plats.z * 13.7));`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGras;').replace('#include <color_fragment>', 'diffuseColor.rgb = vGras;').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal);');
  };
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.castShadow = false; mesh.name = 'gras';
  // Höjdkarta som textur (16-bitars flyttal, ett värde per nätpunkt).
  function hojdTextur(nat) {
    const d = new Uint16Array(nat.nx * nat.nz); for (let i = 0; i < d.length; i++) d[i] = THREE.DataUtils.toHalfFloat(nat.h[i]);
    const t = new THREE.DataTexture(d, nat.nx, nat.nz, THREE.RedFormat, THREE.HalfFloatType); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
    return { tex: t, omr: new THREE.Vector4(nat.x0 - RUTA / 2, nat.z0 - RUTA / 2, 1 / (nat.nx * RUTA), 1 / (nat.nz * RUTA)) };
  }
  const kartor = new Map();
  return {
    mesh, U,
    // byt område (Normandie eller testbanan): höjdnät + markmaterialets kontrollkarta
    omrade(nat, markmaterial) { let k = kartor.get(nat); if (!k) kartor.set(nat, k = hojdTextur(nat)); U.tHojd.value = k.tex; U.uHojdOmr.value.copy(k.omr); U.tKontroll.value = markmaterial.userData.kontroll; U.uKontrollOmr.value.copy(markmaterial.userData.omrade); },
    uppdatera(kam, t) { U.uKam.value.copy(kam); U.uTid.value = t; }
  };
}
