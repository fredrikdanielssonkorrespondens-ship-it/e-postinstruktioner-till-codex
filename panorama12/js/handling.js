// En enda knapp för allt som inte är de vanliga rörelserna: öppna ett fönster, plocka upp ett vapen, och vad banorna hittar på.
// Knappen syns bara när det finns något att göra där man står, och pulserar svagt. Ren logik (inget Three.js, ingen skärm).
//   const H = skapaHandlingar();
//   H.lagg('fonster', () => ({ text: 'Öppna fönstret', bild: 'fonster', vikt: 1, gor() { … } }) eller null);      källan frågas några gånger i sekunden
//   H.uppdatera(dt, far)   svarar med det som gäller nu, { text, bild } eller null. far = false när spelaren inte kan göra något
//   H.tryck()              gör det som visas. Svarar true om något gjordes
export function skapaHandlingar({ var10 = 0.12 } = {}) {
  const kallor = new Map(); let nu = null, vanta = 0, far = true;
  function valj() { let b = null; if (far) for (const f of kallor.values()) { const h = f(); if (h && (!b || (h.vikt || 0) > (b.vikt || 0))) b = h; } return b; }
  return {
    lagg(namn, f) { kallor.set(namn, f); }, tag(namn) { kallor.delete(namn); },
    uppdatera(dt, kan = true) { far = kan; vanta -= dt; if (!kan) nu = null; else if (vanta <= 0) { vanta = var10; nu = valj(); } return nu; },
    tryck() { const h = valj(); if (!h) { nu = null; return false; } h.gor(); vanta = 0; return true; },                                     // frågar på nytt: läget kan ha ändrats sedan knappen ritades
    get nu() { return nu; }
  };
}
