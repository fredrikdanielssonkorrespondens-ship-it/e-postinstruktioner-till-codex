// Panorama 12 – skottmärken. Kulor lämnar märken i väggar, murar, tak, trä och plåt, och märkena ligger kvar.
// Tre delar:
//   1. markeFor(): vilket märke en yta får, efter materialets namn (sten, puts, tegel, trä, plåt) eller inget alls (glas, halm, löv).
//   2. js/ytsok.js: letar upp den riktiga ytan längs kulans väg. Kollisionen är enkla lådor, så utan det hamnar märken i luften bredvid taken.
//   3. Ritningen: alla märken ritas i ETT ritanrop. När platserna är slut byts det äldsta märket ut.
// Bilderna (texturer/marken/skotthal_a_1024.webp och .json) är ljudchattens egna, gjorda för spelet. Se KALLOR.md.
import { skapaYtsok } from './ytsok.js';

// ---------- 1. vilket märke får ytan? ----------
// Första mönstret som passar materialets namn gäller. grupp = vilket märke (null = ytan stoppar kulan men får inget märke: glas, halm).
// adring: åt vilket håll träets ådring går. 'u' och 'v' = längs ytbildens bredd eller höjd, 'upp' = rakt upp.
// fx: vilken sorts damm och flisor träffen ger (namnen i js/effekter.js). null = som kollisionen säger.
const STEN = { grupp: 'sten', fx: 'sten' }, KALK = { grupp: 'sten', ton: 0xfff0d2, fx: 'sten' }, PUTS = { grupp: 'puts', fx: 'sten' }, TEGEL = { grupp: 'tegel', fx: 'tak' }, PLAT = { grupp: 'plat', fx: 'metall' }, JARN = { grupp: 'jarn', fx: 'metall' };
const INGET = { grupp: null, fx: null }, HALM = { grupp: null, fx: 'sack' }, TRA = adring => ({ grupp: 'tra', adring, fx: 'tra' });
// Ytor som inte räknas alls: kulan syns gå rakt igenom löv och gräs, och marken har sin egen träff.
export const RAKNAS_INTE = /lov|blad|gras|vete|tuva|skugga|mark_/;
// Miljöchattens samlingsbilder för småsaker och gårdssaker (tunnor, pumpar, kärror, lådor): en bild med många sorters yta. Där avgör kollisionens material
// (trä, metall eller sten) märket. Utan den här regeln fick tunnorna, pumparna och skottkärrorna inga märken alls.
export const EFTER_KOLLISION = { tra: TRA('upp'), metall: PLAT, sten: STEN, tak: TEGEL };
export const MARKREGLER = [
  [/^N44_(smasaker|gard)/, 'kollision'],
  [/halm|_ho$/, HALM],
  [/glas|mork|kol|svart|sack|tyg/, INGET],
  [/byggdelar/, 'band'],                                              // en bild med flera sorters yta: platsen i bilden avgör (BYGGDELAR nedan)
  [/^NO_(mur|kant|kalvarie|brunn)/, KALK],                            // Kyrkbyn: kyrkan, väderkvarnen, stenkorset och brunnen
  [/^NO_(tra|spansk_ryttare|vagvisare|karra|strandgrind|strandstolpe|strandramp|plank)/, TRA('upp')],      // Kyrkbyn: kyrkans trä, spärren, vägvisaren och hästkärran. Stranden: hindren av stock och plank
  [/^NB_tra/, TRA('upp')],                                            // Bron: godsvagnarna, träbron och ladan
  [/^NO_(jeep|landstigningsbat)/, PLAT],                              // tunn plåt: jeepvraket och båtarna
  [/^N44_(snitt|stam|stubbe)/, TRA('upp')],                           // skogen: stockar, stubbar och avsågade ändar
  [/tegel/, TEGEL],                                                   // också takpannor av tegel
  [/kalksten|gul-sten|stenmur/, KALK],                                // gul kalksten: märket får väggens ton
  [/puts|betong|omfattning|^vit$/, PUTS],
  [/bark/, { grupp: 'bark', adring: 'upp', fx: 'tra' }],               // stammar: barken är mörk, så det ljusa träet under måste synas
  [/karm|takfot/, TRA('upp')],
  [/trapanel|planka|dorr|lucka/, TRA('u')],                           // bilden trapanel har ådringen längs bredden
  [/gammalt-tra|^tra$|port|bjalke/, TRA('v')],                        // bilden gammalt-tra har stående brädor
  [/zink|plat|tunna|hink|ranna|korrug|rost/, PLAT],                    // tunn plåt: kulan går igenom och lämnar ett hål
  [/jarn|stal|band|massing|vrak|pansar|metall|igelkott/, JARN],       // tjockt gods: en buckla
  [/sten|sockel|skiffer|tak/, STEN]
];
// N44_byggdelar (miljöchattens hus på Fältet): en bild i band. v räknas uppifrån (0) och ner (1), u från vänster.
export const BYGGDELAR = [
  { v: [0, 0.285], marke: PUTS },
  { v: [0.285, 0.563], marke: TRA('u') },                             // plankor, omålade och blå
  { v: [0.563, 0.708], marke: TEGEL },
  { v: [0.708, 1], u: [0, 0.362], marke: INGET },                     // fönsterglas
  { v: [0.708, 1], u: [0.362, 0.8], marke: HALM },                    // halm
  { v: [0.708, 0.94], u: [0.8, 0.903], marke: PLAT },                 // zinkplåt och rost
  { v: [0.708, 1], u: [0.8, 1], marke: INGET }                        // svart
];
const brak = t => t - Math.floor(t);
// Ger ytans märke: { grupp, ton, adring, fx }. undefined = ytan räknas inte (okänd, eller löv och gräs).
export function markeFor(material, u = 0, v = 0, kollision = 'tra') {
  if (RAKNAS_INTE.test(material)) return undefined;
  for (const [monster, marke] of MARKREGLER) {
    if (!monster.test(material)) continue;
    if (marke === 'kollision') return EFTER_KOLLISION[kollision] || EFTER_KOLLISION.tra;
    if (marke !== 'band') return marke;
    const bu = brak(u), bv = brak(v); for (const b of BYGGDELAR) if (bv >= b.v[0] && bv < b.v[1] && (!b.u || (bu >= b.u[0] && bu < b.u[1]))) return b.marke;
    return INGET;
  }
  return undefined;
}
// Kollisionens material som kan få märken. Jord, löv, sandsäckar och kroppar får inga.
export const MARKBARA = new Set(['sten', 'tra', 'metall', 'tak']);
export const SOKNING = { bakom: 0.6, fram: 3.5 };      // meter: så långt före och efter kollisionens träffpunkt som den riktiga ytan söks

// ---------- 3. ritningen ----------
// bild = arket med märken (8 × 4 rutor), data = skotthal_a.json (rutor och mått per grupp).
export function skapaSkottmarken(THREE, { scen, bild, data, max = 96, storlek = () => 1, markbild = null, markhojd = null }) {
  bild.colorSpace = THREE.SRGBColorSpace; bild.flipY = false; bild.generateMipmaps = true; bild.minFilter = THREE.LinearMipmapLinearFilter; bild.anisotropy = 4; bild.needsUpdate = true;
  const geo = new THREE.PlaneGeometry(1, 1), ruta = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); geo.setAttribute('ruta', ruta);
  const mat = new THREE.MeshStandardMaterial({ map: bild, roughness: 0.94, metalness: 0, envMapIntensity: 0.3, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  mat.name = 'skottmarken';
  // varje märke visar sin egen ruta i arket. Rutans v räknas uppifrån, därför 1 - uv.y.
  mat.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 ruta;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = ruta.xy + vec2( uv.x, 1.0 - uv.y ) * ruta.zw;'); };
  const nat = new THREE.InstancedMesh(geo, mat, max); nat.name = 'skottmarken'; nat.frustumCulled = false; nat.count = 0; nat.renderOrder = 2; nat.receiveShadow = true; nat.castShadow = false; nat.userData.roll = 'effekt';
  nat.setColorAt(0, new THREE.Color(0xffffff)); scen.add(nat);
  // Vilka rutor i arket varje sorts yta får: [grupp i arket, hur ofta, storlek mot bildens eget mått].
  // Sten: arkets rena stenmärken är ljusa flisor utan mörk grop. På en stenmur med ljusa fogar syns de knappt (provat i banan).
  // Därför är hälften av märkena i sten den sort som har en mörk grop i mitten och en ljus krans: den syns på både mörk och ljus sten.
  const GRUPP = { sten: [['puts', 0.5, 1], ['sten', 0.25, 1.15], ['sten_flisa', 0.25, 1.2]], puts: [['puts', 0.65, 1], ['puts_flisa', 0.35, 1]], tegel: [['tegel', 0.65, 1], ['tegel_flisa', 0.35, 1]],
    tra: [['tra_in', 1, 1]], bark: [['tra_in', 0.6, 1.15], ['tra_ut', 0.4, 1]], plat: [['plat', 1, 1]], jarn: [['plat_buckla', 1, 1]] };
  // Nyslagen sten och puts är ljusare än den vittrade väggen runt om. ljus = hur mycket ljusare än bilden (1 = som bilden).
  const LJUS = { bark: 1.7, sten: 1.35, puts: 1.25, tegel: 1.15 };
  const valj = lista => { let t = Math.random(); for (const v of lista) { t -= v[1]; if (t <= 0) return v; } return lista[0]; };
  const z = new THREE.Vector3(), x = new THREE.Vector3(), y = new THREE.Vector3(), xr = new THREE.Vector3(), yr = new THREE.Vector3(), p = new THREE.Vector3(), M = new THREE.Matrix4(), farg = new THREE.Color();
  let nasta = 0, forra = -1, lagda = 0, senaste = null, sokta = 0;
  // Ett märke. punkt och normal i världens mått. o.upp = ådringens riktning (trä), o.ton = färgton, o.skala, o.ruta (bestämd ruta, för prov)
  function lagg(grupp, punkt, normal, o = {}) {
    const val = valj(GRUPP[grupp] || GRUPP.sten), g = data.grupper[val[0]]; if (!g) return -1;
    let r = o.ruta ?? g.rutor[Math.floor(Math.random() * g.rutor.length)]; if (o.ruta === undefined && g.rutor.length > 1 && r === forra) r = g.rutor[(g.rutor.indexOf(r) + 1) % g.rutor.length]; forra = r;      // inte samma ruta två gånger i rad
    const st = g.storlek_m * val[2] * (o.skala ?? 1) * storlek() * (0.9 + Math.random() * 0.2);
    z.copy(normal).normalize(); const adring = o.upp && o.upp.lengthSq() > 1e-6;
    if (adring) y.copy(o.upp).addScaledVector(z, -o.upp.dot(z)); else y.set(0, 0, 0);
    if (y.lengthSq() < 1e-6) { if (Math.abs(z.y) > 0.9) y.set(1, 0, 0); else y.set(0, 1, 0); y.addScaledVector(z, -y.dot(z)); }
    y.normalize(); x.crossVectors(y, z).normalize();
    // sten och puts vrids hur som helst. Trä följer ådringen: rakt eller upp och ner, med en liten slumpvis lutning.
    const v = adring ? (Math.random() < 0.5 ? Math.PI : 0) + (Math.random() - 0.5) * 0.08 : Math.random() * 6.2832, c = Math.cos(v), s = Math.sin(v);
    xr.copy(x).multiplyScalar(c).addScaledVector(y, s).multiplyScalar(st); yr.copy(y).multiplyScalar(c).addScaledVector(x, -s).multiplyScalar(st);
    p.copy(punkt).addScaledVector(z, 0.004); M.makeBasis(xr, yr, z).setPosition(p);
    const i = nasta; nasta = (nasta + 1) % max; nat.count = Math.max(nat.count, i + 1); lagda++;
    nat.setMatrixAt(i, M); nat.instanceMatrix.needsUpdate = true; nat.setColorAt(i, farg.set(o.ton ?? 0xffffff).multiplyScalar(LJUS[grupp] ?? 1)); nat.instanceColor.needsUpdate = true;
    ruta.setXYZW(i, (r % data.kolumner) / data.kolumner, Math.floor(r / data.kolumner) / data.rader, 1 / data.kolumner, 1 / data.rader); ruta.needsUpdate = true;
    return i;
  }
  // Kulhål i marken: egen bild (texturer/marken/markhal_a.webp, 2 × 2 rutor) och eget ritanrop. Följer markens lutning. De äldsta byts ut när platserna är slut.
  let jord = null, jordNasta = 0, jordLagda = 0; const YM = skapaYtsok();
  if (markbild && markhojd) {
    markbild.colorSpace = THREE.SRGBColorSpace; markbild.flipY = false; markbild.generateMipmaps = true; markbild.minFilter = THREE.LinearMipmapLinearFilter; markbild.anisotropy = 4; markbild.needsUpdate = true;
    const jg = new THREE.PlaneGeometry(1, 1), jr = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); jg.setAttribute('ruta', jr);
    const jm = new THREE.MeshStandardMaterial({ map: markbild, roughness: 1, metalness: 0, envMapIntensity: 0.3, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); jm.name = 'markhal'; jm.onBeforeCompile = mat.onBeforeCompile;
    jord = new THREE.InstancedMesh(jg, jm, max); jord.name = 'markhal'; jord.frustumCulled = false; jord.count = 0; jord.renderOrder = 1; jord.receiveShadow = true; jord.userData.roll = 'effekt'; scen.add(jord);
  }
  function laggJord(pos) {
    if (!jord) return -1; const E = 0.15, X = pos.x, Z = pos.z, r = YM.sok(X, pos.y + 0.5, Z, 0, -1, 0, 0.9);      // den ritade markens yta, om den finns med. Annars höjdkartan
    const h = r ? r.y : markhojd(X, Z); z.set(markhojd(X - E, Z) - markhojd(X + E, Z), 2 * E, markhojd(X, Z - E) - markhojd(X, Z + E)).normalize();
    y.set(0, 0, 1).addScaledVector(z, -z.z).normalize(); x.crossVectors(y, z); const v = Math.random() * 6.2832, c = Math.cos(v), s = Math.sin(v), st = 0.42 * storlek() * (0.8 + Math.random() * 0.45);
    xr.copy(x).multiplyScalar(c).addScaledVector(y, s).multiplyScalar(st); yr.copy(y).multiplyScalar(c).addScaledVector(x, -s).multiplyScalar(st); p.set(X, h, Z).addScaledVector(z, 0.012); M.makeBasis(xr, yr, z).setPosition(p);
    const i = jordNasta, k = Math.floor(Math.random() * 4); jordNasta = (jordNasta + 1) % max; jord.count = Math.max(jord.count, i + 1); jordLagda++; jord.setMatrixAt(i, M); jord.instanceMatrix.needsUpdate = true; const jr = jord.geometry.attributes.ruta; jr.setXYZW(i, (k % 2) / 2, (k >> 1) / 2, 0.5, 0.5); jr.needsUpdate = true; return i;
  }
  function rensa() { nat.count = 0; nasta = 0; forra = -1; if (jord) { jord.count = 0; jordNasta = 0; } }

  // ---------- 2. de riktiga ytorna ----------
  const Y = skapaYtsok(), lasare = new WeakMap(), kand = new Map();      // kand: materialnamn → räknas ytan? (så att mönstren bara provas en gång per namn)
  const raknas = namn => { let k = kand.get(namn); if (k === undefined) kand.set(namn, k = markeFor(namn, 0.5, 0.1) !== undefined); return k; };
  // Läser en geometri första gången den behövs. Platsen i ytbilden räknas om med bildens egen förskjutning, om den har någon.
  const lasGeo = (g, map) => () => {
    const P = g.attributes.position, U = g.attributes.uv, n = P.count, pos = new Float32Array(n * 3), uv = U ? new Float32Array(n * 2) : null; let m = null;
    if (map && uv) { map.updateMatrix(); const e = map.matrix.elements; if (e[0] !== 1 || e[4] !== 1 || e[1] || e[3] || e[6] || e[7]) m = e; }
    for (let i = 0; i < n; i++) { pos[i * 3] = P.getX(i); pos[i * 3 + 1] = P.getY(i); pos[i * 3 + 2] = P.getZ(i);
      if (uv) { const a = U.getX(i), b = U.getY(i); uv[i * 2] = m ? m[0] * a + m[3] * b + m[6] : a; uv[i * 2 + 1] = m ? m[1] * a + m[4] * b + m[7] : b; } }
    return { pos, uv, index: g.index ? g.index.array : null };
  };
  // En fast modell: mesh (geometri och material) och var den står. Material som inte kan få märken hoppas över. Ger antal ytor som lades in.
  function laggTillMesh(mesh, matris) {
    const g = mesh.geometry, mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]; if (!g || !g.attributes.position || mats.length !== 1) return 0; const arMark = /mark_/.test(mats[0].name || ''); if (!arMark && !raknas(mats[0].name || '')) return 0;
    let las = lasare.get(g); if (!las) lasare.set(g, las = lasGeo(g, mats[0].map));
    if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox;
    return (arMark ? YM : Y).laggTill({ form: g, las, matris: matris.elements, material: mats[0].name, lada: [b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z] }) ? 1 : 0;
  }
  // Allt under en grupp som står still: vanliga meshar med ett material som kan få märken. Instanser och figurer med skelett hoppas över.
  function samla(rot) { let n = 0; rot.updateMatrixWorld(true); rot.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && o !== nat) n += laggTillMesh(o, o.matrixWorld); }); return n; }

  // En kula har träffat kollisionen i pos (material enligt kollisionen, riktning = kulans färdriktning).
  // Letar upp den riktiga ytan, lägger märket och svarar var dammet ska komma: { pos, normal, fx } eller null (ingen yta hittad: som förut).
  const up = new THREE.Vector3(), svarPos = new THREE.Vector3(), svarN = new THREE.Vector3(), svar = { pos: svarPos, normal: svarN, fx: null, marke: -1, yta: '' };
  function traff(material, pos, normal, riktning) {
    if (material === 'jord') { if (normal.y > 0.5) laggJord(pos); return null; }      // dammet kommer som förut
    if (!MARKBARA.has(material)) return null;
    let dx, dy, dz; if (riktning) { dx = riktning.x; dy = riktning.y; dz = riktning.z; } else { dx = -normal.x; dy = -normal.y; dz = -normal.z; }
    const l = Math.hypot(dx, dy, dz); if (l < 1e-6) return null; dx /= l; dy /= l; dz /= l;
    let r = Y.sok(pos.x - dx * SOKNING.bakom, pos.y - dy * SOKNING.bakom, pos.z - dz * SOKNING.bakom, dx, dy, dz, SOKNING.bakom + (material === 'tra' ? 1.2 : SOKNING.fram)); sokta++;
    // Smala och lutande stammar står inte mitt i kollisionens raka cylinder: sök rakt in mot mitten, och sedan lite åt sidorna.
    if (!r && material === 'tra') for (const o of [0, 0.12, -0.12, 0.24, -0.24, 0.36, -0.36]) { r = Y.sok(pos.x + normal.x * 0.3 - dz * o, pos.y, pos.z + normal.z * 0.3 + dx * o, dx, dy, dz, 1.2); if (r) break; }
    if (!r) { senaste = null; return null; }
    const m = markeFor(r.material, r.u, r.v, material); svarPos.set(r.x, r.y, r.z); svarN.set(r.nx, r.ny, r.nz); svar.fx = m ? m.fx : null; svar.marke = -1; svar.yta = r.material;
    if (m && m.grupp) {
      let upp = null;
      if (m.adring === 'upp') upp = up.set(0, 1, 0); else if (m.adring && (r.tx || r.ty || r.tz)) { up.set(r.tx, r.ty, r.tz); if (m.adring === 'v') up.crossVectors(svarN, up); upp = up; } else if (m.adring) upp = up.set(0, 1, 0);
      svar.marke = lagg(m.grupp, svarPos, svarN, { upp, ton: m.ton });
    }
    senaste = { yta: r.material, grupp: m ? m.grupp : null, fx: svar.fx, marke: svar.marke, plats: [r.x, r.y, r.z], normal: [r.nx, r.ny, r.nz], flyttad: Math.hypot(r.x - pos.x, r.y - pos.y, r.z - pos.z) };
    return svar;
  }
  traff.vagg = Y; traff.mark = YM;                                    // den ritade väggen och marken, för blodet (js/blod.js)
  // senaste = vad den senaste sökningen gav (till proven): ytans material, märkets grupp, platsen och hur långt från kollisionens punkt den låg.
  return { nat, lagg, rensa, traff, laggTillMesh, samla, sok: Y, jord, get jordLagda() { return jordLagda; }, get lagda() { return lagda; }, get ytor() { return Y.antal; }, get senaste() { return senaste; }, get sokta() { return sokta; } };
}
