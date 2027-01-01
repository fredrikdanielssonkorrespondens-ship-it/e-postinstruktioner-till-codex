// Panorama 12 – grammofonen på en bänk vid en husvägg, med skivlåda. Skivan snurrar, tonarmen svänger in och veven dras när musiken börjar (js/musik.js).
// Etiketten visar den egna låtens namn. Den ritas bara i den här telefonen och skickas inte vidare.
// Platsen: mitt på bänken (x, z) och rot = åt vilket håll den som sitter på bänken tittar (0 = −z, medsols, som soldaternas riktning).
export const GRAMMOFONPLATS = { falt: { x: -16.02, z: 89.34, rot: 0.07 }, byn: { x: -17.68, z: 11.95, rot: 4.672 }, prick: { x: -5.04, z: 150.4, rot: 1.571 }, husbro: { x: -39.59, z: 181.18, rot: 0.901 } };
export const GRAMMOFON = { filer: ['modeller/grammofon_bank.glb', 'modeller/grammofon_l0.glb', 'modeller/grammofon_l1.glb'], pa: 0.3, sits: 0.47, nara: 5.5, langst: 130, varv: 78 * Math.PI / 30, vila: 0.46 };      // pa: grammofonens plats längs bänken. nara: fin modell innanför så många meter (genom siktet längre)
// Den nya låtens namn på etiketten: högst två rader som får plats i cirkeln.
export function etikettrader(titel) { const o = String(titel || '78 tours').trim().split(/\s+/), r = ['', '']; for (const w of o) { const i = !r[1] && (r[0] + ' ' + w).trim().length <= 15 ? 0 : 1; r[i] = (r[i] + ' ' + w).trim(); } return r.map(q => q.length > 15 ? q.slice(0, 14).trimEnd() + '…' : q).filter(Boolean); }
// Hinder och kulor: bänken är trä, grammofonen är av plåt. Samma lådor hos båda spelarna, också om bilderna saknas.
export function laggHinder(K, { x, z, rot }, mark) {
  const v = Math.PI - rot, c = Math.cos(v), s = Math.sin(v), P = GRAMMOFON.pa; K.laggLada({ x, z, bx: 0.76, bz: 0.2, rot: v, y0: mark - 0.2, y1: mark + 0.62, material: 'tra', namn: 'bänk' });
  K.laggLada({ x: x + P * c + 0.03 * s, z: z - P * s + 0.03 * c, bx: 0.21, bz: 0.17, rot: v, y0: mark + 0.62, y1: mark + 1.08, material: 'metall', sikt: false, ga: false, namn: 'grammofon' });
}
export function skapaGrammofon(THREE, { scen, K, hojd, plats, filer = [] }) {
  const { x, z, rot } = plats, mark = hojd(x, z), g = new THREE.Group(), [bank, l0, l1] = filer; laggHinder(K, plats, mark);
  g.name = 'grammofon'; g.position.set(x, mark, z); g.rotation.y = Math.PI - rot; scen.add(g);      // modellernas framsida är +z
  const skugga = o => { o.traverse(q => { if (q.isMesh) { q.castShadow = q.receiveShadow = true; if (q.isSkinnedMesh) q.frustumCulled = false; } }); return o; }, nivaer = []; let papper = null, yta = null;
  if (bank) { g.add(skugga(bank.scene));      // mjuk skugga på marken under bänken, som står i husets skugga där solen inte ritar någon
    const d = document.createElement('canvas'); d.width = 64; d.height = 32; const p = d.getContext('2d'), u = p.createImageData(64, 32); for (let i = 0; i < 2048; i++) { const a = Math.max(0, Math.abs((i % 64) / 31.5 - 1) - 0.62) / 0.38, b = Math.max(0, Math.abs(Math.floor(i / 64) / 15.5 - 1) - 0.3) / 0.7, v = Math.max(0, 1 - Math.hypot(a, b)); u.data[i * 4 + 3] = 255 * v * v * (3 - 2 * v); } p.putImageData(u, 0, 0);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 0.9), new THREE.MeshBasicMaterial({ color: 0x0b0c08, map: new THREE.CanvasTexture(d), transparent: true, opacity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); s.rotation.x = -Math.PI / 2; s.position.y = 0.05; s.renderOrder = 1; g.add(s); }
  for (const f of [l0, l1]) { if (!f) continue; const m = skugga(f.scene), del = n => m.getObjectByName(n); m.traverse(q => { if (q.material) q.material.envMapIntensity = q.material.name === 'Schellack' ? 0.35 : q.material.name === 'Massing' ? 0.72 : 0.8; }); m.position.set(GRAMMOFON.pa, GRAMMOFON.sits, 0); m.visible = false; g.add(m); nivaer.push({ m, skiva: del('Skiva'), arm: del('Tonarm'), vev: del('Vev'), etikett: del('Etikett') }); }
  function rita(titel) {      // etiketten: guld på färg, ny färg för varje låt
    if (!papper) { papper = document.createElement('canvas'); papper.width = papper.height = 256; yta = new THREE.CanvasTexture(papper); yta.flipY = false; yta.colorSpace = THREE.SRGBColorSpace; yta.anisotropy = 4; const m = nivaer[0].etikett.material.clone(); m.map = yta; for (const n of nivaer) n.etikett.material = m; }
    const p = papper.getContext('2d'), rader = etikettrader(titel); let t = 7; for (const q of String(titel)) t = (t * 31 + q.codePointAt(0)) % 997;
    p.fillStyle = ['#13453d', '#6d2528', '#173656', '#5a3a1e'][t % 4]; p.fillRect(0, 0, 256, 256); p.strokeStyle = p.fillStyle = '#e8cb8d'; p.lineWidth = 2; for (const r of [13, 17, 96, 118, 122]) { p.beginPath(); p.arc(128, 128, r, 0, Math.PI * 2); p.stroke(); }
    p.textAlign = 'center'; p.font = 'bold 22px Georgia, serif'; p.fillText('LES ORMES', 128, 76, 150); p.font = 'bold 19px Georgia, serif'; rader.forEach((q, i) => p.fillText(q, 128, 170 + i * 22, i ? 128 : 160)); p.font = '13px Georgia, serif'; p.fillText('78 TOURS', 128, 98); yta.needsUpdate = true;
  }
  const T = { vinkel: 0, fart: 0, arm: GRAMMOFON.vila, vev: 0, dragT: 9, forra: false, titel: null };
  return { x, z, mark, rot, grupp: g, nivaer, T, ljudpunkt: { x, y: mark + 0.95, z },
    // spelar: musiken går. titel: låtens namn. avst: meter till ögat delat med förstoringen.
    steg(dt, spelar, titel = '', avst = 0) {
      g.visible = avst < GRAMMOFON.langst; if (!g.visible || !nivaer.length) return; nivaer.forEach((n, i) => { n.m.visible = i === (avst > GRAMMOFON.nara && nivaer.length > 1 ? 1 : 0); });
      if (spelar && titel !== T.titel) { T.titel = titel; rita(titel); T.dragT = 0; } else if (spelar && !T.forra) T.dragT = 0; T.forra = spelar; T.dragT += dt;
      T.fart += ((spelar ? 1 : 0) - T.fart) * (1 - Math.exp(-dt / (spelar ? 0.35 : 0.8))); T.vinkel = (T.vinkel - dt * GRAMMOFON.varv * T.fart) % (Math.PI * 2);
      T.arm += ((spelar && T.dragT > 1.1 ? 0 : GRAMMOFON.vila) - T.arm) * (1 - Math.exp(-dt / 0.22)); if (T.dragT < 1.5) T.vev = 2.5 * Math.PI * 2 * (1 - Math.cos(Math.PI * Math.min(1, T.dragT / 1.4))) / 2;      // två och ett halvt varv med veven, sedan ner med nålen
      for (const n of nivaer) { if (!n.m.visible) continue; n.skiva.rotation.y = T.vinkel; n.arm.rotation.y = T.arm; n.vev.rotation.x = T.vev; }
    } };
}
