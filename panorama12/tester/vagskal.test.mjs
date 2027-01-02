// Vägskälet: Fredriks kortbana med egna lag, vapen och startplatser (BANOR.vagskal.spel). node tester/vagskal.test.mjs
// Hela matcher på banan provas med BANA=vagskal node tester/gruppnat.test.mjs
let sparat = { 'panorama12:installningar:v1': JSON.stringify({ vapen: 'enfield', kikarZoom: 11, g43Zoom: 7 }) };
globalThis.localStorage = { getItem: k => sparat[k] ?? null, setItem: (k, v) => { sparat[k] = String(v); } };
const { I, SCHEMA, las, satt, lasVapen, vapenLast } = await import('../js/installningar.js'), { BANOR, banfiler } = await import('../js/bana.js'), { laddaBana } = await import('./stridsim.mjs'), { SOLDATVAPEN } = await import('../js/soldatvapen.js'), { SCENARIER } = await import('../js/ensam.js');
let n = 0, fel = 0; const prov = (t, ok, vad = '') => { n++; if (!ok) { fel++; console.log('FEL: ' + t + (vad === '' ? '' : ', ' + vad)); } }, disk = () => JSON.parse(sparat['panorama12:installningar:v1']), S = BANOR.vagskal.spel, hyp = Math.hypot;
prov('banan använder Prickskyttebanans filer', banfiler('vagskal') === 'prick' && banfiler('falt') === 'falt');
// vapnen: bestämda av banan, och spelarens egna val finns kvar
las(); prov('inget är låst från början', !vapenLast()); const [v, g] = S.lag.map(l => l.spelare);
prov('lag 1: Gewehr 43, högst fyra gånger', v.vapen === 'g43' && v.zoom[1] === 4); prov('lag 2 och en mot en: Kar 98k, åtta gånger', [g, S.ensamma].every(q => q.vapen === 'kar98k' && q.zoom[1] === 8));
lasVapen(v.vapen, 'g43Zoom', v.zoom); prov('vapnet och förstoringen gäller', I.vapen === 'g43' && I.g43Zoom === 4 && vapenLast()); satt('g43Zoom', 99); prov('ratten stannar vid fyra', I.g43Zoom === 4); satt('g43Zoom', 0); prov('och vid två nedåt', I.g43Zoom === 2);
lasVapen(g.vapen, 'kikarZoom', g.zoom); prov('byte till en mot en', I.vapen === 'kar98k' && I.kikarZoom === 8); prov('spelarens egna val är sparade som de var', disk().vapen === 'enfield' && disk().kikarZoom === 11 && disk().g43Zoom === 7, JSON.stringify(disk()));
for (const l of S.lag) { prov('tre soldater med vapen som finns', l.folk.length === 3 && l.folk.every(f => SOLDATVAPEN[f.vapen])); prov('en kulspruta MG 42', l.folk.filter(f => f.vapen === 'mg42').length === 1); }
prov('lag 1 stannar, lag 2 följer med', S.lag[0].haller === true && !S.lag[1].haller); prov('mot datorn är det lag 1', SCENARIER.vagskalstrid.folk.every((f, i) => f.vapen === S.lag[0].folk[i].vapen));
// platserna
const B = laddaBana('vagskal'), { K, nat, hojd } = B, G = S.grans, sta = [S.start.vard, ...S.lag[0].folk.map(f => ({ x: f.plats[0], z: f.plats[1] }))], and = [S.start.gast, ...S.lag[1].folk.map(f => ({ x: f.plats[0], z: f.plats[1] }))];
const pa = p => nat.narmast(p.x, p.z, 1); for (const p of [...sta, ...and, ...S.platser.map(q => ({ x: q[1], z: q[2] }))]) prov('det går att stå på platsen', !!pa(p) && p.x > G.x0 && p.x < G.x1 && p.z > G.z0 && p.z < G.z1, JSON.stringify(p));
for (const p of [...sta, ...and]) { const q = pa(p); prov('och att gå därifrån', q && !!nat.vag(q[0], q[1], 0, -60, { max: 60000 }), JSON.stringify(p)); }
const fri = (a, ha, b, hb) => K.fritt(a.x, hojd(a.x, a.z) + ha, a.z, b.x, hojd(b.x, b.z) + hb, b.z, 'sikt');
prov('spelaren bakom muren är dold på knä och ser vägskälet stående', !and.some(b => fri(b, 1.62, S.start.vard, 1)) && fri(S.start.vard, 1.62, S.start.gast, 1.4)); prov('omkring 140 meter mellan spelarna', Math.abs(hyp(S.start.vard.x - S.start.gast.x, S.start.vard.z - S.start.gast.z) - 140) < 5);
for (const l of [sta, and]) { const motst = l === sta ? and : sta; prov('båda lagen har minst en plats att börja om på som motståndarna vid starten inte ser', S.platser.some(q => { const p = { x: q[1], z: q[2] }; return motst.every(m => hyp(m.x - p.x, m.z - p.z) > 35 && !fri(m, 1.62, p, 1.62) && !fri(m, 1.62, p, 0.9)); })); }
// Skydden i vetet: alla har en ställning, både nere och när han skjuter. (Stenarna här är inte uppmätta i bilder som på Huset vid bron.)
const { skyddslista, lageBakom } = await import('../js/sprangvis.js'), lista = skyddslista({ K, platser: B.skydd.platser, matt: B.skydd.sprang, nara: B.skydd.sprangNara }), ST = ['sta', 'kna', 'ligg'], utan = lista.filter(q => { const p = lageBakom(q, { x: 7, z: -131 }); return p && !(ST.includes(p.lag) && ST.includes(p.eld.st)); }); prov('alla skydd har en ställning', lista.length > 20 && !utan.length, utan.length + ' av ' + lista.length);
console.log(fel ? `VÄGSKÄLET: ${fel} FEL av ${n}` : `VÄGSKÄLET: alla ${n} prov godkända`); process.exit(fel ? 1 : 0);
