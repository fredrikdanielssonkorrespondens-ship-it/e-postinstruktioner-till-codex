// ljus.js – himmelsljus som bakas när banan laddas, solskugga som följer spelaren och blobbskuggor.
// Kopiera filen till spelet. Inga beroenden: skicka in THREE (r155 eller nyare, WebGL2). Provad med r155, r160 och 0.188.
//
// Himmelsljuset är en liten 3D-karta över banan som säger hur mycket av himlen som syns från varje plats.
// Alla vanliga material läser kartan och dämpar det mjuka ljuset: mörkare under tak, intill väggar och i trånga hörn.
// Det gäller också soldater, fordon och vapnet i handen, utan extra arbete.
//
//   const himmel = skapaHimmelsljus(THREE);
//   await himmel.baka(fastaMeshar, { mitt: [x, y, z], storlek: [64, 14, 64], vidFramsteg: a => ... });
//   himmel.anslutScen(scen);            // kör igen när nya modeller har lagts till
//   const ljus = himmel.vid(x, y, z);   // 0–1, för rök och annat som inte läser kartan själv

// Äldre Three.js har en annan ljusmodell och andra shaderdelar. Säg det tydligt i stället för att ge fel bild.
function kravThree(THREE) { if (parseInt(THREE.REVISION, 10) < 155) throw new Error('ljus.js kräver Three.js r155 eller nyare. Spelet har r' + THREE.REVISION + '.'); }

// Rollen (userData.roll) får sitta på meshen eller på en grupp ovanför.
function rollAv(o) { for (let p = o; p; p = p.parent) if (p.userData && p.userData.roll) return p.userData.roll; return null; }
// Tätheten i bakningen (userData.himmelTathet) får också sitta på en grupp ovanför: 1 = helt tät, 0 = räknas inte.
function tathetAv(o) { for (let p = o; p; p = p.parent) if (p.userData && p.userData.himmelTathet != null) return p.userData.himmelTathet; return null; }
// Vagnens insida och andra slutna rum som flyttar sig (userData.himmelInne, också på en grupp ovanför): hur mycket av himlens ljus som når in.
// 1 = som ute, 0 = bara golvvärdet. Kartan vet inget om en vagn som rör sig, så utan det här blir insidan lika ljus som marken utanför.
function inneAv(o) { for (let p = o; p; p = p.parent) if (p.userData && p.userData.himmelInne != null) return p.userData.himmelInne; return null; }

// Alla meshar som ska vara med i bakningen: det som har rollen fast eller mark.
// Dolda meshar och allt under en dold grupp tas inte med: det som inte syns ska inte kasta mörker. Av en THREE.LOD tas bara den närmaste nivån,
// vilken nivå som än visas just nu. Har spelet egna detaljnivåer som det tänder och släcker: visa den nivå som ska bakas innan samlaFasta körs.
// samlaFasta(rot, { dolda: true }) tar med allt.
export function samlaFasta(rot, val = {}) {
  const ut = [];
  (function ga(o, alltid) {
    if (o.visible === false && !alltid && !val.dolda) return;
    if (o.isMesh) { const r = rollAv(o); if (r === 'fast' || r === 'mark') ut.push(o); }
    if (o.isLOD && o.levels && o.levels.length && !val.dolda) { ga(o.levels[0].object, true); return; }
    for (const b of o.children) ga(b, false);
  })(rot, true);          // rotens egen synlighet prövas inte: en bana som hålls dold medan den laddas bakas ändå
  return ut;
}

export function skapaHimmelsljus(THREE, opt = {}) {
  kravThree(THREE);
  const o = Object.assign({
    cell: 1,                     // meter per ruta i kartan. Växer av sig själv om banan är stor (se maxCeller).
    stralar: 32,                 // strålar per ruta. Fler ger jämnare resultat men längre bakning.
    langd: 24,                   // så långt bort kan något skymma himlen (meter)
    hojd: 1000,                  // så högt över marken räknas ljuset ut (meter). Högre upp lånas värdet underifrån. Sänk bara på banor
                                 // utan hus, broar och träd som är högre än talet: annars lånar taket mörkret inifrån huset.
    kontakt: 3,                  // så nära måste något vara för att mörka en yta som vetter nedåt (meter)
    golv: [0.30, 0.28, 0.27],    // andel mjukt ljus som finns kvar där himlen inte syns alls
    spegel: 0.2,                 // andel speglingar som finns kvar där himlen inte syns alls
    forskjut: 0.6,               // hur långt ut från ytan kartan läses, i rutor
    oskarpa: 1, maxCeller: 500000,
    markRuta: 0.2,               // meter per bildpunkt i markens kontaktskugga
    markRadie: 1.6,              // så nära måste något stå för att mörka marken (meter)
    markStyrka: 2.2,             // hur mörk kontaktskuggan blir
    markSol: 0.5,                // hur mycket kontaktskuggan syns även i solsken (0–1)
    markStralar: 14, maxMark: 1048576
  }, opt);
  const tom = () => { const t = new THREE.Data3DTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, 1); stallIn(t); return t; };
  const vitP = tom(), vitN = tom(), vitM = new THREE.DataTexture(new Uint8Array([255]), 1, 1, THREE.RedFormat); vitM.needsUpdate = true;
  const U = {
    himmelKartaP: { value: vitP }, himmelKartaN: { value: vitN }, himmelMin: { value: new THREE.Vector3() }, himmelInv: { value: new THREE.Vector3(1, 1, 1) },
    himmelGolv: { value: new THREE.Vector3(...o.golv) }, himmelSpegel: { value: o.spegel }, himmelForskjut: { value: o.forskjut * o.cell },
    himmelMark: { value: vitM }, himmelMarkRuta: { value: new THREE.Vector4(0, 0, 1, 1) }, himmelMarkSol: { value: o.markSol }, himmelPa: { value: 1 }
  };
  let karta = null;      // { data (6 värden per ruta: +x +y +z −x −y −z), nx, ny, nz, min: [x, y, z], cell, mark: { data, mx, mz, ruta } eller null }

  function stallIn(t) {
    t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.minFilter = t.magFilter = THREE.LinearFilter;
    t.wrapS = t.wrapT = t.wrapR = THREE.ClampToEdgeWrapping; t.unpackAlignment = 1; t.generateMipmaps = false; t.needsUpdate = true;
  }

  // ---------- trianglar ur de fasta meshen, i världens mått ----------
  function samla(meshar, markSet = null) {
    let antal = 0; const delar = [], halvtata = [], dubbelsidiga = [];
    const v = new THREE.Vector3(), M = new THREE.Matrix4();
    for (const m of meshar) {
      if (!m || !m.isMesh || m.isSkinnedMesh || !m.geometry || !m.geometry.attributes.position) continue;
      m.updateWorldMatrix(true, false);
      const pos = m.geometry.attributes.position, idx = m.geometry.index, allaHorn = idx ? idx.count : pos.count, kopior = m.isInstancedMesh ? m.count : 1;
      const satt = tathetAv(m), namn = m.name || (m.parent && m.parent.name) || '(utan namn)', arMarken = rollAv(m) === 'mark' || !!(m.userData && m.userData.himmelMark) || !!(markSet && markSet.has(m));
      // En mesh med materiallista (ett träd med stam och blad i samma mesh) delas efter geometrins grupper, så att varje del får sin egen täthet.
      const bitar = Array.isArray(m.material) ? m.geometry.groups.map(gr => ({ mat: m.material[gr.materialIndex], start: gr.start, horn: Math.min(gr.count, allaHorn - gr.start) })) : [{ mat: m.material, start: 0, horn: allaHorn }];
      for (const bit of bitar) {
        const mat = bit.mat, tathet = satt ?? (mat && (mat.alphaTest > 0 || mat.transparent) ? 0.45 : 1), n = bit.horn;
        if (!mat || tathet <= 0 || !(n >= 3)) continue;
        if (satt == null && tathet < 1) halvtata.push(namn);
        // Sluten kropp: en träff bakifrån betyder att platsen ligger inne i något. Det går bara att veta för enkelsidiga material.
        // Marken räknas alltid som sluten: under den står ingen, också om materialet är dubbelsidigt.
        const solid = tathet >= 1 && (mat.side === THREE.FrontSide || arMarken) ? 1 : 0;
        if (tathet >= 1 && !solid) dubbelsidiga.push(namn);
        // Lövverk med många trianglar glesas ut: en andel lika stor som tätheten behålls och räknas som tät.
        // Det skymmer i snitt lika mycket men går flera gånger fortare att räkna.
        const gles = tathet < 1 && Math.floor(n / 3) * kopior > 400;
        delar.push({ m, pos, idx, start: bit.start, n: Math.floor(n / 3), tathet, solid, kopior, gles }); antal += Math.floor(n / 3) * kopior;
      }
    }
    let tri = new Float32Array(antal * 9), tat = new Float32Array(antal), sol = new Uint8Array(antal), t = 0;
    for (const d of delar) {
      for (let k = 0; k < d.kopior; k++) {
        if (d.m.isInstancedMesh) { d.m.getMatrixAt(k, M); M.premultiply(d.m.matrixWorld); } else M.copy(d.m.matrixWorld);
        const speglad = M.determinant() < 0;
        for (let i = 0; i < d.n; i++) {
          if (d.gles && ((Math.imul(i + k * 7919 + 1, 0x9E3779B1) >>> 0) / 4294967296) >= d.tathet) continue;
          for (let h = 0; h < 3; h++) {
            const hh = speglad && h ? 3 - h : h, vi = d.idx ? d.idx.getX(d.start + i * 3 + hh) : d.start + i * 3 + hh;
            v.fromBufferAttribute(d.pos, vi).applyMatrix4(M);
            tri[t * 9 + h * 3] = v.x; tri[t * 9 + h * 3 + 1] = v.y; tri[t * 9 + h * 3 + 2] = v.z;
          }
          tat[t] = d.gles ? 1 : d.tathet; sol[t] = d.solid; t++;
        }
      }
    }
    if (t < antal) { tri = tri.subarray(0, t * 9); tat = tat.subarray(0, t); sol = sol.subarray(0, t); }
    return { tri, tat, sol, antal: t, halvtata, dubbelsidiga };
  }

  // ---------- träd av lådor för snabba strålar ----------
  // Varje nod delas där summan av (lådans yta × antal trianglar) blir minst, prövat i 12 fack längs den längsta axeln.
  function byggTrad(g) {
    const n = g.antal, tri = g.tri, ordning = new Uint32Array(n), c = new Float32Array(n * 3), tl = new Float32Array(n * 6), F = 12;
    for (let i = 0; i < n; i++) {
      ordning[i] = i; const j = i * 9;
      for (let a = 0; a < 3; a++) {
        const p = tri[j + a], q = tri[j + 3 + a], r = tri[j + 6 + a];
        tl[i * 6 + a] = Math.min(p, q, r); tl[i * 6 + 3 + a] = Math.max(p, q, r); c[i * 3 + a] = (tl[i * 6 + a] + tl[i * 6 + 3 + a]) / 2;
      }
    }
    const maxNoder = Math.max(1, 2 * n), lada = new Float32Array(maxNoder * 6), barn = new Int32Array(maxNoder), start = new Int32Array(maxNoder), antal = new Int32Array(maxNoder);
    const fa = new Int32Array(F), fl = new Float32Array(F * 6), hy = new Float32Array(F), hn = new Int32Array(F), b6 = new Float32Array(6);
    const yta = (x0, y0, z0, x1, y1, z1) => { const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0; return dx * dy + dy * dz + dz * dx; };
    let noder = 1; const stack = [0]; start[0] = 0; antal[0] = n;
    while (stack.length) {
      const nod = stack.pop(), s = start[nod], e = s + antal[nod];
      let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity, c0x = Infinity, c0y = Infinity, c0z = Infinity, c1x = -Infinity, c1y = -Infinity, c1z = -Infinity;
      for (let k = s; k < e; k++) {
        const i = ordning[k] * 6, j = ordning[k] * 3;
        if (tl[i] < x0) x0 = tl[i]; if (tl[i + 1] < y0) y0 = tl[i + 1]; if (tl[i + 2] < z0) z0 = tl[i + 2]; if (tl[i + 3] > x1) x1 = tl[i + 3]; if (tl[i + 4] > y1) y1 = tl[i + 4]; if (tl[i + 5] > z1) z1 = tl[i + 5];
        if (c[j] < c0x) c0x = c[j]; if (c[j] > c1x) c1x = c[j]; if (c[j + 1] < c0y) c0y = c[j + 1]; if (c[j + 1] > c1y) c1y = c[j + 1]; if (c[j + 2] < c0z) c0z = c[j + 2]; if (c[j + 2] > c1z) c1z = c[j + 2];
      }
      lada[nod * 6] = x0; lada[nod * 6 + 1] = y0; lada[nod * 6 + 2] = z0; lada[nod * 6 + 3] = x1; lada[nod * 6 + 4] = y1; lada[nod * 6 + 5] = z1; barn[nod] = -1;
      if (antal[nod] <= 4) continue;
      const ex = c1x - c0x, ey = c1y - c0y, ez = c1z - c0z, axel = ex >= ey && ex >= ez ? 0 : ey >= ez ? 1 : 2, lagt = axel === 0 ? c0x : axel === 1 ? c0y : c0z, bredd = axel === 0 ? ex : axel === 1 ? ey : ez;
      let delning = -1;
      if (bredd > 1e-6) {
        const skala = F / bredd * 0.9999; fa.fill(0); for (let f = 0; f < F; f++) { fl[f * 6] = fl[f * 6 + 1] = fl[f * 6 + 2] = Infinity; fl[f * 6 + 3] = fl[f * 6 + 4] = fl[f * 6 + 5] = -Infinity; }
        for (let k = s; k < e; k++) {
          const t = ordning[k], f = Math.floor((c[t * 3 + axel] - lagt) * skala) * 6, i = t * 6; fa[f / 6]++;
          if (tl[i] < fl[f]) fl[f] = tl[i]; if (tl[i + 1] < fl[f + 1]) fl[f + 1] = tl[i + 1]; if (tl[i + 2] < fl[f + 2]) fl[f + 2] = tl[i + 2]; if (tl[i + 3] > fl[f + 3]) fl[f + 3] = tl[i + 3]; if (tl[i + 4] > fl[f + 4]) fl[f + 4] = tl[i + 4]; if (tl[i + 5] > fl[f + 5]) fl[f + 5] = tl[i + 5];
        }
        b6[0] = b6[1] = b6[2] = Infinity; b6[3] = b6[4] = b6[5] = -Infinity; let nn = 0;
        for (let f = F - 1; f > 0; f--) {          // från höger: yta och antal för allt till höger om varje snitt
          for (let a = 0; a < 3; a++) { if (fl[f * 6 + a] < b6[a]) b6[a] = fl[f * 6 + a]; if (fl[f * 6 + 3 + a] > b6[3 + a]) b6[3 + a] = fl[f * 6 + 3 + a]; }
          nn += fa[f]; hy[f] = nn ? yta(b6[0], b6[1], b6[2], b6[3], b6[4], b6[5]) : 0; hn[f] = nn;
        }
        b6[0] = b6[1] = b6[2] = Infinity; b6[3] = b6[4] = b6[5] = -Infinity; nn = 0; let bast = Infinity;
        for (let f = 0; f < F - 1; f++) {
          for (let a = 0; a < 3; a++) { if (fl[f * 6 + a] < b6[a]) b6[a] = fl[f * 6 + a]; if (fl[f * 6 + 3 + a] > b6[3 + a]) b6[3 + a] = fl[f * 6 + 3 + a]; }
          nn += fa[f]; if (!nn || !hn[f + 1]) continue;
          const kostnad = yta(b6[0], b6[1], b6[2], b6[3], b6[4], b6[5]) * nn + hy[f + 1] * hn[f + 1];
          if (kostnad < bast) { bast = kostnad; delning = f; }
        }
        if (delning >= 0 && antal[nod] <= 12 && bast >= yta(x0, y0, z0, x1, y1, z1) * antal[nod]) continue;      // lönar sig inte att dela: blir ett löv
        if (delning >= 0) {
          let i = s, j = e - 1;
          while (i <= j) { if (Math.floor((c[ordning[i] * 3 + axel] - lagt) * skala) <= delning) i++; else { const t = ordning[i]; ordning[i] = ordning[j]; ordning[j] = t; j--; } }
          delning = i;
        }
      }
      if (delning <= s || delning >= e) {          // gick inte att dela efter yta: dela på mitten efter läge
        if (antal[nod] <= 12) continue;
        const del = Array.from(ordning.subarray(s, e)).sort((p, q) => c[p * 3 + axel] - c[q * 3 + axel]); ordning.set(del, s); delning = (s + e) >> 1;
      }
      const a = noder, b = noder + 1; noder += 2;
      start[a] = s; antal[a] = delning - s; start[b] = delning; antal[b] = e - delning; barn[nod] = a; stack.push(a, b);
    }
    return { lada, barn, start, antal, ordning };
  }

  // ---------- strålar ----------
  // Svaret läggs i ut: fram = andel som kommer igenom (1 fritt, 0 helt skymt), t = avstånd till närmaste träff,
  // sida = +1 om närmaste täta yta träffas framifrån, −1 bakifrån, 0 annars.
  function skapaStrale(g, T, ut) {
    const tri = g.tri, tat = g.tat, sol = g.sol, { lada, barn, start, antal, ordning } = T, stack = new Int32Array(192), stackT = new Float64Array(192);
    return function strale(ox, oy, oz, dx, dy, dz, tMax) {
      const ix = 1 / (dx || 1e-12), iy = 1 / (dy || 1e-12), iz = 1 / (dz || 1e-12);
      // vilken sida av lådan strålen når först avgörs en gång per stråle, så att lådtestet slipper förgreningar
      const x0 = ix < 0 ? 3 : 0, x1 = 3 - x0, y0 = iy < 0 ? 4 : 1, y1 = 5 - y0, z0 = iz < 0 ? 5 : 2, z1 = 7 - z0;
      let sp = 0, fram = 1, bast = tMax, nar = Infinity, sida = 0, tat0 = false, nod = 0;
      for (;;) {
        if (barn[nod] >= 0) {          // inre nod: pröva båda barnen, gå först in i det närmaste
          const a = barn[nod], A = a * 6, B = A + 6;
          const alo = Math.max(Math.max((lada[A + x0] - ox) * ix, (lada[A + y0] - oy) * iy), (lada[A + z0] - oz) * iz), ahi = Math.min(Math.min((lada[A + x1] - ox) * ix, (lada[A + y1] - oy) * iy), (lada[A + z1] - oz) * iz);
          const blo = Math.max(Math.max((lada[B + x0] - ox) * ix, (lada[B + y0] - oy) * iy), (lada[B + z0] - oz) * iz), bhi = Math.min(Math.min((lada[B + x1] - ox) * ix, (lada[B + y1] - oy) * iy), (lada[B + z1] - oz) * iz);
          const at = ahi >= 0 && alo <= ahi && alo <= bast, bt = bhi >= 0 && blo <= bhi && blo <= bast;
          if (at && bt) { if (sp < 190) { if (alo <= blo) { stack[sp] = a + 1; stackT[sp++] = blo; nod = a; } else { stack[sp] = a; stackT[sp++] = alo; nod = a + 1; } } else nod = a; continue; }
          if (at) { nod = a; continue; }
          if (bt) { nod = a + 1; continue; }
        } else for (let k = start[nod], e = k + antal[nod]; k < e; k++) {
          const ti = ordning[k], i = ti * 9, ax = tri[i], ay = tri[i + 1], az = tri[i + 2];
          const e1x = tri[i + 3] - ax, e1y = tri[i + 4] - ay, e1z = tri[i + 5] - az, e2x = tri[i + 6] - ax, e2y = tri[i + 7] - ay, e2z = tri[i + 8] - az;
          const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz;
          if (det > -1e-10 && det < 1e-10) continue;
          const inv = 1 / det, sx = ox - ax, sy = oy - ay, sz = oz - az, u = (sx * px + sy * py + sz * pz) * inv; if (u < 0 || u > 1) continue;
          const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, w = (dx * qx + dy * qy + dz * qz) * inv; if (w < 0 || u + w > 1) continue;
          const t = (e2x * qx + e2y * qy + e2z * qz) * inv; if (t < 1e-4 || t > bast) continue;
          if (t < nar) nar = t;
          if (tat[ti] >= 1) { bast = t; tat0 = true; sida = sol[ti] ? (det > 0 ? 1 : -1) : 0; }
          else { fram *= 1 - tat[ti]; if (fram < 0.06 && !tat0) { ut.fram = 0; ut.t = nar; ut.sida = 0; return; } }
        }
        do { if (!sp) { nod = -1; break; } nod = stack[--sp]; } while (stackT[sp] > bast);      // nästa väntande nod som fortfarande kan ge en närmare träff
        if (nod < 0) break;
      }
      ut.fram = tat0 ? 0 : fram; ut.t = nar; ut.sida = sida;
    };
  }

  // ---------- bakning ----------
  // meshar: banans fasta delar (hus, murar, mark, häckar, träd). Rörliga saker ska inte vara med.
  // val: { mitt: [x, y, z], storlek: [bredd, höjd, djup] } eller inget (då används meshens egna gränser, högst 20 m högt),
  //      vidFramsteg(andel), blockera (true = räkna allt i ett svep, för prov).
  async function baka(meshar, val = {}) {
    if (meshar && meshar.isObject3D) meshar = samlaFasta(meshar);            // en scen eller en grupp går också bra
    if (!Array.isArray(meshar)) throw new Error('himmelsljus: baka vill ha en lista med meshar, till exempel samlaFasta(scen)');
    // Fel sorts tal får slingorna som väljer rutstorlek att aldrig ta slut. Säg det i stället.
    const treTal = (t, namn) => { if (!Array.isArray(t) || t.length !== 3 || !t.every(x => typeof x === 'number' && isFinite(x))) throw new Error('himmelsljus: ' + namn + ' ska vara tre tal i meter. Fick ' + JSON.stringify(t)); };
    if (val.mitt || val.storlek) { treTal(val.mitt, 'mitt [x, y, z]'); treTal(val.storlek, 'storlek [bredd, höjd, djup]'); if (!val.storlek.every(x => x > 0)) throw new Error('himmelsljus: talen i storlek ska vara större än 0'); }
    if (!((val.cell || o.cell) > 0) || !((val.markRuta || o.markRuta) > 0) || !(o.maxCeller >= 8) || !(o.maxMark >= 4)) throw new Error('himmelsljus: cell och markRuta ska vara större än 0, maxCeller minst 8 och maxMark minst 4');
    const arMark = m => !!m && (rollAv(m) === 'mark' || !!(m.userData && m.userData.himmelMark)), markMeshar = val.mark || meshar.filter(arMark), markSet = new Set(markMeshar);
    const t0 = performance.now(), g = samla(meshar, markSet);
    if (!g.antal) throw new Error('himmelsljus: inga fasta meshar att baka. Har banans delar userData.roll = "fast" eller "mark", och är de synliga?');
    const T = byggTrad(g), S = { fram: 1, t: Infinity, sida: 0 }, strale = skapaStrale(g, T, S), rot = T.lada;
    let cell = val.cell || o.cell, min, storlek, kapad = null;
    if (val.mitt && val.storlek) { storlek = val.storlek.slice(); min = [val.mitt[0] - storlek[0] / 2, val.mitt[1] - storlek[1] / 2, val.mitt[2] - storlek[2] / 2]; }
    else {
      min = [rot[0] - 2, rot[1] - 1, rot[2] - 2]; storlek = [rot[3] - rot[0] + 4, Math.min(20, rot[4] - rot[1] + 3), rot[5] - rot[2] + 4];
      if (rot[4] - rot[1] + 3 > 20) kapad = 'Kartan täcker bara höjden ' + Math.round(min[1]) + ' till ' + Math.round(min[1] + 20) + ' m, men banan når ' + Math.round(rot[4]) + ' m. Ovanför är ljuset oförändrat. Ge mitt och storlek för att få med allt';
    }
    if (min[0] > rot[3] || min[0] + storlek[0] < rot[0] || min[1] > rot[4] || min[1] + storlek[1] < rot[1] || min[2] > rot[5] || min[2] + storlek[2] < rot[2]) throw new Error('himmelsljus: området i mitt och storlek ligger utanför banans fasta meshar. Kontrollera talen');
    let nx, ny, nz;
    for (;;) { nx = Math.max(2, Math.ceil(storlek[0] / cell)); ny = Math.max(2, Math.ceil(storlek[1] / cell)); nz = Math.max(2, Math.ceil(storlek[2] / cell)); if (nx * ny * nz <= o.maxCeller) break; cell *= 1.25; }
    const N = nx * ny * nz, varde = new Float32Array(N * 6).fill(1), giltig = new Uint8Array(N), R = o.stralar, Rk = o.kontakt, Rl = o.langd;
    // riktningar jämnt över hela klotet; uppåt gäller "skymmer himlen", nedåt gäller "något ligger tätt intill"
    const rx = new Float32Array(R), ry = new Float32Array(R), rz = new Float32Array(R), upp = new Float32Array(R);
    for (let k = 0; k < R; k++) { const y = 1 - 2 * (k + 0.5) / R, r = Math.sqrt(1 - y * y), f = k * 2.399963; rx[k] = r * Math.cos(f); ry[k] = y; rz[k] = r * Math.sin(f); const s = Math.min(1, Math.max(0, (y + 0.1) / 0.5)); upp[k] = s * s * (3 - 2 * s); }
    const acc = new Float64Array(6), vikt = new Float64Array(6);
    let klart = 0, senast = performance.now(), stralar = 0;
    // markens höjd i varje kolumn, så att bara skiktet närmast marken behöver räknas
    const gM = markMeshar.length ? samla(markMeshar) : null, SM = { fram: 1, t: Infinity, sida: 0 }, tillMark = gM && gM.antal ? skapaStrale(gM, byggTrad(gM), SM) : null, topp = rot[4] + 1;
    const markY = tillMark ? new Float32Array(nx * nz) : null;
    if (markY) for (let iz = 0; iz < nz; iz++) for (let ix = 0; ix < nx; ix++) { tillMark(min[0] + (ix + 0.5) * cell, topp, min[2] + (iz + 0.5) * cell, 0, -1, 0, topp - rot[1] + 1); markY[ix + nx * iz] = SM.fram < 1 ? topp - SM.t : NaN; }
    for (let iz = 0; iz < nz; iz++) {
      for (let iy = 0; iy < ny; iy++) {
        const py = min[1] + (iy + 0.5) * cell, pz = min[2] + (iz + 0.5) * cell;
        for (let ix = 0; ix < nx; ix++) {
          const i = ix + nx * (iy + ny * iz), px = min[0] + (ix + 0.5) * cell;
          if (py - Rk > rot[4]) { giltig[i] = 1; continue; }            // högt över allt: fritt åt alla håll
          if (markY) { const gy = markY[ix + nx * iz]; if (py > gy + o.hojd) { giltig[i] = 2; continue; } if (py < gy - 1.5 * cell) continue; }      // högt över marken: lånas underifrån. Långt under marken: fylls i efteråt.
          let h = Math.imul(ix * 73856093 ^ iy * 19349663 ^ iz * 83492791, 0x9E3779B1); h = ((h ^ (h >>> 15)) >>> 0) / 4294967296;
          const cs = Math.cos(h * 6.2832), sn = Math.sin(h * 6.2832); acc.fill(0); vikt.fill(0);
          let traffar = 0, bak = 0, kanda = 0;
          for (let omgang = 0; omgang < 2; omgang++) {            // först var fjärde stråle: träffar ingen något är platsen öppen och resten behövs inte
            for (let k = 0; k < R; k++) {
              if ((k % 4 === 0) === (omgang === 1)) continue;
              const dx = rx[k] * cs - rz[k] * sn, dy = ry[k], dz = rx[k] * sn + rz[k] * cs, s = upp[k];
              const tm = Rk + (Rl - Rk) * s;                      // strålar uppåt når långt (himlen), strålar nedåt och åt sidan bara nära (kontakt)
              strale(px, py, pz, dx, dy, dz, tm); stralar++;
              let syn = 1;
              if (S.fram < 1) { traffar++; const t = S.t, a = t < Rk ? 1 - t / Rk : 0, b = 1 - (t / tm) * (t / tm), nara = a * a; syn = 1 - (1 - S.fram) * (nara + (b - nara) * s); }
              if (s > 0) { if (S.sida < 0) { bak++; kanda++; } else if (S.sida > 0 || S.fram >= 1) kanda++; }
              const wx = dx * dx, wy = dy * dy, wz = dz * dz, jx = dx > 0 ? 0 : 3, jy = dy > 0 ? 1 : 4, jz = dz > 0 ? 2 : 5;
              acc[jx] += wx * syn; vikt[jx] += wx; acc[jy] += wy * syn; vikt[jy] += wy; acc[jz] += wz * syn; vikt[jz] += wz;
            }
            if (!traffar) break;
          }
          if (kanda >= 3 && bak >= 0.6 * kanda) continue;         // de flesta strålar uppåt träffar en baksida: inne i en vägg, i ett stängt hus eller under marken. Fylls i efteråt.
          for (let j = 0; j < 6; j++) varde[i * 6 + j] = vikt[j] > 0 ? acc[j] / vikt[j] : 1;
          giltig[i] = 1;
        }
        klart += nx;
        if (!val.blockera && performance.now() - senast > 14) { if (val.vidFramsteg) val.vidFramsteg(klart / N * 0.85); await new Promise(r => setTimeout(r, 0)); senast = performance.now(); }
      }
    }
    for (let i = nx; i < N; i++) if (giltig[i] === 2) { const u = i - nx; if (Math.floor(i / nx) % ny === 0) { giltig[i] = 1; continue; } for (let q = 0; q < 6; q++) varde[i * 6 + q] = giltig[u] ? varde[u * 6 + q] : 1; giltig[i] = 1; }
    for (let i = 0; i < nx; i++) if (giltig[i] === 2) giltig[i] = 1;
    // rutor inne i väggar och under mark lånar värdet av sina grannar, så att mörker inte läcker ut på ytorna
    const steg = [1, nx, nx * ny], antalAxel = [nx, ny, nz];
    for (let varv = 0; varv < 10; varv++) {
      const nya = [];
      for (let i = 0; i < N; i++) {
        if (giltig[i]) continue;
        const lage = [i % nx, Math.floor(i / nx) % ny, Math.floor(i / (nx * ny))]; let c = 0; acc.fill(0);
        for (let a = 0; a < 3; a++) for (const r of [-1, 1]) {
          if (lage[a] + r < 0 || lage[a] + r >= antalAxel[a]) continue;
          const j = i + r * steg[a]; if (!giltig[j]) continue;
          for (let q = 0; q < 6; q++) acc[q] += varde[j * 6 + q]; c++;
        }
        if (c) nya.push(i, ...Array.from(acc, v => v / c));
      }
      if (!nya.length) break;
      for (let k = 0; k < nya.length; k += 7) { const i = nya[k]; for (let q = 0; q < 6; q++) varde[i * 6 + q] = nya[k + 1 + q]; giltig[i] = 1; }
    }
    for (let varv = 0; varv < o.oskarpa; varv++) for (let a = 0; a < 3; a++) {
      const kopia = varde.slice(), st = steg[a], n = antalAxel[a], grans = st * n;
      for (let i = 0; i < N; i++) {
        const lage = Math.floor((i % grans) / st), fo = lage > 0 ? i - st : i, ef = lage < n - 1 ? i + st : i;
        for (let q = 0; q < 6; q++) varde[i * 6 + q] = (kopia[fo * 6 + q] + 2 * kopia[i * 6 + q] + kopia[ef * 6 + q]) / 4;
      }
    }
    const data = new Uint8Array(N * 6);
    for (let iz = 0; iz < nz; iz++) for (let iy = 0; iy < ny; iy++) for (let ix = 0; ix < nx; ix++) {
      const i = ix + nx * (iy + ny * iz), kant = ix === 0 || ix === nx - 1 || iz === 0 || iz === nz - 1 || iy === ny - 1;
      for (let q = 0; q < 6; q++) data[i * 6 + q] = kant ? 255 : Math.round(Math.min(1, Math.max(0, varde[i * 6 + q])) * 255);      // utanför kartan är ljuset fullt
    }
    // ---------- markens kontaktskugga: mjukt mörker på marken intill väggar och under saker ----------
    let mark = null;
    const gE = tillMark ? samla(meshar.filter(m => !markSet.has(m))) : null;
    if (gE && gE.antal) {
      let ruta = val.markRuta || o.markRuta, mx, mz;
      for (;;) { mx = Math.max(2, Math.ceil(storlek[0] / ruta)); mz = Math.max(2, Math.ceil(storlek[2] / ruta)); if (mx * mz <= o.maxMark) break; ruta *= 1.25; }
      const SE = { fram: 1, t: Infinity, sida: 0 }, motSaker = skapaStrale(gE, byggTrad(gE), SE);
      const Rm = o.markStralar, Rr = o.markRadie, kx = new Float32Array(Rm), ky = new Float32Array(Rm), kz = new Float32Array(Rm), md = new Float32Array(mx * mz).fill(1);
      for (let k = 0; k < Rm; k++) { const u = (k + 0.5) / Rm, r = Math.sqrt(u), f = k * 2.399963; kx[k] = r * Math.cos(f); ky[k] = Math.sqrt(1 - u); kz[k] = r * Math.sin(f); }
      // grovt rutnät (2 m): lägsta höjd på saker i varje ruta, så att öppen mark hoppas över utan strålar
      const gc = 2, gx = Math.ceil(storlek[0] / gc), gz = Math.ceil(storlek[2] / gc), lagst = new Float32Array(gx * gz).fill(Infinity), te = gE.tri;
      for (let t = 0; t < gE.antal; t++) {
        const j = t * 9, x0 = Math.min(te[j], te[j + 3], te[j + 6]) - Rr, x1 = Math.max(te[j], te[j + 3], te[j + 6]) + Rr, z0 = Math.min(te[j + 2], te[j + 5], te[j + 8]) - Rr, z1 = Math.max(te[j + 2], te[j + 5], te[j + 8]) + Rr, y0 = Math.min(te[j + 1], te[j + 4], te[j + 7]);
        const a0 = Math.max(0, Math.floor((x0 - min[0]) / gc)), a1 = Math.min(gx - 1, Math.floor((x1 - min[0]) / gc)), b0 = Math.max(0, Math.floor((z0 - min[2]) / gc)), b1 = Math.min(gz - 1, Math.floor((z1 - min[2]) / gc));
        for (let b = b0; b <= b1; b++) for (let a = a0; a <= a1; a++) if (y0 < lagst[a + gx * b]) lagst[a + gx * b] = y0;
      }
      for (let jz = 0; jz < mz; jz++) {
        const z = min[2] + (jz + 0.5) * ruta;
        for (let jx = 0; jx < mx; jx++) {
          const x = min[0] + (jx + 0.5) * ruta, lag = lagst[Math.min(gx - 1, Math.floor((x - min[0]) / gc)) + gx * Math.min(gz - 1, Math.floor((z - min[2]) / gc))];
          if (lag === Infinity) continue;
          tillMark(x, topp, z, 0, -1, 0, topp - rot[1] + 1); stralar++;
          if (SM.fram >= 1) continue;
          const y = topp - SM.t + 0.04; if (lag > y + Rr) continue; stralar += Rm; let h = Math.imul(jx * 73856093 ^ jz * 83492791, 0x9E3779B1); h = ((h ^ (h >>> 15)) >>> 0) / 4294967296;
          const cs = Math.cos(h * 6.2832), sn = Math.sin(h * 6.2832); let sum = 0;
          for (let k = 0; k < Rm; k++) { motSaker(x, y, z, kx[k] * cs - kz[k] * sn, ky[k], kx[k] * sn + kz[k] * cs, Rr); if (SE.fram < 1) { const a = 1 - SE.t / Rr; sum += (1 - SE.fram) * a * a; } }
          md[jx + mx * jz] = 1 - Math.min(1, sum / Rm * o.markStyrka);
        }
        if (!val.blockera && performance.now() - senast > 14) { if (val.vidFramsteg) val.vidFramsteg(0.85 + 0.15 * jz / mz); await new Promise(r => setTimeout(r, 0)); senast = performance.now(); }
      }
      for (const [st, n] of [[1, mx], [mx, mz]]) {
        const kopia = md.slice(), grans = st * n;
        for (let i = 0; i < mx * mz; i++) { const lage = Math.floor((i % grans) / st); md[i] = ((lage > 0 ? kopia[i - st] : kopia[i]) + 2 * kopia[i] + (lage < n - 1 ? kopia[i + st] : kopia[i])) / 4; }
      }
      const mdata = new Uint8Array(mx * mz);
      for (let jz = 0; jz < mz; jz++) for (let jx = 0; jx < mx; jx++) mdata[jx + mx * jz] = jx === 0 || jz === 0 || jx === mx - 1 || jz === mz - 1 ? 255 : Math.round(Math.max(0, md[jx + mx * jz]) * 255);
      mark = { data: mdata, mx, mz, ruta };
    }
    satt({ data, nx, ny, nz, min, cell, mark });
    if (val.vidFramsteg) val.vidFramsteg(1);
    if (kapad) console.warn('himmelsljus: ' + kapad);
    // halvtata: meshar som räknades som halvgenomskinliga därför att materialet har urklipp. Rätt för lövverk, fel för en hel kropp (sätt då userData.himmelTathet = 1)
    // dubbelsidiga: täta meshar med dubbelsidigt material (annat än marken). De räknas som öppna skal: är det en sluten kropp som är mörk inuti
    //   (en låda, ett vrak) läcker lite av mörkret ut på utsidan. Syns det: sätt material.side = THREE.FrontSide på den före bakningen.
    // kapad: en text om kartan inte når hela banans höjd, annars null.
    return { trianglar: g.antal, halvtata: [...new Set(g.halvtata)], dubbelsidiga: [...new Set(g.dubbelsidiga)], kapad, rutor: N, cell: +cell.toFixed(2), storlek: [nx, ny, nz], mark: mark ? [mark.mx, mark.mz, +mark.ruta.toFixed(2)] : null, stralar, ms: Math.round(performance.now() - t0), kb: Math.round((N * 8 + (mark ? mark.mx * mark.mz * 1.33 : 0)) / 1024) };
  }

  function satt(k) {
    karta = k; const N = k.nx * k.ny * k.nz, P = new Uint8Array(N * 4), Q = new Uint8Array(N * 4);
    for (let i = 0; i < N; i++) { P[i * 4] = k.data[i * 6]; P[i * 4 + 1] = k.data[i * 6 + 1]; P[i * 4 + 2] = k.data[i * 6 + 2]; P[i * 4 + 3] = 255; Q[i * 4] = k.data[i * 6 + 3]; Q[i * 4 + 1] = k.data[i * 6 + 4]; Q[i * 4 + 2] = k.data[i * 6 + 5]; Q[i * 4 + 3] = 255; }
    const tp = new THREE.Data3DTexture(P, k.nx, k.ny, k.nz), tn = new THREE.Data3DTexture(Q, k.nx, k.ny, k.nz); stallIn(tp); stallIn(tn);
    if (U.himmelKartaP.value !== vitP) { U.himmelKartaP.value.dispose(); U.himmelKartaN.value.dispose(); }
    U.himmelKartaP.value = tp; U.himmelKartaN.value = tn; U.himmelMin.value.set(k.min[0], k.min[1], k.min[2]);
    U.himmelInv.value.set(1 / (k.nx * k.cell), 1 / (k.ny * k.cell), 1 / (k.nz * k.cell)); U.himmelForskjut.value = o.forskjut * k.cell;
    if (U.himmelMark.value !== vitM) U.himmelMark.value.dispose();
    if (k.mark) {
      const tm = new THREE.DataTexture(k.mark.data, k.mark.mx, k.mark.mz, THREE.RedFormat, THREE.UnsignedByteType);
      tm.minFilter = THREE.LinearMipmapLinearFilter; tm.magFilter = THREE.LinearFilter; tm.generateMipmaps = true; tm.unpackAlignment = 1; tm.wrapS = tm.wrapT = THREE.ClampToEdgeWrapping; tm.needsUpdate = true;
      U.himmelMark.value = tm; U.himmelMarkRuta.value.set(k.min[0], k.min[2], 1 / (k.mark.mx * k.mark.ruta), 1 / (k.mark.mz * k.mark.ruta));
    } else U.himmelMark.value = vitM;
  }

  // ---------- spara och ladda, så att telefonen slipper räkna ----------
  function spara() {
    if (!karta) throw new Error('himmelsljus: inget bakat än');
    const k = karta, m = k.mark, huvud = new ArrayBuffer(40), d = new DataView(huvud);
    d.setUint32(0, 0x334d4948, true); d.setUint16(4, k.nx, true); d.setUint16(6, k.ny, true); d.setUint16(8, k.nz, true); d.setUint16(10, m ? m.mx : 0, true);
    d.setFloat32(12, k.min[0], true); d.setFloat32(16, k.min[1], true); d.setFloat32(20, k.min[2], true); d.setFloat32(24, k.cell, true);
    d.setUint16(28, m ? m.mz : 0, true); d.setFloat32(32, m ? m.ruta : 0, true);
    const ut = new Uint8Array(40 + k.data.length + (m ? m.data.length : 0)); ut.set(new Uint8Array(huvud)); ut.set(k.data, 40); if (m) ut.set(m.data, 40 + k.data.length); return ut.buffer;
  }
  function ladda(buffert) {
    const d = new DataView(buffert); if (buffert.byteLength < 40 || d.getUint32(0, true) !== 0x334d4948) throw new Error('himmelsljus: fel filtyp');
    const nx = d.getUint16(4, true), ny = d.getUint16(6, true), nz = d.getUint16(8, true), mx = d.getUint16(10, true), mz = d.getUint16(28, true), n = nx * ny * nz * 6;
    if (buffert.byteLength < 40 + n + mx * mz) throw new Error('himmelsljus: filen är avkortad');
    satt({ data: new Uint8Array(buffert.slice(40, 40 + n)), nx, ny, nz, min: [d.getFloat32(12, true), d.getFloat32(16, true), d.getFloat32(20, true)], cell: d.getFloat32(24, true),
      mark: mx ? { data: new Uint8Array(buffert.slice(40 + n, 40 + n + mx * mz)), mx, mz, ruta: d.getFloat32(32, true) } : null });
  }

  // ---------- läsa kartan i kod ----------
  // Ger 0–1: hur mycket ljus som når en yta på platsen. riktning 1 = uppåtvänd yta (standard), 0–5 = +x +y +z −x −y −z.
  function vid(x, y, z, riktning = 1) {
    if (!karta || !U.himmelPa.value) return 1;
    const k = karta, fx = (x - k.min[0]) / k.cell - 0.5, fy = (y - k.min[1]) / k.cell - 0.5, fz = (z - k.min[2]) / k.cell - 0.5;
    const kl = (v, n) => Math.min(n - 1, Math.max(0, v)), x0 = kl(Math.floor(fx), k.nx), y0 = kl(Math.floor(fy), k.ny), z0 = kl(Math.floor(fz), k.nz);
    const x1 = kl(x0 + 1, k.nx), y1 = kl(y0 + 1, k.ny), z1 = kl(z0 + 1, k.nz), tx = Math.min(1, Math.max(0, fx - x0)), ty = Math.min(1, Math.max(0, fy - y0)), tz = Math.min(1, Math.max(0, fz - z0));
    const p = (a, b, c) => k.data[(a + k.nx * (b + k.ny * c)) * 6 + riktning], bl = (a, b, t) => a + (b - a) * t;
    return bl(bl(bl(p(x0, y0, z0), p(x1, y0, z0), tx), bl(p(x0, y1, z0), p(x1, y1, z0), tx), ty), bl(bl(p(x0, y0, z1), p(x1, y0, z1), tx), bl(p(x0, y1, z1), p(x1, y1, z1), tx), ty), tz) / 255;
  }

  // ---------- koppla in i material ----------
  // Ett rum med tak (opt.rum): där är kartans rutor för stora. Ljuset räknas i stället ut för varje bildpunkt, från fönster och dörrar: starkt intill dem, svagt i hörnen.
  // rum = { x, y, z, rot, hx, hz, y0, y1 (rummets halva mått och golv till tak, från husets mitt), vagg (en mellanvägg på det här x-värdet), oppningar: [[x, y, z, m²]] (i väggarna framåt och bakåt), botten, styrka }.
  const rum = opt.rum || null;
  function rumsglsl(r) {
    const f = v => { const t = String(+v.toFixed(4)); return /[.e]/.test(t) ? t : t + '.0'; }, c = f(Math.cos(r.rot)), s = f(Math.sin(r.rot));
    return `float rumsljus( vec3 p, vec3 n, float h ) { vec3 d = p - vec3( ${f(r.x)}, ${f(r.y)}, ${f(r.z)} ), q = vec3( d.x * ${c} - d.z * ${s}, d.y, d.x * ${s} + d.z * ${c} );
 if ( abs( q.x ) > ${f(r.hx)} || abs( q.z ) > ${f(r.hz)} || q.y < ${f(r.y0)} || q.y > ${f(r.y1)} ) return h;
 vec3 m = vec3( n.x * ${c} - n.z * ${s}, n.y, n.x * ${s} + n.z * ${c} ), v; float l = ${f(r.botten)}, a, b;
${r.oppningar.map(o => ` v = vec3( ${f(o[0])}, ${f(o[1])}, ${f(o[2])} ) - q; a = dot( v, v ) + 0.35; v *= inversesqrt( a ); b = ${f(o[3] * r.styrka / Math.PI)} * abs( v.z ) * max( 0.0, dot( m, v ) * 0.8 + 0.2 ) / a; l += ${r.vagg === undefined ? 'b' : `( q.x ${o[0] < r.vagg ? '<' : '>'} ${f(r.vagg)} ? b : b * 0.12 )`};
`).join('')} return min( 1.0, l ); }
`;
  }
  const glsl = {
    varying: 'varying vec3 vHimmelPos;',
    vertex: '{ vec4 hp = vec4( transformed, 1.0 );\n#ifdef USE_BATCHING\n hp = batchingMatrix * hp;\n#endif\n#ifdef USE_INSTANCING\n hp = instanceMatrix * hp;\n#endif\n vHimmelPos = ( modelMatrix * hp ).xyz; }',
    uniforms: 'uniform lowp sampler3D himmelKartaP; uniform lowp sampler3D himmelKartaN; uniform vec3 himmelMin; uniform vec3 himmelInv; uniform vec3 himmelGolv; uniform float himmelSpegel; uniform float himmelForskjut; uniform sampler2D himmelMark; uniform vec4 himmelMarkRuta; uniform float himmelMarkSol; uniform float himmelPa;',
    // himmel( världsposition, världsnormal ) ger 0–1. Använd i egna shaders (ShaderMaterial) tillsammans med uniforms ovan.
    funktion: (rum ? rumsglsl(rum) : '') + 'float himmel( vec3 p, vec3 n ) { vec3 q = ( p + n * himmelForskjut - himmelMin ) * himmelInv; float h = dot( n * n, mix( texture( himmelKartaN, q ).rgb, texture( himmelKartaP, q ).rgb, step( 0.0, n ) ) ); ' + (rum ? 'h = rumsljus( p, n, h ); ' : '') + 'return mix( 1.0, h, himmelPa ); }',
    fragment: '{ float hV = himmel( vHimmelPos, inverseTransformDirection( normal, viewMatrix ) );\n reflectedLight.indirectDiffuse *= mix( himmelGolv, vec3( 1.0 ), hV );\n reflectedLight.indirectSpecular *= mix( himmelSpegel, 1.0, hV );\n#ifdef HIMMEL_MARK\n float hM = mix( 1.0, texture2D( himmelMark, ( vHimmelPos.xz - himmelMarkRuta.xy ) * himmelMarkRuta.zw ).r, himmelPa );\n reflectedLight.indirectDiffuse *= hM; reflectedLight.directDiffuse *= mix( 1.0, hM, himmelMarkSol );\n#endif\n }'
  };
  // Sitter himmelsljusets ändring kvar i materialets kedja av onBeforeCompile? Varje led som ljus.js och material.js lägger på
  // är märkt med .krigsbana och pekar på ledet under med .under. Byter spelet ut onBeforeCompile efter anslut är kedjan bruten
  // och himmelsljuset borta, fast märket sitter kvar: då svarar arAnsluten nej, och anslut kopplar in det igen ovanpå spelets ändring.
  function iKedjan(mat) {
    const kb = mat.krigsbana; if (!kb || kb.himmel !== U) return false;
    for (let f = mat.onBeforeCompile, n = 0; f && n < 32; f = f.under, n++) if (f === kb.himmelPatch) return true;
    return false;
  }
  // mark = true: materialet får också markens kontaktskugga. Sätts av sig själv för meshar med userData.roll = 'mark'.
  // inne: se userData.himmelInne överst. Går att ändra efteråt med anslut(mat, false, nyttVärde) eller mat.krigsbana.inne.value.
  function anslut(mat, mark = false, inne = null) {
    if (mat && mark && !(mat.defines && 'HIMMEL_MARK' in mat.defines) && (mat.isMeshStandardMaterial || mat.isMeshLambertMaterial || mat.isMeshPhongMaterial)) { mat.defines = Object.assign({}, mat.defines, { HIMMEL_MARK: '' }); mat.needsUpdate = true; }
    if (mat && inne != null && mat.krigsbana && mat.krigsbana.inne) mat.krigsbana.inne.value = inne;
    if (!mat || !(mat.isMeshStandardMaterial || mat.isMeshLambertMaterial || mat.isMeshPhongMaterial || mat.isMeshToonMaterial) || iKedjan(mat)) return false;
    // Hit kommer nya material, material som ett annat himmelsljus har anslutit (det här tar över, till exempel vapnet som följer med till nästa bana),
    // och material där spelet har bytt ut onBeforeCompile efter anslut.
    const tidigare = mat.onBeforeCompile, egenNyckel = Object.prototype.hasOwnProperty.call(mat, 'customProgramCacheKey') ? mat.customProgramCacheKey : null;
    // egenShader: materialet hade redan en egen onBeforeCompile (spelets egen shader). granskaScen tar hänsyn till det.
    const hadeEgen = Object.prototype.hasOwnProperty.call(mat, 'onBeforeCompile') && !tidigare.krigsbana;
    const patch = function (shader, renderer) {
      if (tidigare) tidigare.call(this, shader, renderer);
      Object.assign(shader.uniforms, U); shader.uniforms.himmelInne = (this.krigsbana && this.krigsbana.inne) || { value: 1 };      // det senast anslutna himmelsljusets karta gäller. himmelInne: eget värde per material
      if (shader.vertexShader.includes('vHimmelPos')) return;              // koden är redan inlagd av ett led längre ned i kedjan
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\n' + glsl.varying).replace('#include <project_vertex>', '#include <project_vertex>\n' + glsl.vertex);
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\n' + glsl.varying + '\n' + glsl.uniforms + '\nuniform float himmelInne;\n' + glsl.funktion)
        .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n' + glsl.fragment.replace('inverseTransformDirection( normal, viewMatrix ) )', 'inverseTransformDirection( normal, viewMatrix ) ) * mix( 1.0, himmelInne, himmelPa )'));
    };
    // Nyckeln avgör vilka material som får dela shaderprogram, så den ska skilja på olika kedjor. Har materialet en egen nyckel gäller den.
    // Är den nyckeln vår egen från förra gången, men ledet under oss spelets, läggs spelets kod till.
    const nyckel = function () { return (egenNyckel ? egenNyckel.call(this) : '') + (tidigare && !tidigare.krigsbana && (!egenNyckel || egenNyckel.krigsbana) ? tidigare.toString() : '') + '|himmelsljus4' + (rum ? 'rum' : ''); };
    patch.krigsbana = nyckel.krigsbana = 'himmel'; patch.under = tidigare;
    mat.onBeforeCompile = patch; mat.customProgramCacheKey = nyckel;
    // Märket ligger på materialet självt, inte i userData: material.clone() kopierar userData men inte kopplingen, och då ska märket inte följa med.
    // himmel pekar på just det här himmelsljusets värden, så att ett annat himmelsljus ser att materialet inte är dess.
    const kb = mat.krigsbana || {};
    mat.krigsbana = Object.assign(kb, { himmel: U, himmelPatch: patch, inne: kb.inne || { value: inne ?? 1 } }); if (hadeEgen) mat.krigsbana.egenShader = true;
    mat.needsUpdate = true; return true;
  }
  // Kör efter att banan är byggd, och igen när nya modeller har lagts till. Ger antal nya material som kopplades in.
  function anslutScen(rot) {
    let n = 0;
    rot.traverse(ob => { if (!ob.material) return; const mark = rollAv(ob) === 'mark' || !!(ob.userData && ob.userData.himmelMark), inne = inneAv(ob); for (const m of Array.isArray(ob.material) ? ob.material : [ob.material]) if (anslut(m, mark, inne)) n++; });
    return n;
  }
  const arAnsluten = mat => !!mat && iKedjan(mat);
  const sattGolv = (r, g, b) => U.himmelGolv.value.set(r, g, b);
  // Slår av och på himmelsljuset i bilden direkt, till exempel från en knapp i inställningarna, så att det går att jämföra med och utan.
  // Avslaget ser bilden ut som om himmelsljuset aldrig hade kopplats in, men det kostar lika mycket. Mät bildflytet utan det genom att ladda om sidan utan anslutScen.
  const visa = (pa = true) => { U.himmelPa.value = pa ? 1 : 0; };

  return { baka, spara, ladda, vid, visa, anslut, anslutScen, arAnsluten, sattGolv, uniforms: U, glsl, get klar() { return !!karta; }, get karta() { return karta; } };
}

// Solens skugga följer spelaren i hela bildpunkter av skuggkartan, så att skuggkanten inte fladdrar när man går.
// fast = true: skuggkartan ritas bara om när spelaren har flyttat sig ett steg. Då kostar skuggan nästan inget,
// men rörliga saker ska i stället ha blobbskugga (castShadow = false).
export function skapaSolskugga(THREE, renderer, sol, val = {}) {
  const v = Object.assign({ radie: 40, bildpunkter: 2048, avstand: 130, fast: false, steg: 4 }, val), tmp = new THREE.Vector3(), senast = new THREE.Vector3(Infinity, 0, 0);
  const UPP = new THREE.Vector3(0, 1, 0), given = new THREE.Vector3(), rikt = new THREE.Vector3(), hoger = new THREE.Vector3(), uppat = new THREE.Vector3();      // skuggkartans egna axlar, räknas om när solens riktning ändras
  sol.castShadow = true; sol.shadow.mapSize.set(v.bildpunkter, v.bildpunkter);
  Object.assign(sol.shadow.camera, { left: -v.radie, right: v.radie, top: v.radie, bottom: -v.radie, near: 1, far: v.avstand * 2 }); sol.shadow.camera.updateProjectionMatrix();
  sol.shadow.bias = -0.0005; sol.shadow.normalBias = 0.045;
  if (v.fast) renderer.shadowMap.autoUpdate = false;
  const hopp = 2 * v.radie / v.bildpunkter * (v.fast ? Math.max(8, Math.round(v.steg * v.bildpunkter / (2 * v.radie))) : 4);      // alltid ett helt antal bildpunkter i skuggkartan
  return {
    // solRiktning: enhetsvektor från marken mot solen
    folj(p, solRiktning) {
      // Snäpp i skuggkartans egna axlar, inte i världens x och z: solen står snett, och annars hamnar kartan en bråkdel av en bildpunkt
      // fel vid varje flytt, så att alla skuggkanter hoppar. Längs solens riktning räcker grova steg (8 m).
      if (!given.equals(solRiktning)) { given.copy(solRiktning); rikt.copy(solRiktning).normalize(); hoger.crossVectors(UPP, rikt); if (hoger.lengthSq() < 1e-8) hoger.set(1, 0, 0); hoger.normalize(); uppat.crossVectors(rikt, hoger); senast.set(Infinity, 0, 0); }
      tmp.set(0, 0, 0).addScaledVector(hoger, Math.round(hoger.dot(p) / hopp) * hopp).addScaledVector(uppat, Math.round(uppat.dot(p) / hopp) * hopp).addScaledVector(rikt, Math.round(rikt.dot(p) / 8) * 8);
      if (tmp.equals(senast)) return false;
      senast.copy(tmp);
      sol.target.position.copy(tmp); sol.position.copy(tmp).addScaledVector(rikt, v.avstand); sol.target.updateMatrixWorld();
      if (v.fast) renderer.shadowMap.needsUpdate = true;
      return true;
    },
    ritaOm() { renderer.shadowMap.needsUpdate = true; }
  };
}

// Grundljus: samma sol, himmelsljus, dis, himmel och tonkurva i alla spel i stilen.
// Nya spel anropar skapaGrundljus. Spel som redan har eget ljus tar bara värdena härifrån.
export const GRUNDLJUS = {
  // sen eftermiddag: låg varm sol, sval skugga, långa skuggor
  eftermiddag: { sol: 0xffe6bd, solStyrka: 4.4, solRiktning: [-0.56, 0.5, 0.66], himmel: 0xb4c8e8, mark: 0x70694a, himmelStyrka: 0.55, zenit: 0x4f86c9, horisont: 0xcdd9e4, disTathet: 0.0023, exponering: 1.0, golv: [0.16, 0.15, 0.17] },
  // mulet: mjukt ljus utan hårda skuggor, kallare och gråare
  mulet: { sol: 0xdfe3e6, solStyrka: 1.3, solRiktning: [-0.4, 0.75, 0.5], himmel: 0xc9d2da, mark: 0x5f5d52, himmelStyrka: 1.25, zenit: 0x8d99a5, horisont: 0xc3c9cd, disTathet: 0.0045, exponering: 1.0, golv: [0.2, 0.2, 0.21] }
};
const grundljusAv = new WeakMap();      // scen -> det grundljus som ligger i den
export function skapaGrundljus(THREE, scen, renderer, val = {}) {
  kravThree(THREE);
  const tid = val.tid || 'eftermiddag';
  if (!Object.prototype.hasOwnProperty.call(GRUNDLJUS, tid)) throw new Error('skapaGrundljus: okänd tid "' + tid + '". Välj en av: ' + Object.keys(GRUNDLJUS).join(', ') + '. Egna värden skickas med i val (se GRUNDLJUS)');
  const v = Object.assign({}, GRUNDLJUS[tid], val), rikt = new THREE.Vector3(...v.solRiktning).normalize();
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = v.exponering; renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  if (grundljusAv.has(scen)) grundljusAv.get(scen).taBort();      // ett nytt grundljus ersätter det förra i samma scen. Annars ligger två solar och två himlar på varandra
  const himmel = new THREE.HemisphereLight(v.himmel, v.mark, v.himmelStyrka), sol = new THREE.DirectionalLight(v.sol, v.solStyrka); scen.add(himmel, sol, sol.target);
  const horisont = new THREE.Color(v.horisont), dis = scen.fog = new THREE.FogExp2(horisont.getHex(), v.disTathet);     // disets färg = horisontens färg, så att världen tonar ut i himlen
  let kupol = null, omgivning = null;
  if (val.kupol !== false || val.omgivning !== false) {
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { zenit: { value: new THREE.Color(v.zenit) }, horisont: { value: horisont }, solFarg: { value: new THREE.Color(v.sol) }, solRikt: { value: rikt }, solSkiva: { value: v.solStyrka > 2 ? 1 : 0.15 } },
      vertexShader: 'varying vec3 vR; void main() { vR = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); gl_Position.z = gl_Position.w; }',
      fragmentShader: 'uniform vec3 zenit; uniform vec3 horisont; uniform vec3 solFarg; uniform vec3 solRikt; uniform float solSkiva; varying vec3 vR;\nvoid main() { vec3 r = normalize( vR ); vec3 c = mix( horisont, zenit, pow( max( 0.0, r.y ), 0.45 ) ); float s = max( 0.0, dot( r, solRikt ) );\n c += solFarg * solSkiva * ( pow( s, 400.0 ) * 5.0 + pow( s, 10.0 ) * 0.16 ); gl_FragColor = vec4( c, 1.0 );\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'
    });
    const klot = new THREE.SphereGeometry(1, 32, 16);
    // kupol: false = spelet har en egen himmel. Omgivningsbilden görs ändå (omgivning: false hoppar över den): utan den har metall inget att spegla och blir svart.
    if (val.kupol !== false) { kupol = new THREE.Mesh(klot, mat); kupol.scale.setScalar(900); kupol.frustumCulled = false; kupol.renderOrder = -10; kupol.name = 'himmelskupol'; kupol.userData.roll = 'langt'; scen.add(kupol); }
    if (val.omgivning !== false) {        // liten omgivningsbild av himlen, så att metall och glas får något att spegla
      const s2 = new THREE.Scene(), k2 = new THREE.Mesh(klot, mat); k2.scale.setScalar(50); s2.add(k2);
      const pm = new THREE.PMREMGenerator(renderer); omgivning = pm.fromScene(s2, 0.04, 0.1, 100); scen.environment = omgivning.texture; pm.dispose();
    }
    if (!kupol) { klot.dispose(); mat.dispose(); }
  }
  const skugga = skapaSolskugga(THREE, renderer, sol, val.skugga);
  // ritaOmSkugga(): bara för sparläget (skugga: { fast: true }). Kör den när en fast sak har lagts till, flyttats eller blivit färdigladdad.
  // taBort(): tar bort allt som skapaGrundljus lade i scenen. Körs av sig själv när skapaGrundljus anropas igen för samma scen (annan tid på dagen, ny bana).
  const ut = { sol, himmel, kupol, solRiktning: rikt, varden: v, folj(p) { if (kupol) kupol.position.copy(p); return skugga.folj(p, rikt); }, ritaOmSkugga: skugga.ritaOm,
    taBort() {
      scen.remove(himmel, sol, sol.target); sol.dispose(); renderer.shadowMap.autoUpdate = true;      // sparläget hade stängt av det
      if (kupol) { scen.remove(kupol); kupol.geometry.dispose(); kupol.material.dispose(); }
      if (omgivning) { if (scen.environment === omgivning.texture) scen.environment = null; omgivning.dispose(); }
      if (scen.fog === dis) scen.fog = null;
      if (grundljusAv.get(scen) === ut) grundljusAv.delete(scen);
    } };
  grundljusAv.set(scen, ut); return ut;
}

// Mjuka mörka fläckar under soldater och fordon. Ett enda ritanrop för alla.
export function skapaBlobbskuggor(THREE, antal = 32, styrka = 0.55) {
  const duk = document.createElement('canvas'); duk.width = duk.height = 64; const c = duk.getContext('2d');
  const g = c.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, `rgba(0,0,0,${styrka})`); g.addColorStop(0.6, `rgba(0,0,0,${styrka * 0.45})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(0, 0, 64, 64);
  const bild = new THREE.CanvasTexture(duk); bild.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: bild, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, fog: true, toneMapped: false });
  const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), mat, antal), M = new THREE.Matrix4(), noll = new THREE.Matrix4().makeScale(0, 0, 0);
  // renderOrder 2: rök, eld, glas och annat genomskinligt som kan hamna framför en soldat ska ha 3 eller högre, annars syns fläcken genom det.
  mesh.frustumCulled = false; mesh.renderOrder = 2; mesh.name = 'blobbskuggor'; mesh.userData.roll = 'effekt';
  for (let i = 0; i < antal; i++) mesh.setMatrixAt(i, noll);
  const UPP = new THREE.Vector3(0, 1, 0), N = new THREE.Vector3(), Q = new THREE.Quaternion(), L = new THREE.Matrix4(); let varnat = false;
  const finns = i => { if (i >= 0 && i < antal) return true; if (!varnat) { varnat = true; console.warn('blobbskuggor: plats ' + i + ' finns inte. Det finns ' + antal + ' (0–' + (antal - 1) + '). Skapa fler med skapaBlobbskuggor(THREE, antal)'); } return false; };
  return {
    mesh,
    // i = 0 till antal − 1. bredd och langd i meter, vridning runt lodlinjen. y = markens höjd på platsen.
    // normal = markens normal på platsen ({ x, y, z }). Ge den där marken lutar: en plan fläck hamnar annars till hälften under marken
    // (en vagn redan vid 3 graders lutning, en soldat vid 6).
    satt(i, x, y, z, bredd = 0.9, langd = bredd, vridning = 0, normal = null) {
      if (!finns(i)) return;
      M.makeRotationY(vridning).scale(tmp3.set(bredd, 1, langd));
      if (normal && normal.y < 0.99999) M.premultiply(L.makeRotationFromQuaternion(Q.setFromUnitVectors(UPP, N.set(normal.x, normal.y, normal.z).normalize())));
      M.setPosition(x, y + 0.03, z); mesh.setMatrixAt(i, M); mesh.instanceMatrix.needsUpdate = true;
    },
    dolj(i) { if (!finns(i)) return; mesh.setMatrixAt(i, noll); mesh.instanceMatrix.needsUpdate = true; }
  };
}
const tmp3 = { x: 1, y: 1, z: 1, set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } };
