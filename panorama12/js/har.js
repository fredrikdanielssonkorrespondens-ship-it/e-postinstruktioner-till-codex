// Panorama 12 – håret på den som tappar hjälmen eller mössan. Egen del, används av js/hjalm.js.
// Under hjälmen slutar soldaternas huvud platt. Här är resten av skallen med kortklippt hår: bakåtkammat uppe, snaggat på sidorna, med ett riktigt hårfäste och en kant som tunnar ut
// strå för strå (Fredrik 31 december: fallen ska se riktiga ut, och reprisen visar huvudet på två meters håll). Måtten är tagna på huvudena i soldatfilerna (m, viloläget).
const MITT = { z: -0.01, ekv: 1.728, topp: 1.803, bak: -0.03 };      // mitten av huvudet, höjden där skallen är bredast, hjässan, och så långt bakåt hjässan ligger
//              grader från näsan:  0      15     30     45     60     75     90     105    120    135    150    165    180
const RADIE = [0.0865, 0.0885, 0.0905, 0.0885, 0.0835, 0.0775, 0.0755, 0.0835, 0.0955, 0.1065, 0.1195, 0.1295, 0.1335];
const FASTE = [1.7270, 1.7275, 1.7285, 1.7300, 1.7220, 1.7000, 1.6840, 1.7060, 1.6900, 1.6560, 1.6400, 1.6330, 1.6310];      // hårfästet: pannan, vikarna vid tinningen, polisongen framför örat, över örat, nacken
const las = (l, a) => { const x = Math.min(12, Math.abs(a) / (Math.PI / 12)), i = Math.min(11, Math.floor(x)), f = x - i, m = f * f * (3 - 2 * f); return l[i] + (l[i + 1] - l[i]) * m; };
export const HARFARG = [[56, 38, 23], [80, 56, 33], [38, 28, 20], [106, 80, 48]];

// Amerikanernas huvuden sitter två centimeter längre fram och är lite smalare
export const HARFORM = { tysk: { dz: 0, sx: 1, dy: 0 }, usa: { dz: 0.02, sx: 0.955, dy: -0.004 } };

export function skapaHar(THREE) {
  const former = {}; const bygg = form => {
  const F0 = HARFORM[form], SEG = 40, RAD = 11, pos = [], uv = [], uv1 = [], ix = [];
  for (let i = 0; i <= SEG; i++) {
    const a = (i / SEG - 0.5) * Math.PI * 2, R = las(RADIE, a), y0 = las(FASTE, a), sx = Math.sin(a), cz = Math.cos(a);
    for (let j = 0; j <= RAD; j++) {
      const t = j === 1 ? 0.055 : j / RAD, w0 = y0 < MITT.ekv ? (MITT.ekv - y0) / (MITT.ekv - y0 + 0.13) : 0, st = y0 < MITT.ekv ? 0 : Math.asin(Math.min(0.95, (y0 - MITT.ekv) / (MITT.topp - MITT.ekv))) / (Math.PI / 2); let r, y;
      if (t < w0) { const u = t / w0; y = y0 + (MITT.ekv - y0) * u; const smal = Math.abs(a) > 1.9 ? 0.23 * (Math.abs(a) - 1.9) / 1.24 : 0; r = R * (1 - smal * (1 - u) * (1 - u)); }      // nacken smalnar neråt
      else { const u = (w0 < 1 ? (t - w0) / (1 - w0) : 1), v = (st + (1 - st) * u) * Math.PI / 2; y = MITT.ekv + (MITT.topp - MITT.ekv) * Math.sin(v) ** 0.93; r = R * Math.cos(v) ** 0.8; }
      const tjock = 0.0035 * Math.min(1, t * 5) * (0.6 + 0.4 * Math.sin(Math.min(1, Math.max(0, (y - 1.70) / 0.09)) * Math.PI / 2)), k = (r + tjock) / Math.max(r, 1e-4); const x = sx * r * k, z = MITT.z + cz * r * k + (MITT.bak - 0) * 0.55 * Math.max(0, (y - MITT.ekv) / (MITT.topp - MITT.ekv)) ** 2 * (1 - r / R * 0.4); y += tjock;
      pos.push(x * F0.sx, y + (t < 0.3 ? F0.dy * (1 - t / 0.3) : 0), z + F0.dz); uv.push(Math.atan2(y - 1.69, z + 0.03) / 3.0, Math.asin(Math.max(-1, Math.min(1, x / 0.093))) / 1.9); uv1.push(i / SEG * 9, t);
    }
  }
  for (let i = 0; i < SEG; i++) for (let j = 0; j < RAD; j++) { const a = i * (RAD + 1) + j, b = a + RAD + 1; ix.push(a, b, b + 1, a, b + 1, a + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('uv1', new THREE.Float32BufferAttribute(uv1, 2)); geo.setIndex(ix); geo.computeVertexNormals();
  { const n = geo.attributes.normal, s = SEG * (RAD + 1); for (let j = 0; j <= RAD; j++) { const x = n.getX(j) + n.getX(s + j), y = n.getY(j) + n.getY(s + j), z = n.getZ(j) + n.getZ(s + j), l = Math.hypot(x, y, z) || 1; n.setXYZ(j, x / l, y / l, z / l); n.setXYZ(s + j, x / l, y / l, z / l); } }      // skarven i nacken
  // Botten under håret: tät, mörk och två millimeter innanför. Huvudets nät slutar ojämnt under hjälmen, och där såg man rakt igenom
  const under = new THREE.BufferGeometry(); { const n = geo.attributes.normal, q = pos.slice(); for (let i = 0; i < q.length / 3; i++) { q[i * 3] -= n.getX(i) * 0.002; q[i * 3 + 1] -= n.getY(i) * 0.002; q[i * 3 + 2] -= n.getZ(i) * 0.002; } const u = []; for (let i = 0; i <= SEG; i++) { const o = i * (RAD + 1) * 3, a = Math.abs(i / SEG - 0.5) * Math.PI * 2, bak = a > 1.35 ? Math.max(0, Math.min(1, (2.75 - a) / 0.6)) : 0; q[o] = q[o + 3] * (1 - 0.05 * bak); q[o + 1] = q[o + 4] - 0.03 * bak; q[o + 2] = (q[o + 5] - F0.dz) * (1 - 0.05 * bak) + F0.dz; }      // bakom öronen går den ner under hårfästet, innanför huden
    for (let i = 0; i < SEG; i++) for (let j = 0; j < RAD; j++) { const a = i * (RAD + 1) + j, b = a + RAD + 1; u.push(a, b, b + 1, a, b + 1, a + 1); } under.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); under.setAttribute('normal', n); under.setIndex(u); }
  // Pannans hud bakom hålen: samma färg som ansiktet (js/hjalm.js ger den en punkt i ansiktets bild)
  const pannaP = [], pannaI = []; { const S = 18, W = 1.5; for (let i = 0; i <= S; i++) { const a = (i / S - 0.5) * 2 * W, R = las(RADIE, a), y1 = las(FASTE, a) + 0.012; for (let j = 0; j < 4; j++) { const t = j / 3, y = 1.689 + (y1 - 1.689) * t, r = R - 0.016 * (1 - t) ** 1.4 - 0.0028; pannaP.push(Math.sin(a) * r * F0.sx, y, MITT.z + F0.dz + Math.cos(a) * r); } } for (let i = 0; i < S; i++) for (let j = 0; j < 3; j++) { const a = i * 4 + j, b = a + 4; pannaI.push(a, b, b + 1, a, b + 1, a + 1); } }
  function panna(u, v, farg) { const g = new THREE.BufferGeometry(), n = pannaP.length / 3; if (farg) g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n * farg.length }, (_, i) => farg[i % farg.length]), farg.length)); g.setAttribute('position', new THREE.Float32BufferAttribute(pannaP, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(Array.from({ length: n * 2 }, (_, i) => i % 2 ? v : u), 2)); g.setIndex(pannaI); g.computeVertexNormals(); return g; }
  return { geo, under, panna }; };
  // Stråna och kanten ritas en gång, första gången någon tappar hjälmen
  let bilder = null; const slump = f => { let s = f; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
  function rita() {
    if (bilder) return bilder; const duk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }, tex = (c, kanal, farg) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.channel = kanal; if (farg) t.colorSpace = THREE.SRGBColorSpace; return t; };
    const [c, g] = duk(256, 256), r = slump(77); g.fillStyle = '#7d7d7d'; g.fillRect(0, 0, 256, 256); g.lineCap = 'round';
    for (let i = 0; i < 2600; i++) { const x = r() * 256, y = r() * 256, l = 26 + r() * 60, b = (r() - 0.5) * 9, v = Math.round(80 + r() * 112); g.strokeStyle = `rgba(${v},${v},${v},0.42)`; g.lineWidth = 0.6 + r() * 1.1; for (const dy of [-256, 0, 256]) for (const dx of [-256, 0]) { g.beginPath(); g.moveTo(x + dx, y + dy); g.quadraticCurveTo(x + dx + l / 2, y + dy + b, x + dx + l, y + dy + b * 0.4); g.stroke(); } }
    const [k, h] = duk(256, 256), q = slump(41); h.fillStyle = '#fff'; h.fillRect(0, 0, 256, 256); const gr = h.createLinearGradient(0, 256, 0, 232); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.35, 'rgba(0,0,0,0.7)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); h.fillStyle = gr; h.fillRect(0, 232, 256, 24);
    for (let i = 0; i < 620; i++) { const x = q() * 256, l = 5 + q() * 14, v = q() < 0.55 ? 255 : 0; h.strokeStyle = `rgba(${v},${v},${v},${0.35 + q() * 0.4})`; h.lineWidth = 0.7 + q() * 0.9; for (const dx of [-256, 0, 256]) { h.beginPath(); h.moveTo(x + dx, 256 - q() * 6 - (v ? 2 : 0)); h.lineTo(x + dx + (q() - 0.5) * 5, 256 - l - 3); h.stroke(); } }
    const kant = tex(k, 1); kant.wrapT = THREE.ClampToEdgeWrapping; return bilder = { stra: tex(c, 0, true), hojd: tex(c, 0), kant };
  }
  const mat = [], botten = []; return { form: namn => former[namn] = former[namn] || bygg(namn),
    botten(i) { const n = ((i % HARFARG.length) + HARFARG.length) % HARFARG.length, f = HARFARG[n]; return botten[n] = botten[n] || new THREE.MeshStandardMaterial({ color: new THREE.Color().setRGB(f[0] * 0.75 / 255, f[1] * 0.72 / 255, f[2] * 0.72 / 255, THREE.SRGBColorSpace), roughness: 0.95, side: THREE.DoubleSide }); },
    material(i) { const n = ((i % HARFARG.length) + HARFARG.length) % HARFARG.length; if (mat[n]) return mat[n]; const b = rita(), f = HARFARG[n]; return mat[n] = new THREE.MeshStandardMaterial({ color: new THREE.Color().setRGB(f[0] / 130, f[1] / 130, f[2] / 130, THREE.SRGBColorSpace), map: b.stra, bumpMap: b.hojd, bumpScale: 1.6, alphaMap: b.kant, transparent: true, roughness: 0.72, side: THREE.DoubleSide }); } };
}
