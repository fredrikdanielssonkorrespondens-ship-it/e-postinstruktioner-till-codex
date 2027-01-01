// Panorama 12 – bilden inne i ett sikte. Världen ritas en gång till med smalare synfält och visas bara på siktets lins.
// Då förstoras det man ser genom siktet, medan allt runtomkring är som vanligt. Kan användas till vilket sikte som helst.
import { SIKTNARA, naraFor } from './bana/siktnara.js';
// Grafiken skiljer på djup med ett begränsat antal steg, och stegen blir glesare ju närmare kameran de börjar. Började siktets bild 30 cm från ögat var ett steg 2 cm på 315 meter.
// Fönsterfoder, hörnstenar och bjälkar sitter bara 1–2 cm utanför väggen, så de bytte plats med väggen hela tiden och blinkade (Fredrik 1 januari). Är det fritt framför ögat börjar bilden därför längre fram.
export const NARPLAN = { fritt: 2, nara: 0.3 };      // meter
export function skapaSiktbild(THREE, { renderer, scen, kamera, fritt = null }) {
  const rt = new THREE.WebGLRenderTarget(256, 256, { type: THREE.HalfFloatType, samples: 2, stencilBuffer: false }), kam = new THREE.PerspectiveCamera(20, 1, 0.3, kamera.far), fram = new THREE.Vector3(0, 0, -1), q = new THREE.Quaternion(), blick = new THREE.Vector3();
  rt.texture.generateMipmaps = false; let anrop = 0, trianglar = 0;
  // Siktets kamera: samma öga som spelaren, men riktad som siktet och med siktets smala synfält.
  function stall(rikt, tanHalv) {
    kamera.updateMatrixWorld(); kamera.matrixWorld.decompose(kam.position, kam.quaternion, kam.scale); kam.scale.set(1, 1, 1); kam.quaternion.multiply(q.setFromUnitVectors(fram, rikt));
    const fov = Math.max(0.5, 2 * Math.atan(tanHalv) * 180 / Math.PI), near = fritt && fritt(kam.position, blick.copy(fram).applyQuaternion(kam.quaternion), NARPLAN.fritt, tanHalv) ? NARPLAN.fritt : NARPLAN.nara;
    if (Math.abs(kam.fov - fov) > 0.001 || kam.near !== near) { kam.fov = fov; kam.near = near; kam.updateProjectionMatrix(); } kam.updateMatrixWorld();
  }
  // ---- vad ligger under hårkorset? ----
  // Träffytorna är enkla former, och skydden också. Därför kunde en hjälm som syntes över en vall ändå räknas som dold. När man skjuter genom kikaren
  // ritas de allra närmaste bildpunkterna runt hårkorset en gång till, med varje fiende i en egen ren färg. Syns en fiende där är det en träff: det man ser är det man träffar.
  const RUTA = 11, provrt = new THREE.WebGLRenderTarget(RUTA, RUTA, { samples: 0 }), prov = new Uint8Array(RUTA * RUTA * 4);
  // maska(true) ger fienderna sina färger och svarar med en funktion från färg till soldat, maska(false) ger tillbaka deras vanliga utseende. radie = så många av bildens punkter från mitten som räknas.
  function under(rikt, tanHalv, dolj, maska, radie) {
    stall(rikt, tanHalv); const W = rt.width, syntes = dolj.visible, skugga = renderer.shadowMap.autoUpdate, R = Math.min((RUTA - 1) / 2, Math.max(1, radie)); let bast = null, bd = 1e9; dolj.visible = false; renderer.shadowMap.autoUpdate = false;
    const vem = maska(true); SIKTNARA.value = naraFor(tanHalv); try {
      kam.setViewOffset(W, W, (W - RUTA) / 2, (W - RUTA) / 2, RUTA, RUTA); renderer.info.render.frame++; renderer.setRenderTarget(provrt); renderer.render(scen, kam); renderer.readRenderTargetPixels(provrt, 0, 0, RUTA, RUTA, prov);
      for (let j = 0; j < RUTA; j++) for (let i = 0; i < RUTA; i++) { const d = Math.hypot(i - (RUTA - 1) / 2, j - (RUTA - 1) / 2); if (d > R + 0.01 || d >= bd) continue; const k = (j * RUTA + i) * 4, s = vem(prov[k], prov[k + 1], prov[k + 2]); if (s) { bd = d; bast = s; } }
    } finally { SIKTNARA.value = 0; renderer.setRenderTarget(null); kam.clearViewOffset(); maska(false); dolj.visible = syntes; renderer.shadowMap.autoUpdate = skugga; }
    return bast;
  }
  return {
    under, kamera: kam,
    textur: rt.texture, storlek(px) { if (rt.width !== px) rt.setSize(px, px); }, get anrop() { return anrop; }, get trianglar() { return trianglar; }, get fov() { return kam.fov; }, get pixelkvot() { return renderer.getPixelRatio(); }, get bildstorlek() { return rt.width; },
    // rikt = siktets riktning i kamerans mått (längd 1). tanHalv = linsens halva synvinkel (tangens) delad med förstoringen. dolj = det som inte ska synas (vapnet).
    // fore(siktkamera) körs precis innan bilden ritas: där kan banan välja detaljnivå efter siktets kamera och förstoring.
    rita(rikt, tanHalv, dolj, fore = null) {
      stall(rikt, tanHalv);
      const syntes = dolj.visible, skugga = renderer.shadowMap.autoUpdate; dolj.visible = false; renderer.shadowMap.autoUpdate = false;       // skuggorna är redan ritade för den stora bilden
      // Three räknar om ett skeletts leder en gång per bildruta, och håller reda på det med ett löpnummer. Skuggorna i den stora bilden
      // gör att numret redan stämmer när siktets bild ritas, och då ritades soldaters kroppar här med förra bildrutans hållning
      // (geväret, som inte har leder, var rätt). Stega numret, så räknas lederna om också för den här bilden.
      renderer.info.render.frame++; if (fore) fore(kam);
      SIKTNARA.value = naraFor(tanHalv); renderer.setRenderTarget(rt); renderer.render(scen, kam); SIKTNARA.value = 0; anrop = renderer.info.render.calls; trianglar = renderer.info.render.triangles; renderer.setRenderTarget(null); dolj.visible = syntes; renderer.shadowMap.autoUpdate = skugga;
    }
  };
}
