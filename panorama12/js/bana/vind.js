// Vind i gräs, vete och löv (Fredriks kommentar 41 från telefonprovet på Fältet).
// Hörnen flyttas lite i ytans shader. Inga nya ritanrop, inga nya bilder, och telefonens processor räknar bara fram ett tal per bildruta: tiden.
//  - kort  = vete och grästuvor, sammanslagna i stora rutor. Överkanten vajar, foten står still. Varje hörn har talet "vind":
//            höjden över kortets fot i meter. Det räknas ut en gång när banan laddas (vindvikt).
//  - ort   = låga växter som ritas som instanser (ormbunkar, nässlor): böjs lika mycket per meter som korten.
//  - lov   = lövverk på träd, buskar och häckar (instanser): hela växten böjer sig efter höjden över roten, och löven fladdrar.
//  - platt = de platta fjärrträden: böjer sig som de runda, utan fladder.
//  - stam  = stammar och grenar: böjer sig lika mycket som lövverket, så att löven sitter kvar på grenarna.
// Modeller som ritas som instanser ska ha roten vid y = 0. Höjden räknas därifrån.
// Vinden är två vågor som rullar i vindens riktning, och byar som gör den starkare och svagare över fältet.
// Gräs och låga växter trycks också ner runt den som ligger och tittar runt ett hushörn (tryck), så att hen ser något. Bara i den egna bilden.
// Solskuggorna vajar inte med: skuggan ritas med Three.js egen djupyta, och rörelsen är högst en dryg decimeter i en trädtopp.
import { AKERKARTA } from './akerkarta.js';
export const VIND = {
  motGrader: 70,        // dit vinden blåser, som på en kompass: 0 = norr (−z), 90 = öster (+x). 70 = svag vind från väst-sydväst
  kort: 0.075,          // meter som toppen flyttas per meter höjd (vete, gräs och låga växter), när vinden är som starkast
  trad: 0.0006,         // meter per kvadratmeter höjd för träd: 6 cm på 10 meters höjd, 12 cm på 14 meter
  fladder: 0.014,       // meter som ett löv fladdrar
  tyg: [1.98, 0.13, 0.035], // tvätt på lina: linans höjd över marken, hur långt tyget svänger ut per meter det hänger ner, och hur stora böljor som går i det
  maxHojd: 18,          // över den här höjden böjs trädet inte mer
  tryck: [0.85, 0.45]   // gräs som trycks ner: så stor del av höjden, och så stor del av radien där det är helt nere (resten går mjukt upp)
};

const GEMENSAM = `
uniform vec4 uVind;
uniform vec4 uTryck;
vec3 vindVag( vec2 p ) {
  float t = uVind.x, a = dot( p, uVind.zw ), b = dot( p, vec2( -uVind.w, uVind.z ) );
  float by = 0.5 + 0.5 * sin( t * 0.31 - a * 0.045 + 1.7 * sin( t * 0.13 + b * 0.027 ) ); by = 0.25 + 0.75 * by * by;
  float v1 = sin( t * 1.7 - a * 0.6 + 0.9 * sin( b * 0.21 ) ), v2 = sin( t * 2.9 - a * 1.37 + b * 0.53 );
  return vec3( ( uVind.zw * ( 0.55 + 0.45 * v1 ) + vec2( -uVind.w, uVind.z ) * 0.3 * v2 ) * by * uVind.y, by );
}
`;
// Samma våg i vanlig kod, för prov och för den som vill veta hur det blåser på en plats. riktning = [x, z], ger [dx, dz, by].
export function vindVag(x, z, t, styrka, riktning) {
  const [rx, rz] = riktning, a = x * rx + z * rz, b = -x * rz + z * rx; let by = 0.5 + 0.5 * Math.sin(t * 0.31 - a * 0.045 + 1.7 * Math.sin(t * 0.13 + b * 0.027)); by = 0.25 + 0.75 * by * by;
  const v1 = Math.sin(t * 1.7 - a * 0.6 + 0.9 * Math.sin(b * 0.21)), v2 = Math.sin(t * 2.9 - a * 1.37 + b * 0.53), l = 0.55 + 0.45 * v1, s = 0.3 * v2;
  return [(rx * l - rz * s) * by * styrka, (rz * l + rx * s) * by * styrka, by];
}

const tal = n => n.toFixed(5);
// uTryck = platsen (x, z), radien och styrkan (0–1). p = hörnets plats i världen
const tryckt = (p, V) => `( uTryck.w * ${tal(V.tryck[0])} * ( 1.0 - smoothstep( uTryck.z * ${tal(V.tryck[1])}, uTryck.z, distance( ${p}, uTryck.xy ) ) ) )`;
// Koden som läggs in efter <begin_vertex>. V = talen i VIND.
export function vindkod(sort, V = VIND) {
  if (sort === 'kort') return `
#ifndef USE_INSTANCING
  { vec2 vP = ( modelMatrix * vec4( position, 1.0 ) ).xz; float vNer = ${tryckt('vP', V)}; vec3 vVag = vindVag( vP ); transformed.xz += vVag.xy * ( vind * ${tal(V.kort)} * ( 1.0 - vNer ) ); transformed.y -= vind * vNer; }
#endif
`;
  const bas = 'vec3 vIx = instanceMatrix[ 0 ].xyz; float vS2 = max( dot( vIx, vIx ), 0.000001 ), vH = max( position.y, 0.0 ) * length( instanceMatrix[ 1 ].xyz ); vec3 vVag = vindVag( instanceMatrix[ 3 ].xz );';
  const ut = 'transformed += ( vFl * mat3( instanceMatrix ) ) / vS2;';       // från världens riktning till modellens egen, så att alla träd böjer sig åt samma håll
  if (sort === 'ort') return `
#ifdef USE_INSTANCING
  { ${bas} float vNer = ${tryckt('( modelMatrix * instanceMatrix * vec4( position, 1.0 ) ).xz', V)}; vec3 vFl = vec3( vVag.x, 0.0, vVag.y ) * ( min( vH, 2.0 ) * ${tal(V.kort)} * ( 1.0 - vNer ) ); ${ut} transformed.y -= max( position.y, 0.0 ) * vNer; }
#endif
`;
  const boj = `float vHh = min( vH, ${tal(V.maxHojd)} ); vec3 vFl = vec3( vVag.x, 0.0, vVag.y ) * ( vHh * vHh * ${tal(V.trad)} );`;
  if (sort === 'lov') return `
#ifdef USE_INSTANCING
  { ${bas} ${boj}
    float vFas = dot( position, vec3( 1.7, 2.3, 1.3 ) ) + instanceMatrix[ 3 ].x * 0.7 + instanceMatrix[ 3 ].z * 0.4;
    vFl += vec3( sin( uVind.x * 5.3 + vFas ), 0.4 * sin( uVind.x * 4.1 + vFas * 1.7 ), cos( uVind.x * 4.7 + vFas * 1.3 ) ) * ( ${tal(V.fladder)} * uVind.y * ( 0.3 + 0.7 * vVag.z ) * smoothstep( 0.2, 1.2, vH ) );
    ${ut} }
#endif
`;
  // Tvätten hänger: överkanten sitter still i nyporna, nederkanten svänger mest. Tyget går lätt ut från linan (modellens z) men knappt längs den (x).
  if (sort === 'tyg') return `
#ifdef USE_INSTANCING
  { vec3 vIx = instanceMatrix[ 0 ].xyz; float vS2 = max( dot( vIx, vIx ), 0.000001 ), vD = max( ${tal(V.tyg[0])} - position.y, 0.0 ); vec3 vVag = vindVag( instanceMatrix[ 3 ].xz + position.xz * 0.6 );
    vec3 vFl = ( vec3( vVag.x, 0.0, vVag.y ) * mat3( instanceMatrix ) ) / vS2 * ( vD * ${tal(V.tyg[1])} ); transformed.x += vFl.x * 0.15; transformed.z += vFl.z;
    transformed.z += vD * ${tal(V.tyg[2])} * uVind.y * vVag.z * sin( uVind.x * 3.1 + position.y * 3.4 + position.x * 2.2 ); transformed.y += vD * vFl.z * vFl.z * 0.5; }
#endif
`;
  if (sort === 'platt' || sort === 'stam') return `
#ifdef USE_INSTANCING
  { ${bas} ${boj} ${ut} }
#endif
`;
  return '';
}

// Vilken sorts vind en yta ska ha. instans = ritas som instanser (träd, buskar, häckar). modell = modellens namn, till exempel trad/ek_a_lod0.
// Ger null för allt som inte är en växt. Markens lövskräp och grus rörs aldrig.
export function vindSort(mat, instans, modell = '') {
  const n = (mat && mat.name) || ''; if (!n || /mark_|lovskrap|grus|skrap/.test(n)) return null;
  if (!instans) return mat.alphaTest > 0 && /vete|grastuva|tuva|sad|vass/.test(n) ? 'kort' : null;
  if (mat.alphaTest > 0 && /vass/.test(n)) return 'ort';                          // vassen vid floden (bro_saker/vassbuske_…) har roten vid y = 0
  if (/^N44_tvatt/.test(n)) return 'tyg';                                        // tvätten på linan
  if (!/^(trad|skog)\//.test(modell)) return null;                              // bara växter: inga hus, grindar eller staket
  if (/platt/.test(n)) return 'platt';
  if (mat.alphaTest > 0) return /ormbunk|nassl|gras|ort|blomm/.test(n + modell) ? 'ort' : 'lov';
  return /bark|stam|gren/.test(n) ? 'stam' : null;
}

// Räknar ut talet "vind" för varje hörn i en ruta med kort: höjden över kortets fot i meter (högst maxMeter). Ett kort = hörn som hänger ihop genom trianglar.
// Ger antalet kort, eller 0 om rutan inte går att räkna på (saknar index) eller redan är räknad.
export function vindvikt(THREE, geometri, maxMeter = 2.5) {
  const P = geometri.attributes.position, ix = geometri.index; if (!P || !ix || geometri.attributes.vind) return 0;
  const I = ix.array, n = P.count, far = new Int32Array(n); for (let i = 0; i < n; i++) far[i] = i;
  const hitta = i => { while (far[i] !== i) { far[i] = far[far[i]]; i = far[i]; } return i; };
  for (let i = 0; i + 2 < I.length; i += 3) { const a = hitta(I[i]), b = hitta(I[i + 1]), c = hitta(I[i + 2]); far[b] = a; far[c] = a; }
  const lo = new Float32Array(n).fill(Infinity), hi = new Float32Array(n).fill(-Infinity), rot = new Int32Array(n); let kort = 0;
  for (let i = 0; i < n; i++) { const r = rot[i] = hitta(i), y = P.getY(i); if (r === i) kort++; if (y < lo[r]) lo[r] = y; if (y > hi[r]) hi[r] = y; }
  const v = new Float32Array(n); for (let i = 0; i < n; i++) { const r = rot[i]; v[i] = Math.min(Math.max(P.getY(i) - lo[r], 0), maxMeter); }
  geometri.setAttribute('vind', new THREE.BufferAttribute(v, 1)); return kort;
}

// ---------- spår (js/spar.js) ----------
// Växtkorten är breda skivor (vetet upp till fem meter), så ett smalt spår går inte att böja fram med hörnen. I stället trycks stråna ner i själva bilden:
// varje bildpunkt läser spårkartan där den står och hämtar strået högre upp i kortets bild, lite åt det håll någon kröp. Några strån står kvar.
// sparvikt räknar ut det som behövs per hörn: spA = (bild uppåt per meter, bild i sidled per meter gånger kortets riktning x och z, kortets höjd), spKA = (meter från kortets mitt i sidled, halva bredden).
export function sparvikt(THREE, geometri) {
  const P = geometri.attributes.position, uv = geometri.attributes.uv, ix = geometri.index, h = geometri.attributes.vind; if (!P || !uv || !ix || !h || geometri.attributes.spA) return 0;
  const I = ix.array, n = P.count, far = new Int32Array(n); for (let i = 0; i < n; i++) far[i] = i; const hitta = i => { while (far[i] !== i) { far[i] = far[far[i]]; i = far[i]; } return i; };
  for (let i = 0; i + 2 < I.length; i += 3) { const a = hitta(I[i]), b = hitta(I[i + 1]), c = hitta(I[i + 2]); far[b] = a; far[c] = a; }
  const kort = new Map(); for (let i = 0; i < n; i++) { const q = hitta(i); if (!kort.has(q)) kort.set(q, []); kort.get(q).push(i); } const A = new Float32Array(n * 4), K = new Float32Array(n * 2); let antal = 0;
  for (const k of kort.values()) { if (k.length !== 4) continue; const s = k.slice().sort((a, b) => P.getY(a) - P.getY(b) || a - b), H = Math.max(...k.map(i => h.getX(i))); if (H < 0.05) continue;
    const upp = k.filter(i => h.getX(i) > H * 0.5), ner = k.filter(i => h.getX(i) <= H * 0.5); if (upp.length !== 2 || ner.length !== 2) continue; const [a, b] = ner, dx = P.getX(b) - P.getX(a), dz = P.getZ(b) - P.getZ(a), L = Math.hypot(dx, dz); if (L < 0.02) continue;
    const m = (uv.getX(b) - uv.getX(a)) / L, y0 = (uv.getY(a) + uv.getY(b)) / 2, y1 = (uv.getY(upp[0]) + uv.getY(upp[1])) / 2; for (const i of k) { A.set([(y1 - y0) / H, m * dx / L, m * dz / L, H], i * 4); K.set([(uv.getX(i) - (uv.getX(a) + uv.getX(b)) / 2) / (Math.abs(m) || 1), L / 2], i * 2); } antal++; }
  geometri.setAttribute('spA', new THREE.BufferAttribute(A, 4)); geometri.setAttribute('spKA', new THREE.BufferAttribute(K, 2)); return antal;
}
export const SPARKOD = { reser: [4, 45], kvar: 0.4, tid: 4, ner: 0.72, luta: 0.45, darr: 0.16, stra: 0.03, star: 0.82, oppen: 0.5 };
// Högt gräs runt en själv viker undan i stället för att försvinna (Fredrik 1 januari: "gräset försvinner när man går mot det"). Hela tuvan lutar sig bort från kroppen, lägre ju närmare man står,
// och reser sig igen när man har gått förbi. Varje kort lutar stelt kring sin fot, räknat från kortets mitt, så att bilden inte töjs ut. uSparO = platsen (x, z), kraften och radien (js/huvud.js).
export const TUVLUT = { mest: 1.2, in: 0.2, radie: [0.35, 0.5] };      // radianer som mest, andelen av radien där tuvan ligger helt, och radien = [fast, per meter öppning]
// Samma räkning i vanlig kod, för prov: tuvans lutning i radianer på avståndet d. o = [x, z, kraft, radie]
export function tuvlut(d, o) { const R = TUVLUT.radie[0] + TUVLUT.radie[1] * o[3], a = Math.min(1, Math.max(0, (d - TUVLUT.in * R) / ((1 - TUVLUT.in) * R))); return TUVLUT.mest * Math.min(1, o[2] * 1.25) * (1 - a * a * (3 - 2 * a)); }
const tuvVert = `
  if ( uSparO.z > 0.01 && spA.w > 0.0 ) { vec2 tR = spA.yz / max( length( spA.yz ), 0.0001 ), tC = ( modelMatrix * vec4( position, 1.0 ) ).xz - tR * spKA.x - uSparO.xy; float tD = length( tC ), tL = ${tal(TUVLUT.radie[0])} + ${tal(TUVLUT.radie[1])} * uSparO.w;
    float tV = ${tal(TUVLUT.mest)} * min( 1.0, uSparO.z * 1.25 ) * ( 1.0 - smoothstep( ${tal(TUVLUT.in)} * tL, tL, tD ) ); transformed.xz += tC / max( tD, 0.12 ) * ( vind * sin( tV ) ); transformed.y -= vind * ( 1.0 - cos( tV ) ); }
`;
const sparVert = inst => `
  spV = spA; spH = vind; spK = spKA; vec4 spW = vec4( position, 1.0 );
  ${inst ? '#ifdef USE_INSTANCING\n  spW = instanceMatrix * spW; { vec3 q = mat3( instanceMatrix ) * vec3( spA.y, 0.0, spA.z ); float l = length( instanceMatrix[ 0 ].xyz ); spV.yz = q.xz / max( l * l, 0.0001 ); }\n#endif' : ''}
  spP = ( modelMatrix * spW ).xz;
`;
const AKER_HUVUD = 'uniform sampler2D uAker; uniform vec4 uAkerR;\n';
const SPAR_HUVUD = 'uniform sampler2D uSpar; uniform sampler2D uDarr; uniform vec4 uSparR; uniform vec4 uSparO; uniform vec2 uSparT; varying vec4 spV; varying float spH; varying vec2 spP; varying vec2 spK;';
const sparFrag = ( S, sad ) => `#ifdef USE_MAP
  vec2 spUv = vMapUv; float spMork = 1.0;
  if ( uSparT.y > 0.5 && spV.w > 0.0 ) {
    vec2 st = ( spP - uSparR.xy ) * uSparR.zw; vec4 sp = texture2D( uSpar, st ); float dr = texture2D( uDarr, st ).r;
    vec2 oV = spP - uSparO.xy; float oD = length( oV ), oN = oD + 0.17 * uSparO.w * sin( spP.x * 3.3 + 1.7 * sin( spP.y * 2.3 ) ) * sin( spP.y * 2.9 + 0.6 ), op = ${sad ? 'uSparO.z * ( 1.0 - smoothstep( 0.32 * uSparO.w, uSparO.w, oN ) )' : '0.0'};      // vetets strån runt en själv: nedtryckta och lutade utåt, mindre och mindre ju längre bort
    if ( sp.r > 0.02 || dr > 0.01 || op > 0.01 ) {
      float brus = sin( spP.x * 5.1 + 1.3 * sin( spP.y * 4.3 ) ) * sin( spP.y * 5.7 + 1.1 * sin( spP.x * 3.7 ) );
      float alder = uSparT.x - ( sp.a * 255.0 - 1.0 ) * ${tal(S.tid)}, l = sp.r * mix( 1.0, ${tal(S.kvar)}, smoothstep( ${tal(S.reser[0])}, ${tal(S.reser[1])}, alder ) );
      l = clamp( l * ( 0.95 + 0.25 * brus ), 0.0, 1.0 ); float perM = max( length( spV.yz ), 0.0001 );
      float lut = - ( dot( spV.yz, sp.gb * 2.0 - 1.0 ) * l + dot( spV.yz, oV / max( oD, 0.05 ) ) * op * ( 1.0 - l ) ) * ${tal(S.luta)}; l = max( l, op * ${tal(S.oppen)} );                       // hela partiet lutar åt det håll någon kröp
      float stra = floor( ( vMapUv.x + lut * spH ) / ( perM * ${tal(S.stra)} ) ), h1 = fract( sin( stra * 12.9898 ) * 43758.5453 ), h2 = fract( sin( stra * 78.233 ) * 12543.123 );
      if ( fract( sin( floor( ( vMapUv.x + lut * spH ) / ( perM * 0.013 ) ) * 45.164 ) * 9631.7 ) < smoothstep( 0.10, 0.70, op ) ) discard;      // intill en själv glesnar korten strå för strå, och riktiga strån (js/nargras.js) tar över
      float ls = h1 > ( op > 0.4 ? 2.0 : ${tal(S.star)} ) ? l * 0.2 : l * ( 0.72 + 0.4 * h2 ); float ny = spH / ( 1.0 - ${tal(S.ner)} * min( ls, 1.0 ) ); if ( ny > spV.w ) discard;       // varje strå har sin egen höjd, och några står kvar
      vec2 dallr = vec2( sin( uSparT.x * 9.0 + spP.x * 3.1 + spP.y * 1.7 ), sin( uSparT.x * 7.3 + spP.y * 2.9 - spP.x * 1.3 ) ) * ( dr * ${tal(S.darr)} * ny * ( 1.0 + 0.4 * brus ) );
      spUv += vec2( lut * spH + ( h2 - 0.5 ) * perM * 0.16 * ls * spH - dot( spV.yz, dallr ), spV.x * ( ny - spH ) ); spMork = 1.0 - 0.16 * l;
    }
  }
  ${sad ? sadKant(SADKANT) : ''}vec4 sampledDiffuseColor = textureGrad( map, spUv, dFdx( vMapUv ), dFdy( vMapUv ) ); diffuseColor *= sampledDiffuseColor; diffuseColor.rgb *= spMork;
#endif`;

// Säden är breda kort. Ytterst i fältet syntes sidorna som raka, lodräta kanter och alla strån var lika höga. Här glesnar korten strå för strå mot sidan, och de yttersta stråna är kortare.
export const SADKANT = { glest: 0.42, kort: [0.06, 0.30], in: 0.9, stra: 0.02, vag: 0.06, smal: 0.45, fot: 0.2, rand: [0.3, 1.5], gles: 0.34, smalvy: [0.05, 0.14] };      // meter in där det glesnar, hur mycket kortare (minst, mer per strå), meter in där det tar slut, stråets bredd, hur mycket höjden varierar mjukt över fältet, halva bredden på de små korten intill ögat, som lämnas hela inne i fältet, hur ojämnt stråna börjar nere vid marken, var fältets rand börjar och slutar i meter in från kanten (js/bana/akerkarta.js), och hur många strån som saknas allra ytterst, och när ett kort som ses nästan från kanten försvinner (sinus för vinkeln: minst, mer per strå) – annars blir det en suddig bräda
const sadKant = S => `
  float kVy = abs( dot( normalize( cross( dFdx( vViewPosition ), dFdy( vViewPosition ) ) ), normalize( vViewPosition ) ) );
  if ( kVy < ${tal(S.smalvy[0] + S.smalvy[1])} && kVy < ${tal(S.smalvy[0])} + ${tal(S.smalvy[1])} * fract( sin( floor( dot( spP, vec2( 43.0, 31.0 ) ) ) * 12.9898 ) * 43758.5453 ) ) discard;
  if ( spK.y > 0.01 ) { float kD = spK.y - abs( spK.x ), kM = max( length( spV.yz ), 0.0001 ), kF = 1.0 - ${tal(S.vag)} * ( 0.5 + 0.5 * sin( spP.x * 1.9 + 1.3 * sin( spP.y * 1.1 ) ) * sin( spP.y * 1.7 + 1.1 * sin( spP.x * 0.9 ) ) );
    float kRand = uAkerR.z > 0.0 ? 1.0 - smoothstep( ${tal(S.rand[0])}, ${tal(S.rand[1])}, texture2D( uAker, ( spP - uAkerR.xy ) * uAkerR.zw ).r * ${tal(AKERKARTA.max)} ) : 0.0;
    if ( kD < ${tal(S.in)} && ( spK.y > ${tal(S.smal)} || kRand > 0.0 ) ) {
      float kStyrka = max( kRand, smoothstep( ${tal(S.smal)}, ${tal(S.smal + 0.2)}, spK.y ) );
      float kW = ${tal(S.stra)} * exp2( ceil( log2( max( 1.0, fwidth( vMapUv.x ) / kM * 1.5 / ${tal(S.stra)} ) ) ) ), kI = floor( vMapUv.x / ( kM * kW ) ) + floor( spK.y * 917.0 ), k1 = fract( sin( kI * 12.9898 ) * 43758.5453 ), k2 = fract( sin( kI * 78.233 + 1.3 ) * 12543.123 );
      if ( kD < min( ${tal(S.glest)}, spK.y * 0.7 ) * k1 * kStyrka || spH < ${tal(S.fot)} * k2 * kRand || fract( k1 * 7.31 + k2 * 3.17 ) < ${tal(S.gles)} * kRand ) discard; kF *= 1.0 - ( ${tal(S.kort[0])} + ${tal(S.kort[1])} * k2 ) * ( 1.0 - smoothstep( 0.0, min( ${tal(S.in)}, spK.y * 1.3 ), kD ) ); }
    float kN = spH / kF; if ( kN > spV.w ) discard; spUv.y += spV.x * ( kN - spH ); }
`;
// Nere mellan stråna i ett sädesfält är det skugga. Utan den syntes kortens raka fot som en linje mot marken, när man sitter eller ligger i fältet.
const FOTSKUGGA = '\n { float fN = 1.0 - smoothstep( 7.0, 16.0, length( vViewPosition ) ); diffuseColor.rgb *= mix( vec3( 1.0 ), mix( vec3( 0.40, 0.42, 0.36 ), vec3( 1.0 ), smoothstep( - 0.02, 0.36, spH + 0.05 * sin( spP.x * 23.0 + 2.0 * sin( spP.y * 17.0 ) ) ) ), fN ); }\n';

// ---------- löv och vass som skakar där någon rör sig (js/spar.js, darrkartan) ----------
// Bara låga växter och de nedersta metrarna av ett träd: den som smyger i en buske rör grenarna runt sig, inte kronan ovanför. Syns i allas bild, även genom kikarsiktet.
export const SKAK = { lov: 0.1, ort: 0.12, tak: [2.6, 3.8] };      // meter som löven och stråna rör sig som mest, och höjden där det tar slut
const SKAK_HUVUD = 'uniform sampler2D uDarr; uniform vec4 uSparR; uniform vec2 uSparT;\n';
export const skakkod = (sort, S = SKAK) => `
#ifdef USE_INSTANCING
  if ( uSparT.y > 0.5 ) { vec2 sW = ( modelMatrix * instanceMatrix * vec4( position, 1.0 ) ).xz; float sH = max( position.y, 0.0 ) * length( instanceMatrix[ 1 ].xyz ), sD = sH > ${tal(S.tak[1])} ? 0.0 : texture2D( uDarr, ( sW - uSparR.xy ) * uSparR.zw ).r;
    if ( sD > 0.02 ) { vec3 sI = instanceMatrix[ 0 ].xyz; float sF = dot( position, vec3( 1.9, 2.6, 1.6 ) ) + instanceMatrix[ 3 ].x; vec3 sV = vec3( sin( uSparT.x * 11.0 + sF ), 0.35 * sin( uSparT.x * 14.0 + sF * 1.6 ), sin( uSparT.x * 9.3 + sF * 1.2 + 1.7 ) ) * ( min( sD * 2.6, 1.0 ) * ${sort === 'ort' ? `${tal(S.ort)} * min( sH, 2.0 )` : `${tal(S.lov)} * smoothstep( 0.08, 0.8, sH )`} * ( 1.0 - smoothstep( ${tal(S.tak[0])}, ${tal(S.tak[1])}, sH ) ) );
      transformed += ( sV * mat3( instanceMatrix ) ) / max( dot( sI, sI ), 0.000001 ); } }
#endif
`;

// styrka: 0 = stilla, 1 = lagom. Ger { koppla(material, sort), anslut(rot), tid(t), styrka(s), U, antal }.
export function skapaVind(THREE, { motGrader = VIND.motGrader, styrka = 1, tal: V = VIND, medSpar = false } = {}) {
  const r = motGrader * Math.PI / 180, U = { value: new THREE.Vector4(0, styrka, Math.sin(r), -Math.cos(r)) }, Ner = { value: new THREE.Vector4(0, 0, 1, 0) }, Sp = { uSpar: { value: null }, uDarr: { value: null }, uSparR: { value: new THREE.Vector4(0, 0, 0, 0) }, uSparO: { value: new THREE.Vector4(0, 0, 0, 1) }, uSparT: { value: THREE.Vector2 ? new THREE.Vector2() : { x: 0, y: 0 } } }, Ak = { uAker: { value: null }, uAkerR: { value: new THREE.Vector4(0, 0, 0, 0) } }, antal = { kort: 0, ort: 0, lov: 0, platt: 0, stam: 0, tyg: 0, hornMedVikt: 0, kortRaknade: 0 };
  function koppla(mat, sort, spar = false) {
    const skak = medSpar && !spar && (sort === 'lov' || sort === 'ort'), sad = spar && /vete/.test(mat.name || ''), tuva = spar && !sad && sort === 'kort';
    if (!mat || !sort || mat.vindSort) return false; const kod = vindkod(sort, V); if (!kod) return false; mat.vindSort = sort;          // märket ligger på ytan själv: clone() tar inte med kopplingen
    const forr = mat.onBeforeCompile, forrNyckel = Object.prototype.hasOwnProperty.call(mat, 'customProgramCacheKey') ? mat.customProgramCacheKey : null;
    mat.onBeforeCompile = function (s, rend) {
      if (forr) forr.call(this, s, rend); s.uniforms.uVind = U; s.uniforms.uTryck = Ner; if (s.vertexShader.includes('vindVag(')) return; if (skak) Object.assign(s.uniforms, Sp);
      if (spar && s.fragmentShader) { Object.assign(s.uniforms, Sp, sad ? Ak : null); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + SPAR_HUVUD + (sad ? AKER_HUVUD : '')).replace('#include <map_fragment>', sparFrag(SPARKOD, sad) + (sad ? FOTSKUGGA : '')); }
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + (sort === 'kort' || spar ? 'attribute float vind;\n' : '') + (spar ? 'attribute vec4 spA; attribute vec2 spKA; varying vec4 spV; varying float spH; varying vec2 spP; varying vec2 spK;\n' : '') + (tuva ? 'uniform vec4 uSparO;\n' : '') + (skak ? SKAK_HUVUD : '') + GEMENSAM).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (spar ? sparVert(sort === 'ort') : '') + kod + (tuva ? tuvVert : '') + (skak ? skakkod(sort) : ''));
    };
    mat.customProgramCacheKey = function () { return (forrNyckel ? forrNyckel.call(this) : '') + '|vind2:' + sort + (spar ? sad ? ':spar8' : tuva ? ':spar3t' : ':spar2c' : '') + (skak ? ':skak1' : ''); };
    mat.needsUpdate = true; antal[sort]++; return true;
  }
  // Går igenom allt under rot. Körs en gång när banan är byggd, före himmelsljusets anslutScen.
  function anslut(rot) {
    rot.traverse(o => {
      if (!o.isMesh || !o.material || Array.isArray(o.material)) return; const sort = o.material.vindSort || vindSort(o.material, !!o.isInstancedMesh, o.name); if (!sort) return;
      if (sort === 'kort') { const k = vindvikt(THREE, o.geometry, 2.5); if (k) { antal.kortRaknade += k; antal.hornMedVikt += o.geometry.attributes.position.count; } }
      let spar = false; if (medSpar && (sort === 'kort' || (sort === 'ort' && /vete|gras/.test(o.material.name + o.name)))) { if (sort === 'ort') vindvikt(THREE, o.geometry, 2.5); antal.spar = (antal.spar || 0) + sparvikt(THREE, o.geometry); spar = !!o.geometry.attributes.spA; }
      koppla(o.material, sort, spar);
    }); return antal;
  }
  // Tryck ner gräset runt (x, z). radie i meter, kraft 0–1. Kraft 0 = allt står som vanligt.
  function tryck(x, z, radie, kraft) { const v = Ner.value; v.w = Math.min(1, Math.max(0, +kraft || 0)); if (v.w > 0) { v.x = x; v.y = z; v.z = Math.max(0.1, radie); } }
  // Öppnar vetet och det höga gräset runt den som spelar: plats, kraft 0–1 och radie i meter.
  function oppna(x, z, kraft, radie) { Sp.uSparO.value.set(x, z, kraft, Math.max(0.2, radie)); }
  // Kopplar in spårkartan: { karta, darr (texturer), grans }. Ger { tid(s), pa(ja) }.
  function spar({ karta, darr, grans: g }) { Sp.uSpar.value = karta; Sp.uDarr.value = darr; Sp.uSparR.value.set(g.x0, g.z0, 1 / (g.x1 - g.x0), 1 / (g.z1 - g.z0)); Sp.uSparT.value.y = 1; return { tid(t) { Sp.uSparT.value.x = t; }, pa(ja) { Sp.uSparT.value.y = ja ? 1 : 0; } }; }
  // Kartan över avståndet till åkrarnas kant (akerkarta(ytor)). Utan karta ser vetet ut som inne i fältet överallt.
  function aker(k) { if (!k || !THREE.DataTexture) return false; const t = new THREE.DataTexture(k.data, k.w, k.h, THREE.RedFormat, THREE.UnsignedByteType); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; Ak.uAker.value = t; Ak.uAkerR.value.set(k.x0, k.z0, 1 / (k.w * k.ruta), 1 / (k.h * k.ruta)); return true; }
  return { U, Ner, Sp, Ak, antal, spar, aker, koppla, anslut, tryck, oppna, tid(t) { U.value.x = t % 3600; }, styrka(s) { U.value.y = Math.max(0, +s || 0); }, get riktning() { return [U.value.z, U.value.w]; } };
}
