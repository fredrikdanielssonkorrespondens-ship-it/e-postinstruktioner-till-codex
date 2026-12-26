// Spela ensam: använder datorsoldaterna husens hörn av sig själva, och ser det rätt ut? Följer en strid och tar bilder.
//   P12_ADRESS=… [P12_NYCKEL=…] [P12_BANA=byn] [P12_SCEN=bystrid] [P12_SEK=180] [P12_SIDA=v|h] node hornstrid.js <utmapp>
// Striden ställs upp vid ett hörn i taget, vartannat till vänster och vartannat till höger (P12_ANTAL, 6 stycken, 30 s vid varje): spelaren står i skottfältet och tre tyska skyttar bakom huset. Sedan bestämmer de själva.
// P12_FRI=1 följer i stället uppdraget som det är, med spelaren stilla vid starten. Då kan det hända att ingen använder ett hörn: det skrivs ut.
// Räknar tiden vid hörn, tiden utlutad, tiden på knä och skotten därifrån. Letar fel: huvudet i väggen, pipan genom väggen, dold när han ska synas.
const { chromium } = require('playwright'), fs = require('fs');
const ADRESS = process.env.P12_ADRESS || 'http://127.0.0.1:8765/panorama12/index.html', NYCKEL = process.env.P12_NYCKEL || '', BANA = process.env.P12_BANA || 'byn', SCEN = process.env.P12_SCEN || { falt: 'gruppstrid', byn: 'bystrid', prick: 'prickstrid' }[BANA], SEK = +(process.env.P12_SEK || 180), UT = process.argv[2];
if (!UT) { console.log('Ange en utmapp.'); process.exit(1); } fs.mkdirSync(UT, { recursive: true });
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const sam = await b.newContext({ viewport: { width: 700, height: 700 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 }), p = await sam.newPage(), fel = [];
  p.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/GPU stall|GL Driver|WebGL: INVALID|Automatic fallback|favicon|404/.test(t)) fel.push(t.split(NYCKEL || '\u0000').join('<nyckel>').slice(0, 160)); }); p.on('pageerror', e => fel.push('sidfel: ' + String(e).slice(0, 160)));
  await p.goto(`${ADRESS}?prov=1&nat=1&vag=lokal&bana=${BANA}&ensam=${SCEN}#${NYCKEL}`);
  await p.waitForFunction('window.__p12 && !document.getElementById("starta").disabled', null, { timeout: 240000 });
  await p.evaluate(() => window.__p12.starta()); await p.waitForFunction('window.__p12.ensam && window.__p12.ensam.lage().fas === "spel"', null, { timeout: 30000 }).catch(() => {});
  const sum = { vid: 0, ute: 0, avlasningar: 0, skott: 0, huvudIVagg: 0, pipaIVagg: 0, uteMenSkymd: 0, uteBakomLov: 0, uteProvad: 0, inneMenSynlig: 0, inneProvad: 0, iVaggen: [], vidKna: 0, uteKna: 0, skottKna: 0, bytte: 0, felRorelse: 0, platser: {}, langstaSteg: 0, steg: 0, stegtid: 0 }; let bilder = 0, knabilder = 0; const tagna = new Set(), forra = {};
  const FRI = !!process.env.P12_FRI, ANTAL = +(process.env.P12_ANTAL || 6), PASS = 30, SLUT = FRI ? SEK : ANTAL * PASS, uppst = [], SIDA = { v: -1, h: 1 }[process.env.P12_SIDA] || 0;
  // Ställer upp striden vid hörn nummer n som har ett fritt skottfält. Ger hörnets namn, eller null när det inte finns fler.
  const stallUpp = n => p.evaluate(async ([n, SIDA]) => {
    const G = window.__p12, K = G.varld.K, M = await import('/panorama12/js/hornplats.js'), hojd = (x, z) => G.markhojd(x, z);
    if (!window.HSLISTA) { window.HSLISTA = []; for (const h of G.hornen().allt()) { if (SIDA && h.sida !== SIDA) continue; let bast = null; for (const d of [22, 28, 35, 17]) for (const v of [78, 70, 85, 64]) { const r = h.riktning + h.sida * v * Math.PI / 180, x = h.x + Math.sin(r) * d, z = h.z - Math.cos(r) * d, y = hojd(x, z); if (bast || K.blockerad(x, z, 0.35, y + 0.35, y + 1.7) || K.vaning && K.vaning.inne(x, y, z)) continue; if (M.provaHorn(h, { x, y: y + 1.6, z }, { K, hojd })) bast = { h, x, z, r }; } if (bast) HSLISTA.push(bast); }
      const v = HSLISTA.filter(u => u.h.sida < 0), h = HSLISTA.filter(u => u.h.sida > 0); HSLISTA = []; for (let i = 0; i < Math.max(v.length, h.length); i++) { if (v[i]) HSLISTA.push(v[i]); if (h[i]) HSLISTA.push(h[i]); } }
    const u = HSLISTA[n]; if (!u) return null; G.nyOmgang(); G.stega(4, 1 / 30); const h = u.h, L = G.ensam.L, P = G.spelare.P, g = L.grupper[0]; G.stall(u.x, u.z, u.r + Math.PI, 0); P.halsa = 100;
    for (const s of L.alla) if (!g.l.includes(s) || s.roll === 'ksp') { s.lever = false; s.synlig = false; } const l = g.l.filter(s => s.lever).slice(0, 3); for (const s of g.l) if (!l.includes(s)) { s.lever = false; s.synlig = false; }
    const f = [Math.sin(h.riktning), -Math.cos(h.riktning)]; l.forEach((s, i) => g.G.ater(s, { x: h.fore[0] - f[0] * (2 + i * 1.6), z: h.fore[1] - f[1] * (2 + i * 1.6) })); g.A.x = h.fore[0] - f[0] * 3; g.A.z = h.fore[1] - f[1] * 3; g.A.y = hojd(g.A.x, g.A.z); g.G.larm({ x: u.x, y: hojd(u.x, u.z), z: u.z }); return { id: h.id, avstand: +Math.hypot(u.x - h.x, u.z - h.z).toFixed(0), skyttar: l.length, hornen: HSLISTA.length };
  }, [n, SIDA]);
  for (let t = 0, nr = -1; t < SLUT; t += 0.2) {
    if (!FRI && Math.floor(t / PASS + 1e-6) !== nr) { nr = Math.floor(t / PASS + 1e-6); const u = await stallUpp(nr); if (!u) break; uppst.push(u.id + ' ' + u.avstand + ' m'); if (!nr) sum.hornMedSkottfalt = u.hornen; }
    const l = await p.evaluate(() => {
      const G = window.__p12, K = G.varld.K, V = G.THREE.Vector3, P = G.spelare.P; P.halsa = 100; for (const s of G.soldater.lista) if (s.lever && s.ilag) s.halsa = 100; let langst = 0; const t0 = performance.now(); for (let i = 0; i < 6; i++) { const a = performance.now(); G.stega(1, 1 / 30); langst = Math.max(langst, performance.now() - a); }
      const ut = { langst, tid: performance.now() - t0, l: [] };
      for (const s of G.soldater.lista) { if (!s.lever || !s.horn || !s.ilag) continue; const h = s.horn, hk = s.tp.hk, m = new V(...s.vap.myn.toArray()).applyMatrix4(s.prop.matrixWorld), L = h.hx - s.x, W = h.hz - s.z;
        const i = (x, y, z, r) => K.blockerad(x, z, r, y - 0.02, y + 0.02, 'kula');
        ut.l.push({ i: s.i, sida: s.sida, id: h.id, vanster: h.sida < 0, u: +(s.hornU || 0).toFixed(2), ute: !!s.hornUt, kna: s.stallning === 'kna', bas: s.bas, k: s.hn ? +(s.hn.k ?? -1).toFixed(2) : null, skott: s.skott || 0, vap: s.vapen, borta: +Math.hypot(L, W).toFixed(2), huvud: i(hk.x, hk.y, hk.z, 0.05), pipa: !K.fritt(hk.x, hk.y, hk.z, m.x, m.y, m.z, 'kula'), ser: s.mal ? K.fritt(s.mal.x, s.mal.y + (s.mal.oga || 1.6), s.mal.z, hk.x, hk.y, hk.z, 'kula') : null, lov: s.mal ? !K.fritt(s.mal.x, s.mal.y + (s.mal.oga || 1.6), s.mal.z, hk.x, hk.y, hk.z, 'sikt') : null, mal: s.mal ? +Math.hypot(s.mal.x - s.x, s.mal.z - s.z).toFixed(0) : null }); }
      return ut; });
    sum.langstaSteg = Math.max(sum.langstaSteg, l.langst); sum.steg += 6; sum.stegtid += l.tid;
    for (const s of l.l) {
      sum.avlasningar++; sum.vid += 0.2; if (s.u > 0.95) sum.ute += 0.2; const n = s.i + '@' + s.id; if (!sum.platser[n]) sum.platser[n] = { sida: s.sida ? 'tysk' : 'amerikan', vapen: s.vap, horn: s.vanster ? 'vänster' : 'höger', skott0: s.skott, skott: 0 }; sum.platser[n].skott = s.skott - sum.platser[n].skott0;
      const f = forra[n]; forra[n] = s; if (s.kna) { sum.vidKna += 0.2; if (s.u > 0.95) sum.uteKna += 0.2; if (f) sum.skottKna += Math.max(0, s.skott - f.skott); } if (f && f.kna !== s.kna) sum.bytte++; if (/^horn/.test(s.bas || '') && /Kna/.test(s.bas) !== s.kna) sum.felRorelse++;
      if (s.huvud) { sum.huvudIVagg++; if (sum.iVaggen.length < 6) sum.iVaggen.push({ id: s.id, u: s.u, borta: s.borta, vap: s.vap, bas: s.bas, k: s.k }); } if (s.u > 0.95 && s.pipa) sum.pipaIVagg++; if (s.u > 0.95 && s.ser !== null) { sum.uteProvad++; if (!s.ser) sum.uteMenSkymd++; else if (s.lov) sum.uteBakomLov++; } if (s.u < 0.05 && s.ser !== null) { sum.inneProvad++; if (s.ser) sum.inneMenSynlig++; }
      if (s.u > 0.98 && (s.kna ? !tagna.has(n + 'k') && knabilder < 4 : !tagna.has(n) && bilder < 6)) { tagna.add(s.kna ? n + 'k' : n); const nr = s.kna ? 'kna' + ++knabilder : ++bilder;
        const data = await p.evaluate(i => { const G = window.__p12, T = G.THREE, s = G.soldater.lista.find(q => q.i === i), h = s.horn, r = h.riktning, f = [Math.sin(r), -Math.cos(r)], hg = [Math.cos(r) * h.sida, Math.sin(r) * h.sida], y = s.y, ut = [], c = new T.PerspectiveCamera(42, 1, 0.05, 500);
          for (const [a, d, hojd, mal] of [[1.3, 4.2, 1.65, 1.35], [0.9, -3.4, 1.8, 1.1]]) { c.position.set(h.hx + f[0] * a + hg[0] * d, y + hojd, h.hz + f[1] * a + hg[1] * d); c.lookAt(h.hx - f[0] * 0.15, y + mal, h.hz - f[1] * 0.15); c.updateMatrixWorld(true); G.renderer.render(G.varld.scen, c); ut.push(G.renderer.domElement.toDataURL('image/jpeg', 0.9)); } return ut; }, s.i);
        data.forEach((d, k) => fs.writeFileSync(`${UT}/${BANA}_${nr}_${k ? 'bakifran' : 'fienden'}.jpg`, Buffer.from(d.split(',')[1], 'base64'))); }
    }
  }
  for (const k in sum.platser) sum.skott += sum.platser[k].skott; sum.vid = +sum.vid.toFixed(1); sum.ute = +sum.ute.toFixed(1); sum.vidKna = +sum.vidKna.toFixed(1); sum.uteKna = +sum.uteKna.toFixed(1); sum.langstaSteg = +sum.langstaSteg.toFixed(1); sum.stegtid = +(sum.stegtid / sum.steg).toFixed(2);
  for (const h of ['vänster', 'höger']) { const l = Object.values(sum.platser).filter(q => q.horn === h); sum[h] = { soldater: l.length, skott: l.reduce((a, q) => a + q.skott, 0) }; }
  sum.uppstallda = uppst.length; console.log(`${BANA} ${SCEN}, ${FRI ? SEK + ' s' : uppst.length + ' uppställda strider'}: ` + JSON.stringify(sum)); const illa = sum.huvudIVagg || sum.felRorelse || sum.pipaIVagg > sum.avlasningar * 0.02 || fel.length;
  console.log(fel.length ? 'FEL i konsolen: ' + fel.slice(0, 4).join(' | ') : 'inga fel i konsolen'); const tomt = !sum.avlasningar; console.log(illa ? 'FEL HORNSTRID' : tomt ? (FRI ? '' : 'FEL ') + 'HORNSTRID: INGET HÖRN ANVÄNDES, så ingenting är provat' : 'HORNSTRID: inga fel'); await b.close(); process.exit(illa || (tomt && !FRI) ? 1 : 0);
})().catch(e => { console.log('AVBRÖTS: ' + String(e && e.message || e).split(NYCKEL || '\u0000').join('<nyckel>').slice(0, 300)); process.exit(1); });
