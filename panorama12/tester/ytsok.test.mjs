// Prov för js/ytsok.js: hittar rätt yta längs en kulas väg. Körs med: node tester/ytsok.test.mjs
import { skapaYtsok } from '../js/ytsok.js';
let antal = 0, fel = 0;
const ok = (v, text) => { antal++; if (!v) { fel++; console.log('FEL: ' + text); } };
const nara = (a, b, tol = 1e-4) => Math.abs(a - b) <= tol;
// matriser som i Three.js: kolumn för kolumn
const flytt = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
const vridY = (v, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const c = Math.cos(v), s = Math.sin(v); return [c * sx, 0, -s * sx, 0, 0, sy, 0, 0, s * sz, 0, c * sz, 0, x, y, z, 1]; };

// ---- en vägg: 4 m bred, 3 m hög, i planet z = 0, framsidan mot +z. u växer åt +x, v växer nedåt (som i en glTF-bild) ----
const vagg = () => ({ pos: new Float32Array([-2, 0, 0, 2, 0, 0, 2, 3, 0, -2, 3, 0]), index: new Uint16Array([0, 1, 2, 0, 2, 3]), uv: new Float32Array([0, 1, 1, 1, 1, 0, 0, 0]) });
{
  const Y = skapaYtsok(); Y.laggTill({ form: 'vagg', las: vagg, matris: flytt(10, 0, 5), material: 'sten' });
  ok(Y.antal === 1 && Y.byggda === 1, 'en del är inlagd, och formen byggdes för att få måtten');
  const r = Y.sok(11, 1.5, 8, 0, 0, -1, 6);
  ok(r && nara(r.t, 3) && nara(r.x, 11) && nara(r.y, 1.5) && nara(r.z, 5), 'rakt mot väggen: träff 3 m bort, på rätt plats');
  ok(r && nara(r.nx, 0) && nara(r.ny, 0) && nara(r.nz, 1), 'normalen pekar mot den som skjuter (+z)');
  ok(r && nara(r.u, 0.75) && nara(r.v, 0.5), 'platsen i ytbilden: tre fjärdedelar åt höger, halvvägs upp');
  ok(r && nara(r.tx, 1) && nara(r.ty, 0) && nara(r.tz, 0), 'riktningen där u växer är +x');
  ok(r && r.material === 'sten', 'svaret säger vilken yta det var');
  const b = Y.sok(11, 1.5, 2, 0, 0, 1, 6);
  ok(b && nara(b.t, 3) && nara(b.nz, -1), 'från baksidan: träff, och normalen vänd mot skytten');
  ok(Y.sok(11, 1.5, 8, 0, 0, -1, 2.9) === null, 'för kort sträcka: ingen träff');
  ok(Y.sok(13, 1.5, 8, 0, 0, -1, 6) === null, 'vid sidan av väggen: ingen träff');
  ok(Y.sok(11, 3.5, 8, 0, 0, -1, 6) === null, 'över väggen: ingen träff');
  ok(Y.sok(11, 1.5, 8, 0, 0, 1, 6) === null, 'bort från väggen: ingen träff');
  const sned = Y.sok(8, 1, 8, 0.6, 0, -0.8, 10);
  ok(sned && nara(sned.t, 3.75) && nara(sned.x, 10.25) && nara(sned.z, 5), 'snett mot väggen: rätt avstånd och plats');
}
// ---- samma vägg vriden, flyttad och utdragen ----
{
  const Y = skapaYtsok(); Y.laggTill({ form: 'vagg', las: vagg, matris: vridY(Math.PI / 2, 0, 0, 0), material: 'a' });      // framsidan pekar nu åt +x
  const r = Y.sok(5, 1, 0.5, -1, 0, 0, 10);
  ok(r && nara(r.t, 5) && nara(r.nx, 1) && nara(r.nz, 0), 'vriden ett kvarts varv: träff, normalen åt +x');
  ok(r && nara(Math.abs(r.tz), 1) && nara(r.tx, 0), 'riktningen där u växer följer med vridningen');
  const Y2 = skapaYtsok(); Y2.laggTill({ form: 'vagg', las: vagg, matris: vridY(0.4, 3, 1, -2, 2.5, 0.5, 1), material: 'b' });  // bredare, lägre, vriden
  const c = Math.cos(0.4), s = Math.sin(0.4), nx = s, nz = c, mx = 3 + c * 2.5 * 1, mz = -2 - s * 2.5 * 1, my = 1 + 0.5 * 1.5;       // en punkt på väggen: lokalt (1, 1.5, 0)
  const r2 = Y2.sok(mx + nx * 4, my, mz + nz * 4, -nx, 0, -nz, 9);
  ok(r2 && nara(r2.t, 4, 1e-3) && nara(r2.x, mx, 1e-3) && nara(r2.z, mz, 1e-3), 'utdragen och vriden: träffen ligger på väggen');
  ok(r2 && nara(r2.nx, nx, 1e-3) && nara(r2.nz, nz, 1e-3) && nara(r2.ny, 0, 1e-3), 'normalen är rätt fast väggen är utdragen åt ett håll');
  ok(r2 && nara(r2.u, 0.75, 1e-3) && nara(r2.v, 0.5, 1e-3), 'platsen i ytbilden ändras inte av att väggen dras ut');
}
// ---- ett hus med sadeltak: lådan i kollisionen går upp till nocken, men bredvid taket är det luft ----
// Långsidorna i x = ±3 upp till takfoten 3 m. Taket går från takfoten in till nocken (x = 0, y = 6). Gavlarna i z = ±5.
const hus = () => {
  const p = [], tri = (...v) => p.push(...v), ruta = (a, b, c, d) => { tri(...a, ...b, ...c); tri(...a, ...c, ...d); };
  ruta([3, 0, 5], [3, 0, -5], [3, 3, -5], [3, 3, 5]); ruta([-3, 0, -5], [-3, 0, 5], [-3, 3, 5], [-3, 3, -5]);      // långsidor
  ruta([3, 3, 5], [3, 3, -5], [0, 6, -5], [0, 6, 5]); ruta([-3, 3, -5], [-3, 3, 5], [0, 6, 5], [0, 6, -5]);      // tak
  ruta([-3, 0, 5], [3, 0, 5], [3, 3, 5], [-3, 3, 5]); tri(-3, 3, 5, 3, 3, 5, 0, 6, 5);                             // gavel
  ruta([3, 0, -5], [-3, 0, -5], [-3, 3, -5], [3, 3, -5]); tri(3, 3, -5, -3, 3, -5, 0, 6, -5);
  return { pos: new Float32Array(p) };                                                                               // utan index och utan ytbild
};
{
  const Y = skapaYtsok(); Y.laggTill({ form: 'hus', las: hus, matris: flytt(0, 0, 0), material: 'hus', lada: [-3, 0, -5, 3, 6, 5] });
  ok(Y.byggda === 0, 'när måtten är kända byggs formen inte förrän en kula kommer i närheten');
  const v = Y.sok(3.6, 1.5, 0, -1, 0, 0, 4.1);
  ok(v && nara(v.x, 3) && nara(v.nx, 1) && v.u === 0 && v.tx === 0, 'väggen under takfoten: träff på väggen. Utan ytbild blir u och riktningen noll');
  ok(Y.byggda === 1, 'nu är formen byggd');
  // Kollisionens låda träffas i x = 3 på 4,5 m höjd. Där är det luft: taket ligger 1,5 m längre in.
  const t = Y.sok(3.6, 4.5, 0, -1, 0, 0, 4.1);
  ok(t && nara(t.x, 1.5) && nara(t.y, 4.5), 'över takfoten: märket hamnar på taket, 1,5 m innanför lådans sida');
  ok(t && t.nx > 0.69 && t.ny > 0.69 && nara(t.nz, 0), 'takets normal lutar uppåt och utåt');
  const luft = Y.sok(3.6, 5.9, 0, -0.3, 0.954, 0, 4.1);
  ok(luft === null, 'en kula som går över nocken hittar ingen yta: då blir det inget märke');
  const g = Y.sok(2.5, 4.5, 5.6, 0, 0, -1, 4.1);
  ok(g === null, 'bredvid gavelspetsen är det luft');
  const g2 = Y.sok(0.5, 4.5, 5.6, 0, 0, -1, 4.1);
  ok(g2 && nara(g2.z, 5) && nara(g2.nz, 1), 'gavelspetsen: träff');
}
// ---- många trianglar: rutnätet ska ge samma svar som att prova varenda triangel ----
{
  const N = 40, pos = [], index = [], uv = [];
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const x = i / N * 12 - 6, y = j / N * 8; pos.push(x, y, Math.sin(x * 1.7) * 0.6 + Math.cos(y * 1.3) * 0.5); uv.push(i / N, 1 - j / N); }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1; index.push(a, b, d, a, d, c); }
  const las = () => ({ pos: new Float32Array(pos), index: new Uint32Array(index), uv: new Float32Array(uv) }), M = vridY(0.7, 4, -1, 9, 1.3, 0.8, 1.1);
  const Y = skapaYtsok(); Y.laggTill({ form: 'falt', las, matris: M, material: 'vag' });
  const tillV = (x, y, z) => [M[0] * x + M[4] * y + M[8] * z + M[12], M[1] * x + M[5] * y + M[9] * z + M[13], M[2] * x + M[6] * y + M[10] * z + M[14]];
  const V = []; for (let i = 0; i < pos.length; i += 3) V.push(tillV(pos[i], pos[i + 1], pos[i + 2]));
  const allt = (o, d, L) => {       // facit: varenda triangel, i världens mått
    let bt = Infinity;
    for (let i = 0; i < index.length; i += 3) { const A = V[index[i]], B = V[index[i + 1]], C = V[index[i + 2]], e1 = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], e2 = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
      const p = [d[1] * e2[2] - d[2] * e2[1], d[2] * e2[0] - d[0] * e2[2], d[0] * e2[1] - d[1] * e2[0]], det = e1[0] * p[0] + e1[1] * p[1] + e1[2] * p[2]; if (Math.abs(det) < 1e-12) continue;
      const s = [o[0] - A[0], o[1] - A[1], o[2] - A[2]], b1 = (s[0] * p[0] + s[1] * p[1] + s[2] * p[2]) / det; if (b1 < 0 || b1 > 1) continue;
      const q = [s[1] * e1[2] - s[2] * e1[1], s[2] * e1[0] - s[0] * e1[2], s[0] * e1[1] - s[1] * e1[0]], b2 = (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]) / det; if (b2 < 0 || b1 + b2 > 1) continue;
      const t = (e2[0] * q[0] + e2[1] * q[1] + e2[2] * q[2]) / det; if (t >= 0 && t <= L && t < bt) bt = t; }
    return bt;
  };
  let fro = 12345; const slump = () => { fro = (fro * 1664525 + 1013904223) >>> 0; return fro / 4294967296; };
  let lika = 0, traffar = 0, olika = 0; const K = 400;
  for (let k = 0; k < K; k++) {
    const mal = tillV(slump() * 14 - 7, slump() * 10 - 1, slump() * 2 - 1), fran = [mal[0] + slump() * 8 - 4, mal[1] + slump() * 6 - 3, mal[2] + slump() * 8 - 4];
    let d = [mal[0] - fran[0], mal[1] - fran[1], mal[2] - fran[2]]; const l = Math.hypot(...d) || 1; d = d.map(v => v / l); const L = 1 + slump() * 7;
    const facit = allt(fran, d, L), r = Y.sok(fran[0], fran[1], fran[2], d[0], d[1], d[2], L);
    if (facit === Infinity ? r === null : (r && nara(r.t, facit, 1e-3))) lika++; else olika++; if (r) traffar++;
  }
  ok(olika === 0, `rutnätet ger samma svar som att prova alla trianglar (${lika} av ${K} lika)`);
  ok(traffar > 60 && traffar < K - 60, `provet har både träffar och missar (${traffar} träffar av ${K})`);
  const r = Y.sok(...tillV(1, 4, 5), ...(() => { const a = tillV(1, 4, 5), b = tillV(1, 4, -5), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d); return d.map(v => v / l); })(), 12);
  ok(r && nara(r.u, (1 + 6) / 12, 2e-3) && nara(r.v, 1 - 4 / 8, 2e-3), 'platsen i ytbilden stämmer på en buktig yta');
}
// ---- flera kopior av samma form, och den närmaste vinner ----
{
  const Y = skapaYtsok(); let last = 0; const las = () => { last++; return vagg(); };
  for (let i = 0; i < 5; i++) Y.laggTill({ form: 'vagg', las, matris: flytt(0, 0, -i * 2), material: 'vagg' + i, lada: [-2, 0, 0, 2, 3, 0] });
  const r = Y.sok(0, 1, 3, 0, 0, -1, 20);
  ok(r && r.material === 'vagg0' && nara(r.t, 3), 'fem väggar på rad: den närmaste träffas');
  const r3 = Y.sok(0, 1, -4.5, 0, 0, -1, 20);
  ok(r3 && r3.material === 'vagg3' && nara(r3.t, 1.5), 'mellan väggarna: nästa vägg i skottriktningen');
  ok(last === 1 && Y.antal === 5 && Y.byggda === 1, 'kopior av samma modell delar form: den läses en enda gång');
  Y.rensa(); ok(Y.antal === 0 && Y.sok(0, 1, 3, 0, 0, -1, 20) === null, 'efter rensning finns inget kvar');
  const tom = skapaYtsok(); tom.laggTill({ form: 't', las: () => ({ pos: new Float32Array(0) }), matris: flytt(0, 0, 0) });
  ok(tom.sok(0, 0, 1, 0, 0, -1, 5) === null, 'en modell utan trianglar ger ingen träff och inget fel');
  ok(skapaYtsok().laggTill({ form: 'p', las: vagg, matris: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1] }) === null, 'en hopklämd matris tas inte emot');
}
console.log(fel ? `YTSÖK: ${fel} av ${antal} prov föll` : `YTSÖK: alla ${antal} prov godkända`);
process.exit(fel ? 1 : 0);
