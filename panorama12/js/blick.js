// Panorama 12 – blicken: vart soldaten tittar. Gyrot styr siktet (telefonen är ett fönster mot världen);
// saknas gyro siktar man med fingret eller musen. Rörelsen sköts av fingerstyrningen och påverkas inte härifrån.
// B.yaw = dit man tittar och siktar. B.kropp = dit kroppen är vänd och dit man går. I vanligt spel är de alltid lika: man går dit man tittar, och både fingret och telefonen styr (Fredrik, 27 december).
// B.fri = blicken är fri från kroppen. Det gäller bara när kartläget går åt spelaren (R.led), så att man kan se sig om på vägen. Då når blicken I.blickMest grader åt varje håll,
// och går man (B.gar) stannar den där utan att vägen ändras.
import { skarmGrader, lyssnaSkarm, provFranEvent } from './delat/sensor.js';
import { I } from './installningar.js';
import { skapaGyrolov } from './gyrolov.js';
import { rullning } from './horn.js';
import { skapaAxel } from './stadga.js';

const BRANT = 1.05;      // radianer (60 grader): brantare än så räknas telefonens riktning på ett annat sätt, se vidProv
export function skapaBlick(THREE) {
  const zee = new THREE.Vector3(0, 0, 1), eul = new THREE.Euler(), q = new THREE.Quaternion(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(-Math.SQRT1_2, 0, 0, Math.SQRT1_2), fram = new THREE.Vector3(), uppat = new THREE.Vector3(), D = Math.PI / 180;
  const B = { yaw: 0, kropp: 0, pitch: 0, fri: false, gar: false, forstoring: 1, stodd: 0, gyro: false, harFragat: false, svar: '', pitchMin: -1.25, pitchMax: 1.3 }, lov = skapaGyrolov(), axS = skapaAxel(), axH = skapaAxel(true);      // forstoring och stodd (0–1) sätts av huvud.js: siktet dämpar handens darr (js/stadga.js)
  let senast = -1e9, antalProv = 0, forraYaw = null, yawAck = 0, enhPitch = 0, yaw0 = 0, pitch0 = 0, overP = 0, basYaw = 0, fYaw = 0, fPitch = 0, lada = null, villNolla = true, lyssnar = false, sekt = null;
  let luta = 0, forraLuta = null, vidLuta = null, lasP = null, lasY = null, offP = 0, offY = 0, kvarY = 0, kvarP = 0, rulle = 0, kvitt = 0, titt = 0, vidVrid = null, vridSida = 1, vridFran = null; const qVrid = new THREE.Quaternion(), hornet = new THREE.Vector3(), overst = new THREE.Vector3(), tvar = new THREE.Vector3(); let forraTvar = 0, hojdAck = 0, forraEnh = null, forraVinkLuta = 0;      // luta = telefonens lutning runt sin egen tvärled, utan hopp förbi lodrätt
  function vidProv(e) {
    const p = provFranEvent(e); if (!p) return;
    // Första mätningen kan komma före bildsteget som skulle ha upptäckt avbrottet.
    const nu = performance.now(); if (antalProv && nu - senast > 3000) villNolla = true;
    senast = nu; antalProv++; lov.handelse(p);
    eul.set(p.beta * D, p.alpha * D, -p.gamma * D, 'YXZ'); q.setFromEuler(eul).multiply(q1).multiply(q0.setFromAxisAngle(zee, -skarmGrader() * D));
    fram.set(0, 0, -1).applyQuaternion(q); uppat.set(0, 1, 0).applyQuaternion(q);
    { const v = Math.atan2(fram.y, uppat.y) / D; if (forraLuta === null) luta = v; else { let d = v - forraLuta; if (d > 180) d -= 360; if (d < -180) d += 360; luta += d; } forraLuta = v; if (vidLuta) vidLuta(luta, (Math.abs(e.timeStamp - senast) < 1000 ? e.timeStamp : senast) / 1000); }      // telefonens egen tid, så att en hackig bild inte ändrar farten
    { const r = rullning(fram.x, fram.y, fram.z, uppat.x, uppat.y, uppat.z); if (r !== null) rulle = r; }      // telefonens vridning kring blickaxeln, medsols = plus: hörnläget lutar sig ut med den (js/horn.js)
    // Kastet runt ett hushörn (js/hornkast.js): hur telefonen har vridits sedan man tryckte. Övre hörnet (höger när hushörnet är till höger) framåt, och vridningen åt samma håll.
    // Hörnet är skärmens övre hörn som man håller telefonen: nästan rakt upp när den står, långt ut åt sidan när den ligger.
    if (vidVrid) {
      if (!vridFran) vridFran = q.clone().invert(); qVrid.copy(vridFran).multiply(q); { const star = globalThis.innerHeight >= globalThis.innerWidth; hornet.set((star ? 0.42 : 0.907) * vridSida, star ? 0.907 : 0.42, 0).applyQuaternion(qVrid); } overst.set(0, 1, 0).applyQuaternion(qVrid);
      vidVrid(Math.asin(Math.max(-1, Math.min(1, -hornet.z))) / D, vridSida * Math.atan2(overst.x, overst.y) / D, (Math.abs(e.timeStamp - senast) < 1000 ? e.timeStamp : senast) / 1000);
    }
    const yaw = Math.atan2(fram.x, -fram.z), asinP = Math.asin(Math.max(-1, Math.min(1, fram.y)));
    // Höjden räknas ut steg för steg. Pekar telefonens baksida nästan rakt upp eller ner (man ligger i en soffa) vänder den vanliga vinkeln vid lodrätt, och siktet skulle stanna eller gå baklänges.
    // Där används lutningen kring telefonens tvärled i stället. Tillbaka i vanligt läge rättar sig höjden in igen i takt med att man rör telefonen.
    if (forraEnh === null) hojdAck = asinP; else { const brant = Math.abs(asinP) > BRANT, dA = asinP - forraEnh, dL = (luta - forraVinkLuta) * D, d = brant ? dL : dA; hojdAck += d; if (!brant) { const skillnad = asinP - hojdAck; hojdAck += Math.sign(skillnad) * Math.min(Math.abs(skillnad), Math.abs(d) * 0.1); } }
    forraEnh = asinP; forraVinkLuta = luta; enhPitch = hojdAck;
    // Vanligt: dit telefonens baksida pekar. Under ett granatkast (låst höjd) svingas telefonen nästan rakt upp, och då snurrar den riktningen av minsta darrning.
    // Då räknas i stället telefonens tvärled: den ligger stilla när man svingar bakåt och framåt, men följer med när man vrider sig åt sidan.
    tvar.set(1, 0, 0).applyQuaternion(q); const tv = Math.atan2(tvar.z, tvar.x), kastar = lasP !== null || Math.abs(asinP) > BRANT;
    if (forraYaw !== null && (!kastar || Math.abs(tvar.y) < 0.9)) { let d = kastar ? tv - forraTvar : yaw - forraYaw; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; yawAck += d; }     // vik ut varven så att ±180° inte ger ett hopp
    forraYaw = yaw; forraTvar = tv;
  }
  function lyssna() { if (lyssnar) return; lyssnar = true; window.addEventListener('deviceorientation', vidProv, true); lyssnaSkarm(() => { villNolla = true; }); }
  // Fråga om lov. MÅSTE anropas direkt i ett tryck (iOS kräver det). Ger en kod: 'ja' när gyrot fungerar, annars orsaken (se gyrolov.js).
  // Själva frågandet – Claude-sidans fråga, telefonens fråga och varför det inte gick – sköts av gyrolov.
  async function fragaOmGyro() {
    B.harFragat = true;
    const kod = await lov.fraga(lyssna);            // anropet görs direkt, innan något väntas in: frågan till telefonen ställs i samma tryck
    B.gyro = kod === 'ja'; B.svar = kod; if (B.gyro) villNolla = true;
    return kod;
  }
  // Nollställ: den riktning telefonen har nu blir "rakt fram", och i höjdled blir det vågrätt. Kroppen vänds dit man tittar.
  // Är blicken fri och man går ändras inte vägen: då glider blicken i stället tillbaka till dit man går.
  function nolla() { kvarY = kvarP = kvitt = titt = 0; const foljer = B.fri && B.gar, mal = foljer ? B.kropp : B.yaw; offP = overP = 0; offY = foljer ? Math.atan2(Math.sin(B.yaw - mal), Math.cos(B.yaw - mal)) : 0; basYaw = B.kropp = mal; fYaw = 0; yaw0 = yawAck; pitch0 = enhPitch; fPitch = 0; axS.noll(); axH.noll(); }
  const raSida = () => (yawAck - yaw0) / D, raHojd = () => (enhPitch - pitch0) / D;
  function uppdatera(dt) {
    if (B.gyro && performance.now() - senast > 3000) B.gyro = false;        // sensorn tystnade (t.ex. fliken i bakgrunden)
    else if (!B.gyro && B.harFragat && antalProv > 2 && performance.now() - senast < 500) { B.gyro = true; villNolla = true; }
    let sida = 0, hojdV = 0;
    { const s = 1 - Math.exp(-dt / 0.055), h = 1 - Math.exp(-dt / 0.12); fYaw += kvarY * s; kvarY -= kvarY * s; fPitch += kvarP * h; kvarP -= kvarP * h; if (B.gyro) fPitch = Math.max(-0.6, Math.min(0.6, fPitch)); }      // dragen går in mjukt, utan ryck
    if (B.gyro) {
      if (villNolla) { villNolla = false; nolla(); }
      const rs = raSida(), rh = raHojd();
      sida = lada ? lada.koppla('sida', rs * D, rs, dt) : rs * D; hojdV = lada ? lada.koppla('hojd', rh * D, rh, dt) : rh * D;
      sida = axS.steg(sida, dt, B.forstoring, B.stodd); hojdV = axH.steg(hojdV, dt, B.forstoring, B.stodd);
    }
    // Låst vy (granatkastet): bilden står still fast telefonen svingas. När låset släpps glider bilden mjukt tillbaka till telefonens riktning.
    let av = sida - kvitt + titt; if (!B.fri) { kvitt += av; basYaw += av; av = 0; } else { const m = I.blickMest * D, over = av > m ? av - m : av < -m ? av + m : 0; if (over) { kvitt += over; av -= over; if (!B.gar) basYaw += over; } }
    let y = basYaw + fYaw + av; B.tryck = 0;
    // I ett gömställe (js/gomkansla.js) går vapnet bara att vrida så långt löven tillåter. Förbi gränsen fjädrar det lite och tar sedan stopp.
    // Det man vrider förbi stoppet glöms, så att siktet följer med direkt när man vrider tillbaka.
    if (sekt) { const d = Math.atan2(Math.sin(y - sekt.mitt), Math.cos(y - sekt.mitt)), over = d > sekt.hoger ? d - sekt.hoger : d < -sekt.vanster ? d + sekt.vanster : 0;
      if (over) { const m = sekt.mjuk, tak = m * 2.2, a = Math.min(Math.abs(over), tak), r = Math.sign(over); if (Math.abs(over) > tak) { const e = (Math.abs(over) - tak) * r, kd = Math.atan2(Math.sin(basYaw + fYaw - sekt.mitt), Math.cos(basYaw + fYaw - sekt.mitt)), kOver = r > 0 ? Math.max(0, kd - sekt.hoger - tak) : Math.min(0, kd + sekt.vanster + tak), kDel = r > 0 ? Math.min(e, kOver) : Math.max(e, kOver); basYaw -= kDel; kvitt += e - kDel; y -= e; } y -= r * (a - m * (1 - Math.exp(-a / m))); B.tryck = r * a; } }
    // Tar siktet stopp uppåt eller neråt (liggande når man inte långt) glöms det man lutade förbi stoppet, så att siktet följer med direkt när man lutar tillbaka.
    // Annars händer ingenting förrän telefonen är tillbaka vid gränsen, och det känns som att gyrot inte svarar. overP = det som är glömt. Det betalas tillbaka lite i taget medan man rör telefonen.
    const onskad = hojdV + fPitch, rorde = Math.abs(onskad - (B.onskad ?? onskad)); B.onskad = onskad;
    if (overP) overP -= Math.sign(overP) * Math.min(Math.abs(overP), rorde * 0.25);
    if (onskad - overP > B.pitchMax) overP = onskad - B.pitchMax; else if (onskad - overP < B.pitchMin) overP = onskad - B.pitchMin;
    const p = Math.max(B.pitchMin, Math.min(B.pitchMax, onskad - overP)), k = Math.exp(-dt / 0.22);
    if (lasP !== null && B.gyro) offP = lasP - p; else offP = Math.abs(offP) < 1e-4 ? 0 : offP * k; if (lasY !== null && B.gyro) offY = lasY - y; else offY = Math.abs(offY) < 1e-4 ? 0 : offY * k;
    B.yaw = y + offY; B.kropp = B.fri ? basYaw + fYaw : B.yaw; B.pitch = Math.max(B.pitchMin, Math.min(B.pitchMax, p + offP));
    if (!B.gyro) { fPitch = Math.max(B.pitchMin, Math.min(B.pitchMax, fPitch - overP)); overP = 0; B.onskad = fPitch; }
    return B;
  }
  // sikta med finger eller mus: dx, dy i bildpunkter. radPerPx = synfält / skärmhöjd.
  function finger(dx, dy, radPerPx) { fYaw += dx * radPerPx * I.tittKanslighet; fPitch -= dy * radPerPx * I.tittKanslighet; }
  // Vänder kroppen mjukt mot en riktning, högst mest radianer i sekunden (kartläget går åt spelaren). Blicken följer med, som huvudet på kroppen.
  function vandKropp(yaw, dt, mest = 3.2) { const d = Math.atan2(Math.sin(yaw - B.kropp), Math.cos(yaw - B.kropp)), s = Math.sign(d) * Math.min(Math.abs(d), Math.min(mest, Math.max(0.35, Math.abs(d) * 5)) * dt); basYaw += s; B.kropp += s; }
  function vrid(rad, upp = 0) { kvarY += rad; kvarP += upp; }                       // vrid kroppen med ett drag. Gyrot fortsätter att sikta ovanpå.
  function las(hojd, sida) { lasP = hojd ? (lasP ?? B.pitch) : null; lasY = sida ? (lasY ?? B.yaw) : null; }
  // Vrider blicken (draget i kartlägets lilla ruta). Är blicken fri gäller samma gräns som för telefonen, annars följer kroppen med.
  function titta(rad) { titt += rad; B.yaw += rad; }
  function sattRiktning(yaw, pitch = 0) { kvarY = kvarP = kvitt = titt = 0; offP = offY = overP = 0; if (lasP !== null) lasP = pitch; if (lasY !== null) lasY = yaw; basYaw = yaw; fYaw = 0; fPitch = pitch; yaw0 = yawAck; pitch0 = enhPitch; axS.noll(); axH.noll(); B.yaw = B.kropp = yaw; B.pitch = pitch; }
  return { B, lov, fragaOmGyro, lyssna, nolla, uppdatera, finger, vrid, titta, vandKropp, las, sattRiktning, get luta() { return luta; }, rulle: () => B.gyro ? rulle : 0, vidLutning(f) { vidLuta = f; },
    foljVridning(sida, f) { vidVrid = sida ? f : null; vridSida = sida || 1; vridFran = sida && antalProv && performance.now() - senast < 300 ? q.clone().invert() : null; },      // sida = 1 eller -1, 0 = sluta följa
    raSida, raHojd, vidProv, kopplaLada(l) { lada = l; }, begransa(min, max) { B.pitchMin = min; B.pitchMax = max; }, sektor(o) { sekt = o; } };
}
