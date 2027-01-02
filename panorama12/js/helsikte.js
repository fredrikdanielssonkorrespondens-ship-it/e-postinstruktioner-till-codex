// Panorama 12 – helt kikarsikte (Fredrik 31 december): bilden i glaset, hårkorset och kikarens slitna metallkant, ritade direkt på skärmen.
// På en upprätt telefon sitter kikaren högt upp, så att den stora skjutknappen får plats nere till höger. På en liggande telefon sitter den i mitten.
// Kanten räknas ut här, punkt för punkt, i skärmens egen skärpa: ingen bild behöver hämtas. Allt är eget arbete.

// Glasets radie (R) och mitt som andel av skärmen. kant = metallkantens yttre radie räknat i glasets radie. under = så mycket plats knapparna behöver under kikaren (bildpunkter).
export const HELMATT = { upp: { R: 0.385, x: 0.54, y: 0.37, topp: 40, under: 236 }, ligg: { R: 0.47 }, kant: 1.262 };
// Var allt sitter på skärmen, i bildpunkter: { x, y } = glasets mitt, R = glasets radie, ytter = metallkantens yttre radie.
//   vred = zoomvredet till vänster om glaset { x, y, b, h } (mitt, bredd, höjd). eld = den stora skjutknappen nere till höger { d, hoger, botten } (diameter och avstånd till kanterna).
//   kanter = { topp, botten, vanster, hoger }: det som telefonens kamera och hörn tar.
export function helmatt(bredd, hojd, kanter = {}) {
  const { topp = 0, botten = 0, vanster = 0, hoger = 0 } = kanter, inom = (v, a, b) => Math.max(a, Math.min(b, v));
  if (hojd < bredd) {
    const R = Math.min(HELMATT.ligg.R * hojd, 0.27 * bredd), ytter = R * HELMATT.kant, x = bredd / 2, y = hojd / 2;
    return { x, y, R, ytter, staende: false, vred: { x: Math.max(vanster + 26, x - ytter - 28), y, b: 42, h: Math.min(136, hojd * 0.4) }, eld: { d: Math.round(inom(bredd - x - ytter * 0.93 - hoger - 12, 118, Math.min(176, hojd * 0.46))), hoger: hoger + 10, botten: botten + 12 } };
  }
  const u = HELMATT.upp, R = Math.min(u.R * bredd, 0.32 * hojd), ytter = R * HELMATT.kant, x = bredd * u.x; let y = Math.max(topp + u.topp + ytter, u.y * hojd); y = Math.max(topp + ytter * 0.94, Math.min(y, hojd - ytter - u.under));
  return { x, y, R, ytter, staende: true, vred: { x: Math.max(vanster + 25, x - ytter + 4), y: y - 12, b: 40, h: 128 }, eld: { d: Math.round(inom(hojd - y - ytter - botten - 26, 146, Math.min(216, bredd * 0.5))), hoger: hoger + 10, botten: botten + 12 } };
}
// Zoomvredet: varje klick förstorar 4 procent, så att vredet känns lika i hela registret. KLICKVAG = så långt drar fingret för ett klick (bildpunkter).
export const KLICK = 1.04, KLICKVAG = 5;
export function zoomsteg(z, klick, min, max) { let v = z; for (let i = 0; i < Math.abs(klick); i++) { const n = Math.round(v * (klick > 0 ? KLICK : 1 / KLICK) * 10) / 10; v = n === v ? Math.round((v + Math.sign(klick) * 0.1) * 10) / 10 : n; } return Math.max(min, Math.min(max, v)); }

const VERTEX = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const FRAGMENT = /* glsl */`
varying vec2 vUv;
uniform sampler2D uBild, uKors; uniform vec2 uStor, uMitt, uKnuff, uOga; uniform vec4 uVred, uEld; uniform float uR, uPix, uOppen, uKlassisk, uVrid; uniform vec3 uSol;
float slump(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float brus(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(slump(i), slump(i + vec2(1, 0)), f.x), mix(slump(i + vec2(0, 1)), slump(i + vec2(1, 1)), f.x), f.y); }
float moln(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * brus(p); p = p * 2.03 + 17.3; a *= 0.5; } return s; }
// samma brus runt kanten, utan skarv: varv = hur många rutor det går på ett varv
float brusV(vec2 p, float varv) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); float x0 = mod(i.x, varv), x1 = mod(i.x + 1.0, varv); return mix(mix(slump(vec2(x0, i.y)), slump(vec2(x1, i.y)), f.x), mix(slump(vec2(x0, i.y + 1.0)), slump(vec2(x1, i.y + 1.0)), f.x), f.y); }
float molnV(vec2 p, float varv) { float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * brusV(p, varv); p = p * 2.0 + vec2(0.0, 17.3); varv *= 2.0; a *= 0.5; } return s; }
float band(float r, float a, float b, float m) { return smoothstep(a - m, a + m, r) * (1.0 - smoothstep(b - m, b + m, r)); }
// Metallen: n = ytans riktning, bar = hur sliten den är (0 svart lack, 1 bar metall), skugga = hur mycket ljus som når dit
vec3 metall(vec3 n, float bar, float skugga, float fett) {
  vec3 L = normalize(uSol), H = normalize(L + vec3(0.0, 0.0, 1.0)), lack = vec3(0.020, 0.020, 0.022), ren = vec3(0.190, 0.170, 0.142);
  float d = max(dot(n, L), 0.0), s = max(dot(n, H), 0.0), himmel = 0.5 + 0.5 * n.y; vec3 yta = mix(lack, ren, bar);
  vec3 c = yta * (d * d * vec3(2.60, 2.44, 2.20) + (0.06 + 0.26 * himmel * himmel) * vec3(0.82, 0.90, 1.0));
  c += (pow(s, 13.0) * 0.17 + pow(s, 60.0) * mix(0.14, 0.60, bar)) * fett * vec3(1.0, 0.945, 0.855);
  return c * skugga;
}
void main() {
  vec2 q = (vUv * uStor - uMitt) / uR, p = q - uKnuff; float r = length(p), px = 1.0 / (uR * uPix), v = atan(p.y, p.x); vec2 rikt = r > 0.0 ? p / r : vec2(0.0);
  // ---- bilden i glaset: mitten är helt ren, ytterst mot kanten blir den lite mjuk som i en riktig kikare
  float ytterst = smoothstep(0.72, 1.0, r); vec2 uv = p * 0.5 + 0.5; vec3 b = vec3(0.0);
  if (r < 1.02) { vec2 d = p * 0.0032 * ytterst; b = vec3(texture2D(uBild, uv + d).r, texture2D(uBild, uv).g, texture2D(uBild, uv - d).b); if (ytterst > 0.05) { vec2 t = vec2(-p.y, p.x) * 0.0042 * ytterst; b = mix(b, 0.5 * (texture2D(uBild, uv + t).rgb + texture2D(uBild, uv - t).rgb), 0.55 * ytterst); } }
  gl_FragColor = vec4(b, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  vec3 c = gl_FragColor.rgb;
  float smuts = moln(p * 7.0 + 3.1), korn = moln(p * 31.0);
  c *= 1.0 - 0.90 * smoothstep(0.80, 1.0, r + (smuts - 0.5) * 0.035);                                                       // mörknar mot kanten
  c *= 1.0 - 0.82 * smoothstep(0.0, 0.16, (r - 0.985) + (smuts - 0.42) * 0.17 * smoothstep(0.74, 0.97, r) + (korn - 0.5) * 0.05 * smoothstep(0.80, 1.0, r));      // smuts längs glasets kant
  { vec2 g = p * 26.0, i = floor(g), f = fract(g) - 0.5; float h = slump(i + 7.0); if (h > 0.955) { vec2 o = (vec2(slump(i + 1.7), slump(i + 9.2)) - 0.5) * 0.6; float s = 0.05 + 0.10 * slump(i + 4.4); c *= 1.0 - 0.34 * smoothstep(s, s * 0.35, length(f - o)) * smoothstep(0.34, 0.62, r); } }      // några dammkorn, aldrig nära mitten
  { float w = v - 2.28, a = exp(-w * w * 5.5); float rand = exp(-pow((r - 0.875 - 0.02 * w) / 0.016, 2.0)); c += vec3(0.66, 0.70, 0.66) * rand * a * 0.10 * (0.55 + 0.45 * korn); c += vec3(0.10, 0.17, 0.34) * smoothstep(0.62, 1.0, p.y) * smoothstep(1.0, 0.9, r) * 0.20; }                    // en svag spegling högst upp, långt från mitten
  c *= 1.0 - smoothstep(0.90, 1.12, length(p + uOga) + 0.02 * (smuts - 0.5)) * step(0.004, length(uOga));                       // ögat är inte riktigt mitt bakom glaset: en skugga från sidan
  // ---- hårkorset: fyra kraftiga stolpar utifrån, tunna trådar inåt, en lucka och en liten röd punkt
  if (uKlassisk > 0.5) {
    vec2 a = abs(p); float lang = max(a.x, a.y), bredv = min(a.x, a.y), tunn = max(0.0038, 0.62 * px * uPix), grov = 0.0165;
    float s1 = smoothstep(tunn + px, tunn - px * 0.4, bredv) * smoothstep(0.074, 0.074 + 2.0 * px, lang), ande = 0.612 + grov, d = lang < ande ? length(vec2(lang - ande, bredv)) : bredv, s2 = smoothstep(grov + px, grov - px, d);
    c = mix(c, vec3(0.018), max(s1 * 0.94, s2)); float pr = max(0.0072, 1.15 * px * uPix), pk = smoothstep(pr + px, pr - px, r); c = mix(c, vec3(0.90, 0.10, 0.07), pk);
  } else if (r < 1.0) { vec4 k = texture2D(uKors, uv); c = mix(c, k.rgb, k.a); }
  // ---- kikarens kant: gängor innerst, en tunn ring, ett spår och den breda slitna ringen
  if (r > 1.75) c = vec3(0.0);
  else if (r > 0.985) {
    float glas = 1.0 - smoothstep(0.992 - px, 0.992 + px, r); vec3 m = vec3(0.0);
    float w = v / 6.2831853 + 0.5, m1 = molnV(vec2(w * 44.0, r * 9.0), 44.0), m2 = molnV(vec2(w * 380.0, r * 70.0 + 2.0), 380.0), m3 = molnV(vec2(w * 132.0, r * 26.0), 132.0), jamn = 0.80 + 0.40 * m1;
    float repa = brusV(vec2(w * 100.0, r * 390.0 + 5.0 * brusV(vec2(w * 19.0, 1.0), 19.0)), 100.0), repor = smoothstep(0.86, 0.985, repa) * smoothstep(0.50, 0.68, m3), hack = smoothstep(0.60, 0.74, m2) * smoothstep(0.46, 0.66, m3);      // långa fina repor och små märken där lacken har släppt
    { float s = -0.86 + 0.20 * sin((r - 0.99) * 780.0); vec3 n = vec3(rikt * s, sqrt(1.0 - s * s)); m = metall(n, 0.05, 0.34, 0.8) * band(r, 0.985, 1.030, px); }
    { float t = clamp((r - 1.030) / 0.044, 0.0, 1.0), s = (t * 2.0 - 1.0) * 0.96; vec3 n = normalize(vec3(rikt * s, sqrt(1.0 - s * s)) + vec3(m2 - 0.5, m3 - 0.5, 0.0) * 0.10); float bar = clamp(0.16 + 0.70 * smoothstep(0.46, 0.70, m3) * (1.0 - abs(s) * 0.5) + hack * 0.5, 0.0, 1.0); m += metall(n, bar, 0.86 * jamn, 1.0) * band(r, 1.030, 1.074, px); }
    { float t = clamp((r - 1.074) / 0.050, 0.0, 1.0), s = 0.5 - t; vec3 n = vec3(rikt * s, sqrt(1.0 - s * s)); m += metall(n, 0.02, 0.10 + 0.25 * smoothstep(0.75, 1.0, t), 0.3) * band(r, 1.074, 1.124, px); }
    { float t = clamp((r - 1.124) / 0.138, 0.0, 1.0), u = t * 2.0 - 1.0, s = sign(u) * pow(abs(u), 1.30) * 0.96; vec3 n = normalize(vec3(rikt * s, sqrt(max(0.0, 1.0 - s * s))) + vec3(m2 - 0.5, m3 - 0.5, 0.0) * 0.055); float kanter = smoothstep(0.17, 0.03, t) + smoothstep(0.84, 0.975, t); float bar = clamp(0.03 + 0.16 * smoothstep(0.45, 0.70, m1) + 1.0 * hack * (0.14 + 0.86 * kanter) + 0.80 * kanter * smoothstep(0.42, 0.62, m3) + 0.55 * repor, 0.0, 1.0); m += metall(n, bar, jamn * smoothstep(-0.02, 0.09, t) * (1.0 - 0.6 * smoothstep(0.955, 1.0, t)), 1.0) * band(r, 1.124, 1.262, px); }
    { float ut = max(0.0, r - 1.268); vec3 n = vec3(rikt * 0.72, 0.69); m += metall(n, 0.02, 0.20 * exp(-ut * 7.0) * smoothstep(0.0, 0.06, ut) * smoothstep(0.46, 0.10, ut), 0.6) * step(1.262, r); }      // kikarens rör bakom, utanför skärpan
    m = pow(max(m, 0.0), vec3(1.0 / 2.2)); m += (slump(p * uR * uPix) - 0.5) * 0.012 * step(0.02, m.g); c = mix(m, c, glas);
    if (uKlassisk > 0.5) { vec2 a = abs(p); float s2 = smoothstep(0.0165 + px, 0.0165 - px, min(a.x, a.y)) * (1.0 - smoothstep(1.040, 1.048, r)); c = mix(c, vec3(0.010), s2); }
  }
  // ---- zoomvredet till vänster om kikaren: en räfflad trumma i samma metall, med en mässingskrage närmast kikaren
  { vec2 h = uVred.zw, d = vUv * uStor - uVred.xy; float px1 = 1.0 / uPix, skugga = smoothstep(9.0, -3.0, length(max(abs(d - vec2(2.0, -3.0)) - h + 5.0, 0.0)) - 5.0); c *= 1.0 - 0.75 * skugga;
    float ut = length(max(abs(d) - h + 4.0, 0.0)) - 4.0;
    if (ut < px1) {
      float y = clamp(d.y / h.y, -1.0, 1.0), x = d.x / h.x, f = asin(y * 0.985), z = cos(f), w2 = f * h.y - uVrid; float slit = moln(vec2(d.x * 0.16 + 3.0, w2 * 0.16)), fin = moln(vec2(d.x * 0.9, w2 * 0.9)); vec3 n = vec3(0.0, sin(f), z), m;
      float krage = smoothstep(0.64, 0.68, x), hals = smoothstep(-0.80, -0.84, x), raff = (1.0 - krage) * (1.0 - hals);
      float t = fract(w2 / 6.0), kam = smoothstep(0.08, 0.30, t) * (1.0 - smoothstep(0.62, 0.84, t)), lut = (smoothstep(0.08, 0.30, t) - 1.0 + smoothstep(0.62, 0.84, t)) ; vec3 nr = normalize(vec3((fin - 0.5) * 0.12, n.y - n.z * lut * 0.75, n.z + n.y * lut * 0.75));
      float bar = clamp(0.10 + kam * (0.30 + 0.75 * smoothstep(0.42, 0.62, slit)), 0.0, 1.0); m = metall(nr, bar, mix(0.16, 1.0, kam) * (0.35 + 0.65 * z), 1.0) * raff;
      vec3 nk = normalize(vec3((x - 0.84) * 2.6, n.y, n.z)); vec3 mk = metall(nk, 0.75 + 0.25 * fin, 0.45 + 0.55 * z, 1.0) * vec3(1.45, 1.08, 0.50); m += mk * krage; m += metall(normalize(vec3(-0.75, n.y, n.z * 0.6)), 0.25 + 0.4 * fin, 0.6, 0.8) * hals;
      m = pow(max(m, 0.0), vec3(1.0 / 2.2)) * (0.55 + 0.45 * smoothstep(1.0, 0.86, abs(y)));
      { float yt = abs(d.y), pil = smoothstep(0.8, -0.8, max(abs(d.y) - (4.6 - (d.x + h.x * 0.985) * 0.9), -(d.x + h.x * 0.985))); m = mix(m, vec3(0.86, 0.80, 0.60), pil * 0.9 * step(d.x, -h.x * 0.985 + 5.2)); }
      c = mix(m, c, smoothstep(-px1, px1, ut));
    }
  }
  // ---- skjutknappen nere till höger: en bred ring i samma metall och en kupad mörkröd knapp som går in när man trycker (uEld.w)
  { vec2 d = vUv * uStor - uEld.xy; float RE = uEld.z, l = length(d), e = l / RE, pe = 1.0 / (RE * uPix), tr = uEld.w;
    if (e < 1.22) {
      c *= 1.0 - 0.85 * smoothstep(1.17, 0.97, length(d - vec2(1.0, -5.0)) / RE); vec2 re = d / max(l, 0.001); vec3 m = vec3(0.0);
      if (e > 0.79) {
        float ve = atan(d.y, d.x) / 6.2831853 + 0.5, k1 = molnV(vec2(ve * 40.0, e * 9.0), 40.0), k2 = molnV(vec2(ve * 260.0, e * 52.0), 260.0), k3 = molnV(vec2(ve * 100.0, e * 21.0 + 4.0), 100.0);
        float t = clamp((e - 0.852) / 0.148, 0.0, 1.0), w = t * 2.0 - 1.0, s = sign(w) * pow(abs(w), 1.35) * 0.96; vec3 n = normalize(vec3(re * s, sqrt(max(0.0, 1.0 - s * s))) + vec3(k2 - 0.5, k3 - 0.5, 0.0) * 0.055); float kanter = smoothstep(0.20, 0.03, t) + smoothstep(0.80, 0.97, t), hack = smoothstep(0.60, 0.74, k2) * smoothstep(0.46, 0.66, k3);
        m += metall(n, clamp(0.04 + 0.16 * smoothstep(0.45, 0.70, k1) + hack * (0.14 + 0.86 * kanter) + 0.80 * kanter * smoothstep(0.42, 0.62, k3), 0.0, 1.0), (0.80 + 0.40 * k1) * smoothstep(-0.02, 0.10, t), 1.0) * band(e, 0.852, 1.0, pe); m += vec3(0.0012) * band(e, 0.79, 0.852, pe);
      }
      { float RC = 0.806 - 0.014 * tr, t = e / RC, rund = smoothstep(0.84, 1.0, t); vec3 n = normalize(mix(vec3(d / (RE * RC) * (0.60 - 0.42 * tr), 1.0), vec3(re * 1.0, 0.42), rund * rund)); vec3 L = normalize(uSol), H = normalize(L + vec3(0.0, 0.0, 1.0)); float df = max(dot(n, L), 0.0), sp = max(dot(n, H), 0.0), him = 0.5 + 0.5 * n.y, slit = moln(d * 0.10 + 3.0), rep = moln(d * vec2(0.34, 0.21) + 9.0);
        vec3 farg = mix(vec3(0.074, 0.0066, 0.0050), vec3(0.052, 0.0085, 0.0066), smoothstep(0.36, 0.70, slit)); farg = mix(farg, vec3(0.060, 0.047, 0.040), smoothstep(0.60, 0.74, rep) * (0.10 + 0.75 * rund));
        vec3 k = farg * (df * df * 2.3 + 0.10 + 0.42 * him * him); k += (pow(sp, 26.0) * 0.060 + pow(sp, 150.0) * 0.22) * (1.0 - 0.35 * smoothstep(0.45, 0.62, rep)) * vec3(1.0, 0.93, 0.86); k = k * (1.0 - 0.30 * tr) + vec3(0.110, 0.012, 0.006) * tr * (1.0 - 0.6 * t); k *= 1.0 - 0.72 * smoothstep(0.93, 1.0, t) * (0.5 + 0.5 * tr);
        m += k * (1.0 - smoothstep(RC - pe, RC + pe, e)); }
      m = pow(max(m, 0.0), vec3(1.0 / 2.2)); c = mix(m, c, smoothstep(1.0 - pe, 1.0 + pe, e));
    }
  }
  gl_FragColor = vec4(c * uOppen, 1.0);
}`;

export function skapaHelsikte(THREE, { textur }) {
  const tom = new THREE.DataTexture(new Uint8Array(4), 1, 1); tom.needsUpdate = true;
  const u = { uBild: { value: textur }, uKors: { value: tom }, uStor: { value: new THREE.Vector2(400, 700) }, uMitt: { value: new THREE.Vector2(200, 400) }, uKnuff: { value: new THREE.Vector2() }, uOga: { value: new THREE.Vector2() }, uR: { value: 150 }, uPix: { value: 2 }, uOppen: { value: 1 }, uKlassisk: { value: 1 }, uVred: { value: new THREE.Vector4(-99, -99, 1, 1) }, uEld: { value: new THREE.Vector4(-999, -999, 1, 0) }, uVrid: { value: 0 }, uSol: { value: new THREE.Vector3(-0.55, 0.7, 0.5) } };
  const mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERTEX, fragmentShader: FRAGMENT, depthTest: false, depthWrite: false, fog: false }), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
  const yta = new THREE.Mesh(geo, mat), scen = new THREE.Scene(), kam = new THREE.Camera(); yta.frustumCulled = false; scen.add(yta);
  const svart = new THREE.ShaderMaterial({ uniforms: { uTat: { value: 0 } }, vertexShader: VERTEX, fragmentShader: 'uniform float uTat; void main() { gl_FragColor = vec4(0.0, 0.0, 0.0, uTat); }', transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false }), morkyta = new THREE.Mesh(geo, svart), morkscen = new THREE.Scene(); morkyta.frustumCulled = false; morkscen.add(morkyta);
  let knuff = 0, fart = 0; const oga = new THREE.Vector2(), forra = { x: null, y: 0 };
  return {
    u, material: mat, scen, kamera: kam,
    skott(styrka = 1) { fart += 7.5 * styrka; },      // kolven slår mot axeln: kikaren hoppar till och kommer tillbaka
    // dt, vrid = { x, y } blickens riktning nu (radianer), forstoring: en snabb vridning ger en skugga från sidan, precis som när ögat inte hinner med
    steg(dt, vrid, forstoring = 8) {
      for (let t = Math.min(dt, 0.25); t > 0; t -= 1 / 60) { const h = Math.min(t, 1 / 60); fart += (-knuff * 260 - fart * 25) * h; knuff += fart * h; }      // korta steg: en bildruta som dröjer får inte kasta iväg kikaren
      if (Math.abs(knuff) < 1e-4 && Math.abs(fart) < 1e-3) knuff = fart = 0;
      let vx = 0, vy = 0; if (forra.x !== null && dt > 0) { vx = Math.atan2(Math.sin(vrid.x - forra.x), Math.cos(vrid.x - forra.x)) / dt; vy = (vrid.y - forra.y) / dt; } forra.x = vrid.x; forra.y = vrid.y;
      const k = 1 - Math.exp(-dt / 0.09), tak = v => Math.max(-0.10, Math.min(0.10, v)); oga.x += (tak(vx * 0.10) - oga.x) * k; oga.y += (tak(-vy * 0.10) - oga.y) * k;
    },
    // Ögat är på väg till kikaren (eller därifrån): bilden mörknar i några hundradelar. a = 0 ljust, 1 svart.
    mork(renderer, a) { svart.uniforms.uTat.value = Math.min(1, a); const auto = renderer.autoClear; renderer.autoClear = false; renderer.render(morkscen, kam); renderer.autoClear = auto; },
    // Ritar kikaren. m = helmatt(...), oppen 0–1 = hur långt den har öppnat sig, sol = solens riktning i bildens mått, kors = textur för ett annat hårkors än det vanliga, vridet = så långt vredet har vridits (bildpunkter), tryck 0–1 = hur långt skjutknappen är intryckt
    rita(renderer, m, { bredd, hojd, oppen = 1, sol = null, kors = null, pix = 2, vridet = 0, tryck = 0 }) {
      const o = 1 - Math.pow(1 - Math.min(1, oppen), 2); u.uStor.value.set(bredd, hojd); u.uMitt.value.set(m.x, hojd - m.y); u.uR.value = m.R * (1 + 0.10 * (1 - o) + 0.045 * Math.max(0, knuff)); u.uPix.value = pix; u.uOppen.value = o;
      u.uKnuff.value.set(knuff * 0.012, knuff * 0.055); u.uOga.value.set(oga.x, oga.y - 0.34 * Math.max(0, knuff) - 0.30 * (1 - o)); if (u.uOga.value.lengthSq() < 1e-4) u.uOga.value.set(0, 0);
      if (sol) u.uSol.value.copy(sol); u.uKlassisk.value = kors ? 0 : 1; u.uKors.value = kors || tom; u.uVred.value.set(m.vred.x, hojd - m.vred.y, m.vred.b / 2, m.vred.h / 2); u.uVrid.value = vridet; u.uEld.value.set(bredd - m.eld.hoger - m.eld.d / 2, m.eld.botten + m.eld.d / 2, m.eld.d / 2, tryck); renderer.render(scen, kam);
    }
  };
}
