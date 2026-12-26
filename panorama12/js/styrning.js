// Panorama 12 – fingerstyrning (rörelse). Ren logik utan skärm: tar emot "finger ner / flyttat / upp" och håller reda på
// växel, backning och sidsteg. Samma kod används i spelet och i introduktionen, och kan testas för sig.
//   Dra uppåt = gå framåt (en gång till stående = spring).   Kort tryck = sakta ner ett steg.   Håll in = stanna.
//   Dra neråt = stanna. En gång till = backa.                Dra åt sidan = vrid kroppen. Snabbt drag = mer vridning. Samma finger uppåt/neråt = titta upp/ner.
//   Håll fingret i skärmens kantzon = sidsteg åt det hållet. Tryck två gånger och håll = snabbare sidsteg.
// Kantzonen (ett fält vid vänster och höger kant) är bara till för sidsteg: där räknas varken drag, korta tryck eller "håll in".
import { I, fart } from './installningar.js';

export const STALLNINGAR = ['sta', 'kna', 'ligg'];
export const VAXELNAMN = { sta: ['Står still', 'Smyger', 'Går sakta', 'Går', 'Springer'], kna: ['Sitter still', 'Hukar sakta', 'Hukgång'], ligg: ['Ligger still', 'Kryper mycket sakta', 'Kryper', 'Kryper fort'] };
export const farter = st => st === 'sta' ? [0, I.gaSmyg, I.gaLangsam, I.gaFart, I.maxFart] : st === 'kna' ? [0, I.gaLangsam * I.knaFaktor, I.gaFart * I.knaFaktor] : [0, fart.kryp(1), fart.kryp(2), fart.kryp(3)];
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
  const S = { stallning: 'sta', vaxel: 0, back: false, utanOrk: false, sida: 0, sidaSnabb: false, vridDx: 0, vridDy: 0, vridFart: 0, v: 0, vs: 0, paus: 0 };
  const fingrar = new Map(); let yttre = 0, kantTryck = { kant: 0, t: -9 };                  // yttre = sidsteg från tangenterna (A och D)
  const sag = (typ) => vidHandelse(typ, S);
  function framat() { if (S.back) { S.back = false; S.vaxel = normalVaxel(S.stallning); } else if (S.stallning === 'sta' && S.vaxel >= 3) { if (S.utanOrk) { S.vaxel = 3; sag('utan-ork'); return; } S.vaxel = 4; } else S.vaxel = normalVaxel(S.stallning); sag('framat'); }
  function sakta() { if (S.back) { S.back = false; S.vaxel = 0; sag('stanna'); return; } if (S.vaxel > 1) { S.vaxel--; sag('sakta'); } else sag('sakta-botten'); }
  function stanna() { S.vaxel = 0; S.back = false; sag('stanna'); }
  // Ett drag neråt medan man går stannar. Nästa drag neråt backar.
  function bakat() { if (S.vaxel > 0) return stanna(); if (S.back) return; S.back = true; S.vaxel = 0; sag('backa'); }
  // sidsteg: summan av fingrarna i kantzonerna och tangenterna. Ett finger på var kant tar ut varandra.
  function raknaSida() { let k = 0, snabb = false; for (const f of fingrar.values()) if (f.typ === 'kant') { k += f.kant; snabb = snabb || f.snabb; } S.sidaSnabb = snabb; const r = Math.sign(Math.sign(k) + yttre); if (r !== S.sida) { S.sida = r; sag(r ? 'sidled' : 'sidled-slut'); } }
  function sida(r) { yttre = Math.sign(r) || 0; raknaSida(); }
  // Hörnläget (js/horn.js) stannar soldaten fast fingret ligger kvar i kantzonen: fingret räknas som släppt tills det lyfts och sätts ner igen.
  function slappSida() { for (const f of fingrar.values()) if (f.typ === 'kant') f.typ = 'slut'; yttre = 0; raknaSida(); }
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
    if (Math.abs(dy) >= Math.abs(dx)) { f.typ = 'lodratt'; if (dy < 0) framat(); else bakat(); } else { f.typ = 'vrid'; f.xv = f.x0 + Math.sign(dx) * Math.min(Math.abs(dx), 14); f.uv = 0; f.sp = [[f.t0, f.x0]]; sag('vrid-start'); vrider(f, x, y, t); }
  }
  function upp(id, t) { const f = fingrar.get(id); if (!f) return; fingrar.delete(id); if (f.typ === 'kant') { kantTryck = { kant: t - f.t0 <= I.dubbelTid ? f.kant : 0, t }; return raknaSida(); }
    if (!f.typ) { if (t - f.t0 < I.hallTid) sakta(); else stanna(); } }      // släpptes fingret efter lång tid utan att klockan hunnit slå till räknas det ändå som "håll in"
  function avbryt(id) { const f = fingrar.get(id); fingrar.delete(id); if (f && f.typ === 'kant') raknaSida(); }
  // tid: håll in = stanna (slår till medan fingret ligger kvar)
  // Fingret måste ha setts av minst en tidigare koll. Annars kan ett drag tolkas som "håll in" om bilden hackar till just när fingret sätts ner.
  function tick(t) { for (const f of fingrar.values()) if (!f.typ) { if (f.sedd && t - f.t0 >= I.hallTid) { f.typ = 'hall'; stanna(); } f.sedd = true; } }
  function sattStallning(ny) { if (!STALLNINGAR.includes(ny) || ny === S.stallning) return; const rord = S.vaxel > 0; S.stallning = ny; S.vaxel = rord ? Math.min(S.vaxel, farter(ny).length - 1) : 0; sag('stallning'); }
  // mjuk fart: bromsar först, vänder sedan. Ger fart framåt (v) och åt sidan (vs) i m/s.
  function uppdatera(dt) {
    const mal = S.back ? -backFart(S.stallning) : farter(S.stallning)[Math.min(S.vaxel, farter(S.stallning).length - 1)];
    if (S.paus > 0) { S.paus -= dt; S.v = 0; }
    else if (mal * S.v < 0 || Math.abs(mal) < Math.abs(S.v)) {            // bromsa (eller byta håll: bromsa till noll först)
      const ny = S.v - Math.sign(S.v) * I.broms * dt, forbi = mal * S.v < 0 ? 0 : mal;
      if (Math.sign(ny - forbi) !== Math.sign(S.v - forbi) || ny === forbi) { S.v = forbi; if (mal * S.v === 0 && mal < 0) S.paus = 0.22; } else S.v = ny;
    } else if (mal !== S.v) { const a = I.acceleration * (Math.abs(mal) < 0.3 ? 0.35 : 1) * dt; S.v = mal > S.v ? Math.min(mal, S.v + a) : Math.max(mal, S.v - a); }
    const ms = S.sida * sidFart(S.stallning, S.sidaSnabb), as = (S.sidaSnabb ? 3 : 1.2) * dt; S.vs = ms > S.vs ? Math.min(ms, S.vs + as) : Math.max(ms, S.vs - as);
    return S;
  }
  const namn = () => S.back ? 'Backar' : VAXELNAMN[S.stallning][Math.min(S.vaxel, VAXELNAMN[S.stallning].length - 1)];
  return { S, framat, sakta, stanna, bakat, sida, slappSida, ner, flytt, upp, avbryt, tick, sattStallning, uppdatera, namn, get fingrar() { return fingrar.size; } };
}
