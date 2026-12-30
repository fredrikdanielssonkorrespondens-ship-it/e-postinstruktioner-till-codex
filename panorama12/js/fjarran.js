// Panorama 12 – det riktiga landskapet utanför banan: kullar, åkerlapp, häckar, träd, gårdar och en by, ut till 2,7 kilometer.
// Ersätter bakgrundskulissen (js/landskap.js) på banor som har filerna i banor/<namn>/fjarran/. Där är allt uträknat i förväg (verktyg: fjarran.py), så båda spelarna ser samma sak.
// Marken är ett enda nät med banans egen gräsbild och en karta över fälten. Träden är bilder av spelets egna träd som alltid vänder sig mot kameran: ett ritanrop för alla.
// Häckarna följer sin linje: från sidan syns hela längden, från kortänden bara en buske i bredd.
import { YTRAKNING } from './nargras.js';
const TRAD_VS = `
  attribute vec4 plats; attribute vec4 ruta; attribute vec4 mer; varying vec2 vUv2; varying float vTon; varying vec4 vAnde; uniform vec3 uSol; uniform float uT;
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
    vUv2 = vec2( ruta.x + ruta.z * ( 0.5 + bx * vand ), ruta.y + ruta.w * position.y );
    vTon = mer.w * mix( 1.06, 0.60, smoothstep( -0.45, 0.95, sol ) );
    vec4 mvPosition = viewMatrix * vec4( p, 1.0 ); gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }`;
const TRAD_FS = `
  uniform sampler2D uBild; uniform vec3 uFarg; varying vec2 vUv2; varying float vTon; varying vec4 vAnde;
  #include <common>
  #include <fog_pars_fragment>
  void main() {
    vec4 c = texture2D( uBild, vUv2 ); vec2 q = fwidth( vUv2 ) * vec2( textureSize( uBild, 0 ) ); float niva = clamp( 0.5 * log2( max( dot( q, q ), 1.0 ) ), 0.0, 5.0 );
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
export async function laddaFjarran(laddare, mapp) {
  const info = await laddare.json(mapp + 'fjarran/fjarran.json'); if (!info) return null;
  const [data, trad, falt] = await Promise.all([laddare.buffert(mapp + 'fjarran/' + info.data), laddare.textur(mapp + 'fjarran/' + info.textur), laddare.textur(mapp + 'fjarran/' + info.falt)]);
  return data && trad.image && trad.image.width > 8 && falt.image && falt.image.width > 8 ? { info, data, trad, falt } : null;
}
// markmaterial = banans gräsyta (samma bild och samma ljus, så att skarven inte syns).
export function skapaFjarran(THREE, { info, data, trad, falt }, { markmaterial, solRiktning }) {
  const D = new DataView(data.buffer || data, data.byteOffset || 0), nR = D.getUint16(4, true), nS = D.getUint16(6, true), nT = D.getUint16(8, true), grupp = new THREE.Group(), ny = D.getUint8(3) >= 50; grupp.name = 'fjarran'; let o = 12;
  // ---------- marken ----------
  const n = nR * nS, pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), ix = new Uint32Array((nR - 1) * nS * 6);
  for (let i = 0; i < n; i++, o += 6) { pos[i * 3] = D.getInt16(o, true) / 10; pos[i * 3 + 1] = D.getInt16(o + 2, true) / 50; pos[i * 3 + 2] = D.getInt16(o + 4, true) / 10; uv[i * 2] = pos[i * 3] * 0.27; uv[i * 2 + 1] = pos[i * 3 + 2] * 0.27; }
  let k = 0; for (let r = 0; r < nR - 1; r++) for (let s = 0; s < nS; s++) { const a = r * nS + s, b = r * nS + (s + 1) % nS, c = a + nS, d = b + nS; ix[k++] = a; ix[k++] = b; ix[k++] = d; ix[k++] = a; ix[k++] = d; ix[k++] = c; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(ix, 1)); g.computeVertexNormals();
  { const N = g.attributes.normal.array; let upp = 0; for (let i = 1; i < N.length; i += 3) upp += N[i]; if (upp < 0) { for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } g.computeVertexNormals(); } }
  falt.colorSpace = THREE.SRGBColorSpace; falt.wrapS = falt.wrapT = THREE.MirroredRepeatWrapping; falt.anisotropy = 8; falt.needsUpdate = true; falt.flipY = false;
  const m = new THREE.MeshStandardMaterial({ name: 'fjarran_mark', map: markmaterial.map, roughness: 1, metalness: 0 });
  m.onBeforeCompile = s => {
    s.uniforms.uFalt = { value: falt }; s.uniforms.uHalv = { value: info.halv };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vVarld;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vVarld = position.xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uFalt; uniform float uHalv; varying vec2 vVarld;' + YTRAKNING)
      .replace('#include <map_fragment>', 'diffuseColor.rgb *= ytFarg( map, vMapUv, texture2D( uFalt, vVarld / ( 2.0 * uHalv ) + 0.5 ).rgb, 0.0 );')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n material.specularF90 = 0.0; material.specularColor *= 0.3;');
  };
  m.customProgramCacheKey = () => 'fjarranMark3';
  const mark = new THREE.Mesh(g, m); mark.name = 'fjarran-mark'; mark.receiveShadow = false; mark.frustumCulled = false; mark.userData.roll = 'mark'; mark.userData.himmelTathet = 0; mark.raycast = () => {}; grupp.add(mark);
  // ---------- träden ----------
  const plats = new Float32Array(nT * 4), ruta = new Float32Array(nT * 4), mer = new Float32Array(nT * 4), P = 2048;
  for (let i = 0; i < nT; i++, o += ny ? 14 : 12) {      // FJ02: två byte till, häckens lutning
    const r = info.rutor[D.getInt16(o + 8, true)], sk = D.getInt16(o + 6, true) / 1000, v = D.getInt16(o + 10, true), a = v & 255, ton = (v >> 8) / 120 + 0.5;
    plats.set([D.getInt16(o, true) / 10, D.getInt16(o + 4, true) / 50, D.getInt16(o + 2, true) / 10, ny ? D.getInt16(o + 12, true) / 1000 : 0], i * 4); ruta.set([r[1] / P, 1 - (r[2] + r[4]) / P, r[3] / P, r[4] / P], i * 4); mer.set([a ? (a - 1) / 126 * Math.PI : -1, r[5] * sk, r[6] * sk, ton], i * 4);
  }
  const q = new THREE.InstancedBufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3)); q.setIndex([0, 1, 2, 0, 2, 3]); q.instanceCount = nT;
  q.setAttribute('plats', new THREE.InstancedBufferAttribute(plats, 4)); q.setAttribute('ruta', new THREE.InstancedBufferAttribute(ruta, 4)); q.setAttribute('mer', new THREE.InstancedBufferAttribute(mer, 4));
  trad.colorSpace = THREE.NoColorSpace; trad.anisotropy = 2; trad.flipY = true; trad.needsUpdate = true;
  const U = { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uBild: { value: trad }, uSol: { value: solRiktning }, uT: { value: 0 }, uFarg: { value: new THREE.Color(1, 1, 1) } };
  const tm = new THREE.ShaderMaterial({ name: 'fjarran_trad', uniforms: U, vertexShader: TRAD_VS, fragmentShader: TRAD_FS, transparent: true, fog: true, side: THREE.DoubleSide }); tm.forceSinglePass = true;
  const trn = new THREE.Mesh(q, tm); trn.name = 'fjarran-trad'; trn.frustumCulled = false; trn.renderOrder = -5; trn.raycast = () => {}; trn.userData.roll = 'effekt'; grupp.add(trn);
  return { grupp, mark, trad: trn, uniforms: U, steg(t) { U.uT.value = t; }, dis: info.dis, synvidd: info.synvidd };
}
