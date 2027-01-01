// Panorama 12 – reglerna för fåglarna (Fredriks kommentar 43: fåglar som blir skrämda). Ren räkning utan bild, så att den går att prova för sig
// (tester/faglar.test.mjs). Det som ritar och rör fåglarna ligger i js/faglar.js.
export const FAGLAR = {
  samtidigt: 12,           // så många fåglar ritas och rör sig åt gången: de närmaste. Var och en är ett eget ritanrop med skelett (hönsen två).
                           // Tolv är så många som kan vara inom synhåll samtidigt på Fältet (en hönsflock och tre kråkflockar), så där trängs ingen undan
  synsInom: 70,            // meter: fåglar på marken ritas inte längre bort än så
  synsFlygInom: 170,       // meter: fåglar i luften ritas på längre håll, så att man ser en flock lyfta där någon rör sig
  synsMarginal: 8,         // en fågel som redan syns får vara så här mycket längre bort innan den slutar ritas, så att den inte blinkar vid gränsen
  skottInom: 25,           // ett skott närmare än så skrämmer hela flocken
  traffInom: 6,            // en kula som slår ner närmare än så
  granatInom: 40,          // en granat som smäller närmare än så
  narmaInom: { kraka: 7, hona: 1.6, tupp: 1.6 },   // spelaren eller en soldat närmare än så: kråkorna lyfter, hönsen går undan
  stegFart: [[1.0, 2.5], [2.9, 6], [99, 11]],       // kråkor: [upp till den här farten i m/s, skräms inom så många meter]. Kryper man nära sitter de kvar, springer man lyfter de tidigt
  lyftDroj: 0.4,           // varje kråka lyfter 0 till 0,4 sekunder efter den förra
  flygfart: [8, 10],       // meter per sekund i luften, lägst och högst
  startfart: 2.5,          // farten framåt i själva avstampet
  farttid: 1.1,            // sekunder tills den flyger i full fart
  stigning: [3.4, 1.3],    // meter per sekund uppåt: de första sekunderna, och sedan
  stigTid: 2.6,            // så länge stiger den brant
  spridning: 0.6,          // radianer åt varje håll som flyktvägen kan vika av från "rakt bort"
  vingtakt: [7, 5],        // gånger filens fart: de första två sekunderna, och sedan (filens vingslag är för långsamt, ett slag på 1,4 s)
  bortaVid: 120,           // meter från platsen där den satt: då tas den bort
  bortaTid: 16,            // eller efter så många sekunder i luften
  ater: [50, 90],          // sekunder tills kråkorna kommer tillbaka
  aterFran: 75,            // de kommer in från så här långt håll
  aterHojd: 20,            // och från den höjden över marken
  aterFritt: 18,           // de landar inte medan spelaren eller en soldat är närmare platsen än så
  hopp: [3, 9],            // sekunder mellan småhopp och vridningar på marken
  hemRadie: 3.2,           // höns och kråkor håller sig inom den här radien från sin plats (en plats kan ha en egen: radie)
  flyktRadie: 10,          // så långt från platsen springer skrämda höns som mest
  gafart: { hona: 0.28, tupp: 0.4 },         // meter per sekund när de går
  gatakt: { hona: 1, tupp: 0.7 },            // gångrörelsens fart (gånger filens)
  springfart: { hona: 1.3, tupp: 1.5 },      // meter per sekund när de springer undan
  springtakt: { hona: 4, tupp: 2.6 },
  springTid: [2.5, 4.5],   // sekunder som skrämda höns springer
  undanTid: [0.9, 1.6],    // sekunder som en höna går undan när spelaren kommer nära
  vrid: 4,                 // radianer per sekund som höns vrider sig mot dit de ska
  flack: 0.45,             // styrkan på den mjuka skuggan under fåglar som står på marken
  spegling: { kraka: 0.3, hona: 0.4, tupp: 0.4 }   // hur mycket av himlen som speglas i fjädrarna (filernas eget värde är 1). Samma nivå som soldater och natur: annars blir kråkan blågrå i stället för svart
};
// Var fåglarna finns på varje bana. hons: honor och tupp runt en punkt. krakor: antal runt en punkt. radie: så långt från punkten de håller sig (annars hemRadie).
// Platserna är valda på väg, grus eller gata och är sedda på bild i spelet, så att fåglarna inte står gömda i högt gräs. Kråkorna har liten radie, så att de blir kvar på gruset.
// Spelet flyttar dem till närmaste fria fläck om något står i vägen.
export const FAGELPLATSER = {
  // Huset vid bron: kråkorna är ledtrådar som visar att någon rör sig (platser föreslagna av ChatGPT, Ledtradar_V1). radie liten, så att de blir kvar på sin plats
  husbro: [
    { sort: 'krakor', x: -77, z: -134, antal: 2, radie: 1.8 }, // höjdens västra sluttning
    { sort: 'krakor', x: 91, z: -150, antal: 3, radie: 1.8 },  // vägkröken ner från höjden
    { sort: 'krakor', x: 76, z: 47, antal: 2, radie: 1.8 },    // östra diket vid vägen
    { sort: 'krakor', x: 61, z: 86, antal: 3, radie: 1.8 },    // före bron
    { sort: 'krakor', x: 57, z: 139, antal: 2, radie: 1.8 },   // mellan ån och muren
    { sort: 'krakor', x: 33, z: 178, antal: 2, radie: 1.8 },   // bakom muren
    { sort: 'hons', x: -61.5, z: 190.5, honor: 4, tupp: 1 }    // vid hönshuset på gården
  ],
  falt: [
    { sort: 'hons', x: -7, z: 84.6, honor: 2, tupp: 1 },      // bygatan i söder, strax öster om startplats A
    { sort: 'krakor', x: -9.5, z: 50, antal: 3, radie: 1.8 }, // på landsvägens grus norr om södra byn, där bruksvägen tar av
    { sort: 'krakor', x: -3, z: -3, antal: 3, radie: 1.8 },   // i hjulspåren upp mot ruinen på kullen, mitt på fältet
    { sort: 'krakor', x: -5.8, z: -52, antal: 3, radie: 1.8 }, // på landsvägens grus söder om norra byn
    { sort: 'hons', x: 9, z: -84.6, honor: 2, tupp: 1 }       // bygatan i norr, nära startplats B
  ]
};
const mellan = (a, slump) => a[0] + (a[1] - a[0]) * slump();
export const slumpMellan = mellan;
// Blir en fågel av arten art skrämd av något som händer på avståndet d? sort: 'skott', 'traff', 'granat' eller 'steg' (någon kommer gående).
// Så nära får någon komma som rör sig med farten v (m/s) innan kråkorna lyfter.
export function stegInom(v, F = FAGLAR) { for (const [upp, d] of F.stegFart) if (v <= upp) return d; return F.narmaInom.kraka; }
export function skramsAv(d, sort, art = 'kraka', F = FAGLAR) {
  if (!(d >= 0)) return false;
  if (sort === 'skott') return d < F.skottInom;
  if (sort === 'traff') return d < F.traffInom;
  if (sort === 'granat') return d < F.granatInom;
  if (sort === 'steg') return d < (F.narmaInom[art] || 0);
  return false;
}
// Vägen bort från det som skrämde, med lite spridning. (fx, fz) = fågeln, (hx, hz) = det som skrämde. Ger [dx, dz] med längden 1.
export function flyktvag(fx, fz, hx, hz, spridning, slump = Math.random) {
  let dx = fx - hx, dz = fz - hz, l = Math.hypot(dx, dz);
  if (l < 0.01) { const a = slump() * Math.PI * 2; dx = Math.sin(a); dz = Math.cos(a); l = 1; }
  dx /= l; dz /= l; const a = (slump() * 2 - 1) * spridning, c = Math.cos(a), s = Math.sin(a);
  return [dx * c - dz * s, dx * s + dz * c];
}
// Kråkans fart t sekunder efter avstampet: [framåt, uppåt] i meter per sekund. toppfart = dess fart i luften.
export function flygfart(t, toppfart, F = FAGLAR) {
  const k = Math.max(0, Math.min(1, t / F.farttid)), fram = F.startfart + (toppfart - F.startfart) * k * (2 - k);
  const upp = t < F.stigTid ? F.stigning[0] : F.stigning[1] + (F.stigning[0] - F.stigning[1]) * Math.exp(-(t - F.stigTid) * 1.2);
  return [fram, upp];
}
// Vingslagens takt t sekunder efter avstampet (gånger filens fart): fort i början, lugnare sedan.
export function vingtakt(t, F = FAGLAR) { const k = Math.max(0, Math.min(1, (t - 1.2) / 1.6)); return F.vingtakt[0] + (F.vingtakt[1] - F.vingtakt[0]) * k; }
// Är kråkan borta? d = avståndet från platsen där den satt, t = sekunder i luften.
export function arBorta(d, t, F = FAGLAR) { return d > F.bortaVid || t > F.bortaTid; }
// Inflygningen tillbaka: kvar = meter kvar till platsen. Ger [fart framåt, höjd över marken].
export function inflygning(kvar, F = FAGLAR) {
  const k = Math.max(0, Math.min(1, kvar / F.aterFran)), fart = kvar > 12 ? 9 : 3.2 + (9 - 3.2) * (kvar / 12);
  return [fart, F.aterHojd * Math.pow(k, 0.85)];
}
// Vilka fåglar som ska ritas och röra sig: de närmaste, högst n, inom gränsen. avstand[i] = meter till spelaren (Infinity = finns inte just nu),
// syntes[i] = om den ritades förra gången (då får den lite marginal), iLuften[i] = om den flyger (då syns den på längre håll).
// Ger en lista med sant och falskt, lika lång som avstand.
export function valjSynliga(avstand, syntes, iLuften = null, F = FAGLAR) {
  const kand = []; for (let i = 0; i < avstand.length; i++) { const d = avstand[i]; if (d < (iLuften && iLuften[i] ? F.synsFlygInom : F.synsInom) + (syntes[i] ? F.synsMarginal : 0)) kand.push(i); }
  kand.sort((a, b) => (avstand[a] - (syntes[a] ? 2 : 0)) - (avstand[b] - (syntes[b] ? 2 : 0)));
  const ut = avstand.map(() => false); for (let k = 0; k < kand.length && k < F.samtidigt; k++) ut[kand[k]] = true; return ut;
}
// Kortaste vägen att vrida från vinkeln a till b (radianer), högst steg åt gången.
export function vridMot(a, b, steg) { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + Math.max(-steg, Math.min(steg, d)); }
// Vinkeln runt lodlinjen som vänder en fågel (näbben mot −z i filen) åt hållet (dx, dz).
export function riktningTillVinkel(dx, dz) { return Math.atan2(-dx, -dz); }
// Ett tal mellan 0 och 1 som är detsamma varje gång för samma frö: fåglarna ska stå på samma ställen varje gång banan laddas.
export function slumpare(fro = 1) { let s = (fro >>> 0) || 1; const dra = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  // Även tillståndet 0 ska gå att återläsa utan att ersättas med startfröet 1.
  dra.las = () => s;
  dra.aterstall = v => { s = v >>> 0; };
  return dra;
}
