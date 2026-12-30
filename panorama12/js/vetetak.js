// Panorama 12 – vetefältets tak: en ojämn yta av ax i axens höjd, på banor som har rutorna "vetetak". Utan den ser ett fält uppifrån ut som en vävd matta av lappar.
// Ytan ligger under de högsta axen (korten och stråna sticker upp ur den), syns bara uppifrån, och är bara utseende: den som ligger i vetet är dold av samma hinder som förut.
// Där någon har krupit öppnar sig taket (js/spar.js). Vinden syns som ljusa och mörka vågor som drar över fältet.
export function vetetakYta(THREE, m, { spar = null, vind = null } = {}) {
  const forr = m.onBeforeCompile, nyckel = Object.prototype.hasOwnProperty.call(m, 'customProgramCacheKey') ? m.customProgramCacheKey : null;
  m.onBeforeCompile = function (s, r) {
    if (forr) forr.call(this, s, r); if (spar) Object.assign(s.uniforms, spar); s.uniforms.uVindT = vind || { value: new THREE.Vector4() };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vTakW; varying float vTakY;').replace('#include <begin_vertex>', '#include <begin_vertex>\n { vec4 tw = modelMatrix * vec4( position, 1.0 ); vTakW = tw.xz; vTakY = tw.y; }');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vTakW; varying float vTakY; uniform vec4 uVindT; ${spar ? 'uniform sampler2D uSpar; uniform vec4 uSparR; uniform vec2 uSparT;' : ''}`)
      .replace('#include <map_fragment>', `
      float nara = length( vTakW - cameraPosition.xz ); vec3 tA = texture2D( map, vMapUv ).rgb, tB = texture2D( map, vMapUv * 0.231 + 0.37 ).rgb; const vec3 LL = vec3( 0.2126, 0.7152, 0.0722 ); float dj = dot( tA, LL ) / 0.2095, st = dot( tB, LL ) / 0.2095;
      ${spar ? `if ( uSparT.y > 0.5 ) { vec4 sp = texture2D( uSpar, ( vTakW - uSparR.xy ) * uSparR.zw ); float al = uSparT.x - ( sp.a * 255.0 - 1.0 ) * 4.0, l = sp.r * mix( 1.0, 0.45, smoothstep( 4.0, 45.0, al ) ); if ( l * ( 0.75 + 0.5 * dj ) > 0.36 ) discard; }` : ''}
      #ifdef USE_COLOR_ALPHA
        if ( vColor.a * 1.5 < 0.42 + 0.5 * ( 1.2 - min( dj, 1.2 ) ) ) discard;      // ojämn kant, inget rakt streck
      #endif
      if ( nara < 0.75 + 0.75 * dj && length( vViewPosition ) < 3.0 ) discard;      // runt den som står i vetet är det nertrampat
      if ( ( 1.0 - smoothstep( 0.24, 0.56, cameraPosition.y - vTakY ) ) * ( 1.0 - smoothstep( 7.0, 20.0, nara ) ) > 0.10 + 0.62 * clamp( dj - 0.35, 0.0, 1.4 ) ) discard;      // på huk ser man längs taket: där blir det annars ett galler i ögonhöjd
      float nv = abs( dot( normalize( vNormal ), normalize( vViewPosition ) ) ); vec3 fin = mix( vec3( dj ), tA / vec3( 0.3164, 0.1938, 0.0496 ), 0.45 );
      float vg = sin( dot( vTakW, vec2( 0.105, 0.062 ) ) - uVindT.x * 0.85 + 1.6 * sin( dot( vTakW, vec2( - 0.031, 0.047 ) ) + uVindT.x * 0.11 ) ), vh = sin( dot( vTakW, vec2( 0.31, 0.17 ) ) - uVindT.x * 1.9 );
      diffuseColor.rgb *= vec3( 0.485, 0.345, 0.133 ) * mix( vec3( 1.0 ), fin, mix( 0.42, 0.92, smoothstep( 0.04, 0.55, nv ) ) ) * mix( 1.0, st, 0.32 ) * ( 1.0 + uVindT.y * ( 0.055 * vg + 0.03 * vg * vh ) );`);
  };
  m.customProgramCacheKey = function () { return (nyckel ? nyckel.call(this) : '') + '|vetetak3' + (spar ? 's' : ''); }; m.needsUpdate = true; return m;
}
// Berg i dagen och stenblock. Samma bild i tre storlekar, så att inget mönster upprepas. Berget tittar fram ur gräset där stenen är som högst, i stället för att tonas ut som en grå fläck.
// Blocken får mossa på ovansidan och mörknar mot gräset vid foten, så att de ser ut att ligga i marken.
export function bergYta(THREE, m) {
  const block = m.name === 'N44_granit', forr = m.onBeforeCompile, nyckel = Object.prototype.hasOwnProperty.call(m, 'customProgramCacheKey') ? m.customProgramCacheKey : null;
  m.onBeforeCompile = function (s, r) {
    if (forr) forr.call(this, s, r);
    if (block) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vFot;').replace('#include <begin_vertex>', `#include <begin_vertex>
      mat4 fM = modelMatrix;
      #ifdef USE_INSTANCING
        fM = modelMatrix * instanceMatrix;
      #endif
      vFot = vec2( position.y * length( fM[ 1 ].xyz ), normalize( mat3( fM ) * normal ).y );`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + (block ? 'varying vec2 vFot;' : '')).replace('#include <map_fragment>', `
      vec3 bA = texture2D( map, vMapUv ).rgb, bB = texture2D( map, vMapUv * 0.23 + 0.21 ).rgb, bC = texture2D( map, vMapUv * 3.7 + 0.6 ).rgb; const vec3 BL = vec3( 0.2126, 0.7152, 0.0722 ); float bl = dot( bA, BL ), bg = dot( bB, BL ), bh = dot( bC, BL ), bm = max( dot( textureLod( map, vec2( 0.5 ), 9.0 ).rgb, BL ), 0.02 );
      float bk = ( bg / bm - 1.0 ) * 0.9 + ( bl / bm - 1.0 ) * 0.45 + ( bh / bm - 1.0 ) * 0.12;
      diffuseColor.rgb *= bA * mix( 0.70, 1.25, smoothstep( 0.45, 1.5, bg / bm ) ) * mix( 0.8, 1.2, smoothstep( 0.4, 1.6, bh / bm ) ) * vec3( 1.02, 1.03, 1.0 );
      ${block ? `float mo = smoothstep( 0.55, 0.95, vFot.y + 0.35 * bk ) * 0.55, fo = 1.0 - smoothstep( 0.03, 0.42, vFot.x + 0.12 * bk );
      diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.105, 0.108, 0.042 ) * ( 0.7 + 0.5 * bl / bm ), mo ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.085, 0.080, 0.038 ), 0.75 * fo );` : ''}`)
      .replace('#include <color_fragment>', `#if defined( USE_COLOR_ALPHA )
        diffuseColor.rgb *= vColor.rgb; diffuseColor.a *= smoothstep( 0.38, 0.62, vColor.a * 1.08 + bk * 0.75 - 0.10 );
      #elif defined( USE_COLOR )
        diffuseColor.rgb *= vColor;
      #endif`);
  };
  m.customProgramCacheKey = function () { return (nyckel ? nyckel.call(this) : '') + (block ? '|block1' : '|berg2'); }; m.needsUpdate = true; return m;
}
