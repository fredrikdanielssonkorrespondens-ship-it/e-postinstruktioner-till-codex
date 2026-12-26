// Panorama 12 – känslan i ett gömställe: spelaren sitter i en buske eller en häck och ser ut genom ett titthål i löven.
// När man har krupit in till platsen, sitter still och vänder sig mot öppningen sätter man sig till rätta. Då går vapnet bara att vrida
// så långt löven tillåter: pipan tar i en gren, det tar emot mjukt och prasslar. För att vända sig om måste man flytta på sig.
// Löven och kvistarna runt ögat är miljöchattens modeller. Här finns bara reglerna. Ren räkning, inget Three.js.
//
// Banans lista (gomstallen i <bana>_bana.json): { id, x, z, ut, stallning: ['kna'], oppning, sort, fri: { vanster, hoger, upp, ner } (grader) }.
// fri är hur långt vapnet kan vridas åt varje håll innan det tar i. Saknas den gäller GOMKANSLA.fri.
//
//   const gom = skapaGomkansla({ P, blick, R, gomstallen, lutning: LUTNING, skymd, vid });      gom.uppdatera(dt, sedanSkott)  →  P.gom = { g, lutning, tryck, gomd } eller null
// skymd(g): från hur många av sidoriktningarna (GOMKANSLA.sidor) syns man inte? Spelet mäter det med blickar från sidorna. Minst fyra: skylten Gömd.
// Två eller tre: skylten Delvis gömd (ett glest snår där huvudet syns framifrån). true och false går också bra som svar.
export const GOMKANSLA = {
  radie: 0.7,                                        // så nära platsen måste man vara för att sätta sig till rätta (meter)
  stilla: 0.25,                                      // och så sakta måste man röra sig (m/s). Fortare än så: man kryper, och vrider sig fritt
  fri: { vanster: 13, hoger: 13, upp: 10, ner: 9 },  // grader, om banan inte säger annat
  mjuk: 0.05,                                        // så långt förbi gränsen fjädrar det innan det tar stopp (radianer, 3 grader)
  prassel: 0.006, prasselPaus: 0.35,                 // så mycket mer tryck mot grenen ger ett nytt prassel, och minsta tiden emellan
  sidor: [-1.4, -1.0, -0.6, 0.6, 1.0, 1.4], sidorDolda: 4, sidorHalv: 2, sidorAvstand: 25,      // dold = från minst fyra av de här riktningarna (radianer från rakt ut) syns man inte på 25 meter
  avslojad: 3,                                       // sekunder efter ett eget skott då skylten Gömd är släckt
};
const G = Math.PI / 180, vink = a => Math.atan2(Math.sin(a), Math.cos(a));
export const friVid = g => ({ ...GOMKANSLA.fri, ...(g && g.fri || {}) });
// Öppningen man sitter vid: den närmaste platsen inom räckhåll som passar ställningen, och bland dem den man är mest vänd mot.
export function oppningVid(gomstallen, P, st, yaw) {
  let b = null, bv = Infinity;
  for (const g of gomstallen || []) { if (!(g.stallning || ['kna']).includes(st) || Math.hypot(g.x - P.x, g.z - P.z) > GOMKANSLA.radie) continue; const v = Math.abs(vink(yaw - g.ut)); if (v < bv) { bv = v; b = g; } }
  return b;
}
export function skapaGomkansla({ P, blick, R, gomstallen, lutning, skymd = null, vid = () => {} }) {
  let satt = null, dold = 0, forraTryck = 0, prasselT = 9;
  function uppdatera(dt, sedanSkott = 9) {
    const st = R.S.stallning, B = blick.B; prasselT += dt;
    if (satt && (!P.lever || P.fartNu > GOMKANSLA.stilla || !(satt.stallning || ['kna']).includes(st) || Math.hypot(satt.x - P.x, satt.z - P.z) > GOMKANSLA.radie * 1.3)) { satt = null; vid('gom-ut'); }
    if (!satt && P.lever && P.fartNu <= GOMKANSLA.stilla && gomstallen && gomstallen.length) {
      const g = oppningVid(gomstallen, P, st, B.yaw); if (g) { const f = friVid(g), d = vink(B.yaw - g.ut); if (d <= f.hoger * G && d >= -f.vanster * G) { satt = g; { const n = skymd ? skymd(g) : GOMKANSLA.sidor.length; dold = typeof n === 'number' ? n : n ? GOMKANSLA.sidor.length : 0; } forraTryck = 0; vid('gom-in', g); } }
    }
    if (!satt) { blick.sektor(null); P.gom = null; return null; }
    const f = friVid(satt), L = lutning[st] || lutning.kna;
    blick.sektor({ mitt: satt.ut, vanster: f.vanster * G, hoger: f.hoger * G, mjuk: GOMKANSLA.mjuk });
    // pipan trycker mot en gren: prassel när trycket ökar, och när man når gränsen uppåt eller neråt
    const kant = B.pitch <= B.pitchMin + 1e-4 ? -1 : B.pitch >= B.pitchMax - 1e-4 ? 1 : 0, tryck = Math.abs(B.tryck || 0) + (kant && kant !== P.gomKant ? GOMKANSLA.prassel * 2 : 0);
    if (tryck > forraTryck + GOMKANSLA.prassel && prasselT > GOMKANSLA.prasselPaus) { prasselT = 0; vid('gom-prassel', Math.min(1, tryck / (GOMKANSLA.mjuk * 2))); }
    forraTryck = tryck > forraTryck ? tryck : Math.max(0, forraTryck - dt * 0.2); P.gomKant = kant;
    P.gom = { g: satt, lutning: [Math.max(L[0], -f.ner * G), Math.min(L[1], f.upp * G)], tryck: B.tryck || 0, gomd: dold >= GOMKANSLA.sidorDolda && sedanSkott > GOMKANSLA.avslojad, halv: dold >= GOMKANSLA.sidorHalv && dold < GOMKANSLA.sidorDolda && sedanSkott > GOMKANSLA.avslojad };
    return P.gom;
  }
  return { uppdatera, get satt() { return satt; } };
}
