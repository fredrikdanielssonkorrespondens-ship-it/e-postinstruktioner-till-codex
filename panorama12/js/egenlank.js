// Panorama 12 – egenlank: startar sidan med egen länk. Läggs in i sidan av verktyg/bygg_lank.mjs och körs före spelet.
// Läser nyckeln ur länken, hämtar det låsta paketet och lämnar över filerna till laddaren (globalThis.P12PAKET).
import { nyckelUrLank, oppna, hamta, PaketFel } from './paket.js';

const MINNE = 'panorama12:nyckel', filer = globalThis.P12FILER;                // P12FILER fylls i av bygget: { start: [adress, storlek], paket: [adress, storlek] }
const paket = globalThis.P12PAKET = { karta: new Map(), andel: 0, vid: () => {}, redo: null };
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
// Provar nyckeln i länken först, sedan den som sparades vid förra besöket.
const nycklar = [...new Set([nyckelUrLank(location.hash), nyckelUrLank(minne.las())])].filter(Boolean);
async function lasUpp(buf) { let fel = new PaketFel('ingen-nyckel'); for (const n of nycklar) { try { const m = await oppna(buf, n); minne.spara(n); return m; } catch (e) { fel = e; } } throw fel; }
const tillAdresser = m => { for (const [namn, f] of m) paket.karta.set(namn, URL.createObjectURL(new Blob([f.data], { type: f.typ }))); };
const adress = f => new URL(f, document.baseURI).href;

if (!nycklar.length) { visaStopp('ingen-nyckel'); paket.redo = new Promise(() => {}); }
else {
  // Titelbilden ligger i ett eget litet paket, så att startsidan blir klar direkt.
  hamta(adress(filer.start[0]), filer.start[1]).then(lasUpp).then(m => { tillAdresser(m); document.documentElement.style.setProperty('--titel', 'url("' + paket.karta.get('bilder/titel.webp') + '")'); }).catch(() => { /* sidan fungerar utan bild */ });
  paket.redo = hamta(adress(filer.paket[0]), filer.paket[1], a => { paket.andel = a; paket.vid(); }).then(lasUpp).then(m => { tillAdresser(m); paket.andel = 1; paket.vid(); });
  paket.redo.catch(e => visaStopp(e && e.kod));
}
