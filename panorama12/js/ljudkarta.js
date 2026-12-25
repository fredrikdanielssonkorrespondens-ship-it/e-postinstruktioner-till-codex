// Panorama 12 – ljudkartan: vilka ljudfiler som hör till vilken händelse och hur starkt de spelas.
// Filerna kommer ur ljudchattens leverans (ljudkarta version 6, 25 december 2026). Alla här är godkända av Fredrik och fria
// att använda, se KALLOR.md. Nivåerna är spelets egen mix: ändra dem här, inte i ljud.js.
//   filer – ljuden i gruppen. Finns flera slumpas ett, aldrig samma två gånger i rad.
//   volym – styrka (1 = filens egen nivå)      ton – tonhöjden varieras ± så mycket      db – styrkan varieras ± så många dB
//   ref   – avstånd i meter där ljudet hörs hälften så starkt      takt – uppspelningsfart      svans – ekosvansen läggs under, så starkt
//   eko   – hur mycket som skickas till kodens eget eko (0 när ekot redan finns i filen)
const serie = (namn, n) => Array.from({ length: n }, (_, i) => namn + '_' + String(i + 1).padStart(2, '0'));

export const GRUPPER = {
  // Skott nära. De inspelade repetergevären har eget eko i filen. De andra får ekosvansen under sig.
  skott_garand: { filer: serie('vapen_b_nara', 3), volym: 1.3, ton: 0.03, db: 1, ref: 60, svans: 0.8 },
  skott_springfield: { filer: serie('repetergevar_nara_b', 4), volym: 1.3, ton: 0.03, db: 1, ref: 60 },
  skott_kar98k: { filer: serie('repetergevar_nara_b', 4), volym: 1.3, ton: 0.03, db: 1, ref: 60, takt: 0.93 },
  skott_enfield: { filer: serie('vapen_c_nara', 2), volym: 1.3, ton: 0.03, db: 1, ref: 60, svans: 0.8 },
  skott_mg42: { filer: serie('kulspruta_nara_a', 4), volym: 0.6, ton: 0.02, db: 1, ref: 70 },      // ett ljud per skott
  // Skott på håll. Ekot finns i filerna.
  gevar_fjarran: { filer: ['gevar_fjarran_b'], volym: 1.8, ton: 0.08, db: 2, ref: 160 },
  ksp_fjarran: { filer: ['kulspruta_fjarran_a'], volym: 1.5, ton: 0.04, db: 2, ref: 160 },           // en hel skur
  // Mekanik
  bult_oppna: { filer: ['slutstycke_oppna_b'], volym: 0.6, ton: 0.04, db: 1.5, ref: 9 },
  bult_stang: { filer: ['slutstycke_stang_b'], volym: 0.6, ton: 0.04, db: 1.5, ref: 9 },
  hylsa: { filer: serie('hylsa_grus_b', 3), volym: 0.3, ton: 0.1, db: 3, ref: 5 },
  utrustning: { filer: serie('utrustning', 3), volym: 0.13, ton: 0.08, db: 3, ref: 5 },
  // Handgranat och andra explosioner
  explosion_nara: { filer: ['explosion_granat_nara_b'], volym: 2.4, ton: 0.06, db: 1, ref: 40, eko: 0.3 },
  explosion_mellan: { filer: ['explosion_granat_mellan_a'], volym: 2.0, ton: 0.06, db: 1, ref: 60 },
  explosion_fjarran: { filer: ['explosion_granat_fjarran_b'], volym: 1.8, ton: 0.1, db: 2, ref: 160 },
  jordregn: { filer: ['jordregn_b'], volym: 0.55, ton: 0.08, db: 2, ref: 20 },
  // Steg och krypning. Egna steg ligger lågt, ungefär i nivå med bakgrundsljudet: de var 9 till 11 dB för starka (volym 0,38) när spelet provades på telefon.
  // Sänkta en gång till efter nästa telefonprov (25 december): grus 0,11 → 0,065, jord och gräs 0,13 → 0,08, krypning 0,16 → 0,10, utrustning 0,20 → 0,13.
  steg_grus: { filer: serie('steg_grus', 6), volym: 0.065, ton: 0.06, db: 2, ref: 8 },
  steg_jord: { filer: serie('steg_jord', 5), volym: 0.08, ton: 0.06, db: 2, ref: 8 },
  steg_gras: { filer: serie('steg_gras', 5), volym: 0.08, ton: 0.06, db: 2, ref: 8 },
  kryp_gras: { filer: serie('kryp_gras', 3), volym: 0.10, ton: 0.08, db: 2, ref: 6 },               // också på jord
  kryp_grus: { filer: serie('kryp_grus', 3), volym: 0.10, ton: 0.08, db: 2, ref: 6 },
  // Kulor som träffar och viner förbi
  traff_sten: { filer: serie('traff_sten', 3), volym: 1.1, ton: 0.12, db: 3, ref: 22 },
  traff_tra: { filer: serie('traff_tra', 3), volym: 0.9, ton: 0.12, db: 3, ref: 22 },
  traff_jord: { filer: serie('traff_jord', 3), volym: 0.8, ton: 0.12, db: 3, ref: 22 },
  traff_metall: { filer: serie('traff_metall', 3), volym: 1.5, ton: 0.12, db: 3, ref: 45, eko: 0.2 },
  traff_sack: { filer: serie('traff_sack', 3), volym: 0.7, ton: 0.12, db: 3, ref: 22 },              // sandsäck och kropp
  forbi: { filer: serie('kula_forbi', 3), volym: 1.2, ton: 0.12, db: 3, ref: 30 }
};
// Ekosvansen som läggs under skott utan eget eko i filen.
export const SVANS = 'skott_eko_a';
// Bakgrund som går runt utan skarv. fran och till är slingans början och slut i filen, i sekunder.
export const SLINGOR = {
  vind: { fil: 'bakgrund_vind_a', volym: 1.0, fran: 0.25, till: 30.25 },
  faglar: { fil: 'bakgrund_faglar_b', volym: 0.9, fran: 0.25, till: 30.25 },
  strid: { fil: 'bakgrund_strid_a', volym: 0.8, fran: 0.25, till: 40.25, slumpstart: true }        // strid långt borta
};
// Avstånd och tider som styr mixen.
export const MIX = {
  nara: 60, fjarran: 150,            // m: mellan dessa tonas ett skott över från nära till fjärran
  andras: 1.5,                       // andras skott spelas så mycket starkare än de egna, så att de hörs på håll
  explosion: [18, 32, 85, 115],      // m: nära tonas över till mellan, och mellan till fjärran
  jordregn: 0.35,                    // s efter smällen
  langtBorta: 0.45,                  // så starkt hörs de slumpade smällarna långt bort, mot en riktig explosion på samma avstånd
  bultStang: 0.4,                    // s mellan att slutstycket öppnas och stängs
  faglarTystnar: 0.5, faglarTysta: 6, faglarAter: 25,    // s: fåglarna tystnar vid skott, är tysta, och kommer tillbaka
  faglarInom: 100,                   // m: skott och smällar närmare än så tystar fåglarna
  skrammelSteg: [4, 6],              // utrustningen skramlar vart 4:e till 6:e språngsteg
  // Begränsaren sist i kedjan. Den ska släppa igenom enstaka ljud orörda och bara hålla emot när mycket smäller samtidigt.
  begransare: { troskel: -6, kna: 6, kvot: 12, anslag: 0.003, slapp: 0.12 }
};
// Alla filer kartan använder, i den ordning de ska avkodas: det man hör först kommer först, de långa slingorna sist.
export const KARTFILER = [...new Set([...Object.values(GRUPPER).flatMap(g => g.filer), SVANS, ...Object.values(SLINGOR).map(s => s.fil)])];

// Välj en av antal filer, aldrig samma som förra gången. slump ger ett tal 0–1.
export function valj(antal, forra = -1, slump = Math.random) {
  if (antal < 2) return 0; if (forra < 0 || forra >= antal) return Math.min(antal - 1, Math.floor(slump() * antal));
  const i = Math.min(antal - 2, Math.floor(slump() * (antal - 1))); return i >= forra ? i + 1 : i;
}
export const dbTillStyrka = db => Math.pow(10, db / 20);
const mjukt = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Hur mycket av det nära och det fjärran ljudet som hörs på avståndet d. Lika stark summa hela vägen.
export function avstandsvikt(d, nara = MIX.nara, fjarran = MIX.fjarran) {
  const t = Math.max(0, Math.min(1, (d - nara) / (fjarran - nara))); return { nara: Math.cos(t * Math.PI / 2), fjarran: Math.sin(t * Math.PI / 2) };
}
// Hur mycket av de tre explosionsljuden som hörs på avståndet d.
export function explosionsvikter(d, g = MIX.explosion) {
  const a = mjukt(g[0], g[1], d), b = mjukt(g[2], g[3], d); return { nara: Math.sqrt(1 - a), mellan: Math.sqrt(a * (1 - b)), fjarran: Math.sqrt(b) };
}
// Ljudgruppen för steg på ett underlag, och för krypning.
export const steggrupp = underlag => GRUPPER['steg_' + underlag] ? 'steg_' + underlag : 'steg_jord';
export const krypgrupp = underlag => underlag === 'grus' ? 'kryp_grus' : 'kryp_gras';
// Ljudgruppen för en kula som träffar ett material, och hur den ska spelas.
export function traffgrupp(material) {
  if (material === 'metall') return { grupp: 'traff_metall' }; if (material === 'sten') return { grupp: 'traff_sten' };
  if (material === 'tak') return { grupp: 'traff_sten', takt: 1.15 }; if (material === 'tra') return { grupp: 'traff_tra' };
  if (material === 'sack' || material === 'kropp') return { grupp: 'traff_sack' };
  if (material === 'lov') return { grupp: 'traff_jord', volym: 0.4, takt: 1.3 };       // löv och buskar: svagt, tills ett eget ljud finns
  return { grupp: 'traff_jord' };
}
