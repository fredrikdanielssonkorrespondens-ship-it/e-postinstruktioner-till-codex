// Panorama 12 – nät: vägen direkt mellan två telefoner (WebRTC-datakanal), med biblioteket PeerJS.
// Telefonerna behöver en mötesplats för att hitta varandra. Sedan går spelets meddelanden direkt mellan dem, krypterat.
// Värden får namnet "p12n" + rumskoden på mötesplatsen, och gästen ringer upp det namnet.
//
// server = {} betyder PeerJS egen fria mötesplats (0.peerjs.com). En egen mötesplats anges som { host, port, path, secure }.
// server.config.iceServers styr hur telefonerna hittar vägen till varandra (adresstjänst och mellanstation).
// kod = värdens egen kod hos mötesplatsen (sparas bara på värdens telefon). Med den känns värden igen efter en omladdning.
//
// Det här ska hålla också när något går sönder på vägen:
//   - mötesplatsen svarar inte             → nya försök med längre och längre paus, och läget säger "når inte mötesplatsen"
//   - telefonen tappar mötesplatsen tyst   → värden anmäler sig på nytt när motspelaren försvinner, när sidan har varit gömd,
//     (nätbyte, viloläge, annan app)         när telefonen får nät igen och var 45:e sekund medan hen väntar. Gästen gör det efter varje försök som inte gick.
//   - telefonerna når inte varandra        → försöket stängs efter 15–20 s, räknas, och görs om. Två i rad ger rådet att byta nät (V.svart).
//   - förbindelsen bryts mitt i spelet     → den stängs efter 6 s tystnad på nätet, och gästen ringer upp igen
import { grund } from './vag.js';

const KANAL = 77;                // numret på den snabba kanalen. Båda sidor öppnar samma nummer.
const SVARSTID = 15000;          // så länge väntar gästen på att ett försök ska bli klart
const VARDTID = 20000;           // så länge får ett påbörjat försök ta hos värden
const ANMAL_OM = 45000;          // så ofta anmäler sig en väntande värd på nytt hos mötesplatsen
const FELTEXT = {
  'unavailable-id': 'rummet är redan öppet i ett annat fönster. Stäng det och ladda om sidan',
  'browser-incompatible': 'den här webbläsaren kan inte koppla direkt',
  'invalid-id': 'länken stämmer inte', 'invalid-key': 'mötesplatsen tog inte emot oss', 'ssl-unavailable': 'mötesplatsen tog inte emot oss'
};

export function peerVag({ rum, vard, server = {}, kod = '' }) {
  const V = grund('direkt'), ID = 'p12n' + rum, VANTAR = 'väntar på motspelaren …';
  let Peer = null, peer = null, conn = null, dc = null, stangd = false, forsok = 0, idForsok = 0, ateranslut = 0, timer = null, ringT = null, typT = null, vaktT = null, isT = null, tystT = null, takt = null,
    reserv = false, hort = 0, misslyckade = 0, gomdT = 0, anmaldT = 0, ringdT = 0, vantetext = VANTAR, behall = false;
  const missat = () => { misslyckade++; V.svart = misslyckade >= 2; };                    // två försök i rad där telefonerna inte nådde varandra: ge rådet att byta nät
  const nu = () => performance.now();
  const senare = (fn, ms) => { clearTimeout(timer); timer = setTimeout(fn, ms); };        // ny uppkoppling mot mötesplatsen
  const senareRing = ms => { clearTimeout(ringT); ringT = setTimeout(ring, ms); };         // gästen ringer upp
  const rensa = () => { clearTimeout(typT); clearTimeout(vaktT); clearTimeout(isT); clearTimeout(tystT); };
  const stangTyst = c => { try { c.close(); } catch (e) { /* redan stängd */ } };

  function nyPeer() {
    if (stangd) return; if (!forsok) V.satt('kopplar', 'kopplar upp mot mötesplatsen …');       // efter ett fel står felet kvar på skärmen tills det går
    const val = { debug: 0, ...server }; if (vard && kod) val.token = kod;
    const p = peer = vard ? new Peer(ID, val) : new Peer(val);
    // Anmäld hos mötesplatsen (också efter varje ny anmälan). Värden väntar, gästen ringer upp.
    p.on('open', () => { if (peer !== p) return; forsok = idForsok = ateranslut = 0; anmaldT = nu(); if (vard) { if (!conn) V.satt('vantar', vantetext); } else ring(); });
    p.on('connection', c => {
      if (peer !== p || !vard) { stangTyst(c); return; }
      // bara två spelare. Men har den förra motspelaren varit tyst en stund är det troligen samma person som har laddat om: släpp in.
      if (conn && conn.open && nu() - hort < 2500) { c.on('open', () => { try { c.send({ t: 'fullt' }); } catch (e) { /* stängd */ } setTimeout(() => stangTyst(c), 400); }); return; }
      if (conn) {
        const gammal = conn; conn = null; dc = null; stangTyst(gammal);
        V.satt('vantar', vantetext); // ny telefon eller omladdning, nollställ även om gamla vägen inte stängt
      }
      koppla(c); clearTimeout(vaktT); vaktT = setTimeout(() => gavUpp(c, 'motspelaren ringde, men förbindelsen blev aldrig klar'), VARDTID);
    });
    // Förbindelsen till mötesplatsen föll bort: försök igen med längre och längre paus. Den till motspelaren rörs inte.
    p.on('disconnected', () => { if (stangd || peer !== p) return; ateranslut++; setTimeout(() => { try { if (peer === p && !p.destroyed && p.disconnected) p.reconnect(); } catch (e) { /* felet tas om hand i fel() */ } }, Math.min(20000, 2000 * ateranslut)); });
    p.on('error', e => { if (peer === p) fel(e); });
  }
  function borjaOm(text) {
    if (stangd) return; const p = peer; peer = conn = dc = null; rensa(); clearTimeout(ringT); try { if (p) p.destroy(); } catch (e) { /* redan borta */ }
    forsok++; V.satt('fel', text + '. Försöker igen …'); senare(nyPeer, Math.min(15000, 1500 * forsok));
  }
  function fel(e) {
    const typ = e && typeof e.type === 'string' ? e.type.slice(0, 40) : 'okänt'; V.notera('fel: ' + typ);            // bara felets sort. Felets egen text kan innehålla rummets namn.
    // Mötesplatsen känner inte värden just nu. Det är inget fel på vägen mellan telefonerna, så det räknas inte dit.
    if (typ === 'peer-unavailable') { if (conn && conn.open) return; clearTimeout(vaktT); if (conn) { const c = conn; conn = null; stangTyst(c); } behall = true; V.satt('vantar', 'den som bjöd in är inte inne just nu. Försöker igen …'); senareRing(3000); return; }
    // Rummets namn är upptaget: en annan webbläsare har det, eller så har mötesplatsen inte märkt att den gamla sidan försvann. Den släpper namnet inom en minut.
    if (typ === 'unavailable-id' && idForsok < 30) { idForsok++; const p = peer; peer = conn = dc = null; try { if (p) p.destroy(); } catch (x) { /* redan borta */ } V.satt('kopplar', 'rummet är upptaget just nu. Försöker igen …'); senare(nyPeer, 2500); return; }
    if (FELTEXT[typ]) { V.satt('fel', FELTEXT[typ]); return; }
    if (conn && conn.open) return;                                                                   // mötesplatsen föll bort, men vi har redan varandra
    if (typ === 'webrtc') missat(); borjaOm(typ === 'webrtc' ? 'telefonerna nådde inte varandra' : 'når inte mötesplatsen');
  }
  // Anmäler sig på nytt hos mötesplatsen. En telefon kan tappa den förbindelsen utan att märka det (nätbyte, viloläge, annan app framme),
  // och då hittar motspelaren inte hit. Mötesplatsen sparar det som skickas hit under tiden. Förbindelsen till motspelaren rörs inte.
  function friska(varfor) {
    if (stangd || !Peer) return; if (!peer || peer.destroyed) { clearTimeout(timer); nyPeer(); return; }       // ingen uppkoppling alls just nu: gör en ny med en gång
    const p = peer; anmaldT = nu(); V.notera('anmäler sig på nytt hos mötesplatsen (' + varfor + ')');
    try { if (!p.disconnected) p.disconnect(); } catch (e) { /* görs om nedan */ }
    setTimeout(() => { if (stangd || peer !== p || p.destroyed) return; try { if (p.disconnected) p.reconnect(); } catch (e) { borjaOm('når inte mötesplatsen'); } }, 250);
  }
  // Ett försök att nå varandra som inte blev klart: stäng det, räkna det och gör ett nytt.
  function gavUpp(c, varfor) {
    if (stangd || conn !== c || c.open) return; clearTimeout(vaktT); clearTimeout(isT); conn = null; dc = null; stangTyst(c); missat(); V.notera(varfor + (V.kandidater ? ' (egna vägar: ' + V.kandidater + ')' : ' (inga egna vägar)'));
    if (vard) V.satt('vantar', vantetext); else { behall = true; V.satt('vantar', 'det tar tid att nå motspelaren. Försöker igen …'); senareRing(4000); }       // nästa anmälan ringer upp; det här är en reserv
    friska('ett försök gick inte');
  }
  function ring() {
    clearTimeout(ringT); if (stangd || vard || !peer || peer.destroyed || (conn && conn.open)) return;
    if (peer.disconnected || !peer.open) { senareRing(3000); return; }                      // inte anmäld just nu. Anmälan ringer upp när den är klar; det här är en reserv.
    if (conn) { if (nu() - ringdT < 4000) return; const gammal = conn; conn = null; stangTyst(gammal); }      // ett försök pågår redan
    ringdT = nu(); if (!behall) V.satt('kopplar', 'söker motspelaren …');
    const c = peer.connect(ID, { reliable: true, serialization: 'json' }); if (!c) { senareRing(3000); return; }
    koppla(c); clearTimeout(vaktT); vaktT = setTimeout(() => gavUpp(c, 'inget svar från motspelaren på 15 s'), SVARSTID);
  }
  // Lyssnar på hur förbindelsen mår, redan medan den byggs. Vilka sorters vägar telefonen hittade (aldrig adresserna) sparas till felrapporten:
  // host = samma nät, srflx = direkt över internet, relay = via reservservern.
  function lyssna(c) {
    const pc = c.peerConnection; if (!pc || pc.p12) return; pc.p12 = true; const mina = {};
    pc.addEventListener('icecandidate', e => { const k = e.candidate; if (k && k.candidate) { const typ = k.type || (/ typ (\w+)/.exec(k.candidate) || [])[1] || 'okänd'; mina[typ] = (mina[typ] || 0) + 1; } if (conn === c) V.kandidater = Object.entries(mina).map(([t, n]) => t + ' ' + n).join(', '); });
    pc.addEventListener('iceconnectionstatechange', () => {
      const st = pc.iceConnectionState; if (conn !== c) return; V.notera('förbindelsen: ' + st + (V.kandidater ? ' (egna vägar: ' + V.kandidater + ')' : '')); clearTimeout(isT);
      if (st === 'failed') { if (c.open) stangTyst(c); else gavUpp(c, 'telefonerna nådde inte varandra'); }
      // Ett kort avbrott får läka av sig självt. Kommer förbindelsen inte tillbaka stängs den, så att gästen ringer upp på nytt.
      else if (st === 'disconnected' && c.open) isT = setTimeout(() => { if (conn === c && pc.iceConnectionState === 'disconnected') { V.notera('förbindelsen kom inte tillbaka på 6 s: kopplar om'); stangTyst(c); } }, 6000);
    });
  }
  function koppla(c) {
    conn = c; lyssna(c);
    c.on('open', () => {
      if (conn !== c) { stangTyst(c); return; }                         // ett gammalt försök som blev klart för sent
      clearTimeout(vaktT); reserv = false; hort = nu(); misslyckade = 0; V.svart = false; behall = false; lyssna(c);
      const pc = c.peerConnection;
      try { dc = pc.createDataChannel('lage', { negotiated: true, id: KANAL, ordered: false, maxRetransmits: 0 }); dc.binaryType = 'arraybuffer'; dc.onmessage = e => { if (conn !== c) return; hort = nu(); if (e.data instanceof ArrayBuffer) V.vid.data(e.data); }; }
      catch (e) { dc = null; }
      setTimeout(() => { if (conn === c && (!dc || dc.readyState !== 'open')) reserv = true; }, 3000);          // den snabba kanalen öppnades inte: använd den säkra i stället
      V.satt('ansluten', '', ''); typ();
    });
    c.on('data', d => {
      if (conn !== c || !d || typeof d !== 'object') return; hort = nu();
      if (d.t === 'fullt') { V.stang(); V.satt('fel', 'någon annan spelar redan med den som bjöd in'); return; }
      if (d.t === 'd' && typeof d.d === 'string' && d.d.length < 200) { const u = new Uint8Array(d.d.length); for (let i = 0; i < u.length; i++) u[i] = d.d.charCodeAt(i) & 255; V.vid.data(u.buffer); return; }
      V.vid.besked(d);
    });
    c.on('close', () => {
      if (conn !== c) return; conn = null; dc = null; clearTimeout(typT); clearTimeout(isT); clearTimeout(tystT); if (stangd) return;
      // Motspelaren kommer tillbaka genom mötesplatsen. Se därför till att vi är anmälda där.
      if (vard) { vantetext = 'motspelaren försvann. Väntar på att hen kommer tillbaka …'; V.satt('vantar', vantetext); }
      else { behall = true; V.satt('vantar', 'tappade motspelaren. Försöker igen …'); senareRing(4000); }                // nästa anmälan ringer upp; det här är en reserv
      friska(vard ? 'motspelaren försvann' : 'tappade motspelaren');
    });
    c.on('error', () => { /* stängningen tar hand om det */ });
  }
  // Tar reda på om telefonerna pratar direkt eller via en mellanstation. Visas på skärmen.
  async function typ() {
    clearTimeout(typT); const c = conn; if (stangd || !c || !c.open || !c.peerConnection) return;
    try {
      const st = await c.peerConnection.getStats(); let par = null;
      if (stangd || conn !== c || !c.open) return;                      // under tiden kan förbindelsen ha stängts eller bytts
      st.forEach(r => { if (r.type === 'transport' && r.selectedCandidatePairId && st.get(r.selectedCandidatePairId)) par = st.get(r.selectedCandidatePairId); });
      if (!par) st.forEach(r => { if (!par && r.type === 'candidate-pair' && r.state === 'succeeded' && (r.selected || r.nominated)) par = r; });
      const andras = {}; st.forEach(r => { if (r.type === 'remote-candidate' && r.candidateType) andras[r.candidateType] = (andras[r.candidateType] || 0) + 1; }); V.motKandidater = Object.entries(andras).map(([t, n]) => t + ' ' + n).join(', ');
      if (par) { const a = st.get(par.localCandidateId), b = st.get(par.remoteCandidateId), ta = a && a.candidateType, tb = b && b.candidateType;
        V.satt('ansluten', '', (ta === 'relay' || tb === 'relay' ? 'via mellanstation' : ta === 'host' && tb === 'host' ? 'direkt, samma nät' : 'direkt') + (reserv ? ', säkra kanalen' : '')); }
    } catch (e) { /* mätningen är inte nödvändig */ }
    if (!stangd && conn === c) typT = setTimeout(typ, 4000);
  }

  V.skicka = buf => {
    if (dc && dc.readyState === 'open') { if (dc.bufferedAmount < 16384) dc.send(buf); return; }
    // Kanalen kan stängas även efter att tresekunderskontrollen lyckats.
    if (dc && dc.readyState === 'closed') reserv = true;
    if (reserv && conn && conn.open) { const u = new Uint8Array(buf); conn.send({ t: 'd', d: String.fromCharCode(...u) }); }
  };
  V.skickaSakert = obj => { if (conn && conn.open) conn.send(obj); };
  let hamtar = false;
  V.starta = () => {
    if (stangd || hamtar) return;
    hamtar = true;
    V.satt('kopplar', 'kopplar upp mot mötesplatsen …'); import('../vendor/peerjs.esm.js').then(m => {
      hamtar = false; if (stangd) return; Peer = m.Peer; nyPeer();
    }, () => { hamtar = false; if (!stangd) V.satt('fel', 'nätdelen gick inte att hämta. Ladda om sidan'); });
    // En värd som väntar anmäler sig på nytt då och då. Annars kan hen stå och vänta på en mötesplats som har glömt hen.
    clearInterval(takt); if (vard) takt = setInterval(() => {
      if (stangd || conn || !peer || peer.destroyed || !peer.open || nu() - anmaldT < ANMAL_OM) return; if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      friska('har väntat en stund');
    }, 5000);
  };
  V.stang = () => { stangd = true; lossa(); clearTimeout(timer); clearTimeout(ringT); clearInterval(takt); rensa(); try { if (peer) peer.destroy(); } catch (e) { /* redan borta */ } };
  // Knappen Försök igen: riv allt och börja om från början.
  V.omstart = () => {
    if (stangd) return; V.notera('försöker igen (knappen)'); clearTimeout(timer); timer = null; clearTimeout(ringT); rensa(); const p = peer; peer = conn = dc = null; try { if (p) p.destroy(); } catch (e) { /* redan borta */ }
    forsok = idForsok = misslyckade = ateranslut = 0; V.svart = false; behall = false; vantetext = VANTAR; if (Peer) nyPeer(); else V.starta();
  };
  // När sidan har varit gömd (en annan app framme, låst skärm) kan telefonen ha släppt sina förbindelser utan att säga det.
  // Då anmäler vi oss på nytt när sidan syns igen, så att motspelaren hittar hit. Hörs motspelaren inte inom tre sekunder kopplas hen om.
  function synsIgen(borta) {
    if (stangd || !Peer) return; V.notera('sidan syns igen efter ' + Math.round(borta) + ' s');
    if (borta > 15 || !peer || peer.destroyed || peer.disconnected) friska('sidan har varit gömd');
    if (conn && conn.open) { if (borta > 15) { const c = conn, h = hort; clearTimeout(tystT); tystT = setTimeout(() => { if (conn === c && hort === h) { V.notera('tyst från motspelaren efter pausen: kopplar om'); stangTyst(c); } }, 3000); } }
    else if (!vard) senareRing(1200);
  }
  let lossa = () => {};
  if (typeof document !== 'undefined') {
    const synlig = () => { if (document.visibilityState === 'hidden') { gomdT = Date.now(); V.notera('sidan göms'); } else if (gomdT) { const borta = (Date.now() - gomdT) / 1000; gomdT = 0; synsIgen(borta); } };
    const ater = () => { V.notera('telefonen har nät igen'); synsIgen(99); }, borta = () => V.notera('telefonen tappade nätet');
    document.addEventListener('visibilitychange', synlig);
    globalThis.addEventListener('online', ater); globalThis.addEventListener('offline', borta);
    lossa = () => {
      document.removeEventListener?.('visibilitychange', synlig);
      globalThis.removeEventListener?.('online', ater); globalThis.removeEventListener?.('offline', borta);
    };
  }
  return V;
}
