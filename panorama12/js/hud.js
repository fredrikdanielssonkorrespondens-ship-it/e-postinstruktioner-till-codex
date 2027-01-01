// Panorama 12 – det som ligger ovanpå spelbilden: knappar, besked, målkikare, rattarnas tryckytor och menyn.
// Regeln är ren spelbild: små knappar, allt annat bakom menyknappen.
import { skapaVapenmeny, FAKTA } from './vapenmeny.js';
import { skapaHjarta } from './livruta.js';
import { KLICKVAG } from './helsikte.js';
import { I, SCHEMA, satt, aterstall, textVarde } from './installningar.js';

const HJALP = [
  ['Dra uppåt', 'Gå framåt. Dra en gång till för att springa.'], ['Kort tryck', 'Sakta ner ett steg. Tryck igen för ännu saktare. Medan du siktar: siktet tas ner.'], ['Håll in', 'Stanna.'], ['Dra neråt', 'Dra neråt för att stanna och igen för att backa. När du backar gör du tvärtom. Dra uppåt för att stanna och igen för att gå framåt.'],
  ['Dra åt sidan', 'Vrid kroppen. Drar du snabbt vrider du dig mer: nästan helt om när du står still, bara lite när du springer. För samma finger uppåt eller neråt för att titta upp eller ner.'], ['Håll vid kanten', 'Sidsteg. Håll fingret längst ut till vänster eller höger. Du går åt sidan tills du släpper. Tryck två gånger och håll för att gå snabbare.'], ['Stopp', 'Knappen nere till vänster stannar dig direkt.'],
  ['Vrid telefonen', 'Tittar och siktar. Du går alltid åt det håll du tittar, och fingret vrider dig också. Går du till en flagga på kartan kan du titta fritt på vägen. Utan gyro siktar du med fingret till höger om mitten.'], ['Stå, knä, ligg', 'De tre figurerna nere till vänster. Den gula är vald. Tryck på en annan för att byta ställning. Tryck på den gula för att gå fortare: ett steg för varje tryck, och efter den snabbaste börjar det om. Farten står i knappen.'], ['Dra i knappen', 'Håll in en av de tre figurerna och dra. Åt sidan = rakt åt sidan, fortare ju längre du drar. Uppåt = sakta framåt, neråt = sakta bakåt, snett = båda. Släpp = stanna.'], ['Uppdragen', 'Gula rutor på kartan. Kulsprutan vid kyrkan, ammunitionen på gården (granat eller fyra skott) och fienderna på gården. Ordningen väljer du själv.'],
  ['Sikta', 'Tryck på siktesknappen eller på geväret. Har det kikarsikte kommer du rakt in i kikaren. Där står du helt stilla, och fingret siktar var du än sätter ner det. Stora knappen skjuter, och siffran på den är skotten som är kvar.'], ['Zoomvredet', 'Dra reglaget till vänster om kikaren uppåt för att zooma in, neråt för att zooma ut.'], ['Ta ner kikaren', 'Ett kort tryck var som helst på skärmen tar ner siktet.'], ['Byt vapen', 'Tryck på knappen med vapnet nere till vänster. Där ligger alla vapen på hyllor med data under. Tryck på det du vill ha. Med kulspruta och kulsprutepistol håller du in skjutknappen.'], ['Ladda om', 'Tomt magasin? Du laddar om automatiskt. Ladda tidigare med ett tryck på ammunitionen uppe till höger.'], ['Kartan', 'Den ljusblå pilen är du, de mörkblå är dina kamrater. Rött är fiender som någon av er ser. När ingen ser fienden längre visar en pil åt vilket håll han försvann, och märket tonar bort på sju sekunder. Ett litet kors är någon som har fallit. Tryck på kartan för att göra den stor och ge order. Dra i listen under den lilla kartan för att göra den längre eller kortare. De runda symbolerna i kanten visar åt vilket håll du ser havet, staden, bergen eller kyrkspiran.'],
  ['Byt soldat', 'Tryck på en kamrat på den stora kartan, och sedan på rutan med den vanliga vyn: då spelar du som den soldaten. Ser en kamrat en fiende som du inte ser kommer en fråga om du vill byta.'], ['Hälsa och ork', 'Rutan uppe till höger. Hjärtat visar hälsan: det töms när du blir träffad och slår fortare när du är trött eller skadad. Siffran är orken du har kvar. Orken tar slut när du springer och kommer tillbaka när du vilar. Trött skytt skakar mer.'], ['Håll andan', 'Tryck när du siktar. Siktet blir mycket lugnare i tio sekunder, och helt stilla när du ligger eller har stöd. Tryck igen för att andas ut.'],
  ['Stöd', 'Stående skakar siktet lite, på knä mindre och liggande inte alls. Med geväret mot en mur blir det stadigare. Kulsprutan skakar mycket om du står.'], ['Vid en mur', 'Du stannar själv när du kommer fram. Huka dig, så är du gömd. Lyft telefonen rakt upp: först ser bara ögonen över, lite till och hela huvudet sticker upp. Sänk den rakt ner för att gömma dig. Tryck på Sikta för att lägga vapnet på muren. Då är höjden låst tills du drar ner telefonen.'], ['Granat', 'Tryck på Granat. Håll in den nya granatknappen, svinga telefonens överkant bakåt och framåt och släpp. Ta ut svängen bakåt och öka farten framåt för längre kast. Lutningen styr höjden när du släpper. Tryck på Granat igen för att ångra. Utan gyro håller du in och siktar med bågen.'], ['Nollställ gyro', 'Överst, till höger om kartan. Håll telefonen som du vill ha den och tryck. Står du still vänds kroppen dit du tittar. Är gyrot av sätts det på med samma knapp.'], ['Gyrokontroll', 'I menyn. Visar varför gyrot fungerar eller inte, låter dig prova igen och ändra känsligheten.'],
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
  tryck('eld', () => vid('eld-ner'), (e, avbrot) => vid(e.type === 'pointercancel' ? 'eld-avbrot' : 'eld-upp', avbrot)); tryck('sikta', () => vid('sikta')); tryck('ladda', () => vid('ladda')); tryck('stopp', () => vid('stopp'));
  tryck('angra', () => vid('karta-angra')); tryck('granat', () => vid('granat')); tryck('andas', () => vid('andas', true), () => vid('andas', false));
  tryck('menyknapp', () => {}, (e, avbrot) => { if (!avbrot) vid('meny'); }); tryck('kartyta', () => vid('karta')); tryck('ammo', () => {}, (e, avbrot) => { if (!avbrot) vid('ladda'); });
  tryck('gor', () => {}, (e, avbrot) => { if (!avbrot) vid('gor'); });
  tryck('vapenknapp', () => {}, (e, avbrot) => { if (!avbrot) vid('vapenval'); });
  // ---- zoomratten: dra uppåt = zooma in, neråt = zooma ut ----
  { const el = $('rattZoom'); let d = null;
    el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { el.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } d = { id: e.pointerId, y: e.clientY, klick: 0 }; });
    el.addEventListener('pointermove', e => { e.stopPropagation(); if (!d || d.id !== e.pointerId) return; const n = Math.trunc((d.y - e.clientY) / (document.body.classList.contains('helsikte') ? KLICKVAG : 7)); if (n !== d.klick) { vid('zoom', n - d.klick); d.klick = n; } });
    const slut = e => { e.stopPropagation(); if (d && d.id === e.pointerId) d = null; }; el.addEventListener('pointerup', slut); el.addEventListener('pointercancel', slut); }
  let rattSyns = false, iHel = false;
  function ratt(p) { const el = $('rattZoom'); rattSyns = p.syns; satt1('rs', p.syns, v => { if (!iHel) el.hidden = !v; }); if (p.syns && !iHel) el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`; }
  // Helt kikarsikte: kikaren, zoomvredet och den stora skjutknappen ritas av js/helsikte.js. Här läggs de osynliga tryckytorna på samma ställen, med siffrorna intill.
  //   m = helmatt(...): var allt sitter. zoom = förstoringen. skott = så många som är kvar i magasinet (står på skjutknappen).
  function helsikte(pa, m, zoom, skott) {
    const el = $('rattZoom'), b = document.body; iHel = pa; satt1('ht', pa && skott <= 0, v => { b.classList.toggle('tomt', v); }); satt1('hs', pa, v => { b.classList.toggle('helsikte', v); if (!v) { el.hidden = !rattSyns; $('eld').removeAttribute('data-skott'); forra.hk = undefined; } });
    if (!pa) return;
    satt1('hm', [m.x, m.y, m.R, m.ytter, m.eld.d, m.eld.hoger, m.eld.botten].map(Math.round).join(), () => { for (const [k, v] of [['x', m.x], ['y', m.y], ['r', m.R], ['ytter', m.ytter], ['eld', m.eld.d], ['eldh', m.eld.hoger], ['eldb', m.eld.botten]]) b.style.setProperty('--hs-' + k, v.toFixed(1) + 'px'); });
    el.hidden = false; el.style.transform = `translate(${m.vred.x.toFixed(0)}px, ${m.vred.y.toFixed(0)}px)`;
    satt1('hz', zoom, v => { el.dataset.zoom = v.toFixed(1).replace('.', ',') + '×'; }); satt1('hk', skott, v => { $('eld').dataset.skott = Math.max(0, v); });
  }
  // ---- besked ----
  let beskedT = 0; const bEl = $('besked');
  function besked(text, tid = 2.4) { bEl.textContent = text; bEl.classList.add('syns'); document.body.classList.add('harbesked'); beskedT = tid; laggBesked(); }      // mäts om strax: precis vid start har rutorna till höger inte fått alla sina rader än
  function rensaBesked(om) { if (bEl.textContent !== om) return; beskedT = 0; bEl.classList.remove('syns'); document.body.classList.remove('harbesked'); }      // tar bort ett besked som inte längre gäller, om det är det som står där
  // Beskeden står på en smal rad allra överst (stil.css), aldrig mitt i bilden. En lång mening får mindre text, så att den ryms.
  function laggBesked() {
    bEl.style.fontSize = ''; const b = bEl.scrollWidth, plats = bEl.clientWidth; if (b > plats && plats > 0) bEl.style.fontSize = Math.max(8.5, Math.floor(12 * plats / b * 10) / 10) + 'px';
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
  // ---- träffmärket: fyra korta streck i mitten när den egna kulan tog i någon. Rött = han föll, gult = huvudet ----
  const tmEl = $('traffmark'); let tmT = 0;
  function traff(sort, kikare = false) { tmT = (sort === 'falld' ? 0.75 : 0.42) * (kikare ? 1.6 : 1); tmEl.hidden = true; void tmEl.offsetWidth; tmEl.className = sort; tmEl.hidden = false; }      // göms först, så att märket hoppar fram på nytt vid varje träff
  const ksEl = $('kamratsikte'); function kamratsikte(namn) { satt1('ks', namn || '', v => { ksEl.hidden = !v; ksEl.textContent = v; }); }
  // ---- skada och blixt ----
  let skadaK = 0, blixtK = 0; const skadaEl = $('skada'), blixtEl = $('blixt');
  function skada(k) { skadaK = Math.max(skadaK, k); } function blixt(k) { blixtK = Math.max(blixtK, k); }
  const hjarta = skapaHjarta($('hjarta'));
  // ---- ställningen: stora siffror uppe till höger. p = { jag, mot } i spel för två, { kvar, antal } mot datorn, eller null ----
  const pEl = $('poang'), [pJagT, pJag, pMot, pMotT] = ['small.jag', 'b.jag', 'b.mot', 'small.mot'].map(v => pEl.querySelector(v)); let pTimer = 0;
  function visaPoang(p) {
    const tva = !!p && p.jag !== undefined; satt1('po', !p ? '' : tva ? `Du ${p.jag} – ${p.mot} Motspelaren` : `Fiender kvar ${p.kvar} av ${p.antal}`, v => {
      const blinka = !pEl.hidden && !!v; pEl.hidden = !v; if (!v) return; pEl.setAttribute('aria-label', v); pEl.classList.toggle('ensam', !tva);
      pJagT.textContent = tva ? 'Du' : ''; pJag.textContent = tva ? p.jag : p.kvar; pMot.textContent = tva ? p.mot : ''; pMotT.textContent = tva ? '' : `/${p.antal}`;
      if (blinka) { pEl.classList.add('nytt'); clearTimeout(pTimer); pTimer = setTimeout(() => pEl.classList.remove('nytt'), 900); } });
  }
  function uppdatera(dt, s) {
    hjarta.uppdatera(dt, s);
    if (beskedT > 0) { beskedT -= dt; if (beskedT <= 0) { bEl.classList.remove('syns'); document.body.classList.remove('harbesked'); } }
    if (tmT > 0) { tmT -= dt; if (tmT <= 0) tmEl.hidden = true; }
    if (kikT > 0) { kikT -= dt; if (kikT <= 0) kik.hidden = true; }
    skadaK = Math.max(s.halsa < 45 ? (45 - s.halsa) / 90 : 0, skadaK - dt * 1.2); satt1('sk', Math.round(skadaK * 40), v => { skadaEl.style.opacity = (v / 40).toFixed(3); });
    blixtK = Math.max(0, blixtK - dt * 3.5); satt1('bl', Math.round(blixtK * 40), v => { blixtEl.style.opacity = (v / 40).toFixed(3); });
    satt1('st', s.stallning, v => { for (const st of ['sta', 'kna', 'ligg']) { $(st).classList.toggle('pa', st === v); $(st).setAttribute('aria-pressed', st === v); } });
    satt1('ork', s.ork + '|' + !!s.orkSlut + '|' + s.sprang, () => { const el = $('ork'), v = s.ork; if (v === undefined) { el.hidden = true; return; } el.hidden = false; $('lageOrk').textContent = `${v} %`; $('orkBalk').style.width = v + '%';
      el.className = s.orkSlut ? 'slut' : v <= 30 ? 'lag' : v <= 55 ? 'mellan' : ''; el.setAttribute('aria-label', s.orkSlut ? 'Orken är slut, vila lite' : `Du orkar springa i ${s.sprang} sekunder till`); }); satt1('kv', s.sida < 0, v => { $('kantV').classList.toggle('pa', v); }); satt1('kh', s.sida > 0, v => { $('kantH').classList.toggle('pa', v); }); satt1('gomd', +s.gomd || 0, v => { const e = $('gomd'); if (e) { e.hidden = !v; e.textContent = v === 1 ? 'Halvgömd' : 'Gömd'; e.classList.toggle('halv', v === 1); } }); satt1('stod', s.stod, v => { $('stod').hidden = !v; }); satt1('horn', !!s.horn, v => { const e = $('horn'); if (e) e.hidden = !v; });
    // Luften syns i själva knappen: en ring som töms, och sekunderna som är kvar
    satt1('lu', s.ads > 0.5 ? Math.round(s.luft * 100) : -1, v => { if (v >= 0) $('andas').style.setProperty('--luft', v / 100); }); satt1('lut', s.hallerAndan ? Math.ceil(s.luft * I.hallAndanTid - 1e-6) + ' s' : s.luft <= 0.2 ? 'Hämta andan' : 'Håll andan', v => { $('andasText').textContent = v; $('andas').classList.toggle('slut', v === 'Hämta andan'); });
    satt1('sko', s.skott, v => { $('ammoSkott').textContent = v; $('ammo').classList.toggle('tomt', v === 0); }); satt1('kla', s.klamrar * s.mag, v => { $('ammoKlamrar').textContent = v; });
    satt1('gr', s.granater, v => { $('granatAntal').textContent = v; $('granat').classList.toggle('av', v <= 0); });
    satt1('gv', s.granatVald, v => { $('eld').classList.toggle('granatlage', v); $('eld').setAttribute('aria-label', v ? 'Granat. Håll, svinga, släpp.' : 'Skjut'); $('granat').classList.toggle('pa', v); $('granatText').textContent = v ? 'Ångra' : 'Granat'; });
    satt1('si', s.sikta, v => { $('sikta').classList.toggle('pa', v); }); satt1('an', s.ads > 0.6 && I.andningPa && (!s.hel || s.hallerAndan || s.oro > (forra.an ? 0.04 : 0.1)), v => { $('andas').hidden = !v; }); satt1('anh', s.hallerAndan, v => { $('andas').classList.toggle('pa', v); });
    satt1('eld', s.kanSkjuta || s.varfor === 'väntar' || s.granatVald, v => { $('eld').classList.toggle('av', !v); });
    satt1('mi', s.ads > 0.4 || !s.lever, v => { $('mitt').classList.toggle('dold', v); }); satt1('hk', Math.round(s.glapp || 30), v => { $('mitt').style.setProperty('--hk', v + 'px'); });
    satt1('up', s.uppdrag, v => { $('uppdrag').textContent = v; $('uppdrag').classList.toggle('viktig', /^(Väntar|Skyddad)/.test(v)); }); visaPoang(s.poang);
    satt1('zo', s.ads > 0.85 ? s.zoomtext : '', v => { $('zoom').hidden = !v; $('zoom').textContent = v; });
    if (I.visaFps) { satt1('fpsv', true, () => { $('fps').hidden = false; }); satt1('fps', s.fpstext, v => { $('fps').textContent = v; }); } else satt1('fpsv', false, () => { $('fps').hidden = true; });
    satt1('nat', s.nattext || '', v => { const e = $('natrad'); e.hidden = !v; e.textContent = v; e.classList.toggle('liten', /^Nät \S+ ms|^Nät mäts/.test(v)); });                 // nätprov: fördröjning och tappade meddelanden
  }
  // ---- en granat nära: en granat med en pil åt det håll den ligger, så att man märker den utan att någon ropar ----
  // l = { vinkel: grader medsols från blicken, avstand: m, kvar: sekunder }, eller null.
  const gn = $('granatnara');
  function granatnara(l) {
    satt1('gna', !!l, v => { gn.hidden = !v; }); if (!l) return;
    satt1('gnv', Math.round(l.vinkel), v => { gn.style.setProperty('--v', v + 'deg'); }); satt1('gnm', Math.max(1, Math.round(l.avstand)), v => { gn.lastElementChild.textContent = v + ' m'; });
  }
  const angraEl = $('angra'); function angra(v) { satt1('ang', !!v, p => { angraEl.hidden = !p; }); }
  // ---- medspelarna: ett litet märke över var och en i bilden. Hur de mår syns på kartan (js/kartlage.js) ----
  const marken = [];
  // l = [{ x, y } på skärmen, eller null för den som inte ska märkas ut]
  function kamratmarken(l) {
    while (marken.length < l.length) { const e = document.createElement('div'); e.className = 'kammarke'; e.setAttribute('aria-hidden', 'true'); hud.insertBefore(e, hud.firstChild); marken.push(e); }
    marken.forEach((e, i) => { const p = l[i]; if (e.hidden !== !p) e.hidden = !p; if (p) e.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`; });
  }
  // ---- meny ----
  const delar = { huvud: $('menyHuvud'), inst: $('menyInst'), styr: $('menyStyr'), hjalp: $('menyHjalp'), gyro: $('menyGyro'), vapen: $('menyVapen'), nat: $('menyNat'), avsluta: $('menyAvsluta'), musik: $('menyMusik') };
  // Vapenmenyn (vapenmeny.js). Bilderna ligger i det låsta paketet, så menyn byggs först när laddaren finns: hud.bilder(laddare.adress).
  let vapenmeny = null, valt = I.vapen;
  // Knappen för allt speciellt (js/handling.js): h = { text, bild } eller null
  let gorNu = ''; function handling(h) { const n = h ? h.text : ''; if (n === gorNu) return; gorNu = n; const k = $('gor'); k.hidden = !h; if (h) { k.dataset.bild = h.bild || 'hand'; k.classList.toggle('lugn', !!h.svag); k.setAttribute('aria-label', h.text); $('gorText').textContent = h.text; } }
  function valtVapen(id) { valt = id; if (!vapenmeny || !FAKTA[id]) return; vapenmeny.vald(id); $('vapenknapp').innerHTML = `<span class="vram">${vapenmeny.mask(id)}</span><small>${FAKTA[id].kort}</small>`; $('sikta').classList.toggle('oppet', !FAKTA[id].zoom); }
  // Texten på menyns knapp medan ett vapen hämtas, eller när det inte gick (se valjVapen i huvud.js).
  function vapenStatus(id, text) { if (vapenmeny) vapenmeny.status(id, text); }
  function bilder(adress) { if (vapenmeny) return; vapenmeny = skapaVapenmeny($('vapenlista'), adress); for (const [k, f] of [['--bGranat', 'granat'], ['--bSikte', 'sikte']]) document.documentElement.style.setProperty(k, `url("${adress('texturer/vapenmeny/' + f + '.webp')}")`); valtVapen(valt); }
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
  let menyTid = 0;                       // trycket som öppnade menyn får inte också träffa en knapp i den
  meny.addEventListener('click', e => { const b = e.target.closest('button[data-g]'); if (!b || performance.now() - menyTid < 350) return; const g = b.dataset.g;
    if (g === 'installningar') { byggInst(); del('inst'); } else if (g === 'styrning') { del('styr'); vid('meny:styr'); } else if (g === 'hjalp') del('hjalp'); else if (g === 'vapen') { if (vapenmeny) vapenmeny.oppna(); del('vapen'); if (vapenmeny) vapenmeny.visaVald(); } else if (g === 'gyro') { del('gyro'); vid('meny:gyro'); } else if (g === 'nat') { del('nat'); vid('meny:nat'); } else if (g === 'avsluta') { del('avsluta'); vid('meny:avsluta'); } else if (g === 'musik') { del('musik'); vid('meny:musik'); } else if (g === 'tillbaka') del('huvud'); else if (g === 'aterstall') { aterstall(); byggInst(); vid('installning', null); } else vid('meny:' + g); });
  function oppnaMeny(info = {}) { menyTid = performance.now(); if (info.del === 'vapen' && vapenmeny) vapenmeny.oppna(); del(delar[info.del] ? info.del : 'huvud'); $('menyBana').textContent = info.omrade === 't' ? 'Till Normandie' : 'Till testbanan'; $('menyfot').textContent = info.fot || ''; meny.hidden = false; if (info.del === 'vapen' && vapenmeny) vapenmeny.visaVald(); }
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
  return { visa, traff, kamratsikte, besked, rensaBesked, handling, valtVapen, vapenStatus, bilder, uppdatera, granatnara, angra, kamratmarken, ratt, helsikte, malTraff, skada, blixt, oppnaMeny, stangMeny, fel, gyro, visaKanter, get ledigt() { return beskedT <= 0; }, get menyOppen() { return !meny.hidden; }, get gyroOppen() { return !meny.hidden && !delar.gyro.hidden; }, get natOppen() { return !meny.hidden && !delar.nat.hidden; }, get vapenOppen() { return !meny.hidden && !delar.vapen.hidden; }, rensaKikare() { kikTraffar.clear(); kik.hidden = true; } };
}
