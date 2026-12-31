// Löv och strån alldeles intill ögat. Genom en riktig kikare är de så suddiga att man ser förbi dem, men här blev ett enda blad en stor mörk fläck i siktet.
// Medan siktets bild ritas (js/siktbild.js) tonas därför det allra närmaste bort. Den vanliga bilden är oförändrad, och en tjock häck är lika tät som förut.
export const SIKTNARA = { value: 0 }, LANGST = 1.1;      // meter från ögat, 0 = av
// tanHalv = siktets halva synvinkel (tangens). Ju mer siktet förstorar, desto större blir ett blad, men aldrig längre bort än LANGST.
export const naraFor = tanHalv => Math.min(LANGST, 0.14 / Math.max(0.001, tanHalv));
export const VAXTKORT = m => !!m && m.alphaTest > 0 && /lov|vete|tuva|gras|vass|vaxt|akerkant|hackvall|hostra|koks|gren|arttorne|slan|vinrader|blom|ax\b/i.test(m.name || '') && !/grus|skrap|mark_/.test(m.name);
const kopplade = new WeakSet();
export function siktNara(m) {
  if (kopplade.has(m)) return m; kopplade.add(m); const forr = m.onBeforeCompile, nyckel = Object.prototype.hasOwnProperty.call(m, 'customProgramCacheKey') ? m.customProgramCacheKey : null;
  m.onBeforeCompile = function (s, r) {
    if (forr) forr.call(this, s, r); if (!s.fragmentShader.includes('vViewPosition')) return; s.uniforms.uSiktNara = SIKTNARA;
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n uniform float uSiktNara;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n if ( uSiktNara > 0.0 ) { float sN = length( vViewPosition ) / uSiktNara; if ( sN < 1.0 && fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ) > smoothstep( 0.7, 1.0, sN ) ) discard; }');
  };
  m.customProgramCacheKey = function () { return (nyckel ? nyckel.call(this) : '') + '|siktnara1'; }; m.needsUpdate = true; return m;
}
