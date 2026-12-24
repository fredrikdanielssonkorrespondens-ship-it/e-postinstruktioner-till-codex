// Panorama 12 – den ritade marken. Bygger ytan ur marknätet (samma höjder som kollisionen) och målar den med
// tre fototexturer (äng, grus, förna) som blandas efter en kontrollkarta.
import { RUTA, raHojd, kontrollkarta } from './mark.js';
export function skapaMarkmaterial(THREE, tex, nat, renderer) {
  const px = nat ? 512 : 2, data = nat ? kontrollkarta(nat, px) : new Uint8Array([0, 0, 90, 255, 0, 0, 90, 255, 0, 0, 90, 255, 0, 0, 90, 255]);
  const k = new THREE.DataTexture(data, px, px, THREE.RGBAFormat); k.magFilter = k.minFilter = THREE.LinearFilter; k.needsUpdate = true;
  const an = Math.min(16, renderer.capabilities.getMaxAnisotropy());
  for (const t of [tex.ang, tex.grus, tex.forna]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = an; }
  const m = new THREE.MeshStandardMaterial({ map: tex.ang, roughness: 0.96, metalness: 0, envMapIntensity: 0.22 });
  const omr = nat ? new THREE.Vector4(nat.x0, nat.z0, (px - 1) / ((nat.x1 - nat.x0) * px), (px - 1) / ((nat.z1 - nat.z0) * px)) : new THREE.Vector4(0, 0, 0, 0);
  m.userData.kontroll = k; m.userData.omrade = omr; m.userData.px = px;
  m.onBeforeCompile = sh => {
    sh.uniforms.tGrus = { value: tex.grus }; sh.uniforms.tForna = { value: tex.forna }; sh.uniforms.tKontroll = { value: k }; sh.uniforms.uOmrade = { value: omr };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vXZ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvXZ = position.xz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vXZ; uniform sampler2D tGrus, tForna, tKontroll; uniform vec4 uOmrade;')
      .replace('#include <map_fragment>', `
        vec4 kk = texture2D(tKontroll, (vXZ - uOmrade.xy) * uOmrade.zw + 0.5 / float(textureSize(tKontroll, 0).x));
        vec3 ang = texture2D(map, vXZ * 0.23, -0.6).rgb, angFjarr = texture2D(map, vXZ * 0.041 + 0.37).rgb;
        float nara = smoothstep(60.0, 12.0, length(vViewPosition));
        ang = mix(angFjarr, ang, 0.35 + 0.5 * nara) * (0.86 + 0.5 * texture2D(map, vXZ * 0.0071).g);
        ang = mix(ang, ang * vec3(1.42, 1.2, 0.66), kk.b * 0.62);
        vec3 grus = texture2D(tGrus, vXZ * 0.29, -0.7).rgb * vec3(1.0, 0.95, 0.86), forna = texture2D(tForna, vXZ * 0.26, -0.6).rgb * 0.86;
        float kant = texture2D(tGrus, vXZ * 0.11).r - 0.45;
        vec3 yta = mix(ang, forna, smoothstep(0.25, 0.75, kk.g + kant * 0.3));
        yta = mix(yta, grus, smoothstep(0.38, 0.62, kk.r + kant * 0.35));
        diffuseColor.rgb *= yta;`);
  };
  return m;
}
// Yta ur ett marknät, delad i plattor så att det som ligger utanför bild inte ritas.
// Diagonalen går från (i+1, j) till (i, j+1) – samma som i mark.js.
export function skapaMarkyta(THREE, nat, material, platta = 46) {
  const { nx, nz, x0, z0, h } = nat, pos = new Float32Array(nx * nz * 3), alla = new Uint32Array((nx - 1) * (nz - 1) * 6);
  for (let j = 0, p = 0; j < nz; j++) for (let i = 0; i < nx; i++) { pos[p++] = x0 + i * RUTA; pos[p++] = h[j * nx + i]; pos[p++] = z0 + j * RUTA; }
  for (let j = 0, p = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; alla[p++] = a; alla[p++] = c; alla[p++] = b; alla[p++] = b; alla[p++] = c; alla[p++] = d; }
  const hel = new THREE.BufferGeometry(); hel.setAttribute('position', new THREE.BufferAttribute(pos, 3)); hel.setIndex(new THREE.BufferAttribute(alla, 1)); hel.computeVertexNormals();
  const P = hel.attributes.position, Nn = hel.attributes.normal, grupp = new THREE.Group(); grupp.name = 'mark';
  for (let tj = 0; tj < nz - 1; tj += platta) for (let ti = 0; ti < nx - 1; ti += platta) {
    const i1 = Math.min(nx - 1, ti + platta), j1 = Math.min(nz - 1, tj + platta), idx = new Uint32Array((i1 - ti) * (j1 - tj) * 6); let p = 0, lo = Infinity, hi = -Infinity;
    for (let j = tj; j < j1; j++) for (let i = ti; i < i1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; idx[p++] = a; idx[p++] = c; idx[p++] = b; idx[p++] = b; idx[p++] = c; idx[p++] = d; }
    for (let j = tj; j <= j1; j++) for (let i = ti; i <= i1; i++) { const y = h[j * nx + i]; if (y < lo) lo = y; if (y > hi) hi = y; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', P); g.setAttribute('normal', Nn); g.setIndex(new THREE.BufferAttribute(idx, 1));
    const ax = x0 + ti * RUTA, bx = x0 + i1 * RUTA, az = z0 + tj * RUTA, bz = z0 + j1 * RUTA;
    g.boundingBox = new THREE.Box3(new THREE.Vector3(ax, lo, az), new THREE.Vector3(bx, hi, bz)); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere());
    const m = new THREE.Mesh(g, material); m.receiveShadow = true; m.matrixAutoUpdate = false; grupp.add(m);
  }
  return grupp;
}
// Höjden långt bort: kullarna fortsätter och marken stiger svagt mot horisonten.
export const fjarrHojd = (x, z) => raHojd(Math.min(230, x), z) - 0.12 + Math.max(0, Math.hypot(x, z) - 260) * 0.012;
export function skapaFjarrmark(THREE, material, inre, stracka = 1500, steg = 30) {
  const n = Math.round(stracka / steg) + 1, pos = new Float32Array(n * n * 3), uv = new Float32Array(n * n * 2), idx = [];
  for (let j = 0, p = 0, q = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = -stracka / 2 + i * steg, z = -stracka / 2 + j * steg, inne = x > inre.x0 + 4 && x < inre.x1 - 4 && z > inre.z0 + 4 && z < inre.z1 - 4; pos[p++] = x; pos[p++] = fjarrHojd(x, z) - (inne ? 3 : 0); pos[p++] = z; uv[q++] = i / n; uv[q++] = j / n; }
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; idx.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, material); m.receiveShadow = false; m.name = 'fjarrmark'; return m;
}
