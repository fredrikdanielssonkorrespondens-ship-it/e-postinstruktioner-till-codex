// Prov av kollisionen: går inte genom lådor/cylindrar från något håll, glider längs väggar, strålar träffar rätt,
// man kan krypa under ett lågt tak men inte resa sig där. Körs med: node tester/kollision.test.mjs
import { skapaKollision } from '../js/kollision.js';
import { hojd, normal, underlag, NAT } from '../js/mark.js';
let fel = 0, antal = 0; const ok = (v, text) => { antal++; if (!v) { fel++; console.log('FEL:', text); } };
const nara = (a, b, e = 1e-3) => Math.abs(a - b) < e;
{ const k = skapaKollision({ hojd: () => 0 });
  const lada = k.laggLada({ x: 10, z: 5, bx: 3, bz: 1, rot: 0.6, y0: 0, y1: 3, material: 'sten', namn: 'hus' });
  const cyl = k.laggCylinder({ x: -6, z: 0, r: 0.4, y0: 0, y1: 6, material: 'tra', namn: 'trad' });
  // 1. Gå rakt mot lådan från 32 håll, och mot hörnen: man får aldrig hamna inne i den.
  for (let i = 0; i < 32; i++) { const v = i / 32 * Math.PI * 2; let x = 10 + Math.cos(v) * 9, z = 5 + Math.sin(v) * 9;
    for (let s = 0; s < 400; s++) { const d = Math.hypot(10 - x, 5 - z) || 1; const r = k.flytta(x, z, x + (10 - x) / d * 0.06, z + (5 - z) / d * 0.06, 0.32, 0, 1.8); x = r.x; z = r.z; }
    const dx = x - 10, dz = z - 5, lx = dx * Math.cos(0.6) - dz * Math.sin(0.6), lz = dx * Math.sin(0.6) + dz * Math.cos(0.6);
    const ute = Math.abs(lx) >= 3 + 0.32 - 0.02 || Math.abs(lz) >= 1 + 0.32 - 0.02 || Math.hypot(Math.max(0, Math.abs(lx) - 3), Math.max(0, Math.abs(lz) - 1)) >= 0.3;
    ok(ute, 'inne i lådan från håll ' + i + ' (' + lx.toFixed(2) + ', ' + lz.toFixed(2) + ')'); }
  // 2. Snabb rörelse (ett stort steg) går inte heller igenom.
  { const r = k.flytta(10 - 8 * Math.sin(0.6), 5 - 8 * Math.cos(0.6), 10 + 8 * Math.sin(0.6), 5 + 8 * Math.cos(0.6), 0.32, 0, 1.8); const dx = r.x - 10, dz = r.z - 5, lz = dx * Math.sin(0.6) + dz * Math.cos(0.6); ok(lz < -1.2, 'stort steg gick igenom lådan, lz=' + lz.toFixed(2)); }
  // 3. Glider längs väggen: snett mot en rak vägg ska man komma framåt längs den.
  { const k2 = skapaKollision({ hojd: () => 0 }); k2.laggLada({ x: 0, z: -5, bx: 20, bz: 0.5, y0: 0, y1: 3 }); let x = -5, z = 0; for (let s = 0; s < 300; s++) { const r = k2.flytta(x, z, x + 0.03, z - 0.03, 0.32, 0, 1.8); x = r.x; z = r.z; } ok(x > 3 && z > -4.5 - 0.33 && z < -4.5 + 0.34, 'glider inte längs väggen: ' + x.toFixed(2) + ', ' + z.toFixed(2)); }
  // 4. Cylinder (träd)
  { let x = -9, z = 0.05; for (let s = 0; s < 300; s++) { const r = k.flytta(x, z, x + 0.05, z, 0.32, 0, 1.8); x = r.x; z = r.z; } ok(Math.hypot(x + 6, z) >= 0.72 - 0.01, 'gick in i trädet'); ok(x > -5, 'kom inte förbi trädet (ska glida runt): x=' + x.toFixed(2)); }
  // 5. Strålar: mot lådans långsida, mot cylindern, mot marken
  { const t = k.strale(10 - 10 * Math.sin(0.6), 1.5, 5 - 10 * Math.cos(0.6), Math.sin(0.6), 0, Math.cos(0.6), 50); ok(t && nara(t.t, 9, 0.01) && t.material === 'sten', 'stråle mot låda: ' + JSON.stringify(t && t.t)); ok(t && nara(t.nx, -Math.sin(0.6), 0.01) && nara(t.nz, -Math.cos(0.6), 0.01), 'fel normal på lådan'); }
  { const t = k.strale(-20, 1, 0, 1, 0, 0, 50); ok(t && nara(t.t, 13.6, 0.01) && t.material === 'tra' && nara(t.nx, -1, 0.01), 'stråle mot cylinder'); }
  { const t = k.strale(0, 2, 20, 0, -0.1961161, -0.9805807, 100, 'kula'); ok(t && nara(t.y, 0, 0.02) && nara(t.t, 10.198, 0.05) && t.material === 'jord', 'stråle mot marken: ' + JSON.stringify(t)); }
  { const t = k.strale(10, 5, 5, 0, -1, 0, 20); ok(t && nara(t.t, 2, 0.01) && nara(t.ny, 1), 'stråle uppifrån mot lådans tak'); }
  ok(k.fritt(-20, 1, 10, 30, 1, -10, 'sikt') === true, 'fri sikt bredvid hindren'); ok(k.fritt(-20, 1, 0, 0, 1, 0, 'sikt') === false, 'trädet ska skymma');
  // 6. Lågt tak: krypa under går, stå går inte, och man får inte resa sig där.
  { const k3 = skapaKollision({ hojd: () => 0 }); k3.laggLada({ x: 0, z: 0, bx: 2, bz: 2, y0: 1.0, y1: 1.2, material: 'tra', namn: 'tak' });
    let r = k3.flytta(-5, 0, 0, 0, 0.32, 0, 0.5); ok(nara(r.x, 0), 'kunde inte krypa in under taket'); r = k3.flytta(-5, 0, 0, 0, 0.32, 0, 1.8); ok(r.x < -2.3, 'gick stående in under taket');
    ok(k3.blockerad(0, 0, 0.32, 0.3, 1.8) !== null, 'ska inte få resa sig under taket'); ok(k3.blockerad(0, 0, 0.32, 0.3, 0.55) === null, 'liggande ska gå bra under taket'); ok(k3.blockerad(4, 0, 0.32, 0.3, 1.8) === null, 'fritt bredvid taket'); }
  // 7. Låga hinder kliver man över, höga stoppar
  { const k4 = skapaKollision({ hojd: () => 0 }); k4.laggLada({ x: 0, z: 0, bx: 5, bz: 0.2, y0: 0, y1: 0.2 }); const r = k4.flytta(0, -3, 0, 3, 0.32, 0, 1.8); ok(nara(r.z, 3), 'ska kliva över en låg kant'); }
}
// Marken: nätet och formeln ska ge samma höjd i hörnen, och höjden ska vara sammanhängande.
{ const n = NAT.inre; let storst = 0; for (let i = 0; i < 4000; i++) { const x = -170 + (i * 37 % 340), z = -170 + (i * 91 % 340); storst = Math.max(storst, Math.abs(hojd(x, z) - hojd(x + 0.05, z)), Math.abs(hojd(x, z) - hojd(x, z + 0.05))); } ok(storst < 0.06, 'marken har hopp: ' + storst.toFixed(3));
  ok(nara(hojd(n.x0 + 10, n.z0 + 20), n.h[10 * n.nx + 5], 1e-4), 'nätets hörn stämmer inte'); const nn = normal(4, 100); ok(nn.y > 0.9, 'normal'); ok(underlag(4, 120) === 'grus' && underlag(60, 60) === 'jord', 'underlag: ' + underlag(4, 120) + ' ' + underlag(60, 60)); }
console.log(fel ? `KOLLISION: ${fel} FEL av ${antal}` : `KOLLISION: alla ${antal} prov godkända`); process.exit(fel ? 1 : 0);
