// Panorama 12 – bildpackaren. Gör om bilderna till ASTC 4×4 medan banan laddas: ett format som telefonens grafikkrets läser direkt.
// En bild tar då en fjärdedel av minnet (8 bitar per bildpunkt i stället för 32), och grafikkretsen hinner läsa fler. Inget extra laddas ner.
// Varje ruta om 4×4 bildpunkter får två färger och 16 vikter i åtta steg. Rutor i en enda färg och helt genomskinliga rutor lagras som en färg.
// Finns inte stödet, eller går något fel, används den vanliga bilden.

// Allt som behövs för att packa ligger i den här funktionen: den skickas som text till arbetarna.
export function skapaPackare() {
  // ---- tal i steg som inte är jämna tvåpotenser: fem tretal på 8 bitar eller tre femtal på 7, enligt ASTC-beskrivningens tabeller ----
  const tritKod = new Uint8Array(243), kvintKod = new Uint8Array(125); for (let T = 255; T >= 0; T--) {
    let C, t0, t1, t2, t3, t4; if (((T >> 2) & 7) === 7) { C = ((T >> 5) & 7) << 2 | (T & 3); t4 = t3 = 2; } else { C = T & 31; if (((T >> 5) & 3) === 3) { t4 = 2; t3 = T >> 7 & 1; } else { t4 = T >> 7 & 1; t3 = T >> 5 & 3; } }
    if ((C & 3) === 3) { t2 = 2; t1 = C >> 4 & 1; t0 = (C >> 3 & 1) << 1 | ((C >> 2 & 1) & ~(C >> 3 & 1) & 1); } else if ((C >> 2 & 3) === 3) { t2 = 2; t1 = 2; t0 = C & 3; } else { t2 = C >> 4 & 1; t1 = C >> 2 & 3; t0 = (C >> 1 & 1) << 1 | ((C & 1) & ~(C >> 1 & 1) & 1); }
    if (t0 < 3 && t1 < 3 && t3 < 3) tritKod[t0 + 3 * t1 + 9 * t2 + 27 * t3 + 81 * t4] = T;
  }
  for (let T = 127; T >= 0; T--) {
    let q0, q1, q2; if ((T >> 1 & 3) === 3 && (T >> 5 & 3) === 0) { const a = T & 1; q2 = a << 2 | ((T >> 4 & 1) & ~a & 1) << 1 | ((T >> 3 & 1) & ~a & 1); q1 = q0 = 4; }
    else { let C; if ((T >> 1 & 3) === 3) { q2 = 4; C = (T >> 3 & 3) << 3 | (~(T >> 5) & 3) << 1 | (T & 1); } else { q2 = T >> 5 & 3; C = T & 31; } if ((C & 7) === 5) { q1 = 4; q0 = C >> 3 & 3; } else { q1 = C >> 3 & 3; q0 = C & 7; } }
    if (q0 < 5 && q1 < 5 && q2 < 5) kvintKod[q0 + 5 * q1 + 25 * q2] = T;
  }
  // ändfärgernas steg: antal, bitar, gånger och hur bitarna sprids ut
  const steg = (antal, bitar, C, B) => { const upp = new Uint8Array(antal), ner = new Uint8Array(256); for (let q = 0; q < antal; q++) { const m = q & (1 << bitar) - 1, A = m & 1 ? 511 : 0; let T = (q >> bitar) * C + B(m); T ^= A; upp[q] = (A & 128) | T >> 2; } for (let v = 0; v < 256; v++) { let b = 0, d = 999; for (let q = 0; q < antal; q++) { const e = Math.abs(upp[q] - v); if (e < d) { d = e; b = q; } } ner[v] = b; } return { upp, ner, bitar }; };
  const S48 = steg(48, 4, 22, m => (m >> 1) << 6 | m >> 1), S160 = steg(160, 5, 6, m => (m >> 1) << 5 | m >> 4), S192 = steg(192, 6, 5, m => (m >> 1) << 4 | m >> 5);
  const vikter = l => { const N = new Uint8Array(65); for (let i = 0; i < 65; i++) { let b = 0; for (let k = 1; k < l.length; k++) if (Math.abs(l[k] - i) < Math.abs(l[b] - i)) b = k; N[i] = b; } return { l, N }; }, V8 = vikter([0, 9, 18, 27, 37, 46, 55, 64]), V4 = vikter([0, 21, 43, 64]);
  // bitar i ett block: fyra 32-bitarstal
  const W = new Uint32Array(4); const satt = (pos, antal, v) => { const i = pos >> 5, s = pos & 31; W[i] |= v << s; if (s + antal > 32) W[i + 1] |= v >>> (32 - s); };
  const TB = [[0, 2], [2, 2], [4, 1], [5, 2], [7, 1]], KB = [[0, 3], [3, 2], [5, 2]], bas = new Int32Array(8);
  function heltal(S, antal, kvint) { let pos = 17; const G = kvint ? 3 : 5, kod = kvint ? kvintKod : tritKod, del = kvint ? KB : TB, m = kvint ? 5 : 3; for (let i = 0; i < antal; i++) bas[i] = S.ner[Q[(i >> 1) + (i & 1 ? 4 : 0)]];
    for (let d = 0; d < antal; d += G) { let T = 0, g = 1; const n = Math.min(G, antal - d); for (let i = 0; i < n; i++) { T += (bas[d + i] >> S.bitar) * g; g *= m; } T = kod[T]; for (let i = 0; i < n; i++) { satt(pos, S.bitar, bas[d + i] & (1 << S.bitar) - 1); pos += S.bitar; satt(pos, del[i][1], T >> del[i][0] & (1 << del[i][1]) - 1); pos += del[i][1]; } } }
  const BAK3 = [0, 4, 2, 6, 1, 5, 3, 7], BAK2 = [0, 2, 1, 3], wA = new Uint8Array(16), wB = new Uint8Array(16), wC = new Uint8Array(16), P = new Float64Array(64), PV = new Float64Array(16), Q = new Int32Array(8), Q1 = new Int32Array(8), CH = new Int32Array(4), M = new Float64Array(4), C = new Float64Array(16), a_ = new Float64Array(4), b_ = new Float64Array(4), E = new Float64Array(8);

  // Lägger en linje genom blockets färger i kanalerna CH[0..nk-1]: två ändfärger (Q) och en vikt per bildpunkt (w). S = ändfärgernas steg, null = alla 256.
  function linje(nk, V, S, w) {
    let sw = 0; for (let i = 0; i < 16; i++) sw += PV[i]; for (let k = 0; k < nk; k++) { let m = 0; const c = CH[k]; for (let i = 0; i < 16; i++) m += PV[i] * P[i * 4 + c]; M[k] = m / sw; }
    let mest = 0; for (let j = 0; j < nk; j++) for (let k = j; k < nk; k++) { let m = 0; const c = CH[j], d = CH[k]; for (let i = 0; i < 16; i++) m += PV[i] * (P[i * 4 + c] - M[j]) * (P[i * 4 + d] - M[k]); C[j * 4 + k] = C[k * 4 + j] = m; if (j === k && m > C[mest * 5]) mest = j; }
    for (let k = 0; k < nk; k++) a_[k] = C[mest * 4 + k]; for (let v = 0; v < (nk > 1 ? 4 : 1); v++) { let m = 0; for (let j = 0; j < nk; j++) { let q = 0; for (let k = 0; k < nk; k++) q += C[j * 4 + k] * a_[k]; b_[j] = q; if (Math.abs(q) > m) m = Math.abs(q); } if (m < 1e-9) break; for (let j = 0; j < nk; j++) a_[j] = b_[j] / m; }
    let l = 0; for (let k = 0; k < nk; k++) l += a_[k] * a_[k]; if (l < 1e-12) { for (let k = 0; k < nk; k++) a_[k] = 1; l = nk; } l = 1 / Math.sqrt(l); for (let k = 0; k < nk; k++) a_[k] *= l;
    let lo = 1e9, hi = -1e9; for (let i = 0; i < 16; i++) { if (PV[i] < 0.12) continue; let t = 0; for (let k = 0; k < nk; k++) t += (P[i * 4 + CH[k]] - M[k]) * a_[k]; if (t < lo) lo = t; if (t > hi) hi = t; } if (hi < lo) lo = hi = 0;
    for (let k = 0; k < nk; k++) { E[k] = M[k] + a_[k] * lo; E[k + 4] = M[k] + a_[k] * hi; }
    // vikterna, sedan de bästa ändfärgerna för just de vikterna (minsta kvadrat), och vikterna en gång till
    for (let varv = 0; ; varv++) {
      let dd = 0; for (let k = 0; k < nk; k++) { const c = CH[k]; for (let e = 0; e < 8; e += 4) { let v = Math.round(E[k + e]); v = v < 0 ? 0 : v > 255 ? 255 : v; Q[c + e] = S ? S.upp[S.ner[v]] : v; } const d = Q[c + 4] - Q[c]; dd += d * d; }
      const inv = dd > 0 ? 64 / dd : 0; for (let i = 0; i < 16; i++) { let t = 0; for (let k = 0; k < nk; k++) { const c = CH[k]; t += (P[i * 4 + c] - Q[c]) * (Q[c + 4] - Q[c]); } t *= inv; w[i] = V.N[(t < 0 ? 0 : t > 64 ? 64 : t) + 0.5 | 0]; }
      if (varv || !dd) break; let aa = 0, ab = 0, bb = 0; for (let i = 0; i < 16; i++) { const v = V.l[w[i]] / 64, u = 1 - v, p = PV[i]; aa += p * u * u; ab += p * u * v; bb += p * v * v; } const det = aa * bb - ab * ab; if (det < 1e-6) break;
      for (let k = 0; k < nk; k++) { let p = 0, r = 0; const c = CH[k]; for (let i = 0; i < 16; i++) { const v = V.l[w[i]] / 64, q = PV[i] * P[i * 4 + c]; p += (1 - v) * q; r += v * q; } E[k] = (bb * p - ab * r) / det; E[k + 4] = (aa * r - ab * p) / det; }
    }
  }
  // felet i blocket: färgen räknas efter hur mycket bildpunkten syns. c2 = kanalen som har egna vikter
  function felet(n, V, c2) { let e = 0; for (let i = 0; i < 16; i++) for (let c = 0; c < n; c++) { const v = V.l[(c === c2 ? wB : wA)[i]], d = (Q[c] * (64 - v) + Q[c + 4] * v) / 64 - P[i * 4 + c]; e += d * d * (c < 3 ? PV[i] : 1); } return e; }

  // px = RGBA, w och h i bildpunkter (kanten upprepas om de inte går jämnt upp). alfa: bilden har genomskinliga delar.
  function packa(px, w, h, alfa) {
    const bw = Math.max(1, Math.ceil(w / 4)), bh = Math.max(1, Math.ceil(h / 4)), ut = new Uint8Array(bw * bh * 16), ut32 = new Uint32Array(ut.buffer), spann = [0, 0, 0]; let o = 0;
    for (let by = 0; by < bh; by++) for (let bx = 0; bx < bw; bx++, o += 4) {
      let r0 = 255, r1 = 0, g0 = 255, g1 = 0, b0 = 255, b1 = 0, a0 = 255, a1 = 0, sr = 0, sg = 0, sb = 0, sa = 0, k = 0;
      for (let y = 0; y < 4; y++) { const yy = Math.min(h - 1, by * 4 + y) * w; for (let x = 0; x < 4; x++, k += 4) {
        const i = (yy + Math.min(w - 1, bx * 4 + x)) * 4, r = px[i], g = px[i + 1], b = px[i + 2], a = alfa ? px[i + 3] : 255; P[k] = r; P[k + 1] = g; P[k + 2] = b; P[k + 3] = a; sr += r; sg += g; sb += b; sa += a;
        if (r < r0) r0 = r; if (r > r1) r1 = r; if (g < g0) g0 = g; if (g > g1) g1 = g; if (b < b0) b0 = b; if (b > b1) b1 = b; if (a < a0) a0 = a; if (a > a1) a1 = a; } }
      W[0] = W[1] = W[2] = W[3] = 0;
      if ((r1 === r0 && g1 === g0 && b1 === b0 && a1 === a0) || a1 === 0) {      // en färg
        const R = (sr + 8) >> 4, G = (sg + 8) >> 4, B = (sb + 8) >> 4, A = (sa + 8) >> 4; ut32[o] = 0xfffffdfc; ut32[o + 1] = 0xffffffff; ut32[o + 2] = (R | R << 8 | G << 16 | G << 24) >>> 0; ut32[o + 3] = (B | B << 8 | A << 16 | A << 24) >>> 0; continue;
      }
      // Ett: alla kanaler på samma linje, åtta steg. Två: en kanal för sig (genomskinligheten, eller den som passade sämst), fyra steg var. Det som ligger närmast vinner.
      const n = a0 < 255 ? 4 : 3; for (let i = 0; i < 16; i++) PV[i] = 1; for (let c = 0; c < 4; c++) CH[c] = c; linje(n, V8, n === 4 ? S192 : null, wA); if (n === 4) for (let i = 0; i < 16; i++) PV[i] = Math.max(0.02, P[i * 4 + 3] / 255);
      let e1 = felet(n, V8, -1), c2 = -1; if (e1 > (n === 4 ? 40 : 900)) {
        for (let i = 0; i < 8; i++) Q1[i] = Q[i]; wC.set(wA); let egen = 3;
        if (n === 3) { let varst = -1; for (let c = 0; c < 3; c++) { let e = 0; for (let i = 0; i < 16; i++) { const v = V8.l[wA[i]], d = (Q[c] * (64 - v) + Q[c + 4] * v) / 64 - P[i * 4 + c]; e += d * d; } if (e > varst) { varst = e; egen = c; } } }
        const S = n === 4 ? S48 : S160; let m = 0; for (let c = 0; c < 3; c++) if (c !== egen) CH[m++] = c; linje(m, V4, S, wA); for (let i = 0; i < 16 && n === 4; i++) PV[i] = 1; CH[0] = egen; linje(1, V4, S, wB); if (n === 4) for (let i = 0; i < 16; i++) PV[i] = Math.max(0.02, P[i * 4 + 3] / 255);
        if (felet(n, V4, egen) < e1) c2 = egen; else { for (let i = 0; i < 8; i++) Q[i] = Q1[i]; wA.set(wC); }
      }
      const H = c2 < 0 ? 7 : 3; if (Q[4] + Q[5] + Q[6] < Q[0] + Q[1] + Q[2]) { for (let c = 0; c < 4; c++) { const t = Q[c]; Q[c] = Q[c + 4]; Q[c + 4] = t; } for (let j = 0; j < 16; j++) { wA[j] = H - wA[j]; wB[j] = H - wB[j]; } }      // den ljusare färgen sist, annars läses blocket på ett annat sätt
      satt(0, 11, c2 < 0 ? 83 : 1090); satt(13, 4, n === 4 ? 12 : 8);
      if (c2 < 0) { if (n === 3) for (let c = 0; c < 3; c++) { satt(17 + c * 16, 8, Q[c]); satt(25 + c * 16, 8, Q[c + 4]); } else heltal(S192, 8, false); for (let j = 0; j < 16; j++) satt(125 - j * 3, 3, BAK3[wA[j]]); }      // vikterna ligger bakvänt från blockets slut
      else { if (n === 3) heltal(S160, 6, true); else heltal(S48, 8, false); satt(62, 2, c2); for (let j = 0; j < 16; j++) { satt(126 - j * 4, 2, BAK2[wA[j]]); satt(124 - j * 4, 2, BAK2[wB[j]]); } }
      ut32[o] = W[0]; ut32[o + 1] = W[1]; ut32[o + 2] = W[2]; ut32[o + 3] = W[3];
    }
    return ut;
  }
  // Mindre kopior för avstånd: medelvärdet av fyra bildpunkter, färgen räknad som ljus.
  const LJUS = new Float32Array(256), SRGB = new Uint8Array(4097); for (let i = 0; i < 256; i++) { const c = i / 255; LJUS[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); } for (let i = 0; i <= 4096; i++) { const c = i / 4096; SRGB[i] = Math.round(255 * (c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055)); }
  function halv(px, w, h, farg) {
    const W2 = Math.max(1, w >> 1), H2 = Math.max(1, h >> 1), u = new Uint8Array(W2 * H2 * 4), dx = w > 1 ? 4 : 0, dy = h > 1 ? w * 4 : 0; let o = 0;
    for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++, o += 4) { const i = (y * 2 * w * (h > 1 ? 1 : 0) + x * 2 * (w > 1 ? 1 : 0)) * 4;
      const A = px[i + 3], B = px[i + 3 + dx], D = px[i + 3 + dy], F = px[i + 3 + dx + dy], S = A + B + D + F, vag = farg && S > 0 && S < 1020;      // vid en kant räknas färgen efter hur mycket som syns: annars mörknar bladens kanter på håll
      for (let c = 0; c < 4; c++) { const a = px[i + c], b = px[i + c + dx], d = px[i + c + dy], e = px[i + c + dx + dy]; u[o + c] = !farg || c === 3 ? (a + b + d + e + 2) >> 2 : SRGB[((vag ? (LJUS[a] * A + LJUS[b] * B + LJUS[d] * D + LJUS[e] * F) / S * 4 : LJUS[a] + LJUS[b] + LJUS[d] + LJUS[e]) * 1024 + 0.5) | 0]; } }
    return { px: u, w: W2, h: H2 };
  }
  // hela bilden: alla storlekar ner till en bildpunkt. enkel = bara den största (himlen läses aldrig i mindre storlek)
  function bild(px, w, h, farg, enkel) { let alfa = false; for (let i = 3; i < px.length; i += 4) if (px[i] < 255) { alfa = true; break; } const ut = []; let n = { px, w, h }; for (;;) { ut.push({ data: packa(n.px, n.w, n.h, alfa), width: n.w, height: n.h }); if (enkel || (n.w === 1 && n.h === 1)) break; n = halv(n.px, n.w, n.h, farg); } return ut; }
  return { packa, halv, bild };
}

const PLATSER = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap', 'alphaMap', 'bumpMap', 'specularColorMap'];
// Ger null om telefonen inte klarar formatet. gor(textur) ger en packad textur med samma inställningar, eller samma textur tillbaka om det inte gick.
// ---- Självprov: några små rutor packas, telefonens grafikkrets får läsa dem och färgerna jämförs med originalet. Stämmer de inte används de vanliga bilderna ----
const PB = 16, PH = 8, FARGER = [[200, 40, 30], [40, 180, 60], [30, 60, 210], [128, 128, 128]];
export function provbild() { const px = new Uint8Array(PB * PH * 4); for (let y = 0; y < PH; y++) for (let x = 0; x < PB; x++) { const k = x / (PB - 1), c = x < 8 ? FARGER[(y >> 2) * 2 + (x >> 2)] : [60 + 130 * k, 50 + 120 * k, 40 + 90 * k]; px.set([c[0], c[1], c[2], 255], (y * PB + x) * 4); } return px; }
export function stammer(fore, efter, linjar) {
  if (!efter || efter.length !== fore.length) return false; for (let i = 0; i < fore.length; i++) { let v = fore[i]; if (linjar && (i & 3) !== 3) { v /= 255; v = 255 * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); } if (Math.abs(v - efter[i]) > 14) return false; } return true;
}
function provaKretsen(gl, renderer) {
  const px = provbild(), P = skapaPackare(), slang = []; let bra = true; try {
    const del = (typ, text) => { const s = gl.createShader(typ); gl.shaderSource(s, '#version 300 es\nprecision highp float; precision highp sampler2D;\n' + text); gl.compileShader(s); slang.push(() => gl.deleteShader(s)); return s; }, prog = gl.createProgram(); slang.push(() => gl.deleteProgram(prog));
    gl.attachShader(prog, del(gl.VERTEX_SHADER, 'void main() { vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); gl_Position = vec4(p * 2. - 1., 0., 1.); }')); gl.attachShader(prog, del(gl.FRAGMENT_SHADER, 'uniform sampler2D bild; out vec4 ut; void main() { ut = texelFetch(bild, ivec2(gl_FragCoord.xy), 0); }')); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    const yta = () => { const t = gl.createTexture(); slang.push(() => gl.deleteTexture(t)); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, gl.NEAREST); return t; };
    const mal = yta(), ram = gl.createFramebuffer(); slang.push(() => gl.deleteFramebuffer(ram)); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, PB, PH); gl.bindFramebuffer(gl.FRAMEBUFFER, ram); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, mal, 0); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) return false;
    for (const k of [gl.CULL_FACE, gl.BLEND, gl.SCISSOR_TEST, gl.STENCIL_TEST, gl.DEPTH_TEST]) gl.disable(k); gl.colorMask(true, true, true, true); gl.viewport(0, 0, PB, PH); gl.useProgram(prog); gl.bindVertexArray(null); gl.uniform1i(gl.getUniformLocation(prog, 'bild'), 0);
    for (const [format, farg] of [[0x93B0, false], [0x93D0, true]]) {      // vanlig yta och färgbild, på samma sätt som spelet laddar dem
      const block = P.packa(px, PB, PH, false); yta(); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texStorage2D(gl.TEXTURE_2D, 1, format, PB, PH); gl.compressedTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, PB, PH, format, block);
      gl.drawArrays(gl.TRIANGLES, 0, 3); const ut = new Uint8Array(PB * PH * 4); gl.readPixels(0, 0, PB, PH, gl.RGBA, gl.UNSIGNED_BYTE, ut); if (!stammer(px, ut, farg)) bra = false;
    }
    if (gl.getError()) bra = false;
  } catch (e) { bra = false; } finally { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, null); gl.useProgram(null); for (const f of slang) f(); renderer.resetState(); } return bra;
}

export function skapaBildpack(THREE, renderer, { antal = 3, minst = 16384, tid = 20000, langst = 20000, prov = provaKretsen } = {}) {
  let gl = null; try { gl = renderer.getContext(); if (!gl.texStorage2D || !gl.getExtension('WEBGL_compressed_texture_astc') || !prov(gl, renderer)) return null; } catch (e) { return null; }
  const stat = { bilder: 0, fore: 0, efter: 0, ms: 0, fel: 0, arbete: 0, over: 0 }, kallor = new WeakMap(), vantar = new Map(), ko = []; let lag = [], nr = 0, egen = null, utanLag = false, ute = 0, igang = 0, fran = 0;
  // högst så många bilder är upplästa samtidigt: annars hade laddningens minnestopp blivit högre än det som sparas
  const plats = () => ute <= antal ? (ute++, null) : new Promise(r => ko.push(r)), lamna = () => { const r = ko.shift(); if (r) r(); else ute--; };
  const direkt = (px, w, h, farg, enkel) => (egen = egen || skapaPackare()).bild(px, w, h, farg, enkel);
  // Arbetarna är små trådar vid sidan av spelet. De får packarens egen text, så inget extra behöver hämtas.
  function lagen() {
    if (lag.length || utanLag) return lag; let adr; try {
      adr = URL.createObjectURL(new Blob([`const P = (${skapaPackare.toString()})(); onmessage = e => { const d = e.data; try { const u = P.bild(d.px, d.w, d.h, d.farg, d.enkel); postMessage({ id: d.id, u }, u.map(n => n.data.buffer)); } catch (f) { postMessage({ id: d.id, fel: String(f) }); } };`], { type: 'text/javascript' }));
      const n = Math.max(2, Math.min(antal, (navigator.hardwareConcurrency || 4) - 1));      // telefonen uppger ofta färre kärnor än den har
       for (let i = 0; i < n; i++) { const w = new Worker(adr); w.ute = 0; w.onmessage = e => { const v = vantar.get(e.data.id); if (v) v(e.data.u || null); }; w.onerror = () => { utanLag = true; for (const v of [...vantar.values()]) v(null); }; lag.push(w); } setTimeout(() => URL.revokeObjectURL(adr), 60000);
    } catch (e) {
      utanLag = true; for (const w of lag) w.terminate(); lag = [];
      if (adr) URL.revokeObjectURL(adr);
    } return lag;
  }
  function kor(px, w, h, farg, enkel) {
    const l = lagen(); if (!l.length) return Promise.resolve(direkt(px, w, h, farg, enkel)); const a = l.reduce((b, x) => x.ute < b.ute ? x : b), id = ++nr; a.ute++;
    return new Promise(ok => { const slut = u => { clearTimeout(t); vantar.delete(id); a.ute--; ok(u); }, t = setTimeout(() => slut(null), tid); vantar.set(id, slut); a.postMessage({ id, px, w, h, farg, enkel }, [px.buffer]); });
  }
  // Läser bildens egna värden. En vanlig rityta (2D) hade gjort de genomskinliga delarna svarta.
  function las(bild, vand) {
    const w = bild.width, h = bild.height, px = new Uint8Array(w * h * 4); while (gl.getError()) { /* töm gamla fel */ }
    const t = gl.createTexture(); let f, bra;
    try {
      f = gl.createFramebuffer();
      gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, !!vand); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, bild); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      bra = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; if (bra) { gl.pixelStorei(gl.PACK_ALIGNMENT, 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); }
    } finally {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); if (f) gl.deleteFramebuffer(f);
      gl.bindTexture(gl.TEXTURE_2D, null); gl.deleteTexture(t);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); renderer.resetState();
    }
    return bra && !gl.getError() ? px : null;
  }
  const duger = t => { const b = t && t.image; return !!b && t.isTexture && !t.isCompressedTexture && !t.isDataTexture && !t.isVideoTexture && !t.isRenderTargetTexture && !t.isCanvasTexture && ((typeof HTMLImageElement !== 'undefined' && b instanceof HTMLImageElement && b.complete && b.naturalWidth > 0) || (typeof ImageBitmap !== 'undefined' && b instanceof ImageBitmap)) && b.width * b.height >= minst && t.minFilter !== THREE.LinearFilter && t.minFilter !== THREE.NearestFilter; };
  async function packa(t, farg, enkel) {
    await plats(); const t0 = performance.now(), { width: w, height: h } = t.image; if (!igang++) fran = t0; try {
      if (stat.arbete + t0 - fran > langst) { stat.over++; return null; }      // en långsam telefon: resten av bilderna används som de är, så att laddningen inte drar ut på tiden
      const px = las(t.image, t.flipY); if (!px) throw new Error('bilden gick inte att läsa'); let n = await kor(px, w, h, farg, enkel); if (!n) { const igen = las(t.image, t.flipY); if (!igen) throw new Error('bilden gick inte att läsa'); n = direkt(igen, w, h, farg, enkel); }
      const u = new THREE.CompressedTexture(n, w, h, THREE.RGBA_ASTC_4x4_Format, THREE.UnsignedByteType); stat.bilder++; stat.fore += w * h * (enkel ? 4 : 16 / 3); stat.efter += n.reduce((s, x) => s + x.data.length, 0); return u;
    } catch (e) { stat.fel++; console.warn('bildpack', t.name, e); return null; } finally { lamna(); const nu = performance.now(); stat.ms += nu - t0; if (!--igang) stat.arbete += nu - fran; }
  }
  // Ställ in flipY, colorSpace och upprepning på bilden innan den packas. enkel: se bild() ovan.
  async function gor(t, { enkel = false } = {}) {
    if (!duger(t)) return t; const farg = t.colorSpace === THREE.SRGBColorSpace, nyckel = (t.flipY ? 1 : 0) + (farg ? 2 : 0) + (enkel ? 4 : 0); let k = kallor.get(t.source); if (!k) kallor.set(t.source, k = []); const bas = await (k[nyckel] = k[nyckel] || packa(t, farg, enkel)); if (!bas) return t;
    const u = bas.clone(); u.name = t.name; u.mapping = t.mapping; u.channel = t.channel; u.wrapS = t.wrapS; u.wrapT = t.wrapT; u.magFilter = t.magFilter; u.minFilter = t.minFilter; u.anisotropy = t.anisotropy; u.colorSpace = t.colorSpace; u.offset.copy(t.offset); u.repeat.copy(t.repeat); u.center.copy(t.center); u.rotation = t.rotation; u.matrixAutoUpdate = t.matrixAutoUpdate; u.matrix.copy(t.matrix); u.userData = { ...t.userData }; u.needsUpdate = true; return u;
  }
  // Allt som redan sitter på något i scenen: soldater, vapen, händer, husen. Körs sist i laddningen, när ingen läser ur bilderna längre.
  async function scenen(rot) {
    const mat = new Set(); rot.traverse(o => { if (o.material) for (const m of [].concat(o.material)) if (m) mat.add(m); }); const par = new Map(); for (const m of mat) for (const p of PLATSER) if (duger(m[p])) par.set(m[p], null);
    await Promise.all([...par.keys()].map(async t => { par.set(t, await gor(t)); })); for (const m of mat) for (const p of PLATSER) { const n = m[p] && par.get(m[p]); if (n && n !== m[p]) m[p] = n; } for (const [t, n] of par) if (n && n !== t) t.dispose(); return stat;
  }
  return { gor, scenen, stat, stang() { for (const w of lag) w.terminate(); lag = []; egen = null; } };
}
