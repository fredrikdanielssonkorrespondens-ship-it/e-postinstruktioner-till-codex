// Prov av ensamspelets regi (js/ensam.js) mot den riktiga banan Fältet, utan webbläsare.
// Soldaterna här är förenklade (de går, ser och skjuter, men ritas inte). Regin, gångnätet, kollisionen och banan är de riktiga.
// Kör: node tester/ensam.test.mjs
import { readFileSync } from 'node:fs';
const rot = new URL('../', import.meta.url);
const { skapaBanmark } = await import(new URL('js/banmark.js', rot)), { skapaKollision } = await import(new URL('js/kollision.js', rot));
const { nyInriktning, stegaInriktning, egetSkott, lardeAvSkott, riktfel, grundfel } = await import(new URL('js/inriktning.js', rot));
const { skapaGangnat, stegaVag, KROPP, MYNNING } = await import(new URL('js/gangnat.js', rot)), { skapaEnsam, SCENARIER, SVARIGHET, lasEnsamval, ensamlank, forvalEnsam, sparaSpelval, lasSpelval } = await import(new URL('js/ensam.js', rot));
const las = n => JSON.parse(readFileSync(new URL('banor/falt/' + n, rot), 'utf8')), bana = las('falt_bana.json'), kol = las('falt_kollision.json'), mark = skapaBanmark({ hojdnat: las('falt_hojd.json'), ytor: las('falt_ytor.json') });
const K = skapaKollision({ hojd: mark.hojd }); for (const l of kol.lador) K.laggLada(l); for (const c of kol.cylindrar) K.laggCylinder(c); for (const l of kol.veteLador || []) K.laggLada(l);
const nat = skapaGangnat({ K, hojd: mark.hojd, grans: bana.bana }); { const t = performance.now(); nat.forbered(); console.log(`  alla förbindelser i gångnätet räknades ut på ${(performance.now() - t).toFixed(0)} ms`); }
let fel = 0, antal = 0; const ok = (v, text, mer = '') => { antal++; if (!v) { fel++; console.log('FEL:', text, mer); } };
const frö = n => { let s = n >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const OGA = { sta: 1.6, kna: 1.08, ligg: 0.34 }, SYNS = { sta: 1.45, kna: 0.92, ligg: 0.25 }, FART = { spring: 4.3, ga: 1.3, huka: 1.0 };

// ---------- förenklade soldater med samma yta mot regin som js/soldat.js ----------
function falska(P, slump) {
  let lista = [], tur = 0; const S = { traff: 1, upptackt: 1, takt: 1, inrikt: 1 }, stat = { skott: 0, traffar: 0, iHinder: 0, fast: 0, varning: 0, skymda: 0 }, gauss = () => (slump() + slump() + slump() + slump() - 2) * 0.87;
  const vek = () => ({ x: 0, y: 0, z: 0, set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } });
  function larma(s, pos) { if (!s.lever) return; if (!s.larm) { s.larm = true; s.nastaSkott = 0.9 + slump() * 0.8; s.osedd = 0; } if (pos) s.sedd.set(pos.x, pos.y, pos.z); s.upptackt = 1; }
  function stallUpp(defs) { lista = defs.map((d, i) => ({ i, def: d, x: d.x, z: d.z, y: mark.hojd(d.x, d.z), riktning: d.riktning, stallning: d.stallning || 'sta', lever: true, synlig: true, ensam: true, larm: false, vaksam: 0, serNu: false, upptackt: 0, osedd: 0, sedd: vek(), nastaSkott: 0, skott: 0, beskjuten: 0, order: null, framme: false, fast: false, eldForbud: false, hallLarm: false, rorSig: false, ai: null, inr: nyInriktning(), skymd: 0 })); return lista.slice(); }
  function uppdatera(dt) {
    tur -= dt; const fart = Math.hypot(P.x - (P.fx ?? P.x), P.z - (P.fz ?? P.z)) / dt, pst = P.oga > 1.3 ? 'sta' : P.oga > 0.7 ? 'kna' : 'ligg'; P.fx = P.x; P.fz = P.z;
    for (const s of lista) { if (!s.lever) continue; s.rorSig = false;
      if (s.order) { const satt = s.order.satt, r = stegaVag(s, s.order, FART[satt] || 1.3, dt, K, mark.hojd); if (r === 'gar') { s.rorSig = true; s.stallning = satt === 'huka' ? 'kna' : 'sta'; } else { s.order = null; if (r === 'framme') s.framme = true; else { s.fast = true; stat.fast++; } } }
      if (K.blockerad(s.x, s.z, 0.2, s.y + K.STEG_UPP + 0.05, s.y + KROPP, 'ga')) stat.iHinder++;
      const d = Math.hypot(P.x - s.x, P.z - s.z), ser = P.lever && d < 200 && K.fritt(s.x, s.y + OGA[s.stallning], s.z, P.x, P.y + Math.max(0.22, P.oga - 0.1), P.z, 'sikt'); s.serNu = ser;
      if (ser) { if (s.larm) s.sedd.set(P.x, P.y, P.z); else { s.upptackt += dt * 0.5 * S.upptackt; if (s.upptackt >= 1) larma(s, P); } s.osedd = 0; } else s.osedd += dt;
      if (s.vaksam > 0) s.vaksam -= dt;
      if (s.larm) stegaInriktning(s.inr, dt, { ser: ser && P.lever, osedd: s.osedd, egetSkydd: !!s.eldForbud, x: P.x, z: P.z, avstand: d, fart, stallning: pst, takt: S.inrikt }); else s.inr.v = 0;
      if (s.larm && (s.nastaSkott -= dt) <= 0 && tur <= 0 && ser && !s.rorSig && !s.eldForbud) {
        // skottet går som i spelet: från mynningen, med den dolda regeln (inriktning.js) och samma spridning och träffyta
        const m = MYNNING[s.stallning], f = Math.min(m[1], d * 0.5), mx = s.x + (P.x - s.x) / d * f, mz = s.z + (P.z - s.z) / d * f, my = s.y + m[0], ty = P.y + P.oga * 0.62, L = Math.hypot(P.x - mx, ty - my, P.z - mz);
        if (K.strale(mx, my, mz, (P.x - mx) / L, (ty - my) / L, (P.z - mz) / L, Math.min(2.5, L - 0.5), 'kula')) { s.skymd++; stat.skymda++; s.nastaSkott = 0.5; continue; }
        s.skott++; stat.skott++; tur = 1.6 * S.takt; s.nastaSkott = (1.55 + slump()) * S.takt;
        const rf = riktfel(s.inr, { avstand: L }, slump), fl = grundfel({ fart, traff: S.traff }) * (rf.varning ? 0.35 : rf.faktor); lardeAvSkott(s.inr);
        if (rf.varning) { stat.varning++; continue; }
        const sida = gauss() * fl * 2 * L, hojd = P.oga * 0.62 + gauss() * fl * 1.4 * L, dd = Math.hypot(sida, Math.max(0, 0.1 - hojd, hojd - (P.oga + 0.08)));
        if (dd < (P.oga < 0.6 ? 0.3 : 0.27) && P.lever && K.fritt(mx, my, mz, P.x, ty, P.z, 'kula')) { stat.traffar++; P.halsa -= 22 + slump() * 12; P.traffT = 0; if (P.halsa <= 0) P.lever = false; } }
    }
    P.traffT = (P.traffT || 0) + dt; if (P.lever && P.halsa < 100 && P.traffT > 5) P.halsa = Math.min(100, P.halsa + dt * 9);       // spelaren hämtar sig, som i spelet
  }
  return { stallUpp, uppdatera, larma, sattSvarighet(o) { Object.assign(S, o); }, hordSkott(x, z) { for (const s of lista) if (s.lever && Math.hypot(s.x - x, s.z - z) < 240) { if (s.larm && s.serNu) egetSkott(s.inr); s.vaksam = 10; if (!s.larm) s.sedd.set(x, mark.hojd(x, z), z); s.upptackt = Math.max(s.upptackt, 0.45); } }, get lista() { return lista; }, stat, S };
}
// Spelar en omgång. skytt: hur ofta spelaren träffar en soldat han ser (0 = skjuter aldrig).
function spela(namn, niva, { frö: f = 1, skytt = 0, tid = 420, flytta = null, jagar = false } = {}) {
  const slump = frö(f), P = { x: 0, z: 0, y: 0, oga: 1.6, lever: true, halsa: 100, fartNu: 0 }, sold = falska(P, slump), handelser = [];
  const E = skapaEnsam({ soldater: sold, spelare: { P }, nat, K, hojd: mark.hojd, start: bana.start, vid: (typ, d) => handelser.push([typ, d.tid]), slump });
  if (!E.starta(namn, niva)) return null; P.x = P.bas.x; P.z = P.bas.z; P.y = mark.hojd(P.x, P.z);
  const dt = 1 / 30, logg = { lagen: new Set(), langstGar: 0, narmast: 1e9, forstSkott: -1, msMax: 0, ryck: 0, uppe: 0, start: sold.lista.map(s => [s.x, s.z]), doldaVidStart: 0, blandat: new Set() }; let skottT = 3, t = 0;
  for (const s of sold.lista) { const h = mark.hojd(s.x, s.z); if (!K.fritt(P.x, P.y + 1.6, P.z, s.x, h + SYNS[s.stallning], s.z, 'sikt')) logg.doldaVidStart++; s.gar = 0; }
  while (t < tid && E.lage().fas === 'spel') {
    t += dt; if (flytta) flytta(P, t);
    if (jagar && P.lever && t > 6) {      // spelaren letar upp närmaste soldat: går längs gångvägen dit, och står still när han ser någon
      if (!P.jakt || (P.jaktT -= dt) <= 0) { const n = sold.lista.filter(s => s.lever).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0]; P.jakt = n ? { vag: nat.vag(P.x, P.z, n.x, n.z, { max: 20000 }) || [], i: 0 } : null; P.jaktT = 6; }
      const ser = sold.lista.some(s => s.lever && Math.hypot(s.x - P.x, s.z - P.z) < 160 && K.fritt(P.x, P.y + P.oga, P.z, s.x, s.y + SYNS[s.stallning], s.z, 'sikt')); P.fartNu = 0;
      if (P.jakt && !ser) { const fore = [P.x, P.z]; stegaVag(P, P.jakt, 2.2, dt, K, mark.hojd); P.fartNu = Math.hypot(P.x - fore[0], P.z - fore[1]) / dt; }
    }
    P.y = mark.hojd(P.x, P.z);
    const t0 = performance.now(); sold.uppdatera(dt); E.uppdatera(dt); logg.msMax = Math.max(logg.msMax, performance.now() - t0);
    for (const s of sold.lista) { if (!s.lever) continue; logg.lagen.add(s.ai.lage); s.gar = s.ai.lage === 'gar' ? s.gar + dt : 0; logg.langstGar = Math.max(logg.langstGar, s.gar); logg.narmast = Math.min(logg.narmast, Math.hypot(s.x - P.x, s.z - P.z)); if (s.ai.lage === 'uppe') logg.uppe += dt; if (s.rorSig) logg.blandat.add(s.ai.lag); }
    if (sold.stat.skott && logg.forstSkott < 0) logg.forstSkott = t;
    if (skytt > 0 && P.lever && (skottT -= dt) <= 0) {       // spelaren skjuter på den närmaste soldat han ser
      const sedda = sold.lista.filter(s => s.lever && K.fritt(P.x, P.y + P.oga, P.z, s.x, s.y + SYNS[s.stallning], s.z, 'sikt') && K.fritt(P.x, P.y + P.oga, P.z, s.x, s.y + SYNS[s.stallning], s.z, 'kula')).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z));
      // (träffar sämre på långt håll och på den som springer, som en människa)
      if (sedda.length) { skottT = 2.2; const s = sedda[0], d = Math.hypot(s.x - P.x, s.z - P.z); sold.hordSkott(P.x, P.z); E.hordSkott(); if (slump() < skytt * Math.min(1, 45 / d) * (s.rorSig ? 0.5 : 1)) s.lever = false; else s.beskjuten++; } else skottT = 0.3;
    }
  }
  // ENSAM_LAGE=1 skriver ut var soldaterna står och vad de gör när en omgång tar slut utan vinnare (för felsökning)
  if (process.env.ENSAM_LAGE && !E.lage().slut) console.log(`    utan slut (${namn}, ${niva}, frö ${f}): spelare (${P.x.toFixed(0)},${P.z.toFixed(0)}) hälsa ${P.halsa.toFixed(0)} | ${JSON.stringify({ ryck: E.L.ryck, storm: E.L.storm, byten: E.L.byten, utanSkydd: E.L.utanSkydd, skymda: E.L.skymda, skott: sold.stat.skott, varning: sold.stat.varning, traffar: sold.stat.traffar })}\n      ` + sold.lista.filter(s => s.lever).map(s => `${s.ai.lage}/${s.stallning} (${s.x.toFixed(0)},${s.z.toFixed(0)}) ${Math.hypot(s.x - P.x, s.z - P.z).toFixed(0)} m ser ${s.serNu ? 1 : 0} skott ${s.skott} skymd ${s.skymd} utan ${s.ai.uppeUtan} eld ${s.ai.skydd ? (s.ai.skydd.eld ? s.ai.skydd.eld.st : 'ingen') : 'inget skydd'}${s.ai.skydd && s.ai.skydd.oppen ? ' öppen' : ''}`).join('\n      '));
  return { E, sold, P, handelser, logg, t, lage: E.lage() };
}

// ---------- uppvärmningen ----------
{ const r = spela('uppvarmning', 'normal', { tid: 30 }); ok(r.lage.antal === 3 && r.lage.kvar === 3, 'uppvärmningen har tre soldater', JSON.stringify(r.lage));
  ok(r.logg.start.every(p => nat.fri(p[0], p[1])), 'alla står där det går att stå'); ok(r.logg.start.every((p, i) => r.logg.start.every((q, j) => i === j || Math.hypot(p[0] - q[0], p[1] - q[1]) >= 20)), 'och inte intill varandra', JSON.stringify(r.logg.start));
  ok(r.logg.start.every(p => Math.hypot(p[0] - r.P.bas.x, p[1] - r.P.bas.z) > 40), 'ingen står nära spelarens start');
  ok(r.sold.lista.every(s => s.ai.lage === 'vakt') && r.sold.stat.skott === 0, 'så länge spelaren är utom synhåll och tyst står de kvar på sina poster och skjuter inte', [...r.logg.lagen].join()); }
{ // spelaren skjuter ett skott i luften: de hör det och tar skydd
  const slump = frö(5), P = { x: 0, z: 0, y: 0, oga: 1.6, lever: true, halsa: 100 }, sold = falska(P, slump), E = skapaEnsam({ soldater: sold, spelare: { P }, nat, K, hojd: mark.hojd, start: bana.start, slump });
  E.starta('uppvarmning', 'normal'); P.x = P.bas.x; P.z = P.bas.z; P.y = mark.hojd(P.x, P.z); const fore = sold.lista.map(s => [s.x, s.z]);
  for (let i = 0; i < 60; i++) { sold.uppdatera(1 / 30); E.uppdatera(1 / 30); } sold.hordSkott(P.x, P.z); E.hordSkott();
  let reagerat = -1; for (let i = 0; i < 30 * 25; i++) { sold.uppdatera(1 / 30); E.uppdatera(1 / 30); if (reagerat < 0 && sold.lista.every(s => s.ai.lage !== 'vakt')) reagerat = i / 30; }
  ok(reagerat >= 0 && reagerat < 3, 'ett skott långt bort: alla tre reagerar inom tre sekunder', reagerat.toFixed(1) + ' s');
  const iSkydd = sold.lista.filter(s => s.ai.skydd && Math.hypot(s.x - s.ai.skydd.x, s.z - s.ai.skydd.z) < 3).length; ok(iSkydd >= 2, 'och tar skydd', `${iSkydd} av 3 i skydd efter 25 s: ${sold.lista.map(s => s.ai.lage + (s.ai.skydd ? '' : ' (inget skydd)')).join(', ')}`);
  const doldaNu = sold.lista.filter(s => s.ai.lage === 'nere' && s.ai.skydd && !K.fritt(P.x, P.y + 1.5, P.z, s.x, s.y + (s.ai.skydd.lag === 'ligg' ? 0.3 : 1.0), s.z, 'kula')).length, nere = sold.lista.filter(s => s.ai.lage === 'nere' && s.ai.skydd).length;
  ok(doldaNu >= nere - 1, 'den som sitter i skydd är dold från hållet där skottet hördes (skottet hörs på åtta meter när)', `${doldaNu} av ${nere}`); }
{ let vunna = 0, forlorade = 0, oavgjort = 0, fast = 0, iHinder = 0, sok = 0, tid = 0, ms = 0;
  for (let f = 1; f <= 6; f++) { const r = spela('uppvarmning', 'normal', { frö: f, skytt: 0.45, tid: 600, jagar: true });
    if (r.lage.slut === 'vunnet') vunna++; else if (r.lage.slut === 'forlorat') forlorade++; else oavgjort++; fast += r.sold.stat.fast; iHinder += r.sold.stat.iHinder; sok += r.E.L.sok; tid += r.t; ms = Math.max(ms, r.logg.msMax); }
  ok(vunna + forlorade >= 5, 'sex omgångar där spelaren letar upp soldaterna och skjuter: nästan alla får ett slut', `${vunna} vunna, ${forlorade} förlorade, ${oavgjort} utan slut`);
  ok(vunna >= 1, 'uppvärmningen går att vinna', `${vunna} av 6`);
  ok(iHinder === 0, 'ingen soldat står någonsin i ett hinder', iHinder + ' bildrutor'); ok(fast <= 3, 'och nästan ingen fastnar', fast + ' gånger');
  console.log(`  uppvärmning: ${vunna} vunna, ${forlorade} förlorade, ${oavgjort} utan slut | ${(sok / tid).toFixed(2)} skyddssökningar per sekund | längsta bildrutan ${ms.toFixed(1)} ms`); }

// ---------- anfallet ----------
for (const niva of ['latt', 'normal', 'svar']) { const r = spela('anfall', niva, { tid: 2 }), n = 6 + SVARIGHET[niva].extra;
  ok(r.lage.antal === n, `anfallet på ${SVARIGHET[niva].namn.toLowerCase()} har ${n} soldater`, String(r.lage.antal));
  ok(r.logg.start.every(p => nat.fri(p[0], p[1])) && r.logg.start.every((p, i) => r.logg.start.every((q, j) => i === j || Math.hypot(p[0] - q[0], p[1] - q[1]) >= 2.4)), 'de står på fria platser, inte i varandra');
  ok(r.logg.doldaVidStart >= n - 1, 'och syns inte från spelarens start när omgången börjar', `${r.logg.doldaVidStart} av ${n}`);
  const v = r.sold.lista.filter(s => s.x < -8).length, o = r.sold.lista.filter(s => s.x > 2).length; ok(v >= 2 && o >= 2, 'i två grupper, en på var sida om vägen', `${v} väster, ${o} öster`); }
{ // spelaren står still i byn och skjuter inte: anfallet ska komma fram
  const r = spela('anfall', 'normal', { frö: 3, tid: 400 }), L = r.E.L;
  ok(r.logg.narmast < 60, 'spelaren står still: anfallet kommer fram till byn', `närmast ${r.logg.narmast.toFixed(0)} m efter ${r.t.toFixed(0)} s`);
  ok(L.ryck >= 6, 'grupperna rycker fram i flera omgångar', L.ryck + ' ryck'); ok(r.logg.blandat.size >= 2, 'båda grupperna rör sig', [...r.logg.blandat].join());
  ok(r.logg.langstGar < 16, 'ingen springer längre än en kort stund åt gången (ingen fastnar på väg)', r.logg.langstGar.toFixed(1) + ' s');
  ok(r.sold.stat.iHinder === 0, 'ingen står i ett hinder', String(r.sold.stat.iHinder)); ok(r.sold.stat.fast <= 4, 'nästan ingen fastnar', String(r.sold.stat.fast));
  ok(r.logg.forstSkott > 0, 'de skjuter när de ser spelaren', `första skottet efter ${r.logg.forstSkott.toFixed(0)} s, ${r.sold.stat.skott} skott, ${r.sold.stat.traffar} träffar`);
  ok(r.lage.slut === 'forlorat', 'den som står still och inte skjuter förlorar till slut', `${r.lage.slut} efter ${r.t.toFixed(0)} s`);
  ok(r.logg.msMax < 30, 'regin tar några millisekunder som mest per bildruta', r.logg.msMax.toFixed(1) + ' ms');
  console.log(`  anfall utan motstånd: närmast ${r.logg.narmast.toFixed(0)} m, ${L.ryck} ryck, första skottet efter ${r.logg.forstSkott.toFixed(0)} s, slut ${r.lage.slut} efter ${r.t.toFixed(0)} s, ${(L.sok / r.t).toFixed(2)} sökningar/s, längsta bildruta ${r.logg.msMax.toFixed(1)} ms`); }
{ // två soldater i samma ryck springer aldrig samtidigt med den andra gruppen
  const slump = frö(9), P = { x: 0, z: 0, y: 0, oga: 1.6, lever: true, halsa: 1e9 }, sold = falska(P, slump), E = skapaEnsam({ soldater: sold, spelare: { P }, nat, K, hojd: mark.hojd, start: bana.start, slump });
  E.starta('anfall', 'normal'); P.x = P.bas.x; P.z = P.bas.z; P.y = mark.hojd(P.x, P.z); let bada = 0, nagon = 0;
  for (let i = 0; i < 30 * 150; i++) { sold.uppdatera(1 / 30); E.uppdatera(1 / 30); if (sold.lista.some(s => Math.hypot(s.x - P.x, s.z - P.z) < 45)) break; const g = new Set(sold.lista.filter(s => s.lever && s.ai.lage === 'gar').map(s => s.ai.lag)); if (g.size) nagon++; if (g.size > 1) bada++; }
  ok(nagon > 300 && bada / nagon < 0.12, 'på vägen fram turas grupperna om: nästan aldrig springer båda samtidigt', `${(100 * bada / nagon).toFixed(0)} % av tiden`); }
{ let vunna = 0, forlorade = 0, oavgjort = 0, iHinder = 0, fast = 0; const tider = [];
  for (let f = 1; f <= 6; f++) { const r = spela('anfall', 'normal', { frö: f, skytt: 0.6, tid: 600 }); if (r.lage.slut === 'vunnet') vunna++; else if (r.lage.slut === 'forlorat') forlorade++; else oavgjort++; iHinder += r.sold.stat.iHinder; fast += r.sold.stat.fast; tider.push(r.t.toFixed(0)); }
  ok(oavgjort === 0, 'sex omgångar där spelaren skjuter från byn: alla får ett slut inom tio minuter', `${vunna} vunna, ${forlorade} förlorade, ${oavgjort} utan slut (${tider.join(', ')} s)`);
  ok(iHinder === 0 && fast <= 8, 'ingen i hinder, nästan ingen fast', `${iHinder}, ${fast}`);
  console.log(`  anfall mot en spelare som skjuter: ${vunna} vunna, ${forlorade} förlorade, ${oavgjort} utan slut | tider ${tider.join(', ')} s`); }
{ // svårigheten märks: samma spelare (står i byn, träffar vartannat skott) klarar sig bäst på lätt och sämst på svår
{ const vunna = {}; for (const niva of ['latt', 'normal', 'svar']) { vunna[niva] = 0; for (let f = 1; f <= 12; f++) { const r = spela('anfall', niva, { frö: 20 + f, skytt: 0.6, tid: 600 }); if (r.lage.slut === 'vunnet') vunna[niva]++; } }
  ok(vunna.latt >= 6, 'på lätt vinner en spelare som står kvar i byn och skjuter hyggligt minst varannan omgång', `${vunna.latt} av 12`);
  // (normal och svår skiljer sig mest på långt håll och i antal. Den här spelaren står inne bland husen, där avstånden är korta, så de två hamnar nära varandra.)
  ok(vunna.latt > vunna.normal && vunna.latt > vunna.svar, 'normal och svår är tydligt svårare än lätt', JSON.stringify(vunna));
  console.log('  anfall, vunna av 12 för en spelare som står still i byn:', JSON.stringify(vunna)); }
// den som blir beskjuten när han står uppe går ner
  const slump = frö(2), P = { x: 0, z: 0, y: 0, oga: 1.6, lever: true, halsa: 1e9 }, sold = falska(P, slump), E = skapaEnsam({ soldater: sold, spelare: { P }, nat, K, hojd: mark.hojd, start: bana.start, slump });
  E.starta('anfall', 'normal'); P.x = P.bas.x; P.z = P.bas.z; P.y = mark.hojd(P.x, P.z); let provade = 0, ner = 0;
  for (let i = 0; i < 30 * 200 && provade < 5; i++) { sold.uppdatera(1 / 30); E.uppdatera(1 / 30); const s = sold.lista.find(q => q.lever && q.ai.lage === 'uppe' && !q.testad); if (s) { s.testad = true; provade++; s.beskjuten++; sold.uppdatera(1 / 30); E.uppdatera(1 / 30); if (s.ai.lage !== 'uppe' && s.eldForbud && s.ai.nedtryckt > 1) ner++; } }
  ok(provade >= 3 && ner === provade, 'en kula nära den som står uppe: han går genast ner och stannar nere en stund', `${ner} av ${provade}`); }

// ---------- förvalet på startsidan: Spela ensam, eller det som valdes senast ----------
{ const plats = (search, hash) => ({ origin: 'https://exempel.test', pathname: '/spel/', search, hash }), N = 'n-ABCDEFGHabcdefgh1234';
  const minne = () => { const m = new Map(); return { getItem: n => m.has(n) ? m.get(n) : null, setItem: (n, v) => { m.set(n, String(v)); }, m }; };
  let L = minne(); const forsta = forvalEnsam(plats('', '#' + N), L);
  ok(forsta === 'https://exempel.test/spel/#' + N + '&bana=falt&ensam=uppvarmning', 'första besöket: Spela ensam är förvalt, med första uppdraget på sin bana och nyckeln kvar först', forsta);
  { const u = new URL(forsta), v = lasEnsamval({ search: u.search, hash: u.hash }); ok(v && v.scenario === 'uppvarmning' && v.niva === 'normal', 'och den adressen läses som uppvärmning på normal', JSON.stringify(v)); }
  ok(forvalEnsam(plats('?prov&nat=1&vag=lokal', ''), L) === 'https://exempel.test/spel/?prov&nat=1&vag=lokal#bana=falt&ensam=uppvarmning', 'det som står efter ? står kvar');
  ok(forvalEnsam(plats('', '#' + N + '&rum=abc123defg'), L) === null && forvalEnsam(plats('', '#' + N + '&rum=abc123defg&gast=1'), L) === null, 'en inbjudan (rum i länken) blir aldrig ensamspel');
  ok(forvalEnsam(plats('', '#' + N + '&bana=falt&ensam=anfall&niva=svar'), L) === null && forvalEnsam(plats('?ensam=nej', '#' + N), L) === null, 'står valet redan i länken ändras ingenting (ensam=nej betyder duell)');
  ok(forvalEnsam(plats('', '#' + N + '&bana=by'), L) === 'https://exempel.test/spel/#' + N + '&bana=falt&ensam=uppvarmning', 'en bana i länken byts mot uppdragets bana');
  sparaSpelval({ scenario: 'anfall', niva: 'svar' }, L); ok(forvalEnsam(plats('', '#' + N), L) === 'https://exempel.test/spel/#' + N + '&bana=falt&ensam=anfall&niva=svar', 'det senaste valet kommer tillbaka: anfall på svår', forvalEnsam(plats('', '#' + N), L));
  sparaSpelval(null, L); ok(forvalEnsam(plats('', '#' + N), L) === null && forvalEnsam(plats('', '#' + N + '&bana=falt'), L) === null, 'den som senast valde duellen får duellen');
  { const v = lasSpelval(L); ok(v && v.lage === 'duell' && v.scenario === 'anfall' && v.niva === 'svar', 'men uppdraget som spelades senast finns kvar, till nästa gång man väljer Spela ensam', JSON.stringify(v)); }
  ok(lasSpelval(minne()) === null, 'inget sparat ger inget val');
  sparaSpelval({ scenario: 'uppvarmning', niva: 'latt' }, L); ok(/ensam=uppvarmning&niva=latt$/.test(forvalEnsam(plats('', '#' + N), L)), 'och ensam igen efter nästa val');
  L = minne(); L.m.set('panorama12:spelval', '{"lage":"ensam","scenario":"__proto__","niva":"constructor"}'); ok(forvalEnsam(plats('', '#' + N), L) === forsta, 'ett sparat val som inte finns ger förvalet');
  L.m.set('panorama12:spelval', 'inte json'); ok(forvalEnsam(plats('', '#' + N), L) === forsta, 'trasigt sparat val ger förvalet');
  const stangd = { getItem() { throw new Error('avstängd'); }, setItem() { throw new Error('avstängd'); } }; let kast = false; try { sparaSpelval({ scenario: 'anfall', niva: 'normal' }, stangd); } catch (e) { kast = true; }
  ok(!kast && forvalEnsam(plats('', '#' + N), stangd) === forsta, 'med lagringen avstängd fungerar sidan ändå, med förvalet');
  ok(!/panorama12:spelval/.test(forsta) && !JSON.stringify([...L.m]).includes(N), 'nyckeln sparas aldrig bland valen'); }

console.log(fel ? `ENSAM: ${fel} FEL av ${antal}` : `ENSAM: alla ${antal} prov godkända`); process.exit(fel ? 1 : 0);
