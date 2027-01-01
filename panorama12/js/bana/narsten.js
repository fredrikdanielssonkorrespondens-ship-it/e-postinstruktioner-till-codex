// Panorama 12 – sten på riktigt nära håll. Sitter man på huk tätt intill en mur är bildens punkter flera millimeter stora och stenen blev suddig (1 januari, när man kan gömma sig bakom muren och titta över).
// Inom ett par meter läggs korn, gropar och små laver ovanpå bilden. De räknas ut i ytans shader, så det behövs ingen ny bild, och längre bort kostar det ingenting.
export const NARSTEN = { nara: 0.9, borta: 2.6, farg: 0.5, djup: 0.0016 };      // meter: full styrka hit, borta härifrån. Hur mycket färgen varierar, och hur djupa gropar ljuset ser (m)
export const arSten = m => /stenmur|byggdelar|sten_nara|granit|kronsten|rassten|NO_mur/.test((m && m.name) || '');
const HUVUD = `
varying vec3 vStenP;
float stenH( vec3 p ) { p = fract( p * vec3( 0.1031, 0.1030, 0.0973 ) ); p += dot( p, p.yxz + 33.33 ); return fract( ( p.x + p.y ) * p.z ); }
float stenB( vec3 p ) { vec3 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( mix( stenH( i ), stenH( i + vec3( 1, 0, 0 ) ), f.x ), mix( stenH( i + vec3( 0, 1, 0 ) ), stenH( i + vec3( 1, 1, 0 ) ), f.x ), f.y ), mix( mix( stenH( i + vec3( 0, 0, 1 ) ), stenH( i + vec3( 1, 0, 1 ) ), f.x ), mix( stenH( i + vec3( 0, 1, 1 ) ), stenH( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z ); }
float stenNk = 0.0, stenHojd = 0.0;
`;
const FARG = S => `
 { float nD = length( vViewPosition ); if ( nD < ${S.borta.toFixed(2)} ) { stenNk = 1.0 - smoothstep( ${S.nara.toFixed(2)}, ${S.borta.toFixed(2)}, nD );
   vec3 q = mod( vStenP, 24.0 ); float a = stenB( q * 23.0 ), b = stenB( q * 61.0 + 7.1 ), c = stenB( q * 157.0 + 3.7 ), d = stenB( q * 390.0 + 1.9 ), fin = 1.0 - smoothstep( 0.35, 1.1, nD );
   stenHojd = a * 0.9 + b * 0.8 + c * 0.5 * mix( 0.4, 1.0, fin ) + d * 0.28 * fin; float grop = smoothstep( 0.30, 0.16, b * 0.65 + c * 0.35 );
   float k = ( a - 0.5 ) * 0.35 + ( b - 0.5 ) * 0.45 + ( c - 0.5 ) * 0.5 + ( d - 0.5 ) * 0.45 * fin - grop * 0.34; diffuseColor.rgb *= 1.0 + stenNk * k * ${(S.farg * 1.7).toFixed(2)};
   float lav = smoothstep( 0.70, 0.80, stenB( q * 11.0 + 20.0 ) * 0.6 + b * 0.4 ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.42, 0.43, 0.34 ) * ( 0.7 + 0.6 * c ), lav * stenNk * 0.38 ); stenHojd -= grop * 0.8; } }
`;
const NORMAL = S => `
 { vec3 sX = dFdx( - vViewPosition ), sY = dFdy( - vViewPosition ), r1 = cross( sY, normal ), r2 = cross( normal, sX ); float det = dot( sX, r1 ) * faceDirection, hx = dFdx( stenHojd ) * ${S.djup.toFixed(5)} * stenNk, hy = dFdy( stenHojd ) * ${S.djup.toFixed(5)} * stenNk;
   if ( stenNk > 0.01 ) normal = normalize( max( abs( det ), 1e-12 ) * normal - sign( det ) * ( hx * r1 + hy * r2 ) ); }
`;
export function narsten(m, S = NARSTEN) {
  if (!arSten(m) || m.narsten || !m.map) return false; m.narsten = true; const forr = m.onBeforeCompile, nyckel = Object.prototype.hasOwnProperty.call(m, 'customProgramCacheKey') ? m.customProgramCacheKey : null;
  m.onBeforeCompile = function (s, r) {
    if (forr) forr.call(this, s, r); if (!s.fragmentShader.includes('#include <map_fragment>') || !s.fragmentShader.includes('#include <normal_fragment_maps>')) return;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vStenP;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vStenP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>' + HUVUD).replace('#include <map_fragment>', '#include <map_fragment>' + FARG(S)).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>' + NORMAL(S));
  };
  m.customProgramCacheKey = function () { return (nyckel ? nyckel.call(this) : '') + '|narsten1'; }; m.needsUpdate = true; return true;
}
