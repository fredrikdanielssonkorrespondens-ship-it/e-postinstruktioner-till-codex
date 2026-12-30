// Panorama 12 – världen: sätter ihop himmel, mark, häckar, murar, gård, träd, rekvisita, gräs och testbanan,
// och lägger samtidigt ut alla osynliga kollisionsformer. Två områden: 'a' = Normandie, 't' = testbanan.
import { GARD, HUS, HACKAR, MURAR, GRINDAR, STAKET, SANDSACKAR, TRAD, BUSKAR, REKVISITA, KYRKA, RUINER, STOLPAR, BRANDER, UPPDRAG, TESTBANA, TESTMAL, TESTSAKER, fruktgard, slump } from './karta.js';
import { hojd, NAT } from './mark.js';
import { skapaKollision } from './kollision.js';
import { skapaHimmel, skapaLjus, skapaOmgivning } from './himmel.js';
import { skapaMarkmaterial, skapaMarkyta, skapaFjarrmark, fjarrHojd } from './markyta.js';
import { skapaNatur } from './natur.js';
import { skapaGras } from './gras.js';
import { skapaByggare } from './byggklossar.js';
import { byggHus, skapaHusmaterial } from './hus.js';
import * as R from './rekvisita.js';
import * as BY from './bybygge.js';
import { skapaRok } from './rok.js';
import { skapaFormlinjer } from './formlinjer.js';
import { SIKTNIVA, siktZoom, grasISikte } from './sikteniva.js';

export function skapaVarld(THREE, renderer, res, kval) {
  const scen = new THREE.Scene(), himmel = skapaHimmel(THREE); scen.add(himmel.kupol);
  scen.fog = new THREE.FogExp2(himmel.farger.horisont.clone().multiplyScalar(0.97).getHex(), 0.0023);
  const ljus = skapaLjus(THREE, scen, himmel, kval.namn);
  const omgivning = () => { try { const gammal = scen.environment; scen.environment = skapaOmgivning(THREE, renderer, himmel); if (gammal) gammal.dispose(); } catch (e) { console.warn('ingen omgivningsbild', e); } }; omgivning();
  const K = skapaKollision({ hojd });
  const omr = { a: new THREE.Group(), t: new THREE.Group() }; omr.a.name = 'normandie'; omr.t.name = 'testbana'; scen.add(omr.a, omr.t);

  // ---------- mark ----------
  const markMat = { a: skapaMarkmaterial(THREE, res.tex, NAT.inre, renderer), t: skapaMarkmaterial(THREE, res.tex, NAT.test, renderer), f: skapaMarkmaterial(THREE, res.tex, null, renderer) };
  omr.a.add(skapaMarkyta(THREE, NAT.inre, markMat.a), skapaFjarrmark(THREE, markMat.f, NAT.inre));
  omr.t.add(skapaMarkyta(THREE, NAT.test, markMat.t));
  { const p = new THREE.Mesh(new THREE.PlaneGeometry(1800, 1800, 1, 1).rotateX(-Math.PI / 2), markMat.f); p.position.set(TESTBANA.x, -0.07, -150); p.name = 'testmark-fjarr'; omr.t.add(p); }

  // ---------- natur ----------
  const N = skapaNatur(THREE, res.natur, res.naturIndex, res.laddaTextur, renderer);
  const HACK4 = ['hack_bocage_4m_a', 'hack_bocage_4m_b', 'hack_bocage_4m_c'], HACKTRAD = ['trad_ek_a', 'trad_bok_c', 'trad_ek_b', 'trad_ek_c'], MUR2 = ['mur_sten_2m_a', 'mur_sten_2m_b', 'mur_sten_2m_c'];
  const HACK_BREDD = 1.12;            // halva häckens tjocklek (m), lika bred som bladen
  let fro = 1, forraTrad = false;
  // En rak häcksträcka från (x, z) i riktningen (dx, dz), längd L. Moduler om cirka 4 m som följer markens lutning.
  function hackStracka(x, z, dx, dz, L, kapStart, kapSlut, o = {}) {
    const rotY = Math.atan2(-dz, dx), omrade = o.omrade || 'a';
    const modul = (namn, s, len, sx, bak) => {
      const x0 = x + dx * s, z0 = z + dz * s, x1 = x + dx * (s + len), z1 = z + dz * (s + len), h0 = hojd(x0, z0), h1 = hojd(x1, z1);
      if (bak) N.placera(namn, x1, h1 - 0.1, z1, { rotY: rotY + Math.PI, lut: Math.atan2(h0 - h1, len), sx, omrade });
      else N.placera(namn, x0, h0 - 0.1, z0, { rotY, lut: Math.atan2(h1 - h0, len), sx, omrade });
    };
    let a = 0, b = L;
    if (kapStart && L > 4) { modul('hack_bocage_slut_' + (fro++ % 2 ? 'a' : 'b'), 0, 1.5, 1, true); a = 1.5; }
    if (kapSlut && L > 4) { modul('hack_bocage_slut_' + (fro++ % 2 ? 'a' : 'b'), L - 1.5, 1.5, 1, false); b = L - 1.5; }
    const kvar = b - a;
    if (kvar > 0.4) {
      if (kvar < 3) modul('hack_bocage_2m_' + (fro++ % 2 ? 'a' : 'b'), a, kvar, kvar / 2);
      else {
        const n = Math.max(1, Math.round(kvar / 4)), steg = kvar / n;
        for (let i = 0; i < n; i++) {
          const s = slump(fro++ * 3 + 7), trad = o.trad !== false && s < (o.tradAndel ?? 0.16) && i > 0 && i < n - 1 && !forraTrad; forraTrad = trad;
          modul(HACK4[Math.floor(s * 97) % 3], a + i * steg, steg, steg / 4);
          if (trad) { const cx = x + dx * (a + (i + 0.5) * steg), cz = z + dz * (a + (i + 0.5) * steg), y = hojd(cx, cz), art = HACKTRAD[Math.floor(s * 1931) % 4]; N.placera(art, cx, y - 0.1, cz, { rotY: s * 60, skala: art === 'trad_bok_c' ? 0.6 : 0.74, omrade }); K.laggCylinder({ x: cx, z: cz, r: 0.3, y0: y - 1, y1: y + 6.5, material: 'tra', namn: 'häckträd' }); }
        }
      }
    }
    const nb = Math.max(1, Math.ceil(L / 6)), lb = L / nb;       // kollision i bitar så att höjden följer marken
    for (let i = 0; i < nb; i++) {
      const cx = x + dx * (i + 0.5) * lb, cz = z + dz * (i + 0.5) * lb, hA = hojd(x + dx * i * lb, z + dz * i * lb), hB = hojd(x + dx * (i + 1) * lb, z + dz * (i + 1) * lb), mitt = (hA + hB) / 2, bas = { x: cx, z: cz, bx: lb / 2 + 0.02, rot: rotY };
      K.laggLada({ ...bas, bz: HACK_BREDD, y0: Math.min(hA, hB) - 1.5, y1: mitt + 1.0, material: 'jord', namn: 'häckvall' });          // jordvallen stoppar allt
      K.laggLada({ ...bas, bz: HACK_BREDD, y0: mitt + 1.0, y1: Math.max(hA, hB) + 2.6, material: 'lov', kula: false, namn: 'häck' });   // lövverket stoppar kroppar och sikt, inte kulor
    }
  }
  // En häck längs en bruten linje, med gluggar. oppningar = [[start längs linjen, längd], ...]
  function hack(punkter, oppningar = [], o = {}) {
    let tot = 0; for (let i = 0; i < punkter.length - 1; i++) tot += Math.hypot(punkter[i + 1][0] - punkter[i][0], punkter[i + 1][1] - punkter[i][1]);
    const fasta = []; let s = 0; for (const [u, l] of [...oppningar].sort((p, q) => p[0] - q[0])) { if (u > s) fasta.push([s, u, s > 0, true]); s = u + l; } if (s < tot) fasta.push([s, tot, s > 0, false]);
    let acc = 0;
    for (let i = 0; i < punkter.length - 1; i++) {
      const [ax, az] = punkter[i], [bx, bz] = punkter[i + 1], L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L;
      for (const [r0, r1, k0, k1] of fasta) { const a = Math.max(r0, acc), b = Math.min(r1, acc + L); if (b - a < 0.5) continue; hackStracka(ax + dx * (a - acc), az + dz * (a - acc), dx, dz, b - a, k0 && a === r0, k1 && b === r1, o); }
      acc += L;
    }
  }
  function mur(punkter, o = {}) {
    const [[ax, az], [bx, bz]] = punkter, L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L, rotY = Math.atan2(-dz, dx), n = Math.max(1, Math.round(L / 2)), steg = L / n, sy = o.lag ? 0.74 : 1, omrade = o.omrade || 'a';
    for (let i = 0; i < n; i++) {
      const x0 = ax + dx * i * steg, z0 = az + dz * i * steg, x1 = x0 + dx * steg, z1 = z0 + dz * steg, h0 = hojd(x0, z0), h1 = hojd(x1, z1), s = slump(fro++ * 5 + 1), ras = !!o.lag && s < 0.1 && i > 0 && i < n - 1;
      N.placera(ras ? (s < 0.05 ? 'mur_sten_raserad_a' : 'mur_sten_raserad_b') : MUR2[Math.floor(s * 31) % 3], x0, h0 - 0.06, z0, { rotY, lut: Math.atan2(h1 - h0, steg), sx: steg / 2, sy, omrade });
      K.laggLada({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, bx: steg / 2 + 0.01, bz: 0.27, rot: rotY, y0: Math.min(h0, h1) - 1, y1: (h0 + h1) / 2 + (ras ? 0.5 : 1.2) * sy, material: 'sten', namn: 'mur' });
    }
    for (const [px, pz, r] of [[bx, bz, rotY], [ax, az, rotY + Math.PI]]) { const y = hojd(px, pz); N.placera('mur_sten_slut', px, y - 0.06, pz, { rotY: r, sy, omrade }); K.laggLada({ x: px + Math.cos(r) * 0.25, z: pz - Math.sin(r) * 0.25, bx: 0.25, bz: 0.27, rot: r, y0: y - 1, y1: y + 1.36 * sy, material: 'sten', namn: 'murände' }); }
  }
  function staket(punkter, omrade = 'a') {
    const [[ax, az], [bx, bz]] = punkter, L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L, rotY = Math.atan2(-dz, dx), n = Math.max(1, Math.round(L / 3)), steg = L / n;
    for (let i = 0; i < n; i++) {
      const x0 = ax + dx * i * steg, z0 = az + dz * i * steg, x1 = x0 + dx * steg, z1 = z0 + dz * steg, h0 = hojd(x0, z0), h1 = hojd(x1, z1);
      N.placera(fro++ % 2 ? 'staket_tra_3m_a' : 'staket_tra_3m_b', x0, h0 - 0.03, z0, { rotY, lut: Math.atan2(h1 - h0, steg), sx: steg / 3, omrade });
      K.laggLada({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, bx: steg / 2, bz: 0.06, rot: rotY, y0: Math.min(h0, h1) - 0.5, y1: (h0 + h1) / 2 + 1.1, material: 'tra', kula: false, sikt: false, namn: 'staket' });
    }
  }
  function grind(g, omrade = 'a') {
    const y = hojd(g.x, g.z), th = g.rot + g.oppen, ox = g.x + Math.cos(g.rot) * 0.27, oz = g.z - Math.sin(g.rot) * 0.27, L = 2.7;
    N.placera('grind_stolpe_sten', g.x, y - 0.05, g.z, { rotY: g.rot, omrade }); N.placera(fro++ % 2 ? 'grind_tra_a' : 'grind_tra_b', ox, y + 0.06, oz, { rotY: th, sx: 0.9, omrade });
    K.laggLada({ x: g.x, z: g.z, bx: 0.26, bz: 0.26, rot: g.rot, y0: y - 1, y1: y + 1.6, material: 'sten', namn: 'grindstolpe' });
    K.laggLada({ x: ox + Math.cos(th) * L / 2, z: oz - Math.sin(th) * L / 2, bx: L / 2, bz: 0.05, rot: th, y0: y, y1: y + 1.26, material: 'tra', kula: false, sikt: false, namn: 'grind' });
  }
  const STAM = { trad_ek: 0.5, trad_bok: 0.42, trad_poppel: 0.33, trad_apple: 0.19 };
  function trad(modell, x, z, skala = 1, omrade = 'a') {
    const y = hojd(x, z), art = modell.slice(0, modell.lastIndexOf('_')); N.placera(modell, x, y - 0.08, z, { rotY: slump(fro++) * 6.283, skala, omrade });
    K.laggCylinder({ x, z, r: (STAM[art] || 0.3) * skala, y0: y - 1, y1: y + (art === 'trad_apple' ? 2.0 : 6.5) * skala, material: 'tra', namn: 'träd' });
  }
  function buske(modell, x, z, skala = 1, omrade = 'a') {
    const y = hojd(x, z), m = N.matt(modell); N.placera(modell, x, y - 0.05, z, { rotY: slump(fro++) * 6.283, skala, omrade });
    K.laggCylinder({ x, z, r: (m.max[0] - m.min[0]) / 2 * 0.88 * skala, y0: y - 0.5, y1: y + m.max[1] * 0.88 * skala, material: 'lov', kula: false, namn: 'buske' });
  }
  // sandsäckar (egen modell)
  const sack = res.sandsackar ? (() => { const g = res.sandsackar.scene; g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(g); return { g, b, st: b.getSize(new THREE.Vector3()), mitt: b.getCenter(new THREE.Vector3()) }; })() : null;
  function sandsackar(x, z, rot, omrade = 'a', ner = 0) {        // ner = hur djupt muren står i marken, så att en man på knä ser över den
    const y = hojd(x, z) - ner, bx = sack ? sack.st.x / 2 : 1.6, bz = sack ? sack.st.z / 2 : 0.39, h = sack ? sack.st.y : 1.2;
    if (sack) { const h2 = new THREE.Group(), k = sack.g.clone(true); k.position.set(-sack.mitt.x, -sack.b.min.y - 0.04, -sack.mitt.z); h2.add(k); h2.position.set(x, y, z); h2.rotation.y = rot; h2.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; m.material.roughness = 0.96; m.material.envMapIntensity = 0.25; } }); h2.name = 'sandsäckar'; omr[omrade].add(h2); }
    K.laggLada({ x, z, bx, bz, rot, y0: y - 0.5, y1: y + h - 0.06, material: 'sack', namn: 'sandsäckar' });
  }

  // ---------- Normandie ----------
  for (const hk of HACKAR) hack(hk.punkter, hk.oppningar, { tradAndel: hk.kant ? 0.24 : 0.16 });
  for (const m of MURAR) mur(m.punkter, m);
  for (const g of GRINDAR) grind(g);
  for (const s of STAKET) staket(s.punkter);
  for (const s of SANDSACKAR) sandsackar(s.x, s.z, s.rot, 'a', 0.34);
  for (const t of [...TRAD, ...fruktgard()]) trad(...t);
  for (const b of BUSKAR) buske(...b);
  // långt bort: häckrader och träd som platta skivor
  { const inne = (x, z) => Math.abs(x) < 150 && z > -150 && z < 160;
    for (let c = -520; c <= 520; c += 130) for (let u = -520; u < 520; u += 16) {
      if (!inne(c, u + 8)) N.placera(HACK4[0], c, fjarrHojd(c, u) - 0.3, u, { rotY: -Math.PI / 2, sx: 4, sy: 1.25, fjarr: true });
      if (!inne(u + 8, c)) N.placera(HACK4[0], u, fjarrHojd(u, c) - 0.3, c, { rotY: 0, sx: 4, sy: 1.25, fjarr: true });
    }
    const arter = ['trad_ek_a', 'trad_bok_a', 'trad_poppel_b', 'trad_ek_b'];
    for (let i = 0; i < 330; i++) { const a = slump(i * 2 + 900) * 6.283, d = 168 + slump(i * 2 + 901) ** 0.8 * 400; let x = Math.cos(a) * d, z = Math.sin(a) * d; if (i % 3) { if (i % 2) x = Math.round(x / 130) * 130 + (slump(i + 5) - 0.5) * 3; else z = Math.round(z / 130) * 130 + (slump(i + 5) - 0.5) * 3; } if (inne(x, z)) continue; N.placera(arter[i % arter.length], x, fjarrHojd(x, z) - 0.3, z, { rotY: slump(i) * 6.283, skala: 1 + slump(i + 77) * 0.45, fjarr: true }); }
  }
  // gården
  const B = skapaByggare(THREE), husMat = skapaHusmaterial(THREE, res.laddaTextur, renderer);
  function rekvisita(lista) { for (const [typ, x, z, v] of lista) { const y = hojd(x, z); if (typ === 'brunn') R.brunn(B, K, x, y, z); else if (typ === 'karra') R.karra(B, K, x, y, z, v); else if (typ === 'lador') R.lador(B, K, x, y, z, v); else if (typ === 'sten') R.stenblock(B, K, x, y, z, v, fro++); else if (typ === 'skarmtak') R.skarmtak(B, K, x, y, z, v); else if (typ === 'skylt') BY.skylt(THREE, B, K, omr.a, x, y, z); else BY[typ](B, K, x, y, z, v); } }
  for (const h of HUS) byggHus(THREE, B, h, hojd(h.x, h.z), K);
  byggHus(THREE, B, { ...KYRKA, namn: 'kyrka', kyrka: true, vagg: 'gul-sten', tak: 'skiffer', vaningar: 1, dorr: 's' }, hojd(KYRKA.x, KYRKA.z), K); BY.kyrktorn(B, K, KYRKA, hojd(KYRKA.x, KYRKA.z));
  for (const r of RUINER) BY.ruin(B, K, r, hojd(r.x, r.z));
  BY.stolpar(THREE, B, K, omr.a, STOLPAR, hojd);
  rekvisita(REKVISITA);
  B.bygg(omr.a, husMat, { namn: 'by' });
  const fo = UPPDRAG.find(u => u.id === 'forrad'), forrad = BY.forrad(THREE, B, K, omr.a, fo.x, hojd(fo.x, fo.z), fo.z, husMat);
  const rok = skapaRok(THREE, BRANDER.map(([x, z, h, styrka]) => ({ x, y: hojd(x, z) + h, z, styrka }))); omr.a.add(rok.grupp);

  // ---------- testbanan ----------
  const mal = [], T = TESTSAKER, t0 = TESTBANA;
  { const o = { omrade: 't', tradAndel: 0.2 }, m = 2;
    hack([[t0.x0 + m, t0.z1 - m], [t0.x1 - m, t0.z1 - m]], [], o); hack([[t0.x0 + m, t0.z0 + m], [t0.x1 - m, t0.z0 + m]], [], o); hack([[t0.x0 + m, t0.z0 + m], [t0.x0 + m, t0.z1 - m]], [], o); hack([[t0.x1 - m, t0.z0 + m], [t0.x1 - m, t0.z1 - m]], [], o);
    mur(T.mur, { omrade: 't' }); mur(T.lagmur, { omrade: 't', lag: true }); hack(T.hack, [], { omrade: 't', trad: false }); staket(T.staket, 't');
    for (const s of T.sandsackar) sandsackar(s[0], s[1], s[2], 't'); for (const t of T.trad) trad(t[0], t[1], t[2], t[3], 't'); for (const b of T.buske) buske(b[0], b[1], b[2], b[3], 't');
    byggHus(THREE, B, T.hus, hojd(T.hus.x, T.hus.z), K);
    rekvisita([['skarmtak', ...T.skarmtak], ['karra', ...T.karra], ['lador', ...T.lador], ['brunn', ...T.brunn], ...T.sten.map(s => ['sten', ...s])]);
    for (const [sid, avst] of TESTMAL) { const x = t0.x + sid, z = t0.z - avst; mal.push(...R.maltavla(THREE, B, K, omr.t, x, hojd(x, z), z, avst, avst > 250 ? 2.0 : avst > 120 ? 1.6 : 1.2)); }
    B.bygg(omr.t, husMat, { namn: 'test' });
    for (let i = 0; i < 150; i++) { const a = slump(i * 2 + 300) * 6.283, d = 40 + slump(i * 2 + 301) * 420, x = t0.x + Math.cos(a) * (70 + d), z = -150 + Math.sin(a) * (190 + d); N.placera(['trad_ek_a', 'trad_bok_a', 'trad_poppel_b', 'trad_ek_b'][i % 4], x, -0.3, z, { rotY: slump(i) * 6.283, skala: 1 + slump(i + 77) * 0.4, fjarr: true, omrade: 't' }); }
  }
  const naturInfo = N.bygg(omr);

  // ---------- gräs ----------
  const gras = kval.gras > 0 ? skapaGras(THREE, kval.gras, kval.grasRadie, res.tex.ang) : null;
  if (gras) scen.add(gras.mesh);

  // ---------- visa de osynliga formerna (provläge) ----------
  const visaFormer = skapaFormlinjer(THREE, scen, K);

  // ---------- område och uppdatering ----------
  let aktivt = '';
  function bytOmrade(namn) { if (namn === aktivt) return; aktivt = namn; omr.a.visible = namn === 'a'; omr.t.visible = namn === 't'; if (gras) gras.omrade(namn === 't' ? NAT.test : NAT.inre, markMat[namn]); }
  bytOmrade('a');
  function uppdatera(kamPos, t, kamera) { if (kamera && aktivt === 'a') rok.uppdatera(kamera, t); himmel.uppdatera(t, { position: kamPos }); ljus.folj(kamPos); N.uppdatera(kamPos.x, kamPos.z, t); if (gras) gras.uppdatera(kamPos, t); }
  // Kikarsiktet: byns träd och häckar väljs efter avståndet delat med förstoringen, som på Fältet (se natur.js och sikteniva.js). andel = inställningen siktDetalj.
  // andel 0 (inställningen siktDetalj på 0) = träd och häckar som för blotta ögat. Gräset närmast spelaren ritas inte i siktbilden när siktet inte kan se det:
  // det är 105 000 trianglar i mellanläget och 240 000 i det höga, som annars skickas till grafikkortet en gång till för ingenting.
  let siktRutor = 0, grasDolt = false, grasSparat = 0;
  function forSikte(siktkamera, forstoring, andel = 1) {
    const e = siktkamera.matrixWorld.elements, l = Math.hypot(e[8], e[10]) || 1, th = Math.tan(siktkamera.fov * Math.PI / 360);
    siktRutor = andel > 0 ? N.forSikte(e[12], e[14], -e[8] / l, -e[10] / l, th * Math.max(1, siktkamera.aspect), siktZoom(forstoring, andel)) : 0;
    if (gras && gras.mesh.visible && aktivt === 'a' && !grasISikte(e[12], e[13], e[14], -e[8], -e[9], -e[10], th * Math.max(1, siktkamera.aspect), kval.grasRadie, hojd)) { gras.mesh.visible = false; grasDolt = true; grasSparat++; }
  }
  function efterSikte() { N.efterSikte(); if (grasDolt) { gras.mesh.visible = true; grasDolt = false; } }
  return { scen, aterskapa: omgivning, K, forrad, himmel, ljus, glasfonster: B.fonster || [], natur: N, gras, omr, mal, uppdatera, forSikte, efterSikte, siktPaVapnet: SIKTNIVA.paVapnetBy, get siktRutor() { return siktRutor; }, get grasSparat() { return grasSparat; }, bytOmrade, visaFormer, get omrade() { return aktivt; }, info: { natur: naturInfo, former: K.former.length } };
}
