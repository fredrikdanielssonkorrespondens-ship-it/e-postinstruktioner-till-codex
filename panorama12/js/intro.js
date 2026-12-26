// Panorama 12 – introduktion medan spelet laddar. En rörelse i taget, en enkel animerad hand och högst fem ord.
// Spelaren provar rörelsen direkt och får ett tydligt kvitto. Går alltid att hoppa över. Egen del som kan återanvändas:
// den behöver bara fingerstyrningens logik (styrning.js) och några element på sidan.
import { skapaRorelse, kantzon } from './styrning.js';

const NYCKEL = 'panorama12:intro:v1';
export const harSettIntro = () => { try { return localStorage.getItem(NYCKEL) === '1'; } catch (e) { return false; } };
const STEG = [
  { id: 'framat', text: 'Dra uppåt: gå framåt', hand: 'upp', vantar: 'framat', fore: s => { s.vaxel = 0; s.back = false; } },
  { id: 'bromsa', text: 'Tryck kort: sakta ner', hand: 'tryck', vantar: 'sakta', fore: s => { s.vaxel = 3; s.back = false; } },
  { id: 'bromsa2', text: 'Tryck igen: ännu saktare', hand: 'tryck', vantar: 'sakta', fore: s => { s.vaxel = 2; s.back = false; } },
  { id: 'stanna', text: 'Håll in: stanna', hand: 'hall', vantar: 'stanna', fore: s => { s.vaxel = Math.max(1, s.vaxel); s.back = false; } },
  { id: 'backa', text: 'Dra neråt: backa', hand: 'ner', vantar: 'backa', fore: s => { s.vaxel = 0; s.back = false; } },
  { id: 'vrid', text: 'Dra åt sidan: vrid dig', hand: 'sida', vantar: 'vrid-start', fore: s => { s.vaxel = 0; s.back = false; } },
  { id: 'sidled', text: 'Håll vid kanten: sidsteg', hand: 'kant', vantar: 'sidled', fore: s => { s.vaxel = 0; s.back = false; } },
  { id: 'sikta', text: 'Luta telefonen: sikta', textFinger: 'Dra höger om mitten: sikta', hand: 'telefon', vantar: 'sikta', fore: s => { s.vaxel = 0; s.back = false; } }
];

// Övningens bild: en papperskarta med väg, åkrar, häckar och hus som rullar när man går. Allt upprepas var 240:e punkt.
const VARV = 240, HACK = [12, 27, 43, 58, 74, 131, 146, 162, 177, 193, 208], HUS = [[-112, 96, 24, 15, 0.1], [104, 34, 20, 26, -0.08], [128, 178, 26, 16, 0.05], [-92, 204, 16, 22, 0]];
function ritaKarta(g, W, H, rull) {
  const m = W / 2, ned = ((rull % VARV) + VARV) % VARV; g.fillStyle = '#ddd2ae'; g.fillRect(0, 0, W, H);
  for (let y0 = ned - VARV; y0 < H; y0 += VARV) {
    g.fillStyle = '#d3c184'; g.fillRect(0, y0 + 10, m - 58, 108); g.fillStyle = '#c3cb9c'; g.fillRect(m + 58, y0 + 66, W, 92); g.fillStyle = '#ccd0a6'; g.fillRect(0, y0 + 128, m - 58, 102);
    g.strokeStyle = 'rgba(120,96,44,0.28)'; g.lineWidth = 1; g.beginPath(); for (let y = 18; y < 116; y += 8) { g.moveTo(0, y0 + y); g.lineTo(m - 62, y0 + y - 3); } g.stroke();
    g.strokeStyle = 'rgba(84,104,60,0.35)'; g.beginPath(); for (let x = m + 70; x < W; x += 15) for (let y = 78; y < 152; y += 15) { g.moveTo(x + 3, y0 + y); g.arc(x, y0 + y, 3, 0, 7); } g.stroke();
    g.fillStyle = '#7f9160'; for (const y of HACK) { g.beginPath(); g.arc(m - 52 + (y % 3), y0 + y, 6.5, 0, 7); g.arc(m + 53 - (y % 4), y0 + y + 9, 6, 0, 7); g.fill(); }
    for (const [x, y, b, h, v] of HUS) { g.save(); g.translate(m + x, y0 + y); g.rotate(v); g.fillStyle = '#a8503e'; g.strokeStyle = '#4c241a'; g.lineWidth = 1.2; g.fillRect(-b / 2, -h / 2, b, h); g.strokeRect(-b / 2, -h / 2, b, h); g.beginPath(); if (b > h) { g.moveTo(-b / 2, 0); g.lineTo(b / 2, 0); } else { g.moveTo(0, -h / 2); g.lineTo(0, h / 2); } g.stroke(); g.restore(); }
  }
  g.fillStyle = '#efe7cd'; g.fillRect(m - 40, 0, 80, H); g.strokeStyle = '#8b7a50'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(m - 40, 0); g.lineTo(m - 40, H); g.moveTo(m + 40, 0); g.lineTo(m + 40, H); g.stroke();
  g.strokeStyle = 'rgba(139,122,80,0.55)'; g.setLineDash([11, 13]); g.lineDashOffset = -(rull % 24); g.beginPath(); g.moveTo(m - 14, 0); g.lineTo(m - 14, H); g.moveTo(m + 14, 0); g.lineTo(m + 14, H); g.stroke(); g.setLineDash([]);
  const s = g.createRadialGradient(m, H / 2, H * 0.35, m, H / 2, W * 0.62); s.addColorStop(0, 'rgba(70,50,20,0)'); s.addColorStop(1, 'rgba(60,42,16,0.34)'); g.fillStyle = s; g.fillRect(0, 0, W, H);
}

export function skapaIntro(o) {
  const $ = id => document.getElementById(id), rot = $('intro'), bana = $('introbana'), g = bana.getContext('2d'), hand = $('introhand'), telefon = $('introtelefon'), bock = $('introbock');
  let nu = 0, oppen = false, vantar = false, klarAlla = false, laddat = false, ovning = false, forra = 0, rull = 0, sidX = 0, sikt0 = null, siktDrag = 0, raf = 0, felT = 0, felText = '', vridning = 0;
  const R = skapaRorelse((typ, S) => { if (typ === 'vrid') vridning += S.vridDx / innerWidth * 1.57; handelse(typ); });
  const prickar = $('introprickar'); prickar.innerHTML = STEG.map(() => '<i></i>').join('');
  function visa() {
    const s = STEG[nu], gyro = o.harGyro(); $('introsteg').textContent = `${nu + 1} av ${STEG.length}`; $('introtext').textContent = klarAlla ? 'Klart! Nu kan du rörelserna.' : (s.id === 'sikta' && !gyro ? s.textFinger : s.text);
    const kant = !klarAlla && s.hand === 'kant'; $('introkantV').hidden = $('introkantH').hidden = !kant;        // sidsteg visas ute vid skärmens kanter, inte i rutan
    hand.className = 'hand ' + (klarAlla ? '' : s.hand === 'telefon' ? (gyro ? '' : 'sida') : s.hand); hand.hidden = klarAlla || kant || (s.hand === 'telefon' && gyro); telefon.hidden = klarAlla || !(s.hand === 'telefon' && gyro);
    hand.style.left = s.hand === 'telefon' && !gyro ? '66%' : '50%';
    [...prickar.children].forEach((p, i) => { p.className = i < nu || klarAlla ? 'klar' : i === nu ? 'nu' : ''; });
    if (!klarAlla) s.fore(R.S); sikt0 = null; siktDrag = 0;
    $('spela').hidden = !laddat; $('spela').textContent = ovning ? 'Tillbaka till spelet' : 'Spela'; $('hoppa').hidden = klarAlla && laddat;
  }
  function kvitto() {
    vantar = true; bock.hidden = false; o.ljud && o.ljud.S.ratt();
    setTimeout(() => { bock.hidden = true; vantar = false; vridning = 0; if (nu < STEG.length - 1) nu++; else { klarAlla = true; try { localStorage.setItem(NYCKEL, '1'); } catch (e) { /* lagring avstängd */ } } visa(); }, 750);
  }
  function handelse(typ) {
    if (!oppen || vantar || klarAlla) return; const s = STEG[nu];
    if (typ === s.vantar) return kvitto();
    if (typ === 'sidled-slut' || typ === 'stallning' || typ === 'vrid') return;
    // fel rörelse: säg det kort och ställ tillbaka så att rätt rörelse går att göra
    felText = typ === 'sidled' ? 'Kanten är för sidsteg – dra i mitten' : s.id === 'sidled' ? 'Håll fingret längst ut vid kanten' : 'Inte den rörelsen – prova igen';
    felT = 2; setTimeout(() => { if (!vantar && !klarAlla && STEG[nu] === s) s.fore(R.S); }, 500);
  }
  const tid = e => { const n = performance.now(), s = e && e.timeStamp; return (s > 0 && s <= n + 50 && s > n - 5000 ? s : n) / 1000; };   // händelsens egen tid, så att ett kort tryck blir kort även om bilden hackar
  function ner(e) { if (e.target.closest('button') || vantar || klarAlla) return; e.preventDefault(); const s = STEG[nu]; if (s.id === 'sikta') { if (!o.harGyro()) siktDrag = { x: e.clientX, id: e.pointerId }; return; } R.ner(e.pointerId, e.clientX, e.clientY, tid(e), kantzon(e.clientX, innerWidth)); }
  function flytt(e) { if (vantar || klarAlla) return; const s = STEG[nu]; if (s.id === 'sikta') { if (siktDrag && siktDrag.id === e.pointerId && Math.abs(e.clientX - siktDrag.x) > 34) { siktDrag = 0; handelse('sikta'); } return; } R.flytt(e.pointerId, e.clientX, e.clientY); }
  function upp(e) { if (STEG[nu].id === 'sikta') { siktDrag = 0; R.avbryt(e.pointerId); return; } R.upp(e.pointerId, tid(e)); }
  rot.addEventListener('pointerdown', ner); rot.addEventListener('pointermove', flytt); rot.addEventListener('pointerup', upp); rot.addEventListener('pointercancel', e => R.avbryt(e.pointerId));
  $('hoppa').addEventListener('click', () => { try { localStorage.setItem(NYCKEL, '1'); } catch (e) { /* lagring avstängd */ } stang(); o.vidStang(false); });
  $('spela').addEventListener('click', () => { try { localStorage.setItem(NYCKEL, '1'); } catch (e) { /* lagring avstängd */ } stang(); o.vidStang(true); });

  function rita(t) {
    raf = requestAnimationFrame(rita); const dt = Math.min(0.05, (t - forra) / 1000 || 0); forra = t; R.tick(tid()); const S = R.uppdatera(dt);
    if (STEG[nu].id === 'sikta' && !klarAlla && !vantar && o.harGyro()) { const a = o.blick.raSida(), b = o.blick.raHojd(); if (sikt0 === null) sikt0 = [a, b]; else if (Math.abs(a - sikt0[0]) > 7 || Math.abs(b - sikt0[1]) > 7) handelse('sikta'); }
    rull += S.v * dt * 46; sidX += (S.vs * 260 - sidX) * Math.min(1, dt * 5); felT = Math.max(0, felT - dt);
    // Samma mått som rutan har på skärmen, så att bilden aldrig dras ut på bredden.
    const dpr = Math.min(3, devicePixelRatio || 1), W = bana.clientWidth || 374, H = bana.clientHeight || 210; if (bana.width !== Math.round(W * dpr) || bana.height !== Math.round(H * dpr)) { bana.width = Math.round(W * dpr); bana.height = Math.round(H * dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); ritaKarta(g, W, H, rull);
    // soldaten: samma röda pil som på spelets karta
    const sx = W / 2 + Math.max(-70, Math.min(70, sidX)), sy = H * 0.6; g.save(); g.translate(sx, sy); g.rotate(vridning); g.shadowColor = 'rgba(40,28,12,0.45)'; g.shadowBlur = 5; g.shadowOffsetY = 2; g.beginPath(); g.moveTo(0, -17); g.lineTo(12, 13); g.lineTo(0, 6); g.lineTo(-12, 13); g.closePath(); g.fillStyle = '#b8402f'; g.fill(); g.shadowColor = 'transparent'; g.lineWidth = 1.6; g.lineJoin = 'round'; g.strokeStyle = '#3a1a12'; g.stroke(); g.restore();
    if (STEG[nu].id === 'sikta' && o.harGyro() && sikt0) { const a = o.blick.raSida() - sikt0[0], b = o.blick.raHojd() - sikt0[1], x = W / 2 + a * 5, y = H * 0.32 - b * 5; g.strokeStyle = '#3a1a12'; g.lineWidth = 1.8; g.beginPath(); g.arc(x, y, 9, 0, 7); g.moveTo(x - 14, y); g.lineTo(x - 4, y); g.moveTo(x + 4, y); g.lineTo(x + 14, y); g.moveTo(x, y - 14); g.lineTo(x, y - 4); g.moveTo(x, y + 4); g.lineTo(x, y + 14); g.stroke(); }
    $('introlage').textContent = felT > 0 ? felText : klarAlla ? (laddat ? 'Tryck på Spela när du vill börja.' : 'Spelet laddas färdigt …') : (S.sida ? 'Sidsteg' : R.namn());
  }
  function oppna(opt = {}) { ovning = !!opt.ovning; nu = 0; klarAlla = false; vantar = false; oppen = false; R.stanna(); R.S.v = 0; R.S.vs = 0; felT = 0; oppen = true; rot.hidden = false; visa(); cancelAnimationFrame(raf); forra = performance.now(); raf = requestAnimationFrame(rita); }
  function stang() { oppen = false; rot.hidden = true; cancelAnimationFrame(raf); }
  function framsteg(andel, klart, text) { laddat = !!klart; $('introfyll').style.width = Math.round(andel * 100) + '%'; $('introladd').textContent = klart ? 'Spelet är laddat' : (text || 'Laddar spelet ' + Math.round(andel * 100) + ' %'); if (oppen) { $('spela').hidden = !laddat; $('hoppa').hidden = klarAlla && laddat; } }
  return { oppna, stang, framsteg, get oppen() { return oppen; }, STEG };
}
