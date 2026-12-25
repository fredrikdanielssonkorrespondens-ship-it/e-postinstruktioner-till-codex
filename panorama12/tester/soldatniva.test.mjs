// Prov av soldaternas detaljnivåer, greppglidning och inställningar för grepp och siktställning: node tester/soldatniva.test.mjs
// Finns soldatfilen (modeller/soldater_tyska.glb, sparas inte i arkivet) kontrolleras också att den har alla nät, klipp och leder som spelet läser.
import fs from 'node:fs';
import { SOLDATNIVA, valjNiva, greppglid, GLID, FLACK } from '../js/soldatniva.js';
import { KLIPP, BEN, GEVAR98, KIND } from '../js/klippkarta.js';

let fel = 0, antal = 0; const ok = (v, text, mer = '') => { antal++; if (!v) fel++; console.log((v ? 'ok   ' : 'FEL  ') + text + (mer ? '  → ' + mer : '')); };

// ---------- detaljnivåer ----------
const [g0, g1] = SOLDATNIVA.granser, m = SOLDATNIVA.marginal;
ok(valjNiva(1) === 0 && valjNiva(g0 - 0.1) === 0, 'nära soldater ritas med finaste nivån');
ok(valjNiva(g0 + 0.1) === 1 && valjNiva(g1 - 0.1) === 1, 'mellan gränserna ritas mellannivån');
ok(valjNiva(g1 + 0.1) === 2 && valjNiva(5000) === 2, 'långt bort ritas enklaste nivån');
ok(valjNiva(g0 * (1 + m) - 0.01, 0) === 0 && valjNiva(g0 * (1 + m) + 0.01, 0) === 1, 'nivån byts först en bit förbi gränsen på väg bort', `${g0} m + ${m * 100} %`);
ok(valjNiva(g0 * (1 - m) + 0.01, 1) === 1 && valjNiva(g0 * (1 - m) - 0.01, 1) === 0, 'och först en bit innanför gränsen på väg tillbaka');
{ let n = -1, byten = 0; for (let i = 0; i < 400; i++) { const d = g0 + Math.sin(i * 0.7) * g0 * m * 0.9, ny = valjNiva(d, n); if (n >= 0 && ny !== n) byten++; n = ny; } ok(byten === 0, 'en soldat som står vid gränsen byter inte nivå fram och tillbaka', `${byten} byten på 400 bilder`); }
ok(valjNiva(1, 2) === 0 && valjNiva(5000, 0) === 2, 'ett stort hopp i avstånd går direkt till rätt nivå');
ok(valjNiva(NaN) === 0 || valjNiva(NaN) === 2, 'ett trasigt avstånd ger ändå en nivå som finns', String(valjNiva(NaN)));
ok(SOLDATNIVA.varianter.length === 4 && SOLDATNIVA.skala[0] < 1 && SOLDATNIVA.skala[1] > 1 && SOLDATNIVA.skala[1] - SOLDATNIVA.skala[0] <= 0.1, 'fyra varianter, storlek högst fem procent från medel', SOLDATNIVA.skala.join('–'));

// ---------- vänster hand glider bakåt när armen inte räcker ----------
ok(greppglid(0, 0, -0.4, 0, 0, 1, 0.5, 0.17) === 0, 'räcker armen fram glider handen inte');
{ const s = greppglid(0, 0, -0.6, 0, 0, 1, 0.5, 0.17); ok(Math.abs(s - 0.1) < 1e-9, 'rakt framför: handen glider precis så långt att armen räcker', s.toFixed(3) + ' m'); }
{ const dx = 0.2, dy = -0.1, dz = -0.62, r = 0.55, s = greppglid(dx, dy, dz, 0, 0, 1, r, 0.5), L = Math.hypot(dx, dy, dz + s); ok(s > 0 && Math.abs(L - r) < 1e-9, 'snett framför: efter glidningen är avståndet lika med räckvidden', `gled ${s.toFixed(3)} m, avstånd ${L.toFixed(3)} m`); }
ok(greppglid(0, 0, -0.9, 0, 0, 1, 0.5, GLID.mest) === GLID.mest, 'handen glider aldrig längre än det tillåtna', GLID.mest + ' m');
{ const s = greppglid(0.7, 0, -0.1, 0, 0, 1, 0.5, 0.17); ok(s >= 0 && s <= 0.17 && Number.isFinite(s), 'går målet inte att nå alls blir svaret ändå ett rimligt tal', s.toFixed(3)); }
ok(GLID.rackvidd > 0.8 && GLID.rackvidd < 1 && GLID.mest > 0 && GLID.mest <= 0.2, 'räckvidd och längsta glidning är rimliga', `${GLID.rackvidd}, ${GLID.mest} m`);

// ---------- inställningar som koden läser ----------
const tre = v => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite);
for (const [namn, g] of [['höger hand', GEVAR98.greppH], ['vänster hand', GEVAR98.greppV]]) {
  ok(tre(g.punkt) && tre(g.pekar) && tre(g.handflata) && g.bak > 0 && g.ut >= 0, `greppet för ${namn} har punkt, riktning och handflata`);
  ok(Math.abs(g.pekar[0] * g.handflata[0] + g.pekar[1] * g.handflata[1] + g.pekar[2] * g.handflata[2]) < 0.75, `  handflatan pekar inte samma håll som handen (${namn})`);
  ok(['index', 'middle', 'ring', 'pinky'].every(f => Array.isArray(g.fingrar[f]) && g.fingrar[f].length >= 3 && g.fingrar[f].every(x => x >= -0.3 && x <= 2)), `  alla fyra fingrar har tre leder med rimlig böjning (${namn})`);
  ok(tre(g.tumme.rot) && g.tumme.yttre.length === 2, `  tummen har rot och två yttre leder (${namn})`);
}
ok(GEVAR98.greppH.punkt[2] > 0.15 && GEVAR98.greppV.punkt[2] < 0, 'höger hand sitter om kolvhalsen och vänster under framstocken');
ok(tre(KIND.oga) && KIND.oga[0] < 0 && KIND.oga[2] > 0.05, 'ögat som siktar är det högra och sitter framtill på huvudet', KIND.oga.join(', '));
ok(tre(KIND.plats) && KIND.plats[2] > 0.25 && KIND.plats[2] < GEVAR98.kolv[2] && KIND.plats[1] > GEVAR98.mynning[1], 'ögats plats ligger över pipan, mellan siktet och kolvens bakkant', KIND.plats.join(', '));
for (const st of ['sta', 'kna', 'ligg']) ok(KIND[st] && KIND[st].halsMest > 0 && KIND[st].halsMest < 1 && KIND[st].flyttMest > 0 && KIND[st].flyttMest <= 0.08 && Math.abs(KIND[st].rulla) < 0.6 && Math.abs(KIND[st].nicka) < 0.6, `siktställningen ${st} har rimliga gränser`);
for (const st of ['sta', 'kna', 'ligg', 'fallen']) ok(Array.isArray(FLACK[st]) && FLACK[st].length === 2 && FLACK[st].every(x => x > 0.3 && x < 2.5), `skuggfläcken har ett mått för ${st}`);

// ---------- soldatfilen, om den finns här ----------
const fil = new URL('../modeller/soldater_tyska.glb', import.meta.url);
if (fs.existsSync(fil)) {
  const b = fs.readFileSync(fil), j = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8')), noder = new Set(j.nodes.map(n => n.name)), klipp = new Set((j.animations || []).map(a => a.name));
  const saknas = []; for (const v of SOLDATNIVA.varianter) for (let n = 0; n < 3; n++) if (!noder.has(`tysk_${v}_lod${n}`)) saknas.push(`tysk_${v}_lod${n}`);
  ok(saknas.length === 0, 'soldatfilen har alla fyra varianter i tre nivåer', saknas.join(' ') || '12 nät');
  const utan = Object.keys(KLIPP).filter(k => !KLIPP[k].some(n => klipp.has(n))); ok(utan.length === 0, 'varje rörelse spelet använder finns som klipp i filen', utan.join(' ') || `${klipp.size} klipp`);
  const leder = [BEN.brost, BEN.hals, BEN.huvud, BEN.backen, ...BEN.arm.h, ...BEN.arm.v, BEN.fingerMitt.h, BEN.fingerMitt.v, ...Object.values(BEN.hoft), ...Object.values(BEN.kna), ...Object.values(BEN.fot)].filter(n => !noder.has(n));
  ok(leder.length === 0, 'alla leder spelet ställer om finns i skelettet', leder.join(' '));
  ok(j.skins.length === 1 && j.skins[0].joints.length === 63, 'ett enda skelett med 63 leder delas av alla', `${j.skins.length} skelett`);
  ok((j.images || []).length <= 3 && b.length < 4096 * 1024, 'bilderna ligger bara en gång och filen håller sig under 4 MB', `${(j.images || []).length} bilder, ${(b.length / 1024 / 1024).toFixed(2)} MB`);
  const tri = n => { const p = j.meshes[n.mesh].primitives; return p.reduce((s, q) => s + j.accessors[q.indices].count / 3, 0); };
  const tunga = j.nodes.filter(n => /^tysk_[a-d]_lod\d$/.test(n.name)).filter(n => tri(n) > [10000, 4000, 2500][+n.name.slice(-1)]);
  ok(tunga.length === 0, 'varje nivå håller sin gräns för trianglar (10 000, 4 000, 2 500)', tunga.map(n => n.name).join(' '));
} else console.log('hoppar över kontrollen av soldatfilen: modeller/soldater_tyska.glb finns inte här');

console.log(fel ? `SOLDATNIVA: ${fel} FEL av ${antal}` : `SOLDATNIVA: alla ${antal} prov godkända`); process.exit(fel ? 1 : 0);
