// Panorama 12 – ljud med Web Audio. Låses upp vid första trycket (krävs på iPhone). Filerna hämtas i förväg och
// avkodas efteråt; saknas en fil används ett enkelt syntetiskt ljud i stället, så att det alltid hörs något.
// Ljud i världen blir svagare, dovare och fördröjda med avståndet (ljudets fart 343 m/s) och hörs åt rätt håll.
import { I } from './installningar.js';
import { GRUPPER, SVANS, SLINGOR, MIX, KARTFILER, valj, dbTillStyrka, avstandsvikt, explosionsvikter, steggrupp, krypgrupp, traffgrupp } from './ljudkarta.js';
import { skapaNyaLjud, NYA_FILER } from './nyaljud.js';

// Två ljud ligger utanför ljudkartan: ett klick och spelarens egen skada. Resten står i ljudkarta.js. Sist kommer "Nya ljud" (nyaljud.js), som är avstängda från början.
export const LJUDFILER = ['klick_brytare', 'skada_egen', ...KARTFILER, ...NYA_FILER];

// Kulor som viner förbi: tre band efter hur nära huvudet kulan går. Längre bort än det sista bandet hörs ingenting.
export const VIN = { granser: [0.8, 2.5, 8], volym: [1.25, 1, 0.5], takt: [1.06, 1, 0.94] };
export const vinband = d => d < VIN.granser[0] ? 0 : d < VIN.granser[1] ? 1 : 2;
export function skapaLjud(laddare) {
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext; let ctx = null, ut = null, eko = null, brus = null, upplast = false, strid = true;
  const ra = {}, buf = {}, lyss = { x: 0, y: 0, z: 0, yaw: 0 }, slingor = {}, forra = {}, matt = { filer: 0, reserv: 0, tysta: 0 };
  function hamta() { for (const n of LJUDFILER) ra[n] = laddare.buffert('ljud/' + n + '.mp3'); }
  function bygg() {
    if (ctx || !AC) return; try { ctx = new AC({ latencyHint: 'interactive' }); } catch (e) { try { ctx = new AC(); } catch (e2) { ctx = null; return; } }
    ut = ctx.createGain(); ut.gain.value = I.volym; const komp = ctx.createDynamicsCompressor(), B = MIX.begransare; komp.threshold.value = B.troskel; if (komp.knee) komp.knee.value = B.kna; komp.ratio.value = B.kvot; komp.attack.value = B.anslag; komp.release.value = B.slapp; ut.connect(komp); komp.connect(ctx.destination);
    // eko utomhus: två fördröjningar som matar tillbaka lite
    eko = ctx.createGain(); eko.gain.value = 1; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500; eko.connect(lp);
    for (const [tid, niva] of [[0.21, 0.32], [0.43, 0.2]]) { const d = ctx.createDelay(1); d.delayTime.value = tid; const g = ctx.createGain(); g.gain.value = niva; lp.connect(d); d.connect(g); g.connect(ut); }
    const n = ctx.sampleRate * 1.5 | 0; brus = ctx.createBuffer(1, n, ctx.sampleRate); const d = brus.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    // Avkoda en fil i taget, i listans ordning: det som hörs först blir klart först, och telefonen slipper en tung stöt.
    let ko = Promise.resolve();
    for (const namn of Object.keys(ra)) ko = ko.then(() => ra[namn]).then(ab => ab && new Promise(klart => {
      const ok = b => { buf[namn] = b; if (upplast) startaSlingor(); klart(); };
      try { const p = ctx.decodeAudioData(ab.slice(0), ok, () => klart()); if (p && p.catch) p.catch(() => klart()); } catch (e) { klart(); /* trasig fil: syntljud används */ }
    })).catch(() => {});
  }
  // Ska anropas direkt i ett tryck.
  function lasUpp() {
    bygg(); if (!ctx) return false;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* äldre iOS */ }
    try { if (ctx.state !== 'running') { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); } const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(ctx.destination); s.start(0); } catch (e) { /* inget ljud */ }
    upplast = true; startaSlingor(); return true;
  }
  // Bakgrunden: vind, fåglar och strid långt borta går runt utan skarv och tonas in när filen är avkodad.
  const mal = namn => SLINGOR[namn].volym * (I.bakgrund ?? 1) * (namn === 'strid' && !strid ? 0 : 1);
  const hall = g => { const t = ctx.currentTime; if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(t); else { const v = g.value; g.cancelScheduledValues(t); g.setValueAtTime(v, t); } };
  function startaSlingor() {
    if (!ctx) return;
    for (const namn of Object.keys(SLINGOR)) {
      const d = SLINGOR[namn], b = buf[d.fil]; if (slingor[namn] || !b) continue;
      const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.loop = true; s.loopStart = d.fran; s.loopEnd = Math.min(d.till, b.duration); g.gain.value = 0; s.connect(g); g.connect(ut);
      try { s.start(0, d.fran + (d.slumpstart ? Math.random() * (d.till - d.fran) * 0.9 : 0)); slingor[namn] = { s, g }; g.gain.setTargetAtTime(mal(namn), ctx.currentTime, 0.8); } catch (e) { /* ingen bakgrund */ }
    }
  }
  function stallSlingor() { if (!ctx) return; for (const namn of Object.keys(slingor)) { const g = slingor[namn].g.gain; hall(g); g.setTargetAtTime(mal(namn), ctx.currentTime, 0.6); } }
  // Fåglarna tystnar vid skott och smällar i närheten och kommer sakta tillbaka. Då märks tystnaden efter striden.
  function tystaFaglar() {
    matt.tysta++; const f = slingor.faglar; if (!f || !ctx) return; const t = ctx.currentTime + MIX.faglarTystnar, g = f.g.gain; hall(g);
    g.linearRampToValueAtTime(0, t); g.setValueAtTime(0, t + MIX.faglarTysta); g.linearRampToValueAtTime(mal('faglar'), t + MIX.faglarTysta + MIX.faglarAter);
  }
  const avstand = pos => Math.hypot(pos.x - lyss.x, (pos.y ?? lyss.y) - lyss.y, pos.z - lyss.z);
  const tid = () => ctx ? ctx.currentTime : 0;
  // Var ljudet ska höras: ger nivå, dovhet, sida och fördröjning utifrån avståndet till lyssnaren.
  function plats(pos, ref) {
    if (!pos) return { niva: 1, lp: 20000, pan: 0, vant: 0, d: 0 };
    const dx = pos.x - lyss.x, dy = (pos.y ?? lyss.y) - lyss.y, dz = pos.z - lyss.z, d = Math.hypot(dx, dy, dz), hoger = dx * Math.cos(lyss.yaw) + dz * Math.sin(lyss.yaw);
    return { niva: ref / (ref + d), lp: Math.max(500, 19000 / (1 + d / 55)), pan: d > 0.4 ? Math.max(-0.85, Math.min(0.85, hoger / d)) : 0, vant: d / 343, d };
  }
  function kedja(kalla, o, p) {
    const g = ctx.createGain(); g.gain.value = (o.volym ?? 1) * p.niva; let sist = kalla;
    if (p.lp < 17000 || o.lp) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = Math.min(p.lp, o.lp || 20000); sist.connect(f); sist = f; }
    sist.connect(g); let ute = g;
    if (p.pan && ctx.createStereoPanner) { const pn = ctx.createStereoPanner(); pn.pan.value = p.pan; g.connect(pn); ute = pn; }
    ute.connect(ut); if (o.eko) { const e = ctx.createGain(); e.gain.value = o.eko; ute.connect(e); e.connect(eko); }
    return g;
  }
  // Spela en fil. o: volym, takt, pos {x,y,z}, ref (avstånd där nivån halveras), eko 0–1, lp, fordrojning, reserv (funktion som spelar syntljud)
  function spela(namn, o = {}) {
    if (!ctx || !upplast) return null; const b = buf[namn]; if (!b) { matt.reserv++; if (o.reserv) o.reserv(o); return null; }
    const p = plats(o.pos, o.ref ?? 14); if (p.niva * (o.volym ?? 1) < 0.004) return null;
    const s = ctx.createBufferSource(); s.buffer = b; s.playbackRate.value = (o.takt ?? 1) * (o.slump ? 1 + (Math.random() - 0.5) * o.slump : 1); kedja(s, o, p);
    try { s.start(tid() + (o.fordrojning || 0) + p.vant, o.fran || 0); } catch (e) { return null; } matt.filer++; return s;
  }
  // Spela ett ljud ur en grupp i ljudkartan: slumpad fil (aldrig samma två gånger i rad), lite olika tonhöjd och styrka varje gång.
  // o som i spela(). volym och takt gångras med gruppens egna.
  function grupp(namn, o = {}) {
    const g = GRUPPER[namn]; if (!g) { if (o.reserv) o.reserv(o); return null; }
    let i = valj(g.filer.length, forra[namn] ?? -1); if (!buf[g.filer[i]]) { const k = g.filer.findIndex(f => buf[f]); if (k >= 0) i = k; } forra[namn] = i;
    const styrka = (o.volym ?? 1) * dbTillStyrka((Math.random() * 2 - 1) * (g.db || 0)), takt = (g.takt || 1) * (o.takt || 1) * (1 + (Math.random() * 2 - 1) * (g.ton || 0));
    const s = spela(g.filer[i], { ref: g.ref, eko: g.eko || 0, ...o, volym: g.volym * styrka, takt });
    if (s && g.svans) spela(SVANS, { pos: o.pos, ref: g.ref, fordrojning: o.fordrojning, volym: g.svans * (o.volym ?? 1) });
    return s;
  }
  // Syntetiskt ljud: brus genom ett filter med snabb avklingning. Används för steg, krypning, klick och som reserv.
  function puff(o = {}) {
    if (!ctx || !upplast) return; const p = plats(o.pos, o.ref ?? 8), t0 = tid() + (o.fordrojning || 0) + p.vant, langd = o.langd ?? 0.12;
    const s = ctx.createBufferSource(); s.buffer = brus; s.playbackRate.value = o.takt ?? 1; const f = ctx.createBiquadFilter(); f.type = o.typ || 'bandpass'; f.frequency.setValueAtTime(o.frekvens ?? 900, t0); if (o.frekvens2) f.frequency.exponentialRampToValueAtTime(o.frekvens2, t0 + langd); f.Q.value = o.q ?? 0.8;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime((o.volym ?? 0.5) * p.niva, t0 + (o.anslag ?? 0.004)); g.gain.exponentialRampToValueAtTime(0.0001, t0 + langd);
    s.connect(f); f.connect(g); let ute = g; if (p.pan && ctx.createStereoPanner) { const pn = ctx.createStereoPanner(); pn.pan.value = p.pan; g.connect(pn); ute = pn; } ute.connect(ut); if (o.eko) { const e = ctx.createGain(); e.gain.value = o.eko; ute.connect(e); e.connect(eko); }
    try { s.start(t0, Math.random() * 1.2); s.stop(t0 + langd + 0.05); } catch (e) { /* tyst */ }
  }
  function ton(frekvens, langd, volym, o = {}) {
    if (!ctx || !upplast) return; const t0 = tid() + (o.fordrojning || 0), os = ctx.createOscillator(), g = ctx.createGain(); os.type = o.form || 'sine'; os.frequency.setValueAtTime(frekvens, t0); if (o.till) os.frequency.exponentialRampToValueAtTime(o.till, t0 + langd);
    g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(volym, t0 + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t0 + langd); os.connect(g); g.connect(ut); if (o.eko) { const e = ctx.createGain(); e.gain.value = o.eko; g.connect(e); e.connect(eko); } try { os.start(t0); os.stop(t0 + langd + 0.05); } catch (e) { /* tyst */ }
  }
  // "Nya ljud" (av från början): kulsprutans skur som en slinga, hylsor efter underlaget och kråkor som lyfter. Se nyaljud.js.
  const nya = skapaNyaLjud({ tid, ctx: () => ctx, buf, plats, kedja, spela, lyss, igang: () => !!ctx && upplast });
  const S = {
    // Ett skott ur vapnets ljudgrupp. Utan plats är det spelarens eget. Med plats hörs det därifrån, och mellan 60 och 150 m
    // tonas det över mot ett fjärran skott. forst = första skottet i en skur från en kulspruta: då läggs den fjärran skuren under.
    skott(namn, pos, forst) {
      const g = GRUPPER[namn] ? namn : 'skott_kar98k', ksp = g === 'skott_mg42';
      if (ksp && nya.skott(pos, forst)) { if (!pos || avstand(pos) < MIX.faglarInom) tystaFaglar(); return; }
      if (!pos) { tystaFaglar(); grupp(g, { reserv: () => puff({ frekvens: 1800, frekvens2: 200, langd: 0.3, volym: 1, typ: 'lowpass', eko: 0.5 }) }); if (!ksp) puff({ frekvens: 140, frekvens2: 50, langd: 0.22, volym: 0.5, typ: 'lowpass' }); return; }
      const d = avstand(pos), v = avstandsvikt(d); if (d < MIX.faglarInom) tystaFaglar();
      if (v.nara > 0.02) grupp(g, { pos, volym: MIX.andras * v.nara, reserv: () => puff({ frekvens: 1800, frekvens2: 200, langd: 0.3, volym: v.nara, typ: 'lowpass', pos, ref: 60, eko: 0.5 }) });
      if (v.fjarran > 0.02 && (!ksp || forst)) grupp(ksp ? 'ksp_fjarran' : 'gevar_fjarran', { pos, volym: v.fjarran });
    },
    // När en skur från en kulspruta tar slut rullar ekot ut en gång.
    skurSlut(pos) { if (nya.slut(pos)) return; spela(SVANS, { pos: pos || null, ref: 70, volym: pos ? 1 : 0.6 }); },
    fjarran(pos) { grupp('explosion_fjarran', { pos, volym: MIX.langtBorta, reserv: () => puff({ frekvens: 300, frekvens2: 50, langd: 1.4, volym: 0.4, typ: 'lowpass', pos, ref: 160 }) }); },
    ping() { ton(2640, 0.55, 0.16, { eko: 0.2 }); ton(4170, 0.4, 0.09); ton(6240, 0.22, 0.045); puff({ frekvens: 5200, langd: 0.05, volym: 0.2, q: 3 }); },
    torrklick() { spela('klick_brytare', { volym: 0.6, reserv: () => puff({ frekvens: 2600, langd: 0.03, volym: 0.4, q: 4 }) }); },
    rattklick() { puff({ frekvens: 3400, langd: 0.022, volym: 0.34, q: 6, anslag: 0.001 }); ton(1900, 0.02, 0.05); },
    // Slutstycket öppnas och stängs strax efter. del = 'stang' ger bara stängningen, som efter en omladdning.
    bult(del) { const reserv = o => puff({ frekvens: 2200, langd: 0.05, volym: 0.5, q: 3, fordrojning: o.fordrojning }); if (del !== 'stang') grupp('bult_oppna', { reserv }); grupp('bult_stang', { fordrojning: del === 'stang' ? 0 : MIX.bultStang, reserv }); },
    mekanik() { spela('slutstycke_stang_b', { volym: 0.4, slump: 0.08, reserv: () => puff({ frekvens: 1900, langd: 0.06, volym: 0.4, q: 3 }) }); },
    fiendeBult(pos) { grupp('bult_oppna', { pos, volym: 1.5 }); grupp('bult_stang', { pos, volym: 1.5, fordrojning: MIX.bultStang }); },
    hylsa() { if (!nya.hylsa()) grupp('hylsa', { fordrojning: 0.35 }); },
    // Kråkor lyfter från pos. Utan "Nya ljud" hörs bara några mjuka vingslag.
    faglarLyfter(pos, antal = 3) { if (!nya.faglarLyfter(pos)) for (let i = 0; i < Math.min(9, antal * 3); i++) puff({ frekvens: 700, frekvens2: 300, langd: 0.07, volym: 0.16, typ: 'lowpass', pos, ref: 14, fordrojning: i * 0.11 + Math.random() * 0.05 }); },
    utrustning(styrka = 1) { grupp('utrustning', { volym: styrka }); },
    steg(underlag, styrka = 1) { grupp(steggrupp(underlag), { volym: styrka, reserv: () => { if (underlag === 'grus') { puff({ frekvens: 2300, frekvens2: 900, langd: 0.11, volym: 0.2 * styrka, q: 0.6 }); puff({ frekvens: 260, langd: 0.07, volym: 0.16 * styrka, typ: 'lowpass' }); } else { puff({ frekvens: 330, frekvens2: 120, langd: 0.1, volym: 0.3 * styrka, typ: 'lowpass' }); puff({ frekvens: 3600, langd: 0.06, volym: 0.035 * styrka, q: 0.5 }); } } }); },
    kryp(underlag, styrka = 1) { grupp(krypgrupp(underlag), { volym: Math.min(1.7, styrka), reserv: () => { puff({ frekvens: underlag === 'grus' ? 1900 : 1100, frekvens2: 500, langd: 0.5, volym: 0.11 * styrka, q: 0.4, anslag: 0.14 }); } }); },
    tyg() { puff({ frekvens: 900, frekvens2: 350, langd: 0.3, volym: 0.16, q: 0.5, anslag: 0.07 }); },
    andas(inn) { puff({ frekvens: inn ? 1500 : 800, frekvens2: inn ? 2400 : 500, langd: inn ? 0.5 : 0.8, volym: 0.07, q: 1.2, anslag: 0.2 }); },
    kast() { puff({ frekvens: 500, frekvens2: 1800, langd: 0.22, volym: 0.2, q: 0.7, anslag: 0.1 }); },
    sprint() { puff({ frekvens: 1100, langd: 0.04, volym: 0.3, q: 2 }); ton(900, 0.06, 0.05); },
    studs(pos, styrka = 1) { puff({ frekvens: 700, langd: 0.07, volym: 0.5 * styrka, q: 1.5, pos, ref: 7 }); ton(1500, 0.05, 0.03 * styrka); },
    // En kula träffar: ljudet väljs efter materialet.
    traff(material, pos) { const m = traffgrupp(material); return grupp(m.grupp, { pos, volym: m.volym ?? 1, takt: m.takt, reserv: () => puff({ frekvens: material === 'metall' ? 3200 : 900, frekvens2: 300, langd: 0.1, volym: 0.5, pos, ref: 22 }) }); },
    // En kula som går förbi. d = hur nära huvudet den gick (meter): ju närmare, desto starkare och ljusare (tre band, se VIN).
    vissla(pos, d = 1.5) { const b = vinband(d), v = VIN.volym[b]; grupp('forbi', { pos, volym: v, takt: VIN.takt[b], reserv: () => { puff({ frekvens: 5200, frekvens2: 1300, langd: 0.16, volym: 0.5 * v, q: 5, pos, ref: 30, anslag: 0.002 }); puff({ frekvens: 2800, langd: 0.012, volym: 0.5 * v, q: 1, pos, ref: 30, anslag: 0.001 }); } }); },
    // En explosion på avståndet d från lyssnaren: tre ljud som tonas över i varandra, och jord som regnar ner efter en nära smäll.
    explosion(pos, d) {
      const v = explosionsvikter(d); if (d < MIX.faglarInom * 2) tystaFaglar();
      if (v.nara > 0.02) { grupp('explosion_nara', { pos, volym: v.nara, reserv: () => puff({ frekvens: 900, frekvens2: 60, langd: 0.9, volym: 1.2 * v.nara, typ: 'lowpass', pos, ref: 40, eko: 0.5 }) }); grupp('jordregn', { pos, volym: v.nara, fordrojning: MIX.jordregn }); }
      if (v.mellan > 0.02) grupp('explosion_mellan', { pos, volym: v.mellan });
      if (v.fjarran > 0.02) grupp('explosion_fjarran', { pos, volym: v.fjarran, reserv: () => puff({ frekvens: 300, frekvens2: 50, langd: 1.4, volym: v.fjarran, typ: 'lowpass', pos, ref: 160 }) });
      if (v.nara > 0.02) puff({ frekvens: 90, frekvens2: 35, langd: 0.7, volym: 0.6 * v.nara, typ: 'lowpass', pos, ref: 90 });
    },
    skadad() { spela('skada_egen', { volym: 0.8, reserv: () => puff({ frekvens: 300, frekvens2: 120, langd: 0.25, volym: 0.7, typ: 'lowpass' }) }); },
    ratt() { ton(880, 0.09, 0.09); ton(1320, 0.16, 0.08, { fordrojning: 0.08 }); },
    knapp() { puff({ frekvens: 2000, langd: 0.02, volym: 0.16, q: 3 }); }
  };
  function lyssnare(x, y, z, yaw) { lyss.x = x; lyss.y = y; lyss.z = z; lyss.yaw = yaw; nya.vakta(); }
  function volym(v) { if (ut) ut.gain.value = v; }
  // Bakgrunden: strid = false stänger av striden långt borta (övningsbanan). Utan värde läses bara inställningen om.
  function bakgrund(o = {}) { if (o.strid !== undefined) strid = !!o.strid; stallSlingor(); }
  function paus(pa) { if (!ctx) return; try { const p = pa ? ctx.suspend() : upplast ? ctx.resume() : null; if (p && p.catch) p.catch(() => {}); } catch (e) { /* inget */ } }
  return { hamta, lasUpp, spela, puff, ton, grupp, S, nya, lyssnare, volym, bakgrund, paus, matt, get igang() { return !!ctx && upplast && ctx.state === 'running'; }, get finns() { return !!AC; }, get laddade() { return Object.keys(buf).length; } };
}
