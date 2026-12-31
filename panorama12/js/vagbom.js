// Panorama 12 – vägbommen vid infarten till den tyska basen (Fredrik 30 december, bild 7: "en militär bom för att öppna och sänka för att släppa in och ut fordon").
// Den går upp när lastbilen startar och ner igen när bilen har passerat. I spelet för två står den stängd, och bredvid finns plats att gå förbi.
// bana.bom = { x, y, z, vrid, lut, lada }: gångjärnet, vridningen, vägens lutning längs bommen och den stängda bommens låda (N/front8.py).
//
// skapaBomgang är ren räkning och provas i tester/vagbom.test.mjs.
export const BOM = { vinkel: 80 * Math.PI / 180, upp: 2.1, ner: 2.9, vanta: 1.0, nara: 34, fri: 5.2, gung: 0.022, ga: 0.35 };      // s, s, s innan den går ner, m: så nära måste bilen vara för att den ska öppnas, m: så långt förbi måste bilen vara. Över ga (andel uppe) går det att gå under den

export const BOMLJUD = ['bom_upp', 'bom_ner', 'bom_duns', 'bom_kedja'];      // knarr upp (2,1 s) och ner (2,9 s), dunsen mot stödet och kedjan (Spelstudions AQ V1). Ligger i banans paket

// av(): hur långt bilen är från bommen i meter, eller null när ingen bil kör. Har bilen stannat under bommen står den kvar uppe.
export function skapaBomgang(av) {
  const T = { u: 0, fas: 'nere', t: 0, minst: Infinity, klar: false };      // klar: bilen har passerat, och bommen öppnas inte igen för samma bil medan den kör därifrån
  function nollstall() { Object.assign(T, { u: 0, fas: 'nere', t: 0, minst: Infinity, klar: false }); }
  function steg(dt) {
    const d = av(); T.t += dt;
    if (d === null || d > BOM.nara * 1.3) T.klar = false;
    if (T.fas === 'nere') { if (d !== null && d < BOM.nara && (!T.klar || d < BOM.fri)) { T.fas = 'upp'; T.t = 0; T.minst = d; return 'upp'; } return null; }
    if (d !== null) T.minst = Math.min(T.minst, d);
    if (T.fas === 'upp') { T.u = Math.min(1, T.u + dt / BOM.upp); if (T.u >= 1) { T.fas = 'uppe'; T.t = 0; } return null; }
    if (T.fas === 'uppe') { if (d !== null && d < BOM.fri) T.t = 0; if (d !== null ? T.minst < BOM.fri && d > BOM.fri && T.t > BOM.vanta : T.t > BOM.vanta * 3) { T.fas = 'ner'; T.t = 0; T.klar = d !== null; return 'ner'; } return null; }
    if (d !== null && d < BOM.fri) { T.fas = 'upp'; T.klar = false; return 'upp'; }      // någon kör in under den igen
    T.u = Math.max(0, T.u - dt / BOM.ner); if (T.u <= 0) { T.fas = 'nere'; T.t = 0; T.minst = Infinity; return 'slag'; } return null;
  }
  // Vinkeln: mjuk start och mjukt stopp, och ett litet efterslag när den har nått stödet.
  const vinkel = () => { const u = T.u, m = u * u * (3 - 2 * u); return m * BOM.vinkel + (T.fas === 'nere' && T.t < 1.4 && T.minst === Infinity ? BOM.gung * Math.exp(-T.t * 3.2) * Math.abs(Math.sin(T.t * 11)) : 0); };
  return { T, steg, nollstall, vinkel };
}

// nivaer = tre modeller med gångjärnet i nollpunkten och bommen längs +x. B.bil() = lastbilens läge { fas, x, z } eller null.
export function skapaVagbom(THREE, { grupp, nivaer, bom, K = null }) {
  const B = { bil: null, ljud: null };      // sätts av js/huvud.js när lastbilen och ljudet finns
  const rot = new THREE.LOD(); rot.name = 'vagbom'; rot.position.set(bom.x, bom.y, bom.z); rot.rotation.order = 'YXZ'; rot.rotation.y = bom.vrid;
  nivaer.forEach((n, i) => { n.scene.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); rot.addLevel(n.scene, [0, 25, 60][i]); });
  const p1 = new THREE.Vector3(), p2 = new THREE.Vector3();      // avståndet räknas med siktets förstoring, som för lastbilen
  rot.update = kam => { const d = p1.setFromMatrixPosition(kam.matrixWorld).distanceTo(p2.setFromMatrixPosition(rot.matrixWorld)) * Math.tan((kam.fov || 60) * Math.PI / 360) / 0.577, n = Math.min(rot.levels.length - 1, d > 60 ? 2 : d > 25 ? 1 : 0); rot.levels.forEach((l, i) => { l.object.visible = i === n; }); };
  grupp.add(rot); const lada = K && bom.lada ? K.laggLada({ namn: 'bom', ...bom.lada }) : null, hel = lada && { ga: lada.ga, kula: lada.kula, sikt: lada.sikt };
  const G = skapaBomgang(() => { const b = B.bil && B.bil(); if (!b) return null; const d = Math.hypot(b.x - bom.x, b.z - bom.z); return b.fas === 'kor' || (b.fas === 'star' && d < BOM.fri) ? d : null; }), stall = () => { rot.rotation.z = G.vinkel() + (bom.lut || 0) * (1 - G.T.u); if (lada) { const uppe = G.T.u > BOM.ga; lada.ga = hel.ga && !uppe; lada.kula = hel.kula && !uppe; } };
  const lat = (namn, volym, vanta = 0) => { if (B.ljud && B.ljud.spela) B.ljud.spela(namn, { pos: p2.set(bom.x, bom.y, bom.z).clone(), ref: 7, volym, slump: 0.03, fordrojning: vanta, vag: 'andra' }); };
  function steg(dt) { const h = G.steg(dt); if (h === 'upp' && G.T.u < 0.3) { lat('bom_kedja', 0.6); lat('bom_upp', 1.7, 0.05); } if (h === 'ner') lat('bom_ner', 1.7); if (h === 'slag') { lat('bom_duns', 1.3); lat('bom_kedja', 0.45, 0.1); } if (G.T.fas !== 'nere' || G.T.t < 1.5) stall(); }
  function nollstall() { G.nollstall(); stall(); }
  stall(); return Object.assign(B, { steg, nollstall, rot, G, lada });
}
