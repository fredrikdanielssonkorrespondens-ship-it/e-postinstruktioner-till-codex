// Panorama 12 – normandiska gårdshus byggda i kod med Husverkstadens fototexturer (stenväggar, skiffer, tegelpannor, halm).
// Varje hus får väggar, gavlar, sadeltak med utsprång, fönster med luckor, dörr eller port, sockel och skorstenar,
// plus osynliga kollisionslådor så att man varken kan gå eller skjuta igenom.
const RUTA = { vagg: 2.6, tak: 2.3, tegel: 1.3, tra: 1.7 };
const TAKVINKEL = { skiffer: 47, tegelpannor: 40, halm: 52 };
const LUCKFARG = { 'gul-sten': 'lucka_bla', 'gra-sten': 'lucka_rod', 'vit-puts': 'lucka_gron' };

export function byggHus(THREE, B, def, markY, kollision) {
  const langsZ = def.nock === 'z', L = langsZ ? def.d : def.b, W = langsZ ? def.b : def.d, h = def.h;
  const rot = (def.rot || 0) + (langsZ ? Math.PI / 2 : 0), M = B.matris(def.x, markY, def.z, rot);
  const vinkel = (TAKVINKEL[def.tak] || 45) * Math.PI / 180, nock = h + W / 2 * Math.tan(vinkel);
  const vagg = 'vagg:' + def.vagg, tak = 'tak:' + def.tak, rv = RUTA.vagg, x0 = -L / 2, x1 = L / 2, z0 = -W / 2, z1 = W / 2;
  // Vilken sida i husets egna mått motsvarar ett väderstreck?
  const sida = s => langsZ ? { o: 'lang+', v: 'lang-', n: 'gavel+', s: 'gavel-' }[s] : { s: 'lang+', n: 'lang-', o: 'gavel+', v: 'gavel-' }[s];
  // sockel (går ner under marken så att huset står stadigt i en sluttning)
  B.lada('sockel', M, 0, -0.55, 0, L + 0.14, 2.1, W + 0.14, rv, 'xXzZ');
  // väggar
  B.fyrkant(vagg, M, [x0, 0.5, z1], [x1, 0.5, z1], [x1, h, z1], [x0, h, z1], [x0 / rv, 0.5 / rv, x1 / rv, h / rv]);
  B.fyrkant(vagg, M, [x1, 0.5, z0], [x0, 0.5, z0], [x0, h, z0], [x1, h, z0], [-x1 / rv, 0.5 / rv, -x0 / rv, h / rv]);
  B.fyrkant(vagg, M, [x1, 0.5, z1], [x1, 0.5, z0], [x1, h, z0], [x1, h, z1], [-z1 / rv, 0.5 / rv, -z0 / rv, h / rv]);
  B.fyrkant(vagg, M, [x0, 0.5, z0], [x0, 0.5, z1], [x0, h, z1], [x0, h, z0], [z0 / rv, 0.5 / rv, z1 / rv, h / rv]);
  // gavelspetsar
  B.triangel(vagg, M, [x1, h, z1], [x1, h, z0], [x1, nock, 0], [-z1 / rv, h / rv, -z0 / rv, h / rv, 0, nock / rv]);
  B.triangel(vagg, M, [x0, h, z0], [x0, h, z1], [x0, nock, 0], [z0 / rv, h / rv, z1 / rv, h / rv, 0, nock / rv]);
  // tak: två fall med utsprång
  const ut = def.tak === 'halm' ? 0.55 : 0.42, gu = 0.34, rt = RUTA.tak, fall = Math.hypot(W / 2, nock - h) + ut, tj = def.tak === 'halm' ? 0.3 : 0.09;
  const ez = W / 2 + ut * Math.cos(vinkel), ey = h - ut * Math.sin(vinkel), tx0 = x0 - gu, tx1 = x1 + gu, ny = Math.cos(vinkel) * tj, nz = Math.sin(vinkel) * tj;
  for (const s of [1, -1]) {
    const p = (x, z, y) => [x, y, z * s];
    if (s > 0) B.fyrkant(tak, M, p(tx0, ez, ey + ny), p(tx1, ez, ey + ny), p(tx1, 0, nock + ny + 0.03), p(tx0, 0, nock + ny + 0.03), [tx0 / rt, 0, tx1 / rt, fall / rt]);
    else B.fyrkant(tak, M, p(tx1, ez, ey + ny), p(tx0, ez, ey + ny), p(tx0, 0, nock + ny + 0.03), p(tx1, 0, nock + ny + 0.03), [-tx1 / rt, 0, -tx0 / rt, fall / rt]);
    // undersida och takfot (mörkt trä) så att taket får tjocklek
    if (s > 0) B.fyrkant('takfot', M, p(tx1, ez, ey), p(tx0, ez, ey), p(tx0, 0, nock), p(tx1, 0, nock), [0, 0, 1, 1]); else B.fyrkant('takfot', M, p(tx0, ez, ey), p(tx1, ez, ey), p(tx1, 0, nock), p(tx0, 0, nock), [0, 0, 1, 1]);
    if (s > 0) B.fyrkant('takfot', M, p(tx0, ez, ey), p(tx1, ez, ey), p(tx1, ez, ey + ny), p(tx0, ez, ey + ny), [0, 0, 1, 0.1]); else B.fyrkant('takfot', M, p(tx1, ez, ey), p(tx0, ez, ey), p(tx0, ez, ey + ny), p(tx1, ez, ey + ny), [0, 0, 1, 0.1]);
  }
  // vindskivor på gavlarna
  for (const gx of [tx0, tx1]) for (const s of [1, -1]) {
    const d = gx > 0 ? 1 : -1, P = [[gx, ey, ez * s], [gx, nock, 0], [gx, nock + ny + 0.05, 0], [gx, ey + ny + 0.05, ez * s]];
    if (d * s > 0) B.fyrkant('takfot', M, P[0], P[1], P[2], P[3], [0, 0, 1, 0.1]); else B.fyrkant('takfot', M, P[1], P[0], P[3], P[2], [0, 0, 1, 0.1]);
  }
  if (def.tak !== 'halm') B.lada('nockplat', M, 0, nock + ny + 0.05, 0, L + gu * 2, 0.1, 0.34, 1);
  // öppningar: fönster, dörr, port. Alla ritas som påbyggnad utanpå väggen (ingen hålskärning behövs).
  const lucka = LUCKFARG[def.vagg] || 'lucka_bla';
  const paVagg = (vilken, u, y, bredd, hojd, rita) => {         // u = läge längs väggen från mitten
    const lang = vilken.startsWith('lang'), plus = vilken.endsWith('+'), V = lang ? B.matris(u, y, plus ? z1 : z0, plus ? 0 : Math.PI) : B.matris(plus ? x1 : x0, y, -u * (plus ? 1 : -1), plus ? Math.PI / 2 : -Math.PI / 2);
    rita(new THREE.Matrix4().multiplyMatrices(M, V), bredd, hojd);
  };
  const fonster = (Mv, b, hh) => {
    (B.fonster ||= []).push({ M: Mv.clone(), b, hh });                   // till glaset som går sönder (js/glasfonster.js)
    B.lada('omfattning', Mv, 0, hh / 2 + 0.09, 0.03, b + 0.36, 0.2, 0.09, 1); B.lada('omfattning', Mv, 0, -hh / 2 - 0.07, 0.045, b + 0.3, 0.13, 0.13, 1);
    B.lada('omfattning', Mv, -b / 2 - 0.06, 0, 0.02, 0.12, hh, 0.07, 1); B.lada('omfattning', Mv, b / 2 + 0.06, 0, 0.02, 0.12, hh, 0.07, 1);
    B.fyrkant('glas', Mv, [-b / 2, -hh / 2, 0.012], [b / 2, -hh / 2, 0.012], [b / 2, hh / 2, 0.012], [-b / 2, hh / 2, 0.012], [0, 0, 1, 1]);
    B.lada('karm', Mv, 0, 0, 0.02, 0.045, hh, 0.03, 1); B.lada('karm', Mv, 0, hh * 0.18, 0.02, b, 0.04, 0.03, 1); B.lada('karm', Mv, 0, -hh * 0.22, 0.02, b, 0.04, 0.03, 1);
    if (!def.kyrka) for (const s of [-1, 1]) B.lada(lucka, Mv, s * (b / 2 + 0.14 + b * 0.26), 0, 0.04, b * 0.52, hh + 0.04, 0.045, 0.9);
  };
  const dorr = (Mv, b, hh) => {
    B.lada('omfattning', Mv, 0, hh / 2 + 0.11, 0.035, b + 0.44, 0.24, 0.1, 1); B.lada('omfattning', Mv, -b / 2 - 0.08, 0, 0.025, 0.16, hh, 0.08, 1); B.lada('omfattning', Mv, b / 2 + 0.08, 0, 0.025, 0.16, hh, 0.08, 1);
    B.lada('dorr', Mv, 0, 0, 0.03, b, hh, 0.06, RUTA.tra, 'xXYZ'); B.lada('jarn', Mv, b * 0.36, -0.05, 0.075, 0.05, 0.16, 0.03, 1);
    B.lada('omfattning', Mv, 0, -hh / 2 - 0.1, 0.28, b + 0.5, 0.2, 0.56, 1); B.lada('omfattning', Mv, 0, -hh / 2 - 0.3, 0.46, b + 0.8, 0.2, 0.92, 1);
  };
  const port = (Mv, b, hh) => {
    B.lada('bjalke', Mv, 0, hh / 2 + 0.14, 0.05, b + 0.7, 0.28, 0.16, RUTA.tra);
    for (const s of [-1, 1]) { B.lada('port', Mv, s * b / 4, 0, 0.035, b / 2 - 0.02, hh, 0.07, RUTA.tra, 'xXYZ'); for (const yy of [-hh * 0.32, hh * 0.3]) B.lada('jarn', Mv, s * b / 4, yy, 0.078, b / 2 - 0.1, 0.07, 0.02, 1); }
  };
  const dorrSida = def.dorr ? sida(def.dorr) : null, portSida = def.port ? sida(def.port) : null;
  for (const vilken of ['lang+', 'lang-']) {
    let n = Math.max(2, Math.floor(L / 3.1)); if ((vilken === dorrSida || vilken === portSida) && n % 2 === 0) n++;      // udda antal så att dörren hamnar mitt på
    for (let vn = 0; vn < (def.vaningar || 1); vn++) for (let i = 0; i < n; i++) {
      const u = -L / 2 + (i + 0.5) * L / n, y = 1.62 + vn * 2.62, mitt = Math.abs(u) < L / n * 0.5;
      if (vn === 0 && vilken === dorrSida && mitt) { paVagg(vilken, u, 0.5 + 1.05, 1.02, 2.1, dorr); continue; }
      if (vn === 0 && vilken === portSida && mitt) { paVagg(vilken, u, 0.5 + 1.6, 3.1, 3.2, port); continue; }
      if (vn === 0 && vilken === portSida && Math.abs(u) < L / n * 1.2) continue;
      if (y + 0.8 > h) continue;
      if (def.vaningar === 1 && h < 4 && (i % 2)) continue;
      if (def.kyrka) paVagg(vilken, u, 3.4, 0.9, 2.9, fonster); else paVagg(vilken, u, y, vn ? 0.88 : 0.94, vn ? 1.18 : 1.32, fonster);
    }
  }
  for (const vilken of ['gavel+', 'gavel-']) {
    if (vilken === dorrSida) paVagg(vilken, 0, 0.5 + 1.05, 1.02, 2.1, dorr); else if (vilken === portSida) paVagg(vilken, 0, 0.5 + 1.6, 3.1, 3.2, port);
    else if (h > 3.6) paVagg(vilken, 0, Math.min(h + 0.3, nock - 1.5), 0.7, 0.9, fonster);
  }
  // skorstenar i tegel
  for (let i = 0; i < (def.skorstenar || 0); i++) { const sx = (i ? -1 : 1) * (L / 2 - 1.1); B.lada('tegel', M, sx, nock + 0.35, 0, 0.95, 1.9, 0.62, RUTA.tegel, 'xXzZY'); B.lada('omfattning', M, sx, nock + 1.34, 0, 1.08, 0.1, 0.75, 1); }
  // kollision: väggarna upp till takfoten, och en smalare låda för taket
  const bas = { x: def.x, z: def.z, rot, material: 'sten', namn: def.namn };
  kollision.laggLada({ ...bas, bx: L / 2 + 0.05, bz: W / 2 + 0.05, y0: markY - 3, y1: markY + h + 0.05 });
  kollision.laggLada({ ...bas, bx: L / 2 + 0.05, bz: W / 4, y0: markY + h, y1: markY + h + (nock - h) * 0.5, material: 'tak' });
  kollision.laggLada({ ...bas, bx: L / 2 + 0.05, bz: W / 8, y0: markY + h + (nock - h) * 0.5, y1: markY + nock - 0.15, material: 'tak' });
  return { nock: markY + nock, L, W, rot };
}
// Material till hus och rekvisita.
export function skapaHusmaterial(THREE, laddaTextur, renderer) {
  const an = Math.min(8, renderer.capabilities.getMaxAnisotropy()), cache = new Map();        // väggar ses ofta snett och på långt håll (kikarsiktet)
  const tex = (namn, farg = true) => { const t = laddaTextur('texturer/hus/' + namn + '.webp'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = an; if (farg) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const foto = (namn, o = {}) => new THREE.MeshStandardMaterial({ map: tex(namn + '_farg'), normalMap: o.utanNormal ? null : tex(namn + '_normal', false), roughness: o.grovhet ?? 0.92, metalness: 0, envMapIntensity: 0.3, color: o.farg ?? 0xffffff, side: o.dubbel ? THREE.DoubleSide : THREE.FrontSide });
  const slat = (farg, grovhet = 0.85, metall = 0, env = 0.35) => new THREE.MeshStandardMaterial({ color: farg, roughness: grovhet, metalness: metall, envMapIntensity: env });
  const RECEPT = {
    sockel: () => foto('gra-sten', { farg: 0x8f8a80 }), takfot: () => slat(0x3b3229, 0.9), nockplat: () => slat(0x4a4a4c, 0.7, 0.2), omfattning: () => slat(0xcfc6b2, 0.9), karm: () => slat(0xe4dfd0, 0.7),
    glas: () => new THREE.MeshStandardMaterial({ color: 0x18222b, roughness: 0.08, metalness: 0.2, envMapIntensity: 1.6 }), jarn: () => slat(0x24211f, 0.55, 0.8, 0.8),
    dorr: () => foto('trapanel', { farg: 0x6f7f72 }), port: () => foto('gammalt-tra', { farg: 0xb9a892 }), bjalke: () => foto('gammalt-tra', { farg: 0x8a7a66 }), tra: () => foto('gammalt-tra'), planka: () => foto('trapanel', { farg: 0xc9b99a }),
    lucka_bla: () => foto('trapanel', { farg: 0x7d98a6, utanNormal: true }), lucka_rod: () => foto('trapanel', { farg: 0x9a5346, utanNormal: true }), lucka_gron: () => foto('trapanel', { farg: 0x6f8d6a, utanNormal: true }),
    tegel: () => foto('tegel'), sten: () => foto('gra-sten'), kalksten: () => foto('gul-sten'), betong: () => foto('betong', { utanNormal: true }), stal: () => slat(0x4c5054, 0.45, 0.9, 1), mork: () => slat(0x14110f, 1),
    kol: () => slat(0x191512, 1), vrak: () => foto('betong', { farg: 0x8a735e, utanNormal: true, grovhet: 0.95 }), band: () => slat(0x3a322b, 0.9, 0.3), rost: () => slat(0x7a4728, 0.95, 0.25), tunna: () => slat(0x4d5236, 0.6, 0.4), massing: () => slat(0xc19a4a, 0.35, 1, 1),
    vit: () => slat(0xe9e6dc, 0.8), svart: () => slat(0x1c1c1c, 0.7), rod: () => slat(0xa1281e, 0.7), sack: () => slat(0x9a875f, 0.95)
  };
  return namn => {
    let m = cache.get(namn); if (m) return m;
    if (namn === 'vagg:vit-puts') m = foto('betong', { farg: 0xf4ecd8, utanNormal: true, grovhet: 0.95 });      // vitkalkad puts
    else if (namn.startsWith('vagg:')) m = foto(namn.slice(5));
    else if (namn === 'tak:halm') { m = foto('halm', { grovhet: 1 }); m.color.setRGB(2.5, 2.1, 1.45); }            // ljusare, gyllene halm
    else if (namn === 'tak:tegelpannor') { m = foto('tegelpannor', { grovhet: 0.9 }); m.color.setRGB(1.22, 0.64, 0.5); }
    else if (namn.startsWith('tak:')) m = foto(namn.slice(4), { grovhet: 0.72 });
    else m = (RECEPT[namn] || (() => slat(0xff00ff)))();
    m.name = namn; cache.set(namn, m); return m;
  };
}
