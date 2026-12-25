// Panorama 12 – bana: vilka banor som finns och vilken som är vald. Egen del som kan användas i andra spel.
// Byn (Saint-Aubin) är byggd i kod (karta.js och varld.js). Övriga banor kommer från miljöchatten som filer i mappen
// banor/<namn>/ (packade med verktyg/packa_bana.py) och sätts ihop av banvarld.js.
//
// Banan väljs i adressen:  bana=falt  efter ? eller efter #. Utan val spelas byn. En bana byts genom att sidan laddas om,
// så att bara den valda banans modeller och bilder finns i telefonens minne.
export const BANOR = {
  by: { namn: 'by', titel: 'Byn', rad: 'Saint-Aubin: gator och hus. Korta avstånd.', motsatt: 'på andra sidan byn' },
  falt: { namn: 'falt', titel: 'Fältet', rad: 'Åker, diken, murar och två små byar. Långa avstånd: 170 m mellan startplatserna.', motsatt: 'i byn på andra sidan fältet', mapp: 'banor/falt/',
    // Platserna i banans fil har korta namn. Så här heter de i spelets besked ("Du börjar om …").
    platsnamn: { by_soder_1: 'i södra byn, väster om vägen', by_soder_2: 'i södra byn, öster om vägen', by_norr_1: 'i norra byn, öster om vägen', by_norr_2: 'i norra byn, väster om vägen',
      vete_1: 'vid vetefältets norra hörn', vete_2: 'vid vetefältets södra hörn', frukt_o_1: 'i östra fruktträdgården', kulle_1: 'på kullen', ang_o_1: 'på östra ängen', ang_v_1: 'på västra ängen' },
    karttext: [['Södra byn', 0, 91], ['Norra byn', 0, -91], ['Kullen', -2, 6]] }
};
const delar = plats => (String(plats.search || '').replace(/^\?/, '') + '&' + String(plats.hash || '').replace(/^#/, '')).split('&');
// Banan som adressen pekar ut. Ett namn som inte finns ger byn.
export function lasBana(plats = globalThis.location) {
  for (const d of delar(plats)) { const m = /^bana=([a-z0-9_]{1,20})$/.exec(d); if (m) return Object.prototype.hasOwnProperty.call(BANOR, m[1]) ? m[1] : 'by'; }
  return 'by';
}
// Adressen till samma sida med en annan bana. Banan står efter #, bredvid nyckeln, och skickas därför aldrig till webbservern.
// Nyckeln (om den finns) står kvar först: den måste vara det första efter #.
export function banlank(namn, plats = globalThis.location) {
  const efter = String(plats.hash || '').replace(/^#/, '').split('&').filter(d => d && !/^bana=/.test(d)); if (namn !== 'by') efter.push('bana=' + namn);
  const fraga = String(plats.search || '').replace(/^\?/, '').split('&').filter(d => d && !/^bana=/.test(d));
  return plats.origin + plats.pathname + (fraga.length ? '?' + fraga.join('&') : '') + (efter.length ? '#' + efter.join('&') : '');
}
// Minnesvakt för tunga banor. Dog sidan förra gången medan banan var framme (till exempel för att telefonens minne tog slut)
// laddas banan lättare nästa gång: steg 1 halverar ytkartorna (normal och blankhet), steg 2 halverar också färgbilderna.
// "Framme" ligger i flikens eget minne, så att två flikar inte stör varandra. Steget ligger i det gemensamma minnet och
// stannar kvar tills spelaren ändrar bildkvaliteten i menyn.
export function minnesvakt(namn, flik = globalThis.sessionStorage, minne = globalThis.localStorage) {
  const n = 'panorama12:banvakt:' + namn, las = m => { try { return m ? m.getItem(n) : null; } catch (e) { return null; } };
  const satt = (m, v) => { try { if (!m) return; if (v === null) m.removeItem(n); else m.setItem(n, v); } catch (e) { /* utan lagring finns ingen vakt */ } };
  let steg = Math.max(0, Math.min(2, Math.round(+las(minne)) || 0)); const dog = las(flik) === 'framme';
  if (dog) { steg = Math.min(2, steg + 1); satt(minne, String(steg)); satt(flik, null); }
  return { get steg() { return steg; }, dog, framme() { satt(flik, 'framme'); }, borta() { satt(flik, null); }, nollstall() { steg = 0; satt(minne, null); } };
}
// Spärr mot att sidan laddar om sig om och om igen när två spelare inte kommer överens om banan: högst två byten på en minut.
export function farBytaBana(minne = globalThis.sessionStorage, nu = Date.now()) {
  try { const l = JSON.parse(minne.getItem('panorama12:banbyten') || '[]').filter(t => nu - t < 60000); if (l.length >= 2) return false; l.push(nu); minne.setItem('panorama12:banbyten', JSON.stringify(l)); return true; } catch (e) { return true; }
}
