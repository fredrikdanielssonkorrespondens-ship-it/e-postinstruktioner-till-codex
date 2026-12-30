// Panorama 12 – bara det gräs som kan synas ritas (js/nargras.js).
// Stråna runt spelaren ligger sorterade i rutor, RUTOR × RUTOR per lager. Rutorna utanför bilden hoppas över: en stående telefon ser en tiondel av varvet runt spelaren,
// så ungefär tre av fyra strån behöver aldrig ritas. Valet görs om först när blicken eller platsen har ändrats så mycket att marginalen kan ta slut. Bilden blir likadan.
export const RUTOR = 12;
const VIDGA = 0.18;      // så mycket bredare än bilden är urvalet, som andel

// plats: tre tal per tuva (x, z, slump) med x och z mellan 0 och 2·halv. Ger samma tal sorterade ruta för ruta, och var varje ruta börjar.
export function sorteraRutor(plats, halv, K = RUTOR) {
  const n = plats.length / 3, c = 2 * halv / K, start = new Uint32Array(K * K + 1), hem = new Uint16Array(n), i1 = v => Math.max(0, Math.min(K - 1, Math.floor(v / c)));
  for (let i = 0; i < n; i++) { hem[i] = i1(plats[3 * i + 1]) * K + i1(plats[3 * i]); start[hem[i] + 1]++; } for (let i = 0; i < K * K; i++) start[i + 1] += start[i];
  const data = new Float32Array(n * 3), nasta = start.slice(); for (let i = 0; i < n; i++) { const k = 3 * nasta[hem[i]]++; data[k] = plats[3 * i]; data[k + 1] = plats[3 * i + 1]; data[k + 2] = plats[3 * i + 2]; }
  return { data, start, ruta: c, K };
}
// Var i världen ligger rutan a längs en axel, när lagret är centrerat på m? Stråna upprepas med 2·halv. Ger början på den kopia som når in i lagret nerifrån.
// Rutan kan vara delad mellan lagrets två kanter: då finns resten 2·halv längre bort.
export const rutstart = (a, c, m, halv) => a * c + 2 * halv * Math.ceil((m - halv - (a + 1) * c) / (2 * halv) + 1e-9);

// I KIKARSIKTET står varje tuva på en fast plats i världen. Förut flyttade lagren med punkten man siktade på: när siktet rörde sig lite över en kulle hoppade gräset och
// blommorna mellan två platser, så att de syntes ibland och ibland inte. Nu delas världen i rutor med egen slump, och bara rutorna i bilden ritas.
// sikt = { ruta: meter, per: tuvor per ruta, tat: önskat antal per ruta gånger meter från ögat (glesare längre bort, som det syns), ring(z) → [från, helt från, till], bara(x, z) }. z = förstoringen.
// En tuvas slumptal: heltalet = ordningen i rutan (den sista tas bort först längre bort), decimalerna = den egna slumpen.
export function ruttal(i, j, k) { let h = Math.imul(i + 4099, 374761393) ^ Math.imul(j + 8209, 668265263) ^ Math.imul(k + 1, 1442695041); h = Math.imul(h ^ (h >>> 13), 1274126177); h = Math.imul(h ^ (h >>> 15), 2246822519); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
export const siktantal = (S, avst) => Math.min(S.per, S.tat ? S.tat / Math.max(avst, 0.5) : S.per);
// Rutorna i kilen man ser, närmast först. lov(x, z, c) = syns rutan? Fyller ut med x, z, slump och ger antalet.
export function siktrutor(S, { x, z, fx, fz, ner, tan, marg, zoom, lov = () => true, ut, mest }) {
  const c = S.ruta, [fran, , till] = S.ring(zoom), l = Math.hypot(fx, fz) || 1, cx = fx / l, cz = fz / l, namn = Math.cos(ner) - tan * Math.abs(Math.sin(ner)), brant = namn < 0.35, sida = brant ? 0 : tan / namn, steg = c * 0.7, gjord = new Set(); let n = 0;
  const ruta = (i, j) => {
    const nyckel = (i + 2048) * 8192 + j + 4096; if (gjord.has(nyckel)) return; gjord.add(nyckel); const x0 = i * c, z0 = j * c, nd = Math.hypot(Math.max(x0 - x, x - x0 - c, 0), Math.max(z0 - z, z - z0 - c, 0)); if (nd > till || Math.hypot(Math.max(Math.abs(x0 - x), Math.abs(x0 + c - x)), Math.max(Math.abs(z0 - z), Math.abs(z0 + c - z))) < fran) return;
    if (S.bara && !S.bara(x0 + c / 2, z0 + c / 2)) return; if (!lov(x0, z0, c)) return; const antal = Math.ceil(siktantal(S, nd));
    for (let k = 0; k < antal && n < mest; k++) {
      const tx = x0 + ruttal(i, j, 3 * k + S.nr * 1000) * c, tz = z0 + ruttal(i, j, 3 * k + 1 + S.nr * 1000) * c, dx = tx - x, dz = tz - z; if (!brant) { const fram = dx * cx + dz * cz; if (fram < -marg || Math.abs(dz * cx - dx * cz) > Math.max(fram, 0) * sida + marg) continue; }
      ut[3 * n] = tx; ut[3 * n + 1] = tz; ut[3 * n + 2] = k + 0.001 + 0.998 * ruttal(i, j, 3 * k + 2 + S.nr * 1000); n++;
    }
  };
  if (brant) { const R = Math.min(till, 14), i0 = Math.floor((x - R) / c), j0 = Math.floor((z - R) / c), K = Math.ceil(2 * R / c); for (let j = 0; j <= K; j++) for (let i = 0; i <= K; i++) ruta(i0 + i, j0 + j); return n; }
  for (let d = 0; d <= till + c && n < mest; d += steg) { const halv = d * sida + marg + c * 0.75, m = Math.ceil(halv / steg); for (let q = 0; q <= m; q++) for (const t of q ? [q, -q] : [0]) ruta(Math.floor((x + cx * d - cz * t * steg) / c), Math.floor((z + cz * d + cx * t * steg) / c)); }
  return n;
}
const VIDGASIKT = 0.32;      // siktets bild är smal och rör sig jämt: större marginal, så att urvalet inte görs om för varje bildruta

export function skapaGallring(THREE, hojd) {
  const lager = [], F = new THREE.Frustum(), M = new THREE.Matrix4(), P = new THREE.Matrix4(), B = new THREE.Box3(); let pa = true;
  // marg = så långt utanför sin plats en tuva når, i meter
  function lagg(mesh, plats, halv, marg, sikt = null) {
    const s = sorteraRutor(plats, halv), nytt = () => { const at = new THREE.InstancedBufferAttribute(new Float32Array(plats.length), 3); at.setUsage(THREE.DynamicDrawUsage); return { at, n: 0, e: null }; };
    if (sikt) sikt.nr = lager.length + 1; const L = { mesh, halv, marg, sikt, tol: s.ruta * 0.15, ...s, val: [nytt(), nytt()] }; mesh.geometry.setAttribute('plats', L.val[0].at); mesh.geometry.instanceCount = 0; lager.push(L); return L;
  }
  function synlig(L, x, z, mitt) {
    const c = L.ruta, dx = Math.max(x - mitt.x, mitt.x - x - c, 0), dz = Math.max(z - mitt.z, mitt.z - z - c, 0), kant = L.halv + L.tol; if (dx * dx + dz * dz > kant * kant) return false;
    const y = hojd(x + c / 2, z + c / 2), m = L.marg + L.tol, h = m + c * 0.8; B.min.set(x - m, y - h, z - m); B.max.set(x + c + m, y + h, z + c + m); return F.intersectsBox(B);
  }
  // kam = kameran som ska rita. mitt = lagrens mitt { x, z }. vilken: 0 = ögat, 1 = kikarsiktet (varsin lista, eftersom båda kan ritas i samma bildruta).
  // zoom > 0: siktets bild, med tuvorna på fasta platser i världen (se siktrutor).
  function valj(kam, mitt, vilken = 0, zoom = 0) {
    kam.updateWorldMatrix(true, false); const e = kam.matrixWorld.elements, p = kam.projectionMatrix.elements, tx = 1 / p[0], ty = 1 / p[5], VI = zoom ? VIDGASIKT : VIDGA, cv = Math.cos(0.55 * VI * Math.atan(Math.min(tx, ty))); let redo = false;
    for (const L of lager) {
      const V = L.val[vilken], g = L.mesh.geometry; if (!L.mesh.visible) { continue; } const o = V.e;
      const S = zoom ? L.sikt : null, samma = o && o.pa === pa && o.varld === !!S && (S ? Math.abs(zoom / o.zoom - 1) < 0.04 : true) && Math.abs(o.mx - mitt.x) < L.tol && Math.abs(o.mz - mitt.z) < L.tol && Math.abs(o.x - e[12]) < L.tol && Math.abs(o.y - e[13]) < L.tol && Math.abs(o.z - e[14]) < L.tol && Math.abs(tx / o.tx - 1) < 0.04 && Math.abs(ty / o.ty - 1) < 0.04
        && o.fx * e[8] + o.fy * e[9] + o.fz * e[10] > cv && o.ux * e[4] + o.uy * e[5] + o.uz * e[6] > cv;
      if (!samma) {
        if (!redo) { redo = true; P.copy(kam.projectionMatrix); P.elements[0] /= 1 + VI; P.elements[5] /= 1 + VI; F.setFromProjectionMatrix(M.multiplyMatrices(P, kam.matrixWorldInverse)); }
        const K = L.K, c = L.ruta, tva = 2 * L.halv, ut = V.at.array; let n = 0;
        if (S) n = siktrutor(S, { x: e[12], z: e[14], fx: -e[8], fz: -e[10], ner: Math.asin(Math.max(-1, Math.min(1, e[9]))), tan: Math.max(tx, ty) * (1 + VI), marg: L.marg, zoom, ut, mest: ut.length / 3,
          lov: (x, z, q) => { const y = hojd(x + q / 2, z + q / 2), m = L.marg + L.tol, h = m + q * 0.8; B.min.set(x - m, y - h, z - m); B.max.set(x + q + m, y + h, z + q + m); return F.intersectsBox(B); } });
        else         for (let b = 0; b < K; b++) { const z = rutstart(b, c, mitt.z, L.halv), zd = z < mitt.z - L.halv - 1e-6;
          for (let a = 0; a < K; a++) { const i = b * K + a, fr = L.start[i], ti = L.start[i + 1]; if (ti === fr) continue; const x = rutstart(a, c, mitt.x, L.halv), xd = x < mitt.x - L.halv - 1e-6;
            if (pa && !(synlig(L, x, z, mitt) || (xd && synlig(L, x + tva, z, mitt)) || (zd && synlig(L, x, z + tva, mitt)) || (xd && zd && synlig(L, x + tva, z + tva, mitt)))) continue;
            ut.set(L.data.subarray(3 * fr, 3 * ti), 3 * n); n += ti - fr; } }
        V.n = n; V.e = { pa, varld: !!S, zoom, mx: mitt.x, mz: mitt.z, x: e[12], y: e[13], z: e[14], fx: e[8], fy: e[9], fz: e[10], ux: e[4], uy: e[5], uz: e[6], tx, ty };
        if (n) { V.at.clearUpdateRanges(); V.at.addUpdateRange(0, 3 * n); V.at.needsUpdate = true; }
      }
      if (g.attributes.plats !== V.at) g.setAttribute('plats', V.at); g.instanceCount = V.n;
    }
  }
  return { lagg, valj, lager, satt(ja) { pa = !!ja; }, get pa() { return pa; } };
}
