// Panorama 12 – den lilla rutan uppe till höger: ett hjärta som slår och orken i procent (siffran skrivs av hud.js).
// Hjärtat slår fortare när man är trött eller skadad, och det töms uppifrån när man blir träffad. Är man död står det still.
export const pulstakt = (ork, halsa) => Math.round(68 + 72 * (1 - ork / 100) + 45 * (1 - halsa / 100));                       // slag per minut
export const hjartfyllnad = halsa => Math.round(Math.max(0, Math.min(100, halsa)));                                          // hur mycket av hjärtat som är rött, i procent
export function skapaHjarta(el) {
  let fas = 0, slag = -1, fylld = -1;
  return { uppdatera(dt, { ork = 100, halsa = 100, lever = true }) {
    fas = (fas + Math.min(dt, 0.1) * pulstakt(ork, halsa) / 60) % 1; const s = lever && fas < 0.2 ? 1 : 0, f = hjartfyllnad(lever ? halsa : 0);
    if (s !== slag) { slag = s; el.classList.toggle('slar', !!s); }
    if (f !== fylld) { fylld = f; el.style.setProperty('--tomt', 100 - f + '%'); el.setAttribute('aria-label', `Hälsa ${f} procent`); }
  } };
}
