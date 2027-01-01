// Panorama 12 – kamraternas utrop: korta rader på beskedsraden om sådant de själva ser. Kulsprutan på kullen, rörelse i vetet, vid bron.
// Bara text, ingen röst. Varje rad har ett namn och, där det hjälper, åt vilket håll. Ren räkning, inget Three.js.
//
//   const u = skapaUtrop({ visa, slump });          // visa(text, sekunder)
//   u.nollstall();                                  // ny omgång
//   u.handelse('tom');                              // något hände uppe i basen (js/basliv.js)
//   u.uppdatera(dt, { platser, sedda, kamrater, x, z, yaw, iVete, ledigt, lugn });
//
// platser: [{ id, x0, x1, z0, z1 }], den första som stämmer gäller.  sedda: gruppens minne { x, z, t, mal, osaker }.
// ledigt: inget annat besked visas just nu.  Bara fienden vid muren eller på gården får skjuta undan ett annat besked. Hinner ett utrop bli gammalt sägs det inte alls.
// spelar: false när kartan eller menyn är framme: då är alla tysta.
export const UTROP = {
  borja: 8,                // s innan någon säger något
  paus: 6.5,               // s mellan två utrop
  igen: 38,                // s innan samma sak sägs igen
  vantar: 3.2,             // så länge får ett utrop vänta på sin tur
  viktig: 3, pausViktig: 3.2, vantarViktig: 8, // från prio 3: kortare paus före, och det får vänta längre
  bryter: 4,               // från prio 4 (fienden är framme): det väntar inte på att raden blir ledig
  tid: 3,                  // så länge står det
  farsk: 0.7,              // så nyss ska någon ha setts
  lugnt: 40, lugntIgen: 120, // så länge utan att se någon innan "lugnt", och så långt mellan gångerna
};
// prio: högre går före.  igen: egen väntetid.  hall: raden slutar med åt vilket håll.
// En del av raderna är skrivna av ChatGPT för spelet (Utrop V1, 30 december 2026).
export const RADER = {
  eld: { prio: 3, igen: 60, rader: ['Kulsprutan på kullen skjuter. Ner!', 'Kulsprutan! Håll huvudet nere.', 'Eld från värnet på kullen. Ta skydd!', 'De skjuter från höjden. Ner!'] },
  tom: { prio: 3, igen: 5, rader: ['Kulsprutan är tyst. Passa på!', 'Skytten är nere. Framåt nu!', 'De har tappat skytten. Passa på!'] },
  tar: { prio: 3, igen: 12, rader: ['En ny man springer till kulsprutan.', 'Någon springer mot kulsprutan. Ta honom!', 'De byter skytt. Han är på väg nu!', 'En till på väg mot värnet!'] },
  avlost: { prio: 2, igen: 12, rader: ['Kulsprutan är bemannad igen.', 'Ny skytt i värnet. Akta huvudet.'] },
  pekar: { prio: 1, igen: 70, rader: ['Officeren pekar ut oss. Byt plats!', 'Officeren har sett oss. Flytta på dig.'] },
  spanar: { prio: 1, igen: 110, rader: ['Officeren spanar med kikare.', 'Officeren letar efter oss med kikaren.'] },
  bud: { prio: 1, igen: 90, rader: ['Någon springer uppe i skyttegraven.', 'En man springer på krönet.', 'Ser du budet där uppe?', 'Någon springer längs höjden.'] },
  lada: { prio: 2, igen: 60, rader: ['En av dem bär en låda till kulsprutan.', 'De bär fram ammunition. Stoppa honom!', 'Ammunition på väg till kulsprutan!'] },
  ladfall: { prio: 2, igen: 30, rader: ['Lådan kom aldrig fram. Bra skjutet!', 'Nu får kulsprutan spara på skotten.', 'Lådan ligger kvar. Snyggt!'] },
  sista: { prio: 2, igen: 600, rader: ['Bara en kvar där uppe.', 'De har en man kvar på höjden.'] },
  garden: { prio: 4, hall: true, rader: ['De är inne på gården', 'Tyskar på gården', 'De är inpå huset'] },
  muren: { prio: 4, hall: true, rader: ['De är framme vid muren', 'Tyskar vid muren', 'Nu har de nått muren'] },
  bron: { prio: 3, rader: ['De är vid bron!', 'Tyskar på bron!', 'Nu är de ute på bron!', 'Jag ser dem på bron.'] },
  vete: { prio: 2, hall: true, rader: ['Det rör sig i vetet', 'Tyskar i vetet', 'Strån böjer sig i vetet', 'Något rör sig i vetet'] },
  faglar: { prio: 2, igen: 55, hall: true, rader: ['Fåglar lyfter', 'En flock skräms upp', 'Något skrämde fåglarna', 'Där flyger fåglar upp'] },      // js/smafaglar.js
  spanare: { prio: 2, igen: 6, rader: ['Jag ser någon där borta.'] },      // kamraten med kikaren (js/spanare.js) säger själv var, hur många och hur långt bort
  bas: { prio: 1, igen: 100, rader: ['Jag ser huvuden uppe på krönet.', 'Där uppe, i skyttegraven. Hjälmar.', 'Ett huvud över kanten, på krönet.', 'Någon tittar upp ur graven däruppe.', 'Där stack någon upp huvudet, på krönet.'] },
  // lastbilen med förstärkning (js/lastbil.js)
  motorljud: { prio: 2, igen: 600, rader: ['Jag hör en motor.', 'Hör ni? En motor, uppifrån vägen.'] },
  lastbil: { prio: 3, igen: 600, rader: ['Lastbil på vägen! Ta föraren!', 'Lastbil på vägen! Ta däcken eller föraren!'] },
  mc: { prio: 3, igen: 600, rader: ['Motorcykel på vägen! Ta föraren!', 'En kurir! Han får inte nå basen!'] },
  kurirspringer: { prio: 3, igen: 600, rader: ['Han springer! Stoppa honom!', 'Kuriren tar vägen till fots!'] },
  bilforare: { prio: 3, igen: 600, rader: ['Föraren är borta! Ingen styr!', 'Ingen styr den längre!'] },
  bildack: { prio: 3, igen: 600, rader: ['Ett däck är trasigt! Den tappar fart!', 'Däcket är borta. Den tappar fart!'] },
  bilmotor: { prio: 3, igen: 600, rader: ['Motorn tystnade. Den rullar bara nu.', 'Du tog motorn!'] },
  hoppar: { prio: 3, igen: 600, rader: ['De hoppar av!', 'Folk bakom flaket!'] },
  lugnt: { prio: 0, igen: UTROP.lugntIgen, rader: ['Lugnt just nu. Ladda om.', 'Inget rör sig. Håll ögonen på vetet.', 'Det har varit tyst ett tag.', 'Jag håller utkik.', 'Än så länge är det lugnt.'] },
};
export const LANGT = 120;      // från så här många meter berättar beskedet hur långt skottet var

const lika = a => Math.atan2(Math.sin(a), Math.cos(a));
// Åt vilket håll något är, räknat från dit spelaren tittar. Riktningen räknas som i js/blick.js: 0 = norr, positivt = höger.
export function hall(x, z, mx, mz, yaw) {
  const d = lika(Math.atan2(mx - x, -(mz - z)) - yaw), a = Math.abs(d); return a < 0.42 ? 'rakt fram' : a > 2.3 ? 'bakom oss' : d > 0 ? 'till höger' : 'till vänster';
}
export const platsFor = (platser, x, z) => { for (const p of platser || []) if (x >= p.x0 && x <= p.x1 && z >= p.z0 && z <= p.z1) return p.id; return null; };

export function skapaUtrop({ visa, slump = Math.random }) {
  let t = 0, nast = UTROP.borja, nastViktig = UTROP.borja, ko = [], senast = {}, vems = '', sedd = 0, sokT = 0, varv = {};
  function nollstall() { t = 0; nast = nastViktig = UTROP.borja; ko = []; senast = {}; vems = ''; sedd = 0; sokT = 0; }
  function handelse(id, d = {}) {
    const r = RADER[id]; if (!r) return false; if (t - (senast[id] ?? -1e9) < (r.igen ?? UTROP.igen)) return false;
    const gammal = ko.find(k => k.id === id); if (gammal) { Object.assign(gammal, d); return false; } ko.push({ id, prio: r.prio, t, ...d }); return true;
  }
  function sag(k, kamrater, v) {
    const r = RADER[k.id], l = kamrater.filter(s => s.namn !== vems), vem = kamrater.find(s => s.namn === k.vem) || (l.length ? l : kamrater)[Math.floor(slump() * (l.length || kamrater.length))]; varv[k.id] = (varv[k.id] ?? Math.floor(slump() * r.rader.length)) + 1;
    const rad = k.rad ? k.rad(v) : r.rader[varv[k.id] % r.rader.length]; vems = vem.namn; senast[k.id] = t; nast = t + UTROP.paus; nastViktig = t + UTROP.pausViktig;
    visa(`${vem.namn}: ` + (r.hall && k.x !== undefined ? `${rad}, ${hall(v.x, v.z, k.x, k.z, v.yaw)}!` : r.hall ? rad + '!' : rad), UTROP.tid); return k.id;
  }
  // En säker och färsk kontakt utanför basen: då är det inte lugnt längre.
  const kontakt = v => (v.sedda || []).some(m => m.mal && !m.osaker && m.t <= UTROP.farsk && platsFor(v.platser, m.x, m.z) !== 'bas');
  // Ger id på det som sades, annars null.
  function uppdatera(dt, v) {
    t += dt; const kamrater = (v.kamrater || []).filter(s => s.namn && s.lever);
    if ((sokT -= dt) <= 0) {
      sokT = 0.4; let nu = false;
      for (const m of v.sedda || []) { if (m.osaker || m.t > UTROP.farsk || !m.mal) continue; const id = platsFor(v.platser, m.x, m.z) || (v.iVete && v.iVete(m.x, m.z) ? 'vete' : null); if (id !== 'bas') nu = true; if (id && RADER[id]) handelse(id, { x: m.x, z: m.z }); }
      if (nu) sedd = t; else if (v.lugn && t - sedd > UTROP.lugnt) handelse('lugnt');
    }
    if (ko.some(k => k.id === 'lugnt') && (!v.lugn || t - sedd <= UTROP.lugnt || kontakt(v))) ko = ko.filter(k => k.id !== 'lugnt');      // felet hittades av ChatGPT (Utrop_Kokontroll V1)
    ko = ko.filter(k => t - k.t < (k.prio >= UTROP.viktig ? UTROP.vantarViktig : UTROP.vantar) || t < UTROP.borja); if (!ko.length || v.spelar === false || !kamrater.length) return null;
    ko.sort((a, b) => b.prio - a.prio || b.t - a.t); if (!v.ledigt && ko[0].prio < UTROP.bryter) return null; return t < (ko[0].prio >= UTROP.viktig ? nastViktig : nast) ? null : sag(ko.shift(), kamrater, v);
  }
  return { nollstall, handelse, uppdatera, get ko() { return ko; } };
}
