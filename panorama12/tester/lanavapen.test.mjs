// Vapnet som passar banan: lånas ut tills spelaren själv har valt ett (js/installningar.js, js/bana.js).
const minne = {}; globalThis.localStorage = { getItem: k => k in minne ? minne[k] : null, setItem: (k, v) => { minne[k] = String(v); }, removeItem: k => { delete minne[k]; } };
const { I, las, satt, spara, lanaVapen, valtSjalv, STANDARD } = await import('../js/installningar.js'); const { BANOR } = await import('../js/bana.js');
let ok = 0, fel = 0; const prov = (n, v) => { if (v) ok++; else { fel++; console.log('FEL', n); } }, sparat = () => JSON.parse(minne['panorama12:installningar:v1'] || '{}');
las(); prov('standardgeväret först', I.vapen === STANDARD.vapen); prov('Huset vid bron har kikarsikte', BANOR.husbro.vapen === 'enfield'); prov('övriga banor rörs inte', Object.values(BANOR).filter(b => b.vapen && !b.spel).length === 1);
prov('lånas ut', lanaVapen('enfield') && I.vapen === 'enfield'); satt('volym', 0.5); prov('lånet sparas inte', !('vapen' in sparat()) && sparat().volym === 0.5);
satt('vapen', 'springfield'); prov('ett annat val sparas', sparat().vapen === 'springfield'); las(); prov('valet gäller nästa gång', !lanaVapen('enfield') && I.vapen === 'springfield');
valtSjalv(); satt('vapen', STANDARD.vapen); prov('standardgeväret kan väljas', !('vapen' in sparat()) && !lanaVapen('enfield') && I.vapen === STANDARD.vapen);
valtSjalv(); satt('vapen', 'enfield'); prov('samma vapen som lånet sparas när man valt det', sparat().vapen === 'enfield'); spara(); prov('står kvar', sparat().vapen === 'enfield');
console.log(`lanavapen: ${ok} rätt, ${fel} fel`); process.exit(fel ? 1 : 0);
