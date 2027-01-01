// Panorama 12 – lugnt rinnande å på banor med bana.ett.flod = [z från, z till]. Vattnet speglar den riktiga himlen och strandbrinken på andra sidan, blir genomskinligt
// vid kanten så att leran syns, och drar sakta åt ett håll, fortast i mitten. Inga extra bilder: krusningarna räknas i grafikkortet. Ett anrop, runt 7 000 trianglar.
import { HIMMELFOTO } from './himmel.js';
export const FLOD = { steg: 0.75, tvars: 12, utanfor: 0.9, langst: 34, vaxt: 0.7, fart: 0.34 };
// Mittlinje och bredd ur markens höjder. hojd(x, z) = marken utan bro. Ger [{ x, z, halv }] med ett steg mellan punkterna, mjukt utjämnat.
export function flodlinje(hojd, { x0, x1, z0, z1, niva = 0 }, steg = FLOD.steg) {
  const P = []; let forra = null; for (let x = x0; x <= x1 + 1e-6; x += steg) { let a = null, b = null, bast = null; for (let z = z0; z <= z1; z += 0.25) { const vat = hojd(x, z) < niva; if (vat && a === null) a = z; if (vat) b = z; if ((!vat || z + 0.25 > z1) && a !== null) { const m = (a + b) / 2, k = Math.abs(m - (forra ?? m)) - (b - a); if (!bast || k < bast.k) bast = { z: m, halv: (b - a) / 2, k }; a = null; } } if (bast) forra = bast.z; P.push({ x, z: bast ? bast.z : forra ?? (z0 + z1) / 2, halv: bast ? bast.halv : 0 }); }
  const jamn = (f, n) => P.map((_, i) => { let s = 0, v = 0; for (let k = -n; k <= n; k++) { const q = P[Math.max(0, Math.min(P.length - 1, i + k))], w = n + 1 - Math.abs(k); s += q[f] * w; v += w; } return s / v; }), Z = jamn('z', 5), H = jamn('halv', 2);
  return P.map((p, i) => ({ x: p.x, z: Z[i], halv: Math.max(H[i], p.halv) + Math.abs(Z[i] - p.z) }));
}
// Hur högt strandbrinken med sin växtlighet står över vattnet, sett från en punkt: tangens för vinkeln. Till speglingen.
export function brinkhojd(hojd, x, z, dx, dz, niva = 0) { let t = 0; for (let d = 1; d <= FLOD.langst; d += d < 8 ? 0.75 : 2.5) { const h = hojd(x + dx * d, z + dz * d) - niva; if (h > 0.02) t = Math.max(t, (h + FLOD.vaxt) / d); } return Math.min(2, t); }
// Vassen vid stränderna, till speglingen: hur högt den når över vattnet på var sida, i lika långa steg längs ån. Ger RGBA-bytes (röd = sidan mot −z, grön = andra sidan, 255 = VASS.hogst meter).
// ruggar = [{ x, z, topp, halv }]: topp = meter över vattnet, halv = halva bredden.
export const VASS = { hogst: 3, bild: 512, ut: 2.5, matt: { gles: [1.38, 0.6], mellan: [1.7, 1], stor: [2.2, 1.75] } };      // matt: höjd och halv bredd i modellerna vass/vassbuske_*
export const vassruggar = (placering, niva = 0) => placering.filter(p => /^vass\/vassbuske_/.test(p.modell)).map(p => { const m = VASS.matt[p.modell.slice(15)] || VASS.matt.gles, k = p.skala || 1; return { x: p.x, z: p.z, topp: (p.y || 0) + m[0] * k - niva, halv: m[1] * k }; });
export function vassrad(P, ruggar) {
  const L = [0], H = [new Float32Array(P.length), new Float32Array(P.length)], ut = new Uint8Array(VASS.bild * 4); P.forEach((p, i) => { if (i) L.push(L[i - 1] + Math.hypot(p.x - P[i - 1].x, p.z - P[i - 1].z)); });
  for (const r of ruggar) { const i = Math.round((r.x - P[0].x) / FLOD.steg), p = P[i]; if (!p || !p.halv || Math.abs(Math.abs(r.z - p.z) - p.halv) > VASS.ut) continue; const h = H[r.z < p.z ? 0 : 1], n = Math.ceil(r.halv / FLOD.steg) + 1;
    for (let k = Math.max(0, i - n); k <= Math.min(P.length - 1, i + n); k++) { const d = Math.abs(P[k].x - r.x) / (r.halv + 0.3); if (d < 1) h[k] = Math.max(h[k], r.topp * (1 - 0.45 * d * d)); } }
  const langd = L[L.length - 1]; for (let k = 0, i = 0; k < VASS.bild; k++) { const s = k / (VASS.bild - 1) * langd; while (i < P.length - 2 && L[i + 1] < s) i++; const t = Math.max(0, Math.min(1, (s - L[i]) / (L[i + 1] - L[i]))); for (const j of [0, 1]) ut[k * 4 + j] = Math.round(Math.max(0, Math.min(1, (H[j][i] * (1 - t) + H[j][i + 1] * t) / VASS.hogst)) * 255); ut[k * 4 + 3] = 255; }
  return { data: ut, langd };
}
export function skapaFlod(THREE, { hojd, omr, niva = 0, himmel, bro = null, vass = [] }) {
  const P = flodlinje(hojd, { ...omr, niva }), nv = FLOD.tvars, pos = [], a = [], b = [], uv = [], idx = [], sol = himmel.solRiktning; let s = 0;
  P.forEach((p, i) => {
    const q0 = P[Math.max(0, i - 1)], q1 = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(q1.x - q0.x, q1.z - q0.z), tx = (q1.x - q0.x) / l, tz = (q1.z - q0.z) / l, nx = tz, nz = -tx; if (i) s += Math.hypot(p.x - P[i - 1].x, p.z - P[i - 1].z);      // n pekar åt −z
    const hn = brinkhojd(hojd, p.x, p.z, nx, nz, niva), hs = brinkhojd(hojd, p.x, p.z, -nx, -nz, niva), br = p.halv + FLOD.utanfor;
    for (let j = 0; j <= nv; j++) { const u = (j / nv * 2 - 1) * br, x = p.x + nx * u, z = p.z + nz * u; let skugga = 0; if (bro) { const dx = x - bro.x, dz = z - bro.z, c = Math.cos(bro.rot), sn = Math.sin(bro.rot), k = Math.abs(dx * c - dz * sn) - bro.bx; skugga = Math.max(0, Math.min(1, 1 - k / 0.8)); }
      pos.push(x, niva, z); a.push(u, s, niva - hojd(x, z), Math.max(0.5, p.halv)); b.push(hn, hs, Math.atan2(nx, -nz), skugga); uv.push(x, z); if (i && j) { const k = i * (nv + 1) + j; idx.push(k - nv - 2, k - 1, k, k - nv - 2, k, k - nv - 1); } }
  });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('dA', new THREE.Float32BufferAttribute(a, 4)); geo.setAttribute('dB', new THREE.Float32BufferAttribute(b, 4)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeBoundingSphere();
  { const n = new THREE.Vector3(), g = [0, 1, 2].map(k => new THREE.Vector3().fromBufferAttribute(geo.attributes.position, idx[k])); n.crossVectors(g[1].sub(g[0]), g[2].sub(g[0])); if (n.y < 0) { for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]]; geo.setIndex(idx); } }
  const H = himmel.mat.uniforms, U = { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uFoto: H.uFoto, uTon: H.uTon, uFotoK: H.uFotoK, uHar: H.uHar, uSol: H.uSol, uTid: H.uTid, uHorisont: H.uHorisont, uZenit: H.uZenit };
  const rad = vassrad(P, vass), vassbild = new THREE.DataTexture(rad.data, VASS.bild, 1, THREE.RGBAFormat); vassbild.minFilter = vassbild.magFilter = THREE.LinearFilter; vassbild.needsUpdate = true; U.uVass = { value: vassbild }; U.uVassL = { value: rad.langd };
  const mat = new THREE.ShaderMaterial({ name: 'husbro_vatten', uniforms: U, fog: true, transparent: true, premultipliedAlpha: true, depthWrite: true,
    vertexShader: `
      attribute vec4 dA, dB; varying vec4 vA, vB; varying vec3 vW;
      #include <fog_pars_vertex>
      void main() { vA = dA; vB = dB; vec4 w = modelMatrix * vec4( position, 1.0 ); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `
      precision highp float; varying vec4 vA, vB; varying vec3 vW; uniform vec4 uFotoK; ${HIMMELFOTO} uniform float uHar, uTid; uniform vec3 uSol, uHorisont, uZenit; uniform sampler2D uVass; uniform float uVassL;
      #include <fog_pars_fragment>
      float h2( vec2 p ) { p = fract( p * vec2( 0.1031, 0.1030 ) ); p += dot( p, p.yx + 33.33 ); return fract( ( p.x + p.y ) * p.x * 7.13 ); }
      vec3 bd( vec2 p ) { vec2 i = floor( p ), f = p - i, u = f * f * ( 3.0 - 2.0 * f ), d = 6.0 * f * ( 1.0 - f ); float a = h2( i ), b = h2( i + vec2( 1.0, 0.0 ) ), c = h2( i + vec2( 0.0, 1.0 ) ), e = h2( i + 1.0 ), k = a - b - c + e;
        return vec3( a + ( b - a ) * u.x + ( c - a ) * u.y + k * u.x * u.y, d * vec2( b - a + k * u.y, c - a + k * u.x ) ); }
      vec3 himlen( vec3 r ) { float y = max( r.y, 0.004 ), sd = max( dot( r, uSol ), 0.0 ); vec3 c = mix( uHorisont, uZenit, pow( min( y, 1.0 ), 0.48 ) );
        if ( uHar > 0.5 ) { float a = atan( r.x * uSol.z - r.z * uSol.x, r.x * uSol.x + r.z * uSol.z ) / 6.2831853; vec3 f = himmelfoto( vec2( 0.5 + a + 0.012 * sin( uTid * 0.0045 ), clamp( asin( min( y, 1.0 ) ) / 1.5707963, 0.002, 0.998 ) ) );
          f = f * f * 4.0 * uFotoK.rgb; f = mix( vec3( dot( f, vec3( 0.3, 0.59, 0.11 ) ) ), f, 0.8 ); f = mix( f, uHorisont, 0.12 ); f /= 1.0 + 0.32 * max( 0.0, max( f.r, f.g ) - 0.75 ); c = mix( c, f, smoothstep( 0.0, uFotoK.a, y ) * ( 1.0 - 0.85 * smoothstep( 0.90, 0.99, y ) ) ); }
        return min( c, vec3( 1.15 ) ); }
      // krusningar som drar med strömmen: två förskjutna varv tonas i varandra, så att mitten kan gå fortare än kanten utan att mönstret dras ut
      vec2 krus( vec2 p, float v, float skala, float fas ) { float t = uTid * 0.16 + fas, f1 = fract( t ), f2 = fract( t + 0.5 ); vec2 a = bd( ( p - vec2( 0.0, v * ( f1 - 0.5 ) * 6.25 ) ) * skala + floor( t ) * 17.3 ).yz, b = bd( ( p - vec2( 0.0, v * ( f2 - 0.5 ) * 6.25 ) ) * skala + floor( t + 0.5 ) * 17.3 + 5.7 ).yz; return mix( b, a, 1.0 - abs( f1 * 2.0 - 1.0 ) ); }
      void main() {
        float kant = vA.z + ( bd( vW.xz * 2.3 ).x - 0.5 ) * 0.05; if ( kant < 0.0 ) discard;
        float djup = max( 0.0, vA.z ), avs = length( vViewPositionW( ) ), mitt = 1.0 - min( 1.0, vA.x * vA.x / ( vA.w * vA.w ) ), v = ${FLOD.fart.toFixed(2)} * ( 0.18 + 0.82 * mitt ) ; vec2 p = vA.xy;
        float fp = max( length( dFdx( vW.xz ) ), length( dFdy( vW.xz ) ) ), lugn = 0.30 + 0.85 * smoothstep( 0.30, 0.72, bd( p * vec2( 0.34, 0.085 ) - vec2( 0.0, uTid * 0.02 ) ).x );
        vec2 g = krus( p * vec2( 1.0, 0.55 ), v, 1.15, 0.0 ) * 0.030 * ( 1.0 - smoothstep( 0.35, 1.2, fp ) ) + krus( p * vec2( 1.0, 0.7 ), v, 3.7, 0.37 ) * 0.022 * lugn * ( 1.0 - smoothstep( 0.10, 0.36, fp ) ) + krus( p, v, 11.0, 0.71 ) * 0.012 * lugn * ( 1.0 - smoothstep( 0.03, 0.12, fp ) );
        vec2 n = vec2( sin( vB.z ), - cos( vB.z ) ), l = vec2( - n.y, n.x ), q = n * g.x + l * g.y; vec3 V = normalize( cameraPosition - vW ), N = normalize( vec3( - q.x, 1.0, - q.y ) ), R = reflect( - V, N ); R.y = abs( R.y );
        float fres = 0.03 + 0.97 * pow( 1.0 - clamp( dot( N, V ), 0.0, 1.0 ), 4.6 ), hl = max( length( R.xz ), 0.001 ), el = R.y / hl; vec2 rd = R.xz / hl; float tv = dot( rd, n ), stranden = max( 0.15, vA.w - sign( tv ) * vA.x ) / max( 0.12, abs( tv ) ), langs = vA.y + dot( rd, l ) * stranden;
        float hb = mix( 0.05, tv > 0.0 ? vB.x : vB.y, smoothstep( 0.02, 0.6, abs( tv ) ) ) * ( 0.62 + 0.55 * bd( vec2( langs * 0.55, 3.0 ) ).x + 0.38 * bd( vec2( langs * 2.1, 9.0 ) ).x );
        float strand = 1.0 - smoothstep( hb * 0.86, hb * 1.12 + 0.015, el ), solad = 0.45 + 0.55 * smoothstep( -0.5, 0.6, - tv * dot( n, normalize( uSol.xz ) ) * 1.0 );
        vec3 brink = mix( vec3( 0.060, 0.056, 0.034 ), mix( vec3( 0.135, 0.155, 0.064 ), vec3( 0.270, 0.262, 0.130 ), bd( vec2( langs * 1.3, el * 14.0 ) ).x ), smoothstep( 0.0, 0.55, el / max( hb, 0.02 ) ) ) * solad;
        // vassen speglad: strålen från vattnet träffar stranden vid langs, y meter upp. Strån med ojämn topp, mörkare nedåt
        vec4 vt = texture2D( uVass, vec2( langs / uVassL, 0.5 ) ); float vh = ${VASS.hogst.toFixed(1)} * ( tv > 0.0 ? vt.r : vt.g ), y = el * stranden, fl = length( vec2( dFdx( langs ), dFdy( langs ) ) );
        float topp = vh * ( 0.62 + 0.56 * bd( vec2( langs * 2.7, 5.0 ) ).x ), stra = mix( bd( vec2( langs * 8.0, y * 0.5 ) ).x, 0.5, smoothstep( 0.06, 0.3, fl ) ), uppat = y / max( topp, 0.05 );
        float ror = smoothstep( 0.15, 0.6, vh ) * ( 1.0 - smoothstep( 0.80, 1.06, uppat ) ) * mix( 1.0, smoothstep( 0.18, 0.55, stra ), smoothstep( 0.35, 1.0, uppat ) );
        vec3 rorf = mix( vec3( 0.060, 0.062, 0.026 ), mix( vec3( 0.170, 0.165, 0.066 ), vec3( 0.500, 0.400, 0.200 ), smoothstep( 0.22, 0.78, stra ) ), smoothstep( 0.0, 0.62, uppat ) ) * solad;
        vec3 speg = mix( mix( himlen( normalize( R ) ), brink, strand ), rorf, ror * 0.94 ) * ( 1.0 - 0.72 * vB.w );
        vec3 kropp = mix( vec3( 0.075, 0.066, 0.036 ), vec3( 0.022, 0.030, 0.018 ), smoothstep( 0.05, 0.5, djup ) ) * ( 1.0 - 0.6 * vB.w ); float tat = 1.0 - exp( - djup * 6.5 ), synl = smoothstep( 0.0, 0.05, kant );
        float al = ( fres + ( 1.0 - fres ) * tat ) * synl; vec3 col = ( speg * fres + kropp * ( 1.0 - fres ) * tat ) / max( fres + ( 1.0 - fres ) * tat, 0.001 );
        gl_FragColor = vec4( col, 1.0 );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
        gl_FragColor = vec4( gl_FragColor.rgb * al, al );
      }`.replace('length( vViewPositionW( ) )', 'distance( cameraPosition, vW )') });
  const yta = new THREE.Mesh(geo, mat); yta.name = 'vatten'; yta.raycast = () => {}; yta.renderOrder = 1; yta.userData.linje = P; return yta;
}
