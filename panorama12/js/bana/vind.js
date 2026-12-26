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
export const VIND = {
  motGrader: 70,        // dit vinden blåser, som på en kompass: 0 = norr (−z), 90 = öster (+x). 70 = svag vind från väst-sydväst
  kort: 0.075,          // meter som toppen flyttas per meter höjd (vete, gräs och låga växter), när vinden är som starkast
  trad: 0.0006,         // meter per kvadratmeter höjd för träd: 6 cm på 10 meters höjd, 12 cm på 14 meter
  fladder: 0.014,       // meter som ett löv fladdrar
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

// styrka: 0 = stilla, 1 = lagom. Ger { koppla(material, sort), anslut(rot), tid(t), styrka(s), U, antal }.
export function skapaVind(THREE, { motGrader = VIND.motGrader, styrka = 1, tal: V = VIND } = {}) {
  const r = motGrader * Math.PI / 180, U = { value: new THREE.Vector4(0, styrka, Math.sin(r), -Math.cos(r)) }, Ner = { value: new THREE.Vector4(0, 0, 1, 0) }, antal = { kort: 0, ort: 0, lov: 0, platt: 0, stam: 0, hornMedVikt: 0, kortRaknade: 0 };
  function koppla(mat, sort) {
    if (!mat || !sort || mat.vindSort) return false; const kod = vindkod(sort, V); if (!kod) return false; mat.vindSort = sort;          // märket ligger på ytan själv: clone() tar inte med kopplingen
    const forr = mat.onBeforeCompile, forrNyckel = Object.prototype.hasOwnProperty.call(mat, 'customProgramCacheKey') ? mat.customProgramCacheKey : null;
    mat.onBeforeCompile = function (s, rend) {
      if (forr) forr.call(this, s, rend); s.uniforms.uVind = U; s.uniforms.uTryck = Ner; if (s.vertexShader.includes('vindVag(')) return;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + (sort === 'kort' ? 'attribute float vind;\n' : '') + GEMENSAM).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + kod);
    };
    mat.customProgramCacheKey = function () { return (forrNyckel ? forrNyckel.call(this) : '') + '|vind2:' + sort; };
    mat.needsUpdate = true; antal[sort]++; return true;
  }
  // Går igenom allt under rot. Körs en gång när banan är byggd, före himmelsljusets anslutScen.
  function anslut(rot) {
    rot.traverse(o => {
      if (!o.isMesh || !o.material || Array.isArray(o.material)) return; const sort = o.material.vindSort || vindSort(o.material, !!o.isInstancedMesh, o.name); if (!sort) return;
      if (sort === 'kort') { const k = vindvikt(THREE, o.geometry, 2.5); if (k) { antal.kortRaknade += k; antal.hornMedVikt += o.geometry.attributes.position.count; } }
      koppla(o.material, sort);
    }); return antal;
  }
  // Tryck ner gräset runt (x, z). radie i meter, kraft 0–1. Kraft 0 = allt står som vanligt.
  function tryck(x, z, radie, kraft) { const v = Ner.value; v.w = Math.min(1, Math.max(0, +kraft || 0)); if (v.w > 0) { v.x = x; v.y = z; v.z = Math.max(0.1, radie); } }
  return { U, Ner, antal, koppla, anslut, tryck, tid(t) { U.value.x = t % 3600; }, styrka(s) { U.value.y = Math.max(0, +s || 0); }, get riktning() { return [U.value.z, U.value.w]; } };
}
