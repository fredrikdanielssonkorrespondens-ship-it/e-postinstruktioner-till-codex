// Panorama 12 – blicken: vart soldaten tittar. Gyrot styr siktet (telefonen är ett fönster mot världen);
// saknas gyro siktar man med fingret eller musen. Rörelsen sköts av fingerstyrningen och påverkas inte härifrån.
import { skarmGrader, lyssnaSkarm, provFranEvent } from './delat/sensor.js';
import { I } from './installningar.js';

export function skapaBlick(THREE) {
  const zee = new THREE.Vector3(0, 0, 1), eul = new THREE.Euler(), q = new THREE.Quaternion(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(-Math.SQRT1_2, 0, 0, Math.SQRT1_2), fram = new THREE.Vector3(), D = Math.PI / 180;
  const B = { yaw: 0, pitch: 0, gyro: false, harFragat: false, svar: '', pitchMin: -1.25, pitchMax: 1.3 };
  let senast = -1e9, antalProv = 0, forraYaw = null, yawAck = 0, enhPitch = 0, yaw0 = 0, pitch0 = 0, basYaw = 0, fYaw = 0, fPitch = 0, lada = null, villNolla = true, lyssnar = false;
  function vidProv(e) {
    const p = provFranEvent(e); if (!p) return; senast = performance.now(); antalProv++;
    eul.set(p.beta * D, p.alpha * D, -p.gamma * D, 'YXZ'); q.setFromEuler(eul).multiply(q1).multiply(q0.setFromAxisAngle(zee, -skarmGrader() * D));
    fram.set(0, 0, -1).applyQuaternion(q); const yaw = Math.atan2(fram.x, -fram.z); enhPitch = Math.asin(Math.max(-1, Math.min(1, fram.y)));
    if (forraYaw !== null && Math.abs(enhPitch) < 1.35) { let d = yaw - forraYaw; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; yawAck += d; }     // vik ut varven så att ±180° inte ger ett hopp
    forraYaw = yaw;
  }
  function lyssna() { if (lyssnar) return; lyssnar = true; window.addEventListener('deviceorientation', vidProv, true); lyssnaSkarm(() => { villNolla = true; }); }
  // Fråga om lov. MÅSTE anropas direkt i ett tryck (iOS kräver det). Ger 'ja', 'nej' eller 'saknas'.
  async function fragaOmGyro() {
    B.harFragat = true; let ios = null;
    const DO = globalThis.DeviceOrientationEvent, lofte = DO && typeof DO.requestPermission === 'function' ? DO.requestPermission().catch(() => 'fel') : null;
    // Claude-sidor: fråga också värden (visas en gång; om man säger ja laddas sidan om och nästa tryck fungerar)
    let vard = null; try { const anv = globalThis.claude && typeof globalThis.claude.use === 'function' ? globalThis.claude.use('permissions') : null; if (anv) { const p = await Promise.race([anv, new Promise(r => setTimeout(() => r(null), 1500))]); if (p && typeof p.request === 'function') vard = await Promise.race([p.request(['motion']), new Promise(r => setTimeout(() => r('tyst'), 20000))]); } } catch (e) { vard = 'fel'; }
    if (lofte) ios = await lofte;
    lyssna(); await new Promise(r => setTimeout(r, 1100));
    B.gyro = performance.now() - senast < 1000 && antalProv > 2;
    B.svar = B.gyro ? 'ja' : (ios === 'denied' ? 'nej' : 'saknas'); if (B.gyro) villNolla = true;
    return B.svar;
  }
  // Nollställ: den riktning telefonen har nu blir "rakt fram" (spelets blick ligger kvar där den är, i höjdled blir det vågrätt).
  function nolla() { basYaw = B.yaw; fYaw = 0; yaw0 = yawAck; pitch0 = enhPitch; fPitch = 0; }
  const raSida = () => (yawAck - yaw0) / D, raHojd = () => (enhPitch - pitch0) / D;
  function uppdatera(dt) {
    if (B.gyro && performance.now() - senast > 3000) B.gyro = false;        // sensorn tystnade (t.ex. fliken i bakgrunden)
    else if (!B.gyro && B.harFragat && antalProv > 2 && performance.now() - senast < 500) { B.gyro = true; villNolla = true; }
    let sida = 0, hojdV = 0;
    if (B.gyro) {
      if (villNolla) { villNolla = false; nolla(); }
      const rs = raSida(), rh = raHojd();
      sida = lada ? lada.koppla('sida', rs * D, rs, dt) : rs * D; hojdV = lada ? lada.koppla('hojd', rh * D, rh, dt) : rh * D;
    }
    B.yaw = basYaw + sida + fYaw; B.pitch = Math.max(B.pitchMin, Math.min(B.pitchMax, hojdV + fPitch));
    if (!B.gyro) fPitch = Math.max(B.pitchMin, Math.min(B.pitchMax, fPitch));
    return B;
  }
  // sikta med finger eller mus: dx, dy i bildpunkter. radPerPx = synfält / skärmhöjd.
  function finger(dx, dy, radPerPx) { fYaw += dx * radPerPx * I.tittKanslighet; fPitch -= dy * radPerPx * I.tittKanslighet; }
  function sattRiktning(yaw, pitch = 0) { basYaw = yaw; fYaw = 0; fPitch = pitch; yaw0 = yawAck; pitch0 = enhPitch; B.yaw = yaw; B.pitch = pitch; }
  return { B, fragaOmGyro, lyssna, nolla, uppdatera, finger, sattRiktning, raSida, raHojd, kopplaLada(l) { lada = l; }, begransa(min, max) { B.pitchMin = min; B.pitchMax = max; } };
}
