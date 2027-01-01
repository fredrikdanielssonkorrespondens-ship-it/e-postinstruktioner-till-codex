// Panorama 12 – ljud med Web Audio. Låses upp vid första trycket (krävs på iPhone). Filerna hämtas i förväg och
// avkodas efteråt; saknas en fil används ett enkelt syntetiskt ljud i stället, så att det alltid hörs något.
// Ljud i världen blir svagare, dovare och fördröjda med avståndet (ljudets fart 343 m/s) och hörs åt rätt håll.
import { I } from './installningar.js';
import { skapaRumsklang, RUMFILER } from './rumsklang.js';
import { SVANS, MIX, ROP, KARTFILER, HALVTAKT, KOMPISSTEG, LADDLJUD, SKUR, MULLER, djurFor, INNE, yta, slingorFor, grupperFor, banfiler, utanFor, valj, dbTillStyrka, avstandsvikt, explosionsvikter, steggrupp, krypgrupp, traffgrupp, TRAFFTAK, STUDS, VETESTEG } from './ljudkarta.js';

// Två ljud ligger utanför ljudkartan: ett klick och spelarens egen skada. Resten står i ljudkarta.js.
export const LJUDFILER = ['klick_brytare', 'skada_egen', ...RUMFILER, ...KARTFILER];

// Kulor som viner förbi: tre band efter hur nära huvudet kulan går. Längre bort än det sista bandet hörs ingenting.
// Den närmaste spelas alltid. I de andra banden glesas det ut: minst så många sekunder emellan, och aldrig strax efter en riktigt nära.
export const VIN = { granser: [0.8, 2.5, 8], volym: [1.5, 0.75, 0.35], takt: [1.06, 1, 0.94], minst: [0, 0.12, 0.3], efterNara: 0.1 };
// Hur starkt en kula hörs när den går förbi på d meters avstånd: mjukt, så att man hör att de kommer närmare. 1 = som inspelningen i sitt band.
export const vinstyrka = d => Math.max(0.3, Math.min(1.9, 1.9 - 0.62 * Math.log2(1 + Math.max(0, d))));
export const vinband = d => d < VIN.granser[0] ? 0 : d < VIN.granser[1] ? 1 : 2;
// De långa bakgrunderna ligger i stereo i filerna. I minnet räcker en kanal, alltså halva storleken. Låter sidorna nästan lika (fåglarna och
// striden långt borta) läggs de ihop. Är de olika (vinden) spelas den ena två gånger samtidigt, en i varje öra och förskjutna en halv slinga,
// så att bredden är kvar. Styrkan räknas om, så att det låter lika starkt som förut. lika = så lika sidorna måste vara för att läggas ihop (0–1).
export const ENKANAL = { lika: 0.6, prov: 5 };
export function enKanal(ctx, b) {
  if (!(b.numberOfChannels > 1)) return { b, bred: false };
  const v = b.getChannelData(0), h = b.getChannelData(1), n = b.length; let vv = 0, hh = 0, vh = 0; for (let i = 0; i < n; i += ENKANAL.prov) { vv += v[i] * v[i]; hh += h[i] * h[i]; vh += v[i] * h[i]; }
  const bred = vh < ENKANAL.lika * Math.sqrt(vv * hh), ihop = bred ? vv : (vv + hh + 2 * vh) / 4, k = ihop > 0 ? Math.sqrt((vv + hh) / 2 / ihop) : 1, ut = ctx.createBuffer(1, n, b.sampleRate), u = ut.getChannelData(0);
  if (bred) for (let i = 0; i < n; i++) u[i] = v[i] * k; else for (let i = 0; i < n; i++) u[i] = (v[i] + h[i]) * k / 2;
  return { b: ut, bred };
}
// bana: namnet på banan som spelas. Har den egna ljud (BANLJUD i ljudkarta.js) hämtas de ur banans mapp.
export function skapaLjud(laddare, { bana = '' } = {}) {
  const GRUPPER = grupperFor(bana), SLINGOR = slingorFor(bana);
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext; let ctx = null, ut = null, allt = null, andra = null, eko = null, rum = null, kst = null, brus = null, varld = null, dov = null, knappar = null, andan = null, egenSkur = null, iMeny = false, vaken = true, mark = null, upplast = false, strid = true;
  const ra = {}, buf = {}, lyss = { x: 0, y: 0, z: 0, yaw: 0 }, slingor = {}, forra = {}, senast = {}, vin = [-9, -9, -9], langt = [], bas = f => f.replace(/_\d+$/, ''); let ropT = -9; const matt = { filer: 0, reserv: 0, tysta: 0 }; let vredT = -9, laddT = -9, stotT = -9, vilarT = -9, flasT = -99; const skurar = [], breda = new Set(), slingfiler = new Set(Object.values(SLINGOR).map(s => s.fil));
  function hamta() {
    const bort = utanFor(bana), egna = banfiler(bana), forst = egna.length ? laddare.bana(bana) : null; for (const n of LJUDFILER) if (!bort.includes(n)) ra[n] = laddare.buffert('ljud/' + n + '.mp3');
    for (const n of egna) ra[n] = forst.then(() => laddare.buffert('banor/' + bana + '/ljud/' + n + '.mp3'), () => null);
  }
  function bygg() {
    if (ctx || !AC) return; try { ctx = new AC({ latencyHint: 'interactive' }); } catch (e) { try { ctx = new AC(); } catch (e2) { ctx = null; return; } }
    ut = ctx.createGain(); ut.gain.value = I.volym; const komp = ctx.createDynamicsCompressor(), B = MIX.begransare; komp.threshold.value = B.troskel; if (komp.knee) komp.knee.value = B.kna; komp.ratio.value = B.kvot; komp.attack.value = B.anslag; komp.release.value = B.slapp; const efter = ctx.createGain(); efter.gain.value = MIX.ut; komp.connect(efter); efter.connect(ctx.destination);
    // världen: allt i spelet. Den tonas ner bakom menyn och blir dov när man har fallit. Knapparna går bredvid, så att de hörs i menyn.
    varld = ctx.createGain(); varld.gain.value = 1; dov = ctx.createBiquadFilter(); dov.type = 'lowpass'; dov.frequency.value = 20000; ut.connect(dov); dov.connect(varld); varld.connect(komp); knappar = ctx.createGain(); knappar.gain.value = I.volym; knappar.connect(efter);
    // tre vägar: det egna skottet rakt ut, allt annat genom allt, och andras skott genom andra. Då går det att sänka det ena när det andra ska höras.
    allt = ctx.createGain(); allt.gain.value = 1; allt.connect(ut); andan = ctx.createGain(); andan.connect(ut);      // andan: flås och puls, som tystnar när man springer igen
    andra = ctx.createGain(); andra.gain.value = 1; andra.connect(allt);
    // eko utomhus: två fördröjningar som matar tillbaka lite
    eko = ctx.createGain(); eko.gain.value = 1; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500; eko.connect(lp);
    for (const [tid, niva] of [[0.21, 0.32], [0.43, 0.2]]) { const d = ctx.createDelay(1); d.delayTime.value = tid; const g = ctx.createGain(); g.gain.value = niva; lp.connect(d); d.connect(g); g.connect(allt); }
    rum = skapaRumsklang(ctx, ut, n => buf[n], eko);      // platsens klang (js/rumsklang.js). Den tar över efter de två fördröjningarna så fort filen är avkodad
    const n = ctx.sampleRate * 1.5 | 0; brus = ctx.createBuffer(1, n, ctx.sampleRate); const d = brus.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    // Avkoda en fil i taget, i listans ordning: det som hörs först blir klart först, och telefonen slipper en tung stöt.
    // Ljud utan diskant avkodas i halva takten (HALVTAKT). Kan telefonen inte det, tas den vanliga vägen.
    const OC = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext; let halv = null; try { if (OC) halv = new OC(1, 1, 24000); } catch (e) { /* äldre Safari */ }
    let ko = Promise.resolve();
    for (const namn of Object.keys(ra)) ko = ko.then(() => ra[namn]).then(ab => ab && new Promise(klart => {
      const ok = b => { if (!b) return klart(); if (!buf[namn]) { if (slingfiler.has(namn)) try { const m = enKanal(ctx, b); if (m.bred) breda.add(namn); b = m.b; } catch (e) { /* stereon duger */ } buf[namn] = b; } if (upplast) startaSlingor(); klart(); };
      const avkoda = (med, sedan) => { let gjort = false; const fel = () => { if (gjort) return; gjort = true; sedan(); }; try { const p = med.decodeAudioData(ab.slice(0), b => { gjort = true; ok(b); }, fel); if (p && p.catch) p.catch(fel); } catch (e) { fel(); } };
      if (halv && HALVTAKT.test(namn)) avkoda(halv, () => avkoda(ctx, klart)); else avkoda(ctx, klart);      // trasig fil: det enkla syntljudet används
    })).catch(() => {}).then(() => { delete ra[namn]; });      // filen behövs inte mer när den är uppackad
  }
  // Ska anropas direkt i ett tryck.
  function lasUpp() {
    bygg(); if (!ctx) return false;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* äldre iOS */ }
    try { if (ctx.state !== 'running') { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); } const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(ctx.destination); s.start(0); } catch (e) { /* inget ljud */ }
    upplast = true; startaSlingor(); return true;
  }
  // Bakgrunden: vind, fåglar och strid långt borta går runt utan skarv och tonas in när filen är avkodad.
  const mal = namn => SLINGOR[namn].volym * (I.bakgrund ?? 1) * (namn === 'strid' && !strid ? 0 : 1) * (inne ? 0.4 : 1) * (SLINGOR[namn].vidVatten ? brynet.niva[namn] || 0 : 1);
  let inne = false, bryn = null, brynY = 0; const brynet = { niva: {}, pan: 0, t: -1 };
  const hall = g => { const t = ctx.currentTime, v = g.value; g.cancelScheduledValues(t); g.setValueAtTime(v, t); };      // cancelAndHoldAtTime lämnar ingen punkt när inget pågår, och då hoppar nästa ändring
  function startaSlingor() {
    if (!ctx) return;
    for (const namn of Object.keys(SLINGOR)) {
      const d = SLINGOR[namn], b = buf[d.fil]; if (slingor[namn] || !b) continue;
      const g = ctx.createGain(), slut = Math.min(d.till, b.duration), lang = slut - d.fran, vid = d.slumpstart ? Math.random() * lang * 0.9 : 0, sidor = breda.has(d.fil) && ctx.createStereoPanner ? [-1, 1] : [0]; g.gain.value = 0;
      const s = sidor.map(sida => { const k = ctx.createBufferSource(); k.buffer = b; k.loop = true; k.loopStart = d.fran; k.loopEnd = slut; if (sida) { const p = ctx.createStereoPanner(); p.pan.value = sida; k.connect(p); p.connect(g); } else k.connect(g); return k; }); let pn = null; if (d.vidVatten && ctx.createStereoPanner) { pn = ctx.createStereoPanner(); g.connect(pn); pn.connect(allt); } else g.connect(allt);
      try { s.forEach((k, i) => k.start(0, d.fran + (vid + i * lang / 2) % lang)); slingor[namn] = { s, g, pn }; g.gain.setTargetAtTime(mal(namn), ctx.currentTime, 0.8); } catch (e) {
        delete slingor[namn];
        for (const k of s) try { k.stop(); } catch { /* startade aldrig */ }
      }
    }
  }
  function stallSlingor() { if (!ctx) return; for (const namn of Object.keys(slingor)) { const g = slingor[namn].g.gain; hall(g); g.setTargetAtTime(mal(namn), ctx.currentTime, 0.6); } }
  // Fåglarna tystnar vid skott och smällar i närheten och kommer sakta tillbaka. Då märks tystnaden efter striden.
  function tystaFaglar() {
    skramDjur();
    matt.tysta++; const f = slingor.faglar; if (!f || !ctx) return; const t = ctx.currentTime + MIX.faglarTystnar, g = f.g.gain; hall(g);
    g.linearRampToValueAtTime(0, t); g.setValueAtTime(0, t + MIX.faglarTysta); g.linearRampToValueAtTime(mal('faglar'), t + MIX.faglarTysta + MIX.faglarAter);
  }
  // Sänker en av vägarna en kort stund och släpper upp den igen.
  function sank(g, { niva, ner, tid: hur, upp }) { if (!ctx) return; const t = ctx.currentTime, a = g.gain; hall(a); a.linearRampToValueAtTime(niva, t + ner); a.setValueAtTime(niva, t + ner + hur); a.linearRampToValueAtTime(1, t + ner + hur + upp); }
  const avstand = pos => Math.hypot(pos.x - lyss.x, (pos.y ?? lyss.y) - lyss.y, pos.z - lyss.z);
  const tid = () => ctx ? ctx.currentTime : 0;
  // Var ljudet ska höras: ger nivå, dovhet, sida och fördröjning utifrån avståndet till lyssnaren.
  function plats(pos, ref) {
    if (!pos) return { niva: 1, lp: 20000, pan: 0, vant: 0, d: 0 };
    const dx = pos.x - lyss.x, dy = (pos.y ?? lyss.y) - lyss.y, dz = pos.z - lyss.z, d = Math.hypot(dx, dy, dz), hoger = dx * Math.cos(lyss.yaw) + dz * Math.sin(lyss.yaw); if (!(Math.abs(d + hoger) < 1e6)) return { niva: 0, lp: 500, pan: 0, vant: 0, d: 1e6 };      // en trasig plats ger tystnad, inte ett stopp
    return { niva: ref / (ref + d), lp: Math.max(500, 19000 / (1 + d / 55)), pan: d > 0.4 ? Math.max(-0.85, Math.min(0.85, hoger / d)) : 0, vant: d / 343, d };
  }
  function kedja(kalla, o, p) {
    const g = ctx.createGain(); g.gain.value = (o.volym ?? 1) * p.niva; let sist = kalla;
    if (p.lp < 17000 || o.lp) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = Math.min(p.lp, o.lp || 20000); sist.connect(f); sist = f; }
    sist.connect(g); let ute = g;
    if (p.pan && ctx.createStereoPanner) { const pn = ctx.createStereoPanner(); pn.pan.value = p.pan; g.connect(pn); ute = pn; }
    ute.connect(o.vag === 'egen' ? ut : o.vag === 'andra' ? andra : o.vag === 'knapp' ? knappar : o.vag === 'andan' ? andan : allt); if (o.eko) { const e = ctx.createGain(); e.gain.value = o.eko; ute.connect(e); e.connect(eko); }
    return g;
  }
  // Spela en fil. o: volym, takt, pos {x,y,z}, ref (avstånd där nivån halveras), eko 0–1, lp, fordrojning, reserv (funktion som spelar syntljud)
  function spela(namn, o = {}) {
    if (!ctx || !upplast) return null; const b = buf[namn]; if (!b) { matt.reserv++; if (o.reserv) o.reserv(o); return null; }
    const p = plats(o.pos, o.ref ?? 14); if (p.niva * (o.volym ?? 1) < 0.004) return null;
    const s = ctx.createBufferSource(); s.buffer = b; s.playbackRate.value = (o.takt ?? 1) * (o.slump ? 1 + (Math.random() - 0.5) * o.slump : 1); const ut_ = kedja(s, o, p); if (rum && o.vag !== 'knapp') rum.skicka(ut_, namn, p.d, !o.pos);
    try { s.start(tid() + (o.fordrojning || 0) + p.vant, o.fran || 0); } catch (e) { return null; } matt.filer++; return s;
  }
  // Spela ett ljud ur en grupp i ljudkartan: slumpad fil (aldrig samma två gånger i rad, inte heller när två vapen delar filer), lite olika
  // tonhöjd och styrka varje gång. skott = så många skott har skuren: då väljs den fil som liknar mest.
  // o som i spela(). volym och takt gångras med gruppens egna.
  function grupp(namn, o = {}) {
    const g = GRUPPER[namn]; if (!g) { if (o.reserv) o.reserv(o); return null; }
    let i = valj(g.filer.length, forra[namn] ?? -1); const n = g.filer.length; if (o.skott && g.skott) i = g.skott.reduce((b, v, k) => Math.abs(v - o.skott) < Math.abs(g.skott[b] - o.skott) ? k : b, 0); if (n > 1 && g.filer[i] === senast[bas(g.filer[i])]) { const lika = o.skott && g.skott ? g.skott.findIndex((v, k) => k !== i && v === g.skott[i]) : -1; i = lika >= 0 ? lika : o.skott && i > 0 ? i - 1 : (i + 1) % n; } if (!buf[g.filer[i]]) { const k = g.filer.findIndex(f => buf[f]); if (k >= 0) i = k; } forra[namn] = i; senast[bas(g.filer[i])] = g.filer[i];
    const styrka = (o.volym ?? 1) * dbTillStyrka((Math.random() * 2 - 1) * (g.db || 0)), takt = (g.takt || 1) * (o.takt || 1) * (1 + (Math.random() * 2 - 1) * (g.ton || 0));
    const s = spela(g.filer[i], { ref: g.ref, eko: g.eko || 0, ...o, volym: g.volym * styrka, takt });
    if (s && g.svans) spela(SVANS, { pos: o.pos, ref: g.ref, fordrojning: o.fordrojning, volym: g.svans * (o.volym ?? 1), vag: o.vag });
    return s;
  }
  // Ett av de nya ljuden (NYA i ljudkarta.js). Ger false när de är avslagna eller filerna saknas: då spelas det gamla i stället.
  const harNy = namn => { const g = I.nyaLjud !== false && GRUPPER['ny_' + namn]; return !!g && g.filer.some(f => buf[f]); };
  function ny(namn, o = {}) { if (!ctx || !upplast || !harNy(namn)) return false; grupp('ny_' + namn, o); return true; }
  const knapp = namn => ny(namn, { vag: 'knapp' }), HUSVAGG = /^(stenhus|ruin|kyrka|uthus|kvarn|gard|hus)/; let studsT = -9, fasadT = -9, fallT = -9, flockT = -99, skramdT = -99, eftertraff = null, takT = -9, takD = 0;
  // Vad granater, hylsor och klämmor landar på: jord, sten eller trä. underlag kan utelämnas: då frågas banan där spelaren står.
  const hard = u => { u = u || (mark && mark(lyss.x, lyss.z)); return u === 'tra' || u === 'trabro' || u === 'stam' || u === 'planka' ? 'tra' : u === 'sten' || u === 'betong' || u === 'makadam' || u === 'klapper' || u === 'grus' || u === 'metall' || u === 'tak' ? 'sten' : 'jord'; };
  // Den egna kulsprutan: skuren går runt tills avtryckaren släpps. Ger false när ljudet inte finns.
  function slinga(namn, volym, fran, till, start = 0, vag = 'egen') {
    const g = GRUPPER['ny_' + namn], b = harNy(namn) && buf[g.filer[0]]; if (!b) return null;
    const s = ctx.createBufferSource(), k = ctx.createGain(); s.buffer = b; s.loop = true; s.loopStart = fran; s.loopEnd = Math.min(till, b.duration); k.gain.value = volym * g.volym; s.connect(k); k.connect(vag === 'egen' ? ut : allt); try { s.start(start); } catch (e) { return null; } return { s, g: k };
  }
  // Hur långt det är kvar till nästa skott när skuren har gått så här länge. Där klipps den av, och slutet tar vid.
  const tillNastaSkott = gick => { const i = gick < SKUR.till ? gick - SKUR.fran : (gick - SKUR.till) % (SKUR.till - SKUR.fran); return SKUR.takt - ((i % SKUR.takt) + SKUR.takt) % SKUR.takt; };
  function skurBorjar() {
    if (egenSkur) return true; if (!harNy('mg42_slut')) return false; const t = tid(), a = slinga('mg42_skur', 1, SKUR.fran, SKUR.till); if (!a) return false;
    const h = hard(); egenSkur = { ...a, t, h, regn: slinga('regn_' + h, 1, SKUR.regnFran, SKUR.regnTill, t + SKUR.regnEfter, 'allt') }; return true;
  }
  function skurSlutar() {
    const e = egenSkur; if (!e) return false; egenSkur = null; const t = tid(), gick = t - e.t, vant = tillNastaSkott(gick);
    try { e.s.stop(t + vant); } catch (f) { /* redan slut */ } ny('mg42_slut', { vag: 'egen', fordrojning: vant });
    if (e.regn) { const v = e.regn.g.gain; hall(v); v.linearRampToValueAtTime(0, t + SKUR.regnTona); try { e.regn.s.stop(Math.max(t, e.t + SKUR.regnEfter) + SKUR.regnTona + 0.02); } catch (f) { /* redan slut */ } if (gick > SKUR.regnEfter * 0.6) ny('regnslut_' + e.h, { fordrojning: Math.max(0, SKUR.regnEfter - gick) }); }
    if (eftertraff && t - eftertraff.t < 0.6) { S.traff(eftertraff.material, eftertraff.pos, { ...eftertraff.o, efter: vant + 0.16 }); } eftertraff = null;
    return true;
  }
  // Andras MG 42 på nära håll: samma skur, från platsen där skytten ligger. En per skytt. Den slutar när skytten säger till (skurSlut)
  // eller när det inte har kommit något skott på en stund (se lyssnare).
  const skurVid = pos => skurar.find(q => Math.hypot(q.pos.x - pos.x, q.pos.z - pos.z) < 2.5);
  function skurFran(pos, styrka) {
    const har = skurVid(pos); if (har) { har.sist = tid(); return true; } if (!harNy('mg42_skur') || !harNy('mg42_slut')) return false;
    const g = GRUPPER.ny_mg42_skur, b = buf[g.filer[0]], p = plats(pos, g.ref), s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = SKUR.fran; s.loopEnd = Math.min(SKUR.till, b.duration); kedja(s, { volym: g.volym * styrka, vag: 'andra' }, p);
    try { s.start(tid() + p.vant); } catch (e) { return false; } matt.filer++; skurar.push({ s, pos: { x: pos.x, y: pos.y, z: pos.z }, t: tid() + p.vant, vant: p.vant, sist: tid(), styrka }); return true;
  }
  function skurKlar(e) {
    skurar.splice(skurar.indexOf(e), 1); const v = tillNastaSkott(Math.max(0, tid() - e.t)) + (tid() < e.t ? e.t - tid() : 0); try { e.s.stop(tid() + v); } catch (f) { /* redan slut */ }
    ny('mg42_slut', { pos: e.pos, ref: 70, vag: 'andra', volym: e.styrka, fordrojning: Math.max(0, v - e.vant) });
  }
  // Syntetiskt ljud: brus genom ett filter med snabb avklingning. Används för steg, krypning, klick och som reserv.
  function puff(o = {}) {
    if (!ctx || !upplast) return; const p = plats(o.pos, o.ref ?? 8), t0 = tid() + (o.fordrojning || 0) + p.vant, langd = o.langd ?? 0.12;
    const s = ctx.createBufferSource(); s.buffer = brus; s.playbackRate.value = o.takt ?? 1; const f = ctx.createBiquadFilter(); f.type = o.typ || 'bandpass'; f.frequency.setValueAtTime(o.frekvens ?? 900, t0); if (o.frekvens2) f.frequency.exponentialRampToValueAtTime(o.frekvens2, t0 + langd); f.Q.value = o.q ?? 0.8;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime((o.volym ?? 0.5) * p.niva, t0 + (o.anslag ?? 0.004)); g.gain.exponentialRampToValueAtTime(0.0001, t0 + langd);
    s.connect(f); f.connect(g); let ute = g; if (p.pan && ctx.createStereoPanner) { const pn = ctx.createStereoPanner(); pn.pan.value = p.pan; g.connect(pn); ute = pn; } ute.connect(o.vag === 'egen' ? ut : o.vag === 'andra' ? andra : allt); if (o.eko) { const e = ctx.createGain(); e.gain.value = o.eko; ute.connect(e); e.connect(eko); }
    try { s.start(t0, Math.random() * 1.2); s.stop(t0 + langd + 0.05); } catch (e) { /* tyst */ }
  }
  function ton(frekvens, langd, volym, o = {}) {
    if (!ctx || !upplast) return; const t0 = tid() + (o.fordrojning || 0), os = ctx.createOscillator(), g = ctx.createGain(); os.type = o.form || 'sine'; os.frequency.setValueAtTime(frekvens, t0); if (o.till) os.frequency.exponentialRampToValueAtTime(o.till, t0 + langd);
    g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(volym, t0 + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t0 + langd); os.connect(g); g.connect(allt); if (o.eko) { const e = ctx.createGain(); e.gain.value = o.eko; g.connect(e); e.connect(eko); } try { os.start(t0); os.stop(t0 + langd + 0.05); } catch (e) { /* tyst */ }
  }
  // Ett löst ljud som finns i en eller flera varianter (namn, eller namn_1, namn_2): aldrig samma två gånger i rad. Ger false om ingen finns.
  const sistaAv = {}; function ettAv(namn, o) { const l = [namn, namn + '_1', namn + '_2'].filter(n => buf[n]); if (!l.length) return false; const kvar = l.length > 1 ? l.filter(n => n !== sistaAv[namn]) : l, n = kvar[Math.floor(Math.random() * kvar.length)]; sistaAv[namn] = n; spela(n, o); return true; }
  const SKURLJUD = { skott_mg42: 'ksp_fjarran', skott_bar: 'bar_fjarran', skott_mp40: 'mp40_fjarran' };      // kulsprutorna: ett ljud per skott på nära håll, en hel skur på långt
  const S = {
    // Ett rop från en medspelare: vem = 'a', 'b' eller 'c'. Finns ropet inte blir det tyst.
    rop(vem, vad, pos) { if (!ROP.pa) return null; const s = grupp(`kompis_${vem}_${vad}`, { pos }); if (s) sank(andra, MIX.tystaVidRop); return s; },
    // Ett rop från en tysk: vem = 'a' eller 'b'. Inte alldeles intill, och aldrig två tätt på varandra. En granat får bryta in.
    fienderop(vem, vad, pos) { if (!ROP.pa) return null; const t = tid(); if (avstand(pos) < MIX.fienderop.narmast || (vad !== 'granat' && t - ropT < MIX.fienderop.mellan)) return null; const s = grupp(`fiende_${vem}_${vad}`, { pos }); if (s) ropT = t; return s; },
    // Ett skott ur vapnets ljudgrupp. Utan plats är det spelarens eget. Med plats hörs det därifrån, och mellan 60 och 150 m
    // tonas det över mot ett fjärran skott. forst = första skottet i en skur från en kulspruta: då läggs den fjärran skuren under.
    // antal = hur många skott skuren får, om det är bestämt.
    skott(namn, pos, forst, antal) {
      const g = GRUPPER[namn] ? namn : 'skott_kar98k', skurljud = SKURLJUD[g], ksp = !!skurljud;
      if (!pos) { tystaFaglar(); if (allt) sank(allt, MIX.tystaVidSkott); if (g === 'skott_mg42' && ctx && upplast && skurBorjar()) return; grupp(g, { vag: 'egen', reserv: () => puff({ vag: 'egen', frekvens: 1800, frekvens2: 200, langd: 0.3, volym: 1, typ: 'lowpass', eko: 0.5 }) }); if (!ksp) puff({ vag: 'egen', frekvens: 140, frekvens2: 50, langd: 0.22, volym: 0.5, typ: 'lowpass' }); return; }
      const d = avstand(pos), v = avstandsvikt(d); if (d < MIX.faglarInom) tystaFaglar();
      if (!ksp && d > MIX.gevarTak.langreAn) { const t = tid(); while (langt.length && t - langt[0] >= MIX.gevarTak.inom) langt.shift(); if (langt.length >= MIX.gevarTak.antal) return; langt.push(t); }
      if (v.nara > 0.02 && !(g === 'skott_mg42' && ctx && upplast && skurFran(pos, MIX.andras * v.nara))) grupp(g, { pos, vag: 'andra', volym: MIX.andras * v.nara, skott: antal, reserv: () => puff({ vag: 'andra', frekvens: 1800, frekvens2: 200, langd: 0.3, volym: v.nara, typ: 'lowpass', pos, ref: 60, eko: 0.5 }) });
      if (v.fjarran > 0.02 && (!ksp || forst)) grupp(skurljud || 'gevar_fjarran', { pos, vag: 'andra', volym: v.fjarran, skott: antal });
    },
    // När en skur från en kulspruta tar slut rullar ekot ut en gång.
    skurSlut(pos, namn) { if (!pos && skurSlutar()) return; if (pos && namn !== 'skott_bar') { const e = skurVid(pos); if (e) return skurKlar(e); if (harNy('mg42_slut') && avstand(pos) > MIX.fjarran) return; } if (namn === 'skott_bar') { grupp('bar_slut', { pos: pos || null }); return; } spela(SVANS, { pos: pos || null, ref: 70, volym: pos ? 1 : 0.6 }); },
    fjarran(pos) { grupp('explosion_fjarran', { pos, volym: MIX.langtBorta, reserv: () => puff({ frekvens: 300, frekvens2: 50, langd: 1.4, volym: 0.4, typ: 'lowpass', pos, ref: 160 }) }); },
    avtryckare() { puff({ frekvens: 2900, langd: 0.014, volym: 0.16, q: 5, anslag: 0.001 }); ton(1250, 0.012, 0.03); },       // det lilla klicket när skjutknappen trycks in
    // Garandens klämma: plinget, och strax efter landar den.
    ping() { if (ny('klamma_ut')) { ny('klamma_faller_' + (hard() === 'jord' ? 'jord' : 'sten'), { fordrojning: 0.6 }); return; } ton(2640, 0.55, 0.16, { eko: 0.2 }); ton(4170, 0.4, 0.09); ton(6240, 0.22, 0.045); puff({ frekvens: 5200, langd: 0.05, volym: 0.2, q: 3 }); },
    torrklick() { if (ny('tomt_klick')) return; spela('klick_brytare', { volym: 0.6, reserv: () => puff({ frekvens: 2600, langd: 0.03, volym: 0.4, q: 4 }) }); },
    rattklick() { const t = tid(); if (harNy('siktvred')) { if (t - vredT < 0.04) return; vredT = t; ny('siktvred'); return; } puff({ frekvens: 3400, langd: 0.022, volym: 0.34, q: 6, anslag: 0.001 }); ton(1900, 0.02, 0.05); },
    // Slutstycket öppnas och stängs strax efter. del = 'stang' ger bara stängningen, som efter en omladdning, och 'oppna' bara öppningen.
    bult(del) { if (tid() - laddT < 0.3) return; const reserv = o => puff({ frekvens: 2200, langd: 0.05, volym: 0.5, q: 3, fordrojning: o.fordrojning }); if (del !== 'stang') grupp('bult_oppna', { reserv }); if (del !== 'oppna') grupp('bult_stang', { fordrojning: del === 'stang' ? 0 : MIX.bultStang, reserv }); },
    // Vapnets egna ljud under omladdningen, från sekund fran till sekund till. Så länge de spelas är mekanik() och bult() tysta.
    laddning(vapen, fran, till) { const l = LADDLJUD[vapen]; if (!l || !l.every(([, n]) => harNy(n))) return; laddT = tid(); for (const [t, n] of l) if (t >= fran && t < till) ny(n); },
    vapenbyte() { if (!ny('vapenbyte')) S.mekanik(); },
    grepp() { if (!ny('vapen_grepp')) S.mekanik(); },
    mekanik() { if (tid() - laddT < 0.3) return; spela('slutstycke_stang_b', { volym: 0.4, slump: 0.08, reserv: () => puff({ frekvens: 1900, langd: 0.06, volym: 0.4, q: 3 }) }); },
    fiendeBult(pos) { if (pos && avstand(pos) > MIX.bultLangst) return; grupp('fiende_bult', { pos }); },
    kastarSig(underlag, pos) { if (pos && avstand(pos) > 25) return; grupp('kastar_sig_' + yta(underlag), { pos }); },
    // En fiende tar sig över en stenmur (js/murover.js). del: 'hand' = handflatan mot krönet, 'tyg' = kläder och utrustning mot stenen, 'mark' = båda stövlarna i marken.
    // Banans egna ljud (Spelstudions BC V1) om de finns, annars skramlet och stegen ur ljudkartan.
    overMur(pos, del) {
      if (avstand(pos) > 34) return; const u = yta(mark && mark(pos.x, pos.z)), sl = del !== 'mark'; if (ettAv('mur_' + (sl ? del : u === 'gras' ? 'gras' : 'grus'), { pos, ref: 9, volym: { hand: 0.25, tyg: 0.55 }[del] || 0.5, slump: 0.06 })) return;
      if (del === 'tyg') grupp('kompis_skrammel', { pos, volym: 1.8, ref: 9 }); else if (!sl) for (const om of [0.02, 0.09]) grupp(GRUPPER['steg_' + u] ? 'steg_' + u : 'steg_gras', { pos, volym: 3.2, ref: 9, fordrojning: om });
    },
    // Slutet på ett vunnet uppdrag (js/slutscen.js, Spelstudions BB V1). vad = 'knan_1', 'knan_2', 'gevar', 'armar' eller 'rem'. På hård mark slår geväret i sten eller trä.
    slutet(vad, pos) { const h = vad === 'gevar' ? hard(mark && mark(pos.x, pos.z)) : 'jord'; if (h !== 'jord' && ny('stoter_' + h, { pos, ref: 5 })) return; ettAv('slut_' + vad, { pos, ref: 5, volym: vad === 'armar' ? 0.6 : 0.45, slump: 0.05 }); },
    // En sårad kamrat dras i skydd och förbinds (js/sarad.js, Spelstudions BO V1). 'dras' låter som gräs eller grus efter marken där han är
    sarad(vad, pos) { if (avstand(pos) > 32) return; const d = vad === 'dras'; ettAv('sar_' + vad + (d ? yta(mark && mark(pos.x, pos.z)) === 'gras' ? '_gras' : '_grus' : ''), { pos, ref: 5, volym: d ? 0.6 : 0.75, slump: d ? 0 : 0.04 }); },
    kompisSkrammel(pos) { if (pos && avstand(pos) > KOMPISSTEG.langst) return; grupp('kompis_skrammel', { pos }); },
    hylsa() { if (egenSkur) return; const u = mark && mark(lyss.x, lyss.z); if (u && u !== 'grus' && ny('hylsa_' + hard(u), { fordrojning: 0.35 })) return; grupp('hylsa', { fordrojning: 0.35 }); },
    utrustning(styrka = 1) { grupp('utrustning', { volym: styrka }); },
    steg(underlag, styrka = 1, sprint = false) { if (underlag === 'vete') { if (ny(sprint ? 'vete_snabb' : 'vete_sakta', { volym: styrka })) return; underlag = 'gras'; } if ((underlag === 'tra' || underlag === 'trappa') && GRUPPER.golv_knarrar && Math.random() < 0.1) grupp('golv_knarrar', { volym: styrka, fordrojning: 0.06 }); grupp(steggrupp(underlag, GRUPPER), { volym: styrka, reserv: () => { if (underlag === 'grus') { puff({ frekvens: 2300, frekvens2: 900, langd: 0.11, volym: 0.2 * styrka, q: 0.6 }); puff({ frekvens: 260, langd: 0.07, volym: 0.16 * styrka, typ: 'lowpass' }); } else { puff({ frekvens: 330, frekvens2: 120, langd: 0.1, volym: 0.3 * styrka, typ: 'lowpass' }); puff({ frekvens: 3600, langd: 0.06, volym: 0.035 * styrka, q: 0.5 }); } } }); },
    kryp(underlag, styrka = 1) { grupp(krypgrupp(underlag, GRUPPER, styrka), { volym: Math.min(1.7, styrka), reserv: () => { puff({ frekvens: underlag === 'grus' ? 1900 : 1100, frekvens2: 500, langd: 0.5, volym: 0.11 * styrka, q: 0.4, anslag: 0.14 }); } }); },
    // En kvist knäcks under stöveln. Finns bara på banor med egna skogsljud.
    kvist(pos, styrka = 1) { if (GRUPPER.kvist) grupp('kvist', { pos, volym: styrka }); },
    vilar(material) { const t = tid(); if (t - vilarT < 0.5) return; vilarT = t; if (material === 'jord' || material === 'sack') { S.tyg(0.6); puff({ frekvens: 180, frekvens2: 90, langd: 0.09, volym: 0.16, q: 0.8, anslag: 0.004 }); return; }       // vapnet läggs på en mur, en vall eller en fönsterbräda: en liten duns
      ny(material === 'tra' ? 'stoter_tra' : 'stoter_sten', { volym: 0.4 }) || puff({ frekvens: material === 'tra' ? 420 : 700, frekvens2: 160, langd: 0.07, volym: 0.2, q: 1.2, anslag: 0.002 }); },
    tyg(styrka = 1) { if (ny('tyg', { volym: styrka })) return; puff({ frekvens: 900, frekvens2: 350, langd: 0.3, volym: 0.16, q: 0.5, anslag: 0.07 }); },
    // Geväret lyfts till ögat, eller tas ner igen.
    sikta(upp) { if (!upp || !ny('sikta_upp')) S.tyg(0.7); },
    andas(inn) { if (ny(inn ? 'halla_andan' : 'andas_ut')) return; puff({ frekvens: inn ? 1500 : 800, frekvens2: inn ? 2400 : 500, langd: inn ? 0.5 : 0.8, volym: 0.07, q: 1.2, anslag: 0.2 }); },
    // Handgranaten: sprinten dras, bygeln flyger av i kastet, och skaftgranatens snöre rycks.
    granatsprint() { ny('granat_sprint', { fordrojning: 0.2 }); },
    granatbygel(pos) { ny('granat_bygel', { pos }); },
    granatsnore(pos) { ny('granat_snore', { pos }); },
    kast() { if (ny('granat_kast')) return; puff({ frekvens: 500, frekvens2: 1800, langd: 0.22, volym: 0.2, q: 0.7, anslag: 0.1 }); },
    sprint() { if (ny('sprint_start')) return; puff({ frekvens: 1100, langd: 0.04, volym: 0.3, q: 2 }); ton(900, 0.06, 0.05); },
    studs(pos, styrka = 1, underlag) { if (underlag === 'vatten') { grupp('plums', { pos, volym: styrka, reserv: () => puff({ frekvens: 500, langd: 0.2, volym: 0.4, pos, ref: 14 }) }); return; } if (ny('studs_' + (underlag === 'grus' ? 'grus' : hard(underlag)), { pos, volym: styrka })) return; puff({ frekvens: 700, langd: 0.07, volym: 0.5 * styrka, q: 1.5, pos, ref: 7 }); ton(1500, 0.05, 0.03 * styrka); },
    // En kula träffar: ljudet väljs efter materialet.
    // o.yta = ytan som syns där kulan tog (svaret från fx.traff), o.namn = formens namn, o.egen = mitt eget skott.
    traff(material, pos, o = {}) {
      if (o.egen && egenSkur) { eftertraff = { material, pos: { x: pos.x, y: pos.y, z: pos.z }, o: { ...o, egen: false }, t: tid() }; return true; }        // den egna kulsprutan dränker träffen: den sista hörs när skuren är slut
      const av = o.egen ? 99 : avstand(pos) || 0, intill = av < 6 ? 1 - av / 6 : 0;      // en främmande kula slår ner alldeles intill: starkare ju närmare, och på sten och metall hörs alltid studsen
      const t = tid(), p = { pos, fordrojning: o.efter || 0, volym: 1 + 0.9 * intill }, syns = o.yta && o.yta.material, hus = HUSVAGG.test(o.namn || ''); if (syns === 'tra' && material === 'sten') { material = 'tra'; if (ny('dorr', p)) return true; } else if (syns === 'metall' && material === 'sten') material = 'metall';
      if ((material === 'sten' || material === 'metall') && (intill ? t - studsT > 0.15 : t - studsT > STUDS.minst && Math.random() < STUDS.chans) && ny('studs_kula_' + material, { pos, volym: p.volym, fordrojning: p.fordrojning + 0.02 })) studsT = t;
      if (material === 'sten' && hus && t - fasadT > STUDS.fasadMinst && Math.random() < STUDS.fasad && ny('fasad', p)) { fasadT = t; return true; }
      const m = traffgrupp(material, GRUPPER); if (m.ny && ny(m.ny, p)) return true; if (TRAFFTAK.grupper.includes(m.grupp)) { const d = avstand(pos) || 0; if (t - takT < TRAFFTAK.minst && d > takD * TRAFFTAK.narmare) return true; takT = t; takD = d; }
      return grupp(m.grupp, { ...p, volym: (m.volym ?? 1) * p.volym, takt: m.takt, reserv: () => puff({ frekvens: material === 'metall' ? 3200 : 900, frekvens2: 300, langd: 0.1, volym: 0.5, pos, ref: 36 }) });
    },
    // En soldat faller. Aldrig två samtidigt.
    faller(pos) { const t = tid(); if (t - fallT < 1.8 || avstand(pos) > 40) return; if (ny('faller', { pos })) fallT = t; },
    // Kroppen slår i marken. vad = fram, sida, mur eller dyk (FALLJUD i js/klippkarta.js), om = sekunder tills ljudet börjar.
    duns(vad, underlag, pos, om = 0) { if (avstand(pos) > 30) return; if (underlag === 'vatten') { if (GRUPPER.plums) grupp('plums', { pos, fordrojning: om + 0.2 }); return; } const y = yta(underlag); if (vad === 'dyk') grupp('kastar_sig_' + y, { pos, fordrojning: om }); else ny('fall_' + vad + (vad === 'mur' ? '' : '_' + (y === 'sten' ? 'hart' : y)), { pos, fordrojning: om }); },
    // Fåglar som lyfter: en flock kråkor högst en gång i minuten, småfåglar högst var 20:e sekund.
    faglarLyfter(pos, antal = 1) { const t = tid(); if (antal >= 3) { if (t - flockT > 60 && ny('flock_lyfter', { pos })) { flockT = skramdT = t; return; } if (t - skramdT > 20 && ny('faglar_skrams', { pos })) skramdT = t; } else if (t - skramdT > 4 && ny('fagel_skrams', { pos })) skramdT = t; },
    // Någon annan går i vetet: det prasslar, så att spelaren hör att någon kommer.
    vetesteg(pos) { ny('vete_sakta', { pos, volym: VETESTEG.volym, ref: VETESTEG.ref }); },
    // En gammal trädörr. del: 'oppna' (0,9 s) eller 'stang' (slår i karmen efter ungefär 0,3 s).
    dorr(pos, del = 'oppna') { return grupp(del === 'stang' ? 'dorr_stang' : 'dorr_oppna', { pos, reserv: () => puff({ frekvens: 420, frekvens2: 160, langd: 0.2, volym: 0.5, pos, ref: 8 }) }); },
    // Fönsterglas. sort: 'hal' = kulan går igenom och rutan sitter kvar, 'krossad' = rutan rasar (en gång per ruta).
    glasKrossas(pos, sort = 'krossad') { const hal = sort === 'hal'; return grupp(hal ? 'glas_hal' : 'glas_krossad', { pos, reserv: () => { puff({ frekvens: 5200, langd: 0.05, volym: 0.5, q: 1, pos, ref: 22, anslag: 0.001 }); if (!hal) puff({ frekvens: 6500, frekvens2: 3500, langd: 0.7, volym: 0.25, q: 0.8, pos, ref: 22, fordrojning: 0.15, anslag: 0.05 }); } }); },
    // En kula som går förbi. d = hur nära huvudet den gick (meter): ju närmare, desto starkare och ljusare (tre band, se VIN).
    vissla(pos, d = 1.5) { const b = vinband(d), v = VIN.volym[b], t = tid(); if (b && (t - vin[0] < VIN.efterNara || t - vin[b] < VIN.minst[b])) return; vin[b] = t; if (ny(['forbi_intill', 'forbi_nara', 'forbi_langt'][b], { pos, volym: vinstyrka(d) * [0.8, 1.25, 1.5][b] })) return; grupp('forbi', { pos, volym: v, takt: VIN.takt[b], reserv: () => { puff({ frekvens: 5200, frekvens2: 1300, langd: 0.16, volym: 0.5 * v, q: 5, pos, ref: 30, anslag: 0.002 }); puff({ frekvens: 2800, langd: 0.012, volym: 0.5 * v, q: 1, pos, ref: 30, anslag: 0.001 }); } }); },
    // En explosion på avståndet d från lyssnaren: tre ljud som tonas över i varandra, och jord som regnar ner efter en nära smäll.
    explosion(pos, d, underlag) {
      const v = explosionsvikter(d); if (d < MIX.faglarInom * 2) tystaFaglar();
      if (v.nara > 0.02 && underlag === 'vatten' && GRUPPER.explosion_vatten) grupp('explosion_vatten', { pos, volym: v.nara }); else if (v.nara > 0.02) { grupp('explosion_nara', { pos, volym: v.nara, reserv: () => puff({ frekvens: 900, frekvens2: 60, langd: 0.9, volym: 1.2 * v.nara, typ: 'lowpass', pos, ref: 40, eko: 0.5 }) }); grupp('jordregn', { pos, volym: v.nara, fordrojning: MIX.jordregn }); }
      if (v.mellan > 0.02) grupp('explosion_mellan', { pos, volym: v.mellan });
      if (v.fjarran > 0.02) grupp('explosion_fjarran', { pos, volym: v.fjarran, reserv: () => puff({ frekvens: 300, frekvens2: 50, langd: 1.4, volym: v.fjarran, typ: 'lowpass', pos, ref: 160 }) });
      if (v.nara > 0.02) puff({ frekvens: 90, frekvens2: 35, langd: 0.7, volym: 0.6 * v.nara, typ: 'lowpass', pos, ref: 90 });
    },
    skadad() { if (ny('smarta')) return; spela('skada_egen', { volym: 0.8, reserv: () => puff({ frekvens: 300, frekvens2: 120, langd: 0.25, volym: 0.7, typ: 'lowpass' }) }); },
    ratt() { if (knapp('delmal')) return; ton(880, 0.09, 0.09); ton(1320, 0.16, 0.08, { fordrojning: 0.08 }); },
    knapp(namn = 'knapp') { if (!knapp(namn) && namn !== 'val_vapen') puff({ frekvens: 2000, langd: 0.02, volym: 0.16, q: 3 }); },
    karta(uppe) { knapp(uppe ? 'karta_oppna' : 'karta_stang'); },
    borjar() { knapp('knapp_start'); },
    // Uppdraget är klart: striden tonas ner, och en sekund senare kommer ljudet.
    // En fiende fälld av en själv: två korta metallklanger när strecket hoppar fram, en tredje och ljusare vid träff i huvudet, och ett litet slag när strecket sitter på plats.
    falld(huvud) { ton(988, 0.3, 0.09, { eko: 0.12 }); ton(1976, 0.16, 0.035); ton(1480, 0.42, 0.085, { fordrojning: 0.09, eko: 0.16 }); ton(2960, 0.2, 0.03, { fordrojning: 0.09 }); if (huvud) { ton(1976, 0.6, 0.085, { fordrojning: 0.19, eko: 0.22 }); ton(3952, 0.3, 0.03, { fordrojning: 0.19 }); } puff({ frekvens: 420, frekvens2: 160, langd: 0.09, volym: 0.4, q: 1.2, fordrojning: 0.4, vag: 'egen' }); puff({ frekvens: 3600, langd: 0.03, volym: 0.16, q: 4, fordrojning: 0.4, vag: 'egen' }); },
    vinst() { if (!harNy('uppdrag_klart')) return; if (varld) sank(varld, { niva: 0.3, ner: 1, tid: 3, upp: 2 }); ny('uppdrag_klart', { vag: 'knapp', fordrojning: 1 }); },
    // Kroppen: för lågt i tak, pipan tar i något (sten eller trä, högst ett var 0,8 s), orken är slut, och man kastar sig ner.
    hjalm() { ny('hjalm_stoter'); },
    stoter(material) { const t = tid(); if (t - stotT < 0.8) return; stotT = t; ny(material === 'tra' || material === 'stam' || material === 'lov' ? 'stoter_tra' : 'stoter_sten'); },
    // Efter ett långt språng: flås och puls i några sekunder. springer() tonar ner dem när man springer igen.
    slut() { const t = tid(); if (t - flasT < 6) return; flasT = t; ny('puls', { vag: 'andan' }); hall(andan.gain); andan.gain.linearRampToValueAtTime(1, t + 0.05); },
    springer() { const t = tid(); if (!andan || flasT < 0 || t - flasT > 9.5) return; flasT = -99; hall(andan.gain); andan.gain.linearRampToValueAtTime(0, t + 0.3); },
    // En ljusblixt syntes vid horisonten (js/fjarrok.js): mullret kommer från samma håll när ljudet har hunnit fram.
    fjarrblixt(x, z, om) { mullerT = tid() + om; mullerR = Math.atan2(z - lyss.z, x - lyss.x); },
    laggerSig(underlag) { grupp('kastar_sig_' + yta(underlag), { volym: 0.3 }); }
  };
  // Artilleri några kilometer bort: samma väderstreck hela omgången, sällan och svagt. Tyst i menyn och när bakgrunden är avstängd.
  let mullerT = -1, mullerR = Math.random() * Math.PI * 2;
  function muller() { const t = tid(), mell = ([a, b]) => a + (b - a) * Math.random(); if (mullerT < 0) mullerT = t + mell(MULLER.forst); if (t < mullerT) return; mullerT = t + mell(MULLER.paus); if (iMeny || !vaken || !strid || !(I.bakgrund ?? 1)) return; ny('muller', { pos: { x: lyss.x + Math.cos(mullerR) * MULLER.avstand, y: lyss.y + 6, z: lyss.z + Math.sin(mullerR) * MULLER.avstand }, ref: MULLER.avstand }); }
  // Vattnet på Stranden och Bron: vågorna och floden hörs från den punkt på vattenbrynet som är närmast. bryn = [[x, z], …] från banan (banmark.js).
  // Djuren vid vattnet (djurFor i ljudkarta.js): måsar, änder, grodor och en eka som slår mot bryggan. De tystnar av skott, och ett skott efter en lugn stund skrämmer upp dem.
  const djur = djurFor(bana).map(d => ({ ...d, t: -1, skramda: 0 })), mellan = ([a, b]) => a + (b - a) * Math.random(); let skottT = -99;
  function djurplats(d) {
    if (d.plats) return Math.hypot(d.plats[0] - lyss.x, d.plats[2] - lyss.z) < d.inom ? { x: d.plats[0], y: d.plats[1], z: d.plats[2] } : null;
    const nara = d.inom ? bryn.filter(p => Math.hypot(p[0] - lyss.x, p[1] - lyss.z) < d.inom) : bryn; if (!nara.length) return null; const p = nara[Math.floor(Math.random() * nara.length)], v = Math.random() * Math.PI * 2, r = Math.random() * d.sprid;
    return { x: p[0] + Math.cos(v) * r, y: brynY + mellan(d.hojd), z: p[1] + Math.sin(v) * r };
  }
  function skramDjur() {
    if (!djur.length || !ctx || !bryn) return; const t = ctx.currentTime;
    for (const d of djur) { if (d.skrams && t - skottT > d.lugnt && d.skramda < d.gangerHogst) { d.skramda++; const p = djurplats(d); if (p) grupp(d.skrams, { pos: p, fordrojning: 0.4 }); } if (d.tysta) d.t = Math.max(d.t, t + d.tysta); }
    skottT = t;
  }
  function vattnet() {
    if (!bryn || !ctx) return; const t = tid();
    for (const d of djur) { if (d.t < 0) d.t = t + mellan(d.forst); if (t < d.t) continue; d.t = t + mellan(d.paus); if (iMeny || !vaken || !(I.bakgrund ?? 1)) continue; const p = djurplats(d); if (p) grupp(d.grupp, { pos: p, volym: inne ? 0.4 : 1 }); }
    if (t - brynet.t < 0.25) return; brynet.t = t; const namn = Object.keys(slingor).filter(n => SLINGOR[n].vidVatten); if (!namn.length) return; let b = null, bd = Infinity; for (const p of bryn) { const d = Math.hypot(p[0] - lyss.x, p[1] - lyss.z); if (d < bd) { bd = d; b = p; } }
    const dx = b[0] - lyss.x, dz = b[1] - lyss.z; brynet.pan = bd > 1.5 ? Math.max(-0.6, Math.min(0.6, (dx * Math.cos(lyss.yaw) + dz * Math.sin(lyss.yaw)) / bd * 0.6)) : 0;
    for (const n of namn) { const { vidVatten: ref, bort } = SLINGOR[n], q = slingor[n]; brynet.niva[n] = ref / (ref + bd) * (bort ? 0.3 + 0.7 * Math.max(0, Math.min(1, (bd - bort[0]) / (bort[1] - bort[0]))) : 1); q.g.gain.setTargetAtTime(mal(n), t, 0.4); if (q.pn) q.pn.pan.setTargetAtTime(brynet.pan, t, 0.2); }
  }
  function lyssnare(x, y, z, yaw) { lyss.x = x; lyss.y = y; lyss.z = z; lyss.yaw = yaw; muller(); vattnet(); if (skurar.length) { const t = tid(); for (const e of [...skurar]) if (t - e.sist > 0.3) skurKlar(e); } }
  function volym(v) { if (ut) ut.gain.value = v; if (knappar) knappar.gain.value = v; }
  // Menyn är öppen: världen tonas bort men ljudmotorn går, så att knapparna hörs. stäng = true gör om det till vanlig paus (sidan göms).
  function meny(oppen) { iMeny = !!oppen; if (!ctx) return; if (!oppen) paus(false); stallVarld(oppen ? 0.12 : 0.25); }
  // Har spelaren fallit blir världen svag och dov tills hen är på benen igen. Anropas varje bildruta.
  function medveten(v) { if (v === vaken) return; vaken = v; if (!v) { if (egenSkur) skurSlutar(); knapp('du_foll'); } stallVarld(v ? 0.5 : 0.3); }
  // Kulan i repris (js/repris.js): 'flyg' = världen låter dov och långt borta, 'traff' = allt hörs klart igen (också för den som föll), '' = filmen är slut.
  let filmLage = ''; function film(l) { filmLage = l || ''; stallVarld(l === 'flyg' ? 0.2 : 0.06); }
  function stallVarld(tona) {
    if (!ctx || !varld) return; const t = ctx.currentTime, flyg = filmLage === 'flyg', dampa = !vaken && !filmLage && harNy('du_foll'); hall(varld.gain); varld.gain.linearRampToValueAtTime(iMeny ? 0 : dampa ? 0.15 : flyg ? 0.7 : 1, t + tona);
    hall(dov.frequency); dov.frequency.exponentialRampToValueAtTime(dampa ? 600 : flyg ? 800 : 20000, t + tona);
  }
  // Bakgrunden: strid = false stänger av striden långt borta (övningsbanan). Utan värde läses bara inställningen om.
  function bakgrund(o = {}) { if (o.strid !== undefined) strid = !!o.strid; stallSlingor(); }
  function paus(pa) { if (!ctx) return; try { const p = pa ? ctx.suspend() : upplast ? ctx.resume() : null; if (p && p.catch) p.catch(() => {}); } catch (e) { /* inget */ } }
  // Kamraternas steg från gruppens mitt. antal = hur många som rör sig, styrka 0–1 efter farten. Anropas några gånger i sekunden, och med antal 0 när ingen går.
  function kompissteg(antal, underlag = 'gras', pos = null, styrka = 1) {
    if (!ctx || !upplast) return; const q = KOMPISSTEG, y = yta(underlag), d = pos ? avstand(pos) : 99, fil = antal > 0 && d < q.langst ? q.fil(y, antal) : '', t = ctx.currentTime;
    if (kst && kst.fil !== fil) { const g = kst.g.gain; hall(g); g.linearRampToValueAtTime(0, t + q.tona); try { kst.s.stop(t + q.tona + 0.05); } catch (e) { /* redan stoppad */ } kst = null; }
    if (!kst && fil && buf[fil]) { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf[fil]; s.loop = true; s.loopStart = q.fran; s.loopEnd = q.till; g.gain.value = 0; s.connect(g); g.connect(allt); try { s.start(0, q.fran + Math.random() * (q.till - q.fran)); kst = { fil, s, g }; } catch (e) { /* inga steg */ } }
    if (kst) kst.g.gain.setTargetAtTime(q.volym * styrka * q.ref / (q.ref + d), t, q.tona / 3);
  }
  // Lösa ljud som hör till en modul och inte till ljudkartan (kattens jamande, vattnet ur tunnorna). Anropas innan första trycket: då packas de upp med de andra.
  // Saknas filen är det tyst.
  // Ligger ljudet i en banas mapp måste banans paket vara hämtat först. Annars finns filen inte på den byggda sidan.
  // bana: filen ligger i den banans paket fast den hör till en annan mapp (BARA_BANAN i verktyg/bygg_lank.mjs).
  function extra(namn, fil, bana = (/^banor\/([a-z]+)\//.exec(fil) || [])[1]) { if (!ctx && !ra[namn]) ra[namn] = Promise.resolve(bana ? laddare.bana(bana) : null).then(() => laddare.buffert(fil)).catch(() => null); }
  S.katt = pos => spela('katt_mjau', { pos, ref: 9, volym: 0.9, slump: 0.08 });
  // Lastbilens motor (js/lastbil.js): en slinga som följer bilen. styrka 0 eller pos null = den tystnar. varv 0–1 = tomgång till full fart.
  // Finns ingen inspelad fil (lastbil_motor) räknas slingan ut här: sextio tändningar på 1,6 sekunder, med avgasrörets mullrande under.
  const motorer = {}; function motorslinga() {
    const sr = ctx.sampleRate, n = Math.floor(sr * 1.6), b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0), m = Math.floor(sr * 0.075), slag = [1, 0.8, 0.93, 0.74, 0.97, 0.84]; let fr = 7; const brus = () => (fr = (fr * 16807) % 2147483647) / 1073741823.5 - 1;
    for (let k = 0; k < 60; k++) { const i0 = Math.floor(k * n / 60 + brus() * sr * 0.0006), v = slag[k % 6] * (0.92 + 0.08 * brus()), f = 72 + 7 * brus(); let lp = 0; for (let i = 0; i < m; i++) { const t = i / sr, u = Math.exp(-t * 46), w = Math.exp(-t * 150); lp += (brus() - lp) * 0.22; d[(i0 + i + n) % n] += v * (Math.sin(6.2832 * f * t) * u * 0.62 + Math.sin(6.2832 * f * 2.03 * t + 0.6) * u * 0.27 + lp * w * 0.9); } }
    for (let i = 0; i < n; i++) d[i] += 0.05 * Math.sin(6.2832 * 230 * i / sr) * (0.6 + 0.4 * Math.sin(6.2832 * 5 * i / sr)); let mx = 0; for (let i = 0; i < n; i++) mx = Math.max(mx, Math.abs(d[i])); for (let i = 0; i < n; i++) d[i] *= 0.85 / mx; return b;
  }
  // En slinga utan skarv, hur telefonen än packar upp mp3-filen: tystnaden i ändarna tas bort, och slutet tonas över i början där vågorna passar ihop.
  function utanSkarv(b) {
    const sr = b.sampleRate, d = b.getChannelData(0); let a = 0, z = d.length - 1; while (a < z && Math.abs(d[a]) < 0.004) a++; while (z > a && Math.abs(d[z]) < 0.004) z--; const X = Math.floor(sr * 0.12); let n = z - a + 1 - X, bast = -Infinity, skift = 0; if (n < sr) return b;
    for (let k = 0; k < sr * 0.03; k += 2) { let c = 0; for (let q = 0; q < X; q += 4) c += d[a + q] * d[a + n - k + q]; if (c > bast) { bast = c; skift = k; } } n -= skift;
    const u = ctx.createBuffer(1, n, sr), o = u.getChannelData(0); for (let q = 0; q < n; q++) o[q] = d[a + q]; for (let q = 0; q < X; q++) o[q] = d[a + q] * q / X + d[a + n + q] * (1 - q / X); return u;
  }
  // Motorn: tomgången och motorn under last tonas in i varandra efter farten. Saknas filerna går den på det egna ljudet. Mellanregistret lyfts, annars hörs den inte i en telefon.
  S.motor = (pos, styrka = 1, varv = 0, id = 'lastbil') => {      // id: lastbilen eller kurirens motorcykel ('mc'). Saknas motorcykelns egna ljud går lastbilens fortare
    if (!ctx || !upplast) return; const t = ctx.currentTime, egen = buf[id + '_tomgang'] && buf[id + '_last'], F = egen ? id : 'lastbil', snabb = egen ? 1 : id === 'mc' ? 1.7 : 1; let mot = motorer[id]; if (!pos || !(styrka > 0)) { if (mot) mot.g.gain.setTargetAtTime(0, t, 0.3); return; }
    if (!mot) {
      const lp = ctx.createBiquadFilter(), eq = ctx.createBiquadFilter(), g = ctx.createGain(), pn = ctx.createStereoPanner ? ctx.createStereoPanner() : null, tva = buf[F + '_tomgang'] && buf[F + '_last']; lp.type = 'lowpass'; lp.frequency.value = 900; eq.type = 'peaking'; eq.frequency.value = 620; eq.Q.value = 0.5; eq.gain.value = tva ? 8 : 0; g.gain.value = 0;
      const s = (tva ? [utanSkarv(buf[F + '_tomgang']), utanSkarv(buf[F + '_last'])] : [motorslinga()]).map((b, i) => { const q = ctx.createBufferSource(), v = ctx.createGain(); q.buffer = b; q.loop = true; v.gain.value = i ? 0 : 1; q.connect(v); v.connect(eq); return { q, v }; }); eq.connect(lp); lp.connect(g); if (pn) { g.connect(pn); pn.connect(allt); } else g.connect(allt);
      try { for (const x of s) x.q.start(0, Math.random()); } catch (e) {
        for (const x of s) try { x.q.stop(); } catch { /* startade aldrig */ }
        return;
      } mot = motorer[id] = { s, g, lp, pn };
    }
    const p = plats(pos, 48), tva = mot.s.length > 1, k = Math.min(1, varv / 0.4), m = k * k * (3 - 2 * k); mot.g.gain.setTargetAtTime((tva ? 2.4 : 1.15) * (egen && id === 'mc' ? 1.55 : 1) * p.niva * styrka * (0.62 + 0.38 * varv), t, 0.12); mot.lp.frequency.setTargetAtTime(Math.min(tva ? 4200 : 2600, p.lp), t, 0.2); if (mot.pn) mot.pn.pan.setTargetAtTime(p.pan, t, 0.1);
    if (tva) { mot.s[0].v.gain.setTargetAtTime(1 - m, t, 0.12); mot.s[1].v.gain.setTargetAtTime(m, t, 0.12); mot.s[0].q.playbackRate.setTargetAtTime((0.92 + 0.6 * varv) * snabb, t, 0.3); mot.s[1].q.playbackRate.setTargetAtTime((0.68 + 0.42 * varv) * snabb, t, 0.3); } else mot.s[0].q.playbackRate.setTargetAtTime(0.62 + 0.62 * varv, t, 0.3);
  };
  S.bil = (namn, pos, volym = 1, fordon = 'lastbil') => spela(fordon + '_' + namn, { pos, ref: 26, volym, slump: 0.06 });      // lastbilen: broms, stannar, baklam, dorr, dack. Motorcykeln ('mc'): gas, stannar, valter
  // Slingor som hör till en plats (js/gardsljud.js): styrkan följer avståndet och är helt borta vid ut meter. Den som varit tyst en stund stängs av. pos null = tona ut.
  const lokala = new Map(), hela = new Map();
  // hel = slingans längd i sekunder: den spelas orörd och följer fas, så att tuggandet går i takt med kons käke. Skiljer det för mycket börjar den om, annars skyndar den på eller väntar in.
  const avbrutna = q => { q.g.gain.setTargetAtTime(0, ctx.currentTime, 0.02); q.s.onended = () => { q.s.disconnect(); q.g.disconnect(); if (q.pn) q.pn.disconnect(); }; try { q.s.stop(ctx.currentTime + 0.15); } catch (e) { /* redan stoppad */ } };
  S.slinga = (id, namn, pos, { ref = 4, ut: grans = 14, volym: v = 1, hel = 0, fas = 0 } = {}) => {
    if (!ctx || !upplast) return; const t = ctx.currentTime, b = buf[namn], p = pos && b ? plats(pos, ref) : null, styrka = p ? v * p.niva * Math.max(0, Math.min(1, (grans - p.d) / (grans * 0.45))) * (inne ? 0.35 : 1) * (I.bakgrund ?? 1) : 0; let q = lokala.get(id);
    if (q && hel && p) { q.f = (q.f + (t - q.tf) * q.takt) % hel; q.tf = t; let d = (fas - q.f) % hel; if (d > hel / 2) d -= hel; else if (d < -hel / 2) d += hel; if (Math.abs(d) > 0.3 && t - q.t0 > 2) { avbrutna(q); lokala.delete(id); q = null; } else q.s.playbackRate.value = q.takt = 1 + Math.max(-0.07, Math.min(0.07, d * 0.8)); }
    if (!q) {
      if (styrka < 0.008) return; if (!hel && !hela.has(namn)) hela.set(namn, utanSkarv(b)); const d0 = hel && b.duration - hel > 0.015 ? 0.02506 : 0;      // d0: telefoner som lämnar kvar mp3-filens tysta början hoppar över den
      const s = ctx.createBufferSource(), g = ctx.createGain(), pn = ctx.createStereoPanner ? ctx.createStereoPanner() : null; s.buffer = hel ? b : hela.get(namn); s.loop = true; if (hel) { s.loopStart = d0; s.loopEnd = Math.min(b.duration, d0 + hel); } g.gain.value = 0; s.connect(g); if (pn) { g.connect(pn); pn.connect(allt); } else g.connect(allt);
      try { s.start(0, hel ? d0 + fas % hel : Math.random() * s.buffer.duration * 0.9); } catch (e) { return; } q = { s, g, pn, sist: t, t0: t, f: fas % (hel || 1), tf: t, takt: 1 }; lokala.set(id, q);
    }
    q.g.gain.setTargetAtTime(styrka, t, 0.22); if (q.pn && p) q.pn.pan.setTargetAtTime(p.pan * 0.85, t, 0.18);
    if (styrka > 0.004) q.sist = t; else if (t - q.sist > 5) { try { q.s.stop(); } catch (e) { /* redan stoppad */ } q.s.disconnect(); q.g.disconnect(); if (q.pn) q.pn.disconnect(); lokala.delete(id); }
  };
  let rinn = null;      // vattnet: en slinga som följer den närmaste strålen
  S.rinner = (pos, styrka) => {
    if (!ctx || !upplast) return; const t = ctx.currentTime, b = buf.vatten_rinner; if (!pos || !b) { if (rinn) rinn.g.gain.setTargetAtTime(0, t, 0.25); return; }
    if (!rinn) { const s = ctx.createBufferSource(), g = ctx.createGain(), pn = ctx.createStereoPanner ? ctx.createStereoPanner() : null; s.buffer = b; s.loop = true; s.loopStart = 0.2; s.loopEnd = Math.min(5.2, b.duration); g.gain.value = 0; s.connect(g); if (pn) { g.connect(pn); pn.connect(allt); } else g.connect(allt); try { s.start(0, 0.2 + Math.random() * 4); } catch (e) { return; } rinn = { s, g, pn }; }
    const p = plats(pos, 2.2); rinn.g.gain.setTargetAtTime(0.5 * p.niva * (0.35 + 0.65 * styrka), t, 0.12); if (rinn.pn) rinn.pn.pan.setTargetAtTime(p.pan, t, 0.1);
  };
  return { get kontext() { return ctx && { ctx, ut: knappar }; }, hamta, lasUpp, extra, spela, puff, ton, grupp, S, kompissteg, meny, medveten, film, filmljud(tid) { ny('forbi_langt', { vag: 'knapp', takt: 0.34, volym: 0.8 }); ny('forbi_nara', { vag: 'knapp', takt: 0.5, volym: 0.55, fordrojning: Math.max(0, tid - 0.45) }); }, markAv(f) { mark = f; }, harNy, rum(namn) { if (rum) rum.satt(namn); const i = INNE.test(namn); if (i !== inne) { inne = i; stallSlingor(); } }, vattenbryn(lista, y = 0) { bryn = lista && lista.length ? lista : null; brynY = y; }, get brynet() { return bryn ? { ...brynet } : null; }, get rummet() { return rum ? rum.plats : ''; }, lyssnare, volym, bakgrund, paus, matt, get igang() { return !!ctx && upplast && ctx.state === 'running'; }, get finns() { return !!AC; }, get laddade() { return Object.keys(buf).length; }, get slingorna() { return [...lokala].map(([k, q]) => k + ':' + q.g.gain.value.toFixed(3)); }, get minne() { let mb = 0; for (const b of Object.values(buf)) mb += (b.length || 0) * (b.numberOfChannels || 1) * 4 / 1e6; return { mb: Math.round(mb * 10) / 10, vantar: Object.keys(ra).length }; } };
}
