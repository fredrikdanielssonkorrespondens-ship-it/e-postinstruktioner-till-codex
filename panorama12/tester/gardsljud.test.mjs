// Gårdens ljud: rätt slinga på rätt plats, tyst gräs efter skott, och hönsen och tuppen hörs lagom ofta.
import assert from 'node:assert/strict';
import { skapaGardsljud, GARDSLJUD, grasplats, narmasteGras, narmasteKust, TYST } from '../js/gardsljud.js';
let ok = 0; const t = (n, f) => { f(); ok++; console.log('ok ', n); };
function rigg(o = {}) {
  const slingor = {}, spelade = []; let fro = 7; const slump = () => (fro = (fro * 16807) % 2147483647) / 2147483647;
  const ljud = { S: { slinga: (id, fil, pos, d) => { slingor[id] = pos ? { fil, pos, ...d } : null; } }, spela: (namn, d) => { spelade.push({ namn, ...d }); } };
  const G = skapaGardsljud({ bana: 'husbro', ljud, hojd: () => 6, underlag: o.underlag || (() => 'gras'), fjaderfan: () => o.hons || [], slump }); return { G, slingor, spelade };
}
const ga = (G, s, P, fart = 0) => { for (let i = 0; i < s * 20; i++) G.uppdatera(0.05, P, fart); };
t('andra banor har inga gårdsljud och kraschar inte', () => { const G = skapaGardsljud({ bana: 'falt', ljud: {} }); G.uppdatera(0.1, { x: 0, z: 0 }); G.small(0, 0, 'skott'); G.larm({ x: 0, z: 0 }); });
t('bina hörs bara nära kuporna', () => { const { G, slingor } = rigg(); ga(G, 1, { x: -80, z: 203 }); assert.equal(slingor.bin.fil, 'bin_kupa'); assert.equal(slingor.mast, null); ga(G, 1, { x: -20, z: 170 }); assert.equal(slingor.bin, null); });
t('linan hörs vid masten', () => { const { G, slingor } = rigg(); ga(G, 1, { x: -40, z: -128 }); assert.equal(slingor.mast.fil, 'mast_rep'); assert.equal(slingor.bin, null); });
t('gräshopporna sitter still och byter plats först när man går', () => { const { G, slingor } = rigg(); ga(G, 1, { x: 10, z: 40 }); const a = { ...slingor.gras.pos }; ga(G, 5, { x: 10.2, z: 40 }); assert.deepEqual(slingor.gras.pos, a); });
t('inga gräshoppor där det inte är gräs', () => { const { G, slingor } = rigg({ underlag: () => 'grus' }); ga(G, 1, { x: 10, z: 40 }); assert.equal(slingor.gras, null); });
t('ett skott i närheten gör gräset tyst, och ljudet kommer tillbaka', () => {
  const { G, slingor } = rigg(), P = { x: 10, z: 40 }; ga(G, 2, P); assert.ok(slingor.gras.volym > 1); G.small(12, 45, 'skott'); ga(G, 1, P); assert.equal(slingor.gras, null); assert.ok(G.tillstand().tyst);
  ga(G, TYST.skott[1] + TYST.ater + 1, P); assert.ok(slingor.gras.volym > 1); });
t('ett skott långt bort märks inte', () => { const { G, slingor } = rigg(), P = { x: 10, z: 40 }; ga(G, 1, P); G.small(10, -120, 'skott'); ga(G, 1, P); assert.ok(slingor.gras.volym > 1); });
t('den som springer förbi gör gräset tyst en kort stund', () => { const P = narmasteGras(10, 40, 15, 13, () => true), { G, slingor } = rigg(); ga(G, 1, P); ga(G, 0.6, P, 5); assert.equal(slingor.gras, null); ga(G, TYST.steg[1] + TYST.ater + 1, P, 0); assert.ok(slingor.gras.volym > 1); });
const HONS = [{ art: 'hona', lage: 'picka', x: -61, y: 6, z: 190 }, { art: 'hona', lage: 'sta', x: -62, y: 6, z: 191 }, { art: 'tupp', lage: 'sta', x: -60, y: 6, z: 190 }];
t('hönsen kacklar lugnt när man är nära, aldrig samma läte två gånger i rad', () => { const { G, spelade } = rigg({ hons: HONS }); ga(G, 120, { x: -55, z: 188 }); const k = spelade.filter(s => /lugn/.test(s.namn)); assert.ok(k.length >= 10 && k.length <= 36, 'antal ' + k.length); for (let i = 1; i < k.length; i++) assert.notEqual(k[i].namn, k[i - 1].namn); });
t('tuppen gal från muren: först inom 22 sekunder, sedan glest', () => { const { G, spelade } = rigg({ hons: HONS }), P = { x: -28, z: 169.7 }; ga(G, 23, P); assert.equal(spelade.filter(s => /tupp/.test(s.namn)).length, 1); ga(G, 277, P); const n = spelade.filter(s => /tupp/.test(s.namn)).length; assert.ok(n >= 3 && n <= 6, 'antal ' + n); assert.equal(spelade.filter(s => /lugn/.test(s.namn)).length, 0); });
t('skjuten tupp gal inte', () => { const { G, spelade } = rigg({ hons: HONS.map(h => ({ ...h, lage: 'dod' })) }); ga(G, 200, { x: -55, z: 188 }); assert.equal(spelade.filter(s => !/^mas_/.test(s.namn)).length, 0); });
t('skrämda höns larmar en gång och kacklar inte lugnt strax efter', () => { const { G, spelade } = rigg({ hons: HONS }), P = { x: -55, z: 188 }; G.larm({ x: -61, y: 6, z: 190 }); G.larm({ x: -61, y: 6, z: 190 }); assert.equal(spelade.length, 1); ga(G, 5, P); assert.equal(spelade.filter(s => /lugn/.test(s.namn)).length, 0); });
t('platserna är desamma varje gång och ligger inne i sin ruta', () => { for (let i = -9; i < 9; i++) for (let j = -9; j < 9; j++) { const p = grasplats(i, j, 15); assert.deepEqual(p, grasplats(i, j, 15)); assert.ok(p.x > i * 15 && p.x < i * 15 + 15 && p.z > j * 15 && p.z < j * 15 + 15); } });
t('havet hörs från muren och starkare längre söderut, men inte från basen', () => { const { G, slingor } = rigg(), v = p => { ga(G, 1, p); const h = slingor.hav; return h ? h.volym * h.ref / (h.ref + Math.hypot(h.pos.x - p.x, h.pos.z - p.z)) : 0; }, mur = v({ x: -28, z: 170 }), vin = v({ x: 0, z: 250 }), strand = v({ x: 0, z: 298 }); assert.ok(mur > 0.2 && vin > mur * 1.25 && strand > vin * 1.2, [mur, vin, strand].join()); assert.equal(v({ x: -30, z: -128 }), 0); });
t('måsarna skriker då och då från havet, aldrig samma läte två gånger i rad', () => { const { G, spelade } = rigg(), P = { x: -28, z: 170 }; ga(G, 400, P); const m = spelade.filter(s => /^mas_/.test(s.namn)); assert.ok(m.length >= 9 && m.length <= 28, 'antal ' + m.length); for (let i = 1; i < m.length; i++) assert.notEqual(m[i].namn, m[i - 1].namn); assert.ok(m.every(s => s.pos.z > 350)); const n = spelade.length; ga(G, 200, { x: -30, z: -128 }); assert.equal(spelade.slice(n).filter(s => /^mas_/.test(s.namn)).length, 0); });
t('närmaste stranden ligger på strandlinjen', () => { const K = GARDSLJUD.husbro.hav.kust, k = narmasteKust(K, 0, 170); assert.ok(k.z > 378 && k.z < 386 && Math.abs(k.x) < 30 && Math.abs(k.d - Math.hypot(k.x, k.z - 170)) < 1e-6); });
t('alla filer som används finns i listan', () => { const D = GARDSLJUD.husbro; for (const s of D.slingor) assert.ok(D.filer.includes(s.fil)); assert.ok(D.filer.includes(D.gras.fil) && D.filer.includes(D.hav.fil)); for (let i = 1; i <= D.mas.filer; i++) assert.ok(D.filer.includes('mas_0' + i)); });
console.log(ok + ' prov ok');
