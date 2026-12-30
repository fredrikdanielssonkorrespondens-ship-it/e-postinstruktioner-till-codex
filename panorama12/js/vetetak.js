// Panorama 12 – vetefältets tak: en ojämn yta av ax i axens höjd, på banor som har rutorna "vetetak". Utan den ser ett fält uppifrån ut som en vävd matta av lappar.
// Ytan ligger under de högsta axen (korten och stråna sticker upp ur den), syns bara uppifrån, och är bara utseende: den som ligger i vetet är dold av samma hinder som förut.
// Där någon har krupit öppnar sig taket (js/spar.js). Vinden syns som ljusa och mörka vågor som drar över fältet.
export function vetetakYta(THREE, m, { spar = null, vind = null } = {}) {
  const forr = m.onBeforeCompile, nyckel = Object.prototype.hasOwnProperty.call(m, 'customProgramCacheKey') ? m.customProgramCacheKey : null;
  m.onBeforeCompile = function (s, r) {
    if (forr) forr.call(this, s, r); if (spar) Object.assign(s.uniforms, spar); s.uniforms.uVindT = vind || { value: new THREE.Vector4() };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vTakW; varying float vTakY, vTakK;').replace('#include <begin_vertex>', '#include <begin_vertex>\n { vec4 tw = modelMatrix * vec4( position, 1.0 ); vTakW = tw.xz; vTakY = tw.y; vTakK = 1.35 / projectionMatrix[ 1 ][ 1 ]; }');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vTakW; varying float vTakY, vTakK; uniform vec4 uVindT; ${spar ? 'uniform sampler2D uSpar; uniform vec4 uSparR; uniform vec2 uSparT;' : ''}`)
      .replace('#include <map_fragment>', `
      float nara = length( vTakW - cameraPosition.xz ); vec3 tA = texture2D( map, vMapUv ).rgb, tB = texture2D( map, vMapUv * 0.231 + 0.37 ).rgb; const vec3 LL = vec3( 0.2126, 0.7152, 0.0722 ); float dj = dot( tA, LL ) / 0.2095, st = dot( tB, LL ) / 0.2095;
      // på håll syntes bildens upprepning som ett rutnät: där blandas samma bild in vriden och i andra storlekar, i stora oregelbundna fält
      float langt = smoothstep( 9.0, 38.0, nara ); vec3 tC = tA; if ( langt > 0.0 ) { tC = texture2D( map, mat2( 0.7986, 0.6018, - 0.6018, 0.7986 ) * vMapUv * 0.63 + 0.19 ).rgb; vec3 tD = texture2D( map, mat2( 0.2756, 0.9613, - 0.9613, 0.2756 ) * vMapUv * 0.061 + 0.43 ).rgb; float ds = dot( tD, LL ) / 0.2095, by = smoothstep( 0.38, 0.62, 0.5 + 0.34 * sin( dot( vTakW, vec2( 0.117, 0.053 ) ) + 1.9 * sin( dot( vTakW, vec2( - 0.049, 0.083 ) ) ) ) + 0.5 * ( ds - 1.0 ) ); tC = mix( tA, tC, by ); st = mix( st, 0.5 * st + 0.5 * ds, langt ); }
      ${spar ? `if ( uSparT.y > 0.5 ) { vec4 sp = texture2D( uSpar, ( vTakW - uSparR.xy ) * uSparR.zw ); float al = uSparT.x - ( sp.a * 255.0 - 1.0 ) * 4.0, l = sp.r * mix( 1.0, 0.45, smoothstep( 4.0, 45.0, al ) ); if ( l * ( 0.75 + 0.5 * dj ) > 0.36 ) discard; }` : ''}
      #ifdef USE_COLOR_ALPHA
        if ( vColor.a * 1.5 < 0.42 + 0.5 * ( 1.2 - min( dj, 1.2 ) ) ) discard;      // ojämn kant, inget rakt streck
        if ( vColor.a < 0.90 * ( 1.0 - smoothstep( 14.0, 48.0, nara * vTakK ) ) * ( 0.80 + 0.30 * min( dj, 1.3 ) ) ) discard;      // takets nedersta kant hänger framför stråna: på nära håll såg den ut som ljust konfetti
      #endif
      float opp = length( vViewPosition ) < 8.0 ? 1.0 - smoothstep( 1.4, 5.6, nara ) : 0.0; if ( opp > 0.70 || dj < opp * 1.75 ) discard; dj = mix( dj, min( dj, 1.05 ), min( 1.0, opp * 3.0 ) );      // runt den som står i vetet öppnar sig taket, så att man ser ner bland stråna
      if ( ( 1.0 - smoothstep( 0.24, 0.56, cameraPosition.y - vTakY ) ) * ( 1.0 - smoothstep( 7.0, 20.0, nara ) ) > 0.10 + 0.62 * clamp( dj - 0.35, 0.0, 1.4 ) ) discard;      // på huk ser man längs taket: där blir det annars ett galler i ögonhöjd
      float nv = abs( dot( normalize( vNormal ), normalize( vViewPosition ) ) ); vec3 tF = mix( tA, tC, langt ); float dF = mix( dj, dot( tF, LL ) / 0.2095, langt ), jamn = 0.86 * smoothstep( 0.011, 0.042, length( dFdx( vMapUv ) ) ); vec3 fin = mix( mix( vec3( dF ), tF / vec3( 0.3164, 0.1938, 0.0496 ), 0.45 ), vec3( 1.0 ), jamn );
      float vg = sin( dot( vTakW, vec2( 0.105, 0.062 ) ) - uVindT.x * 0.85 + 1.6 * sin( dot( vTakW, vec2( - 0.031, 0.047 ) ) + uVindT.x * 0.11 ) ), vh = sin( dot( vTakW, vec2( 0.31, 0.17 ) ) - uVindT.x * 1.9 );
      diffuseColor.rgb *= vec3( 0.485, 0.345, 0.133 ) * mix( vec3( 1.0 ), fin, mix( 0.42, 0.92, smoothstep( 0.04, 0.55, nv ) ) ) * mix( 1.0, st, 0.32 ) * ( 1.0 + uVindT.y * ( 0.055 * vg + 0.03 * vg * vh ) );`);
  };
  m.customProgramCacheKey = function () { return (nyckel ? nyckel.call(this) : '') + '|vetetak6' + (spar ? 's' : ''); }; m.needsUpdate = true; return m;
}
// Vetets kort är långa raka remsor. Uppifrån och på håll syns de bara som ett galler av tunna streck: då sjunker de ner under taket, som ser rätt ut därifrån.
// Genom kikarsiktet räknas avståndet om efter förstoringen, så där står axen kvar.
export const KORTUPP = { vinkel: [0.07, 0.17], fran: [22, 60], ner: 0.62 };
export function kortUnderTak(m) {
  const forr = m.onBeforeCompile, nyckel = Object.prototype.hasOwnProperty.call(m, 'customProgramCacheKey') ? m.customProgramCacheKey : null, K = KORTUPP, f = v => v.toFixed(3);
  m.onBeforeCompile = function (s, r) {
    if (forr) forr.call(this, s, r);
    s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        { vec3 kp = ( modelMatrix * instanceMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ) ).xyz; float ka = max( length( kp.xz - cameraPosition.xz ), 1.0 );
          transformed.y *= 1.0 - ${f(K.ner)} * smoothstep( ${f(K.vinkel[0])}, ${f(K.vinkel[1])}, ( cameraPosition.y - kp.y ) / ka ) * smoothstep( ${f(K.fran[0])}, ${f(K.fran[1])}, ka * 1.35 / projectionMatrix[ 1 ][ 1 ] ); }
      #endif`);
  };
  m.customProgramCacheKey = function () { return (nyckel ? nyckel.call(this) : '') + '|undertak1'; }; m.needsUpdate = true; return m;
}
// Berg i dagen och stenblock. Samma bild i tre storlekar, så att inget mönster upprepas. Berget tittar fram ur gräset där stenen är som högst, i stället för att tonas ut som en grå fläck.
// Blocken får mossa på ovansidan och mörknar mot gräset vid foten, så att de ser ut att ligga i marken.
export function bergYta(THREE, m) {
  const block = m.name === 'N44_granit', forr = m.onBeforeCompile, nyckel = Object.prototype.hasOwnProperty.call(m, 'customProgramCacheKey') ? m.customProgramCacheKey : null;
  // Bilden läggs från tre håll efter världens mått (inte efter modellens egen utbredning). Stora block blev annars suddiga, och på branten drogs bilden ut till streck.
  m.onBeforeCompile = function (s, r) {
    if (forr) forr.call(this, s, r);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vFot; varying vec3 vBv, vBn;').replace('#include <begin_vertex>', `#include <begin_vertex>
      mat4 fM = modelMatrix;
      #ifdef USE_INSTANCING
        fM = modelMatrix * instanceMatrix;
      #endif
      vBv = ( fM * vec4( position, 1.0 ) ).xyz; vBn = normalize( mat3( fM ) * normal ); vFot = vec2( position.y * length( fM[ 1 ].xyz ), vBn.y );`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vFot; varying vec3 vBv, vBn; vec3 bw;
      vec3 tre( sampler2D t, vec3 p ) { return texture2D( t, p.zy ).rgb * bw.x + texture2D( t, p.xz ).rgb * bw.y + texture2D( t, p.yx + 0.37 ).rgb * bw.z; }`).replace('#include <map_fragment>', `
      bw = pow( abs( normalize( vBn ) ), vec3( 4.0 ) ); bw /= bw.x + bw.y + bw.z; float bAv = length( vViewPosition ); vec3 bP = vBv * ${block ? '0.46' : '0.40'};
      vec3 bA = tre( map, bP ), bB = tre( map, vBv * ${block ? '0.083' : '0.069'} + 0.21 ); const vec3 BL = vec3( 0.2126, 0.7152, 0.0722 ); float bm = max( dot( textureLod( map, vec2( 0.5 ), 9.0 ).rgb, BL ), 0.02 ), bN = 1.0 - smoothstep( 5.0, 16.0, bAv ), bh = bm; if ( bN > 0.0 ) bh = mix( bm, dot( tre( map, bP * 4.3 + 0.6 ), BL ), bN );
      float bl = dot( bA, BL ), bg = dot( bB, BL ), bk = ( bg / bm - 1.0 ) * 0.9 + ( bl / bm - 1.0 ) * 0.45 + ( bh / bm - 1.0 ) * 0.12;
      diffuseColor.rgb *= bA * mix( 0.70, 1.25, smoothstep( 0.45, 1.5, bg / bm ) ) * mix( 0.62, 1.36, smoothstep( 0.35, 1.7, bh / bm ) ) * vec3( 1.02, 1.03, 1.0 );
      ${block ? `float mo = smoothstep( 0.55, 0.95, vFot.y + 0.35 * bk ) * 0.55, fo = 1.0 - smoothstep( 0.03, 0.42, vFot.x + 0.12 * bk );
      diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.105, 0.108, 0.042 ) * ( 0.7 + 0.5 * bl / bm ), mo ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.085, 0.080, 0.038 ), 0.75 * fo );` : ''}`)
      .replace('#include <normal_fragment_maps>', `
      #ifdef USE_NORMALMAP_TANGENTSPACE
        { vec3 nX = texture2D( normalMap, bP.zy ).xyz * 2.0 - 1.0, nY = texture2D( normalMap, bP.xz ).xyz * 2.0 - 1.0, nZ = texture2D( normalMap, bP.yx + 0.37 ).xyz * 2.0 - 1.0; vec3 dN = vec3( 0.0, nX.y, nX.x ) * bw.x + vec3( nY.x, 0.0, nY.y ) * bw.y + vec3( nZ.y, nZ.x, 0.0 ) * bw.z;
          if ( bN > 0.0 ) { vec3 q = bP * 4.3 + 0.6, mX = texture2D( normalMap, q.zy ).xyz * 2.0 - 1.0, mY = texture2D( normalMap, q.xz ).xyz * 2.0 - 1.0, mZ = texture2D( normalMap, q.yx + 0.37 ).xyz * 2.0 - 1.0; dN += 0.6 * bN * ( vec3( 0.0, mX.y, mX.x ) * bw.x + vec3( mY.x, 0.0, mY.y ) * bw.y + vec3( mZ.y, mZ.x, 0.0 ) * bw.z ); }
          { vec3 q = vBv * ${block ? '0.083' : '0.069'} + 0.21, mX = texture2D( normalMap, q.zy ).xyz * 2.0 - 1.0, mY = texture2D( normalMap, q.xz ).xyz * 2.0 - 1.0, mZ = texture2D( normalMap, q.yx ).xyz * 2.0 - 1.0; dN += ${block ? '0.35' : '0.95'} * ( vec3( 0.0, mX.y, mX.x ) * bw.x + vec3( mY.x, 0.0, mY.y ) * bw.y + vec3( mZ.y, mZ.x, 0.0 ) * bw.z ); }      // stora former i berget: syns i kikarsiktet
          normal = normalize( normal + ( viewMatrix * vec4( dN * normalScale.x * 1.15, 0.0 ) ).xyz ); }
      #endif`)
      .replace('#include <color_fragment>', `#if defined( USE_COLOR_ALPHA )
        diffuseColor.rgb *= vColor.rgb; { float bd = mix( 0.045, 0.12, smoothstep( 8.0, 60.0, bAv ) ); diffuseColor.a *= smoothstep( 0.5 - bd, 0.5 + bd, vColor.a * 1.08 + bk * 0.75 - 0.10 + bN * 0.16 * ( bh / bm - 1.0 ) ) * smoothstep( 0.03, 0.26, vColor.a ); }      // sista delen: berget ska ha tonat ut helt innan nätet tar slut, annars syns en rak kant mot gräset
      #elif defined( USE_COLOR )
        diffuseColor.rgb *= vColor;
      #endif`);
  };
  m.customProgramCacheKey = function () { return (nyckel ? nyckel.call(this) : '') + (block ? '|block5' : '|berg6'); }; m.needsUpdate = true; return m;
}
