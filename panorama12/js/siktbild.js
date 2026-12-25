// Panorama 12 – bilden inne i ett sikte. Världen ritas en gång till med smalare synfält och visas bara på siktets lins.
// Då förstoras det man ser genom siktet, medan allt runtomkring är som vanligt. Kan användas till vilket sikte som helst.
export function skapaSiktbild(THREE, { renderer, scen, kamera }) {
  const rt = new THREE.WebGLRenderTarget(256, 256, { type: THREE.HalfFloatType, samples: 2, stencilBuffer: false }), kam = new THREE.PerspectiveCamera(20, 1, 0.3, kamera.far), fram = new THREE.Vector3(0, 0, -1), q = new THREE.Quaternion();
  rt.texture.generateMipmaps = false; let anrop = 0, trianglar = 0;
  return {
    textur: rt.texture, storlek(px) { if (rt.width !== px) rt.setSize(px, px); }, get anrop() { return anrop; }, get trianglar() { return trianglar; }, get fov() { return kam.fov; }, get pixelkvot() { return renderer.getPixelRatio(); }, get bildstorlek() { return rt.width; },
    // rikt = siktets riktning i kamerans mått (längd 1). tanHalv = linsens halva synvinkel (tangens) delad med förstoringen. dolj = det som inte ska synas (vapnet).
    // fore(siktkamera) körs precis innan bilden ritas: där kan banan välja detaljnivå efter siktets kamera och förstoring.
    rita(rikt, tanHalv, dolj, fore = null) {
      kamera.updateMatrixWorld(); kamera.matrixWorld.decompose(kam.position, kam.quaternion, kam.scale); kam.scale.set(1, 1, 1); kam.quaternion.multiply(q.setFromUnitVectors(fram, rikt));
      const fov = Math.max(0.5, 2 * Math.atan(tanHalv) * 180 / Math.PI); if (Math.abs(kam.fov - fov) > 0.001) { kam.fov = fov; kam.updateProjectionMatrix(); } kam.updateMatrixWorld();
      const syntes = dolj.visible, skugga = renderer.shadowMap.autoUpdate; dolj.visible = false; renderer.shadowMap.autoUpdate = false;       // skuggorna är redan ritade för den stora bilden
      // Three räknar om ett skeletts leder en gång per bildruta, och håller reda på det med ett löpnummer. Skuggorna i den stora bilden
      // gör att numret redan stämmer när siktets bild ritas, och då ritades soldaters kroppar här med förra bildrutans hållning
      // (geväret, som inte har leder, var rätt). Stega numret, så räknas lederna om också för den här bilden.
      renderer.info.render.frame++; if (fore) fore(kam);
      renderer.setRenderTarget(rt); renderer.render(scen, kam); anrop = renderer.info.render.calls; trianglar = renderer.info.render.triangles; renderer.setRenderTarget(null); dolj.visible = syntes; renderer.shadowMap.autoUpdate = skugga;
    }
  };
}
