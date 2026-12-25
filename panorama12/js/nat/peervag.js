// Panorama 12 – nät: vägen direkt mellan två telefoner (WebRTC-datakanal), med biblioteket PeerJS.
// Telefonerna behöver en mötesplats för att hitta varandra. Sedan går spelets meddelanden direkt mellan dem, krypterat.
// Värden får namnet "p12n" + rumskoden på mötesplatsen, och gästen ringer upp det namnet.
//
// server = {} betyder PeerJS egen fria mötesplats (0.peerjs.com). En egen mötesplats anges som { host, port, path, secure }.
// server.config.iceServers styr hur telefonerna hittar vägen till varandra (adresstjänst och mellanstation).
import { grund } from './vag.js';

const KANAL = 77;                // numret på den snabba kanalen. Båda sidor öppnar samma nummer.
const FELTEXT = {
  'unavailable-id': 'rummet är redan öppet i ett annat fönster. Stäng det och ladda om sidan',
  'browser-incompatible': 'den här webbläsaren kan inte koppla direkt',
  'invalid-id': 'länken stämmer inte', 'invalid-key': 'mötesplatsen tog inte emot oss', 'ssl-unavailable': 'mötesplatsen tog inte emot oss'
};

export function peerVag({ rum, vard, server = {} }) {
  const V = grund('direkt'), ID = 'p12n' + rum;
  let Peer = null, peer = null, conn = null, dc = null, stangd = false, forsok = 0, idForsok = 0, timer = null, typT = null, vaktT = null, isT = null, reserv = false, hort = 0;
  const nu = () => performance.now();
  const senare = (fn, ms) => { clearTimeout(timer); timer = setTimeout(fn, ms); };

  function nyPeer() {
    if (stangd) return; V.satt('kopplar', 'kopplar upp mot mötesplatsen …');
    const val = { debug: 0, ...server };
    peer = vard ? new Peer(ID, val) : new Peer(val);
    peer.on('open', () => { forsok = 0; idForsok = 0; if (vard) { if (!conn) V.satt('vantar', 'väntar på motspelaren …'); } else ring(); });
    peer.on('connection', c => {
      if (!vard) { c.close(); return; }
      // bara två spelare. Men har den förra motspelaren varit tyst en stund är det troligen samma person som har laddat om: släpp in.
      if (conn && conn.open && nu() - hort < 2500) { c.on('open', () => { try { c.send({ t: 'fullt' }); } catch (e) { /* stängd */ } setTimeout(() => c.close(), 400); }); return; }
      if (conn) { const gammal = conn; conn = null; dc = null; try { gammal.close(); } catch (e) { /* redan stängd */ } }
      koppla(c);
    });
    peer.on('disconnected', () => { if (!stangd) setTimeout(() => { try { if (peer && !peer.destroyed && peer.disconnected) peer.reconnect(); } catch (e) { /* görs om nedan */ } }, 2000); });
    peer.on('error', fel);
  }
  function borjaOm(text) {
    if (stangd) return; try { if (peer) peer.destroy(); } catch (e) { /* redan borta */ } peer = conn = dc = null; clearTimeout(typT); clearTimeout(vaktT); clearTimeout(isT);
    forsok++; V.satt('fel', text + '. Försöker igen …'); senare(nyPeer, Math.min(15000, 1500 * forsok));
  }
  function fel(e) {
    const typ = e && e.type;
    if (typ === 'peer-unavailable') { if (conn && !conn.open) { try { conn.close(); } catch (x) { /* stängd */ } conn = null; } V.satt('vantar', 'motspelaren är inte inne än. Försöker igen …'); senare(ring, 3000); return; }
    // Rummets namn är upptaget: oftast är det den egna sidan som just laddades om. Mötesplatsen släpper namnet efter några sekunder.
    if (typ === 'unavailable-id' && idForsok < 8) { idForsok++; try { if (peer) peer.destroy(); } catch (x) { /* redan borta */ } peer = conn = dc = null; V.satt('kopplar', 'rummet är upptaget just nu. Försöker igen …'); senare(nyPeer, 2500); return; }
    if (FELTEXT[typ]) { V.satt('fel', FELTEXT[typ]); return; }
    if (conn && conn.open) return;                                                                   // mötesplatsen föll bort, men vi har redan varandra
    borjaOm(typ === 'webrtc' ? 'telefonerna nådde inte varandra' : 'når inte mötesplatsen');
  }
  function ring() {
    if (stangd || !peer || peer.destroyed || (conn && conn.open)) return; if (peer.disconnected) { senare(ring, 1500); return; }
    V.satt('kopplar', 'söker motspelaren …'); koppla(peer.connect(ID, { reliable: true, serialization: 'json' }));
    clearTimeout(vaktT); vaktT = setTimeout(() => { if (conn && !conn.open) { try { conn.close(); } catch (e) { /* stängd */ } conn = null; V.satt('vantar', 'det tar tid att nå motspelaren. Försöker igen …'); senare(ring, 1500); } }, 15000);
  }
  function koppla(c) {
    conn = c;
    c.on('open', () => {
      clearTimeout(vaktT); reserv = false; hort = nu();
      const pc = c.peerConnection;
      try { dc = pc.createDataChannel('lage', { negotiated: true, id: KANAL, ordered: false, maxRetransmits: 0 }); dc.binaryType = 'arraybuffer'; dc.onmessage = e => { hort = nu(); if (e.data instanceof ArrayBuffer) V.vid.data(e.data); }; }
      catch (e) { dc = null; }
      setTimeout(() => { if (conn === c && (!dc || dc.readyState !== 'open')) reserv = true; }, 3000);          // den snabba kanalen öppnades inte: använd den säkra i stället
      // Förbindelsen bröts: stäng, så att gästen ringer upp på nytt. Ett kort avbrott (under 6 s) får läka av sig självt.
      if (pc) pc.addEventListener('iceconnectionstatechange', () => { if (conn !== c) return; const st = pc.iceConnectionState, stang = () => { if (conn === c) { try { c.close(); } catch (e) { /* stängd */ } } };
        clearTimeout(isT); if (st === 'failed') stang(); else if (st === 'disconnected') isT = setTimeout(() => { if (pc.iceConnectionState === 'disconnected') stang(); }, 6000); });
      V.satt('ansluten', '', ''); typ();
    });
    c.on('data', d => {
      if (!d || typeof d !== 'object') return; hort = nu();
      if (d.t === 'fullt') { V.stang(); V.satt('fel', 'någon annan spelar redan med den som bjöd in'); return; }
      if (d.t === 'd' && typeof d.d === 'string' && d.d.length < 200) { const u = new Uint8Array(d.d.length); for (let i = 0; i < u.length; i++) u[i] = d.d.charCodeAt(i) & 255; V.vid.data(u.buffer); return; }
      V.vid.besked(d);
    });
    c.on('close', () => {
      if (conn !== c) return; conn = null; dc = null; clearTimeout(typT); clearTimeout(isT); if (stangd) return;
      V.satt('vantar', vard ? 'motspelaren försvann. Väntar …' : 'tappade motspelaren. Försöker igen …'); if (!vard) senare(ring, 2000);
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
      if (par) { const a = st.get(par.localCandidateId), b = st.get(par.remoteCandidateId), ta = a && a.candidateType, tb = b && b.candidateType;
        V.satt('ansluten', '', (ta === 'relay' || tb === 'relay' ? 'via mellanstation' : ta === 'host' && tb === 'host' ? 'direkt, samma nät' : 'direkt') + (reserv ? ', säkra kanalen' : '')); }
    } catch (e) { /* mätningen är inte nödvändig */ }
    if (!stangd && conn === c) typT = setTimeout(typ, 4000);
  }

  V.skicka = buf => {
    if (dc && dc.readyState === 'open') { if (dc.bufferedAmount < 16384) dc.send(buf); return; }
    if (reserv && conn && conn.open) { const u = new Uint8Array(buf); conn.send({ t: 'd', d: String.fromCharCode(...u) }); }
  };
  V.skickaSakert = obj => { if (conn && conn.open) conn.send(obj); };
  V.starta = () => { V.satt('kopplar', 'kopplar upp mot mötesplatsen …'); import('../vendor/peerjs.esm.js').then(m => { Peer = m.Peer; nyPeer(); }, () => V.satt('fel', 'nätdelen gick inte att hämta')); };
  V.stang = () => { stangd = true; clearTimeout(timer); clearTimeout(typT); clearTimeout(vaktT); clearTimeout(isT); try { if (peer) peer.destroy(); } catch (e) { /* redan borta */ } };
  return V;
}
