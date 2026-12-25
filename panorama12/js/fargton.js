// Panorama 12 – gemensam färgton för hela bilden: dovare färger, som i gamla krigsfilmer.
// Lägre mättnad (mest i det gröna och gula), en lätt varmgrå ton och mjukare kontrast. Gäller allt som ritas på skärmen:
// mark, hus, träd, soldater, vapen och himmel. Disets färg följer med, eftersom tonen läggs på sist.
//
// Så fungerar det: tonen läggs in i den lilla bit skuggprogram som alla material redan avslutas med (tonemapping_fragment).
// Det blir ingen extra helskärmspass och inga nya bilder i minnet, bara några räkneoperationer per bildpunkt.
// Styrkan skrivs in som fasta tal när spelet startar. Därför gäller en ändrad styrka först nästa gång spelet startas.
// Bilden inne i kikarsiktet ritas först utan ton och får tonen när linsen ritas på skärmen: den blir alltså inte tonad två gånger.
// Det som inte ska tonas (rödpunkten, mynningsflamman, ringar och märken på skärmen) har redan toneMapped: false och lämnas orört.

// styrka: hur mycket av tonen (0–1). matt = så mycket mättnad som försvinner i allt, gron = extra i grönt och gult.
// varm = färgen allt dras mot (1, 1, 1 = ingen). kontrast = hur mycket skuggorna lyfts och högdagrarna dämpas.
export const FARGTON = {
  av: null,
  lite: { namn: 'Lite', styrka: 0.35 },
  mellan: { namn: 'Mellan', styrka: 0.6 },
  mycket: { namn: 'Mycket', styrka: 0.85 }
};
export const TONRECEPT = { matt: 0.3, gron: 0.45, varm: [1.035, 1.0, 0.93], kontrast: 0.16 };

const tal = v => { const s = String(+v.toFixed(4)); return s.includes('.') ? s : s + '.0'; };

// Samma uträkning i vanlig kod, för prov och för att kunna visa vad som händer med en färg. c = [r, g, b] 0–1 efter tonmappningen.
export function tona(c, styrka, R = TONRECEPT) {
  const l = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2], gron = Math.min(1, Math.max(0, (c[1] - c[2]) / Math.max(c[1], 0.001))), kvar = 1 - styrka * (R.matt + R.gron * gron);
  return c.map((v, i) => { let x = l + (v - l) * kvar; x *= 1 + (R.varm[i] - 1) * styrka; x += (Math.sqrt(Math.max(0, x)) * 0.5 - x) * R.kontrast * styrka; return Math.min(1, Math.max(0, x)); });
}

// Körs en gång, innan något material har ritats. niva = 'av', 'lite', 'mellan' eller 'mycket'. Svarar med styrkan som används.
export function installeraFargton(THREE, niva, R = TONRECEPT) {
  const val = FARGTON[niva]; if (!val) return 0; const s = val.styrka, C = THREE.ShaderChunk;
  if (C.tonemapping_pars_fragment.includes('vec3 fargton(')) return s;
  C.tonemapping_pars_fragment += `
vec3 fargton( vec3 c ) {
	float l = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) );
	float gron = clamp( ( c.g - c.b ) / max( c.g, 0.001 ), 0.0, 1.0 );
	c = mix( vec3( l ), c, 1.0 - ${tal(s)} * ( ${tal(R.matt)} + ${tal(R.gron)} * gron ) );
	c *= mix( vec3( 1.0 ), vec3( ${R.varm.map(tal).join(', ')} ), ${tal(s)} );
	c = mix( c, sqrt( max( c, vec3( 0.0 ) ) ) * 0.5, ${tal(R.kontrast * s)} );
	return clamp( c, 0.0, 1.0 );
}`;
  C.tonemapping_fragment = '#if defined( TONE_MAPPING )\n\tgl_FragColor.rgb = toneMapping( gl_FragColor.rgb );\n\tgl_FragColor.rgb = fargton( gl_FragColor.rgb );\n#endif';
  return s;
}
