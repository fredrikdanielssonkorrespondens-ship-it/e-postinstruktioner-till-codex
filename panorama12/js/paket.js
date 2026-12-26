// Panorama 12 – paket: alla filer spelet behöver i en enda låst fil.
// Egen del som kan användas i andra spel. Används bara av sidan med egen länk (se verktyg/bygg_lank.mjs).
//
// Varför låst: arkivet är publikt, men några filer saknar licensbevis (se KALLOR.md). Paketet är krypterat med AES-GCM.
// Nyckeln finns bara i länken, efter tecknet #. Den delen av en adress skickas aldrig till webbservern.
//
// Så är filen uppbyggd: "NPK2", 12 byte slumptal, sedan det krypterade innehållet. ("NPK1" är samma sak utan hopklämda filer.)
// Innehållet: 4 byte med listans längd, listan [{ n: namn, t: typ, o: start, l: längd, z: längd uppblåst }] och sedan filerna efter varandra.
// z finns bara på filer som är hopklämda (deflate). Modeller och tabeller blir ungefär en tredjedel så stora, bilder och ljud lämnas som de är.

const MARKE = 'NPK2', MARKEN = [MARKE, 'NPK1'], text = new TextEncoder(), lasText = new TextDecoder();
export class PaketFel extends Error { constructor(kod) { super(kod); this.kod = kod; } }      // kod: natet | fel-fil | fel-nyckel | ingen-nyckel

export const giltigNyckel = s => typeof s === 'string' && /^[A-Za-z0-9_-]{22}$/.test(s);      // 128 bitar
export function nyckelUrLank(hash) { const m = /^#?([A-Za-z0-9_-]{22})(?![A-Za-z0-9_-])/.exec(String(hash || '')); return m ? m[1] : ''; }   // tål skräptecken efter nyckeln
const tillByte = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
export function nyNyckel(krypto = globalThis.crypto) { return btoa(String.fromCharCode(...krypto.getRandomValues(new Uint8Array(16)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }

// filer: [{ namn, typ, data: Uint8Array }]. Samma innehåll och nyckel ger samma fil, så arkivet växer inte när inget har ändrats.
// klam: funktion som klämmer ihop (i bygget: deflateRawSync i node). Utan den packas allt som det är.
export async function packa(filer, nyckel, klam = null, krypto = globalThis.crypto) {
  if (klam) filer = filer.map(f => { const d = f.data.length > 200 ? klam(f.data) : f.data; return d.length < f.data.length * 0.94 ? { ...f, data: d, z: f.data.length } : f; });
  let o = 0; const lista = filer.map(f => { const rad = { n: f.namn, t: f.typ, o, l: f.data.length, z: f.z }; o += f.data.length; return rad; }), huvud = text.encode(JSON.stringify(lista));
  const inne = new Uint8Array(4 + huvud.length + o); new DataView(inne.buffer).setUint32(0, huvud.length, true); inne.set(huvud, 4); filer.forEach((f, i) => inne.set(f.data, 4 + huvud.length + lista[i].o));
  const nb = tillByte(nyckel), blandat = new Uint8Array(nb.length + inne.length); blandat.set(nb); blandat.set(inne, nb.length);
  const iv = new Uint8Array(await krypto.subtle.digest('SHA-256', blandat)).slice(0, 12), k = await krypto.subtle.importKey('raw', nb, 'AES-GCM', false, ['encrypt']);
  const last = new Uint8Array(await krypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, inne)), ut = new Uint8Array(16 + last.length); ut.set(text.encode(MARKE)); ut.set(iv, 4); ut.set(last, 16); return ut;
}
// ---------- hopklämda filer (deflate, RFC 1951) ----------
// Egen uppblåsare för webbläsare utan DecompressionStream (iPhone före iOS 16.4).
const LBAS = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LBIT = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const DBAS = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DBIT = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
const ORDNING = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
function tabell(L) {      // längderna i en kod → uppslag: de nästa bitarna ger symbol och längd
  let max = 0; const antal = new Uint16Array(16), nasta = new Uint16Array(16); for (const l of L) { antal[l]++; if (l > max) max = l; } antal[0] = 0; for (let i = 1, k = 0; i < 16; i++) nasta[i] = k = (k + antal[i - 1]) << 1;
  const T = new Uint16Array(1 << max); for (let s = 0; s < L.length; s++) { const l = L[s]; if (!l) continue; let k = nasta[l]++, r = 0; for (let i = 0; i < l; i++) { r = r << 1 | k & 1; k >>= 1; } for (; r < T.length; r += 1 << l) T[r] = s << 4 | l; } return [T, max];
}
export function blasUpp(u, langd) {
  const ut = new Uint8Array(langd); let p = 0, o = 0, h = 0, n = 0;       // h: lästa bitar som inte är använda, n: hur många
  const bitar = k => { while (n < k) { h |= u[p++] << n; n += 8; } const v = h & ((1 << k) - 1); h >>>= k; n -= k; return v; };
  const symbol = t => { while (n < t[1]) { h |= u[p++] << n; n += 8; } const v = t[0][h & ((1 << t[1]) - 1)], l = v & 15; h >>>= l; n -= l; return v >> 4; };
  for (let sista = 0; !sista;) {
    sista = bitar(1); const typ = bitar(2); let LT, DT; if (p > u.length + 4 || typ === 3) throw new PaketFel('fel-fil');
    if (typ === 0) { p -= n >> 3; h = n = 0; const l = u[p] | u[p + 1] << 8; p += 4; ut.set(u.subarray(p, p + l), o); p += l; o += l; continue; }
    if (typ === 1) { LT = tabell(new Uint8Array(288).fill(8, 0, 144).fill(9, 144, 256).fill(7, 256, 280).fill(8, 280)); DT = tabell(new Uint8Array(30).fill(5)); }
    else {
      const a = bitar(5) + 257, b = bitar(5) + 1, c = bitar(4) + 4, k = new Uint8Array(19), l = new Uint8Array(a + b); for (let i = 0; i < c; i++) k[ORDNING[i]] = bitar(3); const KT = tabell(k);
      for (let i = 0; i < a + b;) { const s = symbol(KT); if (s < 16) l[i++] = s; else { const v = s === 16 ? l[i - 1] : 0, m = s === 16 ? 3 + bitar(2) : s === 17 ? 3 + bitar(3) : 11 + bitar(7); l.fill(v, i, i + m); i += m; } }
      LT = tabell(l.subarray(0, a)); DT = tabell(l.subarray(a));
    }
    for (;;) { const s = symbol(LT); if (s < 256) { if (o >= langd) throw new PaketFel('fel-fil'); ut[o++] = s; } else if (s === 256) break; else { const L = LBAS[s - 257] + bitar(LBIT[s - 257]), d = symbol(DT), D = DBAS[d] + bitar(DBIT[d]); if (o + L > langd) throw new PaketFel('fel-fil'); for (let i = 0; i < L; i++, o++) ut[o] = ut[o - D]; } }
  }
  if (o !== langd) throw new PaketFel('fel-fil'); return ut;
}
async function veckla(d, langd, egen) {
  if (!egen && typeof DecompressionStream === 'function') { try { const b = new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); if (b.length === langd) return b; } catch (e) { /* kan inte deflate-raw: räkna själv */ } }
  return blasUpp(d, langd);
}

// Två steg, så att den låsta filen kan släppas ur minnet innan innehållet packas upp: dekryptera ger innehållet (fel nyckel ger PaketFel('fel-nyckel')), packaUpp ger filerna.
export async function dekryptera(buf, nyckel, krypto = globalThis.crypto) {
  const u = new Uint8Array(buf); if (u.length < 36 || !MARKEN.includes(lasText.decode(u.subarray(0, 4)))) throw new PaketFel('fel-fil');
  if (!giltigNyckel(nyckel)) throw new PaketFel('fel-nyckel'); const k = await krypto.subtle.importKey('raw', tillByte(nyckel), 'AES-GCM', false, ['decrypt']);
  try { return new Uint8Array(await krypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(4, 16) }, k, u.subarray(16))); } catch (e) { throw new PaketFel('fel-nyckel'); }
}
// Ger Map: namn → { typ, data }. o.egen: blås upp med koden ovan även om webbläsaren kan själv (för proven).
// o.fil(namn, { typ, data }): lämna ut varje fil så fort den är klar i stället för att samla alla. Då ligger bara några uppblåsta filer i minnet åt gången.
const SAMTIDIGT = 4;
export async function packaUpp(inne, o = {}) {
  const n = new DataView(inne.buffer).getUint32(0, true), bas = 4 + n;
  const lista = JSON.parse(lasText.decode(inne.subarray(4, bas))), klara = new Map(lista.map(f => [f.n, null])); let nasta = 0;      // namnen i listans ordning, också när filerna blir klara i en annan
  const arbeta = async () => { while (nasta < lista.length) { const f = lista[nasta++], d = inne.subarray(bas + f.o, bas + f.o + f.l), fil = { typ: f.t, data: f.z === undefined ? d : await veckla(d, f.z, o.egen) }; if (o.fil) o.fil(f.n, fil); else klara.set(f.n, fil); } };
  await Promise.all(Array.from({ length: SAMTIDIGT }, arbeta)); return klara;
}
export const oppna = async (buf, nyckel, o = {}) => packaUpp(await dekryptera(buf, nyckel, o.krypto), o);
// Hämtar en fil och säger hur långt den kommit (0–1). Avbryts nätet görs två försök till.
export async function hamta(adress, storlek = 0, vid = () => {}, o = {}) {
  const hamtare = o.fetch || ((...a) => globalThis.fetch(...a)), vanta = o.vanta || (ms => new Promise(r => setTimeout(r, ms)));
  for (let forsok = 1; ; forsok++) {
    try {
      const s = await hamtare(adress); if (!s.ok) throw new Error(s.status);
      if (!s.body || !s.body.getReader || !storlek) { const b = await s.arrayBuffer(); vid(1); return b; }
      const lasare = s.body.getReader(), ut = new Uint8Array(storlek); let n = 0;      // storleken är känd: varje bit läggs direkt på sin plats, så att filen bara ligger i minnet en gång
      for (;;) { const { done, value } = await lasare.read(); if (done) break; if (n + value.length > storlek) throw new Error('för lång'); ut.set(value, n); n += value.length; vid(Math.min(1, n / storlek)); }
      if (n !== storlek) throw new Error('ofullständig');
      return ut.buffer;
    } catch (e) { if (forsok >= 3) throw new PaketFel('natet'); await vanta(700 * forsok); }
  }
}
// Delar: filer som ligger i egna små paket och hämtas först när de behövs (ett paket per vapen). delar = { namn: [adress, storlek, [filer]] }.
// hamtaDel(namn, [adress, storlek, filer]) ska hämta och öppna paketet. del(sokvag) ger null om filen inte ligger i någon del,
// true när delen är hämtad och false om det inte gick. Ett misslyckat försök glöms, så att nästa försöker igen. En del hämtas bara en gång.
export function skapaDelar(delar, hamtaDel) {
  const av = new Map(), lofte = new Map(); for (const [namn, d] of Object.entries(delar || {})) for (const f of d[2] || []) av.set(f, namn);
  function del(sokvag) {
    const namn = av.get(sokvag); if (!namn) return Promise.resolve(null);
    if (!lofte.has(namn)) lofte.set(namn, Promise.resolve().then(() => hamtaDel(namn, delar[namn])).then(() => true, () => { lofte.delete(namn); return false; }));
    return lofte.get(namn);
  }
  return { delat: av.size > 0, del };
}
