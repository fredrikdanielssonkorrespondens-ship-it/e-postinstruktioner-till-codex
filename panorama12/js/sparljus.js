// Panorama 12 – spårljus: var fjärde kula ur en kulspruta lyser, så att man ser elden komma och varifrån.
// Alla ritas i ett enda anrop. Kulan bromsas av luften som på riktigt: från kullen till muren, 290 meter, tar det knappt en halv sekund.
// Träffar den sten eller metall snett kan den studsa och försvinna uppåt.
//
//   const sp = skapaSparljus(THREE, scen, renderer);
//   sp.skjut(fran, rikt, langd, { sida: 1, traff });      // fran, rikt: vektorer.  langd: meter till det kulan tog i.  traff: { material, nx, ny, nz } eller null
//   sp.uppdatera(dt);  sp.hojd(px) medan en annan bild än den stora ritas, sp.hojd(0) efteråt
export const SPARLJUS = {
  antal: 32, var: 4,                    // så många på en gång, och var fjärde kula lyser
  v0: 755, broms: 0.0012,               // m/s ur pipan, och hur fort luften bromsar
  langd: 9, bredd: 0.05, minst: 1.5,    // strecket: meter långt och brett, och minsta bredd på skärmen (bildpunkter)
  studs: { sten: 0.5, metall: 0.6, jord: 0.16, gras: 0.12 }, studsFart: 0.3, studsLiv: 0.85, studsSned: 0.62,      // chansen att studsa, farten efteråt, hur länge den syns, och hur snett den måste ta i
  farg: { 1: [1.0, 0.74, 0.28], 0: [1.0, 0.36, 0.16] },      // tyska lyser gult, amerikanska rött
};
// Sträckan efter t sekunder, och tiden till en sträcka.
export const stracka = (t, v0 = SPARLJUS.v0, k = SPARLJUS.broms) => Math.log(1 + k * v0 * t) / k;
export const tidTill = (l, v0 = SPARLJUS.v0, k = SPARLJUS.broms) => (Math.exp(k * l) - 1) / (k * v0);
// Riktningen efter en studs, eller null när kulan stannar.
export function studsa(r, n, material, slump = Math.random) {
  const chans = SPARLJUS.studs[material] || 0, d = r[0] * n[0] + r[1] * n[1] + r[2] * n[2]; if (!chans || d >= 0 || -d > SPARLJUS.studsSned || slump() > chans) return null;
  const u = [0, 1, 2].map(i => r[i] - 1.75 * d * n[i] + (slump() - 0.5) * 0.3), l = Math.hypot(...u) || 1; u[1] = Math.max(u[1], 0.05 * l); const m = Math.hypot(...u) || 1; return u.map(v => v / m);
}
const VS = `
  attribute vec3 aFran; attribute vec3 aRikt; attribute vec4 aData; attribute vec3 aFarg; uniform float uT; uniform float uHojd; varying vec2 vP; varying vec3 vF;
  void main() {
    float t = uT - aData.x, s = log( 1.0 + ${SPARLJUS.broms} * aData.z * max( t, 0.0 ) ) / ${SPARLJUS.broms}, lang = ${SPARLJUS.langd.toFixed(1)} * mix( 1.0, 0.35, aData.w );
    float fram = min( s, aData.y ), bak = clamp( s - lang, 0.0, aData.y ); vP = vec2( 0.0 ); vF = vec3( 0.0 );
    if ( t < 0.0 || aData.y <= 0.0 || fram - bak < 0.02 || ( aData.w > 0.5 && t > ${SPARLJUS.studsLiv} ) ) { gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); return; }
    vec3 fall = vec3( 0.0, 4.9 * t * t * aData.w, 0.0 ), a = ( viewMatrix * vec4( aFran + aRikt * bak - fall, 1.0 ) ).xyz, b = ( viewMatrix * vec4( aFran + aRikt * fram - fall, 1.0 ) ).xyz;
    if ( a.z > -0.4 && b.z > -0.4 ) { gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); return; }
    if ( b.z > -0.4 ) b = mix( a, b, ( -0.4 - a.z ) / ( b.z - a.z ) ); if ( a.z > -0.4 ) a = mix( b, a, ( -0.4 - b.z ) / ( a.z - b.z ) );
    vec2 r = b.xy / - b.z - a.xy / - a.z; float l = length( r ); r = l > 1e-5 ? r / l : vec2( 0.0, 1.0 );      // rakt emot en syns den som en punkt
    vec3 p = position.y > 0.0 ? b : a; float bredd = max( ${SPARLJUS.bredd}, ${SPARLJUS.minst.toFixed(1)} * 2.0 * - p.z / ( projectionMatrix[1][1] * uHojd ) );
    p.xy += ( r * position.y + vec2( - r.y, r.x ) * position.x ) * bredd * 1.6; vP = position.xy;
    vF = aFarg * mix( 1.0, 0.8 * ( 1.0 - t / ${SPARLJUS.studsLiv} ), aData.w ) * ( position.y > 0.0 ? 1.0 : 0.16 ); gl_Position = projectionMatrix * vec4( p, 1.0 );
  }`;
const FS = `
  varying vec2 vP; varying vec3 vF;
  // Färgen täcker det som ligger bakom, så att den syns lika gul mot himlen som mot kullen. Mitten är nästan vit.
  void main() { float x = abs( vP.x ), k = exp( - x * x * 5.0 ), s = max( vF.r, 0.0 ), a = min( 1.0, k * s * 1.3 ); vec3 f = vF / max( s, 1e-3 ); f = mix( f, vec3( 1.0, 0.95, 0.8 ), k * k * k * k * s * 0.3 ); gl_FragColor = vec4( f * a, a ); }`;

export function skapaSparljus(THREE, scen, renderer, { slump = Math.random } = {}) {
  const N = SPARLJUS.antal, g = new THREE.InstancedBufferGeometry(), attr = (n, k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(N * k), k); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = N;
  const fran = attr('aFran', 3), rikt = attr('aRikt', 3), data = attr('aData', 4), farg = attr('aFarg', 3), U = { uT: { value: 0 }, uHojd: { value: 1400 } }, storlek = new THREE.Vector2();
  const m = new THREE.ShaderMaterial({ name: 'sparljus', uniforms: U, vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide, toneMapped: false, fog: false });
  const nat = new THREE.Mesh(g, m); nat.name = 'sparljus'; nat.frustumCulled = false; nat.visible = false; nat.renderOrder = 6; nat.raycast = () => {}; scen.add(nat);
  let nasta = 0, slut = -1, fore = 0; const hojd = px => { if (px) { fore = U.uHojd.value; U.uHojd.value = px; } else if (fore) { U.uHojd.value = fore; fore = 0; } m.uniformsNeedUpdate = true; };      // px = kikarsiktets bild ritas, 0 = klart
  function lagg(p, r, l, v0, t0, studs, f) {
    const i = nasta; nasta = (nasta + 1) % N; fran.setXYZ(i, p[0], p[1], p[2]); rikt.setXYZ(i, r[0], r[1], r[2]); data.setXYZW(i, t0, l, v0, studs ? 1 : 0); farg.setXYZ(i, f[0], f[1], f[2]);
    for (const a of [fran, rikt, data, farg]) a.needsUpdate = true; slut = Math.max(slut, studs ? t0 + SPARLJUS.studsLiv : t0 + tidTill(l + SPARLJUS.langd, v0)); nat.visible = true;
  }
  function skjut(a, b, langd, { sida = 1, traff = null } = {}) {
    if (!(langd > 6)) return false; const p = [a.x, a.y, a.z], r = [b.x, b.y, b.z], f = SPARLJUS.farg[sida] || SPARLJUS.farg[1], l = Math.min(langd, 900), t0 = U.uT.value; lagg(p, r, l, SPARLJUS.v0, t0, false, f);
    const u = traff && studsa(r, [traff.nx, traff.ny, traff.nz], traff.material, slump); if (u) lagg(p.map((v, i) => v + r[i] * (l - 0.05)), u, 220, SPARLJUS.v0 * SPARLJUS.studsFart, t0 + tidTill(l), true, f); return true;
  }
  function uppdatera(dt) { if (!nat.visible) { if (U.uT.value > 600) U.uT.value = 0; return; } U.uT.value += dt; if (renderer && renderer.getDrawingBufferSize) U.uHojd.value = renderer.getDrawingBufferSize(storlek).y || 1400; if (U.uT.value > slut) { nat.visible = false; slut = -1; } }
  return { skjut, uppdatera, hojd, nat, get igang() { return nat.visible; } };
}
