// Panorama 12 – överblickskartan uppe till vänster: var man är och åt vilket håll kroppen pekar. Norr är alltid uppåt.
// Kartbilden är en papperskarta i 1944-stil (js/kartbild.js). Den ritas av samma osynliga former, vägar och höjder som resten av spelet
// använder, så att kartan alltid stämmer med banan. Tryck på kartan för att göra den stor och se allt.
import { ritaKartbild, kartSkala, skrivKartnamn } from './kartbild.js';
import { kantplats, ritaRiktmarke } from './riktmarken.js';
import { LAGFARG, ritaFiende, ritaKors } from './kartlage.js';
import { styrka } from './spaning.js';
const nyDuk = (b, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, b); c.height = Math.max(1, h); return c; };

export function skapaOversikt(duk, { former, vagar, omraden, platser = [], mal = () => [], hojd, ytor = {}, placering = [], riktmarken = [] }) {
  const g = duk.getContext('2d'), lager = {}, skalor = new Map(); let allt = false, forra = '', senast = '';
  function rita(namn) {                      // hela området en gång, som en färdig bild
    const o = omraden[namn], pxm = kartSkala(o), c = nyDuk(Math.floor((o.x1 - o.x0) * pxm), Math.floor((o.z1 - o.z0) * pxm)), k = c.getContext('2d'); k.scale(pxm, pxm); k.translate(-o.x0, -o.z0);
    ritaKartbild(k, { omrade: o, pxm, hojd, vagar, former, ytor: namn === 'a' ? ytor : {}, placering: namn === 'a' ? placering : [] }); return lager[namn] = c;
  }
  // Kartbilden i precis den storlek den visas. Då förminskas den en gång, fint, och läggs sedan bara dit medan man går.
  function iSkala(namn, b, h) {
    const n = `${namn} ${b}x${h}`; let c = skalor.get(n); if (c) return c; if (skalor.size > 1) { const [aldst, bild] = skalor.entries().next().value; bild.width = bild.height = 0; skalor.delete(aldst); }
    c = nyDuk(b, h); const k = c.getContext('2d'); k.imageSmoothingQuality = 'high'; k.drawImage(lager[namn] || rita(namn), 0, 0, c.width, c.height); skalor.set(n, c); return c;
  }
  // x, z = var man är. riktning = kroppens riktning, dit man går (0 = norr, medurs): pilen. blick = dit man tittar: ljuskäglan.
  // egna = medspelarna [{ x, z }].  sokta = de sista fienderna, ungefär var de finns [{ x, z, r }]: en röd ring med radien r meter.
  // sedda = fienderna laget ser eller nyss såg, kors = där någon har fallit (js/spaning.js).
  function uppdatera(x, z, riktning, namn, egna = [], sokta = [], blick = riktning, sedda = [], kors = []) {
    if (namn !== senast) { senast = namn; const o = omraden[namn]; if (o && duk.style) duk.style.setProperty('--kartform', ((o.z1 - o.z0) / (o.x1 - o.x0)).toFixed(3)); }      // den stora kartan får banans form
    const dpr = Math.min(2, globalThis.devicePixelRatio || 1), W = Math.round(duk.clientWidth * dpr), H = Math.round(duk.clientHeight * dpr); if (!W || !H) return;
    const ny = [Math.round(x * 5), Math.round(z * 5), Math.round(riktning * 60), Math.round(blick * 60), namn, allt, W, H, mal().length, ...egna.map(e => Math.round(e.x * 3) + '/' + Math.round(e.z * 3)), ...sokta.map(e => e.x + '/' + e.z), ...sedda.map(e => Math.round(e.x * 3) + '/' + Math.round(e.z * 3) + '/' + Math.round(styrka(e) * 12) + (e.nu || e.vag === null ? '' : 'v')), kors.length, kors.length ? kors.at(-1).x : ''].join(); if (ny === forra) return; forra = ny;
    if (duk.width !== W || duk.height !== H) { duk.width = W; duk.height = H; }
    const o = omraden[namn], bredd = o.x1 - o.x0, djup = o.z1 - o.z0, s = allt ? Math.min(W / bredd, H / djup) : W / 90;       // s = bildpunkter per meter. Nära visar kartan 90 m på bredden.
    const klam = (v, a, b, halv) => b - a <= halv * 2 ? (a + b) / 2 : Math.max(a + halv, Math.min(b - halv, v)), cx = klam(x, o.x0, o.x1, W / 2 / s), cz = klam(z, o.z0, o.z1, H / 2 / s), X = v => W / 2 + (v - cx) * s, Y = v => H / 2 + (v - cz) * s;
    g.fillStyle = '#cdbf98'; g.fillRect(0, 0, W, H); g.drawImage(iSkala(namn, Math.round(bredd * s), Math.round(djup * s)), Math.round(X(o.x0)), Math.round(Y(o.z0)));
    // namnen hålls inne på kartan: hela namnet syns, eller inget alls
    const px0 = 15 * dpr; if (allt) for (const p of platser) if (p.omrade === namn) {      // namnen står bara på den stora kartan: på den lilla hamnar de under husen och pilen
      const px = X(p.x), py = Y(p.z), halv = p.namn.length * px0 * 0.27 + 3 * dpr; if (px > 0 && px < W && py > px0 * 0.6 && py < H - px0 * 0.6) skrivKartnamn(g, p.namn, Math.max(halv, Math.min(W - halv, px)), py, px0); }
    // uppdragen: gula rutor. Ligger målet utanför bilden visas rutan vid kanten.
    if (namn === 'a') for (const p of mal()) { const m = 9 * dpr, px = Math.max(m, Math.min(W - m, X(p.x))), py = Math.max(m, Math.min(H - m, Y(p.z))), r = 5.5 * dpr; g.beginPath(); g.moveTo(px, py - r); g.lineTo(px + r, py); g.lineTo(px, py + r); g.lineTo(px - r, py); g.closePath(); g.lineWidth = 2 * dpr; g.strokeStyle = '#1a120c'; g.stroke(); g.fillStyle = '#ffd23f'; g.fill(); }
    for (const e of kors) ritaKors(g, X(e.x), Y(e.z), 0.72 * dpr, e.sida ? LAGFARG.fiende : LAGFARG.kamrat);
    for (const e of egna) { g.beginPath(); g.arc(X(e.x), Y(e.z), 3.6 * dpr, 0, 7); g.lineWidth = 4 * dpr; g.strokeStyle = 'rgba(250,240,210,0.8)'; g.stroke(); g.lineWidth = 2 * dpr; g.strokeStyle = '#1a120c'; g.stroke(); g.fillStyle = LAGFARG.kamrat; g.fill(); }
    for (const e of sedda) { g.globalAlpha = styrka(e); ritaFiende(g, X(e.x), Y(e.z), 0.72 * dpr, e.nu ? null : e.vag); g.globalAlpha = 1; }
    for (const e of sokta) { g.beginPath(); g.arc(X(e.x), Y(e.z), Math.max(7 * dpr, e.r * s), 0, 7); g.fillStyle = 'rgba(200,36,16,0.18)'; g.fill(); g.lineWidth = 2 * dpr; g.strokeStyle = '#b3200f'; g.stroke(); }
    // man själv: ljuskägla dit man tittar, och en pil åt det håll kroppen pekar
    g.save(); g.translate(X(x), Y(z)); g.rotate(blick); const L = 34 * dpr, kg = g.createRadialGradient(0, 0, 0, 0, 0, L); kg.addColorStop(0, 'rgba(28,111,224,0.6)'); kg.addColorStop(1, 'rgba(28,111,224,0)'); g.fillStyle = kg; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, L, -Math.PI / 2 - 0.42, -Math.PI / 2 + 0.42); g.fill(); g.rotate(riktning - blick);
    g.beginPath(); g.moveTo(0, -8 * dpr); g.lineTo(5.5 * dpr, 6 * dpr); g.lineTo(0, 3 * dpr); g.lineTo(-5.5 * dpr, 6 * dpr); g.closePath(); g.lineWidth = 5 * dpr; g.strokeStyle = 'rgba(250,240,210,0.9)'; g.stroke(); g.lineWidth = 2 * dpr; g.strokeStyle = '#1a120c'; g.stroke(); g.fillStyle = LAGFARG.jag; g.fill(); g.restore();
    // riktmärkena i horisonten: en liten symbol i kartans kant, åt det håll man ser dem (js/riktmarken.js)
    if (namn === 'a') for (const m of riktmarken) { const r = (allt ? 10 : 7.5) * dpr, k = kantplats(X(x), Y(z), m.x - x, m.z - z, W, H, r + 2 * dpr), hx = W - 11 * dpr, hy = 11 * dpr; if (Math.hypot(k.x - hx, k.y - hy) < r + 9 * dpr) { if (hx - k.x < k.y - hy) k.y = hy + r + 9 * dpr; else k.x = hx - r - 9 * dpr; } ritaRiktmarke(g, m.sort, k.x, k.y, r); }
    skrivKartnamn(g, 'N', W - 11 * dpr, 11 * dpr, 12 * dpr);
  }
  if (omraden.a) rita('a');      // ritas medan banan laddas: det tar en tiondels sekund
  // Ett tryck: kartan blir stor och visar hela banan. Ett tryck till: liten igen (stilen #karta.stor).
  // hela(b): så hög måste en b bred liten karta vara för att visa banan från norr till söder.
  return { uppdatera, hela(b) { const o = omraden[senast] || omraden.a; return o ? (o.z1 - o.z0) * b / 90 : 0; }, vaxla() { allt = !allt; duk.classList.toggle('stor', allt); return allt; }, get allt() { return allt; } };
}
