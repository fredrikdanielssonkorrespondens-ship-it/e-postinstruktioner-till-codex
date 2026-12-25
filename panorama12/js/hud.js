// Panorama 12 – det som ligger ovanpå spelbilden: knappar, besked, målkikare, rattarnas tryckytor och menyn.
// Regeln är ren spelbild: små knappar, allt annat bakom menyknappen.
import { VAPEN } from './vapenlista.js';
import { I, SCHEMA, satt, aterstall, textVarde } from './installningar.js';

const HJALP = [
  ['Dra uppåt', 'Gå framåt. Dra en gång till för att springa.'], ['Kort tryck', 'Sakta ner ett steg. Tryck igen för ännu saktare.'], ['Håll in', 'Stanna.'], ['Dra neråt', 'Backa långsamt. Går du framåt bromsar du först.'],
  ['Dra åt sidan', 'Vrid kroppen. Drar du snabbt vrider du dig mer: nästan helt om när du står still, bara lite när du springer. För samma finger uppåt eller neråt för att titta upp eller ner.'], ['Håll vid kanten', 'Sidsteg. Håll fingret längst ut till vänster eller höger. Du går åt sidan tills du släpper. Tryck två gånger och håll för att gå snabbare.'], ['Stopp', 'Knappen nere till vänster stannar dig direkt.'],
  ['Luta telefonen', 'Sikta. Utan gyro siktar du med fingret till höger om mitten.'], ['Stå, knä, ligg', 'De tre figurerna nere till vänster. Den gula är vald. Liggande kryper du i tre farter.'], ['Uppdragen', 'Gula rutor på kartan. Kulsprutan vid kyrkan, ammunitionen på gården (granat eller fyra skott) och fienderna på gården. Ordningen väljer du själv.'],
  ['Sikta', 'Lyfter geväret till ögat.'], ['Ratten på siktet', 'Dra uppåt på ratten för att zooma in. Dra neråt för att zooma ut. Bara bilden i siktet förstoras.'], ['Bara siktet', 'Med kikarsikte: tryck på siktet medan du siktar, så fyller det skärmen. Tryck igen för att gå tillbaka.'], ['Byt gevär', 'Tryck på ammunitionen uppe till höger, eller välj i menyn. Det finns sex. Med MG 42 håller du in skjutknappen.'], ['Kartan', 'Den röda pilen är du och pekar dit kroppen pekar. Tryck på kartan för att göra den stor och se hela banan. Tryck igen för att fälla ner den.'], ['Fart och ork', 'Rutan uppe till höger visar farten i procent och hur mycket ork du har kvar. Orken tar slut när du springer och kommer tillbaka när du vilar. Trött skytt skakar mer.'], ['Håll andan', 'Stadigare sikte i några sekunder.'],
  ['Stöd', 'Stående skakar siktet lite, på knä mindre och liggande inte alls. Med geväret mot en mur blir det stadigare. Kulsprutan skakar mycket om du står.'], ['Granat', 'Tryck på Granat. Skjutknappen blir en granat. Håll in den, sving telefonens övre del bakåt och sedan framåt, och släpp. Längre bakåt och snabbare framåt ger längre kast. Lutningen när du släpper avgör höjden. Tryck på Gevär för att ångra. Utan gyro: håll in och sikta med bågen.'], ['Nollställ', 'Uppe till vänster. Håll telefonen som du vill ha den och tryck.'], ['Gyrokontroll', 'I menyn. Visar varför gyrot fungerar eller inte, låter dig prova igen och ändra känsligheten.'],
  ['Dator', 'W/S fart, A/D sidsteg, mellanslag stanna, C ner, X upp, F sikta, R ladda, G granat, Skift håll andan. Musen siktar och skjuter.']
];

export function skapaHud(o) {
  const $ = id => document.getElementById(id), vid = o.vid, hud = $('hud'), meny = $('meny');
  const forra = {}; const satt1 = (nyckel, v, f) => { if (forra[nyckel] !== v) { forra[nyckel] = v; f(v); } };
  // ---- knappar ----
  const tryck = (id, ner, upp) => { const el = $(id); let aktiv = null;
    el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (aktiv !== null) return; aktiv = e.pointerId; try { el.setPointerCapture(e.pointerId); } catch (x) { /* äldre webbläsare */ } el.classList.add('tryckt'); ner(e); });
    const slut = (e, avbrot) => { if (aktiv !== e.pointerId) return; aktiv = null; el.classList.remove('tryckt'); if (upp) upp(e, avbrot); };
    el.addEventListener('pointerup', e => { e.stopPropagation(); const r = el.getBoundingClientRect(), utanfor = e.clientX < r.left - 30 || e.clientX > r.right + 30 || e.clientY < r.top - 30 || e.clientY > r.bottom + 30; slut(e, utanfor); });
    el.addEventListener('pointercancel', e => slut(e, true)); el.addEventListener('pointermove', e => e.stopPropagation()); el.addEventListener('contextmenu', e => e.preventDefault()); return el; };
  tryck('eld', () => vid('eld-ner'), (e, avbrot) => vid(e.type === 'pointercancel' ? 'eld-avbrot' : 'eld-upp', avbrot)); tryck('sikta', () => vid('sikta')); tryck('ladda', () => vid('ladda')); for (const st of ['sta', 'kna', 'ligg']) tryck(st, () => vid(st)); tryck('stopp', () => vid('stopp'));
  tryck('granat', () => vid('granat')); tryck('andas', () => vid('andas', true), () => vid('andas', false));
  tryck('menyknapp', () => {}, (e, avbrot) => { if (!avbrot) vid('meny'); }); tryck('karta', () => vid('karta')); tryck('ammo', () => {}, (e, avbrot) => { if (!avbrot) vid('vapenval'); });
  // "Gyro av" måste vara ett riktigt klick: telefonen frågar bara om lov direkt i ett tryck
  $('gyroav').addEventListener('click', e => { e.stopPropagation(); vid('gyro-prova'); });
  // ---- zoomratten: dra uppåt = zooma in, neråt = zooma ut ----
  { const el = $('rattZoom'); let d = null;
    el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { el.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } d = { id: e.pointerId, y: e.clientY, klick: 0 }; });
    el.addEventListener('pointermove', e => { e.stopPropagation(); if (!d || d.id !== e.pointerId) return; const n = Math.trunc((d.y - e.clientY) / 7); if (n !== d.klick) { vid('zoom', n - d.klick); d.klick = n; } });
    const slut = e => { e.stopPropagation(); if (d && d.id === e.pointerId) d = null; }; el.addEventListener('pointerup', slut); el.addEventListener('pointercancel', slut); }
  let rattSyns = false;
  function ratt(p) { const el = $('rattZoom'); rattSyns = p.syns; satt1('rs', p.syns, v => { el.hidden = !v; }); if (p.syns) el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`; }
  // Helskärmssikte: allt utom siktbilden släcks. Kvar blir eldknappen och ett litet vred, som då ritas här (gevärets eget vred hamnar utanför bilden).
  //   l: { r, bredd, hojd } = linsens radie och skärmens mått.  zoom: förstoringen, för vredets ränder och siffran intill.
  function helsikte(pa, l, zoom, tom) {
    const el = $('rattZoom'); satt1('ht', !!tom, v => { document.body.classList.toggle('tomt', v); }); satt1('hs', pa, v => { document.body.classList.toggle('helsikte', v); if (!v) el.hidden = !rattSyns; });
    if (!pa) return; const R = l.rHel, st = l.hojd >= l.bredd;
    satt1('hr', Math.round(R), v => { $('siktmask').style.setProperty('--sr', v + 'px'); });
    el.hidden = false; el.style.transform = st ? `translate(${(l.bredd - 40).toFixed(0)}px, ${(l.hojd / 2 + R + 54).toFixed(0)}px)` : `translate(${Math.min(l.bredd - 34, l.bredd / 2 + R + 46).toFixed(0)}px, ${(l.hojd / 2).toFixed(0)}px)`;
    satt1('hz', zoom, v => { el.dataset.zoom = v.toFixed(1).replace('.', ',') + '×'; el.style.backgroundPositionY = ((v * 10) % 5).toFixed(1) + 'px'; });
  }
  // ---- besked ----
  let beskedT = 0; const bEl = $('besked');
  function besked(text, tid = 2.4) { bEl.textContent = text; bEl.classList.add('syns'); beskedT = tid; laggBesked(); beskedLagt = 0.05; }      // mäts om strax: precis vid start har rutorna till höger inte fått alla sina rader än
  // Med telefonen upprätt läggs beskedet under både kartan och rutorna till höger, hur många rader de än har. Liggande gäller stilen.
  let beskedLagt = 0;
  function laggBesked() {
    beskedLagt = 0.4; if (globalThis.innerWidth >= globalThis.innerHeight) { if (bEl.style.top) bEl.style.top = ''; return; }
    const under = id => { const e = $(id); return e && !e.hidden ? e.getBoundingClientRect().bottom : 0; }, y = Math.max(under('status'), $('karta').classList.contains('stor') ? 0 : under('karta'));
    if (y > 0) { const ny = Math.round(y + 8) + 'px'; if (bEl.style.top !== ny) bEl.style.top = ny; }
  }
  // ---- målkikaren: visar var skotten tog på tavlan ----
  const kik = $('kikare'), kg = kik.getContext('2d'); let kikMal = null, kikT = 0; const kikTraffar = new Map();
  function malTraff(p) {
    const lista = kikTraffar.get(p.mal) || []; lista.push({ dx: p.dx, dy: p.dy, traff: p.traff }); if (lista.length > 8) lista.shift(); kikTraffar.set(p.mal, lista); kikMal = p.mal; kikT = 7; kik.hidden = false; ritaKikare();
    const cm = v => Math.round(Math.abs(v) * 100), hojdled = cm(p.dy) < 2 ? '' : `${cm(p.dy)} cm ${p.dy > 0 ? 'högt' : 'lågt'}`, sidled = cm(p.dx) < 2 ? '' : `${cm(p.dx)} cm ${p.dx > 0 ? 'höger' : 'vänster'}`;
    besked(`${p.mal.avstand} m: ` + (p.traff ? (hojdled || sidled ? [hojdled, sidled].filter(Boolean).join(', ') : 'mitt i prick') : 'bom – ' + [hojdled, sidled].filter(Boolean).join(', ')), 3.2);
  }
  function ritaKikare() {
    const m = kikMal; if (!m) return; const W = 264, c = W / 2, s = 92 / m.radie; kg.clearRect(0, 0, W, W); kg.fillStyle = '#0d120f'; kg.fillRect(0, 0, W, W);
    kg.fillStyle = '#e9e2cf'; kg.fillRect(c - m.radie * s, c - m.radie * s, m.radie * 2 * s, m.radie * 2 * s);
    for (let i = 5; i >= 1; i--) { kg.beginPath(); kg.arc(c, c, i * 24 / 128 * m.radie * s, 0, 7); kg.fillStyle = i <= 2 ? '#1d1d1d' : (i % 2 ? '#e9e2cf' : '#d6ceb8'); kg.fill(); kg.lineWidth = 1.5; kg.strokeStyle = i <= 2 ? '#e9e2cf' : '#2a2a2a'; kg.stroke(); }
    const l = kikTraffar.get(m) || []; l.forEach((t, i) => { const sist = i === l.length - 1, x = Math.max(8, Math.min(W - 8, c + t.dx * s)), y = Math.max(8, Math.min(W - 8, c - t.dy * s)); kg.beginPath(); kg.arc(x, y, sist ? 9 : 6, 0, 7); kg.fillStyle = sist ? '#ff3b24' : 'rgba(255,90,60,0.6)'; kg.fill(); if (sist) { kg.lineWidth = 2.5; kg.strokeStyle = '#fff'; kg.stroke(); } });
    kg.fillStyle = '#f3f0e4'; kg.font = '600 24px system-ui, sans-serif'; kg.textAlign = 'left'; kg.textBaseline = 'top'; kg.fillText(m.avstand + ' m', 10, 8);
  }
  // ---- skada och blixt ----
  let skadaK = 0, blixtK = 0; const skadaEl = $('skada'), blixtEl = $('blixt');
  function skada(k) { skadaK = Math.max(skadaK, k); } function blixt(k) { blixtK = Math.max(blixtK, k); }
  const STALLNAMN = { sta: 'Står', kna: 'På knä', ligg: 'Ligger' };
  function uppdatera(dt, s) {
    if (beskedT > 0) { beskedT -= dt; if (beskedT <= 0) bEl.classList.remove('syns'); else if ((beskedLagt -= dt) <= 0) laggBesked(); }
    if (kikT > 0) { kikT -= dt; if (kikT <= 0) kik.hidden = true; }
    skadaK = Math.max(s.halsa < 45 ? (45 - s.halsa) / 90 : 0, skadaK - dt * 1.2); satt1('sk', Math.round(skadaK * 40), v => { skadaEl.style.opacity = (v / 40).toFixed(3); });
    blixtK = Math.max(0, blixtK - dt * 3.5); satt1('bl', Math.round(blixtK * 40), v => { blixtEl.style.opacity = (v / 40).toFixed(3); });
    satt1('st', s.stallning, v => { $('lageStallning').textContent = STALLNAMN[v]; for (const st of ['sta', 'kna', 'ligg']) { $(st).classList.toggle('pa', st === v); $(st).setAttribute('aria-pressed', st === v); } });
    satt1('fn', s.fartnamn + '|' + (s.fart || 0), () => { $('lageFart').textContent = s.fartnamn; $('lageProcent').textContent = s.fart > 0 ? `${s.fart} %` : ''; }); satt1('ork', s.ork + '|' + !!s.orkSlut, () => { const el = $('ork'), v = s.ork; if (v === undefined) { el.hidden = true; return; } el.hidden = false; $('lageOrk').textContent = `${v} %`; $('orkStapel').firstElementChild.style.transform = `scaleX(${v / 100})`;
      el.className = s.orkSlut ? 'slut' : v <= 30 ? 'lag' : v <= 55 ? 'mellan' : ''; el.style.setProperty('--orkTillbaka', I.orkTillbaka + '%'); el.setAttribute('aria-label', s.orkSlut ? `Orken är slut: ${v} procent` : `Ork ${v} procent`); }); satt1('kv', s.sida < 0, v => { $('kantV').classList.toggle('pa', v); }); satt1('kh', s.sida > 0, v => { $('kantH').classList.toggle('pa', v); }); satt1('ga', !!s.gyroAv, v => { $('gyroav').hidden = !v; }); satt1('stod', s.stod, v => { $('stod').hidden = !v; });
    satt1('ha', Math.round(s.halsa), v => { $('halsa').hidden = v >= 100; $('halsa').firstElementChild.style.width = v + '%'; });
    satt1('lu', s.ads > 0.5 ? Math.round(s.luft * 50) : -1, v => { $('luft').hidden = v < 0 || v >= 50; if (v >= 0) $('luft').firstElementChild.style.width = v * 2 + '%'; });
    satt1('sko', s.skott, v => { $('ammoSkott').textContent = v; $('ammo').classList.toggle('tomt', v === 0); }); satt1('kla', s.klamrar * s.mag, v => { $('ammoKlamrar').textContent = v; });
    satt1('gr', s.granater, v => { $('granatAntal').textContent = v; $('granat').classList.toggle('av', v <= 0); });
    satt1('gv', s.granatVald, v => { $('eld').classList.toggle('granatlage', v); $('eld').setAttribute('aria-label', v ? 'Granat: håll in, sving och släpp' : 'Skjut'); $('granat').classList.toggle('pa', v); $('granatText').textContent = v ? 'Gevär' : 'Granat'; });
    satt1('si', s.sikta, v => { $('sikta').classList.toggle('pa', v); }); satt1('an', s.ads > 0.6 && I.andningPa, v => { $('andas').hidden = !v; }); satt1('anh', s.hallerAndan, v => { $('andas').classList.toggle('pa', v); });
    satt1('eld', s.kanSkjuta || s.varfor === 'väntar' || s.granatVald, v => { $('eld').classList.toggle('av', !v); });
    satt1('mi', s.ads > 0.4 || !s.lever, v => { $('mitt').classList.toggle('dold', v); });
    satt1('up', s.uppdrag, v => { $('uppdrag').textContent = v; });
    satt1('zo', s.ads > 0.85 ? s.zoomtext : '', v => { $('zoom').hidden = !v; $('zoom').textContent = v; });
    if (I.visaFps) { satt1('fpsv', true, () => { $('fps').hidden = false; }); satt1('fps', s.fpstext, v => { $('fps').textContent = v; }); } else satt1('fpsv', false, () => { $('fps').hidden = true; });
    satt1('nat', s.nattext || '', v => { const e = $('natrad'); e.hidden = !v; e.textContent = v; e.classList.toggle('liten', /^Nät \S+ ms|^Nät mäts/.test(v)); });                 // nätprov: fördröjning och tappade meddelanden
  }
  // ---- medspelarna: en figur var i rutan uppe till höger (hur de mår), och ett litet märke över var och en i bilden ----
  const kEl = $('kamrater'), figurer = [], marken = [];
  // l = [{ roll: 'skytt' | 'ksp', lever, halsa 0–100, tillbaka: sekunder kvar }], eller null när spelaren är ensam.
  function kamrater(l) {
    satt1('kam', l ? l.map(k => k.roll + (k.lever ? 'l' + Math.ceil(k.halsa / 10) : 't' + Math.ceil(k.tillbaka))).join() : '', v => {
      kEl.hidden = !v; if (!v) return; while (figurer.length < l.length) { const e = document.createElement('span'); e.className = 'kam'; e.innerHTML = '<i class="sym"></i><b></b><i class="kliv"><i></i></i>'; kEl.appendChild(e); figurer.push(e); }
      figurer.forEach((e, i) => { const k = l[i]; e.hidden = !k; if (!k) return; e.classList.toggle('ksp', k.roll === 'ksp'); e.classList.toggle('nere', !k.lever); e.classList.toggle('sarad', k.lever && k.halsa < 45); e.children[1].textContent = k.lever ? '' : Math.ceil(k.tillbaka) || ''; e.children[2].firstElementChild.style.width = (k.lever ? k.halsa : 0) + '%'; });
      const pa = l.filter(k => k.lever).length; kEl.setAttribute('aria-label', `Kamrater: ${pa} av ${l.length} på benen`);
    });
  }
  // l = [{ x, y } på skärmen, eller null för den som inte ska märkas ut]
  function kamratmarken(l) {
    while (marken.length < l.length) { const e = document.createElement('div'); e.className = 'kammarke'; e.setAttribute('aria-hidden', 'true'); hud.insertBefore(e, hud.firstChild); marken.push(e); }
    marken.forEach((e, i) => { const p = l[i]; if (e.hidden !== !p) e.hidden = !p; if (p) e.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`; });
  }
  // ---- meny ----
  const delar = { huvud: $('menyHuvud'), inst: $('menyInst'), hjalp: $('menyHjalp'), gyro: $('menyGyro'), vapen: $('menyVapen'), nat: $('menyNat') };
  // far = vilka vapen som får väljas (null = alla). Den gäller tills en ny lämnas.
  let vapenfar = null; function valtVapen(id, far = vapenfar) { vapenfar = far; $('vapenlista').innerHTML = Object.entries(VAPEN).filter(([k]) => !vapenfar || vapenfar(k)).map(([k, v]) => `<button data-g="vapen:${k}" type="button" class="vapenval${k === id ? ' vald' : ''}" aria-pressed="${k === id}"><b>${v.namn}</b><span>${v.under}</span></button>`).join(''); }
  valtVapen(I.vapen);
  function del(namn) { for (const k in delar) delar[k].hidden = k !== namn; }
  function byggInst() {
    const l = $('instLista'); l.innerHTML = ''; let grupp = '';
    for (const s of SCHEMA) {
      if (s.grupp !== grupp) { grupp = s.grupp; const h = document.createElement('h3'); h.textContent = grupp; l.append(h); }
      const rad = document.createElement('label'); rad.className = 'inst'; const namn = document.createElement('span'); namn.textContent = s.namn; rad.append(namn);
      if (s.typ === 'bool') { const c = document.createElement('input'); c.type = 'checkbox'; c.checked = !!I[s.id]; c.addEventListener('change', () => { satt(s.id, c.checked); vid('installning', s.id); }); rad.append(c); }
      else if (s.typ === 'val') { const v = document.createElement('select'); for (const [varde, text] of s.val) { const op = document.createElement('option'); op.value = varde; op.textContent = text; v.append(op); } v.value = I[s.id]; v.addEventListener('change', () => { satt(s.id, v.value); vid('installning', s.id); }); rad.append(v); }
      else { const ut = document.createElement('output'); ut.textContent = textVarde(s); const r = document.createElement('input'); r.type = 'range'; r.min = s.min; r.max = s.max; r.step = s.steg; r.value = I[s.id]; r.addEventListener('input', () => { satt(s.id, +r.value); ut.textContent = textVarde(s); vid('installning', s.id); }); rad.append(ut, r); }
      l.append(rad);
    }
  }
  $('hjalplista').innerHTML = HJALP.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('');
  meny.addEventListener('click', e => { const b = e.target.closest('button[data-g]'); if (!b) return; const g = b.dataset.g;
    if (g === 'installningar') { byggInst(); del('inst'); } else if (g === 'hjalp') del('hjalp'); else if (g === 'vapen') del('vapen'); else if (g === 'gyro') { del('gyro'); vid('meny:gyro'); } else if (g === 'nat') { del('nat'); vid('meny:nat'); } else if (g === 'tillbaka') del('huvud'); else if (g === 'aterstall') { aterstall(); byggInst(); vid('installning', null); } else vid('meny:' + g); });
  function oppnaMeny(info = {}) { del(delar[info.del] ? info.del : 'huvud'); $('menyBana').textContent = info.omrade === 't' ? 'Till Normandie' : 'Till testbanan'; $('menyfot').textContent = info.fot || ''; meny.hidden = false; }
  function stangMeny() { meny.hidden = true; }
  // ---- gyrokontroll: ett råd överst och en rad per steg, så att man ser var det tar stopp ----
  function gyro(d) {
    const sv = $('gyrosvar'); sv.textContent = d.rad; sv.className = d.pa ? 'ok' : ''; const l = $('gyrolista'); l.textContent = '';
    for (const [namn, varde, lage] of d.rader) { const dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = namn; dd.textContent = varde; if (lage) dd.className = lage; l.append(dt, dd); }
    $('gyrotillstand').hidden = !d.kanTillstand;
    // i appen: vägen till Safari i stället för "Prova gyro igen", som aldrig kan hjälpa där
    const sf = d.safari || null, sl = $('safarilank'); $('gyrosafari').hidden = !sf; $('gyroprova').hidden = !!sf; $('safaristeg').hidden = !sf; sl.hidden = !(sf && sf.visaLank); if (sf && sl.textContent !== sf.lank) sl.textContent = sf.lank;
  }
  // visa kantzonerna en stund (när spelet börjar)
  function visaKanter() { hud.classList.remove('kantvisa'); void hud.offsetWidth; hud.classList.add('kantvisa'); }
  function visa(pa) { hud.hidden = !pa; }
  function fel(text) { const f = $('fel'); f.textContent = text; f.hidden = false; }
  return { visa, besked, valtVapen, uppdatera, kamrater, kamratmarken, ratt, helsikte, malTraff, skada, blixt, oppnaMeny, stangMeny, fel, gyro, visaKanter, get menyOppen() { return !meny.hidden; }, get gyroOppen() { return !meny.hidden && !delar.gyro.hidden; }, get natOppen() { return !meny.hidden && !delar.nat.hidden; }, rensaKikare() { kikTraffar.clear(); kik.hidden = true; } };
}
