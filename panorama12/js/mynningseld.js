// Panorama 12 – mynningsflamman. En egen fil, så att den går att ändra utan att röra resten av effekterna.
//   Eget vapen:  en stjärna av korta lågor runt mynningen, där den längsta pekar dit pipan pekar, ett sken på det som är nära och lite rök.
//   Andras vapen: en ljusare flamma som pekar åt rätt håll. Långt bort ritas den större än i verkligheten, så att den alltid syns på en telefon.
// Bilderna är de som redan finns i studions effektbild. Studions gemensamma effektmodul används oförändrad.
// Lågans vinkel räknas här: modulens egen vinkel för "strak" blir spegelvänd, och då pekade lågan bakåt.
import { FX_V2 } from './delat/effekter_v2d_defs.js';
import { I } from './installningar.js';

export const MYNNINGSELD = {
  egen: { sken: 0.85, stjarna: 0.8, kula: 0.3, lagor: 5, langd: 0.3, langst: 0.46, tid: 0.085, sikte: 0.8 },      // meter och sekunder. sikte = så stor del av storleken som blir kvar när man siktar
  kikare: { storlek: 1.05, sken: 0.62, styrka: 0.3 },                                                             // andras flamma i kikarsiktets bild: storleken, och skenet runt den mindre och svagare (det syntes som en ring)
  andra: { sken: 1.5, stjarna: 1.9, kula: 0.7, langd: 1.25, tid: 0.12, storst: 6 },                               // storst = så många gånger större än i verkligheten flamman högst ritas långt bort
  rok: 0.3, rokpaus: 0.13, skur: 0.35                                                                               // rökens täthet, sekunder mellan puffarna när någon skjuter många skott i rad, och så stor del av tätheten som då blir kvar (annars skymmer den målet)
};
const K = () => 1 / (FX_V2.storlek_skala || 1), HET = [2.3, 1.9, 1.2], ORANGE = [1.5, 0.62, 0.14], ROK = [0.74, 0.72, 0.68];

// Det som sitter i själva mynningen. f = storleken, t = tiden, a = måtten ovan.
const karna = (a, f, rok) => {
  const k = K() * f, L = [
    { grupp: 'glod', add: 1, antal: 1, liv: a.tid, fart: 0, kon: 0, rotvar: 0, skarmtak: 'glod', storlek: [a.sken * k, a.sken * 1.15 * k], farg0: [1.15, 0.72, 0.32, 0.62 * (a.styrka ?? 1)], farg1: [0.9, 0.35, 0.08, 0] },
    { grupp: 'stjarna', add: 1, antal: 1, liv: a.tid * 0.8, fart: 0, kon: 0, rotvar: 0.5, skarmtak: 'glod', storlek: [a.stjarna * k, a.stjarna * 1.35 * k], farg0: [...HET, 1], farg1: [...ORANGE, 0] },
    { grupp: 'eldklot', add: 1, antal: 1, liv: a.tid, fart: 1.5, kon: 0, drag: 4, storlek: [a.kula * 0.7 * k, a.kula * 1.3 * k], farg0: [2, 1.6, 1, 1], farg1: [1.2, 0.45, 0.1, 0] }];
  if (rok) L.push({ grupp: 'rok', add: 0, antal: 2, min: 1, liv: 0.75, fart: 2.2, kon: 14, drag: 3.2, lyft: 0.3, vind: true, in: 0.2, storlek: [a.kula * 0.6 * k, a.kula * 2.4 * k], farg0: [...ROK, rok], farg1: [...ROK, 0] });
  return L;
};
const laga = d => [{ grupp: 'mynning', add: 1, antal: 1, liv: d.tid, fart: 0, kon: 0, rot0: d.rot, rotvar: 0, storlek: [d.langd * K(), d.langd * 1.18 * K()], farg0: [...HET, 1], farg1: [...ORANGE, 0] }];

const E = FX_V2.effekter, gemensamt = { skala: () => 1, valj: d => karna(d.matt, d.f, d.rok) };
E.p12_flamma_egen = { id: 'p12.mynningsflamma.egen', budget: { max_partiklar: 8, draw_calls: 1 }, blixt: { liv_s: 0.075, intensitet: 26, radie_m: 9, farg: '#ffc27a' }, ...gemensamt };
E.p12_flamma_film = { id: 'p12.mynningsflamma.film', budget: { max_partiklar: 8, draw_calls: 1 }, blixt: { liv_s: 0.13, intensitet: 4, radie_m: 7, farg: '#ffb066' }, skala: () => 1, valj: d => karna(d.matt, d.f, d.rok).filter(l => l.grupp === 'rok') };      // närbilden i kulreprisen (js/repris.js): bara röken och ett svagare ljus. Flamman ritar filmen själv, för kameran är alldeles intill pipan
E.p12_flamma_nara = { id: 'p12.mynningsflamma.nara', budget: { max_partiklar: 8, draw_calls: 1 }, blixt: { liv_s: 0.09, intensitet: 34, radie_m: 11, farg: '#ffc27a' }, ...gemensamt };
E.p12_flamma_langt = { id: 'p12.mynningsflamma.langt', budget: { max_partiklar: 8, draw_calls: 1 }, ...gemensamt };
E.p12_laga = { id: 'p12.mynningsflamma.laga', budget: { max_partiklar: 1, draw_calls: 1 }, skala: () => 1, valj: laga };

// Hur många gånger större flamman ska ritas för att skenet ska bli minst I.flammaMinst bildpunkter. ppm = bildpunkter per meter där skytten står.
export const forstoring = (ppm, minst, sken = MYNNINGSELD.andra.sken, storst = MYNNINGSELD.andra.storst) => Math.max(1, Math.min(storst, minst / Math.max(1e-6, ppm * sken)));

// iSiktet(pos): bildpunkter per radian när skytten syns i kikarsiktets bild, annars 0 (js/effekter.js).
export function skapaMynningseld(THREE, fx, kamera, renderer, iSiktet = () => 0) {
  const kp = new THREE.Vector3(), v = new THREE.Vector3(), r = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), hoger = new THREE.Vector3(), upp = new THREE.Vector3(), kq = new THREE.Quaternion();
  let klocka = 0; const sist = { egen: [-9, -9], andra: [-9, -9] };      // [senaste skottet, senaste rökpuffen]
  function tathet(vem) { const s = sist[vem], M = MYNNINGSELD, skur = klocka - s[0] < 0.25; s[0] = klocka; if (klocka - s[1] <= M.rokpaus) return 0; s[1] = klocka; return M.rok * (skur ? M.skur : 1); }
  // En låga med foten i mynningen och spetsen åt vinkeln v på skärmen (0 = höger, 90° = uppåt).
  function tunga(pos, vinkel, langd, tid) { a.copy(pos).addScaledVector(hoger, Math.cos(vinkel) * langd * 0.36).addScaledVector(upp, Math.sin(vinkel) * langd * 0.36); fx.spela('p12_laga', { pos: a.clone(), rot: vinkel - Math.PI / 2, langd, tid }); }
  // egen = spelarens eget vapen. siktar = 0–1, hur långt vapnet är uppe vid ögat.
  function mynning(pos, riktning, egen = false, siktar = 0) {
    kamera.getWorldPosition(kp); kamera.getWorldQuaternion(kq); hoger.set(1, 0, 0).applyQuaternion(kq); upp.set(0, 1, 0).applyQuaternion(kq);
    r.copy(riktning).normalize(); v.copy(pos).sub(kp); const d = Math.max(0.2, v.length()), sida = Math.min(1, b.copy(v).multiplyScalar(1 / d).cross(r).length());      // sida: 1 = flamman ses från sidan, 0 = rakt framifrån eller bakifrån
    a.copy(pos).project(kamera); b.copy(pos).addScaledVector(r, Math.min(0.1, d * 0.1)).project(kamera); const vinkel = Math.atan2((b.y - a.y) / kamera.aspect, b.x - a.x), S = I.flammaStorlek;
    if (egen) {
      const M = MYNNINGSELD.egen, f = S * (1 - (1 - M.sikte) * siktar), rok = tathet('egen');
      fx.spela('p12_flamma_egen', { pos, riktning: r, matt: M, f, rok });
      const bas = Math.random() * 0.7;      // med vapnet vid ögat ritas inte den långa lågan: den skulle ligga framför målet i siktet
      for (let i = siktar > 0.5 ? 1 : 0; i < M.lagor; i++) tunga(pos, vinkel + (i ? bas + i * 2 * Math.PI / M.lagor + (Math.random() - 0.5) * 0.5 : 0), (i ? M.langd * (0.75 + Math.random() * 0.5) : M.langst) * f, M.tid * (0.8 + Math.random() * 0.4));
      return;
    }
    const M = MYNNINGSELD.andra, iS = iSiktet(pos), ppm = (iS || renderer.domElement.clientHeight / 2 * kamera.projectionMatrix.elements[5]) / d, KI = MYNNINGSELD.kikare, kik = iS && d > 45, f = S * (kik ? KI.storlek : 1) * forstoring(ppm, I.flammaMinst), rok = tathet('andra');
    fx.spela(d < 45 ? 'p12_flamma_nara' : 'p12_flamma_langt', { pos, riktning: r, matt: kik ? { ...M, sken: M.sken * KI.sken, styrka: KI.styrka } : M, f, rok });
    if (sida > 0.25) { tunga(pos, vinkel, M.langd * f * Math.max(0.5, sida), M.tid); for (const s of [-1, 1]) tunga(pos, vinkel + s * (1.25 + Math.random() * 0.5), M.langd * f * 0.5, M.tid * 0.8); }      // från sidan: en lång låga framåt och två korta åt sidorna
    else for (let i = 0; i < 3; i++) tunga(pos, Math.PI / 2 + i * 2 * Math.PI / 3 + (Math.random() - 0.5) * 0.7, M.langd * f * 0.55, M.tid);      // rakt mot en: en stjärna
  }
  return { mynning, uppdatera(dt) { klocka += dt; } };
}
