// Panorama 12 – listen under den lilla kartan. Dra ner den: kartan blir längre och visar mer av banan. Dra upp den: kort igen.
// Kartan når högst till de knappar som ligger under den, och aldrig längre än hela banan. Längden sparas till nästa gång.
export const KARTLIST = { luft: 14, minst: 28, tryck: 6 };      // bildpunkter: luft ner till knapparna, minsta plats för att listen ska visas, och så lite rörelse räknas som ett tryck
const NYCKEL = 'panorama12:kartlangd';

// Så mycket längre kartan kan bli. topp = kartans överkant, kort = den vanliga höjden, knappar = överkanten på knapparna under, hela = höjden som visar hela banan.
export const mestLangre = ({ topp, kort, knappar, hela, list = 15 }) => Math.max(0, Math.round(Math.min(knappar - KARTLIST.luft - list - topp - kort, hela - kort)));

// Överkanten på den högsta knappen rakt under kartan. r = kartans ruta, kort = dess vanliga höjd, rutor = knapparnas rutor, reserv = när ingen knapp ligger där.
export const knappkant = (r, kort, rutor, reserv) => rutor.reduce((m, q) => q.width && q.left < r.right && q.right > r.left && q.top > r.top + kort ? Math.min(m, q.top) : m, reserv);

export function skapaKartlist({ list, karta, knappar, fler = [], hela, lagring = globalThis.localStorage }) {
  const rot = document.documentElement; let andel = 0, langre = 0, mest = 0, drag = null, kort = 0;
  try { andel = Math.max(0, Math.min(1, Number(lagring.getItem(NYCKEL)) || 0)); } catch (e) { /* lagring avstängd */ }
  const spara = () => { try { lagring.setItem(NYCKEL, String(Math.round(andel * 1000) / 1000)); } catch (e) { /* lagring avstängd */ } };
  function satt(px) { langre = Math.max(0, Math.min(mest, Math.round(px))); rot.style.setProperty('--kx', langre + 'px'); list.setAttribute('aria-valuenow', String(mest ? Math.round(langre / mest * 100) : 0)); }
  function mat() {      // när skärmen vänds eller banan byts
    if (karta.classList.contains('stor')) return; const r = karta.getBoundingClientRect(); if (!r.width) return; kort = r.height - langre;
    mest = mestLangre({ topp: r.top, kort, knappar: knappkant(r, kort, fler.map(e => e.getBoundingClientRect()), knappar.getBoundingClientRect().top), hela: hela(r.width) }); list.classList.toggle('trang', mest < KARTLIST.minst); if (mest < KARTLIST.minst) mest = 0; satt(andel * mest);
  }
  list.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (drag) return; mat(); drag = { id: e.pointerId, y: e.clientY, fran: langre, rort: 0 }; try { list.setPointerCapture(e.pointerId); } catch (x) { /* äldre webbläsare */ } list.classList.add('dras'); });
  list.addEventListener('pointermove', e => { e.stopPropagation(); if (!drag || drag.id !== e.pointerId) return; const d = e.clientY - drag.y; drag.rort = Math.max(drag.rort, Math.abs(d)); if (drag.rort >= KARTLIST.tryck) satt(drag.fran + d); });
  const slut = e => { e.stopPropagation(); if (!drag || drag.id !== e.pointerId) return; if (e.type === 'pointerup' && drag.rort < KARTLIST.tryck) satt(drag.fran > mest / 2 ? 0 : mest); drag = null; list.classList.remove('dras'); if (mest) andel = langre / mest; spara(); };      // ett tryck på listen: hela vägen ner, eller upp igen
  list.addEventListener('pointerup', slut); list.addEventListener('pointercancel', slut); list.addEventListener('contextmenu', e => e.preventDefault());
  globalThis.addEventListener('resize', () => { if (!drag) mat(); });
  return { mat, get langre() { return langre; }, get mest() { return mest; } };
}
