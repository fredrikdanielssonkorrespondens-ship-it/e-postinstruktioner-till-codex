// Panorama 12 – strider långt borta: rök, eldsken och ljusblixtar vid horisonten. Allt ritas bakom banan, precis framför bakgrundskulissen.
// Röken är enskilda moln som stiger, sväller, vrider sig och löses upp. Vart och ett får ny form varje gång det börjar om, så pelaren upprepar sig aldrig.
// Bilden texturer/himmel/rokpuff.webp har fyra moln (2 x 2, 256 bildpunkter): röd och grön = åt vilket håll ytan vetter, blå = veck och skrymslen, alfa = täthet (verktyg/himmel/rokpuff.py).
// Per bana: [grader medurs från norr, storlek, höjd över horisonten (andel), 0 = ljus rök till 1 = svart oljerök, eldsken 0–1, åt vilket håll vinden tar röken i bilden (1 höger, 0 vänster), sort]
// Två pelare på samma bana ska aldrig vara av samma sort: då ser man att det är samma bild (Fredrik 30 december).
export const FJARROK = {
  falt: [[338, 1, 0.012, 0.8, 1, 0, 'olja'], [312, 0.5, 0.02, 0.35, 0.3, 0, 'dis'], [205, 0.75, 0.016, 0.6, 0.6, 1, 'brand']],
  byn: [[318, 0.9, 0.02, 0.75, 1, 0, 'olja'], [60, 0.7, 0.018, 0.55, 0.6, 0, 'brand'], [190, 0.6, 0.016, 0.3, 0.2, 1, 'dis']],
  prick: [[20, 0.95, 0.016, 0.8, 1, 0, 'olja'], [105, 0.6, 0.018, 0.5, 0.6, 1, 'brand'], [170, 0.75, 0.016, 0.3, 0.2, 1, 'dis']],
  husbro: [[20, 0.95, 0.016, 0.85, 1, 1, 'olja'], [338, 0.6, 0.014, 0.3, 0.1, 1, 'dis'], [104, 0.42, 0.012, 0.12, 0, 0, 'skorsten']]
};
// Sorterna. moln = antal moln, hojd = pelarens höjd (andel av avståndet), bred = molnens bredd nere och uppe (andel av höjden), vind = hur långt röken driver i sidled på vägen upp (andel av höjden),
// tid = så många sekunder ett moln lever, tat = täthet, ojamn = hur ryckigt molnen kommer, luft = hur fort de löses upp
export const ROKSORT = {
  olja: { moln: 30, hojd: 0.40, bred: [0.11, 0.42], vind: 0.42, tid: 46, tat: 1, ojamn: 0.5, luft: 0.62 },
  brand: { moln: 22, hojd: 0.34, bred: [0.10, 0.40], vind: 0.62, tid: 38, tat: 0.8, ojamn: 0.9, luft: 0.8 },
  dis: { moln: 14, hojd: 0.13, bred: [0.42, 1.3], vind: 3.2, tid: 90, tat: 0.6, ojamn: 1, luft: 0.95 },
  skorsten: { moln: 16, hojd: 0.16, bred: [0.035, 0.30], vind: 1.1, tid: 26, tat: 0.55, ojamn: 0.7, luft: 1.05 }
};
export const BLIXT = { paus: [18, 45], lang: 0.55, avstand: [1300, 3000] };        // sekunder mellan salvorna, hur länge skenet syns, och låtsat avstånd (m) som avgör när mullret kommer
export function skapaFjarrok(THREE, scen, bana, grans, { bild, dis = 0xc3ccd0, sol = 0xffe6bd, solRiktning = null, vidBlixt = null, slump = Math.random } = {}) {
  const g = grans || { x0: -60, x1: 60, z0: -100, z1: 100 }, grupp = new THREE.Group(); grupp.name = 'fjarrok'; grupp.position.set((g.x0 + g.x1) / 2, 0, (g.z0 + g.z1) / 2); scen.add(grupp);
  bild.colorSpace = THREE.NoColorSpace; bild.generateMipmaps = true; bild.minFilter = THREE.LinearMipmapLinearFilter; bild.magFilter = THREE.LinearFilter; bild.needsUpdate = true;
  const R = 620 + Math.hypot(g.x1 - g.x0, g.z1 - g.z0), geo = new THREE.PlaneGeometry(1, 1), tid = { value: 0 }, eld = { value: 1 }, blixt = { value: 0 }, plan = [], bort = [], S = solRiktning || { x: -0.56, y: 0.5, z: 0.66 };
  const VS = 'varying vec2 st; void main(){ st = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w; }';
  const lagg = (fs, uniforms, order, add) => { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms, vertexShader: VS, fragmentShader: fs, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }); m.forceSinglePass = true; const o = new THREE.Mesh(geo, m); o.frustumCulled = true; o.renderOrder = order; o.raycast = () => {}; grupp.add(o); bort.push(m); return o; };
  const SLUT = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}', stall = (o, grader, r, y, w, h) => { const a = grader * Math.PI / 180; o.position.set(Math.sin(a) * r, y, -Math.cos(a) * r); o.rotation.y = -a; o.scale.set(w, h, 1); };
  // ---------- röken: alla pelare i ett enda ritanrop ----------
  const rader = FJARROK[bana] || [], antal = rader.reduce((n, r) => n + ROKSORT[r[6] || 'brand'].moln, 0), fot = new Float32Array(antal * 4), form = new Float32Array(antal * 4), satt = new Float32Array(antal * 4), fas = new Float32Array(antal * 4), ljus = new Float32Array(antal * 3); let k = 0;
  rader.forEach(([grader, st, upp, mork, glod, vand, sort = 'brand'], i) => {
    const q = ROKSORT[sort], a = grader * Math.PI / 180, H = R * q.hojd * st, hx = Math.cos(a), hz = Math.sin(a), tx = -Math.sin(a), tz = Math.cos(a);      // h = åt höger i bilden, t = mot den som tittar
    plan.push({ grader, sort, hojd: H, bredd: H * q.bred[1], position: new THREE.Vector3(Math.sin(a) * R, R * upp + H / 2, -Math.cos(a) * R) });
    for (let n = 0; n < q.moln; n++, k++) {
      fot.set([Math.sin(a) * R, R * upp, -Math.cos(a) * R, a], k * 4); form.set([H, H * q.bred[0], H * q.bred[1], H * q.vind * (vand ? 1 : -1)], k * 4);
      satt.set([mork, glod, q.tat, q.luft], k * 4); fas.set([(n + 0.5) / q.moln, (n * 7.13 + i * 31.7) % 97, 1 / q.tid, q.ojamn / q.moln], k * 4); ljus.set([S.x * hx + S.z * hz, S.y, S.x * tx + S.z * tz], k * 3);
    }
  });
  if (antal) {
    const G = new THREE.InstancedBufferGeometry(); G.index = geo.index; G.setAttribute('position', geo.attributes.position); G.setAttribute('uv', geo.attributes.uv); G.instanceCount = antal;
    for (const [n, a, b] of [['fot', fot, 4], ['form', form, 4], ['satt', satt, 4], ['fas', fas, 4], ['ljus', ljus, 3]]) G.setAttribute(n, new THREE.InstancedBufferAttribute(a, b));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { bild: { value: bild }, t: tid, eld, dis: { value: new THREE.Color(dis) }, sol: { value: new THREE.Color(sol) } },
      vertexShader: `attribute vec4 fot, form, satt, fas; attribute vec3 ljus; uniform float t; varying vec2 vU; varying vec4 vS, vK; varying vec3 vL; varying vec2 vV;
      float hs(float n){ return fract(sin(n * 12.9898) * 43758.5453); }
      void main(){
        float varv = t * fas.z + fas.x, nr = floor(varv) * 17.0 + fas.y, u = fract(varv + (hs(nr * 0.0 + fas.y + 3.1) - 0.5) * fas.w);      // u: 0 = nyss utsläppt, 1 = upplöst
        float a = hs(nr), b = hs(nr + 5.7), c = hs(nr + 9.3), d = hs(nr + 14.1), upp = 1.0 - pow(1.0 - u, 1.45);
        float bredd = mix(form.y, form.z, pow(u, 0.72)) * (0.78 + 0.5 * a), sida = form.w * pow(u, 1.75) + (b - 0.5) * bredd * 0.62 + sin(u * 5.0 + t * 0.05 + c * 6.28) * bredd * 0.09;
        float v = a * 6.2832 + (c - 0.5) * 2.6 * u, co = cos(v), si = sin(v); vec2 q = position.xy * bredd * 1.5; q = vec2(co * q.x - si * q.y, si * q.x + co * q.y);
        vec3 h = vec3(cos(fot.w), 0.0, sin(fot.w)), p = fot.xyz + h * (sida + q.x) + vec3(0.0, form.x * upp + (d - 0.5) * bredd * 0.3 + q.y, 0.0);
        vU = uv; vV = vec2(floor(b * 2.0), floor(d * 2.0)) * 0.5; vS = satt; vK = vec4(u, upp, co, si); vL = ljus;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); gl_Position.z = gl_Position.w;
      }`,
      fragmentShader: `uniform sampler2D bild; uniform float t, eld; uniform vec3 dis, sol; varying vec2 vU; varying vec4 vS, vK; varying vec3 vL; varying vec2 vV;
      vec2 sp(vec2 p){ return abs(fract(p) * 2.0 - 1.0) * 0.36 + 0.07; }      // en bit mitt i ett moln, speglad så att den går ihop utan skarv
      void main(){
        vec2 stor = texture2D(bild, sp(vU * 0.21 + vec2(0.13, 0.21) - vec2(0.0, t * 0.006)) + vec2(0.5, 0.0)).rg - 0.5;                      // en större virvel vandrar genom molnet, så att det väller inuti
        vec2 w = clamp(vU + stor * 0.11 * smoothstep(0.0, 0.25, min(min(vU.x, 1.0 - vU.x), min(vU.y, 1.0 - vU.y))), 0.004, 0.996);
        vec4 c = texture2D(bild, vV + w * 0.5), e1 = texture2D(bild, sp(vU * 1.35 + vV + stor * 0.12 - vec2(t * 0.004, t * 0.017)) + vec2(0.0, 0.5)), e2 = texture2D(bild, sp(vU * 4.1 - vV + stor * 0.3 + vec2(t * 0.009, -t * 0.03)));      // e1, e2: mindre virvlar, syns i kikarsiktet
        float u = vK.x, bort = mix(-0.12, vS.w, u * u), rand = 1.0 - smoothstep(0.55, 1.0, c.a), a = smoothstep(bort, bort + 0.85, c.a - (1.0 - c.b) * 0.20 * u - rand * ((1.0 - e1.b) * 0.55 + (1.0 - e2.b) * 0.25)); a = a * smoothstep(0.0, 0.05, u) * (1.0 - smoothstep(0.42, 1.0, u)) * vS.z; if (a < 0.003) discard;
        vec2 n = (c.rg * 2.0 - 1.0) * 0.80 + (e1.rg - 0.5) * 0.75 + (e2.rg - 0.5) * 0.45; n *= min(1.0, 0.98 / max(0.001, length(n))); n = vec2(vK.z * n.x - vK.w * n.y, vK.w * n.x + vK.z * n.y); float nz = sqrt(max(0.0, 1.0 - dot(n, n)));
        float s = clamp(dot(vec3(n, nz), vL) * 0.6 + 0.4, 0.0, 1.0), veck = (0.62 + 0.38 * c.b) * (0.66 + 0.40 * e1.b) * (0.80 + 0.24 * e2.b), morkt = vS.x * (1.0 - 0.5 * vK.y * vK.y);
        vec3 rok = exp(mix(vec3(-0.92, -0.95, -0.97), vec3(-3.75, -3.82, -3.88), morkt));
        vec3 f = rok * veck * (sol * s * s * 2.1 + vec3(0.42, 0.50, 0.62) * (0.62 + 0.38 * n.y)) + vec3(1.0, 0.33, 0.06) * vS.y * eld * exp(-vK.y * 15.0) * (0.35 + 0.65 * c.b) * 0.9;
        gl_FragColor = vec4(mix(f, dis, 0.09 + 0.30 * vK.y), a);` + SLUT });
    m.forceSinglePass = true; const o = new THREE.Mesh(G, m); o.name = 'rok'; o.frustumCulled = false; o.renderOrder = -7; o.raycast = () => {}; grupp.add(o); bort.push(m, G);
  }
  // eldskenet vid foten: ett svagt varmt sken i diset runt branden
  for (const [grader, st, upp, , glod, vand, sort] of rader) if (glod > 0.15) { const h = R * 0.66 * st, e = lagg('varying vec2 st; uniform float eld, glod; void main(){ vec2 q = (st - 0.5) * 2.0; float a = max(0.0, 1.0 - length(q)); gl_FragColor = vec4(vec3(1.0, 0.42, 0.13) * a * a * a * glod * eld * 0.5, 1.0);' + SLUT, { eld, glod: { value: glod } }, -6, true); stall(e, grader, R - 1, R * upp + h * 0.012, h * 0.2, h * 0.09); }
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
