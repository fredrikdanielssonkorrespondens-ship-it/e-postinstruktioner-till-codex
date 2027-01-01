// Panorama 12 – spelaren: var soldaten står, hur hög han är (stå / knä / ligg), hur han rör sig mot hinder och mark,
// stöd för vapnet, andning och hälsa. Kameran får aldrig hamna under marken.
import { LYFT } from './lyft.js';
import { I } from './installningar.js';
import { hojd, stegunderlag, vattendjup, vadfart, LIGGDJUP, MAXDJUP } from './mark.js';
import { START, TESTBANA, KANT } from './karta.js';
import { farter } from './styrning.js';
import { STOD, stodkant, resaOga } from './stod.js';
import { sartak, traffRaknas } from './traffregler.js';

const klocka = () => (globalThis.performance ? performance.now() : Date.now()) / 1000;
export const LUTNING = { sta: [-1.25, 1.3], kna: [-1.1, 1.3], ligg: [-0.3, 0.75] };
export const OGA = { sta: 1.66, kna: 1.06, ligg: 0.33 }, KROPP = { sta: 1.8, kna: 1.25, ligg: 0.55 };
const STEGLANGD = { sta: 0.74, kna: 0.5, ligg: 0.3 };
// Svaj och skakning, i tusendelar (mrad). Svajet är långsamt, skakningen snabb och liten. Stående skakar det lite hela tiden,
// på knä mindre, och liggande är geväret helt stilla. Kulsprutan är mycket skakig stående, lite bättre på knä och bra liggande.
const SVAJ = { sta: 2.3, kna: 1.35, ligg: 0 };                    // gevär: långsamt svaj när man står stilla
const SKAK = { sta: 2.4, kna: 1.0, ligg: 0 };                     // gevär: snabb skakning
const VILA_STILLA = 1.6, VILA_LAGT = 2;                          // orken kommer så här många gånger fortare tillbaka när man står still (1,6) och när man sitter på knä eller ligger still (2)
const KSP_SVAJ = { sta: 5.5, kna: 3.0, ligg: 0.4 };               // kulspruta: långsamt svaj
const KSP_SKAK = { sta: 7.0, kna: 3.5, ligg: 0.6 };               // kulspruta: snabb skakning
const LUGN = 0.16;                                                // allt svaj och all skakning gånger detta: Fredrik ville ha hälften i alla lägen (26 december) och lite till (29 december: från 0,5 till 0,35; 30 december: 0,16, nästan ingen skakning alls). Efter en rusning, med hög puls, skakar det mer: se RUSAT
const RUSAT = { svaj: 2.4, skak: 2 };                          // så mycket mer strax efter en rusning, när pulsen är hög (P.trott 1). Går över på nio sekunder
const SVAJ_KRYPER = 0.42;                                         // svaj medan man kryper (ligger man still är det noll)
const BRADA = { over: 0.2, hogst: 0.6 };                         // ögat över fönsterbrädan när geväret ligger på den, och hur högt man får resa sig och ändå ha stöd
// Håller man andan: så stor del av svajet och skakningen är kvar. Stående och på knä bara lite (sänkt en gång till den 28 december). Liggande och med stöd står siktet helt stilla. (Fredriks önskemål 27 december.)
const ANDAN = { svaj: 0.05, skak: 0.1, tid: 0.09 };                // tid: så mjukt går det över (sekunder)
const SVAJ_STOD = 0.06, ANDNING_STOD = 0.08;                       // med stöd mot en mur: andel av svajet och andningen som är kvar (förut 0,15 och 0,2)
const SKAK_STOD = 0;                                           // andel av skakningen som är kvar när vapnet vilar mot ett stöd

// plats (frivilligt): { start: { x, z, riktning }, grans: { x0, x1, z0, z1 } } för en annan bana än byn (se banvarld.js).
// I ett starkt sikte syns varje rörelse så många gånger större. Därför minskar svaj, rekyl och skakning av smällar med förstoringen, så att de ser ungefär lika små ut i alla sikten.
const iSikte = (zoom, k) => 1 / (1 + k * (Math.max(1, zoom || 1) - 1));
const LOVFART = 0.6;              // farten inne i en buske eller en gles häck
export function skapaSpelare(THREE, K, R, blick, kamera, vid = () => {}, plats = null) {
  const HEM = plats ? plats.start : START, GRANS = plats ? plats.grans : { x0: -KANT, x1: KANT, z0: -KANT, z1: KANT + 3 };
  const P = { x: HEM.x, z: HEM.z, y: hojd(HEM.x, HEM.z), oga: OGA.sta, stod: false, stodNamn: '', halsa: 100, lever: true, fas: 0, fartNu: 0, omrade: 'a', bas: null, luft: 1, hallerAndan: false, andfadd: 0, svajX: 0, svajY: 0, svajFaktor: 1,
    rekylP: 0, rekylY: 0, skak: 0, trott: 0, ork: 1, orkSlut: false, senastTraff: -99, fram: new THREE.Vector3(), tid: 0, kanResa: true, vapenSkala: 1, sikt: 0 };
  const rk = { p: 0, y: 0, vp: 0, vy: 0 }, tmp = new THREE.Vector3();
  let fovBas = 60;
  // Synfältet räknas på höjden. Liggande telefon: 95 grader på bredden. Upprätt telefon är smal, så där får höjden vara större (synfaltUppratt),
  // annars blir bilden ett smalt rör: 68 grader på höjden ger bara 35 grader på bredden, 84 ger 45.
  function synfalt() { const a = kamera.aspect, v = 2 * Math.atan(Math.tan(47.5 * Math.PI / 180) / a) * 180 / Math.PI; fovBas = Math.max(46, Math.min(a < 1 ? I.synfaltUppratt : 68, v)); return fovBas; }
  function tillOmrade(namn) {
    P.omrade = namn; const s = namn === 't' ? TESTBANA : P.bas || HEM; P.x = s.x; P.z = s.z; P.y = s.y ?? hojd(P.x, P.z); P.vy = 0; R.stanna(); R.sattStallning('sta'); R.S.v = 0; R.S.vs = 0; blick.sattRiktning(s.riktning || 0, 0); P.oga = OGA.sta; P.halsa = 100; P.lever = true; P.luft = 1; P.trott = 0; P.ork = 1; P.orkSlut = false; R.S.utanOrk = false; vid('omrade', namn);
  }
  // Spelaren tar över en kamrats kropp (js/kroppsbyte.js): platsen, hållet, ställningen, hälsan och orken är hans.
  function tagKropp(q) {
    P.x = q.x; P.z = q.z; P.y = q.y; P.vy = 0; R.stanna(); R.sida(0); R.sattStallning(q.stallning); R.S.v = R.S.vs = 0; blick.sattRiktning(q.riktning, q.lut || 0); P.oga = OGA[q.stallning]; P.brada = P.kant = null; P.horn = null; P.stod = false; P.stodT = 9;
    P.halsa = q.halsa; P.sar = sartak(P.halsa); P.senastTraff = P.tid; P.ork = q.ork; P.orkSlut = false; R.S.utanOrk = false; P.trott = 0; P.andfadd = 0; P.luft = 1; P.hallerAndan = false; P.andK = 0; P.skak = 0; P.fartNu = 0; rk.p = rk.y = rk.vp = rk.vy = 0;
  }
  // Står man bakom något lagom högt att titta upp över? Då styr fingret på ställningsknappen höjden (P.resa) i stället för gången.
  const bakomMur = () => P.lever && R.S.stallning !== 'ligg' && P.fartNu < 0.9 && !(P.horn && P.horn.aktiv) ? stodkant(K, hojd, P, blick.B.kropp, 0, R.S.stallning, P.stodOver, P.stodUpp || 0) : null;
  // Byt ställning. Uppåt bara om det finns plats.
  function stallning(ny) {
    const nu = R.S.stallning; if (ny === nu || !P.lever) return true; if (ny === 'ligg' && vattendjup(P.x, P.z) > LIGGDJUP) { vid('for-djupt'); return false; }
    if (KROPP[ny] > KROPP[nu] && K.blockerad(P.x, P.z, I.spelarRadie * 0.9, P.y + 0.35, P.y + KROPP[ny]) || (KROPP[ny] > KROPP[nu] && K.vaning && !K.vaning.fritt(P.x, P.z, P.y, KROPP[ny]))) { vid('for-lagt'); return false; }
    R.sattStallning(ny); vid('stallning', ny); return true;
  }
  const ner = () => stallning(R.S.stallning === 'sta' ? 'kna' : 'ligg'), upp = () => stallning(R.S.stallning === 'ligg' ? 'kna' : 'sta');
  function hallAndan(pa) { if (pa && P.luft > 0.2 && I.andningPa) P.hallerAndan = true; else P.hallerAndan = false; }
  function rekyl(styrka = 1) { if (!I.rekylPa) return; const s = styrka * I.rekylStyrka * iSikte(P.zoomNu, 0.15); rk.vp += 0.55 * s; rk.vy += (Math.random() - 0.5) * 0.3 * s; }
  function skaka(styrka) { if (I.rekylPa) P.skak = Math.max(P.skak, styrka * I.rekylStyrka); }
  // kula: en träff av ett vapen (js/traffregler.js). Två kulor i samma ögonblick räknas som en.
  function skada(n, fran, kula = false) { if (P.skyddad || (kula && P.lever && !traffRaknas(P, n, P.tid, 'spelare'))) return; if (!P.lever || (I.ododlig && !P.duell)) { vid('traffad', fran); return; }        // skyddad: nyss startad i en duell. Provläget gäller inte mot en annan spelare.
    P.halsa -= n; P.senastTraff = P.tid; skaka(0.6); vid('traffad', fran); if (P.halsa <= 0) { P.halsa = 0; P.lever = false; R.stanna(); vid('dod'); } }

  function uppdatera(dt, t) {
    P.tid = t; const st = R.S.stallning; R.tick(klocka()); P.sar = P.lever ? sartak(P.halsa) : 1; R.S.sarTak = P.sar < 1 ? Math.max(...farter('sta').filter(v => v <= P.sar * I.maxFart + 1e-6)) : Infinity; const S = R.uppdatera(dt);       // fingrarnas tider mäts med webbläsarens klocka, inte med speltiden
    // i ett gömställe tar löven emot uppåt och neråt (js/gomkansla.js)
    P.stodd = (P.stodd || 0) + ((P.stod ? 1 : st === 'kna' ? 0.45 : 0) - (P.stodd || 0)) * (1 - Math.exp(-dt / 0.2)); blick.B.forstoring = P.zoomNu || 1; blick.B.stodd = P.stodd;      // handens darr dämpas i siktet (js/stadga.js)
    blick.begransa(...(P.gom ? P.gom.lutning : LUTNING[st])); blick.B.fri = !!(R.led && P.lever); if (blick.B.fri) blick.vandKropp(R.led.yaw, dt); blick.B.gar = P.lever && Math.hypot(S.v, S.vs) > 0.02; const b = blick.uppdatera(dt), sy = Math.sin(b.yaw), cy = Math.cos(b.yaw);
    // Man går alltid dit man tittar: både fingret och telefonen styr. Går kartläget åt spelaren (R.led) följs dess riktning exakt, och då är blicken fri.
    const gr = R.led ? R.led.yaw : b.kropp, sg = Math.sin(gr), cg = Math.cos(gr);
    // --- flytta med kollision (framåt/bakåt och sidled) ---
    let dx = 0, dz = 0; const djup = P.djup = vattendjup(P.x, P.z), vad = vadfart(djup) * (P.iLov ? LOVFART : 1) * dt, fordjupt = (x, z) => { const d = vattendjup(x, z); return d > MAXDJUP && d > djup; };
    if (P.lever) { dx = (sg * S.v + cg * S.vs) * vad; dz = (-cg * S.v + sg * S.vs) * vad; if (st === 'ligg' && djup > LIGGDJUP + 0.05) stallning('kna'); }
    if (dx || dz) {
      const r = (K.vaning || K).flytta(P.x, P.z, P.x + dx, P.z + dz, I.spelarRadie, P.y, KROPP[st]); let nx = r.x, nz = r.z;
      if (P.omrade === 't') { nx = Math.max(TESTBANA.x0 + 4, Math.min(TESTBANA.x1 - 4, nx)); nz = Math.max(TESTBANA.z0 + 4, Math.min(TESTBANA.z1 - 4, nz)); } else { nx = Math.max(GRANS.x0, Math.min(GRANS.x1, nx)); nz = Math.max(GRANS.z0, Math.min(GRANS.z1, nz)); }
      if (fordjupt(nx, nz)) { if (!fordjupt(nx, P.z)) nz = P.z; else if (!fordjupt(P.x, nz)) nx = P.x; else { nx = P.x; nz = P.z; } }
      const gick = Math.hypot(nx - P.x, nz - P.z); P.fartNu = gick / dt; P.x = nx; P.z = nz;
      const f0 = Math.floor(P.fas * 2); P.fas += gick / STEGLANGD[st]; const inne = K.vaning && K.vaning.inne(P.x, P.y, P.z); if (Math.floor(P.fas * 2) !== f0) vid('steg', { stallning: st, underlag: P.iLov ? 'vass' : stegunderlag(P.x, P.z), inne: inne ? inne.yta : null, fart: P.fartNu, sprint: st === 'sta' && R.S.vaxel === 4 && P.sar === 1 });
      if (r.stott && gick < Math.hypot(dx, dz) * 0.25 && Math.abs(S.v) > 1) { R.S.v *= 0.6; }
    } else P.fartNu = 0;
    P.iLov = !!K.blockerad(P.x, P.z, 0.1, P.y + 0.2, P.y + KROPP[st], 'gles');        // inne i en buske: det går långsamt och prasslar
    if (K.vaning) K.vaning.steg(P, dt); else P.y = hojd(P.x, P.z);        // golv, trappor och mjukt fall i hus med våningar (js/vaningshus.js)
    // --- ögonhöjd: mjuk övergång mellan stå, knä och ligg ---
    // Vid ett öppet fönster läggs geväret på fönsterbrädan när man siktar: ögat söker sig till höjden där framstocken vilar. Tittar man brant ner reser man sig lite över kanten.
    P.brada = null; P.kant = null; const villStod = I.stodPa && P.lever && st !== 'ligg' && (P.siktar || P.villSikta) && P.fartNu < 1.1; if (villStod && K.vaning) { const w = K.vaning.fonsterVid(P.x, P.y, P.z, b.yaw); if (w && w.oppet) { const o = w.fonster.brost - P.y + Math.max(BRADA.over, P.stodOver || 0) + Math.max(0, Math.tan(-b.pitch)) * (w.avstand + 0.3); if (o < OGA.sta + 0.05 && o - OGA[st] < 0.35 && o - (w.fonster.brost - P.y) < BRADA.hogst) P.brada = o; } }
    // Likadant bakom en mur, en vall eller en dikeskant (js/stod.js)
    if (P.brada === null && villStod) { const k = stodkant(K, hojd, P, b.yaw, b.pitch, st, P.stodOver, P.lyft && P.lyft.S.aktiv ? Math.max(P.stodUpp || 0, LYFT.uppMer) : P.stodUpp || 0); if (k) { P.kant = k; P.brada = k.oga; } }
    // Fingret hålls på ställningsknappen bakom en mur: upp med huvudet, upp till skjutläge eller ner i skydd (js/stallknappar.js, js/stod.js)
    // Telefonen lyfts rakt upp bakom en mur: huvudet följer med, steglöst (js/lyft.js). När man siktar ligger vapnet på muren och höjden är låst.
    const lyH = P.lyft ? P.lyft.steg(dt, { far: P.lever && st === 'kna' && P.fartNu < 0.9 && !P.resa && !P.gom && !(P.horn && P.horn.aktiv), hitta: () => stodkant(K, hojd, P, b.kropp, 0, st, P.stodOver, Math.max(P.stodUpp || 0, LYFT.uppMer)), fotY: P.y, vila: OGA.kna, tak: OGA.sta, siktar: !!(P.siktar || P.villSikta) }) : null;
    let resH = null; if (P.resa && P.brada === null && P.lever && st !== 'ligg' && P.fartNu < 0.9) { const k = stodkant(K, hojd, P, b.kropp, 0, st, P.stodOver, P.stodUpp || 0); if (k) { const [h, vilar] = resaOga(P.resa, k, P, st); resH = h; if (vilar) { P.kant = k; P.brada = h; } } }
    const mal = P.brada ?? resH ?? lyH ?? OGA[st], tau = P.brada === null && resH === null && lyH !== null && Math.abs(lyH - P.oga) < 0.12 ? LYFT.mjuk : mal < P.oga ? 0.1 : P.brada !== null ? 0.13 : 0.2; P.oga += (mal - P.oga) * (1 - Math.exp(-dt / tau));
    // --- gung i steget / kryptaget ---
    const maxf = farter(st)[farter(st).length - 1] || 1, rel = Math.min(1, P.fartNu / maxf), ph = P.fas * Math.PI * 2;
    let gy = 0, gx = 0, roll = 0;
    if (st === 'ligg') { const a = Math.min(1, P.fartNu / 0.06); gx = Math.sin(ph * 0.5) * 0.035 * a; gy = Math.abs(Math.sin(ph * 0.5)) * 0.012 * a; roll = Math.sin(ph * 0.5) * 0.035 * a; }
    else { const a = (0.012 + 0.026 * rel) * Math.min(1, P.fartNu / 0.3); gy = Math.sin(ph) * a; gx = Math.sin(ph * 0.5) * a * 0.6; roll = Math.sin(ph * 0.5) * 0.006 * rel; }
    // --- trötthet, andning, stöd och svaj (för siktet) ---
    if (st === 'sta' && R.S.vaxel === 4 && P.fartNu > 2.5) P.trott = Math.min(1, P.trott + dt / 6); else P.trott = Math.max(0, P.trott - dt / 9);
    // --- orken (stapeln på skärmen): språng tär på den, allt annat ger tillbaka, och fortast går det i stillhet ---
    // När orken är slut går det inte att springa. Det går först igen när den har hämtat sig till I.orkTillbaka procent.
    // (P.trott här ovanför är pulsen efter ett språng: den gör siktet oroligt och går över fortare. Den syns inte på skärmen.)
    if (st === 'sta' && R.S.vaxel === 4 && P.fartNu > (farter('sta')[3] + I.maxFart) / 2) P.ork = Math.max(0, P.ork - dt / I.orkSprangTid); else P.ork = Math.min(P.sar, P.ork + dt / I.orkVilaTid * (P.fartNu < 0.2 ? (st === 'sta' ? VILA_STILLA : VILA_LAGT) : 1));
    if (!P.orkSlut && P.ork <= 0) { P.orkSlut = true; vid('ork-slut'); } else if (P.orkSlut && P.ork >= Math.min(I.orkTillbaka / 100, P.sar)) { P.orkSlut = false; vid('ork-ater'); }
    R.S.utanOrk = P.orkSlut; if (P.orkSlut && st === 'sta' && R.S.vaxel === 4) R.S.vaxel = 3;
    if (P.hallerAndan) { P.luft -= dt / Math.max(0.5, I.hallAndanTid); if (P.luft <= 0) { P.luft = 0; P.hallerAndan = false; P.andfadd = 1; vid('andas-ut'); } } else { P.luft = Math.min(1, P.luft + dt / (I.hallAndanTid * 1.4)); P.andfadd = Math.max(0, P.andfadd - dt / 2.5); }
    const hadeStod = P.stod; P.stod = false; P.stodNamn = '';
    if (I.stodPa) {
      if (st === 'ligg') { P.stod = true; P.stodNamn = 'marken'; } else if (P.brada !== null) { P.stod = Math.abs(P.oga - P.brada) < STOD.landar; P.stodNamn = P.kant ? P.kant.namn : 'fönsterbrädan'; }
      else { const oy = P.y + P.oga, tr = K.strale(P.x, oy - 0.3, P.z, sy, 0, -cy, 0.95, 'ga', { mark: false }); if (tr && tr.form && tr.form.y1 > oy - 0.52 && tr.form.y1 < oy - 0.07 && tr.form.kula) { P.stod = true; P.stodNamn = tr.form.namn || 'stöd'; } }
    }
    // vapnet landar på kanten: ett litet ljud och en liten sättning i vapnet (js/vapen.js)
    P.stodT = P.stod ? (hadeStod ? P.stodT + dt : 0) : 9; if (P.stod && !hadeStod && st !== 'ligg') vid('stod-landar', P.kant ? P.kant.material : 'tra');
    P.fingerT = Math.max(0, (P.fingerT || 0) - dt);
    P.andK = (P.andK || 0) + ((P.hallerAndan ? 1 : 0) - (P.andK || 0)) * (1 - Math.exp(-dt / ANDAN.tid)); if (P.andK < 0.002) P.andK = 0; else if (P.hallerAndan && P.andK > 0.995) P.andK = 1; const still = P.stod || st === 'ligg' ? 0 : 1, kvar = del => 1 + (del * still - 1) * P.andK;
    const svaj0 = (P.ksp ? KSP_SVAJ : SVAJ)[st] + (st === 'ligg' && !P.ksp && P.fartNu > 0.02 ? SVAJ_KRYPER : 0);
    const zk = iSikte(P.zoomNu, 0.09), rorelse = 1 + Math.min(3, P.fartNu * (st === 'ligg' ? 10 : 1.6)), bas = svaj0 * (P.stod && st !== 'ligg' ? (P.ksp ? STOD.kspSvaj : SVAJ_STOD) : 1) * rorelse * (1 + P.trott * RUSAT.svaj + P.andfadd * 1.4) * kvar(ANDAN.svaj) * LUGN * zk;
    const a1 = t * 1.15, a2 = t * 0.83 + 1.7, andning = I.andningPa ? (1 - P.andK) * Math.sin(t * (1.45 + P.trott * 2.2 + P.andfadd * 1.5)) * (st === 'ligg' ? (P.ksp ? 0.2 : 0) : P.stod ? ANDNING_STOD : 1.25) * (1 + P.trott) * LUGN * zk : 0;
    // skakningen blir mindre i ett kikarsikte (delas med roten ur förstoringen), annars vore det omöjligt att sikta stående med stark förstoring
    const skak = LUGN * ((P.ksp ? KSP_SKAK : SKAK)[st] * (P.stod && st !== 'ligg' ? (P.ksp ? STOD.kspSkak : SKAK_STOD) : 1) * (1 + P.trott * RUSAT.skak + P.andfadd) * kvar(ANDAN.skak) / Math.sqrt(P.zoomNu || 1) * (0.85 + 0.3 * Math.sin(t * 0.7 + 1))
      + I.fingerSkak * Math.min(1, P.fingerT / 0.3) / Math.sqrt(P.zoomNu || 1) * kvar(1) * (P.stod ? 0 : 1));       // fingret är mindre stadigt än att vrida telefonen: lite skak medan man drar och en kort stund efter
    P.svajFaktor = bas / SVAJ.sta;
    P.svajX = ((Math.sin(a1 + 0.6 * Math.sin(a2 * 0.37)) * 0.7 + Math.sin(a1 * 2.3 + 1) * 0.3) * bas + (Math.sin(t * 17.3 + Math.sin(t * 3.1) * 1.2) * 0.6 + Math.sin(t * 26.9 + 1.3) * 0.4) * skak) * 0.001;
    P.svajY = ((Math.sin(a2) * 0.6 + Math.sin(a2 * 2.1 + 2) * 0.25) * bas + andning + (Math.sin(t * 19.7 + 0.7 + Math.sin(t * 2.3) * 1.1) * 0.6 + Math.sin(t * 31.3 + 2.1) * 0.4) * skak) * 0.001;
    P.skakNu = skak; P.svajNu = bas;
    // I helt kikarsikte är man helt stilla (Fredrik 31 december). Bara den som just har sprungit, är sårad eller har hållit andan för länge andas så att det märks.
    if (P.hel > 0) { const oro = Math.min(1, Math.max(P.trott * 0.55, P.andfadd * 0.45, P.sar < 1 ? 0.3 : 0)) * (1 - P.andK), k = 1 - P.hel * (1 - oro); P.svajX *= k; P.svajY *= k; P.oro = oro; } else P.oro = 0;
    if (P.utanSvaj) P.svajX = P.svajY = 0;                    // bara för prov: helt stilla sikte
    // --- rekyl och skakning (fjäder tillbaka) ---
    rk.vp += (-rk.p * 190 - rk.vp * 21) * dt; rk.vy += (-rk.y * 190 - rk.vy * 21) * dt; rk.p += rk.vp * dt; rk.y += rk.vy * dt; P.rekylP = rk.p; P.rekylY = rk.y;
    let skx = 0, sky = 0; if (P.skak > 0.001) { const k = 0.05 * P.skak * iSikte(P.zoomNu, 0.25) * (P.stod && P.zoomNu > 1.5 ? 0.5 : 1); skx = (Math.random() - 0.5) * k; sky = (Math.random() - 0.5) * k; P.skak *= Math.exp(-dt * 7); }
    if (P.lever && P.halsa < 100 && t - P.senastTraff > 5) P.halsa = Math.min(100, P.halsa + dt * 9);
    // --- kameran ---
    const dod = P.lever ? 0 : Math.min(1, (P.dodT = (P.dodT || 0) + dt) / 0.9);
    if (P.lever) P.dodT = 0;
    // Hörnläget (js/horn.js): ögat flyttas ut runt hörnet i väggens mått, blicken vrids med och bilden står emot telefonens vridning.
    const hn = P.horn || null, hgir = hn ? hn.gir : 0;
    let ky = P.y + P.oga + gy - dod * (P.oga - 0.22) - (hn ? hn.ner * (1 - dod) : 0);
    const kx = P.x + cy * gx + (hn ? hn.tx * hn.fram - hn.nx * hn.sid : 0), kz = P.z + sy * gx + (hn ? hn.tz * hn.fram - hn.nz * hn.sid : 0);
    if (hn && hn.ligg > 0) ky += Math.max(-0.4, Math.min(0.4, hojd(kx, kz) - hojd(P.x, P.z))) * hn.ligg * (1 - dod);      // den som ligger följer marken under huvudet, precis som figuren (js/soldat.js: planUnder)
    // aldrig under marken: titta också en bit framför ögat (viktigt i sluttningar och liggande)
    ky = Math.max(ky, hojd(kx, kz) + 0.16 + (djup > 0 ? djup : 0), hojd(kx + sy * 0.3, kz - cy * 0.3) + 0.13, hojd(kx + sy * 0.6, kz - cy * 0.6) + 0.07);
    kamera.position.set(kx, ky, kz); kamera.rotation.set(b.pitch + rk.p + sky - dod * 0.5, -(b.yaw + hgir + rk.y + skx), roll + (hn ? hn.rull : 0) + dod * 0.9, 'YXZ');
    // Med kikarsikte eller rödpunkt zoomar omgivningen inte: förstoringen syns bara inne i siktet (siktbild.js). Med vanligt sikte (P.jarnZoom) förstoras hela bilden, och vapnet hålls lika stort. Vapnet kommer lite närmare när man siktar.
    P.hel = (P.hel || 0) + ((P.helsikte ? 1 : 0) - (P.hel || 0)) * (1 - Math.exp(-dt / 0.055)); if (P.hel < 0.003) P.hel = 0; if (P.hel > 0.997) P.hel = 1;       // helskärmssikte: vapnet förstoras tills linsen fyller skärmen
    P.vapenSkala = 1 + 0.5 * P.sikt + Math.max(0, (P.helSkala || 1.5) - 1.5) * P.hel * P.sikt; const jz = Math.max(1, P.jarnZoom || 1); P.vapenSkala /= jz; const fov0 = synfalt(), fov = jz > 1 ? 2 * Math.atan(Math.tan(fov0 * Math.PI / 360) / jz) * 180 / Math.PI : fov0; if (Math.abs(kamera.fov - fov) > 0.01) { kamera.fov = fov; kamera.updateProjectionMatrix(); }
    P.fram.set(Math.sin(b.yaw + hgir) * Math.cos(b.pitch), Math.sin(b.pitch), -Math.cos(b.yaw + hgir) * Math.cos(b.pitch)); P.ogaNu = ky - P.y;
    // Huvudet runt hörnet: det enda datorsoldaterna på andra sidan ser och kan träffa. Kroppen står kvar bakom hörnet.
    P.huvud = hn && P.lever && hn.k > 0.3 ? Object.assign(P.huvud || {}, { x: kx, y: ky, z: kz }) : null;
    return P;
  }
  return { P, uppdatera, bakomMur, stallning, ner, upp, hallAndan, rekyl, skaka, skada, tillOmrade, tagKropp, get fovBas() { return fovBas; } };
}
