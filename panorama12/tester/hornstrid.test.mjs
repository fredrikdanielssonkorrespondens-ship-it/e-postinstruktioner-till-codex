// Hörnläget i strid: soldaten runt hörnet ser inte kroppen, men ser och kan träffa huvudet när man lutar sig ut. Kör: node tester/hornstrid.test.mjs
import { skapaKollision } from '../js/kollision.js';
import { skapaLag, malAvSpelare, LAGVAL, HUVUDRADIE } from '../js/lag.js';
import { ogonvag } from '../js/horn.js';

let fel = 0, n = 0; const ok = (v, namn, mer = '') => { n++; if (!v) { fel++; console.log('FEL: ' + namn + ' ' + mer); } };
// Huset fyller x från 0,32 till 20 och z från -0,35 och bakåt (mot +z). Spelaren står vid (0, 0) med väggen till höger och ser mot -z. Runt hörnet går väggen B längs z = -0,35 mot +x.
const varld = () => { const K = skapaKollision({ hojd: () => 0 }); K.laggLada({ x: 10.16, z: 5.65, bx: 9.84, bz: 6, y0: 0, y1: 5, material: 'sten', namn: 'hus:huskropp' }); return K; };
const spelare = () => ({ x: 0, y: 0, z: 0, oga: 1.66, fartNu: 0, lever: true, halsa: 100, huvud: null });
const luta = (P, u) => { if (u === null) { P.huvud = null; return P; } const v = ogonvag(u, 0, {}); P.huvud = { x: P.x + v.sid, y: P.oga - v.ner, z: P.z - v.fram }; return P; };
const soldat = (x, z, st = 'sta') => ({ i: 1, sida: 1, x, y: 0, z, stallning: st, riktning: -Math.PI / 2, lever: true, larm: true, vaksam: 9, mal: null, halsa: 100, inr: { t: 0 }, forstaSkott: false, def: {} });
const scen = (P, s, slump = () => 0.5) => { const K = varld(), traffar = [], L = skapaLag({ K, hojd: () => 0, slump }), jag = L.lagg(malAvSpelare(P, { id: 'jag', sida: 0, skada: m => traffar.push(m) })); return { K, L, jag, traffar }; };
const ser = (L, s, sek) => { for (let t = 0; t < sek; t += 0.2) { L.uppdatera(0.2); L.se(s, 0.2); } const e = s.syn.get('jag'); return !!e && e.t < 0.5; };
const full = () => ({ v: 1, x: 0, z: 0, sag: true, st: 'sta', varnat: true });        // färdig inriktad: inga varningsskott
const mynning = s => ({ x: s.x, y: s.y + 1.45, z: s.z });

ok(luta(spelare(), 1).huvud.z < -0.35 - 0.05, 'helt utlutad är ögat förbi hörnets linje', luta(spelare(), 1).huvud.z);
{ const P = spelare(), s = soldat(30, -1.2), { L } = scen(P, s); ok(!ser(L, s, 3), 'inte utlutad: soldaten längs väggen ser ingenting');
  luta(P, 0); ok(!ser(L, s, 3), 'i hörnläget utan lutning: fortfarande dold'); luta(P, 1); ok(ser(L, s, 3), 'helt utlutad: huvudet syns'); luta(P, null); ok(!ser(L, s, 3), 'tillbaka bakom hörnet: dold igen'); }
{ const P = luta(spelare(), 1), s = soldat(30, -1.2), { L, jag } = scen(P, s); ser(L, s, 3); s.mal = jag; s.serNu = true; const a = mynning(s), p = L.far(s, a);
  ok(p && p.huvud && Math.abs(p.x - P.huvud.x) < 1e-9 && Math.abs(p.y - P.huvud.y) < 1e-9 && Math.abs(p.z - P.huvud.z) < 1e-9, 'soldaten siktar på huvudet', JSON.stringify(p && { x: p.x, y: p.y, z: p.z })); }
// skotten: alla slumptal lika = rakt på det soldaten siktar på
const skjut = (P, s, slump, varv = 1) => { const q = scen(P, s, slump); let traff = 0; for (let i = 0; i < varv; i++) { s.mal = q.jag; s.serNu = true; s.inr = full(); q.L.uppdatera(3); const a = mynning(s), p = q.L.far(s, a); if (!p) continue; p.mal = q.jag; const r = q.L.skott(s, a, p); if (r.traff) traff++; } return { traff, antal: q.traffar.length }; };
{ const r = skjut(luta(spelare(), 1), soldat(30, -1.2), () => 0.5); ok(r.traff === 1 && r.antal === 1, 'ett rakt skott träffar huvudet', JSON.stringify(r)); }
{ let fro = 7; const slump = () => (fro = (fro * 16807) % 2147483647) / 2147483647, ute = skjut(luta(spelare(), 1), soldat(30, -1.2), slump, 400), oppen = skjut(Object.assign(spelare(), { z: -3 }), soldat(30, -3), slump, 400);
  ok(ute.traff > 0 && ute.traff < oppen.traff * 0.75, 'huvudet är svårare att träffa än hela kroppen i det öppna', ute.traff + ' mot ' + oppen.traff + ' av 400'); }
{ const P = spelare(), s = soldat(30, -1.2), q = scen(P, s, () => 0.5), a = mynning(s); s.inr = full(); q.L.uppdatera(3); const r = q.L.skott(s, a, { mal: q.jag, x: P.x, y: 1.03, z: P.z }); ok(!r.traff && r.tr, 'ett skott mot kroppen bakom hörnet tar i väggen', JSON.stringify({ t: !!r.traff })); }
// en kula som går 30 cm ovanför huvudet träffar inte, och rakt framifrån gäller kroppen som vanligt
{ const P = luta(spelare(), 1), s = soldat(30, -1.2), q = scen(P, s, () => 0.5), a = mynning(s); s.inr = full(); q.L.uppdatera(3); const r = q.L.skott(s, a, { mal: q.jag, x: P.huvud.x, y: P.huvud.y + HUVUDRADIE + 0.13, z: P.huvud.z }); ok(!r.traff, 'en kula 30 cm över huvudet träffar inte'); }
{ const P = luta(spelare(), 1), s = soldat(0, -30), q = scen(P, s, () => 0.5), a = mynning(s); s.riktning = Math.PI; ser(q.L, s, 3); s.mal = q.jag; s.serNu = true; const p = q.L.far(s, a); ok(p && !p.huvud && Math.abs(p.y - 1.66 * 0.62) < 1e-9, 'framifrån siktar soldaten på kroppen som förut', JSON.stringify(p && { y: p.y, huvud: !!p.huvud })); }
// utan huvudpunkt fungerar allt som förut (också mål som saknar fältet)
{ const P = spelare(); delete P.huvud; const s = soldat(0, -30), q = scen(P, s); s.riktning = Math.PI; ok(ser(q.L, s, 3), 'en spelare utan huvudpunkt syns som vanligt'); }
ok(LAGVAL.oga.sta > 1.4, 'ögonhöjderna finns');
console.log(fel ? `HÖRNSTRID: ${fel} FEL av ${n}` : `HÖRNSTRID: alla ${n} prov godkända`); process.exit(fel ? 1 : 0);
