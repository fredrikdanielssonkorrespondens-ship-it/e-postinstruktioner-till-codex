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
    const W = bana.width, H = bana.height; g.clearRect(0, 0, W, H);
    // väg sedd uppifrån som rullar mot oss när man går framåt
    g.fillStyle = '#232d26'; g.fillRect(W / 2 - 150, 0, 300, H); g.fillStyle = '#3a4638'; for (let y = -40 + ((rull % 40) + 40) % 40; y < H; y += 40) { g.fillRect(W / 2 - 150, y, 8, 20); g.fillRect(W / 2 + 142, y, 8, 20); }
    g.fillStyle = 'rgba(243,240,228,0.16)'; for (let y = -40 + ((rull % 40) + 40) % 40; y < H; y += 40) g.fillRect(W / 2 - 2, y, 4, 16);
    // soldaten: en prick med riktning
    const sx = W / 2 + Math.max(-110, Math.min(110, sidX)), sy = H * 0.56; g.save(); g.translate(sx, sy); g.rotate(vridning); g.fillStyle = '#e0f1a4'; g.beginPath(); g.arc(0, 0, 15, 0, 7); g.fill(); g.beginPath(); g.moveTo(0, -30); g.lineTo(-10, -12); g.lineTo(10, -12); g.fill(); g.restore();
    if (STEG[nu].id === 'sikta' && o.harGyro() && sikt0) { const a = o.blick.raSida() - sikt0[0], b = o.blick.raHojd() - sikt0[1]; g.strokeStyle = '#e2513b'; g.lineWidth = 3; g.beginPath(); g.arc(W / 2 + a * 9, H * 0.3 - b * 7, 9, 0, 7); g.stroke(); }
    $('introlage').textContent = felT > 0 ? felText : klarAlla ? (laddat ? 'Tryck på Spela när du vill börja.' : 'Spelet laddas färdigt …') : (S.sida ? 'Sidsteg' : R.namn());
  }
  function oppna(opt = {}) { ovning = !!opt.ovning; nu = 0; klarAlla = false; vantar = false; oppen = false; R.stanna(); R.S.v = 0; R.S.vs = 0; felT = 0; oppen = true; rot.hidden = false; visa(); cancelAnimationFrame(raf); forra = performance.now(); raf = requestAnimationFrame(rita); }
  function stang() { oppen = false; rot.hidden = true; cancelAnimationFrame(raf); }
  function framsteg(andel, klart, text) { laddat = !!klart; $('introfyll').style.width = Math.round(andel * 100) + '%'; $('introladd').textContent = klart ? 'Spelet är laddat' : (text || 'Laddar spelet ' + Math.round(andel * 100) + ' %'); if (oppen) { $('spela').hidden = !laddat; $('hoppa').hidden = klarAlla && laddat; } }
  return { oppna, stang, framsteg, get oppen() { return oppen; }, STEG };
}
