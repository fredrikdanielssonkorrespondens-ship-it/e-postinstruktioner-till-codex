// Panorama 12 – det riktiga landskapet utanför banan: kullar, åkerlapp, häckar, träd, gårdar och en by, ut till 2,7 kilometer.
// Ersätter bakgrundskulissen (js/landskap.js) på banor som har filerna i banor/<namn>/fjarran/. Där är allt uträknat i förväg (verktyg: fjarran.py), så båda spelarna ser samma sak.
// Marken är ett enda nät med banans egen gräsbild och en karta över fälten. Träden är bilder av spelets egna träd som alltid vänder sig mot kameran: ett ritanrop för alla.
// Häckarna följer sin linje: från sidan syns hela längden, från kortänden bara en buske i bredd.
import { YTRAKNING } from './nargras.js';
import { skapaHav } from './hav.js';
import { BERGYTA } from './bergytan.js';
import { KRITYTA } from './kritklippa.js';
// Bart berg i branterna: skikt och sprickor som räknas ur läget i världen, i två storlekar. Färgen kommer från kartan över fälten.
const BERG = `
  float bgh( vec2 p ) { p = fract( p * vec2( 0.1031, 0.1030 ) ); p += dot( p, p.yx + 33.33 ); return fract( ( p.x + p.y ) * p.x * 7.13 ); }
  float bgb( vec2 p ) { vec2 i = floor( p ), f = p - i; f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( bgh( i ), bgh( i + vec2( 1.0, 0.0 ) ), f.x ), mix( bgh( i + vec2( 0.0, 1.0 ) ), bgh( i + 1.0 ), f.x ), f.y ); }
  float bergton( vec3 v, vec3 n ) { vec2 l = normalize( vec2( - n.z, n.x ) + 1e-4 ), p = vec2( dot( v.xz, l ) + v.y * 0.35, v.y - dot( v.xz, l ) * 0.16 ); float fp = max( length( dFdx( v ) ), length( dFdy( v ) ) );
    float a = bgb( p * vec2( 0.030, 0.085 ) ), b = bgb( p * vec2( 0.11, 0.27 ) + 9.0 ), c = bgb( p * vec2( 0.42, 0.95 ) + 3.0 ); b = mix( 0.5, b, 1.0 - smoothstep( 1.6, 5.0, fp ) ); c = mix( 0.5, c, 1.0 - smoothstep( 0.45, 1.6, fp ) );
    float spricka = 1.0 - smoothstep( 0.0, 0.10, abs( b - 0.5 ) ); return 0.42 + 0.62 * a + 0.34 * b + 0.26 * c - 0.26 * spricka * ( 1.0 - smoothstep( 1.0, 4.0, fp ) ); }
  // åsar och raviner på bergen i väster: höjd i två storlekar, dess lutning vrider ytans riktning så att solen visar formen
  float bgr( vec2 p ) { return 1.0 - abs( 2.0 * bgb( p ) - 1.0 ); }
  float bgh2( vec2 p ) { return 15.0 * bgr( p * 0.0125 + 3.3 ) + 7.5 * bgr( p * mat2( 0.026, 0.011, - 0.011, 0.026 ) + 8.1 ) + 3.2 * bgr( p * 0.066 + 1.7 ) + 1.3 * bgb( p * 0.21 ); }
  vec3 bergrikt( vec3 v, vec3 n, float m ) { float e = 1.6, h = bgh2( v.xz ); vec3 g = vec3( bgh2( v.xz + vec2( e, 0.0 ) ) - h, 0.0, bgh2( v.xz + vec2( 0.0, e ) ) - h ) / e; g -= n * dot( g, n ); return normalize( n - g * 0.72 * m ); }`;
const TRAD_VS = `
  attribute vec4 plats; attribute vec4 ruta; attribute vec4 mer; varying vec2 vUv2; varying float vTon; varying float vTopp; varying vec4 vAnde; uniform vec3 uSol; uniform float uT;
  #include <common>
  #include <fog_pars_vertex>
  void main() {
    vec3 till = plats.xyz - cameraPosition; float av = max( length( till.xz ), 0.001 ); vec2 d = till.xz / av, h = vec2( - d.y, d.x );
    float del = mer.x < 0.0 ? 1.0 : max( 0.27, abs( h.x * cos( mer.x ) + h.y * sin( mer.x ) ) );      // häck: så stor del av längden som vetter mot kameran
    float sol = dot( d, normalize( uSol.xz ) ), sid = h.x * uSol.x + h.y * uSol.z;                  // bilderna är tagna med solen snett från vänster bakom kameran: annars speglas de
    float vand = sid > 0.0 ? - 1.0 : 1.0, bx = position.x * del;
    vec3 p = vec3( plats.x + h.x * bx * mer.y, plats.y + position.y * mer.z - 0.25, plats.z + h.y * bx * mer.y );
    if ( mer.x >= 0.0 ) p.y += plats.w * position.x * mer.y * ( h.x * cos( mer.x ) + h.y * sin( mer.x ) < 0.0 ? - 1.0 : 1.0 );      // häcken följer markens lutning
    vAnde = mer.x < 0.0 ? vec4( 0.0, 1000.0, 0.0, 0.0 ) : vec4( position.x * 2.0, del * mer.y * 0.5, position.y * mer.z, plats.x * 0.37 + plats.z * 0.23 );
    float gung = sin( uT * 1.1 + plats.x * 0.21 + plats.z * 0.13 ) * 0.006 * mer.z * position.y * position.y; p.xz += h * gung;
    vUv2 = vec2( ruta.x + ruta.z * ( 0.5 + bx * vand ), ruta.y + ruta.w * position.y ); vTopp = ruta.w * ( 1.0 - position.y );
    vTon = mer.w * mix( 1.06, 0.60, smoothstep( -0.45, 0.95, sol ) );
    vec4 mvPosition = viewMatrix * vec4( p, 1.0 ); gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }`;
const TRAD_FS = `
  uniform sampler2D uBild; uniform vec3 uFarg; varying vec2 vUv2; varying float vTon; varying float vTopp; varying vec4 vAnde;
  #include <common>
  #include <fog_pars_fragment>
  void main() {
    vec4 c = texture2D( uBild, vUv2 ); vec2 q = fwidth( vUv2 ) * vec2( textureSize( uBild, 0 ) ); float niva = clamp( 0.5 * log2( max( dot( q, q ), 1.0 ) ), 0.0, 5.0 );
    c.a *= smoothstep( 0.6, 1.6, vTopp * float( textureSize( uBild, 0 ).y ) / exp2( niva ) );      // bilderna ligger tätt i arket: på håll blandas foten av bilden ovanför in i överkanten och blir streck i himlen
    float a = clamp( c.a * ( 1.0 + 0.16 * niva ), 0.0, 1.0 ); 
    if ( vAnde.y < 900.0 ) {                                                                        // häcken slutar i ett rundat buskage, inte i ett rakt snitt
      float fran = ( 1.0 - abs( vAnde.x ) ) * vAnde.y, y = vAnde.z, s = vAnde.w + ( vAnde.x > 0.0 ? 4.1 : 0.0 );
      float knol = 0.5 * sin( y * 2.6 + s * 6.0 ) + 0.3 * sin( y * 6.1 + s * 11.0 ) + 0.2 * sin( y * 13.7 + s * 5.0 ), in_ = 0.55 + 0.075 * y * y + 0.38 * knol + 0.5 * sin( s * 3.0 );
      a *= smoothstep( - 0.12, 0.30, fran - in_ + ( c.g - 0.34 ) * 1.1 );
    }
    if ( a < 0.30 ) discard;
    vec3 f = c.rgb * c.rgb * 2.0 * uFarg * vTon; gl_FragColor = vec4( f, smoothstep( 0.30, 0.62, a ) );
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }`;
const BERGFORR = `if ( fjBerg > 0.01 ) { fjNy = bergrikt( vVarld, fjN, fjBerg ); float hj = bgh2( vVarld.xz ), klippa = smoothstep( 0.80, 0.62, fjNy.y + 0.10 * ( bgb( vVarld.xz * 0.045 ) - 0.5 ) ), ljung = smoothstep( 0.42, 0.68, bgb( vVarld.xz * 0.017 + 5.0 ) * 0.6 + bgb( vVarld.xz * 0.071 ) * 0.4 );
            vec3 gr = mix( vec3( 0.205, 0.225, 0.105 ), vec3( 0.215, 0.150, 0.120 ), ljung * 0.75 ); gr = mix( gr, vec3( 0.105, 0.135, 0.062 ), smoothstep( 14.0, 7.0, hj ) * 0.62 ); vec3 st = vec3( 0.315, 0.295, 0.262 ) * bergton( vVarld, fjNy ); fjYta = mix( fjYta, mix( gr * ( 0.80 + 0.40 * bgb( vVarld.xz * 0.33 ) ), st, klippa ), fjBerg ); }`;      // banor utan formkarta (berg.webp)
const BERGNY = 'if ( fjBerg > 0.01 ) { fjNy = bergform( vVarld, fjN, fjKarta, fjPunkt ); fjYta = mix( fjYta, bergfarg( vVarld, fjNy, fjKarta.b, fjPunkt ), fjBerg ); fjNy = normalize( mix( fjN, fjNy, fjBerg ) ); }';
const BITAR = 16;
export async function laddaFjarran(laddare, mapp, pack = null) {
  const info = await laddare.json(mapp + 'fjarran/fjarran.json'); if (!info) return null;
  const filer = [...new Set((info.modeller || []).map(q => q.fil))], [data, trad, falt, berg, ...glb] = await Promise.all([laddare.buffert(mapp + 'fjarran/' + info.data), laddare.textur(mapp + 'fjarran/' + info.textur), laddare.textur(mapp + 'fjarran/' + info.falt), info.berg ? laddare.textur(mapp + 'fjarran/' + info.berg.fil) : null, ...filer.map(f => laddare.glb(mapp + 'fjarran/' + f))]);
  const finns = b => !!(b && b.image && b.image.width > 8); if (!data || !finns(trad) || !finns(falt)) return null;
  const packad = (b, farg, vand) => { b.flipY = vand; b.colorSpace = farg ? 'srgb' : ''; return pack ? pack.gor(b) : b; }, [t, f, n] = await Promise.all([packad(trad, false, true), packad(falt, true, false), finns(berg) ? packad(berg, false, false) : null]);      // packade: en fjärdedel av minnet (js/bildpack.js). Samma inställningar som i skapaFjarran: bilden läses med dem
  return { info, data, trad: t, falt: f, berg: n, modeller: new Map(filer.map((f, i) => [f, glb[i]])) };
}
// markmaterial = banans gräsyta (samma bild och samma ljus, så att skarven inte syns).
export function skapaFjarran(THREE, { info, data, trad, falt, berg = null, modeller = new Map() }, { markmaterial, solRiktning, himmel = null }) {
  const D = new DataView(data.buffer || data, data.byteOffset || 0), nR = D.getUint16(4, true), nS = D.getUint16(6, true), nT = D.getUint16(8, true), grupp = new THREE.Group(), ny = D.getUint8(3) >= 50; grupp.name = 'fjarran'; let o = 12;
  // ---------- marken ----------
  const n = nR * nS, pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), ix = new Uint32Array((nR - 1) * nS * 6);
  for (let i = 0; i < n; i++, o += 6) { pos[i * 3] = D.getInt16(o, true) / 10; pos[i * 3 + 1] = D.getInt16(o + 2, true) / 50; pos[i * 3 + 2] = D.getInt16(o + 4, true) / 10; uv[i * 2] = pos[i * 3] * 0.27; uv[i * 2 + 1] = pos[i * 3 + 2] * 0.27; }
  let k = 0; for (let s = 0; s < nS; s++) for (let r = 0; r < nR - 1; r++) { const a = r * nS + s, b = r * nS + (s + 1) % nS, c = a + nS, d = b + nS; ix[k++] = a; ix[k++] = b; ix[k++] = d; ix[k++] = a; ix[k++] = d; ix[k++] = c; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(ix, 1)); g.computeVertexNormals();
  { const N = g.attributes.normal.array; let upp = 0; for (let i = 1; i < N.length; i += 3) upp += N[i]; if (upp < 0) { for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } g.computeVertexNormals(); } }
  if (berg) { berg.colorSpace = THREE.NoColorSpace; berg.wrapS = berg.wrapT = THREE.ClampToEdgeWrapping; berg.anisotropy = 4; berg.flipY = false; berg.needsUpdate = true; }
  falt.colorSpace = THREE.SRGBColorSpace; falt.wrapS = falt.wrapT = THREE.MirroredRepeatWrapping; falt.anisotropy = 8; falt.needsUpdate = true; falt.flipY = false;
  // krita = true: samma mark, men med klippväggen vid havet (js/kritklippa.js). Gräset på klippans topp blir då exakt likt gräset bredvid.
  const markyta = krita => { const m = new THREE.MeshStandardMaterial({ name: krita ? 'fjarran_krita' : 'fjarran_mark', map: markmaterial.map, roughness: 1, metalness: 0 });
  m.onBeforeCompile = s => {
    s.uniforms.uFalt = { value: falt }; s.uniforms.uHalv = { value: info.halv }; if (berg) { s.uniforms.uBergN = { value: berg }; s.uniforms.uBergP = { value: new THREE.Vector4(info.berg.x, info.berg.z, 1 / info.berg.bredd, 1 / info.berg.djup) }; }
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vVarld; varying vec3 vBrant;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vVarld = position; vBrant = normal;'); if (krita) { s.uniforms.uHavY = { value: info.hav ? info.hav.niva : -1000 }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 krs; attribute vec4 krit; varying vec2 vKrs; varying vec4 vKrit;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vKrs = krs; vKrit = krit;'); }
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uFalt; uniform float uHalv; varying vec3 vVarld; varying vec3 vBrant;' + YTRAKNING + BERG + (berg ? BERGYTA : '') + (krita ? KRITYTA : ''))
      .replace('#include <map_fragment>', `vec3 fjFalt = texture2D( uFalt, vVarld.xz / ( 2.0 * uHalv ) + 0.5 ).rgb, fjN = normalize( vBrant ); float fjBrant = ${ krita ? '0.0' : 'smoothstep( 0.88, 0.74, fjN.y )' }; vec3 fjYta = ytFarg( map, vMapUv, fjFalt, 0.0 ); float fjBerg = smoothstep( - 404.0, - 500.0, vVarld.x ) * ${ berg ? 'smoothstep( 20.0, 38.0, vVarld.y + 18.0 * ( bgb( vVarld.xz * 0.021 ) - 0.5 ) )' : 'smoothstep( 26.0, 62.0, vVarld.y )' } * smoothstep( 420.0, 250.0, vVarld.z ); vec3 fjNy = fjN;${ berg ? ' vec3 fjKarta = bergkarta( vVarld ); float fjPunkt = max( length( dFdx( vVarld ) ), length( dFdy( vVarld ) ) );' : '' }
          ${ berg ? BERGNY : BERGFORR }
          else if ( fjBrant > 0.0 ) fjYta = mix( fjYta, fjFalt * bergton( vVarld, fjN ), fjBrant ); ${ berg ? 'if ( fjBerg < 0.99 && fjPunkt < 0.6 ) fjYta *= 1.0 + ( 1.0 - fjBerg ) * ( 1.0 - smoothstep( 0.15, 0.6, fjPunkt ) ) * ( 0.26 * ( bgb( vVarld.xz * 1.4 ) - 0.5 ) + 0.22 * ( bgb( vVarld.xz * 0.37 ) - 0.5 ) );' : '' }
          ${ krita ? 'float krP = max( length( dFdx( vVarld ) ), length( dFdy( vVarld ) ) ); vec4 krF = kritfarg( vVarld, fjN, krP ); fjNy = mix( kritnormal( vVarld, fjN, krP ), fjN, krF.w ); fjYta = mix( krF.rgb, vKrit.x > 0.02 ? kritgras( fjFalt, krP ) : fjYta, krF.w );' : '' } diffuseColor.rgb *= fjYta;`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n ${ krita ? '' : 'if ( fjBerg > 0.01 ) ' }normal = normalize( ( viewMatrix * vec4( fjNy, 0.0 ) ).xyz );`)
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n material.specularF90 = 0.0; material.specularColor *= 0.3;');
  };
  m.customProgramCacheKey = () => 'fjarranMark11' + (berg ? 'b' : '') + (krita ? 'krita8' : ''); return m; }, m = markyta(false);
  // Tårtbitar: bara det håll man tittar åt ritas. Trianglarna ligger bit för bit runt banan, två varv, så att varje följd av bitar är ett enda sammanhängande stycke.
  const nB = Math.min(BITAR, nS), bit = b => Math.round(b * nS / nB), perS = (nR - 1) * 6; { const dubbel = new Uint32Array(ix.length * 2); dubbel.set(ix); dubbel.set(ix, ix.length); g.setIndex(new THREE.BufferAttribute(dubbel, 1)); g.setDrawRange(0, ix.length); }
  const mark = new THREE.Mesh(g, m); mark.name = 'fjarran-mark'; mark.receiveShadow = false; mark.frustumCulled = false; mark.userData.roll = 'mark'; mark.userData.himmelTathet = 0; mark.raycast = () => {}; grupp.add(mark);
  // ---------- träden ----------
  const plats = new Float32Array(nT * 4), ruta = new Float32Array(nT * 4), mer = new Float32Array(nT * 4), P = 2048;
  for (let i = 0; i < nT; i++, o += ny ? 14 : 12) {      // FJ02: två byte till, häckens lutning
    const r = info.rutor[D.getInt16(o + 8, true)], sk = D.getInt16(o + 6, true) / 1000, v = D.getInt16(o + 10, true), a = v & 255, ton = (v >> 8) / 120 + 0.5;
    plats.set([D.getInt16(o, true) / 10, D.getInt16(o + 4, true) / 50, D.getInt16(o + 2, true) / 10, ny ? D.getInt16(o + 12, true) / 1000 : 0], i * 4); ruta.set([r[1] / P, 1 - (r[2] + r[4]) / P, r[3] / P, r[4] / P], i * 4); mer.set([a ? (a - 1) / 126 * Math.PI : -1, r[5] * sk, r[6] * sk, ton], i * 4);
  }
  // träden hör till den bit som marken under dem ligger i: rakt ut från banans kant sett
  const kant = (s, r) => [pos[(r * nS + s % nS) * 3], pos[(r * nS + s % nS) * 3 + 2]], horn = []; for (let b = 0; b < nB; b++) { const l = []; for (let s = bit(b); s <= bit(b + 1); s++) for (const r of [0, Math.floor(nR * 0.35), Math.floor(nR * 0.7), nR - 1]) l.push(...kant(s, r)); horn.push(l); }
  const mx = pos.reduce((a, v, i) => i % 3 ? a : a + v, 0) / n, mz = pos.reduce((a, v, i) => i % 3 === 2 ? a + v : a, 0) / n, rikt = new Float32Array(nB); for (let b = 0; b < nB; b++) { const p = kant(bit(b), nR - 1); rikt[b] = Math.atan2(p[0] - mx, p[1] - mz); }
  const varv = Math.sign(((rikt[1] - rikt[0] + 3 * Math.PI) % (2 * Math.PI)) - Math.PI) || 1, bitAv = (x, z) => { const v = Math.atan2(x - mx, z - mz); let bast = 0, minst = 9; for (let b = 0; b < nB; b++) { const d = ((v - rikt[b]) * varv % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI); if (d < minst) { minst = d; bast = b; } } return bast; };
  const lista = Array.from({ length: nB }, () => []); for (let i = 0; i < nT; i++) lista[bitAv(plats[i * 4], plats[i * 4 + 2])].push(i);
  // omkretsen runt varje bits träd, med kronornas bredd: den avgör om biten syns
  const omkrets = l => { const P2 = []; for (const i of l) { const b = mer[i * 4 + 1] * 0.55; for (const [u, v] of [[b, b], [b, -b], [-b, b], [-b, -b]]) P2.push([plats[i * 4] + u, plats[i * 4 + 2] + v]); } P2.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const halva = Q => { const h = []; for (const p of Q) { while (h.length > 1 && (h[h.length - 1][0] - h[h.length - 2][0]) * (p[1] - h[h.length - 2][1]) - (h[h.length - 1][1] - h[h.length - 2][1]) * (p[0] - h[h.length - 2][0]) <= 0) h.pop(); h.push(p); } h.pop(); return h; }; return halva(P2).concat(halva(P2.reverse())).flat(); };
  const hornT = lista.map(omkrets);
  const kvad = new THREE.BufferGeometry(); kvad.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3)); kvad.setIndex([0, 1, 2, 0, 2, 3]);
  trad.colorSpace = THREE.NoColorSpace; trad.anisotropy = 2; trad.flipY = true; trad.needsUpdate = true;
  const U = { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uBild: { value: trad }, uSol: { value: solRiktning }, uT: { value: 0 }, uFarg: { value: new THREE.Color(1, 1, 1) } };
  const tm = new THREE.ShaderMaterial({ name: 'fjarran_trad', uniforms: U, vertexShader: TRAD_VS, fragmentShader: TRAD_FS, transparent: true, fog: true, side: THREE.DoubleSide }); tm.forceSinglePass = true;
  const trn = new THREE.Group(); trn.name = 'fjarran-trad'; grupp.add(trn); const skog = lista.map((l, b) => {
    if (!l.length) return null; const q = new THREE.InstancedBufferGeometry(); q.setIndex(kvad.index); q.setAttribute('position', kvad.attributes.position); q.instanceCount = l.length; const tag = (fran, namn) => { const ut = new Float32Array(l.length * 4); l.forEach((i, j) => ut.set(fran.subarray(i * 4, i * 4 + 4), j * 4)); q.setAttribute(namn, new THREE.InstancedBufferAttribute(ut, 4)); }; tag(plats, 'plats'); tag(ruta, 'ruta'); tag(mer, 'mer');
    const o = new THREE.Mesh(q, tm); o.name = 'fjarran-trad'; o.frustumCulled = false; o.renderOrder = -5; o.raycast = () => {}; o.userData.roll = 'effekt'; trn.add(o); return o; });
  // ---------- havet och de fasta kulisserna: byar, klippor ----------
  const hav = info.hav && himmel ? skapaHav(THREE, info.hav, { himmel }) : null; if (hav) grupp.add(hav);
  for (const q of info.modeller || []) { const f = modeller.get(q.fil), o = f && (q.nod ? f.scene.getObjectByName(q.nod) : f.scene); if (!o) continue; const k = new THREE.Group(); k.name = 'fjarran-' + (q.nod || q.fil); k.position.set(q.x, q.y, q.z); k.rotation.y = (q.vrid || 0) * Math.PI / 180; k.scale.setScalar(q.skala || 1);
    const ny = o.clone(); ny.position.set(0, 0, 0); ny.traverse(e => { if (e.isMesh) { const G = e.geometry.attributes; if (q.yta === 'krita' && G.uv1 && G.color) { G.krs = G.uv1; G.krit = G.color; delete G.uv1; delete G.color; e.material = markyta(true); } else if (q.yta === 'mark') { const P = G.position, u = new Float32Array(P.count * 2); for (let i = 0; i < P.count; i++) { u[i * 2] = P.getX(i) * 0.27; u[i * 2 + 1] = P.getZ(i) * 0.27; } e.geometry.setAttribute('uv', new THREE.BufferAttribute(u, 2)); e.geometry.computeVertexNormals(); e.material = m; } e.castShadow = e.receiveShadow = false; e.raycast = () => {}; e.userData.roll = 'effekt'; e.material.metalness = 0; if (e.material.map) e.material.map.anisotropy = 4; } }); k.add(ny); grupp.add(k); }
  // Vilka bitar syns? Bildens fyra hörn ger hur brett man ser. En bit syns om någon del av dess kant ligger inom det. null: allt.
  const H = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], F = new THREE.Vector3(), syns = new Uint8Array(nB), vinkel = (a, b) => { const d = a - b; return Math.atan2(Math.sin(d), Math.cos(d)); };
  function inom(l, x, z, mitt, halv) { let lag = 9, hog = -9, forra = 0, sum = 0; for (let i = 0; i < l.length; i += 2) { let v = vinkel(Math.atan2(l[i] - x, l[i + 1] - z), mitt); if (i) v = forra + vinkel(v, forra); forra = v; if (v < lag) lag = v; if (v > hog) hog = v; } for (const k of [-2 * Math.PI, 0, 2 * Math.PI]) if (lag + k < halv && hog + k > -halv) sum++; return sum > 0 || hog - lag > Math.PI; }
  function valj(kamera) {
    let alla = !kamera || nB < 4; if (!alla) { const e = kamera.matrixWorld.elements, x = e[12], z = e[14]; F.set(-e[8], -e[9], -e[10]); const mitt = Math.atan2(F.x, F.z); let halv = 0; H.forEach((h, i) => { h.set(i & 1 ? 1 : -1, i & 2 ? 1 : -1, 0.5).unproject(kamera); h.x -= x; h.z -= z; if (h.x * F.x + h.z * F.z <= 0.02 * Math.hypot(h.x, h.z)) alla = true; halv = Math.max(halv, Math.abs(vinkel(Math.atan2(h.x, h.z), mitt))); }); if (F.x * F.x + F.z * F.z < 0.12) alla = true; halv += 0.05; if (hav) hav.visible = alla || hav.userData.synsAt(F.x, F.z, halv);
      if (!alla) for (let b = 0; b < nB; b++) { syns[b] = +inom(horn[b], x, z, mitt, halv); if (skog[b]) skog[b].visible = inom(hornT[b], x, z, mitt, halv); } }
    let n1 = 0; if (alla) { if (hav) hav.visible = true; syns.fill(1); for (const o of skog) if (o) o.visible = true; } for (let b = 0; b < nB; b++) n1 += syns[b];
    if (n1 === nB) g.setDrawRange(0, ix.length); else { let forst = 0, langst = -1; for (let b = 0; b < nB; b++) if (syns[b] && !syns[(b + nB - 1) % nB]) { let l = nB; for (let k = nB - 1; k >= 0 && !syns[(b + k) % nB]; k--) l = k; if (langst < 0 || l < langst) { langst = l; forst = b; } } if (langst < 0) g.setDrawRange(0, 0); else { const a = bit(forst), c = forst + langst <= nB ? bit(forst + langst) : nS + bit(forst + langst - nB); g.setDrawRange(a * perS, (c - a) * perS); } }
    return n1;
  }
  return { grupp, valj, mark, hav, trad: trn, uniforms: U, steg(t) { U.uT.value = t; }, dis: info.dis, synvidd: info.synvidd };
}
