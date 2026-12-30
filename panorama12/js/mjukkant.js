// Panorama 12 – mjuka kanter på löv, gräs, vass, staket och annat som klipps ut ur en bild.
// Förut var varje bildpunkt antingen helt med eller helt borta. Då blev kanterna taggiga, och tunna strån såg korniga ut på håll.
// Nu får skärmens egen kantutjämning (flera prov per bildpunkt) veta hur stor del av punkten bladet täcker. Inga halvgenomskinliga ytor, ingen sortering och inga nya bilder.
// Gäller bara när bilden ritas med kantutjämning. ?kant=hard i adressen ger det gamla sättet, för jämförelse.
const KOD = `#ifdef USE_ALPHATEST
 #ifdef MJUKKANT
  diffuseColor.a = clamp( ( diffuseColor.a - alphaTest ) / max( fwidth( diffuseColor.a ), 0.0001 ) + 0.5, 0.0, 1.0 ); if ( diffuseColor.a < 0.03 ) discard;
 #else
  if ( diffuseColor.a < alphaTest ) discard;
 #endif
#endif`;
export const HARD = typeof location !== 'undefined' && new URLSearchParams(location.search).get('kant') === 'hard';
// Körs på ytan när den skapas, efter att alphaTest är satt. Ger samma yta tillbaka.
export function mjukKant(THREE, m, pa = true) {
  if (!pa || HARD || !(m.alphaTest > 0) || m.transparent) return m;
  if (THREE.ShaderChunk && THREE.ShaderChunk.alphatest_fragment !== KOD) THREE.ShaderChunk.alphatest_fragment = KOD;
  m.alphaToCoverage = true; m.defines = { ...(m.defines || {}), MJUKKANT: '' };
  // Färgen skrivs rakt av och bildens egen genomskinlighet rörs inte. Annars skulle sidan bakom spelet lysa igenom vid kanterna.
  m.blending = THREE.CustomBlending; m.blendEquation = THREE.AddEquation; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.ZeroFactor; m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor;
  return m;
}
