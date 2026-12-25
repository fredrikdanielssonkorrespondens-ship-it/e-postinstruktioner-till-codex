// Panorama 12 – "Nya ljud" (på prov, avstängt från början): kulsprutan som en sammanhängande skur, hylsor som låter efter underlaget,
// och kråkor som lyfter. Filerna kommer från ljudchatten och är fria (CC0), se KALLOR.md. De väntar på Fredriks ja för hur de låter.
// Kulsprutan: en riktig skur ligger i en slinga så länge det skjuts. När skuren tar slut byts den mot en egen fil med sista skottet och ekot.
import { valj, dbTillStyrka, MIX } from './ljudkarta.js';
import { stegunderlag } from './mark.js';
const serie = (namn, n) => Array.from({ length: n }, (_, i) => namn + '_' + String(i + 1).padStart(2, '0'));

export const SKUR = {
  fil: 'kulspruta_mg42_fri_skur_b', slut: 'kulspruta_mg42_fri_slut_b',
  forsta: 0.0006,          // sekunder in i filen där första skottet börjar
  takt: 0.04998,           // sekunder mellan skotten i filen (1 200 skott i minuten, som en riktig MG 42)
  loopStart: 0.4486, loopSlut: 3.9471,      // slingan i filen: 70 skott
  volym: 0.8,              // styrka (1 = filens egen). Andras kulsprutor gångras med MIX.andras, som alla andras skott
  ref: 70,                 // meter där ljudet hörs hälften så starkt
  toning: 0.012,           // sekunder: så fort tonas slingan över i slutfilen
  marginal: 0.006,         // är nästa skott i slingan närmare än så byts det i stället precis på det skottet
  vakt: 0.3,               // sekunder utan nytt skott: då avslutas skuren ändå (skytten föll, eller vapnet tog slut)
  sammaInom: 5,            // meter: ett skott så nära en pågående skur hör till den
  max: 3                   // så många skurar kan låta samtidigt. Fler än så får det gamla ljudet, ett per skott
};
export const HYLSOR = {
  jord: { filer: serie('hylsa_jord_a', 4), volym: 0.6, ton: 0.1, db: 3, ref: 5 },      // dov duns mot jord och gräs. På grus används det gamla ljudet
  regn: { grus: { fil: 'hylsregn_sten_a', slut: 'hylsregn_sten_slut_a', volym: 0.5 }, jord: { fil: 'hylsregn_jord_a', slut: 'hylsregn_jord_slut_a', volym: 0.85 } },
  loopStart: 0.25, loopSlut: 3.25,      // slingan i regnfilerna
  droj: 0.35,              // sekunder från skottet tills hylsan når marken
  toning: 0.15,            // sekunder: så fort tonas regnet ut när skuren är slut
  regnFran: 4              // från det skottet i en skur ersätter regnet ett ljud per hylsa
};
export const FAGELLJUD = { lyfter: { filer: serie('flock_lyfter_a', 2), volym: 0.9, ton: 0.05, db: 1, ref: 30 } };
export const NYA_FILER = [SKUR.fil, SKUR.slut, ...HYLSOR.jord.filer, ...Object.values(HYLSOR.regn).flatMap(r => [r.fil, r.slut]), ...FAGELLJUD.lyfter.filer];

// Var i takten slingan är efter langd sekunder: k = vilket skott som låter nu (0 = det första, −1 = inget än), e = sekunder sedan det började.
export function slingplats(langd, K = SKUR) { if (langd < K.forsta) return { k: -1, e: 0 }; const x = (langd - K.forsta) / K.takt, k = Math.floor(x + 1e-9); return { k, e: Math.max(0, (x - k) * K.takt) }; }
// Hur många skott som har börjat låta i slingan efter så många sekunder.
export function skottISlinga(langd, K = SKUR) { return slingplats(langd, K).k + 1; }
// Hur skuren ska avslutas när den har låtit i langd sekunder. Slutfilen börjar med ett skott och fortsätter med ekot.
//   vanta 0: slutfilen tar över mitt i det skott som just låter (fran sekunder in i filen), så att inget extra skott hörs.
//   vanta > 0: nästa skott är för nära för en mjuk övergång. Då byts det precis på det skottet, och slutfilens skott ersätter slingans.
export function slutlage(langd, K = SKUR) {
  if (langd < K.forsta) return { vanta: K.forsta - langd, fran: 0, toning: 0 };
  const e = slingplats(langd, K).e, kvar = K.takt - e;
  if (kvar < K.marginal) return { vanta: kvar, fran: 0, toning: Math.min(0.004, K.takt / 4) };
  return { vanta: 0, fran: e, toning: Math.min(K.toning, kvar - 0.002) };
}
// Skotten man hinner höra i en skur som avslutas efter langd sekunder.
export function hordaSkott(langd, K = SKUR) { const l = slutlage(langd, K); return skottISlinga(langd, K) + (l.vanta > 0 ? 1 : 0); }
export const hylsjord = underlag => underlag !== 'grus';                      // jord och gräs får det nya dova ljudet
export const regnsort = underlag => underlag === 'grus' ? 'grus' : 'jord';    // grus låter som sten

// L = det som ljud.js lånar ut: tid(), ctx(), buf (namn → avkodad fil), plats(pos, ref), kedja(kalla, o, p), spela(namn, o), lyss, igang().
export function skapaNyaLjud(L) {
  const skurar = [], forra = new Map(), matt = { skurar: 0, slut: 0, vaktade: 0, regn: 0, hylsor: 0, faglar: 0 };
  let pa = false, haller = null, egen = null, egenSlut = -9;
  const underlag = () => stegunderlag(L.lyss.x, L.lyss.z);
  function spelaGrupp(g, o = {}) {
    const i = valj(g.filer.length, forra.get(g) ?? -1); forra.set(g, i);
    return L.spela(g.filer[i], { ref: g.ref, ...o, volym: g.volym * (o.volym ?? 1) * dbTillStyrka((Math.random() * 2 - 1) * (g.db || 0)), takt: (o.takt || 1) * (1 + (Math.random() * 2 - 1) * (g.ton || 0)) });
  }
  function hitta(pos) { let b = null, bd = SKUR.sammaInom; for (const s of skurar) { if (s.egen) continue; const d = Math.hypot(s.pos.x - pos.x, (s.pos.y ?? 0) - (pos.y ?? 0), s.pos.z - pos.z); if (d < bd) { bd = d; b = s; } } return b; }
  function starta(pos) {
    const ctx = L.ctx(), b = L.buf[SKUR.fil]; if (!ctx || !b || !L.buf[SKUR.slut] || !L.igang() || skurar.length >= SKUR.max) return null;
    const p = L.plats(pos, SKUR.ref), volym = SKUR.volym * (pos ? MIX.andras : 1), kalla = ctx.createBufferSource(); kalla.buffer = b; kalla.loop = true; kalla.loopStart = SKUR.loopStart; kalla.loopEnd = SKUR.loopSlut;
    const g = L.kedja(kalla, { volym }, p), t0 = L.tid() + 0.005 + p.vant; try { kalla.start(t0); } catch (e) { return null; }
    const s = { egen: !pos, pos: pos ? { x: pos.x, y: pos.y, z: pos.z } : null, kalla, g, p, volym, niva: g.gain.value, t0, senast: L.tid(), skott: 1, regn: null }; skurar.push(s); matt.skurar++; return s;
  }
  function regnStart(s) {
    const ctx = L.ctx(), sort = HYLSOR.regn[regnsort(underlag())], b = L.buf[sort.fil]; if (!ctx || !b) return;
    const kalla = ctx.createBufferSource(); kalla.buffer = b; kalla.loop = true; kalla.loopStart = HYLSOR.loopStart; kalla.loopEnd = HYLSOR.loopSlut;
    const g = L.kedja(kalla, { volym: sort.volym }, L.plats(null, 6)), t = L.tid() + HYLSOR.droj; try { kalla.start(t); } catch (e) { return; }
    s.regn = { kalla, g, sort, niva: g.gain.value }; matt.regn++;
  }
  function avsluta(s, vaktad) {
    const i = skurar.indexOf(s); if (i < 0) return; skurar.splice(i, 1); if (s === egen) { egen = null; egenSlut = L.tid(); }
    const ctx = L.ctx(), tS = Math.max(L.tid() + 0.005 + s.p.vant, s.t0), lage = slutlage(tS - s.t0), tByt = tS + lage.vanta;
    try {
      if (lage.vanta > 0) { s.g.gain.setValueAtTime(s.niva, Math.max(L.tid(), tByt - lage.toning)); s.g.gain.linearRampToValueAtTime(0, tByt); s.kalla.stop(tByt + 0.01); }
      else { s.g.gain.setValueAtTime(s.niva, tS); s.g.gain.linearRampToValueAtTime(0, tS + lage.toning); s.kalla.stop(tS + lage.toning + 0.01); }
      const slut = ctx.createBufferSource(); slut.buffer = L.buf[SKUR.slut]; const g2 = L.kedja(slut, { volym: s.volym }, s.p);
      if (lage.vanta === 0) { g2.gain.setValueAtTime(0, tS); g2.gain.linearRampToValueAtTime(s.niva, tS + lage.toning); }
      slut.start(tByt, lage.fran);
    } catch (e) { try { s.kalla.stop(); } catch (e2) { /* redan stoppad */ } }
    if (s.regn) {       // hylsorna faller en stund till, sedan tonar regnet ut och de sista hylsorna hörs
      const r = s.regn, tR = tByt + HYLSOR.droj;
      try { r.g.gain.setValueAtTime(r.niva, tR); r.g.gain.linearRampToValueAtTime(0, tR + HYLSOR.toning); r.kalla.stop(tR + HYLSOR.toning + 0.02); } catch (e) { try { r.kalla.stop(); } catch (e2) { /* redan stoppad */ } }
      L.spela(r.sort.slut, { volym: r.sort.volym, ref: 6, fordrojning: tR - L.tid() });
    }
    matt.slut++; if (vaktad) matt.vaktade++;
  }
  return {
    matt, get pa() { return pa; }, get aktiva() { return skurar.length; },
    // Slår på eller av de nya ljuden. hallerIn = en funktion som säger om spelaren håller avtryckaren inne och vapnet kan skjuta.
    satt(nu, hallerIn) { pa = !!nu; if (hallerIn !== undefined) haller = hallerIn; if (!pa) for (const s of [...skurar]) avsluta(s); },
    // Ett skott ur en kulspruta. Utan plats är det spelarens eget. Ger sant om skuren låter härifrån: då ska inget ljud per skott spelas.
    skott(pos, forst) {
      if (!pa) return false; let s = pos ? hitta(pos) : egen;
      if (s && pos && forst) { avsluta(s); s = null; }       // en ny skur från samma plats innan den förra hann avslutas
      if (!s) { s = starta(pos); if (!s) return false; if (!pos) egen = s; return true; }
      s.senast = L.tid(); s.skott++; if (s.egen && s.skott === HYLSOR.regnFran) regnStart(s); return true;
    },
    // Skuren är slut. Ger sant om den avslutades här (med sitt eget eko): då ska inget annat eko läggas på.
    slut(pos) { if (!pa) return false; const s = pos ? hitta(pos) : egen; if (!s) return !pos && L.tid() - egenSlut < 0.6; avsluta(s); return true; },
    // Varje bildruta: avslutar spelarens skur så fort avtryckaren släpps, och skurar som har tystnat utan besked.
    vakta() {
      if (!skurar.length) return; const nu = L.tid();
      for (let i = skurar.length - 1; i >= 0; i--) { const s = skurar[i], tyst = nu - s.senast; if (tyst > SKUR.vakt || (s.egen && haller && tyst > 0.012 && !haller())) avsluta(s, true); }
    },
    // En tomhylsa når marken. Ger sant om ljudet är omhändertaget här (jordljudet, eller regnet som redan låter).
    hylsa() {
      if (!pa) return false; if (egen && egen.skott >= HYLSOR.regnFran && egen.regn) return true;
      if (!hylsjord(underlag())) return false; matt.hylsor++; spelaGrupp(HYLSOR.jord, { fordrojning: HYLSOR.droj }); return true;
    },
    // Kråkor som lyfter från pos. Ger sant om ljudet spelades.
    faglarLyfter(pos) { if (!pa || !L.buf[FAGELLJUD.lyfter.filer[0]]) return false; matt.faglar++; spelaGrupp(FAGELLJUD.lyfter, { pos }); return true; }
  };
}
