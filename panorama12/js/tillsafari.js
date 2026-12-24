// Panorama 12 – tillsafari: hjälper spelaren ut ur en app och över till Safari, där gyrot kan släppas fram.
// Egen del som kan användas i andra gyrospel. Den vet ingenting om gyro eller 3D – den kopierar bara länken och säger vad som är nästa steg.
//
// Sidan försöker inte öppna Safari själv. Claude-sidans ram stoppar det (kontrollerat i visaren), så en sådan knapp hade inte gjort något.
//
// kopiera() MÅSTE anropas direkt i ett tryck (click). Annars får sidan inte lägga något i urklipp.

export const SAFARITEXT = {
  vilar: 'Gyrot släpps inte fram inne i appen. Kopiera länken och öppna spelet i Safari.',
  kopierad: 'Länken är kopierad. Öppna Safari, tryck på adressfältet och klistra in den.',
  visa: 'Länken gick inte att kopiera. Håll fingret på den, välj Kopiera och klistra in den i Safari.'
};

export function skapaTillSafari(o = {}) {
  const g = o.global || globalThis, doc = g.document;
  const vanta = o.vanta || (ms => new Promise(r => setTimeout(r, ms)));
  const T = { lank: '', lage: 'vilar' };       // lage: vilar | kopierad | visa

  function satt(lank) { T.lank = typeof lank === 'string' && /^https:\/\/[^\s"'<>]+$/.test(lank) ? lank : ''; return T.lank; }
  // Läser länken ur en liten fil bredvid sidan: { "lank": "https://…" }. Saknas filen visas ingen knapp.
  async function hamta(fil = 'adress.json') { try { const s = await g.fetch(fil); if (s.ok) satt((await s.json()).lank); } catch (e) { /* ingen adress, ingen knapp */ } return T.lank; }

  // Två vägar: den gamla fungerar direkt i trycket även i äldre visare, den nya är den som webbläsarna rekommenderar.
  const tillUrklipp = o.tillUrklipp || (text => {
    let gick = false, ny = null;
    try {
      const t = doc.createElement('textarea'); t.value = text; t.readOnly = true; t.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;font-size:16px';
      doc.body.appendChild(t); t.focus({ preventScroll: true }); t.select(); t.setSelectionRange(0, text.length); gick = doc.execCommand('copy'); t.remove();
    } catch (e) { gick = false; }
    try { ny = g.navigator.clipboard ? g.navigator.clipboard.writeText(text) : null; } catch (e) { ny = null; }
    return ny ? ny.then(() => true, () => gick) : Promise.resolve(gick);
  });
  function kopiera() {
    if (!T.lank) return Promise.resolve('saknas');
    const l = tillUrklipp(T.lank);                                          // direkt i trycket
    return Promise.race([l, vanta(1200).then(() => false)]).then(gick => { T.lage = gick ? 'kopierad' : 'visa'; return T.lage; }, () => { T.lage = 'visa'; return T.lage; });
  }
  return { T, satt, hamta, kopiera, text: (lage = T.lage) => SAFARITEXT[lage] || SAFARITEXT.vilar };
}
