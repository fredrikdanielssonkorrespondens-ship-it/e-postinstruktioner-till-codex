// Panorama 12 – himmel, sol och dis. En stor kupol med mjuk färgskala, solskiva och drivande moln (räknas i grafikkortet).
// val (frivilligt): { zenit, horisont } för en bana med annat ljus än byn (se banvarld.js).
// Den fotograferade himlen ligger i två lager, för 256 steg räcker inte till hela ljusomfånget och den jämna blå himlen blev trappsteg och rutor:
// <namn>_ton.bin = den mjuka tonen (256 × 64 rutor, 16-bitars flyttal, horisonten först) och <namn>_moln.webp = molnen som avvikelse
// från tonen (verktyg/himmel/tvalager.py). Delas av himlen, ån (flod.js) och havet (hav.js).
export const TONRUTOR = [256, 64];
export const HIMMELFOTO = `uniform highp sampler2D uFoto, uTon;
      vec3 himmelmoln(vec2 p){ vec3 f = textureLod(uFoto, p, 0.0).rgb * 1.15 - 0.3; return f * (0.4 + 0.6 * abs(f)); }
      vec3 himmelton(vec2 p){ return textureLod(uTon, p, 0.0).rgb; }
      vec3 himmelfoto(vec2 p){ return max(himmelton(p) + himmelmoln(p), 0.0); }`;
export function skapaHimmel(THREE, val = {}) {
  const solRiktning = new THREE.Vector3(-0.56, 0.5, 0.66).normalize();       // sen eftermiddag, solen snett bakom spelaren
  const farger = { zenit: new THREE.Color(val.zenit ?? 0x4f86c6), horisont: new THREE.Color(val.horisont ?? 0xd8dccb), mark: new THREE.Color(0xa9b08f), sol: new THREE.Color(0xfff0cf), dis: new THREE.Color(0xcfd6c8) };
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uZenit: { value: farger.zenit }, uHorisont: { value: farger.horisont }, uMark: { value: farger.mark }, uSol: { value: solRiktning }, uSolFarg: { value: farger.sol }, uTid: { value: 0 }, uFoto: { value: null }, uTon: { value: null }, uHar: { value: 0 }, uFotoK: { value: new THREE.Vector4(1, 1, 1, 0.09) } },
    vertexShader: 'varying vec3 vR; void main(){ vR = normalize(position); vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; gl_Position.z = gl_Position.w; }',
    fragmentShader: `
      precision highp float; varying vec3 vR; uniform vec3 uZenit, uHorisont, uMark, uSol, uSolFarg; uniform float uTid; uniform float uHar; uniform vec4 uFotoK;
      ${HIMMELFOTO}
      float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float brus(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
      float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ s += a * brus(p); p = p * 2.03 + 11.7; a *= 0.5; } return s; }
      void main(){
        vec3 r = normalize(vR); float y = r.y;
        vec3 c = mix(uHorisont, uZenit, pow(clamp(y, 0.0, 1.0), 0.48));
        c = mix(c, uMark, smoothstep(0.0, -0.18, y));
        float sd = max(dot(r, uSol), 0.0);
        c += uSolFarg * (pow(sd, 6.0) * 0.16 + pow(sd, 48.0) * 0.28);            // varmt sken runt solen
        if (uHar > 0.5) {                                                          // fotograferad himmel: solen sitter mitt i bilden, 30 grader upp, och bilden driver sakta
          float a = atan(r.x * uSol.z - r.z * uSol.x, r.x * uSol.x + r.z * uSol.z) / 6.2831853;
          vec2 fp = vec2(0.5 + a + 0.012 * sin(uTid * 0.0045), clamp(asin(clamp(y, 0.0, 1.0)) / 1.5707963, 0.002, 0.998)); vec3 f = himmelfoto(fp);
          f = f * f * 4.0 * uFotoK.rgb; f = mix(vec3(dot(f, vec3(0.3, 0.59, 0.11))), f, 0.8); f = mix(f, uHorisont, 0.12);      // dämpad: lite mindre färg och kontrast än fotot
          f /= 1.0 + 0.32 * max(0.0, max(f.r, f.g) - 0.75);
          c = mix(c, f, smoothstep(0.0, uFotoK.a, y));
        } else if (y > 0.015) {                                                           // moln på en plan nivå
          vec2 q = r.xz / (y + 0.11) * 1.25 + vec2(uTid * 0.006, uTid * 0.002);
          float m = fbm(q), m2 = fbm(q * 2.7 + 5.0);
          float tack = smoothstep(0.47, 0.78, m * 0.8 + m2 * 0.25) * smoothstep(0.015, 0.14, y);
          float ljus = 0.74 + 0.36 * smoothstep(0.3, 0.9, fbm(q + uSol.xz * 0.35)) + 0.3 * pow(sd, 4.0);
          vec3 moln = mix(vec3(0.63, 0.66, 0.72), vec3(1.0, 0.975, 0.93), clamp(ljus - 0.3, 0.0, 1.0)) * (0.92 + 0.12 * ljus);
          c = mix(c, moln, tack * 0.86);
        }
        c += uSolFarg * smoothstep(0.99955, 0.99985, dot(r, uSol)) * 2.2;       // solskivan
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor.rgb += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.0055;      // korn: skärmens egna 256 steg ska inte synas i den jämna blå himlen
      }`
  });
  const kupol = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), mat); kupol.scale.setScalar(2000); kupol.frustumCulled = false; kupol.renderOrder = -10; kupol.name = 'himmel';
  // bild = molnen, tabell = den mjuka tonen, från 0 till 90 graders höjd. Lagrade som roten ur ljuset delat med 4. Saknas någon av dem blir det den ritade himlen.
  function foto(bild, ton, tabell) {
    const n = TONRUTOR[0] * TONRUTOR[1]; if (!bild || !bild.image || bild.image.width < 9 || !tabell || tabell.byteLength !== n * 6) return false;
    const in3 = new Uint16Array(tabell), ut = new Uint16Array(n * 4); for (let i = 0; i < n; i++) { ut.set(in3.subarray(i * 3, i * 3 + 3), i * 4); ut[i * 4 + 3] = 0x3C00; }
    const T = new THREE.DataTexture(ut, TONRUTOR[0], TONRUTOR[1], THREE.RGBAFormat, THREE.HalfFloatType), U = mat.uniforms; T.wrapS = bild.wrapS = THREE.RepeatWrapping; T.wrapT = THREE.ClampToEdgeWrapping; bild.colorSpace = THREE.NoColorSpace;
    for (const b of [T, bild]) { b.generateMipmaps = false; b.minFilter = b.magFilter = THREE.LinearFilter; b.needsUpdate = true; }
    U.uFoto.value = bild; U.uTon.value = T; U.uFotoK.value.set(...ton); U.uHar.value = 1; return true;
  }
  return { kupol, mat, foto, solRiktning, farger, uppdatera(t, kamera) { mat.uniforms.uTid.value = t; kupol.position.copy(kamera.position); } };
}
// Ljus som hör ihop med himlen. Solens skugga följer spelaren.
// val (frivilligt): { sol, solStyrka, himmel, mark, himmelStyrka } för en bana med annat ljus än byn.
export function skapaLjus(THREE, scen, himmel, kvalitet, val = {}) {
  const hemi = new THREE.HemisphereLight(val.himmel ?? 0xc6d9f5, val.mark ?? 0x70694a, val.himmelStyrka ?? 1.05); scen.add(hemi);
  const sol = new THREE.DirectionalLight(val.sol ?? 0xffe6bd, val.solStyrka ?? 3.1); sol.castShadow = true;
  const px = kvalitet === 'lag' ? 1024 : 2048, R = kvalitet === 'hog' ? 46 : 40;
  sol.shadow.mapSize.set(px, px); Object.assign(sol.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 260 }); sol.shadow.bias = -0.0005; sol.shadow.normalBias = 0.045;
  // Skuggans djup avgör bara vilken yta som ligger närmast solen: 16 bitar är 4 mm på 259 m och tar halva minnet. Själva skuggan lagras som förut.
  { const djup = new THREE.DepthTexture(px, px, THREE.UnsignedShortType); djup.minFilter = djup.magFilter = THREE.NearestFilter; sol.shadow.map = new THREE.WebGLRenderTarget(px, px, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthTexture: djup }); sol.shadow.map.texture.name = 'sol.skugga'; sol.shadow.camera.updateProjectionMatrix(); }
  scen.add(sol); scen.add(sol.target);
  const steg = 2 * R / px * 4, tmp = new THREE.Vector3();
  return { hemi, sol, R, folj(p) { tmp.set(Math.round(p.x / steg) * steg, Math.round(p.y), Math.round(p.z / steg) * steg); sol.target.position.copy(tmp); sol.position.copy(tmp).addScaledVector(himmel.solRiktning, 130); sol.target.updateMatrixWorld(); } };
}
// Liten omgivningsbild av himlen så att metall och glas får speglingar.
export function skapaOmgivning(THREE, renderer, himmel) {
  const s = new THREE.Scene(); const k = himmel.kupol.clone(); k.material = himmel.mat; k.scale.setScalar(50); k.position.set(0, 0, 0); s.add(k);
  const pm = new THREE.PMREMGenerator(renderer); const rt = pm.fromScene(s, 0.04, 0.1, 100); pm.dispose(); return rt.texture;
}
