// Glasrutor som går sönder, i spelet. En bana talar själv om att den har glas: "glasrutor": "<fil>" i banans <namn>_bana.json (huvud.js läser filen).
// Rutorna ritas och hålls reda på av miljöchattens js/bana/glas.js (oförändrad: tre ritanrop för alla rutor). Här finns det som är spelets:
// kulor, granater, skärvor som faller, ljud och omstart. Reglerna står i js/glasregler.js.
//
//   const glas = skapaGlasspel(THREE, { scen, rutor, ark, arkdata, markhojd, ljud, pa, vid });
//   glas.kula(pos, riktning)      där en kula tog (i väggen) och åt vilket håll den gick. Svarar null (inget glas), 'tom' (rutan var redan borta), 'hal' eller 'krossad'
//   glas.linje(fran, riktning, langd)   för den som skjuter inifrån ett rum eller annars vet kulans hela väg: första rutan längs linjen
//   glas.explosion(pos)           en handgranat. Svarar hur många rutor som ändrades
//   glas.uppdatera(dt)            varje bildruta (skärvorna)        glas.nollstall()   ny omgång: alla rutor som från början
//   glas.sattRuta(id, lage)       för nätspel, om lägena en dag ska skickas       glas.satt(pa)   av och på i menyn
// Ljud: finns ljud.S.glasKrossas(pos, 'hal' | 'krossad') används den (den kommer med ljudpaketet). Annars ett enkelt reservljud ur ljud.puff.
import { skapaGlas } from './bana/glas.js';
import { GLAS, glasFonster, kulaMotGlas, granatMotRuta, antalSkarvor } from './glasregler.js';

export function skapaGlasspel(THREE, { scen, rutor, ark = null, arkdata = null, markhojd = () => 0, ljud = null, pa = true, vid = null, malade = false }) {
  if (ark) { ark.colorSpace = THREE.SRGBColorSpace; ark.anisotropy = 4; }
  const glas = skapaGlas(THREE, rutor, { ark, arkdata });
  // En ruta är en platt yta. Genomskinligt material med två sidor ritas annars två gånger (baksidan först), alltså sex ritanrop i stället för tre.
  for (const o of glas.grupp.children) if (o.material) o.material.forceSinglePass = true;
  // malade = huset har redan ett helt fönster (målat eller byggt). Då ritas inget helt glas. En trasig ruta får mörker bakom sig, så att det målade glaset försvinner.
  let morker = null, trasiga = 0; const [helNat, halNat, krossNat] = glas.grupp.children;
  if (malade) {
    helNat.visible = false; const mm = new THREE.MeshBasicMaterial({ color: 0x07090b, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); mm.name = 'glas_morker'; for (const o of [halNat, krossNat]) { o.material.polygonOffset = true; o.material.polygonOffsetFactor = -4; o.material.polygonOffsetUnits = -4; }
    morker = new THREE.InstancedMesh(krossNat.geometry, mm, rutor.length); morker.instanceMatrix = krossNat.instanceMatrix; morker.name = 'glas_morker'; morker.frustumCulled = false; morker.userData.roll = 'effekt'; glas.grupp.add(morker);
  }
  const visa = () => { if (!malade) return; trasiga = 0; for (let i = 0; i < rutor.length; i++) if (glas.lage(i) !== 'hel') trasiga++; halNat.visible = krossNat.visible = morker.visible = trasiga > 0; }; visa();
  const fran = rutor.map(r => (r.lage === 'krossad' || r.lage === 'hal') ? r.lage : 'hel'), lageAv = i => glas.lage(i), fonster = glasFonster(rutor);
  const grupp = glas.grupp; scen.add(grupp); let igang = !!pa; grupp.visible = igang;

  // ---- skärvor: ett ritanrop, bilder ur arkets grupp "skarvor" ----
  const SR = arkdata && arkdata.grupper && arkdata.grupper.skarvor ? arkdata.grupper.skarvor.rutor : null, N = ark && SR ? GLAS.skarvorHogst : 0, S = [];
  let nat = null, aktiva = 0, nasta = 0; const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), SK = new THREE.Vector3(), NOLL = new THREE.Matrix4().makeScale(0, 0, 0);
  if (N) {
    const g = new THREE.PlaneGeometry(1, 1), uv = new Float32Array(N * 4), B = arkdata.bredd, H = arkdata.hojd;
    for (let i = 0; i < N; i++) { const [x, y, b, h] = SR[i % SR.length]; uv.set([(x + 1) / B, 1 - (y + h - 1) / H, (b - 2) / B, (h - 2) / H], i * 4); }
    g.setAttribute('skarva', new THREE.InstancedBufferAttribute(uv, 4));
    const m = new THREE.MeshBasicMaterial({ map: ark, color: 0xd9e4ea, transparent: true, depthWrite: false, side: THREE.DoubleSide, alphaTest: 0.06 }); m.name = 'glas_skarvor'; m.forceSinglePass = true;
    m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 skarva;').replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_MAP\n\tvMapUv = skarva.xy + uv * skarva.zw;\n#endif'); };
    m.customProgramCacheKey = () => 'glasskarvor1';
    nat = new THREE.InstancedMesh(g, m, N); nat.name = 'glas_skarvor'; nat.frustumCulled = false; nat.userData.roll = 'effekt'; nat.renderOrder = 3; nat.visible = false;
    for (let i = 0; i < N; i++) { nat.setMatrixAt(i, NOLL); S.push({ lage: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, rz: 0, wx: 0, wy: 0, wz: 0, s: 0, t: 0, mark: 0 }); }
    grupp.add(nat);
  }
  function stall(i) { const s = S[i]; if (!s.lage) { nat.setMatrixAt(i, NOLL); return; } E.set(s.rx, s.ry, s.rz); Q.setFromEuler(E); V.set(s.x, s.y, s.z); SK.set(s.s, s.s, s.s); M.compose(V, Q, SK); nat.setMatrixAt(i, M); }
  // n skärvor ur rutan r. De faller utåt från huset, så att de syns: glaset som går inåt hamnar i det mörka rummet.
  function slapp(r, n) {
    if (!nat || n <= 0) return; const nx = r.riktning[0], nz = r.riktning[1];
    for (let k = 0; k < n; k++) {
      const i = nasta; nasta = (nasta + 1) % N; const s = S[i], a = (Math.random() - 0.5) * r.bredd, h = (Math.random() - 0.5) * r.hojd, ut = 0.25 + Math.random() * 1.5, sid = (Math.random() - 0.5) * 1.1;
      if (!s.lage) aktiva++; s.lage = 1; s.t = 0; s.x = r.mitt[0] - nz * a + nx * 0.03; s.y = r.mitt[1] + h; s.z = r.mitt[2] + nx * a + nz * 0.03;
      s.vx = nx * ut - nz * sid; s.vz = nz * ut + nx * sid; s.vy = -0.2 + Math.random() * 1.3; s.rx = Math.random() * 6.28; s.ry = Math.random() * 6.28; s.rz = Math.random() * 6.28;
      s.wx = (Math.random() - 0.5) * 16; s.wy = (Math.random() - 0.5) * 16; s.wz = (Math.random() - 0.5) * 10; s.s = GLAS.skarvstorlek * (0.55 + Math.random() * 0.9); s.mark = markhojd(s.x + nx * 0.6, s.z + nz * 0.6);
    }
    nat.visible = true;
  }
  function uppdatera(dt) {
    if (!aktiva || !igang) return; dt = Math.min(dt, 0.05);
    for (let i = 0; i < N; i++) {
      const s = S[i]; if (!s.lage) continue;
      if (s.lage === 1) {
        s.vy -= 9.8 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; s.rx += s.wx * dt; s.ry += s.wy * dt; s.rz += s.wz * dt; s.t += dt;
        if (s.vy < 0) { const m = markhojd(s.x, s.z); if (s.y <= m + 0.012 || s.t > 6) { s.lage = 2; s.t = 0; s.y = m + 0.012 + (i % 7) * 0.0006; s.rx = -Math.PI / 2; s.ry = 0; s.rz = Math.random() * 6.28; } }
      } else { s.t += dt; if (s.t > GLAS.liggerKvar) { s.s *= 1 - Math.min(1, dt * 3); if (s.s < 0.004) { s.lage = 0; aktiva--; } } else continue; }
      stall(i);
    }
    nat.instanceMatrix.needsUpdate = true; if (!aktiva) nat.visible = false;
  }
  function rensaSkarvor() { if (!nat) return; for (let i = 0; i < N; i++) { S[i].lage = 0; nat.setMatrixAt(i, NOLL); } aktiva = 0; nat.instanceMatrix.needsUpdate = true; nat.visible = false; }

  // ---- ljud ----
  function lat(pos, sort) {
    if (!ljud) return; if (ljud.S && ljud.S.glasKrossas) { ljud.S.glasKrossas(pos, sort); return; } if (!ljud.puff) return;
    if (sort === 'hal') { ljud.puff({ pos, ref: 10, typ: 'highpass', frekvens: 4200, q: 0.9, langd: 0.05, volym: 0.45 }); ljud.puff({ pos, ref: 10, frekvens: 6800, q: 9, langd: 0.09, volym: 0.3, fordrojning: 0.012 }); return; }
    ljud.puff({ pos, ref: 14, typ: 'highpass', frekvens: 3200, frekvens2: 5200, q: 0.7, langd: 0.22, volym: 0.7, eko: 0.15 });
    for (let i = 0; i < 6; i++) ljud.puff({ pos, ref: 12, frekvens: 3000 + Math.random() * 5000, q: 14, langd: 0.05 + Math.random() * 0.07, volym: 0.2 + Math.random() * 0.2, fordrojning: 0.05 + Math.random() * 0.5 });
  }

  // ---- det som händer ----
  const P = { x: 0, y: 0, z: 0 };
  function andrad(id, nu, ljudet = true) { visa(); const r = rutor[id]; P.x = r.mitt[0]; P.y = r.mitt[1]; P.z = r.mitt[2]; slapp(r, antalSkarvor(nu, Math.random())); if (ljudet) lat({ x: P.x, y: P.y, z: P.z }, nu); if (vid) vid('glas', { id, lage: nu, x: P.x, y: P.y, z: P.z }); }
  function kula(pos, rikt) {
    if (!igang) return null; const h = kulaMotGlas(rutor, fonster, lageAv, pos.x, pos.y, pos.z, rikt.x, rikt.y, rikt.z); if (!h) return null; if (h.fore === 'krossad') return 'tom';
    const nu = glas.skjut(h.id); andrad(h.id, nu); return nu;
  }
  function linje(fran, rikt, langd) { if (!igang) return null; const h = glas.traff(fran.x, fran.y, fran.z, rikt.x, rikt.y, rikt.z, langd); if (!h) return null; const nu = glas.skjut(h.id); andrad(h.id, nu); return nu; }
  function explosion(pos) {
    if (!igang) return 0; let nya = 0, kvar = GLAS.skarvorPerSmall, narmast = null, dn = 1e9;
    for (let i = 0; i < rutor.length; i++) {
      const r = rutor[i], blir = granatMotRuta(r, i, glas.lage(i), pos.x, pos.y, pos.z); if (!blir) continue; glas.satt(i, blir); nya++;
      const n = Math.min(kvar, blir === 'krossad' ? 3 : 1); kvar -= n; slapp(r, n); const d = Math.hypot(r.mitt[0] - pos.x, r.mitt[2] - pos.z); if (d < dn) { dn = d; narmast = r; } if (vid) vid('glas', { id: i, lage: blir, x: r.mitt[0], y: r.mitt[1], z: r.mitt[2] });
    }
    if (nya) visa(); if (narmast) lat({ x: narmast.mitt[0], y: narmast.mitt[1], z: narmast.mitt[2] }, 'krossad'); return nya;
  }
  function nollstall() { for (let i = 0; i < rutor.length; i++) if (glas.lage(i) !== fran[i]) glas.satt(i, fran[i]); visa(); rensaSkarvor(); }
  function satt(nu) { igang = !!nu; grupp.visible = igang; if (!igang) rensaSkarvor(); }
  function tillstand() { const t = { hel: 0, hal: 0, krossad: 0, skarvor: aktiva, faller: 0 }; for (let i = 0; i < rutor.length; i++) t[glas.lage(i)]++; for (const s of S) if (s.lage === 1) t.faller++; return t; }
  // Rutor som sitter i en båge som går att öppna följer med den. bagar = V.bagar i js/vaningshus.js, med rutornas id i d.glasrutor. Rutorna ligger där de sitter när banan börjar, också i ett fönster som står öppet.
  const fast = []; function folj(bagar) { const nr = new Map(rutor.map((r, i) => [String(r.id), i])); for (const q of bagar) for (const id of q.d.glasrutor || []) { const i = nr.get(String(id)); if (i !== undefined) fast.push({ q, i, v: q.v, v0: q.v, m: [...rutor[i].mitt], r: [...rutor[i].riktning] }); } vridBagar(); }
  function vridBagar() { for (const f of fast) { const v = f.q.v; if (v === f.v) continue; f.v = v; const c = Math.cos(v - f.v0), s = Math.sin(v - f.v0), r = rutor[f.i], x = f.m[0] - f.q.x, z = f.m[2] - f.q.z; r.mitt = [f.q.x + x * c + z * s, f.m[1], f.q.z - x * s + z * c]; r.riktning = [f.r[0] * c + f.r[1] * s, -f.r[0] * s + f.r[1] * c]; glas.ritaOm(f.i); } }
  return { folj, vridBagar, antal: rutor.length, rutor, grupp, kula, linje, explosion, uppdatera, nollstall, satt, tillstand, lage: lageAv, sattRuta: (id, l) => { glas.satt(id, l); visa(); }, get igang() { return igang; }, get skarvor() { return S; } };
}
