// Panorama 12 – bryter upp en väggbild som upprepas. Huset vid brons stenvägg har en bild som är tre meter bred, och samma ljusa putsfläckar kom tillbaka två eller tre gånger på varje vägg.
// Här läses bilden på ett ställe till i vissa fläckar av väggen, utan att stenarna ändrar storlek. Skarven följer stenarna: den ljusare av de två vinner i kanten.
// Ett extra uppslag i färgbilden och ett i reliefen, bara på den här ytan. Samma i alla nivåer, så inget hoppar när huset byter nivå.
export function brytUpp(THREE, m, { flytt = [0.43, 0.285], ruta = 1.9 } = {}) {
  if (m.userData.uppbruten) return m; m.userData.uppbruten = true; const forr = m.onBeforeCompile, nyckel = Object.prototype.hasOwnProperty.call(m, 'customProgramCacheKey') ? m.customProgramCacheKey : null, f = `vec2( ${flytt[0].toFixed(3)}, ${flytt[1].toFixed(3)} )`;
  m.onBeforeCompile = function (s, r) {
    if (forr) forr.call(this, s, r);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n varying vec3 vMurP, vMurN;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vMurP = position; vMurN = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
 varying vec3 vMurP, vMurN;
 float murH( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
 float murV( vec2 p ) { vec2 i = floor( p ), g = p - i; g = g * g * ( 3.0 - 2.0 * g ); return mix( mix( murH( i ), murH( i + vec2( 1.0, 0.0 ) ), g.x ), mix( murH( i + vec2( 0.0, 1.0 ) ), murH( i + vec2( 1.0, 1.0 ) ), g.x ), g.y ); }`)
      .replace('#include <map_fragment>', `float murM = 0.0;
 #ifdef USE_MAP
 { vec2 mp = abs( vMurN.x ) > abs( vMurN.z ) ? vec2( vMurP.z + 17.0 * sign( vMurN.x ), vMurP.y ) : vec2( vMurP.x + 41.0 * sign( vMurN.z ), vMurP.y );
   vec4 mA = texture2D( map, vMapUv ), mB = texture2D( map, vMapUv + ${f} ); float mn = 0.72 * murV( mp / ${ruta.toFixed(2)} ) + 0.28 * murV( mp / ${(ruta * 0.37).toFixed(3)} + 9.1 );
   murM = smoothstep( - 0.035, 0.035, mn - 0.50 + 0.22 * dot( mB.rgb - mA.rgb, vec3( 0.333 ) ) ); diffuseColor *= mix( mA, mB, murM ); }
 #endif`)
      .replace('#include <normal_fragment_maps>', THREE.ShaderChunk.normal_fragment_maps.replace('texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;\n\tmapN.xy', `mix( texture2D( normalMap, vNormalMapUv ).xyz, texture2D( normalMap, vNormalMapUv + ${f} ).xyz, murM ) * 2.0 - 1.0;\n\tmapN.xy`));
  };
  m.customProgramCacheKey = function () { return (nyckel ? nyckel.call(this) : '') + '|mur1' + flytt + ruta; }; m.needsUpdate = true; return m;
}
