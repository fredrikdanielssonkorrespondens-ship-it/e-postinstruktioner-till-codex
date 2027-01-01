// Panorama 12 – bergens yta på långt håll: raviner ur en formkarta som är räknad med vattenerosion, torrt och friskt gräs i fläckar, sly i ravinerna
// och kala klippor med tydliga kanter. Allt utom formkartan räknas i bildpunkten, så att ytan har något att visa även i kikarsiktet.
//
//   s.uniforms.uBergN = { value: textur }; s.uniforms.uBergP = { value: new THREE.Vector4(hornX, hornZ, 1 / bredd, 1 / djup) };
//   vec3 k = bergkarta( plats );                 // R, G = ytans riktning i x och z, B = ravin 0 … ås 1. Läses utanför if-satser (mipnivån räknas ur grannpunkterna)
//   vec3 n = bergform( plats, nätets riktning, k, meter per bildpunkt );   vec3 f = bergfarg( plats, n, k.b, meter per bildpunkt );
// Behöver bgh och bgb ur js/fjarran.js.
export const BERGYTA = `
  uniform sampler2D uBergN; uniform vec4 uBergP;
  vec2 bergplats( vec3 v ) { return ( v.xz - uBergP.xy ) * uBergP.zw; }
  float berginne( vec2 u ) { vec2 k = min( u, 1.0 - u ); return smoothstep( 0.0, 0.03, min( k.x, k.y ) ); }
  vec3 bergkarta( vec3 v ) { return texture2D( uBergN, bergplats( v ) ).rgb; }
  // Bergen ses bara från banan i öster: allt mönster läggs från det hållet. Uppifrån skulle det dras ut i branterna och vika sig som pilar över kammarna
  vec2 bergsida( vec3 v ) { return vec2( v.z + 0.20 * v.x, 1.15 * v.y - 0.30 * v.x ); }
  float bgsten( vec2 p ) { return 2.2 * bgb( p * 0.16 ) + 0.9 * bgb( p * 0.49 + 4.0 ); }
  vec3 bergform( vec3 v, vec3 n, vec3 k, float fp ) {
    vec3 b = vec3( k.r * 2.0 - 1.0, 0.0, k.g * 2.0 - 1.0 ); b.y = sqrt( max( 0.04, 1.0 - dot( b.xz, b.xz ) ) ); b = normalize( mix( n, b, berginne( bergplats( v ) ) ) );
    float w = 1.0 - smoothstep( 0.7, 1.6, fp ); if ( w > 0.0 ) { float e = 0.7; vec2 p = bergsida( v ); float h = bgsten( p ), hx = ( bgsten( p + vec2( e, 0.0 ) ) - h ) / e, hy = ( bgsten( p + vec2( 0.0, e ) ) - h ) / e; vec3 g = vec3( 0.20 * hx - 0.30 * hy, 1.15 * hy, hx ); g -= b * dot( g, b ); b = normalize( b - g * 0.42 * w ); }
    return b;
  }
  // högst en buske per ruta (ruta = sidan i meter): x = täckning, y = läget i busken, -1 överst (mot sluttningen) till 1 nederst, z = skuggan på marken nedanför
  vec3 bgbuske( vec2 m, float ruta, float forskjut, float tat, float mjuk, float flik ) {
    vec2 p = m / ruta + forskjut, i = floor( p ), f = p - i; float a = bgh( i ), b = bgh( i + 17.3 ), c = bgh( i + 41.9 ); vec2 d = f - 0.5 - ( vec2( b, c ) - 0.5 ) * 0.36; d.y *= 1.25; float r = 0.14 + 0.13 * fract( a * 7.7 ), l = length( d ) + flik / ruta;
    float finns = step( a, tat ); return vec3( finns * ( 1.0 - smoothstep( r - mjuk / ruta, r + mjuk / ruta, l ) ), - d.y / r, finns * ( 1.0 - smoothstep( r * 0.6, r * 1.5, length( d + vec2( 0.0, r * 0.55 ) ) ) ) );
  }
  // klippans yta: avsatser i relief som lutar lite, enstaka sprickor tvärs över och fläckar i flera storlekar
  float bgklippa( vec2 q, float fp ) {
    vec2 p = vec2( q.x + 0.30 * q.y, q.y - 0.14 * q.x ); p += 5.0 * ( vec2( bgb( q * 0.045 ), bgb( q * 0.045 + 40.0 ) ) - 0.5 ); float f1 = 1.0 - smoothstep( 1.4, 4.5, fp ), f2 = 1.0 - smoothstep( 0.35, 1.2, fp );
    float a = bgb( p * vec2( 0.030, 0.10 ) ), h0 = bgb( p * vec2( 0.055, 0.21 ) + 9.0 ), h1 = bgb( p * vec2( 0.055, 0.21 ) + vec2( 9.0, 9.24 ) ), g0 = bgb( p * vec2( 0.21, 0.62 ) + 3.0 ), g1 = bgb( p * vec2( 0.21, 0.62 ) + vec2( 3.0, 3.26 ) );
    float c = mix( 0.5, bgb( p * vec2( 0.9, 1.4 ) + 3.0 ), f2 ), d = mix( 0.5, bgb( p * vec2( 2.7, 3.6 ) + 6.0 ), 1.0 - smoothstep( 0.12, 0.40, fp ) ), glest = bgb( p * 0.055 + 31.0 );
    float relief = clamp( ( h1 - h0 ) * 2.6, - 1.0, 1.0 ) * f1 + 0.55 * clamp( ( g1 - g0 ) * 2.2, - 1.0, 1.0 ) * f2, tvars = ( 1.0 - smoothstep( 0.0, 0.05, abs( bgb( p * vec2( 0.31, 0.10 ) + 21.0 ) - 0.5 ) ) ) * f2 * smoothstep( 0.60, 0.34, glest );
    return 0.60 + 0.46 * a + 0.24 * relief + 0.26 * ( c - 0.5 ) + 0.18 * ( d - 0.5 ) + 0.16 * h0 - 0.20 * tvars;
  }
  vec3 bergfarg( vec3 v, vec3 n, float dal, float fp ) {
    vec2 p = bergsida( v ); float a = bgb( v.xz * 0.011 + 5.0 ), b = bgb( p * 0.041 + 2.0 ), c = bgb( p * 0.13 + 7.0 ), d = mix( 0.5, bgb( p * 0.42 + 1.0 ), 1.0 - smoothstep( 1.4, 4.5, fp ) ), e = mix( 0.5, bgb( p * 1.9 ), 1.0 - smoothstep( 0.3, 1.2, fp ) );
    float kant = 0.50 * ( b - 0.5 ) + 0.42 * ( c - 0.5 ) + 0.26 * ( d - 0.5 ) + 0.17 * ( e - 0.5 );
    vec3 g = mix( vec3( 0.170, 0.192, 0.086 ), vec3( 0.252, 0.230, 0.122 ), smoothstep( - 0.10, 0.07, kant + 0.7 * ( a - 0.5 ) + 0.55 * ( dal - 0.5 ) ) );      // friskt gräs i sänkorna, torrt på åsarna
    g = mix( g, vec3( 0.160, 0.132, 0.080 ), 0.75 * smoothstep( 0.04, 0.12, kant - 0.8 * ( a - 0.40 ) ) ); g *= 0.76 + 0.22 * d + 0.26 * e;                          // ormbunke i fläckar
    float tat = clamp( 0.10 + 0.75 * smoothstep( 0.54, 0.24, dal ) + 0.45 * smoothstep( 0.54, 0.72, b ), 0.0, 0.9 ) * smoothstep( 235.0, 120.0, v.y ), mj = 0.05 + 0.6 * fp;
    float nara = 1.0 - smoothstep( 0.12, 0.5, fp ), lov = nara > 0.0 ? mix( 0.5, bgb( p * 2.9 + 3.0 ) * 0.55 + bgb( p * 6.7 ) * 0.45, nara ) : 0.5, flik = 1.5 * ( e - 0.5 ) + 0.9 * ( lov - 0.5 ); 
    vec3 b1 = bgbuske( p, 7.4, 0.0, tat, mj, flik ), b2 = bgbuske( p, 4.1, 9.3, tat, mj, flik * 0.7 ), bu = b1.x > b2.x ? b1 : b2; float langt = smoothstep( 1.2, 3.4, fp ), sly = mix( bu.x, tat * 0.26, langt ); g *= 1.0 - 0.34 * max( b1.z, b2.z ) * ( 1.0 - langt );
    vec3 lo = mix( vec3( 0.094, 0.116, 0.050 ), vec3( 0.036, 0.050, 0.024 ), smoothstep( - 0.8, 0.9, bu.y + 1.1 * ( lov - 0.5 ) ) ) * ( 0.62 + 0.36 * d + 0.55 * lov );
    float klippa = smoothstep( 0.00, 0.14, ( 0.775 - n.y ) * 2.3 + ( dal - 0.5 ) * 0.55 + kant * 1.25 ); vec3 st = mix( vec3( 0.300, 0.282, 0.250 ), vec3( 0.268, 0.262, 0.215 ), c ) * bgklippa( p, fp );
    return mix( mix( g, st, klippa ), lo, sly * ( 1.0 - 0.75 * klippa ) );
  }`;
