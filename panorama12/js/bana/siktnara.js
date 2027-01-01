// Löv och strån alldeles intill ögat. Genom en riktig kikare är de så suddiga att man ser förbi dem, men här blev ett enda blad en stor mörk fläck i siktet.
// Medan siktets bild ritas (js/siktbild.js) tonas därför det allra närmaste bort. Den vanliga bilden är oförändrad, och en tjock häck är lika tät som förut.
export const SIKTNARA = { value: 0 }, LANGST = 1.1;      // meter från ögat, 0 = av
// Strån (gräs, säd, vass) är mycket smalare än kikarens lins. Därför ser en riktig kikare förbi dem betydligt längre bort än ett blad: de blir bara ett svagt dis.
// Den som ligger i högt gräs kan alltså sikta ut därifrån. Stråna smalnar av mot ögat i stället för att prickas bort.
export const SIKTSTRA = { value: 6 }, STRA = m => /tuva|vete|gras|vass|akerkant/i.test(m.name || '') && !/hackvall|hostra/i.test(m.name);
// tanHalv = siktets halva synvinkel (tangens). Ju mer siktet förstorar, desto större blir ett blad, men aldrig längre bort än LANGST.
export const naraFor = tanHalv => Math.min(LANGST, 0.14 / Math.max(0.001, tanHalv));
export const VAXTKORT = m => !!m && m.alphaTest > 0 && /lov|vete|tuva|gras|vass|vaxt|akerkant|hackvall|hostra|koks|gren|arttorne|slan|vinrader|blom|ax\b/i.test(m.name || '') && !/grus|skrap|mark_/.test(m.name);
const kopplade = new WeakSet();
export function siktNara(m) {
  if (kopplade.has(m)) return m; kopplade.add(m); const stra = STRA(m), forr = m.onBeforeCompile, nyckel = Object.prototype.hasOwnProperty.call(m, 'customProgramCacheKey') ? m.customProgramCacheKey : null;
  m.onBeforeCompile = function (s, r) {
    if (forr) forr.call(this, s, r); if (!s.fragmentShader.includes('vViewPosition')) return; s.uniforms.uSiktNara = SIKTNARA; if (stra) s.uniforms.uSiktStra = SIKTSTRA;
    s.fragmentShader = stra ? s.fragmentShader.replace('#include <common>', '#include <common>\n uniform float uSiktNara, uSiktStra;').replace('#include <alphatest_fragment>', ' if ( uSiktNara > 0.0 ) { float sN = length( vViewPosition ) / ( uSiktNara * uSiktStra ); if ( sN < 0.4 ) discard; diffuseColor.a *= smoothstep( 0.4, 1.0, sN ); }\n#include <alphatest_fragment>')
      : s.fragmentShader.replace('#include <common>', '#include <common>\n uniform float uSiktNara;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n if ( uSiktNara > 0.0 ) { float sN = length( vViewPosition ) / uSiktNara; if ( sN < 1.0 && fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ) > smoothstep( 0.7, 1.0, sN ) ) discard; }');
  };
  m.customProgramCacheKey = function () { return (nyckel ? nyckel.call(this) : '') + (stra ? '|siktnara2s' : '|siktnara1'); }; m.needsUpdate = true; return m;
}
