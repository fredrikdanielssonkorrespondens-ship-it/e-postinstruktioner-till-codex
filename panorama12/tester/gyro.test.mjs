// Prov av gyrot utan telefon. Körs med: node tester/gyro.test.mjs
// Del 1: frågan om lov (gyrolov.js) i alla lägen den kan hamna i – vanlig sida, Claude-sida i webbläsare, Claude-appen.
// Del 2: att siktet följer telefonen grad för grad (blick.js), med vinklar räknade så som en telefon lämnar dem.
// Proven visar att koden gör rätt med de svar den får. De visar inte hur en riktig iPhone svarar.
import * as THREE from '../js/vendor/three.module.js';
import { skapaGyrolov } from '../js/gyrolov.js';
import { skapaBlick } from '../js/blick.js';
import { I } from '../js/installningar.js';

let fel = 0, antal = 0; const ok = (v, text) => { antal++; if (!v) { fel++; console.log('FEL:', text); } };
const SAFARI = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
const APPVISARE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148';
const ANDROID = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36';

// En låtsasmiljö: claude = Claude-sida, vard = vad besökaren redan svarat Claude-sidan (null = går inte att fråga),
// begar = vad besökaren svarar när Claude-sidan frågar, telefon = vad iPhone svarar på sin fråga (utelämnad = frågar inte).
function miljo({ claude = false, vard = 'prompt', begar, telefon, ua = SAFARI, saker = true, api = true, trogVard = false, pekpunkter = 5 } = {}) {
  let t = 0, tillstand = vard; const anrop = { telefon: 0, begar: 0, lyssna: 0, hantera: 0 };
  const g = { isSecureContext: saker, navigator: { userAgent: ua, maxTouchPoints: pekpunkter } };
  if (api) { g.DeviceOrientationEvent = function () {}; if (telefon) g.DeviceOrientationEvent.requestPermission = () => { anrop.telefon++; return telefon === 'kast' ? Promise.reject(new Error('nej')) : Promise.resolve(telefon); }; }
  const namnrymd = { state: async () => tillstand, request: async () => { anrop.begar++; if (begar) tillstand = begar; return { motion: tillstand }; }, manage: async () => { anrop.hantera++; } };
  if (claude) g.claude = { use: n => trogVard ? new Promise(() => {}) : Promise.resolve(n === 'permissions' && vard !== null ? namnrymd : null) };
  const lov = skapaGyrolov({ global: g, nu: () => t, vanta: async ms => { t += ms; } });
  const lyssna = rorelser => () => { anrop.lyssna++; if (rorelser) for (let i = 0; i < 5; i++) lov.handelse({ alpha: 10, beta: 20, gamma: 30 }); };
  return { lov, anrop, lyssna };
}

// ---------- del 1: frågan om lov ----------
{ // vanlig sida, iPhone säger ja, rörelser kommer
  const m = miljo({ telefon: 'granted' }); await m.lov.forbered(); const l = m.lov.fraga(m.lyssna(true));
  ok(m.anrop.telefon === 1, 'iPhone ska frågas direkt i trycket, innan något väntas in'); ok(await l === 'ja', 'vanlig sida + tillåtet = ja'); ok(m.lov.L.telefon === 'granted' && m.lov.L.sida === 'vanlig', 'läget efter ja'); ok(m.lov.flodar(), 'rörelserna räknas');
}
{ const m = miljo({ telefon: 'denied' }); await m.lov.forbered(); ok(await m.lov.fraga(m.lyssna(false)) === 'telefon-nej', 'vanlig sida + iPhone säger nej'); }
{ const m = miljo({ telefon: 'kast' }); await m.lov.forbered(); ok(await m.lov.fraga(m.lyssna(false)) === 'tyst' && m.lov.L.telefon === 'fel', 'frågan gick inte att ställa'); }
{ const m = miljo({ ua: ANDROID }); await m.lov.forbered(); ok(await m.lov.fraga(m.lyssna(true)) === 'ja' && m.lov.L.telefon === 'behovs-inte', 'Android frågar inte, rörelserna kommer ändå'); }
{ const m = miljo({ ua: 'Mozilla/5.0 (Macintosh)', pekpunkter: 0 }); await m.lov.forbered(); ok(await m.lov.fraga(m.lyssna(false)) === 'tyst', 'dator: gyro finns i webbläsaren men inga rörelser kommer'); }
{ const m = miljo({ api: false }); await m.lov.forbered(); ok(await m.lov.fraga(m.lyssna(false)) === 'saknas', 'webbläsare helt utan gyro'); }
{ const m = miljo({ telefon: 'granted', saker: false }); await m.lov.forbered(); ok(await m.lov.fraga(m.lyssna(true)) === 'osaker' && m.anrop.telefon === 0, 'utan https frågas ingenting'); }
{ // Claude-sida i webbläsare, första besöket: Claude-sidan ska fråga, inte telefonen. Ja = sidan laddas om.
  const m = miljo({ claude: true, vard: 'prompt', begar: 'granted', telefon: 'granted' }); const L = await m.lov.forbered(); ok(L.sida === 'claude' && L.vard === 'prompt', 'förberedelsen läser Claude-sidans läge');
  ok(await m.lov.fraga(m.lyssna(true)) === 'laddar-om', 'Claude-sida: ja på första frågan = sidan laddas om'); ok(m.anrop.begar === 1 && m.anrop.telefon === 0 && m.anrop.lyssna === 0, 'bara Claude-sidan frågas i det läget: ' + JSON.stringify(m.anrop));
}
{ const m = miljo({ claude: true, vard: 'prompt', begar: 'denied', telefon: 'granted' }); await m.lov.forbered(); ok(await m.lov.fraga(m.lyssna(true)) === 'vard-nej', 'Claude-sida: nej på första frågan'); }
{ const m = miljo({ claude: true, vard: 'prompt', telefon: 'granted' }); await m.lov.forbered(); ok(await m.lov.fraga(m.lyssna(true)) === 'vard-vantar', 'Claude-sida: rutan stängdes utan svar'); }
{ // Claude-sida efter omladdningen: nu ska telefonen frågas, och Claude-sidan lämnas i fred
  const m = miljo({ claude: true, vard: 'granted', telefon: 'granted' }); await m.lov.forbered(); const l = m.lov.fraga(m.lyssna(true));
  ok(m.anrop.telefon === 1, 'Claude-sida med lov: iPhone frågas direkt i trycket'); ok(await l === 'ja' && m.anrop.begar === 0, 'Claude-sida med lov + iPhone ja = ja');
}
{ const m = miljo({ claude: true, vard: 'granted', telefon: 'denied' }); await m.lov.forbered(); ok(await m.lov.fraga(m.lyssna(false)) === 'telefon-nej', 'Claude-sida med lov men iPhone säger nej'); }
{ // Claude-appen: ingenting ska frågas, och beskedet ska säga Safari
  const m = miljo({ claude: true, vard: 'unavailable', telefon: 'granted', ua: APPVISARE }); await m.lov.forbered(); ok(await m.lov.fraga(m.lyssna(true)) === 'app', 'Claude-appen ger beskedet app');
  ok(m.anrop.telefon === 0 && m.anrop.begar === 0 && m.anrop.lyssna === 0, 'i appen frågas ingenting'); ok(/Safari/.test(m.lov.text()) && /Safari/.test(m.lov.rad()), 'beskedet nämner Safari'); ok(m.lov.L.visare === 'inbyggd visare i en app', 'visaren känns igen: ' + m.lov.L.visare); ok(!m.lov.kanOppnaTillstand(), 'i appen visas ingen knapp för tillstånd');
}
{ // samma läge i en vanlig webbläsare eller på en dator: då påstås inte att det är appen
  const a = miljo({ claude: true, vard: 'unavailable', telefon: 'granted', ua: SAFARI }); await a.lov.forbered(); ok(await a.lov.fraga(a.lyssna(true)) === 'stangt' && a.anrop.telefon === 0, 'Safari där Claude-sidan inte släpper fram rörelser = stangt'); ok(/Safari/.test(a.lov.forhand()) && !/visas inne i/.test(a.lov.forhand()), 'startraden i Safari påstår inte att det är appen');
  const b = miljo({ claude: true, vard: 'unavailable', ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/126 Safari/537.36', pekpunkter: 0 }); await b.lov.forbered(); ok(await b.lov.fraga(b.lyssna(false)) === 'dator' && /musen/.test(b.lov.text()) && /musen/.test(b.lov.forhand()), 'dator: sikta med musen');
  const c = miljo({ claude: true, vard: 'unavailable', ua: APPVISARE }); await c.lov.forbered(); ok(/Claude-appen/.test(c.lov.forhand()) && /Safari/.test(c.lov.forhand()), 'startraden i appen säger Safari');
  const d = miljo({ claude: true, vard: 'prompt' }); await d.lov.forbered(); ok(/två frågor/.test(d.lov.forhand()), 'startraden första gången i Safari'); const e = miljo({}); await e.lov.forbered(); ok(e.lov.forhand() === '', 'vanlig sida: ingen särskild startrad');
}
{ // tidigare nej hos Claude-sidan: frågan ställs om, och rutan med tillstånd går att öppna
  const m = miljo({ claude: true, vard: 'denied', telefon: 'granted' }); await m.lov.forbered(); ok(await m.lov.fraga(m.lyssna(true)) === 'vard-nej' && m.anrop.begar === 1, 'tidigare nej ligger kvar');
  ok(m.lov.kanOppnaTillstand() && await m.lov.oppnaTillstand() && m.anrop.hantera === 1, 'rutan med tillstånd går att öppna');
}
{ // Claude-sida där läget inte går att läsa, och telefonens fråga besvaras med nej (så svarar sidan själv innan lov finns)
  const a = miljo({ claude: true, vard: null, telefon: 'denied', ua: APPVISARE }); await a.lov.forbered(); ok(await a.lov.fraga(a.lyssna(false)) === 'app', 'okänt läge i en app-visare = app');
  const b = miljo({ claude: true, vard: null, telefon: 'denied', ua: SAFARI }); await b.lov.forbered(); ok(await b.lov.fraga(b.lyssna(false)) === 'okant-nej', 'okänt läge i Safari = båda råden');
}
{ // trycket kommer innan sidan hunnit ta reda på läget: frågan ställs ändå, och svaret väntar inte för evigt
  const m = miljo({ claude: true, telefon: 'denied', trogVard: true }); m.lov.forbered(); const kod = await m.lov.fraga(m.lyssna(false)); ok(m.anrop.telefon === 1 && kod === 'okant-nej', 'trög Claude-sida: ' + kod);
}
{ // sidan är upptagen när svaret kommer (spelet byggs): rörelserna dröjer, men frågan ger inte upp för tidigt
  const trog = skapaGyrolov({ global: { isSecureContext: true, navigator: { userAgent: SAFARI }, DeviceOrientationEvent: Object.assign(function () {}, { requestPermission: async () => 'granted' }) }, nu: () => 0, vanta: () => new Promise(r => setTimeout(r, 2)) });
  let n = 0; const l = trog.fraga(() => { const id = setInterval(() => { if (++n === 12) { clearInterval(id); for (let i = 0; i < 5; i++) trog.handelse({ alpha: 1, beta: 2, gamma: 3 }); } }, 2); }); ok(await l === 'ja', 'rörelser som dröjer medan klockan står still räknas ändå');
}
{ // ett nej som följs av rörelser är inget nej: då fungerar gyrot
  const m = miljo({ ua: ANDROID }); await m.lov.forbered(); ok(await m.lov.fraga(m.lyssna(false)) === 'tyst', 'först tyst'); for (let i = 0; i < 4; i++) m.lov.handelse({ alpha: 1, beta: 2, gamma: 3 }); ok(m.lov.L.kod === 'ja' && /fungerar/.test(m.lov.rad()), 'rörelser efteråt ändrar beskedet till ja');
}
{ // två tryck i rad ger en fråga, inte två
  const m = miljo({ telefon: 'granted' }); await m.lov.forbered(); const a = m.lov.fraga(m.lyssna(true)), b = m.lov.fraga(m.lyssna(true)); ok(a === b && m.anrop.telefon === 1, 'en fråga åt gången'); await a;
  const c = m.lov.fraga(m.lyssna(true)); ok(c !== a && m.anrop.telefon === 2, 'efter svaret går det att fråga igen'); await c;
}
{ // raderna i gyrokontrollen
  const m = miljo({ claude: true, vard: 'granted', telefon: 'granted' }); await m.lov.forbered(); await m.lov.fraga(m.lyssna(true)); const r = m.lov.rader(), namn = r.map(x => x[0]);
  ok(['Sidan visas', 'Webbläsare', 'Claude-sidans lov', 'Telefonens lov', 'Rörelser mottagna', 'Senaste värden'].every(n => namn.includes(n)), 'raderna finns: ' + namn.join(', '));
  ok(r.find(x => x[0] === 'Claude-sidans lov')[2] === 'ok' && r.find(x => x[0] === 'Rörelser mottagna')[2] === 'ok' && r.find(x => x[0] === 'Webbläsare')[1] === 'Safari', 'raderna visar rätt läge');
  for (const kod of ['ej-provat', 'vantar', 'ja', 'app', 'stangt', 'dator', 'laddar-om', 'vard-nej', 'vard-vantar', 'telefon-nej', 'okant-nej', 'osaker', 'saknas', 'tyst']) ok(m.lov.text(kod).length > 8 && m.lov.rad(kod).length > 8 && m.lov.text(kod).length <= 62, 'besked finns och får plats: ' + kod);
}

// ---------- del 2: siktet följer telefonen ----------
// Räknar ut vilka vinklar (alpha, beta, gamma) en telefon lämnar när man tittar genom den åt ett visst håll.
const D = Math.PI / 180, q1 = new THREE.Quaternion(-Math.SQRT1_2, 0, 0, Math.SQRT1_2), zee = new THREE.Vector3(0, 0, 1);
function fran(alpha, beta, gamma, skarm) { return new THREE.Quaternion().setFromEuler(new THREE.Euler(beta * D, alpha * D, -gamma * D, 'YXZ')).multiply(q1).multiply(new THREE.Quaternion().setFromAxisAngle(zee, -skarm * D)); }
function telefonvinklar(yaw, pitch, roll, skarm) {
  // spelets regel: fram = (sin yaw, 0, -cos yaw). En kamera i three.js vrids åt andra hållet, därav minustecknet.
  const qc = new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch * D, -yaw * D, roll * D, 'YXZ'));
  const qd = qc.clone().multiply(new THREE.Quaternion().setFromAxisAngle(zee, -skarm * D).invert()).multiply(q1.clone().invert());
  const e = new THREE.Euler().setFromQuaternion(qd, 'YXZ'); let a = e.y / D, b = e.x / D, g = -e.z / D;
  if (g >= 90 || g < -90) { a += 180; b = 180 - b; g += g >= 90 ? -180 : 180; }          // telefoner håller gamma inom ±90° och vänder i stället på de andra två
  a = ((a % 360) + 360) % 360; if (b >= 180) b -= 360; if (b < -180) b += 360;
  return { alpha: a, beta: b, gamma: g, qc };
}
globalThis.screen = { orientation: { angle: 90 } };
{ // kontroll av provets egen räkning: vinklarna ska ge tillbaka samma riktning, och gamma ska ligga inom ±90°
  let storst = 0, utanfor = 0;
  for (const skarm of [0, 90, 270]) for (let yaw = -180; yaw <= 180; yaw += 15) for (let pitch = -60; pitch <= 60; pitch += 20) for (const roll of [-12, 0, 12]) { const v = telefonvinklar(yaw, pitch, roll, skarm); storst = Math.max(storst, 1 - Math.abs(fran(v.alpha, v.beta, v.gamma, skarm).dot(v.qc))); if (v.gamma < -90 || v.gamma >= 90 || v.beta < -180 || v.beta >= 180) utanfor++; }
  ok(storst < 1e-9 && utanfor === 0, 'provets vinklar stämmer: ' + storst + ' / ' + utanfor);
}
for (const skarm of [90, 270, 0]) {
  globalThis.screen.orientation.angle = skarm; const blick = skapaBlick(THREE), B = blick.B;
  const mata = (yaw, pitch, roll = 0) => { const v = telefonvinklar(yaw, pitch, roll, skarm); blick.vidProv(v); B.gyro = true; blick.uppdatera(0.016); };
  const lage = skarm === 0 ? 'stående' : 'på bredden (' + skarm + '°)';
  mata(0, 0); mata(0, 0);
  let storstYaw = 0, storstPitch = 0, hopp = 0, forra = B.yaw;
  // vrid ett helt varv och lite till åt höger, och sedan lika långt åt vänster: siktet ska följa grad för grad och aldrig hoppa
  const vag = []; for (let y = 0; y <= 400; y += 4) vag.push(y); for (let y = 400; y >= -400; y -= 4) vag.push(y); for (let y = -400; y <= 0; y += 4) vag.push(y);
  for (const y of vag) { const roll = 10 * Math.sin(y * 0.07); mata(y, 0, roll); storstYaw = Math.max(storstYaw, Math.abs(B.yaw / D - y)); storstPitch = Math.max(storstPitch, Math.abs(B.pitch / D)); hopp = Math.max(hopp, Math.abs(B.yaw - forra) / D); forra = B.yaw; }
  ok(storstYaw < 0.01, lage + ': vridning följer grad för grad, största fel ' + storstYaw.toFixed(4) + '°'); ok(hopp < 4.01, lage + ': siktet hoppar aldrig, största steg ' + hopp.toFixed(2) + '°'); ok(storstPitch < 0.01, lage + ': höjden står still när man bara vrider, fel ' + storstPitch.toFixed(4) + '°');
  // luta upp och ner åt flera håll
  let storstH = 0, storstS = 0; for (const y of [0, 35, 90, 170, -120]) { for (let p = 0; p <= 60; p += 3) mata(y, p); for (let p = 60; p >= -60; p -= 3) { mata(y, p, 6); storstH = Math.max(storstH, Math.abs(B.pitch / D - p)); storstS = Math.max(storstS, Math.abs(B.yaw / D - y)); } for (let p = -60; p <= 0; p += 3) mata(y, p); const nasta = { 0: 35, 35: 90, 90: 170, 170: -120 }[y]; if (nasta !== undefined) for (let s = y; s !== nasta; s += Math.sign(nasta - y)) mata(s, 0); }
  ok(storstH < 0.01 && storstS < 0.01, lage + ': lutning följer grad för grad, fel ' + storstH.toFixed(4) + '° / ' + storstS.toFixed(4) + '°');
  // åt höger på riktigt = åt höger i spelet (fram = (sin yaw, 0, -cos yaw)), uppåt = uppåt
  for (let s = -120; s !== 0; s++) mata(s, 0); mata(0, 0); const y0 = B.yaw; mata(3, 0); mata(6, 2); ok(B.yaw > y0 && B.pitch > 0, lage + ': höger är höger och upp är upp');
  // nollställ: det håll telefonen har nu blir rakt fram, i höjdled vågrätt
  for (let i = 1; i <= 10; i++) mata(6 + i * 2, 2 + i * 2); const fore = B.yaw; blick.nolla(); blick.uppdatera(0.016); ok(Math.abs(B.yaw - fore) < 1e-9 && Math.abs(B.pitch) < 1e-9, lage + ': nollställ behåller riktningen och gör höjden vågrät');
  mata(36, 22); ok(Math.abs((B.yaw - fore) / D - 10) < 0.01, lage + ': efter nollställning följer siktet som förut');
}
// ---------- kroppen och blicken. Kartläget går åt spelaren: telefonen flyttar bara blicken. Annars går man alltid dit man tittar ----------
{ globalThis.screen.orientation.angle = 0; const nytt = (fri = true) => { const blick = skapaBlick(THREE), B = blick.B, mata = (yaw, pitch = 0) => { blick.vidProv(telefonvinklar(yaw, pitch, 0, 0)); B.gyro = true; blick.uppdatera(1 / 60); }; B.fri = fri; mata(0); mata(0); return { blick, B, mata, grad: v => v / D, svep: (fran, till, steg = 2) => { const n = Math.max(1, Math.ceil(Math.abs(till - fran) / steg)); for (let i = 1; i <= n; i++) mata(fran + (till - fran) * i / n); } }; };
  const nara = (a, b, e = 0.02) => Math.abs(a - b) < e, M = I.blickMest;
  { const { B, svep } = nytt(); svep(0, 60); ok(nara(B.yaw / D, 60) && nara(B.kropp, 0), 'står still: telefonen flyttar blicken 60°, kroppen står kvar: ' + B.kropp / D); svep(60, 130); ok(nara(B.yaw / D, 130) && nara(B.kropp / D, 130 - M), 'förbi gränsen följer kroppen med: ' + B.kropp / D); svep(130, 0); ok(nara(B.yaw, 0) && nara(B.kropp / D, 130 - M), 'tillbaka: blicken grad för grad, kroppen blir kvar där den hamnade'); }
  { const { B, svep } = nytt(); B.gar = true; svep(0, 130); ok(nara(B.yaw / D, M) && B.kropp === 0, 'går man stannar blicken vid ' + M + '° och gångriktningen ändras aldrig: ' + B.yaw / D); svep(130, 120); ok(nara(B.yaw / D, M - 10), 'vrider man tillbaka följer blicken med direkt: ' + B.yaw / D); svep(120, -200); ok(nara(B.yaw / D, -M) && B.kropp === 0, 'likadant åt andra hållet: ' + B.yaw / D); }
  { const { blick, B, svep, mata } = nytt(); svep(0, 40); blick.vrid(50 * D); for (let i = 0; i < 60; i++) mata(40); ok(nara(B.kropp / D, 50) && nara(B.yaw / D, 90), 'fingret vrider kroppen, och blicken följer med: ' + B.kropp / D + ' ' + B.yaw / D);
    blick.nolla(); mata(40); ok(nara(B.yaw / D, 90) && nara(B.kropp / D, 90), 'nollställ stillastående: kroppen vänds dit man tittar'); svep(40, 70); ok(nara(B.yaw / D, 120) && nara(B.kropp / D, 90), 'och sedan är telefonens nya läge rakt fram'); B.gar = true; blick.nolla(); let hopp = 0, forra = B.yaw; for (let i = 0; i < 120; i++) { mata(70); hopp = Math.max(hopp, Math.abs(B.yaw - forra)); forra = B.yaw; } ok(nara(B.kropp / D, 90) && nara(B.yaw / D, 90, 0.05) && hopp < 4 * D, 'nollställ medan man går: gångriktningen är kvar och blicken glider dit, utan hopp: ' + hopp / D); }
  { const { blick, B, mata, svep } = nytt(); svep(0, 30); let mest = 0, forra = B.kropp; for (let i = 0; i < 200; i++) { blick.vandKropp(170 * D, 1 / 60); mata(30); mest = Math.max(mest, Math.abs(B.kropp - forra) * 60); forra = B.kropp; } ok(nara(B.kropp / D, 170, 0.1) && nara(B.yaw / D, 200, 0.1), 'kartläget vänder kroppen, och blicken följer med som huvudet på kroppen: ' + B.kropp / D + ' ' + B.yaw / D); ok(mest <= 3.21, 'aldrig fortare än ett halvt varv i sekunden: ' + mest);
    for (let i = 0; i < 200; i++) { blick.vandKropp(-170 * D, 1 / 60); mata(30); } ok(nara(Math.cos(B.kropp + 170 * D), 1, 1e-4) && B.kropp > Math.PI, 'och tar kortaste vägen förbi bakåt: ' + B.kropp / D); }
  { const { blick, B, svep, mata } = nytt(); blick.sektor({ mitt: 0, vanster: 30 * D, hoger: 30 * D, mjuk: 2 * D }); svep(0, 70); const vid = B.yaw / D; ok(vid > 29 && vid < 35 && nara(B.kropp, 0), 'i ett gömställe tar löven emot vapnet, och kroppen vrids inte av telefonen: ' + vid + ' ' + B.kropp / D); svep(70, 60); ok(B.yaw / D < vid - 5, 'vrider man tillbaka följer siktet med direkt: ' + B.yaw / D);
    for (let i = 0; i < 40; i++) { blick.vrid(5 * D); mata(60); } for (let i = 0; i < 40; i++) mata(60); ok(B.kropp / D < 36 && B.yaw / D < 35, 'inte heller fingret kommer förbi: ' + B.kropp / D + ' ' + B.yaw / D); }
  { const { blick, B, svep } = nytt(); svep(0, 50); blick.sattRiktning(1); ok(B.yaw === 1 && B.kropp === 1, 'ny plats: kropp och blick åt samma håll'); }
  for (const gar of [false, true]) { const { blick, B, svep, mata } = nytt(false), n = gar ? 'går: ' : 'står: '; let isar = 0, hopp = 0, forra = B.yaw; const kolla = () => { isar = Math.max(isar, Math.abs(B.kropp - B.yaw)); hopp = Math.max(hopp, Math.abs(B.yaw - forra)); forra = B.yaw; }; B.gar = gar;
    for (let g = 2; g <= 200; g += 2) { mata(g); kolla(); } ok(nara(B.yaw / D, 200) && isar < 1e-9, n + 'man går dit telefonen pekar, utan gräns åt sidan: ' + B.yaw / D); svep(200, 40); for (let i = 0; i < 80; i++) { if (i < 1) blick.vrid(50 * D); mata(40); kolla(); } ok(nara(B.yaw / D, 90) && isar < 1e-9, n + 'fingret vrider också, och läggs ihop med telefonen: ' + B.yaw / D);
    blick.nolla(); mata(40); ok(nara(B.yaw / D, 90) && nara(B.kropp / D, 90), n + 'nollställ behåller riktningen'); forra = B.yaw; hopp = 0; B.fri = true; mata(40); kolla(); mata(60); ok(nara(B.kropp / D, 90) && nara(B.yaw / D, 110), n + 'kartläget tar över: nu flyttar telefonen bara blicken'); forra = B.yaw; hopp = 0; B.fri = false; mata(60); kolla(); ok(nara(B.kropp / D, 110) && hopp < 1e-6, n + 'och när det släpper går man dit man tittar, utan hopp: ' + hopp); }
  { const { blick, B, svep, mata } = nytt(false); svep(0, 20); blick.las(true, true); svep(20, 60); ok(nara(B.yaw / D, 20) && nara(B.kropp / D, 20), 'kast runt ett hörn: vyn står still i sidled medan telefonen vrids'); blick.las(false, false); for (let i = 0; i < 200; i++) mata(60); ok(nara(B.yaw / D, 60, 0.05), 'och glider sedan tillbaka'); }
  // Granaten uppe (Fredrik 27 december): bilden följer med åt sidan, men står still i höjdled. Svingen i sig vrider inte bilden, inte ens när telefonen går förbi rakt upp.
  { const { blick, B, svep, mata } = nytt(false); svep(0, 20); blick.las(true, false); svep(20, 60); ok(nara(B.yaw / D, 60) && nara(B.kropp / D, 60) && nara(B.pitch, 0), 'granaten uppe: bilden följer med åt sidan: ' + B.yaw / D);
    let mest = 0; for (let p = 0; p <= 130; p += 3) { mata(60, p); mest = Math.max(mest, Math.abs(B.yaw / D - 60)); } for (let p = 130; p >= -10; p -= 6) { mata(60, p); mest = Math.max(mest, Math.abs(B.yaw / D - 60)); } ok(mest < 0.5 && nara(B.pitch, 0), 'en sving bakåt förbi rakt upp och fram igen vrider inte bilden: ' + mest);
    mest = 0; for (let k = 0; k <= 40; k++) { mata(60 + k, k * 3); mest = Math.max(mest, Math.abs(B.yaw / D - 60 - k)); } ok(mest < 0.5, 'vrider man sig medan man svingar följer bilden med grad för grad: ' + mest); for (let k = 40; k >= 0; k--) mata(100, k * 3); blick.las(false, false); for (let i = 0; i < 200; i++) mata(100); ok(nara(B.yaw / D, 100, 0.05), 'och efter kastet stämmer riktningen: ' + B.yaw / D); }
  { const { blick, B, svep } = nytt(false); blick.sektor({ mitt: 0, vanster: 30 * D, hoger: 30 * D, mjuk: 2 * D }); svep(0, 70); const vid = B.yaw / D; ok(vid > 29 && vid < 35, 'i ett gömställe tar löven emot vapnet också nu: ' + vid); svep(70, 60); ok(B.yaw / D < vid - 5, 'och vrider man tillbaka följer siktet med direkt: ' + B.yaw / D); } }
{ // Siktet svarar direkt när man lutar tillbaka från stoppet, och går inte baklänges när telefonen hålls över huvudet (28 december)
  const b = skapaBlick(THREE), G = Math.PI / 180, mata = (y, p) => { const qk = new THREE.Quaternion().setFromEuler(new THREE.Euler(p * G, -y * G, 0, 'YXZ')).multiply(new THREE.Quaternion(Math.SQRT1_2, 0, 0, Math.SQRT1_2)), e = new THREE.Euler().setFromQuaternion(qk, 'YXZ'); b.vidProv({ alpha: e.y / G, beta: e.x / G, gamma: -e.z / G, timeStamp: performance.now() }); b.uppdatera(1 / 60); };
  b.B.harFragat = true; b.begransa(-0.3, 0.75); for (let i = 0; i < 5; i++) mata(0, 0); for (let p = 0; p >= -40; p--) mata(0, p); const botten = b.B.pitch; mata(0, -38); ok(b.B.pitch > botten + 1 * G, 'liggande: siktet följer med direkt från stoppet');
  b.begransa(-1.25, 1.3); b.nolla(); mata(0, 80); b.nolla(); const y0 = b.B.yaw; mata(0, 80); const p0 = b.B.pitch; for (let p = 80; p <= 100; p++) mata(0, p); ok(Math.abs((b.B.pitch - p0) / G - 20) < 1, 'förbi lodrätt fortsätter siktet uppåt: ' + (b.B.pitch - p0) / G); for (let y = 0; y <= 20; y++) mata(y, 100); ok(Math.abs((b.B.yaw - y0) / G - 20) < 1, 'och åt sidan: ' + (b.B.yaw - y0) / G); }
console.log(fel ? `GYRO: ${fel} FEL av ${antal}` : `GYRO: alla ${antal} prov godkända`); process.exit(fel ? 1 : 0);
