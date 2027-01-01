// Panorama 12 – vindflöjlar på taken: en tupp i smide som vänder näbben mot vinden, som på gårdarna i Normandie.
// Den är trög i gångjärnet, svänger förbi i byarna och gnisslar när den vrids i närheten. Det är samma vind som böjer gräset (js/bana/vind.js),
// så den som tittar upp ser varifrån det blåser. Bara för ögat och örat: inget att gömma sig bakom, och inget skickas till motspelaren.
import { vindVag } from './bana/vind.js';

// Där stången går ner i takåsen: [x, y, z]. En nära där man börjar och en längre bort, för kikarsiktet.
export const FLOJLAR = {
  falt: [[11.41, 9.30, 76.72], [-36.59, 9.37, -93.52]],
  byn: [[-22.61, 8.59, -8.53], [12.64, 11.15, -45.27]],
  prick: [[21.19, 11.16, 138.72], [-11.81, 11.19, -138.48]],
  husbro: [[-45.90, 12.40, 178.58], [-35.42, 62.32, -131.48]]
};
export const FLOJEL = { styv: 6, broms: 1.3, trog: 0.22, nivaer: [14.4, 34.6, 90], ljud: ['vindflojel_1', 'vindflojel_2'], fart: 0.45, paus: [8, 26], ut: 27, ref: 7, volym: 0.6 };
const halv = v => Math.atan2(Math.sin(v), Math.cos(v));

// Varifrån det blåser just nu vid en flöjel: vindens håll, och luften som virvlar runt husen. Vinkel 0 = mot +z, som näbben i modellen.
export function vindhall(t, riktning, fro = 0) { return Math.atan2(-riktning[0], -riktning[1]) + 0.3 * Math.sin(t * 0.37 + fro) + 0.18 * Math.sin(t * 0.93 + 2.1 * fro) + 0.07 * Math.sin(t * 2.3 + 3.3 * fro); }
// Ett litet steg för tuppen s = { v, w } (vinkel och fart). mal = varifrån det blåser, by = hur hårt (0 = stiltje, 1 = en hård by).
export function vrid(s, mal, by, dt) {
  const kraft = FLOJEL.styv * by * by * Math.sin(halv(mal - s.v)); if (Math.abs(s.w) < 0.015 && Math.abs(kraft) < FLOJEL.trog) { s.w = 0; return s; }      // rosten håller emot tills vinden tar i
  s.w += (kraft - FLOJEL.broms * s.w) * dt; const n = FLOJEL.trog * dt; s.w = Math.abs(s.w) <= n ? 0 : s.w - Math.sign(s.w) * n; s.v = halv(s.v + s.w * dt); return s;
}
// Vilken detaljnivå kameran behöver. Kikarsiktet har smal bildvinkel, så där räknas en flöjel långt bort som nära. 3 = för liten för att synas.
export function niva(avstand, fov) { const d = avstand * Math.tan(fov * Math.PI / 360); let i = 0; while (i < 3 && d >= FLOJEL.nivaer[i]) i++; return i; }

// glb = modellen (noderna Fot_lod0–2 och Flojel_lod0–2), vind = banans vind, ljud = spelets ljud.
export function skapaVindflojlar(THREE, { scen, bana, glb, vind, ljud = null, slump = Math.random }) {
  const P = FLOJLAR[bana]; if (!P || !glb) return null; const nat = {}; glb.scene.traverse(o => { if (o.isMesh) { o.material.envMapIntensity = 0.55; nat[o.name] = o; } });
  if (![0, 1, 2].every(i => nat['Fot_lod' + i] && nat['Flojel_lod' + i])) return null; const mitt = new THREE.Vector3(), oga = new THREE.Vector3(); let styrka = 1, sistLjud = -1;
  const lista = P.map(([x, y, z], k) => {
    const grupp = new THREE.LOD(), nivaer = [0, 1, 2].map(i => { const fot = nat['Fot_lod' + i].clone(), tupp = nat['Flojel_lod' + i].clone(); fot.castShadow = tupp.castShadow = false; fot.receiveShadow = tupp.receiveShadow = false; return [fot, tupp]; }), tuppar = nivaer.map(n => n[1]);
    grupp.name = 'vindflojel'; grupp.position.set(x, y, z); for (const n of nivaer) grupp.add(...n); const valj = i => nivaer.forEach((n, j) => { n[0].visible = n[1].visible = j === i; }); valj(2);
    grupp.update = kam => { mitt.setFromMatrixPosition(grupp.matrixWorld); oga.setFromMatrixPosition(kam.matrixWorld); valj(niva(mitt.distanceTo(oga), kam.fov || 60)); };      // varje bild väljer själv: ögat och siktet kan behöva olika
    scen.add(grupp); const fro = 1.7 + k * 2.9, s = { v: vindhall(0, vind ? vind.riktning : [0, -1], fro), w: 0 }; return { x, y, z, fro, s, grupp, tuppar, nasta: 3 + slump() * 9 };
  });
  let tid = 0;
  function uppdatera(dt, lyss = null) {
    dt = Math.min(dt, 0.1); tid += dt; const U = vind && vind.U ? vind.U.value : null, kraft = U ? Math.min(1.3, U.y) * styrka : 0;
    for (const f of lista) {
      const by = kraft > 0 ? kraft * vindVag(f.x, f.z, U.x, 1, vind.riktning)[2] : 0, mal = vindhall(tid, vind ? vind.riktning : [0, -1], f.fro); for (let r = dt; r > 1e-6; r -= 1 / 60) vrid(f.s, mal, by, Math.min(r, 1 / 60));
      for (const t of f.tuppar) t.rotation.y = f.s.v;
      if (ljud && lyss && tid > f.nasta && Math.abs(f.s.w) > FLOJEL.fart && Math.hypot(lyss.x - f.x, lyss.z - f.z) < FLOJEL.ut) { f.nasta = tid + FLOJEL.paus[0] + slump() * (FLOJEL.paus[1] - FLOJEL.paus[0]); sistLjud = sistLjud < 0 ? Math.floor(slump() * 2) : 1 - sistLjud; ljud.spela(FLOJEL.ljud[sistLjud], { pos: { x: f.x, y: f.y + 0.6, z: f.z }, ref: FLOJEL.ref, volym: FLOJEL.volym * Math.min(1, 0.55 + Math.abs(f.s.w) * 0.4), slump: 0.06 }); }
    }
  }
  return { lista, uppdatera, styrka(v) { styrka = Math.max(0, +v || 0); } };
}
