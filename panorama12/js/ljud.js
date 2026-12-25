// Panorama 12 – ljud med Web Audio. Låses upp vid första trycket (krävs på iPhone). Filerna hämtas i förväg och
// avkodas efteråt; saknas en fil används ett enkelt syntetiskt ljud i stället, så att det alltid hörs något.
// Ljud i världen blir svagare, dovare och fördröjda med avståndet (ljudets fart 343 m/s) och hörs åt rätt håll.
import { I } from './installningar.js';

export const LJUDFILER = ['springfield_skott', 'kar98k_skott', 'kar98k_bult', 'bult_cykel', 'explosion_nara', 'explosion_fjarran', 'traff_mark', 'traff_metall', 'hylsor', 'klick_brytare', 'vind_loop', 'skada_egen', 'ww2_explosion_mark', 'uppladdad_explosion_b', 'uppladdad_traff_kort', 'uppladdad_mekanik_kort', 'enfield_skott', 'mg42_salva'];

export function skapaLjud(laddare) {
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext; let ctx = null, ut = null, eko = null, brus = null, upplast = false, vind = null;
  const ra = {}, buf = {}, lyss = { x: 0, y: 0, z: 0, yaw: 0 };
  function hamta() { for (const n of LJUDFILER) ra[n] = laddare.buffert('ljud/' + n + '.mp3'); }
  function bygg() {
    if (ctx || !AC) return; try { ctx = new AC({ latencyHint: 'interactive' }); } catch (e) { try { ctx = new AC(); } catch (e2) { ctx = null; return; } }
    ut = ctx.createGain(); ut.gain.value = I.volym; const komp = ctx.createDynamicsCompressor(); komp.threshold.value = -14; komp.ratio.value = 3.2; komp.attack.value = 0.003; komp.release.value = 0.22; ut.connect(komp); komp.connect(ctx.destination);
    // eko utomhus: två fördröjningar som matar tillbaka lite
    eko = ctx.createGain(); eko.gain.value = 1; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500; eko.connect(lp);
    for (const [tid, niva] of [[0.21, 0.32], [0.43, 0.2]]) { const d = ctx.createDelay(1); d.delayTime.value = tid; const g = ctx.createGain(); g.gain.value = niva; lp.connect(d); d.connect(g); g.connect(ut); }
    const n = ctx.sampleRate * 1.5 | 0; brus = ctx.createBuffer(1, n, ctx.sampleRate); const d = brus.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    for (const namn of Object.keys(ra)) ra[namn].then(ab => { if (!ab) return; const klar = b => { buf[namn] = b; if (namn === 'vind_loop' && upplast) startaVind(); }; try { const p = ctx.decodeAudioData(ab.slice(0), klar, () => {}); if (p && p.catch) p.catch(() => {}); } catch (e) { /* trasig fil: syntljud används */ } });
  }
  // Ska anropas direkt i ett tryck.
  function lasUpp() {
    bygg(); if (!ctx) return false;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* äldre iOS */ }
    try { if (ctx.state !== 'running') ctx.resume(); const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(ctx.destination); s.start(0); } catch (e) { /* inget ljud */ }
    upplast = true; startaVind(); return true;
  }
  function startaVind() { if (vind || !buf.vind_loop || !ctx) return; const s = ctx.createBufferSource(); s.buffer = buf.vind_loop; s.loop = true; const g = ctx.createGain(); g.gain.value = 0.16; s.connect(g); g.connect(ut); try { s.start(); vind = { s, g }; } catch (e) { vind = null; } }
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
    if (!ctx || !upplast) return null; const b = buf[namn]; if (!b) { if (o.reserv) o.reserv(o); return null; }
    const p = plats(o.pos, o.ref ?? 14); if (p.niva * (o.volym ?? 1) < 0.004) return null;
    const s = ctx.createBufferSource(); s.buffer = b; s.playbackRate.value = (o.takt ?? 1) * (o.slump ? 1 + (Math.random() - 0.5) * o.slump : 1); kedja(s, o, p);
    try { s.start(tid() + (o.fordrojning || 0) + p.vant, o.fran || 0); } catch (e) { return null; } return s;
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
  const S = {
    skott(egen, pos) { const namn = egen ? (typeof egen === 'string' ? egen : 'springfield_skott') : 'kar98k_skott'; spela(namn, { volym: egen ? 0.95 : 1.5, pos: egen ? null : pos, ref: 60, eko: egen ? 0.5 : 0.7, slump: 0.05, reserv: () => { puff({ frekvens: 1800, frekvens2: 200, langd: 0.3, volym: 1, typ: 'lowpass', pos, ref: 60, eko: 0.5 }); } }); if (egen) puff({ frekvens: 140, frekvens2: 50, langd: 0.22, volym: 0.5, typ: 'lowpass' }); },
    // Ett skott från motspelaren: det vapnets ljud, hört från platsen där hen står.
    skottFran(namn, pos) { spela(namn || 'kar98k_skott', { volym: 1.5, pos, ref: 60, eko: 0.7, slump: 0.05, reserv: () => { puff({ frekvens: 1800, frekvens2: 200, langd: 0.3, volym: 1, typ: 'lowpass', pos, ref: 60, eko: 0.5 }); } }); },
    // Skur från en kulspruta. Ger ett handtag så att ljudet kan klippas av när skuren slutar.
    salva(pos) { const s = spela('mg42_salva', { volym: pos ? 1.7 : 0.95, pos: pos || null, ref: 70, eko: 0.6, reserv: () => { for (let i = 0; i < 12; i++) puff({ frekvens: 1500, frekvens2: 220, langd: 0.07, volym: 0.8, typ: 'lowpass', pos, ref: 70, fordrojning: i * 0.075 }); } }); return s ? { stopp() { try { s.stop(tid() + 0.05); } catch (e) { /* redan slut */ } } } : null; },
    fjarran(pos) { spela('explosion_fjarran', { volym: 0.75, pos, ref: 160, slump: 0.4 }); },
    ping() { ton(2640, 0.55, 0.16, { eko: 0.2 }); ton(4170, 0.4, 0.09); ton(6240, 0.22, 0.045); puff({ frekvens: 5200, langd: 0.05, volym: 0.2, q: 3 }); },
    torrklick() { spela('klick_brytare', { volym: 0.6, reserv: () => puff({ frekvens: 2600, langd: 0.03, volym: 0.4, q: 4 }) }); },
    rattklick() { puff({ frekvens: 3400, langd: 0.022, volym: 0.34, q: 6, anslag: 0.001 }); ton(1900, 0.02, 0.05); },
    bult() { spela('bult_cykel', { volym: 0.7, reserv: () => { puff({ frekvens: 2200, langd: 0.05, volym: 0.5, q: 3 }); puff({ frekvens: 1500, langd: 0.07, volym: 0.5, q: 3, fordrojning: 0.16 }); } }); },
    mekanik() { spela('uppladdad_mekanik_kort', { volym: 0.6, slump: 0.08, reserv: () => puff({ frekvens: 1900, langd: 0.06, volym: 0.4, q: 3 }) }); },
    fiendeBult(pos) { spela('kar98k_bult', { volym: 0.9, pos, ref: 9 }); },
    hylsa() { spela('hylsor', { volym: 0.22, slump: 0.2, fordrojning: 0.35 }); },
    steg(underlag, styrka = 1) { if (underlag === 'grus') { puff({ frekvens: 2300, frekvens2: 900, langd: 0.11, volym: 0.2 * styrka, q: 0.6 }); puff({ frekvens: 260, langd: 0.07, volym: 0.16 * styrka, typ: 'lowpass' }); } else { puff({ frekvens: 330, frekvens2: 120, langd: 0.1, volym: 0.3 * styrka, typ: 'lowpass' }); puff({ frekvens: 3600, langd: 0.06, volym: 0.035 * styrka, q: 0.5 }); } },
    kryp(underlag, styrka = 1) { puff({ frekvens: underlag === 'grus' ? 1900 : 1100, frekvens2: 500, langd: 0.5, volym: 0.11 * styrka, q: 0.4, anslag: 0.14 }); },
    tyg() { puff({ frekvens: 900, frekvens2: 350, langd: 0.3, volym: 0.16, q: 0.5, anslag: 0.07 }); },
    andas(inn) { puff({ frekvens: inn ? 1500 : 800, frekvens2: inn ? 2400 : 500, langd: inn ? 0.5 : 0.8, volym: 0.07, q: 1.2, anslag: 0.2 }); },
    kast() { puff({ frekvens: 500, frekvens2: 1800, langd: 0.22, volym: 0.2, q: 0.7, anslag: 0.1 }); },
    sprint() { puff({ frekvens: 1100, langd: 0.04, volym: 0.3, q: 2 }); ton(900, 0.06, 0.05); },
    studs(pos, styrka = 1) { puff({ frekvens: 700, langd: 0.07, volym: 0.5 * styrka, q: 1.5, pos, ref: 7 }); ton(1500, 0.05, 0.03 * styrka); },
    traff(material, pos) {
      const o = { pos, ref: 22, slump: 0.25 };
      if (material === 'metall') return spela('traff_metall', { ...o, volym: 1.1, ref: 45, eko: 0.3, reserv: () => { puff({ frekvens: 3200, langd: 0.3, volym: 0.5, q: 9, pos, ref: 45 }); } });
      if (material === 'sten' || material === 'tak') return spela('uppladdad_traff_kort', { ...o, volym: 0.8, takt: 1.15, reserv: () => puff({ frekvens: 2400, frekvens2: 700, langd: 0.09, volym: 0.6, pos, ref: 22 }) });
      if (material === 'tra') { puff({ frekvens: 520, frekvens2: 260, langd: 0.09, volym: 0.75, q: 2.4, pos, ref: 22 }); puff({ frekvens: 2600, langd: 0.03, volym: 0.25, pos, ref: 22 }); return null; }
      if (material === 'sack') return spela('traff_mark', { ...o, volym: 0.5, takt: 0.8, lp: 1400, reserv: () => puff({ frekvens: 300, langd: 0.1, volym: 0.5, typ: 'lowpass', pos, ref: 22 }) });
      if (material === 'kropp') { puff({ frekvens: 380, frekvens2: 150, langd: 0.09, volym: 0.6, typ: 'lowpass', pos, ref: 22 }); return null; }
      return spela('traff_mark', { ...o, volym: 0.7, reserv: () => puff({ frekvens: 700, frekvens2: 200, langd: 0.12, volym: 0.5, pos, ref: 22 }) });
    },
    vissla(pos) { puff({ frekvens: 5200, frekvens2: 1300, langd: 0.16, volym: 0.5, q: 5, pos, ref: 30, anslag: 0.002 }); puff({ frekvens: 2800, langd: 0.012, volym: 0.5, q: 1, pos, ref: 30, anslag: 0.001 }); },
    explosion(pos, d) {
      const nara = Math.max(0, 1 - d / 70), fj = 1 - nara;
      if (nara > 0.02) spela('ww2_explosion_mark', { volym: 1.7 * nara, pos, ref: 40, eko: 0.5, reserv: () => puff({ frekvens: 900, frekvens2: 60, langd: 0.9, volym: 1.2 * nara, typ: 'lowpass', pos, ref: 40, eko: 0.5 }) });
      if (nara > 0.5) spela('explosion_nara', { volym: 0.9 * nara, pos, ref: 40, takt: 1.1 });
      if (fj > 0.05) spela('explosion_fjarran', { volym: 1.5 * fj, pos, ref: 160, eko: 0.6, reserv: () => puff({ frekvens: 300, frekvens2: 50, langd: 1.4, volym: fj, typ: 'lowpass', pos, ref: 160 }) });
      puff({ frekvens: 90, frekvens2: 35, langd: 0.7, volym: 0.9 * (0.3 + nara), typ: 'lowpass', pos, ref: 90 });
    },
    skadad() { spela('skada_egen', { volym: 0.8, reserv: () => puff({ frekvens: 300, frekvens2: 120, langd: 0.25, volym: 0.7, typ: 'lowpass' }) }); },
    ratt() { ton(880, 0.09, 0.09); ton(1320, 0.16, 0.08, { fordrojning: 0.08 }); },
    knapp() { puff({ frekvens: 2000, langd: 0.02, volym: 0.16, q: 3 }); }
  };
  function lyssnare(x, y, z, yaw) { lyss.x = x; lyss.y = y; lyss.z = z; lyss.yaw = yaw; }
  function volym(v) { if (ut) ut.gain.value = v; }
  function vindstyrka(v) { if (vind) vind.g.gain.value = v; }
  function paus(pa) { if (!ctx) return; try { if (pa) ctx.suspend(); else if (upplast) ctx.resume(); } catch (e) { /* inget */ } }
  return { hamta, lasUpp, spela, puff, ton, S, lyssnare, volym, vindstyrka, paus, get igang() { return !!ctx && upplast && ctx.state === 'running'; }, get finns() { return !!AC; }, get laddade() { return Object.keys(buf).length; } };
}
