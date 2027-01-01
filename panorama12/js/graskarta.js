// Panorama 12 – gräskarta och färgkarta för banor som inte har egna bilder (bana.makro). Marken ritas en gång rakt uppifrån när banan laddas:
// karta: röd = hur tätt gräset står (0 på grus, vägar, golv, i vete, i vatten och under hus och murar), grön = hur högt, blå = hur torrt.
// farg:  markens medelfärg på platsen, så att stråna får samma ton som marken de står på. Över grus och sten: samma ljushet men torr gräston, annars blir strån i fogarna grå eller rosa.
// Kartorna går till js/nargras.js, som sätter riktiga strån närmast spelaren. Då är marken inte platt och målad när man ligger ner.
const PX = 4;      // bildpunkter per meter som mest
const BRUS = `float gh( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
  float gb( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( gh( i ), gh( i + vec2( 1.0, 0.0 ) ), f.x ), mix( gh( i + vec2( 0.0, 1.0 ) ), gh( i + vec2( 1.0, 1.0 ) ), f.x ), f.y ); }`;
const VS = `uniform vec4 omr; varying vec2 vU, vW; varying vec4 vC;
  void main() { vec4 p = modelMatrix * vec4( position, 1.0 ); vW = p.xz; vU = uv; vC = vec4( 1.0 );
  #if defined( USE_COLOR_ALPHA )
    vC = color;
  #elif defined( USE_COLOR )
    vC = vec4( color, 1.0 );
  #endif
  gl_Position = vec4( ( p.xz - omr.xy ) * omr.zw * 2.0 - 1.0, 0.0, 1.0 ); }`;

// Vilka fasta hinder står på marken? Där växer inget gräs. Löv och sådant man går rakt igenom räknas inte.
export function golvytor({ lador = [], cylindrar = [], rum = [], hus = [], vete = [], land = [], veteLador = [] }, hojd, kant = 0.1) {
  const ut = [], mark = l => { const y = hojd(l.x, l.z); return l.ga !== false && l.material !== 'lov' && l.y0 < y + 0.3 && l.y1 > y + 0.12; };
  for (const l of lador) if (mark(l)) ut.push([l.x, l.z, l.bx + kant, l.bz + kant, l.rot || 0]);
  for (const l of cylindrar) if (mark(l)) ut.push([l.x, l.z, l.r + kant * 0.5, l.r + kant * 0.5, 0]);
  for (const r of rum) if (r.mitt && r.halv) ut.push([r.mitt[0], r.mitt[1], r.halv[0], r.halv[1], (r.vrid || 0) * Math.PI / 180]);
  for (const h of hus) if (h.ram) { const a = (h.ram.x0 + h.ram.x1) / 2, b = (h.ram.z0 + h.ram.z1) / 2, c = Math.cos(h.rot || 0), s = Math.sin(h.rot || 0); ut.push([h.x + a * c + b * s, h.z - a * s + b * c, (h.ram.x1 - h.ram.x0) / 2, (h.ram.z1 - h.ram.z0) / 2, h.rot || 0]); }
  for (const p of vete) ut.push([p.x, p.z, 1.5 * (p.skala || 1), 1.5 * (p.skala || 1), (p.vridGrader || 0) * Math.PI / 180]);
  for (const p of land) ut.push([p.x, p.z, 2.95, 2.7, (p.vridGrader || 0) * Math.PI / 180]);      // kökslandet: luckrad jord mellan raderna
  for (const l of veteLador) ut.push([l.x, l.z, l.bx, l.bz, l.rot || 0]);
  return ut;
}
// grupp = banans fasta saker, med ytorna i ordning. grans = { x0, x1, z0, z1 }. Ger { karta, farg } (texturer) eller null om banan saknar gräsmark.
// gamla = [karta, färg]: rita om i samma bilder, när telefonen har tagit tillbaka grafikminnet (js/banvarld.js aterskapa).
export function gorGraskarta(THREE, renderer, { grupp, grans, hojd, ...hinder }, gamla = null) {
  const B = grans.x1 - grans.x0, D = grans.z1 - grans.z0, sk = Math.min(PX, 1024 / B, 2048 / D), w = Math.round(B * sk), h = Math.round(D * sk), omr = { value: new THREE.Vector4(grans.x0, grans.z0, 1 / B, 1 / D) };
  const ytor = [], vatten = []; grupp.updateMatrixWorld(true);
  grupp.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || !o.geometry.attributes.uv) return; const m = o.material, n = m.name || ''; if (/vatten/i.test(n)) { vatten.push(o); return; }
    if (!/(^|_)mark(_|$)/.test(n)) return; for (let q = o; q.parent && q !== grupp; q = q.parent) if (q.parent.isLOD && q.parent.levels[0].object !== q) return;      // bara den finaste nivån
    ytor.push(o);
  });
  if (!ytor.some(o => /mark_gras/.test(o.material.name))) return null;
  const scen = new THREE.Scene(), kam = new THREE.Camera(), slang = [], egna = new Map(); scen.matrixWorldAutoUpdate = false;
  const yta = (m, alfa) => { const k = m.uuid + alfa; if (!egna.has(k)) { const gras = /mark_gras/.test(m.name) ? 1 : 0, q = new THREE.ShaderMaterial({ vertexColors: !!m.vertexColors, side: THREE.DoubleSide, depthTest: false, depthWrite: false, transparent: true, blending: THREE.NormalBlending, toneMapped: false,
    uniforms: { omr, bild: { value: m.map || null }, ton: { value: m.color || new THREE.Color(1, 1, 1) }, lage: { value: 0 }, gras: { value: gras }, alfa: { value: alfa ? 1 : 0 }, harBild: { value: m.map ? 1 : 0 } }, vertexShader: VS,
    fragmentShader: `uniform sampler2D bild; uniform vec3 ton; uniform float lage, gras, alfa, harBild; varying vec2 vU, vW; varying vec4 vC; ${BRUS}
      void main() { vec4 t = harBild > 0.5 ? textureLod( bild, vU, 12.0 ) : vec4( 1.0 ), n = harBild > 0.5 ? textureLod( bild, vU, 3.0 ) : vec4( 1.0 ); float a = mix( 1.0, vC.a * n.a, alfa ); if ( lage > 0.5 ) { vec3 c = t.rgb * vC.rgb * ton; if ( gras < 0.5 ) c = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) ) * vec3( 0.98, 1.03, 0.60 ); gl_FragColor = vec4( c, a ); return; }
        float s = gb( vW * 0.16 ), f = gb( vW * 0.62 + 7.3 ); gl_FragColor = vec4( gras * ( 0.70 + 0.30 * smoothstep( 0.2, 0.7, 0.6 * s + 0.4 * f ) ), gras * ( 0.16 + 0.55 * s * ( 0.55 + 0.45 * f ) ), gras * ( 0.10 + 0.55 * gb( vW * 0.09 + 31.0 ) ), a ); }` }); egna.set(k, q); slang.push(q); } return egna.get(k); };
  ytor.forEach((o, i) => { const alfa = !!(o.material.transparent || o.material.alphaTest > 0), q = new THREE.Mesh(o.geometry, yta(o.material, alfa)); q.matrixAutoUpdate = false; q.matrixWorld.copy(o.matrixWorld); q.frustumCulled = false; q.renderOrder = (/mark_gras/.test(o.material.name) && !alfa ? 0 : alfa ? 2000 : 1000) + i; scen.add(q); });
  // hinder, golv, vete och vatten: inget gräs
  const noll = new THREE.ShaderMaterial({ side: THREE.DoubleSide, depthTest: false, depthWrite: false, transparent: true, blending: THREE.NoBlending, toneMapped: false, uniforms: { omr }, vertexShader: VS, fragmentShader: 'void main() { gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 ); }' }); slang.push(noll);
  const L = golvytor(hinder, hojd), pos = new Float32Array(L.length * 18), svarta = new THREE.Group(); let k = 0;
  for (const [x, z, a, b, r] of L) { const c = Math.cos(r), s = Math.sin(r), p = (u, v) => { pos[k++] = x + u * c + v * s; pos[k++] = 0; pos[k++] = z - u * s + v * c; }; p(-a, -b); p(a, -b); p(a, b); p(-a, -b); p(a, b); p(-a, b); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(L.length * 12), 2)); slang.push(geo);
  for (const [g, M] of [[geo, null], ...vatten.map(o => [o.geometry, o.matrixWorld])]) { const q = new THREE.Mesh(g, noll); q.matrixAutoUpdate = false; if (M) q.matrixWorld.copy(M); q.frustumCulled = false; q.renderOrder = 5000; svarta.add(q); } scen.add(svarta);
  const mal = srgb => new THREE.WebGLRenderTarget(srgb ? w >> 1 : w, srgb ? h >> 1 : h, { depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, colorSpace: srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace });
  const fore = renderer.getRenderTarget(), rensa = renderer.autoClear, farg0 = renderer.getClearColor(new THREE.Color()), alfa0 = renderer.getClearAlpha(), skugga = renderer.shadowMap.autoUpdate, info = renderer.info.autoReset;
  const [K, F] = gamla || [mal(false), mal(true)]; renderer.autoClear = true; renderer.shadowMap.autoUpdate = false; renderer.setClearColor(0x000000, 1);
  for (const [t, lage] of [[K, 0], [F, 1]]) { for (const m of egna.values()) m.uniforms.lage.value = lage; svarta.visible = !lage; renderer.setRenderTarget(t); renderer.render(scen, kam); }
  renderer.setRenderTarget(fore); renderer.autoClear = rensa; renderer.shadowMap.autoUpdate = skugga; renderer.setClearColor(farg0, alfa0); renderer.info.autoReset = info; for (const q of slang) q.dispose();
  K.texture.name = 'graskarta'; F.texture.name = 'markfarg'; return { karta: K.texture, farg: F.texture, mal: [K, F], bredd: w, hojd: h };
}
