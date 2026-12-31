// Prov av gångnätet (js/gangnat.js) på den riktiga banan Fältet: var soldater kan gå, vägar runt murar och hus, och skydd mot en skytt.
// Körs med: node tester/gangnat.test.mjs       Kräver mappen banor/falt.
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { skapaBanmark } from '../js/banmark.js';
import { skapaKollision } from '../js/kollision.js';
import { skapaGangnat, stegaVag, RADIE, KROPP, OGA } from '../js/gangnat.js';
let fel = 0, antal = 0; const ok = (v, text, info = '') => { antal++; if (!v) { fel++; console.log('FEL:', text, info); } };
const rot = join(dirname(fileURLToPath(import.meta.url)), '..'), las = n => JSON.parse(readFileSync(join(rot, 'banor/falt', n), 'utf8'));
const bana = las('falt_bana.json'), kol = las('falt_kollision.json'), mark = skapaBanmark({ hojdnat: las('falt_hojd.json'), ytor: las('falt_ytor.json') });
const K = skapaKollision({ hojd: mark.hojd }); for (const l of kol.lador) K.laggLada(l); for (const c of kol.cylindrar) K.laggCylinder(c); for (const l of kol.veteLador || []) K.laggLada(l);
const G = bana.bana, t0 = performance.now(), nat = skapaGangnat({ K, hojd: mark.hojd, grans: G }), tBygg = performance.now() - t0;

// ---------- rutnätet ----------
ok(nat.nx === Math.round(G.x1 - G.x0) && nat.nz === Math.round(G.z1 - G.z0), 'en ruta per meter över hela banan', `${nat.nx} × ${nat.nz}`);
ok(nat.antal.fria / nat.antal.rutor > 0.75 && nat.antal.fria / nat.antal.rutor < 0.97, 'det mesta av banan går att gå på, men inte allt', `${nat.antal.fria} av ${nat.antal.rutor}`);
ok(tBygg < 400, 'nätet byggs snabbt', tBygg.toFixed(0) + ' ms');
const A = bana.start.A, B = bana.start.B;
ok(nat.fri(A.x, A.z) && nat.fri(B.x, B.z), 'startplatserna är fria');
const hus = kol.lador.find(l => l.namn === 'stenhus:huskropp');
ok(!nat.fri(hus.x, hus.z), 'mitt i ett hus går det inte att stå');
const mur = kol.lador.find(l => /^mur_/.test(l.namn));
ok(!nat.fri(mur.x, mur.z), 'och inte mitt i en mur', JSON.stringify([mur.namn, mur.x, mur.z]));
ok(nat.fri(-40, 20), 'men mitt i vetet (vetet stoppar ingen)');

// fickor: golvet i ett stängt hus och hörn bakom ett ras hör inte till banan. Ingen soldat får ställas upp där
{ const fore = nat.antal.fria, t = performance.now(); nat.forbered(); const ms = performance.now() - t; ok(nat.antal.fickor < 300 && nat.antal.fria === fore - nat.antal.fickor, 'banan har inga stora instängda delar', `${nat.antal.fickor} rutor`); ok(ms < 400, 'och det går fort', ms.toFixed(0) + ' ms');
  // en plan mark med ett rum utan dörr: golvet i rummet stängs, resten är öppet
  const K2 = skapaKollision({ hojd: () => 0 }); for (const [x, z, bx, bz] of [[0, -4, 4.2, 0.2], [0, 4, 4.2, 0.2], [-4, 0, 0.2, 4.2], [4, 0, 0.2, 4.2]]) K2.laggLada({ x, z, bx, bz, rot: 0, y0: 0, y1: 3, material: 'sten' });
  const n2 = skapaGangnat({ K: K2, hojd: () => 0, grans: { x0: -20, x1: 20, z0: -20, z1: 20 } }), inne = n2.fri(0.5, 0.5); n2.forbered(); ok(inne && !n2.fri(0.5, 0.5) && n2.fri(10.5, 10.5) && n2.antal.fickor >= 30 && n2.antal.fickor < 70, 'instängda fickor stängs', `${n2.antal.fickor} rutor`);
  let inga = 0; for (const [x, z] of [[9.5, -0.5], [-18, -79], [11, -8], [9.1, -0.1]]) { const p = nat.narmast(x, z, 8); if (!p || !nat.vag(p[0], p[1], A.x, A.z, { max: 60000 })) inga++; } ok(inga === 0, 'från den plats man får vid en ficka går det att gå därifrån', String(inga)); }

// ---------- vägar ----------
// Går vägen att gå? En soldat (radie 0,30, som i spelet) flyttas längs vägen med spelets egen förflyttning, 15 cm i taget. Svaret är antalet punkter han inte kom fram till.
const gangbar = (v, x, z) => { let px = x, pz = z, missar = 0; for (const q of v) { let kvar = Math.hypot(q[0] - px, q[1] - pz), varv = Math.ceil(kvar / 0.15) * 2 + 20; while (kvar > 0.2 && varv-- > 0) { const s = Math.min(0.15, kvar), r = K.flytta(px, pz, px + (q[0] - px) / kvar * s, pz + (q[1] - pz) / kvar * s, 0.3, mark.hojd(px, pz), KROPP); px = r.x; pz = r.z; kvar = Math.hypot(q[0] - px, q[1] - pz); } if (kvar > 0.2) { missar++; px = q[0]; pz = q[1]; } } return missar; };
{ const t = performance.now(), v = nat.vag(A.x, A.z, B.x, B.z), ms = performance.now() - t;
  ok(!!v, 'det finns en väg från södra starten till norra'); const L = nat.langd(v, A.x, A.z), rakt = Math.hypot(A.x - B.x, A.z - B.z);
  ok(L >= rakt && L < rakt * 1.35, 'vägen är inte mycket längre än fågelvägen', `${L.toFixed(0)} m mot ${rakt.toFixed(0)} m`);
  ok(gangbar(v, A.x, A.z) === 0, 'och går aldrig genom ett hinder (provat var 20 cm)');
  ok(v.length < 40, 'vägen är uträtad till få punkter', v.length + ' punkter');
  ok(ms < 120, 'och den räknas ut snabbt', `${ms.toFixed(0)} ms, ${nat.senast.rutor} rutor`);
  let snabbast = 1e9; for (let i = 0; i < 6; i++) { const t2 = performance.now(); nat.vag(A.x, A.z, B.x, B.z); snabbast = Math.min(snabbast, performance.now() - t2); } ok(snabbast < ms + 5, 'andra gången är inte långsammare (länkarna är sparade)', `${snabbast.toFixed(1)} mot ${ms.toFixed(1)} ms`); }
// alla tio platser nås från båda startplatserna, utan att gå genom något
{ let nadda = 0, rena = 0, langst = 0; for (const [id, x, z] of bana.platser) for (const s of [A, B]) { const v = nat.vag(s.x, s.z, x, z); if (v) { nadda++; if (gangbar(v, s.x, s.z) === 0) rena++; langst = Math.max(langst, nat.langd(v, s.x, s.z)); } }
  ok(nadda === 20 && rena === 20, 'alla tio platser nås från båda startplatserna, utan att gå genom något', `${nadda} nådda, ${rena} rena, längst ${langst.toFixed(0)} m`); }
// runt en mur: från ena sidan till den andra
{ const c = Math.cos(mur.rot || 0), s = Math.sin(mur.rot || 0), sid = mur.bz + 1.6, p = [mur.x - s * sid, mur.z + c * sid], q = [mur.x + s * sid, mur.z - c * sid];      // en punkt på var sida om murens långsida (lådans z-axel)
  const v = nat.vag(p[0], p[1], q[0], q[1]), L = v ? nat.langd(v, p[0], p[1]) : 0;
  ok(nat.fri(p[0], p[1]) && nat.fri(q[0], q[1]), 'det går att stå på båda sidor om muren', JSON.stringify([mur.namn, p, q]));
  ok(!nat.rakt(p[0], p[1], q[0], q[1]), 'rakt igenom muren går det inte');
  ok(!!v && L > 2 * sid + 0.5 && gangbar(v, p[0], p[1]) === 0, 'vägen går runt muren', v ? `${L.toFixed(1)} m i stället för ${(2 * sid).toFixed(1)} m` : 'ingen väg'); }
// in i ett hus går ingen väg
{ const v = nat.vag(A.x, A.z, hus.x, hus.z, { max: 4000 }); const slut = v && v[v.length - 1];
  ok(!v || Math.hypot(slut[0] - hus.x, slut[1] - hus.z) > 0.8, 'vägen till en punkt inne i ett hus slutar utanför väggen', JSON.stringify(slut)); }
// slumpvis: 300 par av fria punkter. Varje väg som hittas är ren.
{ let s = 7; const slump = () => (s = (s * 16807) % 2147483647) / 2147483647; let hittade = 0, smutsiga = 0, n = 0, tid = 0, varst = 0;
  while (n < 300) { const a = [G.x0 + 2 + slump() * (G.x1 - G.x0 - 4), G.z0 + 2 + slump() * (G.z1 - G.z0 - 4)], b = [G.x0 + 2 + slump() * (G.x1 - G.x0 - 4), G.z0 + 2 + slump() * (G.z1 - G.z0 - 4)]; if (!nat.fri(a[0], a[1]) || !nat.fri(b[0], b[1])) continue; n++;
    const t = performance.now(), v = nat.vag(a[0], a[1], b[0], b[1]), ms = performance.now() - t; tid += ms; varst = Math.max(varst, ms); if (v) { hittade++; if (gangbar(v, a[0], a[1])) smutsiga++; } }
  ok(hittade >= 285, 'nästan alla slumpvisa par av fria punkter har en väg emellan sig', `${hittade} av 300`);
  ok(smutsiga === 0, 'och ingen av vägarna går genom ett hinder', smutsiga + ' smutsiga');
  ok(tid / 300 < 12 && varst < 150, 'en väg tar i snitt några millisekunder', `snitt ${(tid / 300).toFixed(1)} ms, värst ${varst.toFixed(0)} ms`); }

// ---------- skydd ----------
// Hotet: en skytt som står på landsvägen norr om södra byn (vägen går där vid x = −8,6). Soldaten: på olika håll ute på banan.
// Fältet är uppdelat av två meter höga häckar och en och en halv meter höga murar, så från många platser syns skytten inte alls.
const hot = { x: -8.6, y: mark.hojd(-8.6, 55) + 1.5, z: 55 };
{ let hittade = 0, dolda = 0, skjuter = 0, ratt = 0, nara = 0, n = 0, tid = 0; const platser = [[-13, 0], [-13, 20], [-10, 30], [-20, 10], [-5, 10], [-12, -20], [-30, 30], [10, 30], [20, 55], [-2, 30], [-16, 35], [-9, -40]], slag = {};
  for (const [x, z] of platser) { if (Math.hypot(x - hot.x, z - hot.z) < 20) continue; const p = nat.narmast(x, z); n++; const t = performance.now(), s = nat.skydd({ x: p[0], z: p[1], hot }); tid += performance.now() - t; if (!s) continue; hittade++;
    const h = mark.hojd(s.x, s.z), hojder = s.lag === 'kna' ? [0.5, 1.0] : [0.3]; if (hojder.every(y => !K.fritt(hot.x, hot.y, hot.z, s.x, h + y, s.z, 'kula'))) dolda++;
    const sl = s.lag + '/' + (s.eld ? s.eld.st + (s.eld.x === s.x && s.eld.z === s.z ? ' på stället' : ' ett steg åt sidan') : 'ingen eldplats'); slag[sl] = (slag[sl] || 0) + 1;
    if (s.eld) { skjuter++; const e = s.eld, eh = mark.hojd(e.x, e.z); if (K.fritt(e.x, eh + OGA[e.st], e.z, hot.x, hot.y - 0.3, hot.z, 'kula') && K.fritt(e.x, eh + OGA[e.st], e.z, hot.x, hot.y - 0.3, hot.z, 'sikt') && Math.hypot(e.x - s.x, e.z - s.z) < 3 && nat.rakt(s.x, s.z, e.x, e.z)) ratt++; }
    if (s.gang <= 26 * 2.4 + 1 && s.vag.length) nara++; }
  ok(hittade >= n - 2, 'från nästan alla platser på banan finns ett skydd inom 26 m', `${hittade} av ${n}`);
  ok(dolda === hittade, 'i varje skydd är soldaten verkligen dold för skytten i den låga ställningen', `${dolda} av ${hittade}`);
  ok(skjuter >= 3, 'flera av skydden har en eldplats: på stället eller ett par steg åt sidan', `${skjuter} av ${hittade}: ${JSON.stringify(slag)}`);
  ok(ratt === skjuter, 'från varje eldplats syns skytten, kulan går fram, och det är högst tre meter rak gång dit från skyddet', `${ratt} av ${skjuter}`);
  ok(nara === hittade, 'och det finns en gångväg till skyddet som inte är en lång omväg');
  ok(tid / n < 40, 'en sökning efter skydd tar några millisekunder', (tid / n).toFixed(1) + ' ms');
  console.log('  skydd:', JSON.stringify(slag), '| snitt', (tid / n).toFixed(1), 'ms per sökning'); }
// bara platser som det går att skjuta från
{ let n = 0, med = 0; for (const [x, z] of [[-13, 0], [-13, 20], [-10, 30], [-5, 10], [-16, 35]]) { const p = nat.narmast(x, z), s = nat.skydd({ x: p[0], z: p[1], hot, maste: 'skjuta', radie: 30 }); if (s) { n++; if (s.eld) med++; } }
  ok(n >= 2 && med === n, 'med kravet att kunna skjuta ges bara skydd som har en eldplats', `${med} av ${n}`); }
// öppet fält utan något i närheten: inget skydd (soldaten får lägga sig där han är)
{ const s = nat.skydd({ x: -40, z: 20, hot: { x: -40, y: mark.hojd(-40, 50) + 1.5, z: 50 }, radie: 6 }); ok(s === null || s.lag === 'ligg', 'mitt i vetet finns inget skydd att knäa bakom inom 6 m', JSON.stringify(s && [s.x, s.z, s.lag])); }
// framåt: skyddet ligger närmare målet, och upptagna platser väljs inte
{ const p = nat.narmast(10, -40), mal = { x: 0, z: 78 }, s1 = nat.skydd({ x: p[0], z: p[1], hot, mal, framat: 6, radie: 30 });
  ok(!!s1 && s1.fram >= 6, 'med ett mål väljs ett skydd som ligger närmare målet', s1 ? `${s1.fram.toFixed(1)} m närmare, ${s1.lag}, eldplats ${s1.eld ? s1.eld.st : 'saknas'}` : 'inget');
  const s2 = s1 && nat.skydd({ x: p[0], z: p[1], hot, mal, framat: 6, radie: 30, upptaget: [[s1.x, s1.z]] });
  ok(!!s2 && Math.hypot(s2.x - s1.x, s2.z - s1.z) >= 2.6, 'och nästa soldat får en annan plats, minst 2,6 m därifrån', s2 ? Math.hypot(s2.x - s1.x, s2.z - s1.z).toFixed(1) + ' m' : 'inget'); }
// vetet: den som ligger i vetet syns inte för den som står 40 m bort, men den som står syns
{ const x = -40, z = 20, h = mark.hojd(x, z), o = { x: -40, y: mark.hojd(-40, 50) + 1.6, z: 50 };
  ok(!K.fritt(o.x, o.y, o.z, x, h + 0.3, z, 'sikt') && K.fritt(o.x, o.y, o.z, x, h + 1.6, z, 'sikt'), 'den som ligger i vetet är skymd, den som står syns');
  ok(K.fritt(o.x, o.y, o.z, x, h + 0.3, z, 'kula'), 'men vetet stoppar inga kulor'); }

// ---------- den som står tätt intill en tunn vägg ----------
// Ett rum med tunna väggar och dörr åt norr. Innanför östra väggen står ett bord, så att den närmaste fria rutan för den som står där ligger utanför väggen.
{ const plan = () => 0, K2 = skapaKollision({ hojd: plan }), vagg = (x, z, bx, bz, namn) => K2.laggLada({ x, z, bx, bz, rot: 0, y0: 0, y1: 2.6, material: 'sten', namn });
  vagg(0, 3, 3, 0.12, 'söder'); vagg(-3, 0, 0.12, 3, 'väster'); vagg(3, 0, 0.12, 3, 'fönstervägg'); vagg(-1.9, -3, 1.1, 0.12, 'norr'); vagg(1.9, -3, 1.1, 0.12, 'norr'); K2.laggLada({ x: 1.6, z: 0.2, bx: 0.62, bz: 1.1, rot: 0, y0: 0, y1: 0.8, material: 'tra', namn: 'bord' });
  const n2 = skapaGangnat({ K: K2, hojd: plan, grans: { x0: -12, x1: 12, z0: -12, z1: 12 } }), inne = [2.52, 0.2], ute = [3.5, 0.5];
  for (const [namn, a, b] of [['in', ute, inne], ['ut', inne, ute]]) { const v = n2.vag(a[0], a[1], b[0], b[1]); ok(v && v.some(q => q[1] < -2), 'vägen ' + namn + ' går genom dörren, inte mot väggen', JSON.stringify(v)); if (!v) continue;
    const s = { x: a[0], z: a[1], y: 0, stallning: 'sta' }, o = { vag: v.map(q => q.slice()), i: 0 }; let r = 'gar', t = 0; while (r === 'gar' && t < 40) { r = stegaVag(s, o, 2, 1 / 30, K2, plan); t += 1 / 30; } ok(r === 'framme' && Math.hypot(s.x - b[0], s.z - b[1]) < 1.6 && (s.x < 3) === (b[0] < 3), 'och han kommer fram ' + namn, `${r} ${s.x.toFixed(2)},${s.z.toFixed(2)} efter ${t.toFixed(1)} s`); }
  ok(n2.vag(-2, -2, 1, -2).length === 1, 'fria korta vägar är fortfarande raka'); }

console.log(fel ? `GÅNGNÄT: ${fel} FEL av ${antal}` : `GÅNGNÄT: alla ${antal} prov godkända`, `| nätet byggdes på ${tBygg.toFixed(0)} ms`); process.exit(fel ? 1 : 0);
