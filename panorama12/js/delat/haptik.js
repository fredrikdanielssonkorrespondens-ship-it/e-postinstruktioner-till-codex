// Knack: appen om bryggan finns, annars navigator.vibrate.
// WKWebView har inget vibrate. Skriptet i appen kan ändå ha lagt dit en ersättare.

export function harBrygga() {
  return typeof globalThis.webkit?.messageHandlers?.gyroRange?.postMessage === 'function'
    || typeof globalThis.GyroRange?.handelse === 'function'
    || typeof globalThis.ReactNativeWebView?.postMessage === 'function';
}

// iPhone i Safari har inget vibrate. Men ett systemreglage (input switch, iOS 17.4 och senare) knäpper till i telefonen när det slås om.
// Ett osynligt reglage slås därför om vid varje knack. Det är ett enda kort knäpp, alltid lika starkt, och det fungerar bara nära ett tryck på skärmen.
let reglage = null, senKnack = -1e9;
function iosKnack() {
  try {
    if (typeof document === 'undefined' || !document.body || !/iPhone|iPad/.test(navigator.userAgent || '')) return false;
    const nu = performance.now(); if (nu - senKnack < 60) return false; senKnack = nu;
    if (!reglage) { reglage = document.createElement('label'); reglage.setAttribute('aria-hidden', 'true'); reglage.style.cssText = 'position:fixed;left:-99px;top:0;width:1px;height:1px;opacity:0;pointer-events:none'; const i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); i.tabIndex = -1; reglage.append(i); document.body.append(reglage); }
    reglage.click(); return true;
  } catch { return false; }
}

let pa = true; export const sattKnack = v => { pa = !!v; };
// Fingret släpper avtryckaren: på iPhone räknas ett tryck först då, så knäppet får en chans till.
export const knackSlapp = () => pa && typeof navigator !== 'undefined' && typeof navigator.vibrate !== 'function' && !harBrygga() && iosKnack();
export function knack(ms = 16) {
  if (!pa) return false;
  const monster = Array.isArray(ms) ? ms : null; if (monster) ms = Math.max(...monster.filter((_, i) => i % 2 === 0));      // en lista: knäpp, paus, knäpp …
  const langd = Math.max(0, Number(ms) || 0);
  const niva = Math.max(0.35, Math.min(1, (langd || 16) / 40));
  const msg = { type: 'haptic', kind: 'vibrate', handelse: 'vibrera', niva };
  try {
    if (typeof globalThis.webkit?.messageHandlers?.gyroRange?.postMessage === 'function') {
      globalThis.webkit.messageHandlers.gyroRange.postMessage(msg);
      return true;
    }
    if (typeof globalThis.GyroRange?.handelse === 'function') {
      globalThis.GyroRange.handelse('vibrera', { niva });
      return true;
    }
    if (typeof globalThis.ReactNativeWebView?.postMessage === 'function') {
      globalThis.ReactNativeWebView.postMessage(JSON.stringify(msg));
      return true;
    }
  } catch { /* prova vibrate */ }
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      return navigator.vibrate(monster || langd || 16) !== false;
    }
  } catch { /* enheten saknar motor */ }
  return iosKnack();
}
