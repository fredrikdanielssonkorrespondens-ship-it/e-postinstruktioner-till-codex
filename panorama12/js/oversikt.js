// Panorama 12 – överblickskartan uppe till vänster: var man är och åt vilket håll kroppen pekar. Norr är alltid uppåt.
// Ritas av samma osynliga former som kollisionen använder, så att kartan alltid stämmer med banan. Tryck på kartan för att göra den stor och se allt.
const PXM = 4, FARG = { 'häckvall': '#3f7a35', mur: '#d9d2bf', 'murände': '#d9d2bf', grindstolpe: '#d9d2bf', grind: '#b98a56', staket: '#b98a56', 'sandsäckar': '#d8bd7c', bostadshus: '#c46a4c', lada: '#c46a4c', stall: '#c46a4c', provhus: '#c46a4c', 'träd': '#5fa04c', 'häckträd': '#5fa04c', buske: '#5fa04c', brunn: '#d9d2bf', 'kärra': '#b98a56', 'lådor': '#b98a56', 'skärmtak': '#b98a56', hus: '#c46a4c', kyrka: '#d8785a', kyrktorn: '#e89a7c', ruin: '#9a7a68', vrak: '#2c2a28', 'höstack': '#cbb25c', hinder: '#8a6a52', tunna: '#7d8558',  stenblock: '#a9a9a0',
  'häck': '#3f7a35', 'trädstam': '#5fa04c', stenhus: '#c46a4c', uthus: '#c46a4c', bro: '#d9d2bf', stenras: '#a9a9a0' };      // sista raden: banor från miljöchatten
// Formernas namn på banor från miljöchatten: 'stenhus:huskropp', 'mur_7', 'uthus_a:uthus', 'bro_sten_a:brostvarn_a', 'stenras_hog_a:hog'.
const slag = n => FARG[n] ? n : /^mur_/.test(n) ? 'mur' : n.split(':')[0].split('_')[0];

export function skapaOversikt(duk, { former, vagar, omraden, platser = [], mal = () => [] }) {
  const g = duk.getContext('2d'), lager = {}; let allt = false, forra = '', senast = '';
  function rita(namn) {                      // hela området en gång, som en färdig bild
    const o = omraden[namn], c = document.createElement('canvas'); c.width = Math.ceil((o.x1 - o.x0) * PXM); c.height = Math.ceil((o.z1 - o.z0) * PXM); const k = c.getContext('2d'); k.scale(PXM, PXM); k.translate(-o.x0, -o.z0);
    k.fillStyle = '#26352a'; k.fillRect(o.x0, o.z0, o.x1 - o.x0, o.z1 - o.z0); k.lineCap = k.lineJoin = 'round';
    for (const v of vagar) { k.strokeStyle = '#a08d68'; k.lineWidth = v.bredd + 0.6; k.beginPath(); v.punkter.forEach(([x, z], i) => i ? k.lineTo(x, z) : k.moveTo(x, z)); k.stroke(); }
    for (const f of former) { const sl = slag(f.namn), farg = FARG[sl]; if (!farg || (sl === 'stenhus' && !/huskropp/.test(f.namn)) || f.x < o.x0 - 5 || f.x > o.x1 + 5 || f.z < o.z0 - 5 || f.z > o.z1 + 5) continue; k.fillStyle = farg;
      if (f.typ === 'cyl') { const r = f.namn === 'buske' ? 1.2 : f.namn.endsWith('träd') || f.namn === 'trädstam' ? 2 : Math.max(0.8, f.r); k.beginPath(); k.arc(f.x, f.z, r, 0, 7); k.fill(); }
      else { k.save(); k.translate(f.x, f.z); k.rotate(-f.rot); const bx = Math.max(0.35, f.bx), bz = Math.max(0.35, f.bz); k.fillRect(-bx, -bz, bx * 2, bz * 2); k.restore(); } }
    return lager[namn] = c;
  }
  // x, z = var man är. riktning = blickens riktning (0 = norr, medurs).
  function uppdatera(x, z, riktning, namn) {
    if (namn !== senast) { senast = namn; const o = omraden[namn]; if (o && duk.style) duk.style.setProperty('--kartform', ((o.z1 - o.z0) / (o.x1 - o.x0)).toFixed(3)); }      // den stora kartan får banans form
    const dpr = Math.min(2, globalThis.devicePixelRatio || 1), W = Math.round(duk.clientWidth * dpr), H = Math.round(duk.clientHeight * dpr); if (!W || !H) return;
    const ny = [Math.round(x * 5), Math.round(z * 5), Math.round(riktning * 60), namn, allt, W, H, mal().length].join(); if (ny === forra) return; forra = ny;
    if (duk.width !== W || duk.height !== H) { duk.width = W; duk.height = H; }
    const o = omraden[namn], bild = lager[namn] || rita(namn), bredd = o.x1 - o.x0, djup = o.z1 - o.z0, s = allt ? Math.min(W / bredd, H / djup) : W / 90;       // s = bildpunkter per meter. Nära visar kartan 90 m på bredden.
    const klam = (v, a, b, halv) => b - a <= halv * 2 ? (a + b) / 2 : Math.max(a + halv, Math.min(b - halv, v)), cx = klam(x, o.x0, o.x1, W / 2 / s), cz = klam(z, o.z0, o.z1, H / 2 / s), X = v => W / 2 + (v - cx) * s, Y = v => H / 2 + (v - cz) * s;
    g.fillStyle = '#18211c'; g.fillRect(0, 0, W, H); g.drawImage(bild, X(o.x0), Y(o.z0), bredd * s, djup * s);
    g.font = `600 ${10 * dpr}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 3 * dpr; g.strokeStyle = 'rgba(10,14,12,0.8)'; g.fillStyle = '#f3f0e4';
    for (const p of platser) if (p.omrade === namn) { const px = X(p.x), py = Y(p.z); if (px > 0 && px < W && py > 0 && py < H) { g.strokeText(p.namn, px, py); g.fillText(p.namn, px, py); } }
    // uppdragen: gula rutor. Ligger målet utanför bilden visas rutan vid kanten.
    if (namn === 'a') for (const p of mal()) { const m = 9 * dpr, px = Math.max(m, Math.min(W - m, X(p.x))), py = Math.max(m, Math.min(H - m, Y(p.z))), r = 5.5 * dpr; g.beginPath(); g.moveTo(px, py - r); g.lineTo(px + r, py); g.lineTo(px, py + r); g.lineTo(px - r, py); g.closePath(); g.lineWidth = 2 * dpr; g.strokeStyle = '#1a120c'; g.stroke(); g.fillStyle = '#ffd23f'; g.fill(); }
    // man själv: ljuskägla åt det håll kroppen pekar, och en pil
    g.save(); g.translate(X(x), Y(z)); g.rotate(riktning); const L = 34 * dpr, kg = g.createRadialGradient(0, 0, 0, 0, 0, L); kg.addColorStop(0, 'rgba(255,240,150,0.6)'); kg.addColorStop(1, 'rgba(255,240,150,0)'); g.fillStyle = kg; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, L, -Math.PI / 2 - 0.42, -Math.PI / 2 + 0.42); g.fill();
    g.beginPath(); g.moveTo(0, -8 * dpr); g.lineTo(5.5 * dpr, 6 * dpr); g.lineTo(0, 3 * dpr); g.lineTo(-5.5 * dpr, 6 * dpr); g.closePath(); g.lineWidth = 2 * dpr; g.strokeStyle = '#1a120c'; g.stroke(); g.fillStyle = '#ff5a3c'; g.fill(); g.restore();
    const nx = W - 11 * dpr, ny2 = 11 * dpr; g.lineWidth = 3 * dpr; g.strokeStyle = 'rgba(10,14,12,0.8)'; g.strokeText('N', nx, ny2); g.fillStyle = '#f3f0e4'; g.fillText('N', nx, ny2);
  }
  // Ett tryck: kartan blir stor och visar hela banan. Ett tryck till: liten igen (stilen #karta.stor).
  return { uppdatera, vaxla() { allt = !allt; duk.classList.toggle('stor', allt); return allt; }, get allt() { return allt; } };
}
