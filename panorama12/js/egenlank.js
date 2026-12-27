// Panorama 12 – egenlank: startar sidan med egen länk. Läggs in i sidan av verktyg/bygg_lank.mjs och körs före spelet.
// Läser nyckeln ur länken, hämtar det låsta paketet och lämnar över filerna till laddaren (globalThis.P12PAKET).
import { nyckelUrLank, dekryptera, packaUpp, hamta, skapaDelar, PaketFel } from './paket.js';
import { lasBana, spelbana } from './bana.js';
import { forvalEnsam } from './ensam.js';

const MINNE = 'panorama12:nyckel', filer = globalThis.P12FILER;                // P12FILER fylls i av bygget: { start: [adress, storlek], paket: [adress, storlek], banor: { namn: [adress, storlek] }, delar: { namn: [adress, storlek, [filer]] } }
const paket = globalThis.P12PAKET = { karta: new Map(), andel: 0, vid: () => {}, redo: null, bana: () => Promise.resolve() };
const minne = { las() { try { return localStorage.getItem(MINNE) || ''; } catch (e) { return ''; } }, spara(n) { try { localStorage.setItem(MINNE, n); } catch (e) { /* lagring avstängd */ } } };
const TEXT = {
  'ingen-nyckel': ['Länken är inte hel', 'Öppna hela länken som du fick, även det som står efter tecknet #.'],
  'fel-nyckel': ['Länken stämmer inte', 'Öppna den senaste länken som du fick, även det som står efter tecknet #.'],
  'natet': ['Spelet gick inte att hämta', 'Kontrollera nätet och försök igen.'],
  'fel-fil': ['Spelet gick inte att hämta', 'Vänta en minut och försök igen.']
};
function visaStopp(kod) {
  const [rubrik, rad] = TEXT[kod] || TEXT.natet, s = document.createElement('section'), h = document.createElement('h1'), p = document.createElement('p'), k = document.createElement('button');
  s.id = 'stoppsida'; s.setAttribute('role', 'alert'); h.textContent = rubrik; p.textContent = rad; k.type = 'button'; k.className = 'primar'; k.textContent = 'Försök igen'; k.addEventListener('click', () => location.reload());
  s.append(h, p, k); document.body.append(s);
}
// Den som öppnar sidan själv (ingen inbjudan i länken) får "Spela ensam" förvalt, med det som valdes senast (js/ensam.js).
// Adressen ställs om här, innan något har läst banan ur den. P12NAT sätts av bygget när sidan har duell och ensamspel.
if (globalThis.P12NAT) { const till = forvalEnsam(); if (till) { try { history.replaceState(null, '', till); } catch (e) { /* då blir det duellen, som förut */ } } }
// Provar nyckeln i länken först, sedan den som sparades vid förra besöket.
const nycklar = [...new Set([nyckelUrLank(location.hash), nyckelUrLank(minne.las())])].filter(Boolean);
async function lasUpp(buf, o) {
  let fel = new PaketFel('ingen-nyckel'), inne = null; for (const n of nycklar) { try { inne = await dekryptera(buf, n); minne.spara(n); break; } catch (e) { fel = e; } }
  buf = null; if (!inne) throw fel; return packaUpp(inne, o);      // den låsta filen släpps innan innehållet packas upp
}
const tillAdress = (namn, f) => paket.karta.set(namn, URL.createObjectURL(new Blob([f.data], { type: f.typ }))), tillAdresser = m => { for (const [namn, f] of m) tillAdress(namn, f); };
// De stora paketen låses upp ett i taget, och varje fil lämnas vidare så fort den är klar. Annars ligger allt i minnet i flera kopior på en gång.
let ko = Promise.resolve(); const lasUppITur = buf => { const p = ko.then(() => { const b = buf; buf = null; return lasUpp(b, { fil: tillAdress }); }); ko = p.catch(() => {}); return p; };
// En fil som är inläst släpps ur minnet (js/laddare.js säger till). Bilder som sidan visar själv, till exempel i vapenmenyn, rörs inte.
paket.slapp = namn => { const u = paket.karta.get(namn); if (u) { URL.revokeObjectURL(u); paket.karta.delete(namn); } };
const adress = f => new URL(f, document.baseURI).href;
// Figurerna på knapparna ligger i startpaketet. De läggs in i sidans stil som data (stil.css använder dem som mask: --symSta och så vidare).
const SYMBOLER = { sta: '--symSta', kna: '--symKna', ligg: '--symLigg', springer: '--symSpringer' }, FIGURER = [['bilder/symboler/figurer.webp', '--figurer'], ...['a', 'b', 'c'].map(n => ['bilder/symboler/portratt_' + n + '.webp', '--portratt_usa_' + n])];      // FIGURER: de rörliga figurerna på fartknapparna
const somData = f => { const u = new Uint8Array(f.data); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return 'url("data:' + f.typ + ';base64,' + btoa(s) + '")'; };
// Bankorten på startsidan (bilder/bankort) ligger också i startpaketet.
const laggInKort = m => { for (const n of m.keys()) { const t = /^bilder\/bankort\/([a-z0-9]+)\.webp$/.exec(n); if (t) document.documentElement.style.setProperty('--kort_' + t[1], 'url("' + paket.karta.get(n) + '")'); } };
const laggInFigurer = m => { for (const n in SYMBOLER) { const f = m.get('bilder/symboler/symbol_' + n + '.png'); if (f) document.documentElement.style.setProperty(SYMBOLER[n], somData(f)); } for (const [namn, v] of FIGURER) { const g = m.get(namn); if (g) document.documentElement.style.setProperty(v, somData(g)); } };

if (!nycklar.length) { visaStopp('ingen-nyckel'); paket.redo = new Promise(() => {}); }
else {
  // Titelbilden ligger i ett eget litet paket, så att startsidan blir klar direkt.
  hamta(adress(filer.start[0]), filer.start[1]).then(b => lasUpp(b)).then(m => { tillAdresser(m); laggInFigurer(m); laggInKort(m); document.documentElement.style.setProperty('--titel', 'url("' + paket.karta.get('bilder/titel.webp') + '")'); }).catch(() => { /* sidan fungerar utan bild */ });
  // Hur långt hämtningen har kommit, räknat i byte över spelets paket och banans paket tillsammans.
  const del = { spel: [0, filer.paket[1]], bana: [0, 0] }, rakna = () => { paket.andel = (del.spel[0] * del.spel[1] + del.bana[0] * del.bana[1]) / (del.spel[1] + del.bana[1]); paket.vid(); };
  paket.redo = hamta(adress(filer.paket[0]), filer.paket[1], a => { del.spel[0] = a; rakna(); }).then(lasUppITur).then(() => { del.spel[0] = 1; rakna(); });
  paket.redo.catch(e => visaStopp(e && e.kod));
  // En bana från miljöchatten har ett eget paket. Det hämtas bara när banan ska spelas, och börjar hämtas direkt om länken pekar ut den.
  const banor = new Map();
  paket.bana = namn => {
    const f = filer.banor && filer.banor[namn]; if (!f) return Promise.resolve();
    if (!banor.has(namn)) { del.bana[1] = f[1]; const p = hamta(adress(f[0]), f[1], a => { del.bana[0] = a; rakna(); }).then(lasUppITur).then(() => { del.bana[0] = 1; rakna(); }); p.catch(e => visaStopp(e && e.kod)); banor.set(namn, p); }
    return banor.get(namn);
  };
  paket.bana(spelbana(lasBana()));
  // Varje vapen har ett eget litet paket. Det hämtas först när vapnet väljs (js/laddare.js, packad). Går det inte att hämta visas ingen stoppsida: spelaren behåller vapnet hen har.
  const delar = skapaDelar(filer.delar, (namn, d) => hamta(adress(d[0]), d[1]).then(b => lasUpp(b)).then(tillAdresser)); paket.del = delar.del; paket.delat = delar.delat;
}
