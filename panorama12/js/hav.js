// Panorama 12 – havet utanför banan (bana med fjarran.json: hav = { niva, kust: [[x, z], …] }). Vattnet speglar spelets riktiga himmel, glittrar mot solen, blir grundare och
// ljusare mot land och har bränningar som rullar in mot stranden. Allt räknas i grafikkortet: inga bilder, ett anrop, cirka 4 000 trianglar. Ritas bara när man tittar åt det hållet.
import { HIMMELFOTO } from './himmel.js';
export const HAV = { mitt: [-20, 250], stralar: 168, ringar: [-16, 0, 5, 11, 19, 30, 46, 72, 115, 190, 320, 560, 980, 1750, 3500], dis: 0.60 };
// Avstånd till strandlinjen och hur långt längs den, från en punkt. kust är en lista punkter från väster till öster.
export function narmastKust(kust, langd, x, z) { let b = Infinity, s = 0; for (let i = 0; i < kust.length - 1; i++) { const ax = kust[i][0], az = kust[i][1], dx = kust[i + 1][0] - ax, dz = kust[i + 1][1] - az, l = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l)), q = (ax + dx * t - x) ** 2 + (az + dz * t - z) ** 2; if (q < b) { b = q; s = langd[i] + Math.sqrt(l) * t; } } return { d: Math.sqrt(b), s }; }
// Hur långt det är från mitten till stranden åt ett håll. Infinity: strålen når aldrig havet.
export function strandAt(kust, mx, mz, vx, vz) { let bast = Infinity; for (let i = 0; i < kust.length - 1; i++) { const ax = kust[i][0] - mx, az = kust[i][1] - mz, dx = kust[i + 1][0] - kust[i][0], dz = kust[i + 1][1] - kust[i][1], n = vx * dz - vz * dx; if (Math.abs(n) < 1e-9) continue; const t = (ax * dz - az * dx) / n, u = (ax * vz - az * vx) / n; if (t > 0 && u >= 0 && u <= 1 && t < bast) bast = t; } return bast; }
export function havsnat({ niva, kust }) {
  const [mx, mz] = HAV.mitt, L = [0]; for (let i = 1; i < kust.length; i++) L.push(L[i - 1] + Math.hypot(kust[i][0] - kust[i - 1][0], kust[i][1] - kust[i - 1][1]));
  const A = Math.atan2(kust[0][1] - mz, kust[0][0] - mx), B = Math.atan2(kust[kust.length - 1][1] - mz, kust[kust.length - 1][0] - mx), pos = [], dA = [], idx = [], nr = HAV.ringar.length; let k = 0;      // från väster (vinkel nära π) till öster (nära 0), genom söder (π/2)
  for (let i = 0; i <= HAV.stralar; i++) { const v = A + (B - A) * i / HAV.stralar, vx = Math.cos(v), vz = Math.sin(v); let r0 = strandAt(kust, mx, mz, vx, vz); if (!isFinite(r0)) r0 = 3000;
    for (let j = 0; j < nr; j++) { const r = r0 + HAV.ringar[j], x = mx + vx * r, z = mz + vz * r, q = narmastKust(kust, L, x, z); pos.push(x, niva, z); dA.push(j ? q.d : -q.d, q.s); if (i && j) { const c = k + j, d = c - nr; idx.push(d - 1, c - 1, c, d - 1, c, d); } } k += nr; }
  const [a, b, c] = idx.slice(0, 3), ny = (pos[b * 3 + 2] - pos[a * 3 + 2]) * (pos[c * 3] - pos[a * 3]) - (pos[b * 3] - pos[a * 3]) * (pos[c * 3 + 2] - pos[a * 3 + 2]); if (ny < 0) for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
  return { pos, dA, idx };
}
export function skapaHav(THREE, data, { himmel }) {
  const { pos, dA, idx } = havsnat(data), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('dA', new THREE.Float32BufferAttribute(dA, 2)); geo.setIndex(idx);
  const H = himmel.mat.uniforms, U = { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uFoto: H.uFoto, uTon: H.uTon, uFotoK: H.uFotoK, uHar: H.uHar, uSol: H.uSol, uTid: H.uTid, uHorisont: H.uHorisont, uZenit: H.uZenit };
  const mat = new THREE.ShaderMaterial({ name: 'havet', uniforms: U, fog: true, transparent: true, premultipliedAlpha: true, depthWrite: true,
    vertexShader: `
      attribute vec2 dA; varying vec2 vA; varying vec3 vW;
      #include <fog_pars_vertex>
      void main() { vA = dA; vW = position; vec4 mvPosition = viewMatrix * vec4( position, 1.0 ); gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `
      precision highp float; varying vec2 vA; varying vec3 vW; uniform vec4 uFotoK; ${HIMMELFOTO} uniform float uHar, uTid; uniform vec3 uSol, uHorisont, uZenit;
      #include <common>
      #include <fog_pars_fragment>
      float h2( vec2 p ) { p = fract( p * vec2( 0.1031, 0.1030 ) ); p += dot( p, p.yx + 33.33 ); return fract( ( p.x + p.y ) * p.x * 7.13 ); }
      vec3 bd( vec2 p ) { vec2 i = floor( p ), f = p - i, u = f * f * ( 3.0 - 2.0 * f ), d = 6.0 * f * ( 1.0 - f ); float a = h2( i ), b = h2( i + vec2( 1.0, 0.0 ) ), c = h2( i + vec2( 0.0, 1.0 ) ), e = h2( i + 1.0 ), k = a - b - c + e;
        return vec3( a + ( b - a ) * u.x + ( c - a ) * u.y + k * u.x * u.y, d * vec2( b - a + k * u.y, c - a + k * u.x ) ); }
      vec3 himlen( vec3 r ) { float y = max( r.y, 0.004 ), sd = max( dot( r, uSol ), 0.0 ); vec3 c = mix( uHorisont, uZenit, pow( min( y, 1.0 ), 0.48 ) );
        if ( uHar > 0.5 ) { float a = atan( r.x * uSol.z - r.z * uSol.x, r.x * uSol.x + r.z * uSol.z ) / 6.2831853; vec2 fp = vec2( 0.5 + a + 0.012 * sin( uTid * 0.0045 ), asin( min( y, 1.0 ) ) / 1.5707963 ); vec3 f = vec3( 0.0); for ( int i = 0; i < 6; i ++ ) { float v = float( i ) * 2.39996, d = 0.35 + 0.65 * sqrt( float( i ) / 5.0 ); f += himmelmoln( vec2( fp.x + cos( v ) * d * 0.030, clamp( fp.y + 0.04 + sin( v ) * d * 0.085, 0.01, 0.99 ) ) ); } f = max( f / 6.0 + himmelton( vec2( fp.x, clamp( fp.y + 0.04, 0.01, 0.99 ) ) ), 0.0 );
          f = f * f * 4.0 * uFotoK.rgb; f /= 1.0 + 0.32 * max( 0.0, max( f.r, f.g ) - 0.75 ); c = mix( c, f, 0.72 * smoothstep( 0.0, uFotoK.a, y ) * ( 1.0 - 0.85 * smoothstep( 0.90, 0.99, y ) ) ); }
        return min( c, vec3( 1.15 ) ); }
      void main() {
        float dc = vA.x, avs = distance( cameraPosition, vW ); vec2 p = vW.xz, bort = normalize( vW.xz - cameraPosition.xz ), tv = vec2( - bort.y, bort.x );
        float fp = max( length( dFdx( p ) ), length( dFdy( p ) ) ), oupp = 0.0; vec2 g = vec2( 0.0 );
        // dyning och vindvågor i fyra storlekar. En storlek som är mindre än en bildpunkt räknas i stället som grov yta
        vec2 vr = vec2( 0.35, - 0.94 );
        float k1 = 1.0 - smoothstep( 5.0, 17.0, fp ), k2 = 1.0 - smoothstep( 2.0, 6.5, fp ), k3 = 1.0 - smoothstep( 0.6, 2.2, fp ), k4 = 1.0 - smoothstep( 0.16, 0.6, fp );
        g += bd( p * mat2( 0.030, 0.011, - 0.013, 0.048 ) + vr * uTid * 0.055 ).yz * 0.085 * k1; g += bd( p * mat2( 0.085, 0.040, - 0.040, 0.120 ) + vr * uTid * 0.12 + 7.7 ).yz * 0.115 * k2;
        g += bd( p * mat2( 0.31, - 0.12, 0.12, 0.36 ) + vr * uTid * 0.28 + 3.1 ).yz * 0.10 * k3; g += bd( p * 1.15 + vr.yx * uTid * 0.55 ).yz * 0.075 * k4;
        oupp = 0.010 + 0.0018 * ( 1.0 - k1 ) + 0.0036 * ( 1.0 - k2 ) + 0.0036 * ( 1.0 - k3 ) + 0.0030 * ( 1.0 - k4 );
        vec3 V = normalize( cameraPosition - vW ), N = normalize( vec3( - g.x, 1.0, - g.y ) ), R = reflect( - V, N ); R.y = abs( R.y ) + 0.13; R = normalize( R );
        float cv = clamp( dot( N, V ), 0.0, 1.0 ), fres = 0.02 + 0.98 * pow( 1.0 - cv, 5.0 ); fres = fres / ( 1.0 + 0.95 * fres );
        float grund = exp( - max( 0.0, dc ) / 30.0 ); float flack = bd( p * vec2( 0.0042, 0.0095 ) + 2.0 ).x;
        vec3 kropp = mix( vec3( 0.016, 0.050, 0.066 ), vec3( 0.085, 0.160, 0.140 ), grund ) * ( 0.86 + 0.30 * flack );
        vec3 col = mix( kropp, himlen( R ), fres ) * ( 0.93 + 0.10 * bd( p * vec2( 0.0021, 0.016 ) ).x );
        // solglitter: hur stor del av vågsidorna som står så att solen speglas rakt mot ögat
        vec3 Hv = normalize( V + normalize( uSol ) ); vec2 q = Hv.xz / max( Hv.y, 0.05 ) - g * vec2( - 1.0 ); float sanno = exp( - dot( q, q ) / ( 2.0 * oupp ) ) / ( 6.2832 * oupp );
        float gnist = mix( 1.0, smoothstep( 0.42, 0.95, bd( p * 0.9 + uTid * vec2( 0.9, - 0.6 ) ).x ) * 2.6, k3 ); col += vec3( 1.0, 0.90, 0.72 ) * min( 1.9, sanno * 0.030 * ( 0.02 + 0.98 * pow( 1.0 - clamp( dot( Hv, V ), 0.0, 1.0 ), 5.0 ) ) / max( 0.05, V.y ) * 6.0 ) * gnist * 0.55;
        // bränningar: rader av skum som rullar mot land, bryts upp längs stranden och dör ut på sanden
        float s = vA.y, vag = 0.5 * bd( vec2( s * 0.021, uTid * 0.03 ) ).x + 0.35 * bd( vec2( s * 0.075, 4.0 + uTid * 0.05 ) ).x, rad = dc / 15.0 + uTid * 0.062 + vag * 1.15, f = fract( rad ), rk = floor( rad );
        float bryt = smoothstep( 0.30, 0.62, bd( vec2( s * 0.030 + rk * 5.7, rk * 1.7 ) ).x + 0.55 * exp( - max( 0.0, dc ) / 14.0 ) ), skumrad = smoothstep( 0.0, 0.05, f ) * ( 1.0 - smoothstep( 0.10, 0.50, f ) ) * bryt * smoothstep( 46.0, 14.0, dc );
        float ytter = smoothstep( 3.0, 11.0, dc ); skumrad *= mix( 1.0, smoothstep( 0.36, 0.60, 0.65 * bd( vec2( s * 0.092 + rk * 2.3, rk * 4.1 + uTid * 0.012 ) ).x + 0.35 * bd( vec2( s * 0.31 + rk * 9.1, uTid * 0.05 ) ).x + 0.05 ), ytter );      // de yttre raderna är brutna i korta stycken, bara den innersta är hel
        float spets = mix( 0.55, bd( p * 0.55 + vr * uTid * 0.2 ).x * 0.6 + bd( p * 1.9 ).x * 0.4, k3 ), skum = smoothstep( 0.30, 0.62, skumrad * ( 0.55 + 0.9 * spets ) );
        float svall = 2.4 + 1.7 * sin( uTid * 0.39 + vag * 6.0 ); skum = max( skum, smoothstep( svall + 2.6, svall, dc ) * ( 0.45 + 0.55 * spets ) );
        float gas = smoothstep( 0.80, 0.93, bd( p * vec2( 0.052, 0.13 ) + vr * uTid * 0.16 ).x * 0.72 + bd( p * vec2( 0.21, 0.36 ) + vr * uTid * 0.2 ).x * 0.34 ) * k2 * smoothstep( 30.0, 90.0, dc ); skum = max( skum, gas * 0.55 );
        col = mix( col, vec3( 0.80, 0.82, 0.82 ), skum * mix( 0.84, 0.50, ytter ) );
        float al = smoothstep( - 2.2, 2.6, dc + ( spets - 0.5 ) * 2.0 ); al = max( al * ( 0.62 + 0.38 * smoothstep( 1.0, 12.0, dc ) ), skum * step( - 1.5, dc ) ); if ( al < 0.01 ) discard;
        gl_FragColor = vec4( col, 1.0 );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #ifdef USE_FOG
          float disig = smoothstep( fogNear, fogFar, vFogDepth ) * ${HAV.dis.toFixed(2)}; gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, disig );
        #endif
        gl_FragColor = vec4( gl_FragColor.rgb * al, al );
      }` });
  const yta = new THREE.Mesh(geo, mat); yta.name = 'havet'; yta.frustumCulled = false; yta.renderOrder = -6; yta.raycast = () => {}; yta.userData.roll = 'effekt';
  // syns havet åt det hållet? riktning = kamerans vågräta blickriktning, halv = halva synfältet i radianer
  yta.userData.synsAt = (fx, fz, halv) => Math.atan2(Math.abs(fx), fz) - halv < Math.PI / 2 + 0.12;
  return yta;
}
