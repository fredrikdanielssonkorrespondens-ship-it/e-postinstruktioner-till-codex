// Panorama 12 – fallen: hur en träffad soldat faller. Ren räkning, inget Three.js.
//
// Fredrik 31 december: "Lägg extra mycket energi på att visa hur en träff ser ut på dem man skjuter på på långt håll, så man ser olika sätt för dem att falla ihop:
// tar sig för bröstet, säckar ihop sakta, med blod. Minst tio olika sätt … man ska veta direkt om man träffar."
//
// Klippen ligger i modeller/soldatfall.glb (egna, gjorda för spelet). Vilket det blir beror på var kulan tog (zon), varifrån den kom, hur han stod (start), om han hade
// ett bröstvärn framför sig (varn) och om det finns plats åt det hållet. Samma fall kommer aldrig två gånger i rad. Saknas filen gäller de gamla fallen (js/soldat.js).
//   plats   [xmin, xmax, zmin, zmax] så stor yta tar kroppen (m). +x = åt hans vänster, +z = framåt
//   duns    när överkroppen slår i marken (s).  slapp = när geväret lämnar händerna.  knan = när han är nere på knä.  hand/hander = vilken hand som tar sig för såret, och när
export const FALLKLIPP = [
  { namn: 'Fall_Chest_Slow', langd: 4.3, start: 'sta', zon: ['brost'], hall: 'vanster', plats: [-0.75, 1.04, -0.65, 1.05], duns: 3.3, slapp: 0.14, knan: 1.93, hand: 'bada', hander: 0.53 },
  { namn: 'Fall_Chest_Back', langd: 2.1, start: 'sta', zon: ['brost'], hall: 'bak', plats: [-1.16, 0.4, -1.97, 0.3], duns: 0.84, slapp: 0.12, knan: null, hand: 'v', hander: 0.4 },
  { namn: 'Fall_Spin', langd: 2.0, start: 'sta', zon: ['axel', 'brost'], hall: 'bak', plats: [-0.92, 0.84, -2.0, 0.49], duns: 1.25, slapp: 0.14, knan: 0.87, hand: null, hander: null },
  { namn: 'Fall_Belly', langd: 4.0, start: 'sta', zon: ['mage'], hall: 'hoger', plats: [-1.03, 0.5, -0.45, 1.16], duns: 3.2, slapp: 0.12, knan: 1.67, hand: 'bada', hander: 0.67 },
  { namn: 'Fall_Throat', langd: 3.9, start: 'sta', zon: ['hals'], hall: 'hoger', plats: [-1.43, 0.66, -0.97, 0.45], duns: 3.05, slapp: 0.1, knan: 2.07, hand: 'bada', hander: 0.43 },
  { namn: 'Fall_Knees_Face', langd: 2.5, start: 'sta', zon: ['brost', 'huvud'], hall: 'fram', plats: [-0.5, 0.5, -0.29, 2.13], duns: 1.78, slapp: 0.22, knan: 0.53, hand: null, hander: null },
  { namn: 'Fall_Leg', langd: 3.2, start: 'sta', zon: ['ben'], hall: 'hoger', plats: [-1.78, 0.39, -0.67, 0.68], duns: 0.7, slapp: 0.2, knan: 0.67, hand: null, hander: null },
  { namn: 'Fall_Head_Drop', langd: 1.2, start: 'sta', zon: ['huvud'], hall: 'vanster', plats: [-0.53, 1.22, -0.54, 0.62], duns: 0.68, slapp: 0.05, knan: 0.67, hand: null, hander: null },
  { namn: 'Fall_Head_Back', langd: 1.4, start: 'sta', zon: ['huvud'], hall: 'bak', plats: [-0.91, 0.62, -1.85, 0.33], duns: 0.8, slapp: 0.06, knan: null, hand: null, hander: null },
  { namn: 'Fall_Stagger', langd: 2.8, start: 'sta', zon: ['brost', 'mage'], hall: 'fram', plats: [-0.44, 0.8, -0.5, 3.23], duns: 1.95, slapp: 0.2, knan: 1.7, hand: null, hander: null },
  { namn: 'Fall_Sit', langd: 3.7, start: 'sta', zon: ['mage', 'brost'], hall: 'bak', plats: [-0.45, 1.06, -1.42, 0.34], duns: 2.94, slapp: 0.14, knan: null, hand: 'h', hander: 0.4 },
  { namn: 'Fall_Parapet_Over', langd: 2.0, start: 'sta', zon: ['brost', 'mage', 'huvud'], hall: 'fram', plats: [-0.47, 0.38, -0.46, 1.28], duns: 0.55, slapp: 0.16, knan: null, hand: null, hander: null, varn: true },
  { namn: 'Fall_Parapet_Slide', langd: 3.0, start: 'sta', zon: ['brost', 'hals'], hall: 'vanster', plats: [-0.4, 1.29, -0.69, 0.51], duns: 2.51, slapp: 0.14, knan: 2.4, hand: null, hander: null, varn: true },
  { namn: 'Fall_Shoulder', langd: 3.6, start: 'sta', zon: ['axel'], hall: 'vanster', plats: [-0.49, 1.8, -0.83, 0.89], duns: 2.8, slapp: 0.12, knan: 2.0, hand: 'v', hander: 0.43 },
  { namn: 'Fall_Kneel_Side', langd: 1.7, start: 'kna', zon: ['brost', 'axel'], hall: 'hoger', plats: [-1.63, 0.49, -0.73, 0.59], duns: 0.88, slapp: 0.14, knan: null, hand: null, hander: null },
  { namn: 'Fall_Kneel_Back', langd: 1.6, start: 'kna', zon: ['brost', 'huvud', 'hals'], hall: 'bak', plats: [-0.68, 1.11, -1.28, 0.59], duns: 0.61, slapp: 0.12, knan: null, hand: null, hander: null },
  { namn: 'Fall_Kneel_Chest', langd: 3.0, start: 'kna', zon: ['brost', 'mage'], hall: 'fram', plats: [-0.49, 0.54, -0.64, 1.34], duns: 2.12, slapp: 0.14, knan: null, hand: 'bada', hander: 0.5 },
  { namn: 'Fall_Prone_Drop', langd: 1.8, start: 'ligg', zon: ['huvud', 'hals', 'axel'], hall: 'stallet', plats: [-0.4, 0.55, -0.99, 0.98], duns: 0.48, slapp: 0.1, knan: null, hand: null, hander: null },
  { namn: 'Fall_Prone_Roll', langd: 2.3, start: 'ligg', zon: ['brost', 'axel', 'mage'], hall: 'hoger', plats: [-0.98, 0.55, -1.03, 1.13], duns: 1.05, slapp: 0.14, knan: null, hand: 'v', hander: 0.57 }
];
export const FALL = {
  nara: 25, filmduns: 1.8, sakta: 2.6,              // närmare än så (m) är det sällan ett fall som tar längre tid än så (s): där måste man genast se att han är borta. filmduns: i filmen för två är det nästan alltid ett fall där han är nere inom så många sekunder
  varn: { fran: 0.16, till: 0.95, topp: 1.18, lagst: 0.9, hogst: 1.34, avstand: 0.38 },      // bröstvärnet i klippen: överkanten över fötterna och avståndet till hans mitt, och vad som går att använda (m)
  sprang: { Fall_Stagger: 1.5, Fall_Knees_Face: 0.9, Fall_Leg: 0.8, Fall_Head_Drop: 0.9 },    // fallen för den som springer, och så långt följer han med i farten (m)
  minne: 6, ljud: { fram: ['fram', 0.62], bak: ['dyk', 0.52], vanster: ['sida', 0.52], hoger: ['sida', 0.52], stallet: ['sida', 0.52] },      // dunsens ljud, och hur långt in i ljudfilen själva dunsen kommer (s)
  knalut: 0.35                       // på knä i en backe lutar kroppen bara så stor del av markens lutning
};
// Fall som också duger för en annan träff än den de är gjorda för, med hur gärna
const AVEN = {
  hals: { Fall_Chest_Slow: 0.25, Fall_Head_Drop: 0.2 }, axel: { Fall_Chest_Back: 0.35, Fall_Stagger: 0.25 }, ben: { Fall_Knees_Face: 0.35, Fall_Sit: 0.3, Fall_Kneel_Side: 1, Fall_Prone_Drop: 1 },
  brost: { Fall_Belly: 0.15 }, mage: { Fall_Knees_Face: 0.3, Fall_Chest_Slow: 0.25, Fall_Kneel_Side: 0.5 }, huvud: { Fall_Kneel_Side: 0.4 }
};
// Den som träffas mitt i en rörelse (på väg upp eller ner) faller från den ställning han verkligen har. Annars reser han sig först, och det ser ut som om skottet missade. huvud = huvudets höjd över fötterna
export const fallstart = (st, huvud) => !(huvud > 0) ? st : huvud < 0.55 ? 'ligg' : huvud < 1.22 ? 'kna' : huvud > 1.4 ? 'sta' : st === 'ligg' ? 'kna' : st;
// Var i kroppen: u = 0 vid höften, 1 vid nacken, sid = meter vid sidan av ryggraden
export const sarzon = (u, sid) => u > 0.93 && sid < 0.1 ? 'hals' : u > 0.66 && sid > 0.115 ? 'axel' : u > 0.5 ? 'brost' : 'mage';
// Reprisen i spelet för två visas på båda telefonerna, och samma film ska ge samma fall. Fröet räknas ur filmens egna tal (skottets nummer och platsen
// där kulan tog), som är lika på båda sidor, och därifrån kommer alla val i fallet.
export const filmfro = (n, E) => { let h = 2166136261 ^ n; for (const v of E) h = Math.imul(h ^ Math.round(v * 1000), 16777619); return h >>> 0; };
export const froslump = fro => { let a = fro >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
// Var på kroppen filmens kula tog, också det bara ur filmens tal: höjden över fötterna och avståndet från kroppens mitt sett från skytten. M och E = [x, y, z], o = den träffades läge.
const FILMKROPP = { sta: [0.83, 1.49], kna: [0.32, 0.92] };
export function filmzon(del, M, E, o) {
  if (del === 'huvud' || del === 'ben') return del; if (del === 'arm') return 'axel'; const K = FILMKROPP[o.stallning]; if (!K) return 'brost';
  const x = E[0] - M[0], z = E[2] - M[2], sid = Math.abs((o.x - M[0]) * z - (o.z - M[2]) * x) / (Math.hypot(x, z) || 1); return sarzon((E[1] - o.y - K[0]) / (K[1] - K[0]), sid);
}

// o: zon, v = skottets håll räknat från kroppen (0 = rakt framifrån, plus = från hans högra sida, pi = bakifrån), start 'sta' | 'kna' | 'ligg', varn (han står bakom ett bröstvärn),
//    (bakom ett värn syns bara huvud och axlar: då hellre över kanten än rakt ner ur sikte)
//    sprang (han springer), avstand till skytten (m), film (kulan i repris över nätet: kort), fritt(klipp) → finns det plats?, finns(namn) → är klippet laddat?, nyss = de senaste fallens namn
export function valjFall({ zon, v = 0, start = 'sta', varn = false, sprang = false, avstand = 100, film = false, fritt = () => true, finns = () => true, nyss = [], slump = Math.random }) {
  const a = Math.abs(v), l = [];
  for (const k of FALLKLIPP) {
    if (k.start !== start || (k.varn && !varn) || !finns(k.namn)) continue; if (sprang && !FALL.sprang[k.namn]) continue;
    let p = k.zon[0] === zon ? 1.15 : k.zon.includes(zon) ? 1 : (AVEN[zon] || {})[k.namn] || (sprang ? 0.4 : 0); if (!p) continue; if (k.varn) p *= 4;
    if (a > 2.3) p *= k.hall === 'fram' ? 2 : k.hall === 'bak' ? 0.03 : 0.8; else if (a > 0.85) p *= k.hall === (v > 0 ? 'vanster' : 'hoger') ? 1.8 : k.hall === (v > 0 ? 'hoger' : 'vanster') ? 0.35 : 0.8; else if (k.hall === 'bak') p *= 1.25;
    if (film ? k.duns > FALL.filmduns : k.langd > FALL.sakta) p *= film ? 0.04 : avstand < FALL.nara ? 0.2 : 1; const i = nyss.indexOf(k.namn); if (i === 0) p *= 0.004; else if (i > 0) p *= i < 3 ? 0.12 : 0.45; l.push({ k, p });
  }
  while (l.length) { let s = l.reduce((x, q) => x + q.p, 0) * slump(), i = 0; while (i < l.length - 1 && (s -= l[i].p) > 0) i++; const { k } = l.splice(i, 1)[0]; if (fritt(k)) return k; } return null;
}
// Hur mycket kroppen ska ligga efter markens lutning, t sekunder in i fallet: upprätt så länge han står, lite på knä, helt när han ligger.
export function marklut(k, t) {
  if (k.varn && k.hall === 'fram') return 0; if (k.start === 'ligg') return 1; const m = (a, b) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); }, ner = m(Math.max(0, k.duns - 0.75), k.duns + 0.1), kn = k.start === 'kna' ? FALL.knalut : k.knan != null && k.knan < k.duns - 0.3 ? FALL.knalut * m(Math.max(0, k.knan - 0.35), k.knan) : 0; return kn + (1 - kn) * ner;
}
