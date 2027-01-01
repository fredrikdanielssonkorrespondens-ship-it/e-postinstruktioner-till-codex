// Panorama 12 – putsade husfasader. Stenhusen på banorna är fyra modeller som står många gånger. Fredrik 29 december: "så man känner igen sig mer? Så det inte ser för lika ut?"
// Ett hus med puts: [röd, grön, blå, mängd] i banans lista får kalkputs i sin egen färg på stenväggens utsida. Putsen har fallit av i fläckar, mest nere vid marken,
// och hörnstenar, fönsteromfattningar och dörrposter är kvar i sten. Allt räknas i väggens material: inga nya bilder, inga nya modeller och inga fler ritanrop.
// Mängd: 0 = bar sten, 0.62 = ungefär fyra femtedelar putsat.
export const PUTSMUR = /^N44_stenmur$/;
const FORE = `
 varying vec4 vPuts; varying vec3 vPutsP, vPutsN; varying vec2 vPutsF;
 float putsH( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
 float putsV( vec2 p ) { vec2 i = floor( p ), f = p - i; f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( putsH( i ), putsH( i + vec2( 1.0, 0.0 ) ), f.x ), mix( putsH( i + vec2( 0.0, 1.0 ) ), putsH( i + vec2( 1.0, 1.0 ) ), f.x ), f.y ); }
`;
const FARG = `
 float putsM = 0.0;
 if ( vPuts.a > 0.0 ) {
  vec2 pp = abs( vPutsN.x ) > abs( vPutsN.z ) ? vec2( vPutsP.z + 31.0 * sign( vPutsN.x ), vPutsP.y ) : vec2( vPutsP.x + 67.0 * sign( vPutsN.z ), vPutsP.y ), pq = pp + vPutsF, pw = fwidth( pp );
  float ute = step( 0.0, max( abs( vPutsP.x ) - 5.06, abs( vPutsP.z ) - 2.94 ) ), pb = 0.52 * putsV( pq * 0.62 ) + 0.28 * putsV( pq * 1.9 + 7.7 ) + 0.20 * putsV( pq * 6.5 + 3.1 );
  float sockel = 1.0 - smoothstep( 0.10, 1.45, pp.y + 0.7 * ( putsV( vec2( pq.x * 0.9, 4.2 ) ) - 0.5 ) ), pd = vPuts.a - 0.34 * sockel - pb, pk = fwidth( pb ) + 0.010;
  putsM = ute * smoothstep( - pk, pk, pd ); float kant = ute * smoothstep( - 0.055 - pk, - 0.005, pd ) * ( 1.0 - putsM ), nara = 1.0 - smoothstep( 0.008, 0.05, pw.x + pw.y );
  float rinn = smoothstep( 0.52, 0.86, putsV( vec2( pq.x * 6.0, pq.y * 0.40 ) ) );
  vec3 pf = vPuts.rgb * ( 0.91 + 0.18 * ( putsV( pq * 0.8 + 21.0 ) - 0.2 ) + nara * ( 0.11 * ( putsV( pq * 15.0 ) - 0.5 ) + 0.09 * ( putsV( pq * 47.0 ) - 0.5 ) ) ) * ( 1.0 - 0.17 * rinn );
  pf = mix( pf, pf * vec3( 0.72, 0.74, 0.64 ), 0.75 * sockel ) * ( 0.88 + 0.55 * dot( diffuseColor.rgb, vec3( 0.333 ) ) ) * ( 1.0 + 0.10 * ( 1.0 - smoothstep( 0.0, 0.035, pd ) ) );
  diffuseColor.rgb = mix( diffuseColor.rgb * ( 1.0 - 0.42 * kant ), pf, putsM );
 }
`;
export function putsad(m) {
  const k = m.clone(), forr = m.onBeforeCompile, nyckel = Object.prototype.hasOwnProperty.call(m, 'customProgramCacheKey') ? m.customProgramCacheKey : null; k.name = m.name; k.userData = { ...m.userData, puts: true };
  k.onBeforeCompile = function (s, r) {
    if (forr) forr.call(this, s, r);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n#ifdef USE_INSTANCING\n attribute vec4 aPuts;\n#endif\n varying vec4 vPuts; varying vec3 vPutsP, vPutsN; varying vec2 vPutsF;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vPutsP = position; vPutsN = normal;\n#ifdef USE_INSTANCING\n vPuts = aPuts; vPutsF = fract( instanceMatrix[ 3 ].xz * 0.0731 ) * 40.0;\n#else\n vPuts = vec4( 0.0 ); vPutsF = vec2( 0.0 );\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>' + FORE).replace('#include <map_fragment>', '#include <map_fragment>' + FARG).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix( roughnessFactor, 0.97, putsM );').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = normalize( mix( normal, nonPerturbedNormal, 0.84 * putsM ) );');
  };
  k.customProgramCacheKey = function () { return (nyckel ? nyckel.call(this) : '') + '|puts1'; }; return k;
}
