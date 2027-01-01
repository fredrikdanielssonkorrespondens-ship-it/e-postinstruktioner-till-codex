// Panorama 12 – kritklipporna vid havet: lager av krita och flinta, rinningar, jord som runnit ner från kanten, vita ras och gräs som hänger ner i ravinerna.
// Allt räknas i bildpunkten, i meter längs kusten och meter nedanför klippkanten, så att väggen är skarp även i kikarsiktet. Formen kommer ur fjarran/klippa.glb.
//
//   krs:  x = meter längs kusten, y = meter nedanför kanten (minus = inåt land)
//   krit: x = klippvägg 0–1, y = ravin 0–1, z = rasbrant 0–1, w = strand 0–1
// Behöver bgh och bgb ur js/fjarran.js.
export const KRITYTA = `
  varying vec2 vKrs; varying vec4 vKrit; uniform float uHavY;
  // väggens relief i meter: lodräta fåror, avsatser vid de tjocka lagren och skrovlighet
  float krlager( vec2 q, float hs ) { float l = ( hs + 0.05 * q.x + 3.0 * bgb( vec2( q.x * 0.017, 4.0 ) ) + 0.7 * bgb( vec2( q.x * 0.11, 9.0 ) ) ) / 10.4; return l + 0.18 * sin( l * 2.6 + 0.9 ); }
  float krform( vec2 q, float hs, float fin ) {
    float b = fract( krlager( q, hs ) ); return 1.30 * bgb( q * vec2( 0.30, 0.030 ) ) + 0.50 * bgb( q * vec2( 0.74, 0.060 ) + 7.0 ) + 0.55 * smoothstep( 0.0, 0.07, b ) * smoothstep( 1.0, 0.25, b ) + fin * 0.07 * bgb( q * vec2( 2.3, 1.1 ) + 11.0 );
  }
  vec3 kritnormal( vec3 v, vec3 n, float fp ) {
    float hs = v.y - uHavY, e = 0.35 + 0.5 * fp, fin = 1.0 - smoothstep( 0.25, 0.9, fp ), h = krform( vKrs, hs, fin ); vec3 langs = normalize( vec3( - n.z, 0.0, n.x ) + 1e-4 );
    float ds = ( krform( vKrs + vec2( e, 0.0 ), hs, fin ) - h ) / e, dy = ( krform( vKrs - vec2( 0.0, e ), hs + e, fin ) - h ) / e; vec2 r = vec2( dot( dFdx( v ), langs ), dot( dFdy( v ), langs ) ), sx = vec2( dFdx( vKrs.x ), dFdy( vKrs.x ) ); float hall = dot( r, sx ) < 0.0 ? - 1.0 : 1.0;
    vec3 g = langs * ds * hall + vec3( 0.0, dy, 0.0 ); g -= n * dot( g, n ); return normalize( n - g * 0.62 * vKrit.x );
  }
  // gräset på själva väggen: mönstret läggs från sidan, annars dras det ut till strimmor
  vec3 kritgras( vec3 f, float fp ) { return f * ( 0.50 + 0.42 * bgb( vKrs * vec2( 0.62, 0.42 ) + 6.0 ) + 0.40 * mix( 0.5, bgb( vKrs * vec2( 3.1, 1.7 ) ), 1.0 - smoothstep( 0.12, 0.5, fp ) ) ); }
  // färgen i x, y, z och hur mycket gräs som täcker i w
  vec4 kritfarg( vec3 v, vec3 n, float fp ) {
    vec2 q = vKrs; float hs = v.y - uHavY, ned = q.y, f1 = 1.0 - smoothstep( 0.6, 2.2, fp ), f2 = 1.0 - smoothstep( 0.18, 0.7, fp );
    float a = bgb( q * vec2( 0.021, 0.034 ) + 2.0 ), b = bgb( q * vec2( 0.085, 0.12 ) + 5.0 ), c = mix( 0.5, bgb( q * vec2( 0.37, 0.46 ) + 1.0 ), f1 ), d = mix( 0.5, bgb( q * vec2( 1.5, 1.8 ) + 8.0 ), f2 ), e = mix( 0.5, bgb( q * vec2( 5.2, 6.3 ) ), 1.0 - smoothstep( 0.06, 0.25, fp ) );
    vec3 f = mix( vec3( 0.400, 0.368, 0.292 ), vec3( 0.530, 0.505, 0.430 ), smoothstep( 0.34, 0.66, 0.55 * b + 0.45 * a ) ) * ( 0.78 + 0.17 * c + 0.10 * d + 0.16 * e );
    float l = krlager( q, hs ), lb = fract( l ), lager = smoothstep( 0.0, 0.03, lb ) * smoothstep( 0.13, 0.07, lb ) * smoothstep( 0.30, 0.52, bgb( vec2( q.x * 0.045, floor( l ) * 7.3 ) ) + 0.15 * ( c - 0.5 ) ); f = mix( f, vec3( 0.250, 0.222, 0.165 ), 0.62 * lager * ( 0.22 + 0.78 * smoothstep( 0.25, 0.75, bgh( vec2( floor( l ), 5.0 ) ) ) ) * ( 1.0 - 0.70 * vKrit.y ) );      // de tjocka, mörkare lagren: olika starka, svagast i ravinerna
    float fl = l * 5.6 + 0.36 * sin( l * 5.1 + 1.3 ) + 0.10 * ( c - 0.5 ), av = abs( fract( fl ) - 0.5 ) * 1.86, br = max( 0.10, 0.75 * fp ), flinta = ( 1.0 - smoothstep( br * 0.5, br, av ) ) * min( 1.0, 0.16 / br ) * smoothstep( 0.36, 0.56, bgb( vec2( q.x * 0.17, floor( fl ) * 3.1 ) ) + 0.5 * ( d - 0.5 ) ); f = mix( f, vec3( 0.080, 0.075, 0.068 ), 0.85 * flinta * ( 0.30 + 0.70 * smoothstep( 0.32, 0.62, bgh( vec2( floor( fl ), 17.0 ) ) ) ) * ( 1.0 - 0.65 * vKrit.y ) );      // flintbanden: olika långt emellan, olika starka och svagast i ravinerna, annars bildar de rutor med fårorna
    float rad = floor( fl ), bx = q.x / ( 1.3 + 1.7 * bgh( vec2( rad, 3.0 ) ) ) + 5.0 * bgh( vec2( rad, 9.0 ) ) + 0.55 * ( c - 0.5 ), blk = bgh( vec2( floor( bx ), rad ) ), fog = 1.0 - smoothstep( 0.03, 0.05 + 0.6 * fp, min( fract( bx ), 1.0 - fract( bx ) ) );
    f *= 1.0 + f1 * 0.13 * ( blk - 0.5 ) - f2 * 0.20 * fog * smoothstep( 0.45, 0.60, bgb( q * 0.31 + 29.0 ) );      // sprickor delar lagren i block av olika längd
    float rinn = bgb( vec2( q.x * 0.50 + 0.6 * b, ned * 0.030 ) + 13.0 ), smal = mix( 0.5, bgb( vec2( q.x * 1.9, ned * 0.05 ) + 3.0 ), f1 ); f *= 1.0 - 0.30 * smoothstep( 0.52, 0.80, rinn ) - 0.16 * smoothstep( 0.56, 0.86, smal ) * smoothstep( 40.0, 6.0, ned );      // regnvattnets strimmor
    float jord = smoothstep( 0.0, 0.34, 1.55 * bgb( vec2( q.x * 0.075, 3.0 ) ) + 0.45 * vKrit.y - 0.62 - ned * 0.030 + 0.55 * ( c - 0.5 ) + 0.4 * ( smal - 0.5 ) ); f = mix( f, vec3( 0.245, 0.182, 0.098 ) * ( 0.75 + 0.5 * d ), 0.66 * jord );      // jorden ovanifrån
    f = mix( f, vec3( 0.205, 0.212, 0.142 ) * ( 0.8 + 0.4 * c ), 0.55 * smoothstep( 0.55, 0.78, a + 0.30 * vKrit.y + 0.22 * ( b - 0.5 ) ) );      // gammal, grågrön krita
    float ar = smoothstep( 0.66, 0.78, bgb( q * vec2( 0.082, 0.036 ) + vec2( 31.0, 17.0 ) ) + 0.22 * ( c - 0.5 ) + 0.20 * ( b - 0.5 ) + 0.10 * ( d - 0.5 ) ); f = mix( f, vec3( 0.570, 0.545, 0.475 ) * ( 0.80 + 0.26 * c + 0.12 * d ), 0.62 * ar );      // färska, vita ärr
    f *= 1.0 - 0.50 * vKrit.y * vKrit.x; float ras = smoothstep( 0.30, 0.62, vKrit.z + 0.35 * ( c - 0.5 ) ), vaxt = smoothstep( 0.55, 0.72, 0.30 * b + 0.26 * bgb( q * 0.23 + 19.0 ) + 0.30 * bgb( vec2( v.x + v.z, hs * 1.6 ) * 0.42 + 3.0 ) + 0.14 * d );
    f = mix( f, mix( vec3( 0.470, 0.445, 0.375 ) * ( 0.62 + 0.45 * d + 0.35 * e ), vec3( 0.135, 0.150, 0.068 ) * ( 0.7 + 0.6 * c ), vaxt * 0.85 ), ras );      // rasbranten: vit skärv och ogräs
    float vat = smoothstep( 5.4, 1.9, hs + 2.6 * ( b - 0.5 ) + 1.6 * ( c - 0.5 ) ); f = mix( f, mix( vec3( 0.170, 0.170, 0.125 ), vec3( 0.075, 0.088, 0.050 ), smoothstep( 2.6, 0.8, hs + c ) ) * ( 0.65 + 0.6 * c + 0.2 * d ), 0.88 * vat );      // foten som havet når
    float sand = smoothstep( 0.35, 0.65, vKrit.w + 0.3 * ( c - 0.5 ) ); f = mix( f, mix( vec3( 0.200, 0.178, 0.130 ), vec3( 0.430, 0.375, 0.270 ), smoothstep( 0.1, 1.3, hs + 0.5 * ( c - 0.5 ) ) ) * ( 0.78 + 0.28 * d + 0.24 * e ), sand );      // strandens sten och sand
    float tunga = 0.25 + 9.0 * pow( bgb( vec2( q.x * 0.10, 21.0 ) ), 3.0 ) + 6.5 * vKrit.y + 1.9 * ( bgb( vec2( q.x * 0.55, 2.0 ) ) - 0.4 ) + 2.6 * ( c - 0.5 ) + 1.3 * ( d - 0.5 ), hylla = lager * smoothstep( 0.60, 0.74, bgb( q * vec2( 0.06, 0.10 ) + 23.0 ) + 0.10 * ( d - 0.5 ) );
    float vagg = smoothstep( 0.35, 0.60, vKrit.x + 0.3 * ( c - 0.5 ) ), gras = max( 1.0 - smoothstep( - 0.35, 0.35 + fp, ned - tunga ), 0.8 * hylla * ( 1.0 - ras ) ); gras = mix( 1.0, gras, vagg );      // låg kant: gräsbrink i stället för krita
    float in_ = - ned, stig = ( 1.0 - smoothstep( 0.45, 0.85 + 0.6 * fp, abs( in_ - 7.5 - 3.4 * ( bgb( vec2( q.x * 0.035, 1.0 ) ) - 0.5 ) - 0.8 * ( c - 0.5 ) ) ) ) * smoothstep( 0.30, 0.50, b + 0.25 ), slit = smoothstep( 1.7, 0.2, in_ + 1.8 * ( c - 0.5 ) ) * smoothstep( 0.60, 0.72, bgb( vec2( q.x * 0.045, 33.0 ) ) );
    float bar = in_ > 0.0 ? max( 0.62 * stig, 0.75 * slit * smoothstep( 0.0, 0.2, vKrit.x + 0.2 ) ) : 0.0; if ( bar > 0.0 ) { f = vec3( 0.400, 0.362, 0.268 ) * ( 0.75 + 0.5 * d ); gras = 1.0 - bar; }      // stigen längs kanten och bar krita där gräset har släppt
    return vec4( f, gras * ( 1.0 - sand ) );
  }`;
