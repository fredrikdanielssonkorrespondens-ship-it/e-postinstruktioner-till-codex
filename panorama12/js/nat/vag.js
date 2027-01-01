// Panorama 12 – nät: vägar. En väg bär meddelanden mellan två spelare. Spelet (natspel.js) vet inte vilken väg som används,
// så en väg kan bytas mot en annan utan att något annat ändras. Alla vägar har samma form:
//   starta()             börja koppla
//   skicka(buf)          snabb kanal där meddelanden får tappas: lägen, 20 gånger i sekunden
//   skickaSakert(obj)    säker kanal där allt kommer fram i ordning: hälsning, senare träffar och poäng. Ett litet objekt.
//   vid.data(buf), vid.besked(obj), vid.lage(lage)        det spelet lyssnar på
//   lage                 { lage: 'kopplar' | 'vantar' | 'ansluten' | 'fel', text, typ }
//   stang()
//   logg, notera(text)   de senaste händelserna: [sekunder sedan start, text, antal gånger, senaste gången]. Till felrapporten.
//                        Aldrig adresser eller nycklar. Samma rad om och om igen blir en rad med ett antal, så att loggen inte fylls av en slinga.
//   omstart()            börja om från början (knappen Försök igen)
// Vägar som finns: lokalVag (två fönster i samma webbläsare, för prov) och peerVag (direkt mellan två telefoner, peervag.js).

export function grund(namn) {
  const t0 = Date.now();
  const V = { namn, lage: { lage: 'kopplar', text: 'kopplar upp …', typ: '' }, vid: { data() {}, besked() {}, lage() {} }, logg: [], svart: false, kandidater: '', motKandidater: '',
    notera(text) {
      const t = Math.round((Date.now() - t0) / 100) / 10, x = String(text).slice(0, 110), L = V.logg;
      for (let i = L.length - 1; i >= Math.max(0, L.length - 6); i--) if (L[i][1] === x) { L[i][2] = (L[i][2] || 1) + 1; L[i][3] = t; return; }
      L.push([t, x]); if (L.length > 40) L.splice(0, L.length - 40);
    },
    satt(lage, text = '', typ = '') { if (V.lage.lage === lage && V.lage.text === text && V.lage.typ === typ) return; V.notera(lage + (text ? ': ' + text : '') + (typ ? ' (' + typ + ')' : '')); V.lage = { lage, text, typ }; try { V.vid.lage(V.lage); } catch (e) { console.warn(e); } },
    starta() {}, skicka() {}, skickaSakert() {}, stang() {}, omstart() {} };
  return V;
}

// Två fönster i samma webbläsare på samma apparat. Används för att prova nätkoden utan nät.
export function lokalVag({ rum }) {
  const V = grund('lokal'), kanal = new BroadcastChannel('p12-nat-' + rum), jag = Math.random().toString(36).slice(2); let andra = null, takt = null;
  kanal.onmessage = e => {
    const m = e.data; if (!m || m.fran === jag) return;
    // Svaret skickas först: annars hinner det första beskedet (hälsningen med version och bana) fram innan den andra sidan vet vem som skickar, och kastas.
    if (m.hej) { if (!m.svar) kanal.postMessage({ fran: jag, hej: 1, svar: 1 }); if (!andra) { andra = m.fran; V.satt('ansluten', '', 'samma apparat'); } return; }
    if (m.fran !== andra) return;
    if (m.hejda) { andra = null; V.satt('vantar', 'motspelaren stängde sidan. Väntar …'); return; }
    if (m.d) V.vid.data(m.d); else if (m.b) V.vid.besked(m.b);
  };
  V.skicka = buf => { if (andra) kanal.postMessage({ fran: jag, d: buf }); };
  V.skickaSakert = obj => { if (andra) kanal.postMessage({ fran: jag, b: obj }); };
  V.starta = () => { V.satt('vantar', 'väntar på motspelaren …'); kanal.postMessage({ fran: jag, hej: 1 }); takt = setInterval(() => { if (!andra) kanal.postMessage({ fran: jag, hej: 1 }); }, 700); };
  const hejda = () => { try { kanal.postMessage({ fran: jag, hejda: 1 }); } catch (e) { /* redan stängd */ } };
  V.stang = () => { clearInterval(takt); globalThis.removeEventListener?.('pagehide', hejda); hejda(); kanal.close(); }; addEventListener('pagehide', hejda);
  return V;
}

// Gör en väg sämre med flit: fördröjning och ojämnhet i sekunder, tapp som andel (0,05 = 5 %). Bara för prov.
export function medFel(V, fel = {}) {
  const rak = V.skicka, f = fel.fordrojning || 0, j = fel.ojamnhet || 0, tapp = fel.tapp || 0;
  V.skicka = buf => { if (Math.random() < tapp) return; const kopia = buf.slice(0); setTimeout(() => rak(kopia), 1000 * (f + Math.random() * j)); };
  V.fel = fel; return V;
}
