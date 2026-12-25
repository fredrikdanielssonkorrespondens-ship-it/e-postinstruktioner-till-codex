// Den dolda regeln: fienden riktar in sig gradvis.
// Varje datorstyrd soldat har en inriktning på spelaren, ett tal mellan 0 och 1. Den växer medan soldaten ser spelaren, fortast mot
// den som står still och oskyddad. Rörelse, knä, liggande och bruten sikt håller den nere, och fullt skydd nollar den.
// Under gränsen traffFran missar skotten med flit: de går hörbart nära, som en varning. Över gränsen siktar soldaten på riktigt, och
// felet krymper ju längre han har fått rikta in sig. Den som står still i det öppna för länge blir skjuten. Den som skjuter, tar skydd
// och flyttar sig klarar sig länge. Spelaren får inte veta om regeln: den står inte i spelets hjälp.
// Filen har inga beroenden, så att regeln går att prova för sig (tester/inriktning.test.mjs).

export const INRIKTNING = {
  tid: 6.5,                  // sekunder till full inriktning på den som står still och upprätt på avståndet här under
  avstand: 45,               // meter som tiden gäller för. Närmare går det fortare, längre bort långsammare
  avstandMin: 0.55,          // så mycket som mest kan ett långt avstånd sänka takten
  avstandMax: 2.2,           // så mycket som mest kan ett kort avstånd höja den
  kna: 0.7,                  // andel av takten mot den som står på knä
  ligg: 0.45,                // andel av takten mot den som ligger
  rorelse: 0.85,             // så stor del av takten som försvinner mot den som springer (3,5 m/s eller mer)
  tappar: 0.22,              // per sekund: så fort inriktningen sjunker mot den som springer
  tapparFran: 2,             // m/s: över den farten börjar den sjunka
  skymd: 0.5,                // per sekund: så fort den sjunker när sikten är bruten
  nollas: 1.5,               // sekunder utan sikt tills inriktningen är noll (fullt skydd)
  nerKna: 0.6,               // den som går ner på knä: inriktningen gångras med detta i samma ögonblick
  nerLigg: 0.35,             // den som lägger sig: samma sak
  minns: 0.06,               // per sekund: så fort soldaten glömmer medan han själv sitter nere i sitt skydd
  flyttFritt: 1.5,           // meter spelaren får ha flyttat sig medan soldaten satt nere, utan att det spelar någon roll
  flyttNoll: 5,              // meter därutöver som nollar inriktningen helt
  egetSkott: 0.15,           // så mycket den ökar när spelaren själv skjuter inom synhåll (mynningsflamman avslöjar)
  perSkott: 0.05,            // så mycket soldaten lär sig av varje eget skott
  traffFran: 0.5,            // under den här inriktningen missar skotten med flit (varningsskott)
  varning: [2.1, 0.7],       // meter vid sidan av spelaren som varningsskotten går: vid inriktning 0 och precis under gränsen
  varningNarmast: 0.45,      // närmare än så går aldrig ett varningsskott
  varningLangst: 3,          // och aldrig längre bort (kulan ska höras tydligt: ljudet har tre band, starkast närmast, se VIN i ljud.js)
  forstaVarnar: true,        // första skottet i varje ny inriktning (från noll) är alltid ett varningsskott, utom på riktigt nära håll
  felVidGrans: 3,            // så många gånger grundfelet är felet precis över gränsen
  felVidFull: 0.85,          // och vid full inriktning
  nara: 14,                  // inom så här många meter finns ett golv: på riktigt nära håll går det inte att springa undan
  naraGolv: 0.75,            // golvet på halva det avståndet eller närmare
};
const kl = (v, a, b) => Math.max(a, Math.min(b, v));

export const nyInriktning = () => ({ v: 0, x: 0, z: 0, sag: false, st: 'sta', varnat: false });

// Stegar en soldats inriktning (n ändras och lämnas tillbaka).
//   o.ser: soldaten ser spelaren nu.  o.osedd: sekunder sedan han såg den.  o.egetSkydd: soldaten sitter själv nere i sitt skydd.
//   o.x, o.z: var spelaren är.  o.avstand: meter till spelaren.  o.fart: spelarens fart i m/s.  o.stallning: 'sta', 'kna' eller 'ligg'.
//   o.takt: svårighet (1 = normal, större = fortare).
export function stegaInriktning(n, dt, o, R = INRIKTNING) {
  if (o.egetSkydd) { n.v = Math.max(0, n.v - R.minns * dt); n.sag = false; if (n.v <= 0) n.varnat = false; return n; }                           // han tittar inte, men minns var spelaren stod
  if (!o.ser) { n.v = o.osedd >= R.nollas ? 0 : Math.max(0, n.v - R.skymd * dt); n.sag = false; if (n.v <= 0) n.varnat = false; return n; }      // sikten bruten: fullt skydd nollar
  if (!n.sag && n.v > 0) { const flyttat = Math.hypot(o.x - n.x, o.z - n.z); if (flyttat > R.flyttFritt) n.v *= kl(1 - (flyttat - R.flyttFritt) / R.flyttNoll, 0, 1); if (n.v <= 0) n.varnat = false; }
  if (o.stallning !== n.st) { if (o.stallning === 'ligg') n.v *= R.nerLigg; else if (o.stallning === 'kna' && n.st === 'sta') n.v *= R.nerKna; n.st = o.stallning; }
  const fart = Math.abs(o.fart || 0), st = o.stallning === 'ligg' ? R.ligg : o.stallning === 'kna' ? R.kna : 1;
  const avst = kl(Math.pow(R.avstand / Math.max(1, o.avstand), 0.7), R.avstandMin, R.avstandMax);
  n.v += dt * (o.takt || 1) / R.tid * st * avst * (1 - R.rorelse * Math.min(1, fart / 3.5));
  if (fart > R.tapparFran) { n.v -= dt * R.tappar * Math.min(1, (fart - R.tapparFran) / 2); if (n.v <= 0) n.varnat = false; }
  n.v = kl(n.v, kl((R.nara - o.avstand) / (R.nara * 0.5), 0, 1) * R.naraGolv, 1);
  n.x = o.x; n.z = o.z; n.sag = true; return n;
}
// Spelaren sköt själv, inom synhåll för soldaten.
export function egetSkott(n, R = INRIKTNING) { if (n.sag) n.v = Math.min(1, n.v + R.egetSkott); return n; }
// Soldaten sköt själv och såg var kulan tog.
export function lardeAvSkott(n, R = INRIKTNING) { if (n.sag) n.v = Math.min(1, n.v + R.perSkott); n.varnat = true; return n; }

// Hur nästa skott ska gå. Ger { varning: true, forbi: meter vid sidan av spelaren } eller { varning: false, faktor: gånger grundfelet }.
//   o.avstand: meter till spelaren.
export function riktfel(n, o = {}, slump = Math.random, R = INRIKTNING) {
  if (n.v < R.traffFran || (R.forstaVarnar && !n.varnat && o.avstand > R.nara)) { const k = Math.min(1, n.v / R.traffFran); return { varning: true, forbi: (R.varning[0] + (R.varning[1] - R.varning[0]) * k) * (0.75 + slump() * 0.5) }; }
  return { varning: false, faktor: R.felVidGrans + (R.felVidFull - R.felVidGrans) * (n.v - R.traffFran) / (1 - R.traffFran) };
}
// Så långt vid sidan av spelaren går ett varningsskott till slut, när skyttens vanliga darr (brus, i meter) är inräknad.
export const varningssida = (rf, brus, R = INRIKTNING) => kl(rf.forbi + brus, R.varningNarmast, R.varningLangst);
// Soldatens grundfel i radianer, innan inriktningen räknas in.
//   o.forsta: första skottet efter larm.  o.fart: spelarens fart.  o.skadad: soldaten är sårad.  o.ksp: kulspruta.  o.traff: svårighet (1 = normal).
export function grundfel(o) { return (0.0085 + (o.forsta ? 0.008 : 0) + 0.006 * Math.min(1, Math.abs(o.fart || 0) / 2.5) + (o.skadad ? 0.006 : 0) + (o.ksp ? 0.011 : 0)) / Math.max(0.15, o.traff === undefined ? 1 : o.traff); }
