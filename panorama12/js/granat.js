// Panorama 12 – handgranat: kastbana som visas i förväg, studs mot samma hinder som stoppar kulor, stubin,
// explosion med tryckvåg, splitter och rök, skada som stoppas av skydd (mur, vall, hus) och bildskakning.
import { HORNKAST, hornbana, valjBage } from './hornkast.js';
import { I } from './installningar.js';
import { hojd, underlag, vattendjup } from './mark.js';

export const STUDS = { jord: 0.3, sand: 0.14, vatten: 0.08, betong: 0.46, sten: 0.46, tra: 0.4, metall: 0.5, sack: 0.15, tak: 0.4, lov: 0.1 };      // så mycket av farten som blir kvar i studsen, efter vad den slår i
const KASTFAKTOR = { sta: 1, kna: 0.86, ligg: 0.6 };

export function skapaGranater(THREE, o) {
  const { scen, kamera, K, spelare, R, vapen, fx, ljud, vid = () => {} } = o, P = spelare.P, V = THREE.Vector3;
  const lista = [], p0 = new V(), v0 = new V(), fram = new V(), hoger = new V(), upp = new V(), q = new THREE.Quaternion(), d = new V(), n = new V();
  let soldater = null, lopnr = 0;
  const mat = new THREE.MeshStandardMaterial({ color: 0x3f4a2a, roughness: 0.75, metalness: 0.3 }), geo = new THREE.SphereGeometry(0.03, 10, 8); geo.scale(1, 1.3, 1);
  // Vapenchattens granater (vapenhander.js) när filerna finns, annars den enkla kulan. mot = motspelarens i en duell.
  const form = mot => { const F = vapen.nya && vapen.nya.flyg, f = F && (mot ? F.mot : F.egen), m = f ? f.ny() : new THREE.Mesh(geo, mat); m.castShadow = true; m.userData.axel = f ? f.axel : null; return m; }, qA = new THREE.Quaternion(), aA = new V(), bA = new V();
  // En granat som ligger still läggs ner på sidan längs marken, i stället för att stanna stående i luften.
  function lagg(g, dt) {
    const ax = g.m.userData.axel; if (!ax || !g.norm) return; if (!g.liggQ) { aA.copy(ax).applyQuaternion(g.m.quaternion); bA.copy(aA).addScaledVector(g.norm, -aA.dot(g.norm)); if (bA.lengthSq() < 1e-4) bA.set(1, 0, 0).addScaledVector(g.norm, -g.norm.x); g.liggQ = qA.setFromUnitVectors(aA, bA.normalize()).multiply(g.m.quaternion).clone(); }
    g.m.quaternion.slerp(g.liggQ, 1 - Math.exp(-dt / 0.05));
  }
  // --- kastbanan: prickar längs banan och en ring där granaten hamnar ---
  const N = 48, bGeo = new THREE.BufferGeometry(), bPos = new Float32Array(N * 3); bGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3).setUsage(THREE.DynamicDrawUsage));
  const c = document.createElement('canvas'); c.width = c.height = 32; { const g = c.getContext('2d'), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,240,200,0.9)'); gr.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); }
  const bana = new THREE.Points(bGeo, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(c), size: 7, sizeAttenuation: false, transparent: true, opacity: 0.75, depthWrite: false, depthTest: false, fog: false, toneMapped: false })); bana.frustumCulled = false; bana.visible = false; bana.renderOrder = 15; scen.add(bana);
  const ringG = new THREE.RingGeometry(0.42, 0.5, 40); ringG.rotateX(-Math.PI / 2); const ring = new THREE.Mesh(ringG, new THREE.MeshBasicMaterial({ color: 0xffe7b0, transparent: true, opacity: 0.85, depthWrite: false, depthTest: false, fog: false, toneMapped: false })); ring.visible = false; ring.renderOrder = 15; scen.add(ring);
  const fara = new THREE.Mesh(new THREE.RingGeometry(0.985, 1, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff8a5a, transparent: true, opacity: 0.35, depthWrite: false, depthTest: false, fog: false, toneMapped: false })); fara.visible = false; fara.renderOrder = 15; scen.add(fara);

  // Var kastet börjar och med vilken fart (ur kamerans riktning, lite uppåt).
  // data = kast med telefonen (se kastsving.js): egen hastighet, och höjdvinkel mätt från blicken.
  // I hörnläget kastas den alltid med en hand runt hörnet (js/hornkast.js): data.langd = så långt in, utan gyro HORNKAST.utanGyro.
  const hornut = {}, forsok = { p: new V(), v: new V(), vila: false, prov: true }; let bage = { nyckel: '', hogre: 0 };
  // Provar ett kast mot banans hinder, i samma steg som det riktiga kastet, och ger var granaten blir liggande.
  function provflyg(p, v) { const g = forsok; g.p.set(...p); g.v.set(...v); g.vila = g.vat = false; for (let t = 0; t < I.granatStubin && !steg(g, 0.012); t += 0.012); return [g.p.x, g.p.z]; }
  // Hur mycket högre bågen ska gå för att komma över det som står runt hörnet. Räknas en gång per hörn, ställning och längd, inte för varje bildruta.
  function hojBage(h, langd) { const nyckel = [h.hx, h.hz, h.sida, R.S.stallning, langd].join(); if (bage.nyckel !== nyckel) bage = { nyckel, hogre: valjBage(h, P.y, R.S.stallning, langd, provflyg, hornut) }; return bage.hogre; }
  function utgang(pos, fart, data = null) {
    const hn = P.horn && P.horn.aktiv ? P.horn : null; if (hn && (!data || data.horn)) { const langd = data ? data.langd : HORNKAST.utanGyro; hornbana(hn, P.y, R.S.stallning, langd, hornut, hojBage(hn, langd)); pos.set(...hornut.p); fart.set(...hornut.v); return; } if (data && data.horn) data = null;
    kamera.getWorldPosition(pos); kamera.getWorldQuaternion(q); fram.set(0, 0, -1).applyQuaternion(q); hoger.set(1, 0, 0).applyQuaternion(q); upp.set(0, 1, 0).applyQuaternion(q);
    pos.addScaledVector(hoger, 0.16).addScaledVector(upp, 0.13).addScaledVector(fram, 0.6);
    const f = (data ? data.hastighet : I.granatKastFart) * (KASTFAKTOR[R.S.stallning] || 1), h = data ? data.hojdvinkel * Math.PI / 180 : 0.2; fart.copy(fram).multiplyScalar(Math.cos(h)).addScaledVector(upp, Math.sin(h)).normalize().multiplyScalar(f);
    // får inte börja inne i ett hinder: dra tillbaka mot ögat om något är i vägen
    kamera.getWorldPosition(d); n.copy(pos).sub(d); const L = n.length(); n.multiplyScalar(1 / L); const tr = K.strale(d.x, d.y, d.z, n.x, n.y, n.z, L + 0.08, 'kula'); if (tr) pos.copy(d).addScaledVector(n, Math.max(0.05, tr.t - 0.1));
  }
  // Ett tidssteg. Ger true om granaten ligger still.
  function steg(g, dt) {
    if (g.vila) return true;
    g.v.y -= 9.81 * dt; g.v.multiplyScalar(1 - 0.02 * dt); d.copy(g.v).multiplyScalar(dt); const L = d.length(); if (L < 1e-6) return false; d.multiplyScalar(1 / L);
    const tr = K.strale(g.p.x, g.p.y, g.p.z, d.x, d.y, d.z, L + 0.03, 'kula', { vatten: false });
    const djup = vattendjup(g.p.x, g.p.z), vyta = djup > 0.03 ? K.vatten ?? hojd(g.p.x, g.p.z) + djup : null;      // en flod har samma höjd överallt (K.vatten), ån på Fältet lutar
    if (vyta !== null && g.p.y < vyta) { if (!g.vat) { g.vat = true; if (!g.prov) g.plums = { x: g.p.x, y: vyta, z: g.p.z }; } g.v.multiplyScalar(Math.max(0, 1 - 5 * dt)); }      // den plumsar i och sjunker
    if (!tr) { g.p.addScaledVector(d, L); return false; }
    g.p.set(tr.x + tr.nx * 0.035, tr.y + tr.ny * 0.035, tr.z + tr.nz * 0.035); n.set(tr.nx, tr.ny, tr.nz); const vn = g.v.dot(n), e = STUDS[tr.material] ?? 0.35;
    g.v.addScaledVector(n, -(1 + e) * vn); const vn2 = g.v.dot(n); d.copy(g.v).addScaledVector(n, -vn2).multiplyScalar(0.62); g.v.copy(d).addScaledVector(n, vn2); g.studs = { styrka: Math.min(1, Math.abs(vn) / 6), material: tr.material };
    if (n.y > 0.6 && g.v.length() < 0.9) { g.v.set(0, 0, 0); g.vila = true; g.norm = n.clone(); }
    return g.vila;
  }
  // Räkna ut banan i förväg (samma steg som det riktiga kastet) och visa den.
  const prov = { p: new V(), v: new V(), vila: false, prov: true };
  function visaBana(pa) {
    bana.visible = ring.visible = fara.visible = !!pa && I.kastbanaPa; if (!bana.visible) return null;
    utgang(prov.p, prov.v); prov.vila = false; let i = 0, t = 0; const dt = 0.03, var3 = Math.max(1, Math.round(I.granatStubin / dt / N));
    for (let s = 0; t < I.granatStubin; s++) { if (s % var3 === 0 && i < N) { bPos[i * 3] = prov.p.x; bPos[i * 3 + 1] = prov.p.y; bPos[i * 3 + 2] = prov.p.z; i++; } if (steg(prov, dt)) break; t += dt; }
    for (let k = i; k < N; k++) { bPos[k * 3] = prov.p.x; bPos[k * 3 + 1] = prov.p.y; bPos[k * 3 + 2] = prov.p.z; }
    bGeo.attributes.position.needsUpdate = true; const gy = hojd(prov.p.x, prov.p.z);
    ring.position.set(prov.p.x, Math.max(gy, prov.p.y - 0.03) + 0.04, prov.p.z); fara.position.copy(ring.position); fara.scale.setScalar(I.granatRadie);
    return prov.p;
  }
  function kasta() {
    const m = form(false), g = { id: ++lopnr, p: new V(), v: new V(), m, t: 0, vila: false, snurr: new V(7 + Math.random() * 6, 3, 9 + Math.random() * 5), studs: null, horn: !!(P.horn && P.horn.aktiv) }; utgang(g.p, g.v, vapen.T.kastData); vapen.T.kastData = null;
    // soldatens egen rörelse följer med
    const yaw = blickYaw(); g.v.x += Math.sin(yaw) * R.S.v * 0.6; g.v.z += -Math.cos(yaw) * R.S.v * 0.6;
    m.position.copy(g.p); scen.add(m); lista.push(g); egnaUte(); ljud.S.granatbygel(g.p.clone()); vid('kastad', g); return g;
  }
  // Så många av spelarens egna granater har inte exploderat än. Vapnet tas inte upp förrän talet är noll (js/vapen.js).
  const egnaUte = () => { let n = 0; for (const g of lista) if (!g.frammande) n++; vapen.T.granatUte = n; };
  const blickYaw = () => { kamera.getWorldQuaternion(q); fram.set(0, 0, -1).applyQuaternion(q); return Math.atan2(fram.x, -fram.z); };
  function explodera(g) {
    scen.remove(g.m); const gy = hojd(g.p.x, g.p.z), pos = g.p.clone(); if (pos.y - gy < 0.5) pos.y = gy + 0.12;
    const ul = pos.y - gy < 0.6 ? underlag(pos.x, pos.z) : 'sten'; if (ul === 'vatten') pos.y = Math.max(pos.y, gy + vattendjup(pos.x, pos.z) + 0.02); fx.granat(pos, ul);
    kamera.getWorldPosition(d); const avst = d.distanceTo(pos); ljud.S.explosion(pos, avst, ul);
    // skada: bara om det är fri väg mellan explosionen och kroppen (skydd fungerar)
    const R0 = I.granatRadie, fran = { x: pos.x, y: pos.y + 0.35, z: pos.z };
    let skadaSpelare = 0, skyddad = false;
    if (avst < R0 * 1.6) { const fritt = K.fritt(fran.x, fran.y, fran.z, d.x, d.y - 0.1, d.z, 'kula') || K.fritt(fran.x, fran.y, fran.z, P.x, P.y + Math.max(0.2, P.oga * 0.5), P.z, 'kula'); if (fritt) { const k = Math.max(0, 1 - avst / R0); skadaSpelare = 170 * k * k * (R.S.stallning === 'ligg' ? 0.55 : 1) * (g.kraft || 1); } else skyddad = avst < R0; }
    const tid = avst / 343;
    setTimeout(() => { spelare.skaka(Math.min(2.2, 9 / (avst + 2.5))); if (skadaSpelare > 1) spelare.skada(skadaSpelare, pos); }, Math.min(800, tid * 1000));
    const antal = soldater ? soldater.explosion(pos, R0, fran, g.frammande ? 0 : 1) : 0, fallna = g.tappad && soldater ? soldater.explosion(pos, R0, fran, 1) : g.frammande ? 0 : antal;      // motspelarens granat skadar mina soldater, min egen skadar aldrig dem
    vid('explosion', { pos, avstand: avst, skyddad, fallna, underlag: ul, id: g.id, frammande: !!g.frammande });
  }
  // En granat som motspelaren har kastat (nätspel). Den flyger och studsar här på samma sätt, men smäller när motspelarens
  // telefon säger till, och då på den plats som den telefonen anger. Kommer inget besked smäller den själv strax efter stubintiden.
  // vanta = så länge dröjer det innan den syns (s): vid ett hushörn öppnar figuren handen en stund efter att beskedet har kommit.
  // o: fiendens granat i ensamspelet (js/fiendekast.js): { fiende: true, stubin: exakt tid (s), kraft: så mycket av skadan spelaren får, tappad: den som skulle kasta föll av mitt skott, och den skadar hans egna }.
  function frammande(id, p, v, stubin, vanta = 0, o = null) {
    const m = form(true), g = { id, frammande: true, stubin: Math.min(12, Math.max(0.5, stubin || I.granatStubin)) + 1.2, p: new V(p[0], p[1], p[2]), v: new V(v[0], v[1], v[2]), m, t: 0, vila: false, snurr: new V(9, 3, 11), studs: null, vanta }; if (o) Object.assign(g, o);
    m.position.copy(g.p); m.visible = !(vanta > 0); scen.add(m); lista.push(g); return g;
  }
  function small(id, p) {
    const i = lista.findIndex(g => g.frammande && g.id === id), g = i >= 0 ? lista.splice(i, 1)[0] : { id, frammande: true, m: new THREE.Object3D(), p: new V() };
    g.p.set(p[0], p[1], p[2]); explodera(g);
  }
  function uppdatera(dt) {
    for (let i = lista.length - 1; i >= 0; i--) {
      const g = lista[i]; g.t += dt; let kvar = dt; if (g.vanta > 0) { g.vanta -= dt; kvar = 0; if (g.vanta <= 0) g.m.visible = true; } while (kvar > 1e-5) { const s = Math.min(kvar, 0.012); steg(g, s); kvar -= s; if (g.plums) { const w = g.plums; g.plums = null; d.set(w.x, w.y, w.z); n.set(0, 1, 0); fx.traff('vatten', d, n); ljud.S.studs(d.clone(), 1, 'vatten'); } if (g.studs) { ljud.S.studs(g.p, g.studs.styrka, g.studs.material); g.snurr.multiplyScalar(0.5); g.studs = null; } }
      g.m.position.copy(g.p); if (!g.vila) { g.m.rotation.x += g.snurr.x * dt; g.m.rotation.z += g.snurr.z * dt; } else lagg(g, dt);
      if (g.t >= (g.frammande ? g.stubin : I.granatStubin)) { lista.splice(i, 1); explodera(g); }
    }
    egnaUte();
    if (vapen.granatVald() && vapen.T.hallerIn && !vapen.T.medTelefon && vapen.T.kast > 0.2) visaBana(true); else if (bana.visible) visaBana(false);
  }
  vapen.T.kastKlar = kasta;
  // Provar ett kast från p = [x, y, z] med farten v = [x, y, z]: var blir granaten liggande? Ger [x, z].
  const prova = (p, v) => provflyg(p, v);
  return { uppdatera, visaBana, kasta, prova, frammande, small, lista, form, kopplaSoldater(s) { soldater = s; }, rensa() { for (const g of lista) scen.remove(g.m); lista.length = 0; egnaUte(); visaBana(false); } };
}
