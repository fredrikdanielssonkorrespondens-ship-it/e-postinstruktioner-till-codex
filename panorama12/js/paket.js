// Panorama 12 – paket: alla filer spelet behöver i en enda låst fil.
// Egen del som kan användas i andra spel. Används bara av sidan med egen länk (se verktyg/bygg_lank.mjs).
//
// Varför låst: arkivet är publikt, men några filer saknar licensbevis (se KALLOR.md). Paketet är krypterat med AES-GCM.
// Nyckeln finns bara i länken, efter tecknet #. Den delen av en adress skickas aldrig till webbservern.
//
// Så är filen uppbyggd: "NPK1", 12 byte slumptal, sedan det krypterade innehållet.
// Innehållet: 4 byte med listans längd, listan [{ n: namn, t: typ, o: start, l: längd }] och sedan filerna efter varandra.

const MARKE = 'NPK1', text = new TextEncoder(), lasText = new TextDecoder();
export class PaketFel extends Error { constructor(kod) { super(kod); this.kod = kod; } }      // kod: natet | fel-fil | fel-nyckel | ingen-nyckel

export const giltigNyckel = s => typeof s === 'string' && /^[A-Za-z0-9_-]{22}$/.test(s);      // 128 bitar
export function nyckelUrLank(hash) { const m = /^#?([A-Za-z0-9_-]{22})(?![A-Za-z0-9_-])/.exec(String(hash || '')); return m ? m[1] : ''; }   // tål skräptecken efter nyckeln
const tillByte = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
export function nyNyckel(krypto = globalThis.crypto) { return btoa(String.fromCharCode(...krypto.getRandomValues(new Uint8Array(16)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }

// filer: [{ namn, typ, data: Uint8Array }]. Samma innehåll och nyckel ger samma fil, så arkivet växer inte när inget har ändrats.
export async function packa(filer, nyckel, krypto = globalThis.crypto) {
  let o = 0; const lista = filer.map(f => { const rad = { n: f.namn, t: f.typ, o, l: f.data.length }; o += f.data.length; return rad; }), huvud = text.encode(JSON.stringify(lista));
  const inne = new Uint8Array(4 + huvud.length + o); new DataView(inne.buffer).setUint32(0, huvud.length, true); inne.set(huvud, 4); filer.forEach((f, i) => inne.set(f.data, 4 + huvud.length + lista[i].o));
  const nb = tillByte(nyckel), blandat = new Uint8Array(nb.length + inne.length); blandat.set(nb); blandat.set(inne, nb.length);
  const iv = new Uint8Array(await krypto.subtle.digest('SHA-256', blandat)).slice(0, 12), k = await krypto.subtle.importKey('raw', nb, 'AES-GCM', false, ['encrypt']);
  const last = new Uint8Array(await krypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, inne)), ut = new Uint8Array(16 + last.length); ut.set(text.encode(MARKE)); ut.set(iv, 4); ut.set(last, 16); return ut;
}
// Ger Map: namn → { typ, data }. Fel nyckel ger PaketFel('fel-nyckel').
export async function oppna(buf, nyckel, krypto = globalThis.crypto) {
  const u = new Uint8Array(buf); if (u.length < 36 || lasText.decode(u.subarray(0, 4)) !== MARKE) throw new PaketFel('fel-fil');
  if (!giltigNyckel(nyckel)) throw new PaketFel('fel-nyckel');
  const k = await krypto.subtle.importKey('raw', tillByte(nyckel), 'AES-GCM', false, ['decrypt']); let inne;
  try { inne = new Uint8Array(await krypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(4, 16) }, k, u.subarray(16))); } catch (e) { throw new PaketFel('fel-nyckel'); }
  const n = new DataView(inne.buffer).getUint32(0, true), bas = 4 + n;
  return new Map(JSON.parse(lasText.decode(inne.subarray(4, bas))).map(f => [f.n, { typ: f.t, data: inne.subarray(bas + f.o, bas + f.o + f.l) }]));
}
// Hämtar en fil och säger hur långt den kommit (0–1). Avbryts nätet görs två försök till.
export async function hamta(adress, storlek = 0, vid = () => {}, o = {}) {
  const hamtare = o.fetch || ((...a) => globalThis.fetch(...a)), vanta = o.vanta || (ms => new Promise(r => setTimeout(r, ms)));
  for (let forsok = 1; ; forsok++) {
    try {
      const s = await hamtare(adress); if (!s.ok) throw new Error(s.status);
      if (!s.body || !s.body.getReader || !storlek) { const b = await s.arrayBuffer(); vid(1); return b; }
      const lasare = s.body.getReader(), bitar = []; let n = 0;
      for (;;) { const { done, value } = await lasare.read(); if (done) break; bitar.push(value); n += value.length; vid(Math.min(1, n / storlek)); }
      if (n !== storlek) throw new Error('ofullständig');
      const ut = new Uint8Array(n); let p = 0; for (const b of bitar) { ut.set(b, p); p += b.length; } return ut.buffer;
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
