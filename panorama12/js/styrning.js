// Panorama 12 – fingerstyrning (rörelse). Ren logik utan skärm: tar emot "finger ner / flyttat / upp" och håller reda på
// växel, backning och sidsteg. Samma kod används i spelet och i introduktionen, och kan testas för sig.
//   Dra uppåt = gå framåt (en gång till stående = spring).   Kort tryck = sakta ner ett steg.   Håll in = stanna.
//   Dra lite neråt = backa (bromsar först).                  Håll fingret i skärmens kantzon = sidsteg åt det hållet.
// Kantzonen (yttersta delen av skärmen till vänster och höger) är bara till för sidsteg: där räknas varken drag, korta tryck eller "håll in".
import { I, fart } from './installningar.js';

export const STALLNINGAR = ['sta', 'kna', 'ligg'];
export const VAXELNAMN = { sta: ['Står still', 'Smyger', 'Går sakta', 'Går', 'Springer'], kna: ['Sitter still', 'Hukar sakta', 'Hukgång'], ligg: ['Ligger still', 'Kryper mycket sakta', 'Kryper', 'Kryper fort'] };
export const farter = st => st === 'sta' ? [0, I.gaSmyg, I.gaLangsam, I.gaFart, I.maxFart] : st === 'kna' ? [0, I.gaLangsam * I.knaFaktor, I.gaFart * I.knaFaktor] : [0, fart.kryp(1), fart.kryp(2), fart.kryp(3)];
const normalVaxel = st => st === 'sta' ? 3 : st === 'kna' ? 2 : 3;
export const backFart = st => st === 'sta' ? I.backFart : st === 'kna' ? I.backFart * I.knaFaktor : fart.kryp(1);
// Vilken kantzon ett tryck hamnar i: -1 = vänster kant, 1 = höger kant, 0 = mitten. bredd = skärmens bredd i bildpunkter.
export const kantzon = (x, bredd) => { const k = bredd * I.kantZon / 100; return x < k ? -1 : x >= bredd - k ? 1 : 0; };
export const sidFart = st => st === 'ligg' ? Math.min(fart.sidled(), fart.kryp(2)) : fart.sidled();

export function skapaRorelse(vidHandelse = () => {}) {
  const S = { stallning: 'sta', vaxel: 0, back: false, sida: 0, v: 0, vs: 0, paus: 0 };
  const fingrar = new Map(); let yttre = 0;                  // yttre = sidsteg från tangenterna (A och D)
  const sag = (typ) => vidHandelse(typ, S);
  function framat() { if (S.back) { S.back = false; S.vaxel = normalVaxel(S.stallning); } else if (S.stallning === 'sta' && S.vaxel >= 3) S.vaxel = 4; else S.vaxel = normalVaxel(S.stallning); sag('framat'); }
  function sakta() { if (S.back) { S.back = false; S.vaxel = 0; sag('stanna'); return; } if (S.vaxel > 1) { S.vaxel--; sag('sakta'); } else sag('sakta-botten'); }
  function stanna() { S.vaxel = 0; S.back = false; sag('stanna'); }
  function bakat() { S.back = true; S.vaxel = 0; sag('backa'); }
  // sidsteg: summan av fingrarna i kantzonerna och tangenterna. Ett finger på var kant tar ut varandra.
  function raknaSida() { let k = 0; for (const f of fingrar.values()) if (f.typ === 'kant') k += f.kant; const r = Math.sign(Math.sign(k) + yttre); if (r !== S.sida) { S.sida = r; sag(r ? 'sidled' : 'sidled-slut'); } }
  function sida(r) { yttre = Math.sign(r) || 0; raknaSida(); }
  // fingrar
  // kant: -1 eller 1 när fingret sätts ner i en kantzon (se kantzon ovan). Då är fingret ett sidstegsfinger tills det lyfts.
  function ner(id, x, y, t, kant = 0) { kant = Math.sign(kant) || 0; fingrar.set(id, { x0: x, y0: y, t0: t, typ: kant ? 'kant' : null, kant }); if (kant) raknaSida(); }
  function flytt(id, x, y) {
    const f = fingrar.get(id); if (!f || f.typ) return; const dx = x - f.x0, dy = y - f.y0;
    if (Math.hypot(dx, dy) < I.dragTroskel) return;
    if (Math.abs(dy) >= Math.abs(dx)) { f.typ = 'lodratt'; if (dy < 0) framat(); else bakat(); } else { f.typ = 'tvars'; sag('tvars'); }        // ett drag åt sidan gör ingenting: sidsteg tas vid kanten
  }
  function upp(id, t) { const f = fingrar.get(id); if (!f) return; fingrar.delete(id); if (f.typ === 'kant') return raknaSida();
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
    const ms = S.sida * sidFart(S.stallning), as = 1.2 * dt; S.vs = ms > S.vs ? Math.min(ms, S.vs + as) : Math.max(ms, S.vs - as);
    return S;
  }
  const namn = () => S.back ? 'Backar' : VAXELNAMN[S.stallning][Math.min(S.vaxel, VAXELNAMN[S.stallning].length - 1)];
  return { S, framat, sakta, stanna, bakat, sida, ner, flytt, upp, avbryt, tick, sattStallning, uppdatera, namn, get fingrar() { return fingrar.size; } };
}
