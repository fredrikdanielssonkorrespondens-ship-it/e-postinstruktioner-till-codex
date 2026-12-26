// Hjälp till proven av kast runt ett hushörn. Scenerna laddar den i sidan: await import('/panorama12/tester/prov/horn_hjalp.js').
// Den letar själv upp hörnen på banan, smyger fram som i spelet och vrider telefonen i verklig tid. Inga mått från banorna står här.
const G = window.__p12;
window.M = await import('../../js/horn.js');
window.inne = (x, z) => !!(G.varld.K.vaning && G.varld.K.vaning.inne(x, G.spelare.P.y, z));
// Går igenom alla höga lådor på banan och provar varje hörn från båda håll: 1,2 m före hörnet, 0,42 m från väggen.
window.allaHorn = () => { const K = G.varld.K, ut = [], sedda = new Set(); let antal = 0;
  for (const f of K.former) { if (f.typ !== 'lada' || !f.ga || !f.kula || !f.sikt || !{ sten: 1, tra: 1, metall: 1 }[f.material]) continue; if (f.y1 - G.markhojd(f.x, f.z) < 2.2) continue;
    for (const sx of [1, -1]) for (const sz of [1, -1]) for (const langsX of [true, false]) { antal++;
      const lx = langsX ? sx * (f.bx - 1.2) : sx * (f.bx + 0.42), lz = langsX ? sz * (f.bz + 0.42) : sz * (f.bz - 1.2), dlx = langsX ? sx : 0, dlz = langsX ? 0 : sz;
      const x = f.x + lx * f.c + lz * f.s, z = f.z - lx * f.s + lz * f.c, rx = dlx * f.c + dlz * f.s, rz = -dlx * f.s + dlz * f.c, y = G.markhojd(x, z);
      if (K.blockerad(x, z, 0.3, y + 0.35, y + 1.7)) continue;
      const c = M.hittaHorn(K, x, y, z, rx, rz, 0.32, inne); if (!c) continue; const nyckel = Math.round(c.hx * 10) + ':' + Math.round(c.hz * 10) + ':' + c.sida; if (sedda.has(nyckel)) continue; sedda.add(nyckel);
      ut.push({ namn: f.namn, sida: c.sida, x0: +x.toFixed(2), z0: +z.toFixed(2), rx: +rx.toFixed(3), rz: +rz.toFixed(3), hx: +c.hx.toFixed(2), hz: +c.hz.toFixed(2), x: +c.x.toFixed(2), z: +c.z.toFixed(2), kvar: +c.kvar.toFixed(2) }); } }
  return { provade: antal, hittade: ut.length, lista: ut }; };

// Telefonens läge: övre hörnet fram grader framåt och vriden runt grader åt samma håll. När telefonen ligger sitter hörnet 65 grader ut åt sidan,
// så det förs fram mest genom att sidan vrids framåt. Hur mycket som är sida och hur mycket som är överkant följer vridningen.
window.telefonen = (fram, runt, sida) => { if (innerWidth > innerHeight) { const a = (65.2 + runt) * Math.PI / 180; G.gyroprov(-fram * Math.sin(a) * sida, -fram * Math.cos(a), runt * sida); } else G.gyroprov(0, -fram, runt * sida); };
window.paus = ms => new Promise(f => setTimeout(f, ms));
// Smyg fram till hörnet h i ställningen st, som i spelet, tills soldaten har stannat själv
window.tillHorn = (h, st = 'sta') => { const P = G.spelare.P; G.hornlage.lamna(); G.handling(st); G.gyroprov(0, 0, 0); G.blick.B.gyro = true; G.stall(h.x0, h.z0, Math.atan2(h.rx, -h.rz), 0); G.stega(st === 'sta' ? 40 : 90, 1 / 60); G.gyroprov(0, 0, 0); G.R.framat(); G.R.sakta(); if (st === 'sta') G.R.sakta(); let n = 0; while (n < (st === 'ligg' ? 6000 : 900) && !(P.horn && P.horn.aktiv)) { G.stega(1, 1 / 60); if (n % 30 === 0) G.gyroprov(0, 0, 0); n++; } G.stega(40, 1 / 60); G.gyroprov(0, 0, 0); return !!(P.horn && P.horn.aktiv); };
// Vrid telefonen i verklig tid: från [fram, runt] till [fram, runt] i farten v (grader per sekund). Spelet stegas lika fort. vid(tid) körs för varje steg.
window.vridTelefon = async (fran, till, v, vid) => { const s = G.spelare.P.horn ? G.spelare.P.horn.sida : 1, L = Math.hypot(till[0] - fran[0], till[1] - fran[1]), T = L / v * 1000, t0 = performance.now(); let gjort = 0; for (;;) { const t = performance.now() - t0, k = Math.min(1, t / T), f = fran[0] + (till[0] - fran[0]) * k, w = fran[1] + (till[1] - fran[1]) * k; telefonen(f, w, s); const n = Math.floor(t / (1000 / 60)); while (gjort < n) { G.stega(1, 1 / 60); gjort++; } if (vid && vid(t)) return true; if (k >= 1) return false; await paus(8); } };
// Stå still med telefonen i läget a en stund
window.hall = async (a, ms, vid) => { const s = G.spelare.P.horn ? G.spelare.P.horn.sida : 1, t0 = performance.now(); let gjort = 0; while (performance.now() - t0 < ms) { telefonen(a[0], a[1], s); const n = Math.floor((performance.now() - t0) / (1000 / 60)); while (gjort < n) { G.stega(1, 1 / 60); gjort++; } if (vid && vid()) return true; await paus(8); } return false; };
// o: fart (grader per sekund), bak och till (grader), skymt = något står i vägen långt in, så längden räknas inte
window.kast = async (o) => { const T = G.vapen.T, P = G.spelare.P, h = P.horn; if (!h || !h.aktiv) return { fel: 'inget hörn' }; T.granater = 4; G.granater.rensa(); T.kast = -1; const fore = G.granater.lista.length; G.gyroprov(0, 0, 0); G.stega(5, 1 / 60); G.handling('granat'); G.stega(60, 1 / 60); G.gyroprov(0, 0, 0); G.handling('eld-ner'); await hall([0, 0], 120);
  let g = null; const kastad = () => { if (!g && G.granater.lista.length > fore) { g = G.granater.lista[G.granater.lista.length - 1]; } return !!g; };
  if (o.bak) { await vridTelefon([0, 0], [-o.bak, -o.bak], o.fart || 450); } const b = o.bak ? [-o.bak, -o.bak] : [0, 0], m = o.till || 14; if (!await vridTelefon(b, [m, m], o.fart, kastad)) await hall([m, m], 900, kastad);
  if (!g) { G.handling('eld-upp'); return { fel: 'inget kast', besked: document.getElementById('besked').textContent }; } const hst = P.halsa, u0 = +h.u.toFixed(2), hand = T.hornArm.vanster ? 'vänster' : 'höger'; const data = (document.getElementById('besked').textContent.match(/\d+/) || [])[0];
  let umax = 0, n = 0; const plats = () => ({ inat: +(-((g.p.x - h.hx) * h.nx + (g.p.z - h.hz) * h.nz)).toFixed(2), utfran: +(((g.p.x - h.hx) * h.tx + (g.p.z - h.hz) * h.tz)).toFixed(2) }); let forst = null; while (n < 60 * 3.3 && G.granater.lista.includes(g)) { G.stega(1, 1 / 60); n++; if (!forst && g.p.y - G.markhojd(g.p.x, g.p.z) < 0.12) forst = plats(); umax = Math.max(umax, h.u); if (n % 20 === 0) telefonen(m, m, h.sida); } const slut = plats(); G.stega(60, 1 / 60); const uKvar = +h.u.toFixed(2); G.gyroprov(0, 0, 0); G.stega(20, 1 / 60); G.gyroprov(0, 0, 0); const fel = !o.skymt && Math.abs(slut.inat - data) > Math.max(0.5, data * 0.15) ? 'FEL längd' : hand !== (h.sida < 0 ? 'vänster' : 'höger') ? 'FEL hand' : P.halsa < hst ? 'FEL skadad' : undefined; return { fel, sagt: data, hand, slar_i: forst, slut, halsa: [hst, P.halsa], uUnder: +umax.toFixed(2), uEfter: uKvar, hornetKvar: !!(P.horn && P.horn.aktiv) }; };

// Ett hörn till höger och ett till vänster av samma sorts hus
window.hornStart = (hus = 'stenhus_oppen') => { const r = allaHorn().lista.filter(h => h.namn.startsWith(hus)); window.HORNEN = { hoger: r.find(h => h.sida === 1), vanster: r.find(h => h.sida === -1) }; G.I.ododlig = false; return { hoger: !!HORNEN.hoger, vanster: !!HORNEN.vanster }; };
// Hörn där det är fritt och plant 26 m längs den andra väggen, så att även långa kast går att mäta: högst två till höger och två till vänster
window.friaHorn = () => { const K = G.varld.K, fria = []; G.I.ododlig = false;
  for (const h of allaHorn().lista) { if (fria.filter(q => q.sida === h.sida).length > 1 || !tillHorn(h)) continue; const c = G.spelare.P.horn, y = G.spelare.P.y;
    if ([[0.4, 1.2], [1.2, 0.5], [2, 1], [3, 0.5], [3.6, 1.5]].some(([ut, upp]) => K.strale(c.hx + c.tx * ut, y + upp, c.hz + c.tz * ut, -c.nx, 0, -c.nz, 27, 'kula'))) continue;
    let m = 0; for (let d = 0; d <= 26; d += 2) m = Math.max(m, Math.abs(G.markhojd(c.hx + c.tx * 2 - c.nx * d, c.hz + c.tz * 2 - c.nz * d) - y)); if (m < 0.8) fria.push({ ...h, lut: +m.toFixed(2) }); }
  window.FRIA = fria; return fria.map(h => [h.namn, h.sida, h.lut]); };
