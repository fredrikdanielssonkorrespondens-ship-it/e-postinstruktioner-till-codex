// Panorama 12 – nät: kopplar nätkoden till spelet. Skickar mitt läge, tar emot motspelarens och styr den soldat som
// visar motspelaren. Vilken väg meddelandena tar bestäms här (lokal eller direkt), resten av spelet märker ingen skillnad.
//
// Nätprov 1: två spelare ser varandra röra sig, vrida sig och stå, knäa och ligga. Inga skott räknas.
import { skapaNatlage, nattext, PROTOKOLL } from './lage.js';
import { lokalVag, medFel } from './vag.js';
import { peerVag } from './peervag.js';
import { nyckelUrLank } from '../paket.js';
import { VAPEN } from '../vapenlista.js';

export const NATVERSION = 'nätprov 1';
// Startplatser i byn: på var sin sida av torget, vända mot varandra. Värden är den som bjuder in.
// De står 12 m isär söder om brunnen, med fri sikt både stående och liggande (provat i tester/prov/natprov.js).
// riktning: 0 = norrut (mot −z), π/2 = österut (mot +x).
export const NATSTART = { vard: { x: -7, z: -24, riktning: Math.PI / 2 }, gast: { x: 5, z: -24, riktning: -Math.PI / 2 } };
const TECKEN = 'abcdefghjkmnpqrstuvwxyz23456789', RUMSMINNE = 'panorama12:rum', NYCKELMINNE = 'panorama12:nyckel', IDN = Object.keys(VAPEN);
const minne = { las(n) { try { return localStorage.getItem(n) || ''; } catch (e) { return ''; } }, spara(n, v) { try { localStorage.setItem(n, v); } catch (e) { /* lagring avstängd */ } } };
function nyttRum() { const b = crypto.getRandomValues(new Uint8Array(10)); return Array.from(b, v => TECKEN[v % TECKEN.length]).join(''); }

// Läser ur adressen om sidan ska köra nätprov, och hur. pa = sidan är byggd som nätprov (bygget sätter P12NAT).
// I länken:  #<nyckel>&rum=<kod>  betyder att man är inbjuden (gäst). Utan rum är man värd och får en egen kod.
// Den som skapade rummet är alltid värd, också om hen råkar öppna sin egen inbjudan: koden ligger sparad i telefonen i 12 timmar.
//
// SPÄRR: i ett vanligt bygge (utan P12NAT) går nätet bara att slå på för prov på den egna datorn, med  ?nat=1  tillsammans med
// vag=lokal  (två fönster i samma webbläsare) eller  natserver=127.0.0.1:9123  (en mötesplats på den egna datorn).
// Då kontaktas ingen tjänst utanför datorn. Bara för prov finns också  natfel=0.08,0.04,0.05  (fördröjning, ojämnhet i sekunder
// och andel tapp) samt  vard=1  och  gast=1  som tvingar rollen.
export function lasNatval(plats = globalThis.location, pa = !!globalThis.P12NAT) {
  const allt = String(plats.search || '').replace(/^\?/, '&') + '&' + String(plats.hash || '').replace(/^#/, ''), hitta = n => { const m = new RegExp('(?:^|&)' + n + '=([^&]*)').exec(allt); try { return m ? decodeURIComponent(m[1]) : ''; } catch (e) { return ''; } };
  const s = /^(127\.0\.0\.1|localhost):(\d{2,5})$/.exec(hitta('natserver')), lokalt = hitta('vag') === 'lokal' || !!s;      // bara den egna datorn godtas
  if (!pa && !(hitta('nat') && lokalt)) return { pa: false };
  const rumILank = /^[a-z0-9]{6,20}$/.test(hitta('rum')) ? hitta('rum') : '';
  let sparat = null; try { sparat = JSON.parse(minne.las(RUMSMINNE) || 'null'); } catch (e) { sparat = null; }
  const mittRum = sparat && /^[a-z0-9]{6,20}$/.test(sparat.rum) && Date.now() - sparat.tid < 12 * 3600e3 ? sparat.rum : '';
  const val = { pa: true, vard: hitta('gast') === '1' ? false : !rumILank || rumILank === mittRum || hitta('vard') === '1', rum: rumILank || mittRum, vag: hitta('vag') === 'lokal' ? 'lokal' : 'direkt', fel: null, server: {} };
  if (!val.rum) { val.rum = nyttRum(); minne.spara(RUMSMINNE, JSON.stringify({ rum: val.rum, tid: Date.now() })); }
  const f = hitta('natfel').split(',').map(Number); if (f.length === 3 && f.every(v => v >= 0 && v < 5)) val.fel = { fordrojning: f[0], ojamnhet: f[1], tapp: f[2] };
  if (s) val.server = { host: s[1], port: +s[2], path: '/', secure: false, config: { iceServers: [] } };
  return val;
}
// Länken som motspelaren ska öppna: samma sida, samma nyckel och rummets kod.
export function natlank(val, plats = globalThis.location) {
  const nyckel = nyckelUrLank(plats.hash) || nyckelUrLank(minne.las(NYCKELMINNE));
  return plats.origin + plats.pathname + (plats.search || '') + '#' + (nyckel ? nyckel + '&' : '') + 'rum=' + val.rum;
}
// Lämnar länken till telefonens delningsruta. Går inte det kopieras den. Ger 'delad', 'kopierad', 'avbrot' eller 'visa'.
export async function delaLank(lank) {
  if (navigator.share) { try { await navigator.share({ title: 'Spela mot mig', text: 'Öppna länken i Safari.', url: lank }); return 'delad'; } catch (e) { if (e && e.name === 'AbortError') return 'avbrot'; } }
  try { await navigator.clipboard.writeText(lank); return 'kopierad'; } catch (e) { return 'visa'; }
}

export function skapaNatspel({ val, soldater, spelare, R, vapen, nu = () => performance.now() / 1000, vidLage = () => {} }) {
  const P = spelare.P, N = skapaNatlage(), mot = soldater.skapaStyrd(), L = {};
  const vag = val.vag === 'lokal' ? lokalVag({ rum: val.rum }) : peerVag({ rum: val.rum, vard: val.vard, server: val.server });
  if (val.fel) medFel(vag, val.fel);
  let versionsfel = '', radT = 0, rad = nattext({}, vag.lage), mott = null;
  vag.vid.data = buf => { const svar = N.tagEmot(buf, nu()); if (svar) for (const b of svar) vag.skicka(b); };
  vag.vid.besked = m => { if (m && m.t === 'hej') versionsfel = m.v === PROTOKOLL ? '' : 'ni har olika versioner. Ladda om sidan på båda telefonerna.'; };
  vag.vid.lage = l => { if (l.lage === 'ansluten') vag.skickaSakert({ t: 'hej', v: PROTOKOLL }); else { N.nollstall(); versionsfel = ''; } radT = 0; vidLage(l); };
  function mittLage() {
    const f = P.fram; L.x = P.x; L.y = P.y; L.z = P.z; L.riktning = Math.atan2(f.x, -f.z); L.stig = Math.asin(Math.max(-1, Math.min(1, f.y)));
    L.stallning = R.S.stallning; L.siktar = vapen.T.ads > 0.5; L.lever = P.lever; L.fart = P.fartNu; L.backar = R.S.v < -0.05; L.vapen = Math.max(0, IDN.indexOf(vapen.id)); L.omrade = P.omrade; return L;
  }
  // Körs varje bildruta, också när spelet står i paus: då står man still för motspelaren i stället för att försvinna.
  function uppdatera(dt) {
    const t = nu(), ansluten = vag.lage.lage === 'ansluten' && !versionsfel;
    if (ansluten) for (const b of N.ut(t, mittLage())) vag.skicka(b);
    mott = ansluten ? N.motspelare(t) : null; soldater.styr(mot, mott);
    radT -= dt; if (radT <= 0) { radT = 0.5; rad = nattext(N.matt(t), versionsfel ? { lage: 'fel', text: versionsfel } : vag.lage); }
  }
  vag.starta();
  return { uppdatera, vag, soldat: mot, get rad() { return rad; }, get ansluten() { return vag.lage.lage === 'ansluten' && !versionsfel; }, get motspelare() { return mott; }, matt: () => N.matt(nu()), lank: () => natlank(val), stang() { vag.stang(); } };
}
