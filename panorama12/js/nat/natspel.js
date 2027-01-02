// Panorama 12 – nät: kopplar nätkoden till spelet. Skickar mitt läge, tar emot motspelarens och styr den soldat som
// visar motspelaren. Vilken väg meddelandena tar bestäms här (lokal eller direkt), resten av spelet märker ingen skillnad.
//
// Duell för två: man ser varandra röra sig, skott syns och hörs hos den andra, träffar ger skada, den som fälls börjar om på
// en ny plats och poängen räknas. Reglerna står i duell.js. Den här filen flyttar bara meddelanden mellan reglerna, nätet och spelet.
import { skapaNatlage, nattext, natkort, PROTOKOLL } from './lage.js';
import { lokalVag, medFel } from './vag.js';
import { peerVag } from './peervag.js';
import { nyckelUrLank } from '../paket.js';
import { VAPEN } from '../vapenlista.js';
import { skapaDuell, valjPlats, DUELLVAL, DELAR } from './duell.js';
import { traffskada } from '../traffregler.js';
import { TORG } from '../karta.js';
import { hojd, vattendjup } from '../mark.js';
import { byggRapport } from './rapport.js';
import { skapaGruppnat } from './gruppnat.js';
import { HORNFIGUR } from '../hornfigur.js';
import { packaFilmlage, lasFilmlage, skyttLage } from '../repris.js';
import { filmfro, filmzon } from '../fallen.js';

export const NATVERSION = 'provversion 5b';
// Platser runt byn där man börjar och börjar om. Alla ligger på fri mark, och ingen står i ett hinder (provat i webbläsare).
// riktning: 0 = norrut (mot −z), π/2 = österut (mot +x). Alla är vända mot torget.
const mot = (x, z) => Math.atan2(TORG.x - x, -(TORG.z - z));
export const DUELLPLATSER = [['söder om byn', -4, 27], ['sydväst om byn', -31, 12], ['väster om byn', -44, -12], ['nordväst om byn', -40, -52], ['norr om byn', 3, -62], ['nordost om byn', 22, -55],
  ['öster om byn', 41, -24], ['sydost om byn', 27, 12], ['långt österut', 62, -16]].map(([namn, x, z]) => ({ namn, x, z, riktning: mot(x, z) }));
// Första platsen i en match: sydväst och nordost om byn, 85 m isär med husen emellan (ingen fri sikt).
export const NATSTART = { vard: DUELLPLATSER[1], gast: DUELLPLATSER[5] };
const TECKEN = 'abcdefghjkmnpqrstuvwxyz23456789', RUMSMINNE = 'panorama12:rum', NYCKELMINNE = 'panorama12:nyckel', MEDMINNE = 'panorama12:medspelare', IDN = Object.keys(VAPEN);
const minne = { las(n) { try { return localStorage.getItem(n) || ''; } catch (e) { return ''; } }, spara(n, v) { try { localStorage.setItem(n, v); } catch (e) { /* lagring avstängd */ } } };
function slumpkod(n) { const b = crypto.getRandomValues(new Uint8Array(n)); return Array.from(b, v => TECKEN[v % TECKEN.length]).join(''); }
const nyttRum = () => slumpkod(10);

// Läser ur adressen om sidan ska köra nätprov, och hur. pa = sidan är byggd som nätprov (bygget sätter P12NAT).
// I länken:  #<nyckel>&rum=<kod>  betyder att man är inbjuden (gäst). Utan rum är man värd och får en egen kod.
// Den som skapade rummet är alltid värd, också om hen råkar öppna sin egen inbjudan: koden ligger sparad i telefonen i 12 timmar.
//
// SPÄRR: i ett vanligt bygge (utan P12NAT) går nätet bara att slå på för prov på den egna datorn, med  ?nat=1  tillsammans med
// vag=lokal  (två fönster i samma webbläsare) eller  natserver=127.0.0.1:9123  (en mötesplats på den egna datorn).
// Då kontaktas ingen tjänst utanför datorn. Bara för prov finns också  natfel=0.08,0.04,0.05  (fördröjning, ojämnhet i sekunder
// och andel tapp) samt  vard=1  och  gast=1  som tvingar rollen.
//
// RESERVSERVERN: når telefonerna inte varandra direkt går meddelandena via PeerJS fria reservserver (krypterat). Ägaren har sagt ja
// till det. Den stängs av med  mellan=0  i länken (hos båda), till exempel för att se om direktvägen ensam fungerar.
export function lasNatval(plats = globalThis.location, pa = !!globalThis.P12NAT) {
  const allt = String(plats.search || '').replace(/^\?/, '&') + '&' + String(plats.hash || '').replace(/^#/, ''), hitta = n => { const m = new RegExp('(?:^|&)' + n + '=([^&]*)').exec(allt); try { return m ? decodeURIComponent(m[1]) : ''; } catch (e) { return ''; } };
  const s = /^(127\.0\.0\.1|localhost):(\d{2,5})$/.exec(hitta('natserver')), lokalt = hitta('vag') === 'lokal' || !!s;      // bara den egna datorn godtas
  if (!pa && !(hitta('nat') && lokalt)) return { pa: false };
  const rumILank = /^[a-z0-9]{6,20}$/.test(hitta('rum')) ? hitta('rum') : '';
  let sparat = null; try { sparat = JSON.parse(minne.las(RUMSMINNE) || 'null'); } catch (e) { sparat = null; }
  const mittRum = sparat && /^[a-z0-9]{6,20}$/.test(sparat.rum) && Date.now() - sparat.tid < 12 * 3600e3 ? sparat.rum : '';
  const val = { pa: true, vard: hitta('gast') === '1' ? false : !rumILank || rumILank === mittRum || hitta('vard') === '1', rum: rumILank || mittRum, vag: hitta('vag') === 'lokal' ? 'lokal' : 'direkt', fel: null, server: {} };
  let nytt = false; if (!val.rum) { val.rum = nyttRum(); nytt = true; }
  // Värdens egen kod hos mötesplatsen. Den sparas bara på värdens telefon, bredvid rumskoden, och står aldrig i någon länk.
  // Med samma kod släpper mötesplatsen in värden direkt efter en omladdning, också om den inte har märkt att den gamla sidan försvann.
  if (val.vard) { const egen = !nytt && val.rum === mittRum; val.kod = egen && /^[a-z0-9]{16,40}$/.test(sparat.kod || '') ? sparat.kod : slumpkod(24);
    if (nytt || (egen && sparat.kod !== val.kod)) minne.spara(RUMSMINNE, JSON.stringify({ rum: val.rum, tid: nytt ? Date.now() : sparat.tid, kod: val.kod })); }
  const f = hitta('natfel').split(',').map(Number); if (f.length === 3 && f.every(v => v >= 0 && v < 5)) val.fel = { fordrojning: f[0], ojamnhet: f[1], tapp: f[2] };
  val.grupp = (hitta('grupp') || minne.las(MEDMINNE)) !== '0';                                // tre medspelare var. Värden bestämmer, och valet sparas i telefonen
  val.mellan = !s && val.vag !== 'lokal' && hitta('mellan') !== '0';
  if (s) val.server = { host: s[1], port: +s[2], path: '/', secure: false, config: { iceServers: [] } };
  else if (!val.mellan) val.server = { config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }], sdpSemantics: 'unified-plan' } };       // bara adresstjänsten, ingen reservserver
  return val;
}
// Länken som motspelaren ska öppna: samma sida, samma nyckel och rummets kod.
// medRum = false ger länken till själva sidan, utan rum: den som öppnar den blir värd i ett eget rum.
// bana = banans namn. Byn är förvald och står inte i länken.
export function natlank(val, plats = globalThis.location, medRum = true, bana = 'by') {
  const nyckel = nyckelUrLank(plats.hash) || nyckelUrLank(minne.las(NYCKELMINNE)), delar = [nyckel, medRum ? 'rum=' + val.rum : '', val.mellan === false && val.vag === 'direkt' && !val.server.host ? 'mellan=0' : '', bana && bana !== 'by' ? 'bana=' + bana : ''].filter(Boolean);
  return plats.origin + plats.pathname + (plats.search || '') + (delar.length ? '#' + delar.join('&') : '');
}
// Lämnar länken till telefonens delningsruta. Går inte det kopieras den. Ger 'delad', 'kopierad', 'avbrot' eller 'visa'.
export async function delaLank(lank) {
  if (navigator.share) { try { await navigator.share({ title: 'Spela mot mig', text: 'Öppna länken i Safari.', url: lank }); return 'delad'; } catch (e) { if (e && e.name === 'AbortError') return 'avbrot'; } }
  try { await navigator.clipboard.writeText(lank); return 'kopierad'; } catch (e) { return 'visa'; }
}

// K = banans hinder (för sikt), granater = spelets granater. vid(händelse) säger till spelet: se huvud.js.
// bana = banans namn, platser = var man kan börja om, start = { vard, gast }. Utan dem gäller byn.
// Värden bestämmer banan. Har gästen en annan bana säger spelet till med händelsen 'bytbana', och inget spelas förrän de har samma.
// grupp = det som behövs för tre medspelare var: { ledare, nat, hojd, platser, undvik } (se gruppnat.js), eller null om banan saknar dem.
export function skapaNatspel({ val, soldater, spelare, R, vapen, granater, K, nu = () => performance.now() / 1000, vidLage = () => {}, vid = () => {}, bana = 'by', platser = DUELLPLATSER, start = NATSTART, grupp = null, lag: lag2 = null }) {
  // Två lokala provflikar delar localStorage. Håll deras poäng och liv skilda
  // även från den vanliga duellen. Vid sidbyte behåller båda sin nätroll.
  const roll = val.vard ? ':lokal:vard' : ':lokal:gast';
  const duellminne = val.vag === 'lokal' ? {
    las: n => minne.las(n + roll),
    spara: (n, v) => minne.spara(n + roll, v)
  } : minne;
  const P = spelare.P, N = skapaNatlage(), mot = soldater.skapaStyrd({ figur: 'tysk_e' }), L = {}, D = skapaDuell({ rum: val.rum, minne: duellminne });
  const vag = val.vag === 'lokal' ? lokalVag({ rum: val.rum }) : peerVag({ rum: val.rum, vard: val.vard, server: val.server, kod: val.kod });
  if (val.fel) medFel(vag, val.fel);
  let versionsfel = '', banfel = '', radT = 0, rad = nattext({}, vag.lage), kort = rad, mott = null, minTraff = -99, forraT = 0, ensamT = nu(), igang = true, avslutad = false;
  const ansluten = () => vag.lage.lage === 'ansluten' && !versionsfel && !banfel, r3 = v => Math.round(v * 1000) / 1000, tal3 = v => [r3(v.x), r3(v.y), r3(v.z)];
  const punkt = p => Array.isArray(p) && p.length === 3 && p.every(v => Number.isFinite(v) && Math.abs(v) < 5000) ? p : null;
  P.duell = true; P.skyddad = true; let motHarGrupp = true; // Huset vid bron. Båda använder samma matchnummer även efter omladdning.
  const ettHus = bana === 'husbro' && start.vard?.id === 'hojden' && start.gast?.id === 'huset';
  const byter = ettHus || !!lag2;      // lagen byter sida efter varje match: Huset vid bron, och banor med egna lag (Vägskälet)
  const protokoll = ettHus ? String(PROTOKOLL) + '-husbro-1' : lag2 ? `${PROTOKOLL}-${bana}-2` : PROTOKOLL;
  function egenStart(n = D.match) {
    const bytt = byter && n % 2 === 0;
    return Boolean(val.vard) !== bytt ? start.vard : start.gast;
  }
  const mittLag = () => egenStart() === start.vard ? 0 : 1;
  function andraStart() { return egenStart() === start.vard ? start.gast : start.vard; }
  // Medspelarna: mina tre styrs här, motspelarens tre visas efter det som kommer över nätet (gruppnat.js).
  const G = grupp ? skapaGruppnat({ ...grupp, lagen: lag2 && (() => ({ mitt: lag2[mittLag()], deras: lag2[1 - mittLag()], start: egenStart() })), D, soldater, P, mot, K, skickaSakert: m => { if (ansluten()) vag.skickaSakert(m); }, vid: h => { if (h.typ === 'skadad') spelare.skada(h.mangd, h.fran ? { x: h.fran[0], y: h.fran[1], z: h.fran[2] } : null, true); else vid(h); } }) : null;
  // Medspelarna av eller på. Spelet får veta det, för då byts också vilka vapen spelaren kan välja.
  function sattGrupp(ja) { if (!G) return; const forr = G.pa; G.satt(ja); if (G.pa !== forr) vid({ typ: 'medspelare', pa: G.pa }); }
  if (G) { G.stallUpp(egenStart()); G.satt(val.grupp, true); }      // spelaren är inte flyttad till sin start ännu: soldaterna börjar där matchen börjar, inte där spelaren råkar stå
  // Endast i Huset vid bron. En begäran och högst ett svar per anslutning.
  // Samma tre positioner som i gruppflödet, vid behov via den säkra kanalen.
  let bett = null, svarat = false, reservlag = null;
  const hej = () => vag.skickaSakert({ t: 'hej', v: protokoll, b: bana, g: G && (val.grupp || !val.vard) ? 1 : 0 });
  vag.vid.data = buf => { if (G && G.arMitt(buf)) { if (ansluten()) G.tagEmot(buf, nu()); return; } const svar = N.tagEmot(buf, nu()); if (svar) for (const b of svar) vag.skicka(b); };
  // Allt som kommer från motspelaren kontrolleras innan det används.
  vag.vid.besked = m => {
    if (!m || typeof m !== 'object') return;
    if (m.t === 'hej') { const b = typeof m.b === 'string' && /^[a-z0-9_]{1,20}$/.test(m.b) ? m.b : 'by', bas = v => String(v).split('-')[0];
      // En bana kan ha ett eget tillägg i versionen (Huset vid bron). Står vi på olika banor jämförs bara spelets version: gästen måste först följa med till värdens bana.
      versionsfel = (b === bana ? m.v === protokoll : bas(m.v) === bas(protokoll)) ? '' : 'ni har olika versioner. Ladda om sidan på båda telefonerna.'; banfel = versionsfel || b === bana ? '' : b;
      motHarGrupp = m.g === 1; sattGrupp(motHarGrupp && (val.grupp || !val.vard));         // båda måste ha medspelare, och värden bestämmer
      if (banfel && !val.vard) vid({ typ: 'bytbana', bana: b }); if (!versionsfel && !banfel) { if (K.vaning) fonster(K.vaning.oppnaLista()); if (G) G.sagVapen(); }
      if (avslutad && !versionsfel && !banfel) { avslutad = false; D.nyMatch(); } return; }                // hen avslutade men är tillbaka på samma bana: en ny match, 0–0
    if (versionsfel || banfel) return;
    // Gruppträffar kan komma innan första bildrutan efter låst skärm.
    if ((m.t === 'gt' || m.t === 'tr') && forraT && nu() - forraT > 3) D.skydda();
    if (m.t === 'startLag' || m.t === 'startSvar') {
      if (!ettHus || !G?.pa || !ansluten() || m.m !== D.match || D.fas !== 'spel' ||
          !D.mot.kand || D.mot.match !== D.match) return;
      if (m.t === 'startLag') {
        if (svarat || m.l !== D.mot.liv || m.f !== D.liv || G.egna.length !== 3) return;
        svarat = true;
        vag.skickaSakert({ t: 'startSvar', m: D.match, l: m.l, f: D.liv,
          p: G.egna.map(s => s.lever ? tal3(s) : null) });
      } else if (startkontroll && bett !== null && !reservlag && m.l === D.liv &&
                 m.f === D.mot.liv && Array.isArray(m.p) && m.p.length === 3 &&
                 m.p.every(q => q === null || punkt(q))) {
        reservlag = { liv: m.f, hot: m.p.filter(Boolean).map(([x,y,z]) => ({x,y,z})) };
      }
      return;
    }
    if (m.t === 'sk') { const r = punkt(m.r), e = punkt(m.e); if (r && e) vid({ typ: 'motskott', soldat: mot, riktning: r, slut: e, normal: punkt(m.n), material: typeof m.mat === 'string' ? m.mat.slice(0, 16) : '', vapen: IDN[m.v | 0] || IDN[0] }); if (e && G) G.motSkott(e); }
    else if (m.t === 'gr') { const p = punkt(m.p), v = punkt(m.v); if (p && v && Math.hypot(v[0], v[1], v[2]) < 60 && granater.lista.length < 12) granater.frammande(m.id | 0, p, v, +m.s || 0, m.h ? HORNFIGUR.granatEfter : 0); }
    else if (m.t === 'fo') { if (Array.isArray(m.l)) for (const q of m.l.slice(0, 40)) if (Array.isArray(q) && typeof q[0] === 'string' && q[0].length < 60) vid({ typ: 'fonster', id: q[0], oppet: q[1] === 1 }); }
    else if (m.t === 'va') { if (G) G.vapenTaget(m.d === 1, m.i | 0); }
    else if (m.t === 'fi') { const s = lasFilmlage(m.s), o = lasFilmlage(m.o), M = punkt(m.m), E = punkt(m.e); if (s && o && M && E) { filmIn.push({ n: m.n | 0, fro: filmfro(m.n | 0, E), M, E, del: DELAR[m.d | 0] || 'kropp', vapen: IDN[m.v | 0] || IDN[0], offerVapen: IDN[m.w | 0] || IDN[0], skytt: s, offer: o, tid: nu() }); if (filmIn.length > 8) filmIn.shift(); } }
    else if (m.t === 'rp') { const f = filmUt.get(m.n | 0); if (f) vid({ typ: 'film', film: f, jagFoll: false }); }                              // hen föll för mitt skott nummer n: nu visar båda samma film
    else if (m.t === 'av') { if (!avslutad) { avslutad = true; const p = D.poang; D.avbruten(); vid({ typ: 'avslutad', ...p }); } }      // motspelaren avslutade spelet i menyn
    else if (m.t === 'gx') { const p = punkt(m.p); if (p) granater.small(m.id | 0, p); }
    else if (!G || !G.besked(m)) {
      if (m.t === 'st' && !P.lever && D.lever) D.minHalsa(P.halsa, false);
      // Film och träff går i samma ordning på den säkra kanalen. Även en nekad träff förbrukar sin film.
      if (m.t === 'ny' && m.m > D.match) filmIn.length = 0;
      D.tagEmot(m, m.t === 'tr' ? filmIn?.shift() : null);
    }
  };
  vag.vid.lage = l => { const a = l.lage === 'ansluten'; if (a) hej(); else { bett = reservlag = null; svarat = false; filmIn.length = 0; N.nollstall(); if (G) G.tom(); versionsfel = banfel = ''; } if (a || D.mot.kand) ensamT = nu(); D.ansluten(a); radT = 0; vidLage(l); };
  function mittLage() {
    const f = P.fram; L.x = P.x; L.y = P.y; L.z = P.z; L.riktning = Math.atan2(f.x, -f.z); L.stig = Math.asin(Math.max(-1, Math.min(1, f.y)));
    // hörnläget (js/horn.js): vid vilket hörn jag står, hur långt ut jag lutar mig och om jag kastar runt hörnet. Ögats höjd säger var huvudet är bakom en mur
    const h = P.lever && P.horn && P.horn.aktiv ? P.horn : null, T = vapen.T; L.hornSida = h ? h.sida : 0; L.hornU = h ? h.u : 0; L.hornR = h ? h.riktning : 0; L.nere = !!h && h.nere > 0; L.granat = !!h && vapen.granatVald(); L.kastar = !!h && T.kast >= 0 && T.kastFas === 1; L.oga = P.oga; L.stod = !!P.stod && R.S.stallning !== 'ligg';
    L.stallning = R.S.stallning; L.siktar = h && !L.nere ? h.siktar : T.ads > 0.5; L.lever = P.lever; L.fart = igang ? P.fartNu : 0; L.backar = R.S.v < -0.05; L.skyddad = P.skyddad; L.vapen = Math.max(0, IDN.indexOf(vapen.id)); L.omrade = P.omrade; return L;
  }
  // Var jag börjar om: inte där motspelaren ser mig. Syns hen inte just nu väljs en plats på måfå.
  function nyPlats() {
    const g = G && G.nyPlats(platser, ettHus); if (g) return g;
    if (!mott) return valjPlats(platser, null);
    const oga = mott.oga || (mott.stallning === 'ligg' ? 0.35 : mott.stallning === 'kna' ? 1.1 : 1.62);
    return valjPlats(platser, mott, p => { const y = hojd(p.x, p.z); return K.fritt(mott.x, mott.y + oga, mott.z, p.x, y + 1.62, p.z, 'sikt') || K.fritt(mott.x, mott.y + oga, mott.z, p.x, y + 0.9, p.z, 'sikt'); });
  }
  function handelse(h) {
    if (h.typ === 'nymatch' || h.typ === 'omstart' || h.typ === 'dod') startkontroll = false;
    if (h.typ === 'traffad') {
      // Duellen godtog träffen före pausen. Det nya skyddet gäller bara nya träffar.
      if (h.liv !== D.liv || D.fas !== 'spel') return;
      const levde = P.lever, skydd = P.skyddad;
      P.skyddad = false;
      try { spelare.skada(traffskada(h.del, 'spelare'), h.fran ? { x: h.fran[0], y: h.fran[1], z: h.fran[2] } : null, true); }
      finally { P.skyddad = skydd; }
      if (levde && !P.lever && h.film && nu() - h.film.tid < 3) { if (ansluten()) vag.skickaSakert({ t: 'rp', n: h.film.n }); vid({ typ: 'film', film: h.film, jagFoll: true }); } }
    else if (h.typ === 'omstart') { vid({ typ: 'omstart', plats: nyPlats() }); D.borjatOm(); }
    else if (h.typ === 'nymatch') { const minStart = egenStart(h.match); vid({ typ: 'nymatch', match: h.match, plats: minStart, egen: h.egen }); if (G) G.stallUpp(minStart); D.borjatOm(); }
    else if (h.typ === 'fallde') vid({ ...h, avMig: nu() - minTraff < 3 });
    else vid(h);                                                                            // 'dod' och 'slut'
  }
  // Bara vid överlapp efter sidladdning. Om båda starterna är upptagna:
  // sök en gång i befintligt gångnät. Ingen ny fast start på banan.
  let startkontroll = ettHus;
  function skyddadReserv(min, annan, hot) {
    const nav = grupp.nat, val = [];
    const v = Math.atan2(annan.x - min.x, min.z - annan.z);
    for (const radie of [50, 70]) for (let i = 0; i < 16; i++) {
      const r = v + i * Math.PI / 8;
      const p = nav.narmast(min.x + radie * Math.sin(r), min.z - radie * Math.cos(r), 3);
      if (!p) continue;
      const [x, z] = p, y = hojd(x, z);
      if (vattendjup(x, z) > 0.01 || K.blockerad(x, z, 0.4, y + 0.1, y + 1.8)) continue;
      if (hot.some(s => Math.hypot(s.x - x, s.z - z) < 46)) continue;
      // Föredra skydd mot alla. Om det saknas, minimera antalet fria siktlinjer.
      let risk = 0;
      for (const s of hot) {
        const oga = s.y + (s.oga || 1.65);
        if (K.fritt(s.x, oga, s.z, x, y + 1.62, z, 'sikt') ||
            K.fritt(s.x, oga, s.z, x, y + 0.9, z, 'sikt')) risk += s === mott ? 4 : 1;
      }
      val.push({ x, z, risk, riktning: Math.atan2(min.x - x, z - min.z), namn: 'nära starten' });
    }
    val.sort((a, b) => a.risk - b.risk);
    for (const p of val.slice(0, 4)) {
      if (nav.vag(p.x, p.z, min.x, min.z, { max: 2500, langst: 115 })) return p;
    }
    return null;
  }
  function friStart() {
    const min = egenStart(), annan = andraStart();
    if (D.fas !== 'spel' || !P.lever || !D.skyddad || P.halsa !== 100 ||
        Math.hypot(P.x - min.x, P.z - min.z) > 0.1) { startkontroll = false; return; }
    if (!igang || !mott || !D.mot.kand || D.mot.match !== D.match) return;
    if (!(D.dod || D.mot.dod) || !D.mot.lever || !mott.lever ||
        Math.hypot(P.x - mott.x, P.z - mott.z) >= 1 || Math.abs(P.y - mott.y) >= 1) {
      startkontroll = false; return;
    }
    // Vänta på visade gruppdata, inte enbart att ett paket är mottaget.
    const lag = G && G.pa;
    let fiender = [];
    if (lag) {
      if (G.deras.length === 3 && G.deras.every(s => s.livnr >= 0 && s.synlig)) {
        fiender = G.deras.filter(s => s.lever);
      } else {
        if (bett === null && D.skyddKvar <= 1.35) {
          bett = nu();
          vag.skickaSakert({ t: 'startLag', m: D.match, l: D.liv, f: D.mot.liv });
        }
        // Ingen blind flytt. Godta bara färska lägen för samma liv.
        if (!reservlag || reservlag.liv !== D.mot.liv || nu() - bett > 0.6) return;
        fiender = reservlag.hot;
      }
    }
    startkontroll = false;
    const hot = [mott, ...fiender];
    let plats = annan;
    if (hot.some(s => Math.hypot(s.x - annan.x, s.z - annan.z) < 35)) {
      if (!lag) return;
      plats = skyddadReserv(min, annan, hot);
      if (!plats) return;
    }
    vid({ typ: 'omstart', plats });
    if (lag) G.stallUpp(plats);
    D.borjatOm();
    P.skyddad = true;
  }
  // Körs varje bildruta, också när spelet står i paus: då står man still för motspelaren i stället för att försvinna.
  // spelar = spelet är igång hos mig (inte startsidan, introduktionen eller menyn).
  function uppdatera(dt, spelar = true) {
    const t = nu(), a = ansluten(); igang = spelar;
    if (forraT && t - forraT > 3) D.skydda(); forraT = t;                                    // sidan har varit gömd (en annan app framme): skydd en stund
    D.spelarNu(spelar); D.minHalsa(P.halsa, P.lever); D.steg(dt);
    P.skyddad = D.skyddad || D.fas !== 'spel'; for (const h of D.hamtaHandelser()) handelse(h); P.skyddad = D.skyddad || D.fas !== 'spel';
    const ut = D.hamtaUt(); if (a) { for (const m of ut) vag.skickaSakert(m); for (const b of N.ut(t, mittLage())) vag.skicka(b); }
    mott = a ? N.motspelare(t) : null; if (mott) { mott.spelarvapen = IDN[mott.vapen]; mott.ksp = mott.spelarvapen === 'mg42'; } soldater.styr(mot, mott);
    if (G) { G.uppdatera(dt, { t, spelar, ansluten: a }); const b = a ? G.ut(t) : null; if (b) vag.skicka(b); }
    if (startkontroll) friStart();
    radT -= dt; if (radT <= 0) { radT = 0.5; const m = N.matt(t), l = versionsfel ? { lage: 'fel', text: versionsfel } : banfel ? { lage: 'fel', text: val.vard ? 'motspelaren byter till din bana' : 'byter till värdens bana' } : vag.lage; rad = nattext(m, l); kort = natkort(m, l); }
  }
  // Ett råd när det inte går att koppla ihop telefonerna. Tom text när allt är som det ska.
  function hjalp() {
    if (ansluten()) return '';
    if (versionsfel) return 'Olika spelversioner. Ladda om på båda telefonerna.';
    if (banfel) return val.vard ? 'Motspelaren byter till din bana. Vänta en stund.' : 'Värden har valt en annan bana. Sidan byter bana.';
    if (vag.svart) return 'Byt mellan wifi och mobilnät på en av telefonerna. Tryck sedan på Försök igen.';
    if (/når inte mötesplatsen/.test(vag.lage.text)) return 'Ingen kontakt med tjänsten. Kontrollera nätet och tryck på Försök igen.';
    if (vag.lage.lage === 'fel') return 'Det gick inte att koppla upp. Tryck Försök igen, eller ladda om sidan.';
    if (!val.vard && nu() - ensamT > 25) return 'Be den som bjöd in dig att hålla spelet öppet. Tryck på Försök igen.';
    return '';
  }
  // En kort text att kopiera och skicka när något krånglar. Den innehåller aldrig länkens nyckel, rummets kod eller några nätadresser.
  function felrapport() {
    const g = globalThis;
    return byggRapport({ version: NATVERSION + ' · bana ' + bana + (banfel ? ' (motspelaren: ' + banfel + ')' : ''), vard: val.vard, vag: val.vag, mellan: val.mellan, lage: vag.lage, versionsfel, matning: nattext(N.matt(nu()), vag.lage), kandidater: vag.kandidater, motKandidater: vag.motKandidater,
      match: D.match, poang: D.poang, slut: D.fas === 'slut', syns: !(g.document && g.document.visibilityState === 'hidden'), online: !(g.navigator && g.navigator.onLine === false), ua: g.navigator && g.navigator.userAgent, logg: vag.logg });
  }
  function forsokIgen() { N.nollstall(); ensamT = nu(); vag.omstart(); }
  // Kulan i repris (js/repris.js). Med varje träff på motspelaren skickas det filmen behöver: varifrån, vart, och hur vi båda stod. Föll hen säger hen till vilket skott det var ('rp').
  let filmNr = 0; const filmIn = [], filmUt = new Map();
  function skickaFilm(d, tr) {
    if (!mott || !ansluten()) return; const n = ++filmNr, s = packaFilmlage(skyttLage(P, R.S.stallning)), o = packaFilmlage(mott), M = tal3(d.mynning), E = tal3(tr), v = Math.max(0, IDN.indexOf(vapen.id)), w = Math.max(0, mott.vapen | 0);
    const del = DELAR.includes(tr.del) ? tr.del : 'kropp'; // Samma tre delar som i duellens träffmeddelande.
    vag.skickaSakert({ t: 'fi', n, m: M, e: E, d: DELAR.indexOf(del), v, w, s, o }); const fro = filmfro(n, E), offer = lasFilmlage(o); filmUt.set(n, { n, fro, M, E, del, vapen: vapen.id, offerVapen: IDN[w] || IDN[0], skytt: lasFilmlage(s), offer, tid: nu() }); filmUt.delete(n - 8);
    mot.filmfall = { fro, zon: filmzon(del, M, E, offer) };      // kroppen som ligger kvar efter filmen har fallit på samma sätt som i den
  }
  // Jag sköt. d kommer från vapnet: { traff, langd, mynning, riktning, slut }.
  function skott(d) {
    D.skot(); let raknad = false; const tr = d.traff, form = tr && tr.typ === 'form';
    if (ansluten()) vag.skickaSakert({ t: 'sk', v: Math.max(0, IDN.indexOf(vapen.id)), r: tal3(d.riktning), e: tr ? [r3(tr.x), r3(tr.y), r3(tr.z)] : tal3(d.slut), n: form ? [r3(tr.nx), r3(tr.ny), r3(tr.nz)] : null, mat: tr ? String(tr.material || '') : '' });
    if (tr && tr.typ === 'soldat' && tr.soldat === mot && D.traff(tr.del, [r3(P.x), r3(P.y), r3(P.z)], d.langd / (vapen.D.v0 || 800), Math.max(0, IDN.indexOf(vapen.id)))) { raknad = true; minTraff = nu(); skickaFilm(d, tr); soldater.styrdTraff(mot, { del: tr.del }); vid({ typ: 'traff', del: tr.del }); }
    if (G) { const del = G.mittSkott(d, n => traffskada(n, 'soldat', !!d.hel)); if (del) { raknad = true; vid({ typ: 'traff', del }); } }
    return raknad;
  }
  // Jag kastade en granat, och den smällde.
  function tagitVapen(s) { const v = G && G.vems(s); if (v && ansluten()) vag.skickaSakert({ t: 'va', d: v[0], i: v[1] }); }      // vapnet försvinner från marken också hos den andra
  function fonster(l) { if (l.length && ansluten()) vag.skickaSakert({ t: 'fo', l }); }              // l = [[id, 1 öppet eller 0 stängt], …]
  function granatKastad(g, stubin) { if (ansluten()) vag.skickaSakert({ t: 'gr', id: g.id, p: tal3(g.p), v: tal3(g.v), s: stubin, ...(g.horn ? { h: 1 } : {}) }); }
  function granatSmall(id, pos) { minTraff = nu(); if (ansluten()) vag.skickaSakert({ t: 'gx', id, p: tal3(pos) }); }
  // Raden ovanför ställningen: vad matchen går till, eller varför det inte räknas just nu.
  function duelltext() {
    if (!ansluten()) return 'Väntar på motspelaren'; if (D.fas === 'slut') return 'Matchen är slut';
    if (P.lever && D.skyddKvar > 0) return `Skyddad ${Math.ceil(D.skyddKvar)} s`; return `Först till ${D.val.malPoang} vinner`;
  }
  // Värden slår av eller på medspelarna. Den andra telefonen gör likadant när hälsningen kommer fram.
  function medspelare(ja) { val.grupp = !!ja; minne.spara(MEDMINNE, ja ? '1' : '0'); sattGrupp(val.grupp && motHarGrupp); if (vag.lage.lage === 'ansluten') hej(); }
  // Jag avslutar spelet: motspelaren får veta det, och matchen räknas inte vidare. Den som anropar väntar en kort stund innan förbindelsen stängs, så att beskedet hinner fram.
  function avsluta() { if (ansluten()) vag.skickaSakert({ t: 'av' }); D.lamna(); }
  vag.starta();
  return { egenStart, andraStart, mittLag, avsluta, get avslutad() { return avslutad; }, medspelare, grupp: G, egna: () => G && G.pa ? G.egna : null, kamrater: () => G ? G.kamrater() : null, egetSkott(d) { if (G) G.egetSkott(d.s, d.m, d.r, d.langd, d.tr); }, granat(p, kvar) { if (G) G.granat(p, kvar); }, uppdatera, skott, fonster, tagitVapen, granatKastad, granatSmall, duelltext, hjalp, felrapport, forsokIgen, nyMatch: () => D.nyMatch(), duell: D, vag, soldat: mot, get rad() { return rad; }, get kort() { return kort; }, get ansluten() { return ansluten(); }, get motspelare() { return mott; }, matt: () => N.matt(nu()), lank: () => natlank(val, undefined, true, bana), bana, get banfel() { return banfel; }, stang() { if (G) G.satt(false); soldater.styr(mot, null); soldater.slappStyrd(mot); if (G) G.deras.forEach(soldater.slappStyrd); P.skyddad = P.duell = false; vag.stang(); } };
}
