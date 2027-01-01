// Panorama 12 – småfåglar som sitter dolda i vetet, buskarna och vassen och lyfter när någon rör sig för nära. Fredriks önskan: fåglar som effekt och ledtråd.
// En flock ritas inte alls medan den sitter. Den som kryper kommer förbi, den som springer får upp den. Då flyger den i en båge över stråna och slår ner på ett nytt ställe,
// där den kan skrämmas igen. Ibland lyfter en flock av sig själv, så ett uppflog är en ledtråd och inget facit. Platserna är nya varje omgång.
// Fåglarna skickas inte mellan telefonerna. Båda väljer samma platser för samma match, och båda vet var spelarna är. Vart en flock flyger kan skilja.
// Banan har platserna (bana.smafaglar = [[x, z, art, höjd]]) och modellen (modeller/smafagel.glb). Avstånden är föreslagna av ChatGPT (Ledtradar V1), utom att flocken flyttar i stället för att försvinna.
import { slumpare } from './fagelregler.js';

export const SMAFAGLAR = {
  flockar: 12, isar: 24,              // så många flockar per omgång, och så många meter minst mellan dem från början
  antal: [[13, 19], [5, 8]],         // starar i vetet, sparvar i buskar och vass
  inom: [[1.0, 1.4], [1.9, 2.8], [2.9, 4.5], [99, 8]],     // [upp till den här farten i m/s, skräms inom så många meter]: kryper, hukar, går, springer
  small: { skott: 16, traff: 4, granat: 24 },
  bort: [32, 95], fritt: 18,          // så långt flyger de, och så långt från närmaste människa landar de helst
  fart: [9, 11], start: 0.55,         // meter per sekund, och sekunder tills de är uppe i fart
  hojd: [4.5, 8],                     // meter över stråna när de är som högst
  droj: 0.55,                         // sista fågeln lyfter så här långt efter den första
  vila: 7,                            // sekunder efter landningen innan samma flock kan skrämmas igen
  lugn: [34, 0.35],                   // var 34:e sekund: så stor är chansen att en flock lyfter utan orsak
  max: 40,                            // så många av varje art ritas som mest samtidigt
  nara: 20, stor: [50, 150, 2.3]      // meter (delat med förstoringen): närmare än så ritas den noga modellen. Från 50 till 150 meter växer de till drygt dubbelt, så att en flock märks på håll även utan kikarsikte
};
export function smaInom(v, F = SMAFAGLAR) { for (const [upp, d] of F.inom) if (v <= upp) return d; return 0; }
const mjuk = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Reglerna, utan bild. platser: [[x, z, art, h]]. hojd(x, z) = marken. vid(flock, orsak) när en flock lyfter: orsak { sort, x, z, vem } eller null om den lyfter av sig själv.
export function skapaFlockar({ platser, hojd, vid = () => {}, fro = 1944, F = SMAFAGLAR }) {
  let slump = slumpare(fro), tid = 0, lugnT = F.lugn[0]; const flockar = [], tagen = new Set(), mellan = a => a[0] + (a[1] - a[0]) * slump();
  // Bara husbro-duell. En post i fliken. Ingen positionshistorik eller nättrafik.
  const nyckel = 'panorama12:landning:1';
  let minnesId = null;
  function sparaVila() {
    if (!minnesId || flockar.some(f => f.lage !== 'sitter')) return;
    try {
      const p = flockar.map(f => f.plats), vila = flockar.map(f => Math.max(0, Math.round(1000 * (f.vilar - tid))));
      sessionStorage.setItem(nyckel, JSON.stringify({ id: minnesId, t: Date.now(), p, vila, s: slump.las(), lugnT }));
    } catch { /* privat läge eller full lagring */ }
  }
  function aterlas() {
    if (!minnesId) return;
    try {
      const a = JSON.parse(sessionStorage.getItem(nyckel) || 'null');
      if (!a) return;
      const dt = Date.now() - a.t;
      if (a.id !== minnesId || !Number.isSafeInteger(a.t) || dt < 0 || dt >= 43200000) {
        sessionStorage.removeItem(nyckel); return;
      }
      const { p, vila, s } = a;
      if (!Array.isArray(p) || p.length !== flockar.length || new Set(p).size !== p.length ||
          !Array.isArray(vila) || vila.length !== p.length ||
          !vila.every(v => Number.isInteger(v) && v >= 0 && v <= F.vila * 1000) ||
          s !== (s >>> 0) || !Number.isFinite(a.lugnT) || a.lugnT <= 0 || a.lugnT > F.lugn[0]) return;
      if (!p.every((i, j) => Number.isInteger(i) && platser[i] && (platser[i][2] ? 1 : 0) === flockar[j].art)) return;
      tagen.clear();
      flockar.forEach((f, j) => {
        const i = p[j], q = platser[i];
        f.plats = i; f.x = q[0]; f.z = q[1]; f.h0 = q[3] || 0.35;
        f.vilar = Math.max(0, vila[j] - dt) / 1000;
        tagen.add(i);
      });
      slump.aterstall(s);
      // Ingen serie av försenade spontana uppflog när sidan öppnas igen.
      lugnT = Math.max(0.1, a.lugnT - dt / 1000);
    } catch { /* använd vanlig matchstart om posten saknas eller är skadad */ }
  }
  function nyOmgang(n = 0, grund = fro, id = null) {
    minnesId = id;
    slump = slumpare(grund * 31 + n * 7919 + 17); tid = 0; lugnT = F.lugn[0]; flockar.length = 0; tagen.clear(); const kvar = platser.map((p, i) => i);
    for (let i = kvar.length - 1; i > 0; i--) { const j = Math.floor(slump() * (i + 1)); [kvar[i], kvar[j]] = [kvar[j], kvar[i]]; }
    for (const i of kvar) { if (flockar.length >= F.flockar) break; const p = platser[i]; if (flockar.some(f => Math.hypot(f.x - p[0], f.z - p[1]) < F.isar)) continue; ny(i, p); }
    aterlas();
  }
  function ny(i, p) {
    const art = p[2] ? 1 : 0, med = []; for (let k = Math.round(mellan(F.antal[art])); k > 0; k--) { const a = slump() * 6.283, r = 0.4 + 1.7 * Math.sqrt(slump()); med.push({ ox: Math.sin(a) * r, oz: Math.cos(a) * r, oy: slump(), d: med.length ? slump() * F.droj : 0, v: 0.95 + slump() * 0.1, fas: slump() * 6.283, takt: 0.8 + slump() * 0.5 }); }
    flockar.push({ id: flockar.length, art, med, plats: i, x: p[0], z: p[1], h0: p[3] || 0.35, lage: 'sitter', vilar: 0, t: 0, vag: null }); tagen.add(i);
  }
  // Nytt ställe: helst bort från det som skrämde, fritt från folk, i samma sorts växtlighet.
  function valj(f, fran, gar) {
    let b = null; for (let i = 0; i < platser.length; i++) {
      const p = platser[i]; if (tagen.has(i) || (p[2] ? 1 : 0) !== f.art) continue; const dx = p[0] - f.x, dz = p[1] - f.z, d = Math.hypot(dx, dz); if (d < F.bort[0] || d > F.bort[1] * 1.6) continue;
      let v = slump() * 1.2 - Math.max(0, d - F.bort[1]) * 0.05; if (fran) { const qx = f.x - fran.x, qz = f.z - fran.z, q = Math.hypot(qx, qz); if (q > 0.2) v += 1.6 * (dx * qx + dz * qz) / (d * q); }
      for (const m of gar) if (Math.hypot(m.x - p[0], m.z - p[1]) < F.fritt) { v -= 3; break; } if (!b || v > b.v) b = { v, i, d };
    } return b;
  }
  function lyft(f, orsak, gar) {
    const m = valj(f, orsak, gar); if (!m) return false; const p = platser[m.i], dx = p[0] - f.x, dz = p[1] - f.z, sid = (slump() < 0.5 ? -1 : 1) * (0.12 + slump() * 0.22), w = { x0: f.x, z0: f.z, x1: p[0], z1: p[1], cx: (f.x + p[0]) / 2 - dz * sid, cz: (f.z + p[1]) / 2 + dx * sid, h0: f.h0, h1: p[3] || 0.35, H: mellan(F.hojd), v: mellan(F.fart), L: 0, mark: [] };
    const N = 20, y = []; let fx = w.x0, fz = w.z0; for (let i = 0; i <= N; i++) { const q = plan(w, i / N); w.L += Math.hypot(q[0] - fx, q[1] - fz); fx = q[0]; fz = q[1]; y.push(hojd(fx, fz)); }
    for (let i = 0; i <= N; i++) { let s = 0, n = 0; for (let k = -2; k <= 2; k++) if (y[i + k] !== undefined) { s += y[i + k]; n++; } w.mark.push(i === 0 || i === N ? y[i] : Math.max(s / n, y[i])); }
    tagen.delete(f.plats); tagen.add(m.i); f.plats = m.i; f.vag = w; f.t = 0; f.lage = 'flyger'; vid(f, orsak); return true;
  }
  const plan = (w, k) => { const a = (1 - k) * (1 - k), b = 2 * k * (1 - k), c = k * k; return [a * w.x0 + b * w.cx + c * w.x1, a * w.z0 + b * w.cz + c * w.z1]; };
  // Var fågel i i flocken är vid tiden t efter uppflogget. false = den sitter (före eller efter flykten).
  function lage(f, i, t, ut) {
    const w = f.vag, m = f.med[i], u = t - m.d; if (!w || u <= 0) return false; const k = w.v * m.v * (u - F.start * (1 - Math.exp(-u / F.start))) / w.L; if (k >= 1) return false;
    const [cx, cz] = plan(w, k), q = k * 20, n = Math.min(19, Math.floor(q)), mark = w.mark[n] + (w.mark[n + 1] - w.mark[n]) * (q - n), upp = mjuk(0, 0.26, k) * (1 - mjuk(0.72, 1, k)), s = 1 + 0.7 * upp, v = u * m.takt + m.fas;
    ut.x = cx + m.ox * s + upp * 0.7 * Math.sin(v * 1.7); ut.z = cz + m.oz * s + upp * 0.7 * Math.cos(v * 1.3 + m.fas);
    ut.y = mark + w.h0 + (w.h1 - w.h0) * k + upp * (w.H + (m.oy - 0.5) * 2.4 + 0.45 * Math.sin(v * 3.1)); ut.slag = 0.35 + 0.65 * mjuk(-0.35, 0.5, Math.cos(v * 3.1)) + 0.4 * (1 - mjuk(0.1, 0.3, k)); return true;
  }
  function steg(dt, gar = []) {
    tid += dt; for (const f of flockar) if (f.lage === 'flyger') { f.t += dt; if (f.t > 0.9 * f.vag.L / f.vag.v && f.med.every((m, i) => f.t > m.d && !lage(f, i, f.t, TMP))) { f.x = f.vag.x1; f.z = f.vag.z1; f.h0 = f.vag.h1; f.lage = 'sitter'; f.vilar = tid + F.vila; sparaVila(); } }
    if ((lugnT -= dt) <= 0) { lugnT = F.lugn[0]; if (slump() < F.lugn[1]) { const l = flockar.filter(f => f.lage === 'sitter' && tid > f.vilar && !gar.some(m => Math.hypot(m.x - f.x, m.z - f.z) < F.fritt)); if (l.length) lyft(l[Math.floor(slump() * l.length)], null, gar); } }
  }
  const TMP = {};
  // gar: [{ x, z, v, vem }], v = farten i m/s. Anropas några gånger per sekund.
  function nara(gar) { let n = 0; for (const f of flockar) { if (f.lage !== 'sitter' || tid < f.vilar) continue; for (const m of gar) if (Math.hypot(m.x - f.x, m.z - f.z) < smaInom(m.v, F)) { if (lyft(f, { sort: 'steg', x: m.x, z: m.z, vem: m.vem }, gar)) n++; break; } } return n; }
  function smaller(x, z, sort, gar = []) { const r = F.small[sort] || 0; let n = 0; if (r) for (const f of flockar) if (f.lage === 'sitter' && Math.hypot(x - f.x, z - f.z) < r && lyft(f, { sort, x, z }, gar)) n++; return n; }
  nyOmgang(0); return { flockar, nyOmgang, steg, nara, small: smaller, lage, lyft, get tid() { return tid; } };
}

// Fjäderfärg per band i modellen: hjässa, kind, bröst, rygg, vinge, stjärt, (ben), näbb.
const FARG = [['#1c1b1e', '#2b2927', '#272528', '#2e2c2a', '#3b3430', '#262220', '#222222', '#3a3222'], ['#6a5c4d', '#b8aa92', '#a3977f', '#7b5e41', '#6b5038', '#4a3a2b', '#222222', '#2c2824']], STORLEK = [1.55, 1.1];
const TOM = { antal: 0, uppdatera() {}, small() {}, nollstall() {}, satt() {}, flockar: [] };

// modell = smafagel.glb. platser = bana.smafaglar. vid(typ, d): 'lyfter' med { x, y, z, antal, orsak }.
export function skapaSmafaglar(THREE, { scen, modell, platser, hojd, pa = true, vid = () => {}, fro = 1944 }) {
  const geon = []; if (modell) modell.scene.traverse(o => { if (o.isMesh) geon[/langt/.test(o.name + (o.parent ? o.parent.name : '')) ? 1 : 0] = o.geometry; }); if (!geon[0] || !platser || !platser.length) return TOM; if (!geon[1]) geon[1] = geon[0];
  const F = SMAFAGLAR, mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), c = new THREE.Color(); let igang = !!pa, tid = 0, naraT = 0;
  // Vingarna slår kring sina leder: vinkeln räknas ut för varje fågel och skickas med. UV.x säger hur mycket en punkt hör till vingen (minus = vänster).
  mat.onBeforeCompile = s => {
    s.vertexShader = 'attribute float vinge;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      float vV = uv.x, vA = abs( vV ) * vinge * sign( vV ), vC = cos( vA ), vS = sin( vA ); objectNormal.xy = mat2( vC, vS, - vS, vC ) * objectNormal.xy;`).replace('#include <begin_vertex>', `#include <begin_vertex>
      vec2 vL = vec2( sign( vV ) * 0.014, 0.043 ); if ( vV != 0.0 ) { transformed.xy = vL + mat2( vC, vS, - vS, vC ) * ( transformed.xy - vL ); transformed.x = mix( transformed.x, vL.x + ( transformed.x - vL.x ) * ( 1.0 - 0.28 * max( 0.0, vinge ) ), abs( vV ) ); }`);
  };
  mat.customProgramCacheKey = () => 'smafagel1';
  // fyra nät: starar och sparvar, nära och på håll
  const nat = [0, 1, 2, 3].map(j => {
    const art = j & 1, rad = FARG[art], g = geon[j >> 1].clone(), uv = g.attributes.uv, f = new Float32Array(uv.count * 3); for (let i = 0; i < uv.count; i++) { c.set(rad[Math.min(7, Math.round(uv.getY(i)))]); f[i * 3] = c.r; f[i * 3 + 1] = c.g; f[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(f, 3));
    const v = new THREE.InstancedBufferAttribute(new Float32Array(F.max), 1); v.setUsage(THREE.DynamicDrawUsage); g.setAttribute('vinge', v); const m = new THREE.InstancedMesh(g, mat, F.max); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.count = 0; m.frustumCulled = false; m.castShadow = m.receiveShadow = false; m.name = 'smafaglar_' + j; m.userData.roll = 'rorlig'; scen.add(m); return { m, v, S: STORLEK[art] };
  });
  const R = skapaFlockar({ platser, hojd, fro, vid: (f, orsak) => vid('lyfter', { x: f.x, y: hojd(f.x, f.z), z: f.z, antal: f.med.length, art: f.art, orsak }) });
  const a = {}, b = {}, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), p = new THREE.Vector3(), st = new THREE.Vector3(), senast = new Map(), lever = s => s && s.lever !== false && s.synlig !== false;
  function gaende(px, pz, andra) {
    const ut = [], ta = (vem, x, z) => { const f = senast.get(vem); let v = 0; if (f && tid > f.t && tid - f.t < 1) { v = Math.hypot(x - f.x, z - f.z) / (tid - f.t); if (v > 12) v = 0; } senast.set(vem, { x, z, t: tid }); ut.push({ x, z, v, vem }); };
    ta('jag', px, pz); if (andra) for (const s of andra) if (lever(s)) ta(s, s.x, s.z); return ut;
  }
  let gar = [];
  function uppdatera(dt, px, pz, andra = null, zoom = 1) {
    if (!igang) return; dt = Math.min(dt, 0.1); tid += dt; if ((naraT -= dt) <= 0) { naraT = 0.25; gar = gaende(px, pz, andra); R.nara(gar); } R.steg(dt, gar);
    const n = [0, 0, 0, 0]; for (const f of R.flockar) if (f.lage === 'flyger') for (let i = 0; i < f.med.length; i++) {
      if (!R.lage(f, i, f.t, a)) continue; const d = Math.hypot(a.x - px, a.z - pz) / zoom, q = f.art + (d > F.nara ? 2 : 0), o = nat[q], k = n[q]; if (k >= F.max) continue; if (!R.lage(f, i, f.t + 0.06, b)) { b.x = a.x; b.y = a.y; b.z = a.z + 0.1; }
      const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1e-3, m = f.med[i]; E.set(-Math.atan2(dy, l) * 0.8, Math.atan2(dx, dz), 0.35 * Math.sin(tid * 1.3 * m.takt + m.fas)); M.compose(p.set(a.x, a.y, a.z), Q.setFromEuler(E), st.setScalar(o.S * (1 + (F.stor[2] - 1) * mjuk(F.stor[0], F.stor[1], d)))); o.m.setMatrixAt(k, M);
      o.v.array[k] = 0.12 + Math.min(1.1, a.slag) * 0.95 * Math.sin(tid * 6.283 * 9.5 * m.takt + m.fas); n[q]++;
    }
    nat.forEach((o, i) => { if (n[i] || o.m.count) { o.m.count = n[i]; o.m.instanceMatrix.needsUpdate = true; o.v.needsUpdate = true; } });
  }
  // n = omgångens nummer. I en duell är det matchens nummer, så att båda telefonerna väljer samma platser.
  function nollstall(n = 0, grund = fro, id = null) { senast.clear(); gar = []; naraT = 0; R.nyOmgang(n, grund, id); for (const o of nat) o.m.count = 0; }
  function satt(nu) { igang = !!nu; for (const o of nat) o.m.visible = igang; }
  satt(igang); return { antal: R.flockar.length, flockar: R.flockar, R, nat, uppdatera, small: (x, z, sort) => { if (igang) R.small(x, z, sort, gar); }, nollstall, satt };
}
