// Panorama 12 – egen musik på grammofonen. Låtarna väljs ur telefonen och sparas bara i den här telefonens webbläsare (IndexedDB).
// Inget skickas vidare: inte till motspelaren och inte till nätet.
export const MUSIK = { mest: 30, mestFil: 40e6, nara: 3.5, volym: 0.55, bakgrund: 0.3 };
// Hur starkt och varifrån grammofonen hörs: 1 intill, halva på 3,5 m, nästan borta på 40 m. pan −1 vänster, 1 höger.
export function grammofonljud(P, yaw, g) { const dx = g.x - P.x, dz = g.z - P.z, d = Math.hypot(dx, dz), styrka = d > 45 ? 0 : 1 / (1 + (d / MUSIK.nara) ** 1.6), r = Math.atan2(dx, -dz) - yaw; return { styrka, pan: d < 0.5 ? 0 : Math.sin(r) * Math.min(1, d / 3) * 0.8 }; }
export const latnamn = f => String(f || 'Låt').replace(/\.[a-z0-9]{2,4}$/i, '').replace(/[_]+/g, ' ').trim().slice(0, 60) || 'Låt';
export const nasta = (lista, id) => { if (!lista.length) return null; const i = lista.findIndex(q => q.id === id); return lista[(i + 1) % lista.length]; };
function lager() {
  let db = null; const oppna = () => db || (db = new Promise((ja, nej) => { const q = indexedDB.open('p12musik', 1); q.onupgradeneeded = () => q.result.createObjectStore('latar', { keyPath: 'id', autoIncrement: true }); q.onsuccess = () => ja(q.result); q.onerror = () => nej(q.error); }));
  const kor = async (satt, f) => { const d = await oppna(); return new Promise((ja, nej) => { const t = d.transaction('latar', satt), q = f(t.objectStore('latar')); t.oncomplete = () => ja(q.result); t.onerror = t.onabort = () => nej(t.error); }); };
  return { alla: () => kor('readonly', s => s.getAll()), lagg: o => kor('readwrite', s => s.add(o)), bort: id => kor('readwrite', s => s.delete(id)) };
}
// d = { lista, fil, svar (element), ljud (js/ljud.js), spelaren() → { x, z } (soldaten finns först när banan är laddad), blick, plats() → { x, z } eller null }
export function skapaMusik({ lista, fil, svar, lagevalen, ljud, spelaren, blick, plats, lagring = lager() }) {
  let latar = [], nu = null, spelar = false, lage = 'grammofon', url = '', el = null, nod = null, fragar = 0; try { lage = localStorage.getItem('p12musiklage') || lage; } catch { /* privat läge */ }
  const sag = t => { svar.textContent = t; }, knapp = (text, val, etikett) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.g = 'musik:' + val; b.textContent = text; if (etikett) b.setAttribute('aria-label', etikett); return b; };
  function koppla() {
    const k = ljud.kontext; if (!k || nod) return; const c = k.ctx, kalla = c.createMediaElementSource(el), hp = c.createBiquadFilter(), lp = c.createBiquadFilter(), g = c.createGain(), pan = c.createStereoPanner ? c.createStereoPanner() : null;
    hp.type = 'highpass'; lp.type = 'lowpass'; g.gain.value = 0; kalla.connect(hp); hp.connect(lp); lp.connect(g); if (pan) { g.connect(pan); pan.connect(k.ut); } else g.connect(k.ut); nod = { hp, lp, g, pan, c };
  }
  function rita() {
    lista.replaceChildren(...latar.map(q => { const r = document.createElement('div'); r.className = 'latrad' + (q.id === nu && spelar ? ' spelar' : ''); r.append(knapp((q.id === nu && spelar ? '❚❚  ' : '▶  ') + q.namn, 'spela-' + q.id), knapp(fragar === q.id ? 'Ta bort?' : '×', 'bort-' + q.id, 'Ta bort ' + q.namn)); return r; }));
    for (const b of lagevalen) b.setAttribute('aria-pressed', String(b.dataset.g === 'musik:lage-' + lage));
  }
  async function visa() { fragar = 0; try { latar = await lagring.alla(); sag(latar.length ? '' : 'Lägg till låtar från telefonen. De stannar i din telefon.'); } catch { sag('Webbläsaren tillåter inte att låtar sparas här. Prova utan privat surfning.'); } rita(); }
  let startNr = 0, dold = false;
  function startaLat() {
    if (dold) return;
    const nr = ++startNr, l = el.play();
    if (l) l.catch(() => {
      if (nr !== startNr || !spelar) return;  // en avsiktlig paus kan avbryta ett väntande play()
      spelar = false; sag('Den låten går inte att spela här.'); rita();
    });
  }
  function paus(ja) {
    if (dold === ja) return;
    dold = ja;
    if (!el || !spelar) return;
    if (ja) { startNr++; el.pause(); } else startaLat();
  }
  function spela(id) {
    const q = latar.find(k => k.id === id); if (!q) return; if (id === nu && el) { if (spelar) { el.pause(); spelar = false; rita(); return; } } else { if (!el) { el = new Audio(); el.addEventListener('ended', () => { const n = nasta(latar, nu); if (n) spela(n.id); else spelar = false; }); } if (id !== nu || !url) { if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(q.fil); el.src = url; } }
    nu = id; spelar = true; koppla(); steg(1); startaLat(); sag(''); rita();
  }
  async function taEmot(filer) {
    let nya = 0, stora = 0; for (const f of filer) { if (latar.length + nya >= MUSIK.mest) break; if (f.size > MUSIK.mestFil) { stora++; continue; } try { await lagring.lagg({ namn: latnamn(f.name), fil: new Blob([await f.arrayBuffer()], { type: f.type || 'audio/mpeg' }) }); nya++; } catch { sag('Det finns inte plats för fler låtar.'); return visa(); } }
    await visa(); if (stora) sag('Filen är för stor. Max 40 MB.'); else if (nya) sag(nya === 1 ? 'En låt är tillagd.' : nya + ' låtar är tillagda.');
  }
  fil.addEventListener('change', () => { const f = [...fil.files]; fil.value = ''; if (f.length) taEmot(f); });
  async function val(v) {
    if (v === 'lagg') { fil.click(); return; }                                             // anropas i själva trycket
    if (v.startsWith('lage-')) { lage = v.slice(5); try { localStorage.setItem('p12musiklage', lage); } catch { /* privat läge */ } rita(); return; }
    const id = +v.slice(v.indexOf('-') + 1); if (v.startsWith('spela-')) return spela(id);
    if (v.startsWith('bort-')) { if (fragar !== id) { fragar = id; rita(); return; } if (nu === id && el) {
      el.pause(); spelar = false; nu = null;
      el.removeAttribute('src'); el.load();
      if (url) URL.revokeObjectURL(url);
      url = '';
    } await lagring.bort(id); return visa(); }
  }
  // Varje bild: styrka, sida och klang. Vid grammofonen hörs den genom tratten (smal klang), som bakgrund hörs låten som den är.
  function steg(dt) {
    if (!nod || !spelar) return; const p = plats(), vid = lage === 'grammofon' && p, h = vid ? grammofonljud(spelaren(), blick.B.yaw, p) : { styrka: MUSIK.bakgrund / MUSIK.volym, pan: 0 }, t = nod.c.currentTime;
    nod.g.gain.setTargetAtTime(MUSIK.volym * h.styrka, t, 0.08); if (nod.pan) nod.pan.pan.setTargetAtTime(h.pan, t, 0.08); nod.hp.frequency.setTargetAtTime(vid ? 260 : 20, t, 0.1); nod.lp.frequency.setTargetAtTime(vid ? 4200 : 20000, t, 0.1);
  }
  return { visa, val, steg, taEmot, get spelar() { return spelar; }, get titel() { const q = latar.find(k => k.id === nu); return q ? q.namn : ''; }, get lage() { return lage; }, get nod() { return nod; }, paus };
}
