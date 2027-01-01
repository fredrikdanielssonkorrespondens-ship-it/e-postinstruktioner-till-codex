// Panorama 12 – sakerna på betet (Bete från ChatGPT): ett zinkkar med vatten på träbockar, en saltsten på en stolpe och komockor i gräset.
// Platserna och måtten står i js/betesregler.js. Karet och stolpen stoppar steg och kulor, lika för båda spelarna och också när djuren är avstängda. Inget skickas mellan telefonerna.
import { hojd, normal as marknormal } from './mark.js';
import { BETESSAKER, sakladorna } from './betesregler.js';

// Hästplatsen i Byn (Hastplats från ChatGPT) är gjord på samma sätt: höhäck, bindbom, hink och spillning ur en egen fil.
export const SAKFIL = { byn: 'modeller/hastplats/hastplats.glb' }, sakfil = bana => SAKFIL[bana] || 'modeller/ko/bete.glb';
export const SAKBILD = { nara: 11, flackar: 15, namn: { ho: 'Vattenho', salt: 'Saltsten', a: 'Komocka_A', b: 'Komocka_B', c: 'Komocka_C', hack: 'Hohack', bom: 'Bindbom', hink: 'Hink', d: 'Spillning_a', e: 'Spillning_b' }, horn: { ho: [0.6, 0.33], hack: [0.556, 0.24], bom: [1, 0.05] } };      // avstånd gånger tangens för halva bildvinkeln: kikarsiktet får den fina nivån fast saken är långt bort
// marken = skottmärkena (js/skottmarken.js). K = kollisionen: lådorna måste läggas in innan soldaternas gångnät räknas.
export function skapaBetessaker(THREE, { scen, K, modell, bana, marken = null }) {
  const P = BETESSAKER[bana]; if (!P || !modell) return null;
  const delar = {}, nrm = { x: 0, y: 1, z: 0 }, A = new THREE.Vector3(), B = new THREE.Vector3(), UPP = new THREE.Vector3(0, 1, 0), N = new THREE.Vector3(), Q = new THREE.Quaternion();
  modell.scene.traverse(o => { const m = o.isMesh && /^(.+)_lod(\d)/.exec(o.name); if (m) { ((delar[m[1]] ||= [[], []])[+m[2]] ||= []).push(o); o.material.envMapIntensity = /vatten/i.test(o.material.name) ? 0.9 : 0.45; } });
  const lista = P.map(([sort, x, z, v = 0]) => {
    const D = delar[SAKBILD.namn[sort]]; if (!D || !D[0].length || !D[1].length) return null;
    const platt = sort.length === 1, c = Math.cos(v), s = Math.sin(v), H = SAKBILD.horn[sort], y = H ? Math.min(...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => hojd(x + a * H[0] * c + b * H[1] * s, z - a * H[0] * s + b * H[1] * c))) : hojd(x, z) + (platt ? 0.004 : -0.02);
    const lod = new THREE.LOD(), nat = D.map((l, i) => l.map(o => { const n = o.clone(); n.position.set(0, 0, 0); n.castShadow = !platt && !i; n.receiveShadow = true; lod.add(n); return n; }));
    lod.name = 'bete_' + sort; lod.position.set(x, y, z); lod.quaternion.setFromAxisAngle(UPP, v); if (platt) { marknormal(x, z, nrm); lod.quaternion.premultiply(Q.setFromUnitVectors(UPP, N.set(nrm.x, nrm.y, nrm.z).normalize())); }
    lod.update = kam => { const d = A.setFromMatrixPosition(lod.matrixWorld).distanceTo(B.setFromMatrixPosition(kam.matrixWorld)) * Math.tan((kam.fov || 60) * Math.PI / 360), i = d < SAKBILD.nara ? 0 : platt && d > SAKBILD.flackar ? 2 : 1; nat.forEach((l, j) => { for (const n of l) n.visible = j === i; }); };
    scen.add(lod); lod.updateMatrixWorld(true); lod.traverse(o => { o.matrixAutoUpdate = false; });
    for (const l of sakladorna([sort, x, z, v], y)) K.laggLada(l); if (marken && !platt) for (const n of nat[0]) marken.laggTillMesh(n, n.matrixWorld);
    return { sort, x, y, z, lod, nat };
  }).filter(Boolean);
  return { lista };
}
