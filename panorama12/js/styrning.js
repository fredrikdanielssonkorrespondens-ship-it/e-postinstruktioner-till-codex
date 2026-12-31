// Panorama 12 – fingerstyrning (rörelse). Ren logik utan skärm: tar emot "finger ner / flyttat / upp" och håller reda på
// växel, backning och sidsteg. Samma kod används i spelet och i introduktionen, och kan testas för sig.
//   Dra uppåt = gå framåt (en gång till stående = spring).   Kort tryck = sakta ner ett steg.   Håll in = stanna.
//   Dra neråt = stanna. En gång till = backa. Backar man: dra uppåt = stanna, en gång till = framåt.
//   Dra åt sidan = vrid kroppen. Snabbt drag = mer vridning. Samma finger uppåt/neråt = titta upp/ner.
//   Håll fingret i skärmens kantzon = sidsteg åt det hållet. Tryck två gånger och håll = snabbare sidsteg.
// Knapparna för stå, knä och ligg (js/stallknappar.js): ett kort tryck på den man har ger nästa fart, och valjVaxel(n) sätter en fart direkt, också från stillastående.
//   Håll in knappen och dra: åt sidan = rakt åt sidan, fortare ju längre man drar. Uppåt = sakta framåt, neråt = sakta bakåt, snett = båda på en gång. Släpp = stanna.
// Kartläget går åt spelaren: R.led = { yaw, fart } sätts varje bildruta (fart i m/s, utan fart gäller den valda växeln). null släpper.
//   Den släpps av sig själv, med händelsen 'led-slut', så fort spelaren svänger, tar sidsteg, backar, stannar eller drar i en knapp. Att bara ändra farten släpper den inte.
// Kantzonen (ett fält vid vänster och höger kant) är bara till för sidsteg: där räknas varken drag, korta tryck eller "håll in".
import { I, fart } from './installningar.js';

export const STALLNINGAR = ['sta', 'kna', 'ligg'];
export const VAXELNAMN = { sta: ['Står still', 'Smyger', 'Går sakta', 'Går', 'Springer'], kna: ['Sitter still', 'Hukar sakta', 'Hukgång'], ligg: ['Ligger still', 'Kryper mycket sakta', 'Kryper', 'Kryper fort'] };
// Den snabbaste farten i ställningen som den som är sårad klarar (S.sarTak, m/s).
export const hogstaVaxel = S => { const f = farter(S.stallning); let n = f.length - 1; while (n > 1 && f[n] > (S.sarTak ?? Infinity) + 1e-6) n--; return n; };
export const farter = st => st === 'sta' ? [0, fart.del(I.fartSmyg), fart.del(I.fartSakta), fart.del(I.fartGa), I.maxFart] : st === 'kna' ? [0, fart.del(I.fartSmyg), fart.del(I.fartSakta), fart.del(I.fartGa)] : [0, fart.kryp(1), fart.kryp(2), fart.kryp(3), fart.kryp(4)];
export const fartProcent = st => farter(st).map(v => Math.round(v / I.maxFart * 1000) / 10);
// Ett drag i en ställningsknapp: dx, dy = hur långt fingret har gått (bildpunkter), rum = så långt fingret kan gå åt det hållet innan skärmen tar slut.
// Ger { sida: −1..1, fram: −1 | 0 | 1 }. Knapparna sitter nära vänsterkanten: där räcker en kortare väg till full fart.
export const KNAPPDRAG = { dod: 10, fullt: 84, minst: 20, rakt: 0.41, trog: 0.12 };      // dod = så långt händer inget, fullt = full fart, rakt = så snett får man dra och ändå gå rakt (tangens), trog = andel av farten som gäller direkt
export function knappdrag(dx, dy, rum = 999) {
  const D = KNAPPDRAG, ax = Math.abs(dx), ay = Math.abs(dy), ut = { sida: 0, fram: 0 }; if (Math.hypot(ax, ay) < D.dod) return ut;
  const full = Math.max(D.minst, Math.min(D.fullt, rum)), dod = Math.min(D.dod, full * 0.35);
  if (ax > ay * D.rakt && ax > dod * 0.6) ut.sida = Math.sign(dx) * (D.trog + (1 - D.trog) * Math.max(0, Math.min(1, (ax - dod) / (full - dod))));
  if (ay > ax * D.rakt && ay > D.dod * 0.6) ut.fram = dy < 0 ? 1 : -1;
  return ut;
}
export const dragSidfart = st => st === 'ligg' ? fart.kryp(3) : Math.min(fart.del(I.knappSida), farter(st)[st === 'sta' ? 3 : 2]);
export const dragFramfart = st => st === 'ligg' ? fart.kryp(1) : fart.del(I.knappFram);
const normalVaxel = st => st === 'sta' ? 3 : st === 'kna' ? 2 : 3;
export const backFart = st => st === 'sta' ? I.backFart : st === 'kna' ? I.backFart * I.knaFaktor : fart.kryp(1);
// Vilken kantzon ett tryck hamnar i: -1 = vänster kant, 1 = höger kant, 0 = mitten. bredd = skärmens bredd i bildpunkter.
// Med y och höjd räknas zonen bara mellan KANT_Y, så att kartan uppe och knapparna nere går fria.
export const KANT_Y = [0.24, 0.8];
export const kantzon = (x, bredd, y, hojd) => { if (hojd && (y < hojd * KANT_Y[0] || y > hojd * KANT_Y[1])) return 0; const k = bredd * I.kantZon / 100; return x < k ? -1 : x >= bredd - k ? 1 : 0; };
export const sidFart = (st, snabb = false) => st === 'ligg' ? Math.min(fart.sidled(), fart.kryp(snabb ? 3 : 2)) : !snabb ? fart.sidled() : Math.max(fart.sidled(), fart.sidledSnabb() * (st === 'kna' ? I.knaFaktor : 1));

// Hur mycket kroppen vrids (grader) av ett drag på dx bildpunkter. Långsamt drag: vridGrader över hela skärmen.
// Snabbt drag ger extra vridning. Mest när man står still (nästan helt om), och allt mindre ju fortare man går eller springer.
export function vridning(dx, fingerfart, bredd, hojd, gangfart) {
  const kort = Math.min(bredd, hojd), k = Math.max(0, Math.min(1, (fingerfart / kort - 1) / 1.6)), snabbt = k * k * (3 - 2 * k), kvar = 1 - 0.9 * Math.min(1, Math.abs(gangfart) / I.maxFart);
  return dx / bredd * I.vridGrader + dx / kort * I.snabbVrid * snabbt * kvar;
}
export const VRID_MAX = 175;          // ett enda drag vrider aldrig mer än så här många grader

export function skapaRorelse(vidHandelse = () => {}) {
  const S = { stallning: 'sta', vaxel: 0, back: false, utanOrk: false, sida: 0, sidaSnabb: false, vridDx: 0, vridDy: 0, vridFart: 0, v: 0, vs: 0, paus: 0, drag: null, tak: Infinity, sarTak: Infinity, still: false };      // still: står helt stilla, vad fingrarna än gör. drag: man drar i en ställningsknapp. tak: högsta farten just nu (hörnläget bromsar in). sarTak: den som är sårad kommer inte upp i mer (js/spelare.js)
  const fingrar = new Map(); let yttre = 0, kantTryck = { kant: 0, t: -9 }, led = null, dragPa = false, dragSlut = false;                  // yttre = sidsteg från tangenterna (A och D)
  const sag = (typ) => vidHandelse(typ, S);
  function slappLed() { if (!led) return; led = null; sag('led-slut'); }
  // Ett drag uppåt medan man backar stannar helt. Nästa drag uppåt går framåt. (Fredriks önskemål 27 december.)
  function framat() { if (S.back || S.drag && S.drag.fram < 0) return stanna(); S.drag = null; if (S.stallning === 'sta' && S.vaxel >= 3) { if (S.utanOrk) { S.vaxel = 3; sag('utan-ork'); return; } S.vaxel = 4; } else S.vaxel = S.vaxel >= normalVaxel(S.stallning) ? farter(S.stallning).length - 1 : normalVaxel(S.stallning); sag('framat'); }      // ett svep till ger den snabbaste farten i ställningen
  // Väljer en fart direkt i den ställning man har: 1 = den långsammaste. 0 = stanna.
  function valjVaxel(n) { if (n <= 0) return stanna(); S.drag = null; S.back = false; n = Math.min(n, farter(S.stallning).length - 1); if (S.stallning === 'sta' && n === 4 && S.utanOrk) { S.vaxel = 3; sag('utan-ork'); return; } const fler = n !== S.vaxel; S.vaxel = n; if (fler) sag(n === 4 && S.stallning === 'sta' ? 'framat' : 'fart'); }
  function sakta() { if (S.back) { S.back = false; S.vaxel = 0; sag('stanna'); return; } if (S.vaxel > 1) { S.vaxel--; sag('sakta'); } else sag('sakta-botten'); }
  function stanna() { S.vaxel = 0; S.back = false; if (S.drag) { S.drag = null; dragSlut = dragPa; } slappLed(); sag('stanna'); }
  // Ett drag neråt medan man går stannar. Nästa drag neråt backar.
  function bakat() { if (S.vaxel > 0) return stanna(); if (S.back) return; slappLed(); S.drag = null; S.back = true; S.vaxel = 0; sag('backa'); }
  // Knappdraget. dra(null) = fingret är släppt: då stannar man. Har något annat stannat soldaten (stoppknappen, ett hushörn) gäller draget inte förrän fingret har släppts.
  function dra(d) {
    if (!d) { dragPa = dragSlut = false; if (S.drag) { S.drag = null; S.vaxel = 0; S.back = false; sag('drag-slut'); } return; } dragPa = true; if (dragSlut) return;
    if (!d.sida && !d.fram) { if (S.drag) { S.drag.sida = S.drag.fram = 0; S.drag.fart = null; S.vaxel = 0; } return; }
    if (!S.drag) { slappLed(); S.vaxel = 0; S.back = false; S.drag = { sida: 0, fram: 0 }; sag('drag'); } S.drag.sida = d.sida; S.drag.fram = d.fram; S.drag.fart = d.fart || null; S.vaxel = d.spring && !S.utanOrk ? 4 : 0;      // styrspaken (js/spak.js) bestämmer farten själv
  }
  // sidsteg: summan av fingrarna i kantzonerna och tangenterna. Ett finger på var kant tar ut varandra.
  function raknaSida() { let k = 0, snabb = false; for (const f of fingrar.values()) if (f.typ === 'kant') { k += f.kant; snabb = snabb || f.snabb; } S.sidaSnabb = snabb; const r = Math.sign(Math.sign(k) + yttre); if (r !== S.sida) { S.sida = r; if (r) slappLed(); sag(r ? 'sidled' : 'sidled-slut'); } }
  function sida(r) { yttre = Math.sign(r) || 0; raknaSida(); }
  // Hörnläget (js/horn.js) stannar soldaten fast fingret ligger kvar i kantzonen: fingret räknas som släppt tills det lyfts och sätts ner igen.
  function slappSida() { for (const f of fingrar.values()) if (f.typ === 'kant') f.typ = 'slut'; yttre = 0; raknaSida(); if (S.drag) { S.drag = null; dragSlut = dragPa; } }
  // fingrar
  // kant: -1 eller 1 när fingret sätts ner i en kantzon (se kantzon ovan). Då är fingret ett sidstegsfinger tills det lyfts.
  function ner(id, x, y, t, kant = 0) { kant = Math.sign(kant) || 0; fingrar.set(id, { x0: x, y0: y, t0: t, typ: kant ? 'kant' : null, kant, snabb: !!kant && kantTryck.kant === kant && t - kantTryck.t <= I.dubbelTid }); if (kant) raknaSida(); }
  // Vridning: hur långt fingret gått sedan sist (vridDx, vridDy) och hur fort det rör sig åt sidan (vridFart, bildpunkter/s, mätt över de senaste 90 ms).
  const DODYTA = 26;                  // så långt får fingret glida uppåt eller neråt under ett sidodrag utan att blicken följer med
  function vrider(f, x, y, t) {
    f.sp.push([t, x]); while (f.sp.length > 2 && t - f.sp[1][0] > 0.09) f.sp.shift(); const dt = t - f.sp[0][0]; S.vridFart = dt > 0.004 ? Math.abs(x - f.sp[0][1]) / dt : 0;
    const h = y - f.y0, u = Math.sign(h) * Math.max(0, Math.abs(h) - DODYTA); S.vridDx = x - f.xv; S.vridDy = u - f.uv; f.xv = x; f.uv = u; if (S.vridDx || S.vridDy) sag('vrid');
  }
  function flytt(id, x, y, t = 0) {
    const f = fingrar.get(id); if (!f) return; if (f.typ === 'vrid') return vrider(f, x, y, t); if (f.typ) { return; } const dx = x - f.x0, dy = y - f.y0;
    if (Math.hypot(dx, dy) < I.dragTroskel) return;
    if (I.spakPa && Math.abs(dy) >= Math.abs(dx)) { f.typ = 'slut'; return; }      // med styrspaken går man bara med spaken: resten av skärmen vrider
    if (Math.abs(dy) >= Math.abs(dx)) { f.typ = 'lodratt'; if (dy < 0) framat(); else bakat(); } else { f.typ = 'vrid'; f.xv = f.x0 + Math.sign(dx) * Math.min(Math.abs(dx), 14); f.uv = 0; f.sp = [[f.t0, f.x0]]; slappLed(); sag('vrid-start'); vrider(f, x, y, t); }
  }
  function upp(id, t) { const f = fingrar.get(id); if (!f) return; fingrar.delete(id); if (f.typ === 'kant') { kantTryck = { kant: t - f.t0 <= I.dubbelTid ? f.kant : 0, t }; return raknaSida(); }
    if (!f.typ && !I.spakPa) { if (t - f.t0 < I.hallTid) sakta(); else stanna(); } }      // släpptes fingret efter lång tid utan att klockan hunnit slå till räknas det ändå som "håll in"
  function avbryt(id) { const f = fingrar.get(id); fingrar.delete(id); if (f && f.typ === 'kant') raknaSida(); }
  // tid: håll in = stanna (slår till medan fingret ligger kvar)
  // Fingret måste ha setts av minst en tidigare koll. Annars kan ett drag tolkas som "håll in" om bilden hackar till just när fingret sätts ner.
  function tick(t) { if (I.spakPa) return; for (const f of fingrar.values()) if (!f.typ) { if (f.sedd && t - f.t0 >= I.hallTid) { f.typ = 'hall'; stanna(); } f.sedd = true; } }
  function sattStallning(ny) { if (!STALLNINGAR.includes(ny) || ny === S.stallning) return; const rord = S.vaxel > 0; S.stallning = ny; S.vaxel = rord ? Math.min(S.vaxel, farter(ny).length - 1) : 0; sag('stallning'); }
  // Farten man är på väg mot, framåt och åt sidan (m/s).
  function malfarter() {
    const st = S.stallning, f = farter(st), d = S.drag; if (d && d.fart) return [S.utanOrk && st === 'sta' ? Math.min(f[3], d.fart[0]) : d.fart[0], d.fart[1]]; if (d) return [d.fram * dragFramfart(st), d.sida * dragSidfart(st)];
    return [S.back ? -backFart(st) : led && led.fart !== undefined ? Math.max(0, Math.min(f[f.length - 1], S.utanOrk && st === 'sta' ? f[3] : Infinity, led.fart)) : f[Math.min(S.vaxel, f.length - 1)], S.sida * sidFart(st, S.sidaSnabb)];
  }
  const malfart = () => Math.min(S.sarTak, Math.hypot(...malfarter()));
  // Kartläget sätter riktningen, och med fart även farten. Växeln följer med, så att knapparna, orken och vapnet vet hur fort soldaten går.
  function sattLed(v) {
    if (!v) { led = null; return; } if (!led) { S.back = false; S.drag = null; } led = v; if (v.fart === undefined) return;
    const f = farter(S.stallning); let n = 0; for (let i = 1; i < f.length; i++) if (Math.abs(f[i] - v.fart) < Math.abs(f[n] - v.fart)) n = i; S.vaxel = S.utanOrk && S.stallning === 'sta' ? Math.min(3, n) : n;
  }
  // mjuk fart: bromsar först, vänder sedan. Ger fart framåt (v) och åt sidan (vs) i m/s.
  function uppdatera(dt) {
    // I helt kikarsikte står man helt stilla (Fredrik 31 december): det man hade på gång avbryts. Är man på väg mot en flagga på kartan går man vidare när siktet tas ner.
    if (S.still) { if (S.vaxel && !led || S.back || S.drag || S.sida) { stanna(); slappSida(); } const b = Math.max(I.broms, 28) * dt; S.v -= Math.sign(S.v) * Math.min(Math.abs(S.v), b); S.vs -= Math.sign(S.vs) * Math.min(Math.abs(S.vs), b); return S; }
    let [mal, ms] = malfarter(); { const h = Math.hypot(mal, ms), tak = Math.min(S.tak, S.sarTak); if (h > tak) { mal *= tak / h; ms *= tak / h; } }
    if (S.paus > 0) { S.paus -= dt; S.v = 0; }
    else if (mal * S.v < 0 || Math.abs(mal) < Math.abs(S.v)) {            // bromsa (eller byta håll: bromsa till noll först)
      const ny = S.v - Math.sign(S.v) * I.broms * dt, forbi = mal * S.v < 0 ? 0 : mal;
      if (Math.sign(ny - forbi) !== Math.sign(S.v - forbi) || ny === forbi) { S.v = forbi; if (mal * S.v === 0 && mal < 0) S.paus = 0.22; } else S.v = ny;
    } else if (mal !== S.v) { const a = I.acceleration * (Math.abs(mal) < 0.3 ? 0.35 : 1) * dt; S.v = mal > S.v ? Math.min(mal, S.v + a) : Math.max(mal, S.v - a); }
    const as = (S.vs * ms < 0 || Math.abs(ms) < Math.abs(S.vs) ? I.broms : S.drag || S.sidaSnabb ? 3 : 1.2) * dt; S.vs = ms > S.vs ? Math.min(ms, S.vs + as) : Math.max(ms, S.vs - as);
    return S;
  }
  const namn = () => S.drag ? (S.drag.sida ? 'Sidsteg' : S.drag.fram < 0 ? 'Backar' : VAXELNAMN[S.stallning][1]) : S.back ? 'Backar' : VAXELNAMN[S.stallning][Math.min(S.vaxel, VAXELNAMN[S.stallning].length - 1)];
  return { S, framat, sakta, stanna, bakat, valjVaxel, dra, malfart, get led() { return led; }, set led(v) { sattLed(v); }, sida, slappSida, ner, flytt, upp, avbryt, tick, sattStallning, uppdatera, namn, get fingrar() { return fingrar.size; } };
}
