// Panorama 12 – strider långt borta: rökpelare, eldsken och ljusblixtar vid horisonten. Allt ritas bakom banan, precis framför bakgrundskulissen.
// Bilden texturer/himmel/rokpelare.webp är 24 bildrutor (6 x 4) av en tredimensionell rökpelare som räknats fram i förväg och går runt utan skarv
// (verktyg/himmel/rok.py). Röd kanal = solljus, grön = ljus uppifrån, alfa = täthet. Två bildrutor tonas ihop, så rörelsen blir mjuk med få bilder.
// Per bana: [grader medurs från norr, storlek, höjd över horisonten (andel), 0 = ljus rök till 1 = svart oljerök, eldsken 0–1, spegelvänd]
export const FJARROK = {
  falt: [[338, 1, 0.012, 0.8, 1, 0], [312, 0.5, 0.02, 0.35, 0.5, 0], [22, 0.62, 0.018, 0.55, 0.7, 0], [205, 0.75, 0.016, 0.6, 0.6, 1]],
  byn: [[318, 0.9, 0.02, 0.75, 1, 0], [298, 0.5, 0.02, 0.4, 0.6, 0], [60, 0.7, 0.018, 0.55, 0.6, 0], [190, 0.6, 0.016, 0.7, 0.6, 1]],
  prick: [[20, 0.95, 0.016, 0.8, 1, 0], [350, 0.5, 0.02, 0.4, 0.5, 0], [105, 0.6, 0.018, 0.55, 0.6, 1], [170, 0.75, 0.016, 0.65, 0.7, 1]],
  husbro: [[20, 0.95, 0.016, 0.8, 1, 0], [350, 0.5, 0.02, 0.4, 0.5, 0], [105, 0.6, 0.018, 0.55, 0.6, 1], [170, 0.75, 0.016, 0.65, 0.7, 1]]
};
export const BLIXT = { paus: [18, 45], lang: 0.55, avstand: [1300, 3000] };        // sekunder mellan salvorna, hur länge skenet syns, och låtsat avstånd (m) som avgör när mullret kommer
export function skapaFjarrok(THREE, scen, bana, grans, { bild, dis = 0xc3ccd0, sol = 0xffe6bd, vidBlixt = null, slump = Math.random } = {}) {
  const g = grans || { x0: -60, x1: 60, z0: -100, z1: 100 }, grupp = new THREE.Group(); grupp.name = 'fjarrok'; grupp.position.set((g.x0 + g.x1) / 2, 0, (g.z0 + g.z1) / 2); scen.add(grupp);
  bild.colorSpace = THREE.NoColorSpace; bild.generateMipmaps = false; bild.minFilter = bild.magFilter = THREE.LinearFilter; bild.needsUpdate = true;
  const R = 620 + Math.hypot(g.x1 - g.x0, g.z1 - g.z0), geo = new THREE.PlaneGeometry(1, 1), tid = { value: 0 }, eld = { value: 1 }, blixt = { value: 0 }, plan = [], bort = [];
  const VS = 'varying vec2 st; void main(){ st = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w; }';
  const lagg = (fs, uniforms, order, add) => { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms, vertexShader: VS, fragmentShader: fs, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }); m.forceSinglePass = true; const o = new THREE.Mesh(geo, m); o.frustumCulled = true; o.renderOrder = order; o.raycast = () => {}; grupp.add(o); bort.push(m); return o; };
  const SLUT = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}', stall = (o, grader, r, y, w, h) => { const a = grader * Math.PI / 180; o.position.set(Math.sin(a) * r, y, -Math.cos(a) * r); o.rotation.y = -a; o.scale.set(w, h, 1); };
  (FJARROK[bana] || []).forEach(([grader, st, upp, mork, glod, spegel], i) => {
    const h = R * 0.66 * st, w = h * 0.5;
    const o = lagg(`varying vec2 st; uniform sampler2D bild; uniform float t, eld, fas, mork, glod, spegel; uniform vec3 dis, sol;
      vec4 ruta(float n, vec2 p){ n = mod(n, 24.0); return texture2D(bild, vec2((mod(n, 6.0) + p.x) / 6.0, 1.0 - (floor(n / 6.0) + 1.0 - p.y) / 4.0)); }
      void main(){ vec2 p = clamp(vec2(mix(st.x, 1.0 - st.x, spegel), st.y * 0.985), vec2(0.006, 0.003), vec2(0.994, 0.997)); float f = t * 0.62 + fas, n = floor(f); vec4 c = mix(ruta(n, p), ruta(n + 1.0, p), f - n);
        float y = st.y; vec3 rok = mix(vec3(0.5, 0.49, 0.48), vec3(0.05, 0.046, 0.044), mork * (1.0 - 0.45 * y)), ljus = sol * c.r * (0.75 + 0.6 * y) + vec3(0.42, 0.50, 0.62) * c.g * (0.6 + 0.4 * y);
        vec3 u = rok * ljus + vec3(1.0, 0.33, 0.06) * glod * eld * exp(-y * 26.0) * 0.9;
        gl_FragColor = vec4(mix(u, dis, 0.07 + 0.3 * y), (1.0 - (1.0 - c.a) * (1.0 - c.a * 0.6)) * smoothstep(0.0, 0.02, y) * (1.0 - smoothstep(0.8, 1.0, y)));` + SLUT,
      { bild: { value: bild }, t: tid, eld, fas: { value: i * 7.3 }, mork: { value: mork }, glod: { value: glod }, spegel: { value: spegel }, dis: { value: new THREE.Color(dis) }, sol: { value: new THREE.Color(sol) } }, -7);
    stall(o, grader, R, R * upp + h / 2, w, h); plan.push(o);
    // eldskenet vid foten: ett svagt varmt sken i diset runt branden
    const e = lagg('varying vec2 st; uniform float eld, glod; void main(){ vec2 q = (st - 0.5) * 2.0; float a = max(0.0, 1.0 - length(q)); gl_FragColor = vec4(vec3(1.0, 0.42, 0.13) * a * a * a * glod * eld * 0.5, 1.0);' + SLUT, { eld, glod: { value: glod } }, -6, true); stall(e, grader + (spegel ? 0.9 : -0.9) * st, R - 1, R * upp + h * 0.03, h * 0.26, h * 0.11);
  });
  // blixtarna: ett brett sken i diset som flammar till ett par gånger
  const sken = lagg('varying vec2 st; uniform float k; void main(){ vec2 q = vec2((st.x - 0.5) * 2.0, st.y); float a = max(0.0, 1.0 - length(q)); gl_FragColor = vec4(vec3(1.0, 0.80, 0.55) * a * a * k, 1.0);' + SLUT, { k: blixt }, -8, true); sken.visible = false;
  let nasta = 5 + slump() * 6, borjan = -9, monster = [], ljudT = 0; const mell = ([a, b]) => a + (b - a) * slump();
  return { grupp, plan, get blixtrar() { return sken.visible; },
    steg(t) {
      tid.value = t; eld.value = 0.72 + 0.16 * Math.sin(t * 7.1) + 0.12 * Math.sin(t * 13.7 + 1.3) + 0.1 * Math.sin(t * 2.3);
      if (t >= nasta && plan.length) { const rad = FJARROK[bana], v = rad[Math.floor(slump() * rad.length)][0] + (slump() - 0.5) * 24, d = mell(BLIXT.avstand); borjan = t; monster = Array.from({ length: 1 + Math.floor(slump() * 3) }, (_, i) => [i * (0.12 + slump() * 0.16), 0.5 + slump() * 0.5]); stall(sken, v, R - 2, R * 0.012 + R * 0.05, R * 0.4, R * 0.1); nasta = t + mell(BLIXT.paus); ljudT = t + d / 343; if (vidBlixt) vidBlixt({ grader: v, avstand: d, om: d / 343, x: grupp.position.x + sken.position.x, z: grupp.position.z + sken.position.z }); }
      let k = 0; for (const [s, st] of monster) { const u = t - borjan - s; if (u >= 0 && u < BLIXT.lang) k = Math.max(k, st * Math.exp(-u * 9)); } blixt.value = k * 0.75; sken.visible = k > 0.01;
    },
    taBort() { scen.remove(grupp); for (const m of bort) m.dispose(); geo.dispose(); bild.dispose(); } };
}
