// Panorama 12 – gyrolov: frågar om lov att läsa telefonens rörelser och håller reda på varför det inte går.
// Egen del som kan användas i andra spel. Den vet ingenting om sikte eller 3D – den sköter bara frågorna och säger vad som hände.
//
// Tre fall:
//   1. Vanlig webbsida. iPhone frågar själv en gång ("rörelse och orientering"). Android och dator frågar inte.
//   2. Claude-sida i en webbläsare. Först frågar Claude-sidan besökaren. Säger man ja laddas sidan om.
//      Efter omladdningen frågar iPhone som i fall 1. Det blir alltså två frågor första gången.
//   3. Claude-sida inne i Claudes app. Där släpps rörelserna aldrig fram. Sidan måste öppnas i Safari.
//
// fraga() MÅSTE anropas direkt i ett tryck (click). Annars svarar iPhone nej utan att fråga.

// kod → [kort besked i spelet, längre råd i Gyrokontrollen]
const TEXTER = {
  'ej-provat': ['Gyro är inte påslaget än.', 'Tryck på Prova gyro igen.'],
  'vantar': ['Väntar på svar om rörelse …', 'Svara på frågan som visas.'],
  'ja': ['Gyro på: luta telefonen för att sikta.', 'Gyrot fungerar. Luta och vrid telefonen för att sikta.'],
  'app': ['Gyro går inte i Claude-appen. Öppna sidan i Safari.', 'Här får sidan inte läsa telefonens rörelser. Så är det inne i Claude-appen. Öppna samma länk i Safari i stället. Du kan spela ändå och sikta med fingret.'],
  'stangt': ['Gyro släpps inte fram här. Prova i Safari.', 'Claude-sidan släpper inte fram telefonens rörelser här. Inne i Claude-appen går det aldrig: öppna då samma länk i Safari. Är du redan i Safari: ladda om sidan och tryck Prova gyro igen. Du kan spela ändå och sikta med fingret.'],
  'dator': ['Ingen gyro här. Sikta med musen.', 'Här finns ingen gyro att läsa. Sikta med musen. På telefonen: öppna länken i Safari, inte i Claude-appen.'],
  'laddar-om': ['Tillåtet. Sidan laddas om – tryck Starta igen.', 'Du har tillåtit rörelse för sidan. Sidan laddas om. Tryck sedan Starta och svara Tillåt en gång till när telefonen frågar.'],
  'vard-nej': ['Rörelse är avstängt för den här sidan.', 'Du har svarat nej när Claude frågade om rörelse. Tryck Öppna tillstånd och tillåt rörelse. Ladda sedan om sidan.'],
  'vard-vantar': ['Svara Tillåt när Claude frågar om rörelse.', 'Claude-sidan har inte fått något svar på frågan om rörelse. Tryck Prova gyro igen och svara Tillåt. Sidan laddas då om.'],
  'telefon-nej': ['Telefonen nekar rörelse. Stäng Safari helt och försök igen.', 'Telefonen har fått svaret Nej på frågan om rörelse och orientering. Safari minns det tills appen stängs. Stäng Safari helt (svep bort den), öppna sidan igen och svara Tillåt.'],
  'okant-nej': ['Rörelse släpps inte fram hit.', 'Rörelserna släpps inte fram. Öppnar du sidan inne i Claude-appen går det inte: öppna länken i Safari. I Safari: stäng Safari helt, öppna sidan igen och svara Tillåt på frågorna.'],
  'osaker': ['Gyro kräver en säker adress (https).', 'Sidan visas utan säker anslutning. Då lämnar telefonen inte ut rörelser. Öppna sidan med en adress som börjar på https.'],
  'saknas': ['Ingen gyro här. Sikta med fingret eller musen.', 'Den här webbläsaren har ingen gyro. Sikta med fingret till höger om mitten, eller med musen.'],
  'app-visare': ['Gyro släpps inte fram i den här appen. Öppna länken i Safari.', 'Sidan visas inne i en app som inte släpper fram telefonens rörelser. Öppna samma länk i Safari i stället. Du kan spela ändå och sikta med fingret.'],
  'tyst': ['Inga rörelser kommer fram. Sikta med fingret eller musen.', 'Inget hindrar gyrot, men inga rörelser kommer fram. På en dator är det normalt. På en telefon: ladda om sidan och tryck Prova gyro igen.']
};
// En rad till startsidan, innan något har frågats: vad som väntar när man trycker Starta.
const FORHAND = {
  app: 'Gyro går inte här inne i Claude-appen. Kopiera länken och öppna den i Safari för att sikta med telefonen.',
  stangt: 'Gyro släpps inte fram här. Visas sidan i Claude-appen? Öppna då länken i Safari. Du kan spela ändå och sikta med fingret.',
  dator: 'På datorn siktar du med musen. Gyro finns på telefonen: öppna länken i Safari där.',
  prompt: 'Första gången får du två frågor om rörelse. Svara Tillåt på båda. Sidan laddas om mellan frågorna.',
  denied: 'Rörelse är avstängt för den här sidan. Starta och öppna Gyrokontroll i menyn.',
  granted: 'Svara Tillåt när telefonen frågar om rörelse. Bäst med telefonen på bredden och ljudet på.',
  vanlig: 'Tryck Starta och svara Tillåt när telefonen frågar om rörelse.',
  osaker: 'Gyro kräver en säker adress (https). Du kan spela ändå och sikta med fingret.'
};
const VARDNAMN = { ingen: 'behövs inte', okant: 'okänt', granted: 'tillåtet', prompt: 'inte frågat än', denied: 'nekat', unavailable: 'går inte här' };
const TELEFONNAMN = { 'ej-fragad': 'inte frågat än', 'behovs-inte': 'behövs inte här', granted: 'tillåtet', denied: 'nekat', fel: 'frågan gick inte att ställa', saknas: 'gyro finns inte här' };

export function skapaGyrolov(o = {}) {
  const g = o.global || globalThis;
  const nu = o.nu || (() => (g.performance ? g.performance.now() : Date.now()));
  const vanta = o.vanta || (ms => new Promise(r => setTimeout(r, ms)));
  const L = { sida: 'vanlig', vard: 'ingen', telefon: 'ej-fragad', saker: g.isSecureContext !== false, visare: '', handelser: 0, senast: -1e9, varden: null, forsok: 0, kod: 'ej-provat' };
  let vard = null, forberedd = null, pagar = null;

  // Vilken sorts webbläsare det är. Används bara som upplysning i Gyrokontrollen, aldrig för att bestämma något.
  try {
    const ua = (g.navigator && g.navigator.userAgent) || '', ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && g.navigator.maxTouchPoints > 1);
    L.visare = !ios ? (/Android/.test(ua) ? 'Android' : 'dator eller annan enhet') : /CriOS/.test(ua) ? 'Chrome på iPhone' : /FxiOS|EdgiOS|OPiOS/.test(ua) ? 'annan webbläsare på iPhone' : /Version\/[\d.]+.*Safari\//.test(ua) ? 'Safari' : 'inbyggd visare i en app';
  } catch (e) { L.visare = 'okänd'; }

  const klar = kod => { L.kod = kod; return kod; };
  const fragarSjalv = () => [g.DeviceOrientationEvent, g.DeviceMotionEvent].some(k => k && typeof k.requestPermission === 'function');      // iPhone och iPad frågar själva
  // Claude-sidan släpper inte fram rörelser. Vad det beror på avgörs av var sidan visas: i en app, i en webbläsare på telefonen eller på en dator.
  const stangd = () => L.visare === 'inbyggd visare i en app' ? 'app' : L.visare === 'dator eller annan enhet' ? 'dator' : 'stangt';
  // Sant när sidan visas inne i en app som inte släpper fram rörelser. Då hjälper det inte att fråga igen, bara att öppna sidan i Safari.
  const iApp = () => L.kod === 'app' || L.kod === 'app-visare' || (L.vard === 'unavailable' && stangd() === 'app');
  const forhand = () => !L.saker ? FORHAND.osaker : L.vard === 'unavailable' ? FORHAND[stangd()] : FORHAND[L.vard] || (L.vard === 'ingen' && fragarSjalv() ? FORHAND.vanlig : '');
  const flodar = (inom = 1000) => L.handelser > 2 && nu() - L.senast < inom;
  function handelse(p) { L.handelser++; L.senast = nu(); if (p) L.varden = p; if (L.handelser > 2 && L.kod !== 'ja' && L.kod !== 'vantar') L.kod = 'ja'; }      // rörelser som kommer = gyrot fungerar, vad en tidigare fråga än kom fram till
  async function lasVard() {
    if (!vard) return L.vard;
    try { const s = await vard.state('motion'); if (typeof s === 'string' && s) L.vard = s; } catch (e) { /* behåll det vi vet */ }
    return L.vard;
  }
  // Körs när sidan laddas. Tar reda på om det är en Claude-sida och vad besökaren redan har svarat. Frågar ingenting.
  function forbered() {
    if (forberedd) return forberedd;
    forberedd = (async () => {
      const c = g.claude;
      if (!c || typeof c.use !== 'function') { L.sida = 'vanlig'; L.vard = 'ingen'; return L; }
      L.sida = 'claude'; L.vard = 'okant';
      try { vard = await c.use('permissions'); } catch (e) { vard = null; }
      if (vard && typeof vard.state === 'function') await lasVard(); else vard = null;
      return L;
    })();
    return forberedd;
  }
  // Fråga om lov. lyssna = funktion som börjar lyssna på rörelserna (anropas först när det är lönt). Ger en kod ur TEXTER.
  function fraga(lyssna) {
    if (pagar) return pagar;                        // en fråga väntar redan på svar
    forbered();                                     // ifall sidan inte hann förbereda: nu vet vi åtminstone om det är en Claude-sida
    L.forsok++; L.kod = 'vantar';
    const DO = g.DeviceOrientationEvent, DM = g.DeviceMotionEvent;
    const klass = [DO, DM].find(k => k && typeof k.requestPermission === 'function') || null;
    const vardFragar = !!vard && (L.vard === 'prompt' || L.vard === 'denied'), stopp = L.vard === 'unavailable';
    // Telefonens egen fråga måste ställas nu, i samma tryck. Den hoppas över när Claude-sidan ska fråga först (då laddas sidan ändå om).
    let lofte = null;
    if (L.saker && !vardFragar && !stopp) {
      if (klass) { try { lofte = Promise.resolve(klass.requestPermission()).then(s => (s === 'granted' || s === 'denied' ? s : 'fel'), () => 'fel'); } catch (e) { lofte = Promise.resolve('fel'); } }
      else L.telefon = DO ? 'behovs-inte' : 'saknas';
    }
    pagar = (async () => {
      if (!L.saker) return klar('osaker');
      if (stopp) return klar(stangd());
      if (vardFragar) {
        let svar = null; try { svar = await vard.request(['motion']); } catch (e) { svar = null; }
        if (svar && typeof svar.motion === 'string') L.vard = svar.motion; else await lasVard();
        return klar(L.vard === 'granted' ? 'laddar-om' : L.vard === 'unavailable' ? stangd() : L.vard === 'denied' ? 'vard-nej' : 'vard-vantar');
      }
      if (lofte) L.telefon = await lofte;
      try { if (lyssna) lyssna(); } catch (e) { /* utan lyssnare kommer inga rörelser, det märks strax */ }
      // Vänta på de första rörelserna. Är sidan upptagen (spelet byggs just då) kommer de sent, så väntan räknas både i tid och i antal andhämtningar.
      const start = nu(); let varv = 0; while (!flodar(700) && (nu() - start < 1300 || varv < 20) && nu() - start < 8000) { await vanta(70); varv++; }
      if (flodar(1500)) return klar('ja');
      // Inga rörelser kom. Ta reda på varför.
      if (L.sida === 'claude') {
        await Promise.race([forberedd, vanta(2000)]); await lasVard();
        if (L.vard === 'unavailable') return klar(stangd());
        if (L.vard === 'denied') return klar('vard-nej');
        if (L.vard === 'prompt') return klar('vard-vantar');
        if (L.vard !== 'granted' && L.telefon === 'denied') return klar(L.visare === 'inbyggd visare i en app' ? 'app' : 'okant-nej');
      }
      if (L.visare === 'inbyggd visare i en app') return klar('app-visare');
      if (L.telefon === 'denied') return klar('telefon-nej');
      if (L.telefon === 'saknas') return klar('saknas');
      return klar('tyst');
    })();
    const slapp = () => { pagar = null; }; pagar.then(slapp, slapp);
    return pagar;
  }
  // Claude-sidans egen ruta där besökaren kan ändra sitt svar. Måste anropas i ett tryck. Finns inte där rörelser aldrig släpps fram (i appen).
  const kanOppnaTillstand = () => !!vard && typeof vard.manage === 'function' && L.vard !== 'unavailable';
  async function oppnaTillstand() { if (!kanOppnaTillstand()) return false; try { await vard.manage(); return true; } catch (e) { return false; } }
  const text = (kod = L.kod) => (TEXTER[kod] || TEXTER.tyst)[0];
  const rad = (kod = L.kod) => (TEXTER[kod] || TEXTER.tyst)[1];
  // Raderna i Gyrokontrollen: [rubrik, värde, 'ok' | 'fel' | ''].
  function rader() {
    const ut = [['Sidan visas', L.sida === 'claude' ? 'som Claude-sida' : 'som vanlig webbsida', ''], ['Webbläsare', L.visare, '']];
    if (!L.saker) ut.push(['Säker adress (https)', 'nej', 'fel']);
    if (L.sida === 'claude') ut.push(['Claude-sidans lov', VARDNAMN[L.vard] || L.vard, L.vard === 'granted' ? 'ok' : L.vard === 'okant' || L.vard === 'prompt' ? '' : 'fel']);
    ut.push(['Telefonens lov', TELEFONNAMN[L.telefon] || L.telefon, L.telefon === 'granted' || L.telefon === 'behovs-inte' ? 'ok' : L.telefon === 'ej-fragad' ? '' : 'fel']);
    ut.push(['Rörelser mottagna', L.handelser + ' st' + (flodar() ? ' – kommer just nu' : L.handelser ? ' – har slutat komma' : ''), flodar() ? 'ok' : L.forsok ? 'fel' : '']);
    if (L.varden) ut.push(['Senaste värden', ['alpha', 'beta', 'gamma'].map(k => k[0] + ' ' + Math.round(L.varden[k]) + '°').join('  '), '']);
    ut.push(['Antal försök', String(L.forsok), '']);
    return ut;
  }
  return { L, forbered, fraga, lasVard, handelse, flodar, kanOppnaTillstand, oppnaTillstand, iApp, forhand, text, rad, rader };
}
