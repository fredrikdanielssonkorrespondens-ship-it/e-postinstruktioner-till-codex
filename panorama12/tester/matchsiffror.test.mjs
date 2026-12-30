// node tester/matchsiffror.test.mjs
import { skapaSiffror } from '../js/matchsiffror.js';
let n = 0, fel = 0; const ok = (v, t, x = '') => { n++; if (!v) { fel++; console.log('FEL: ' + t, x); } };
const minne = () => { const m = {}; return { getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = v; } }; }, lagring = minne(), S = skapaSiffror({ bana: () => 'husbro', lagring });
ok(S.text() === '', 'inget skott ger ingen text'); S.nollstall();
const s = { lever: false }; S.skott({ typ: 'soldat', del: 'huvud', soldat: s }); S.fallen({ av: 'jag', langd: 287.4 }); S.skott(null); S.skott({ typ: 'mark' }); S.skott({ typ: 'soldat', del: 'kropp', soldat: { lever: true } }); S.fallen({ av: 'e2', langd: 400 });
let t = S.text(); ok(t === 'Du fällde 1, 1 med träff i huvudet.\nLängst bort: 287 meter.\n2 av 4 skott träffade.', 'första omgången', t); ok(S.text() === t, 'samma text när rutan visas igen'); ok(S.rekord() === 287, 'rekordet sparas', S.rekord());
S.nollstall(); S.skott({ typ: 'soldat', del: 'kropp', soldat: s }); S.fallen({ langd: 120 }); t = S.text(); ok(t.includes('Längst bort: 120 meter (rekord 287).') && !t.includes('huvudet'), 'kortare än rekordet', t);
S.nollstall(); S.skott({ typ: 'soldat', del: 'kropp', soldat: s }); S.fallen({ av: 'jag', langd: 301.6 }); t = S.text(); ok(t.includes('302 meter. Nytt rekord!') && S.rekord() === 302, 'nytt rekord', t);
S.nollstall(); S.skott({ typ: 'soldat', del: 'kropp', soldat: s }); S.fallen({ av: 'jag', langd: 12 }); t = S.text(); ok(!t.includes('Längst') && S.rekord() === 302, 'nära håll räknas inte som rekord', t);
const A = skapaSiffror({ bana: () => 'falt', lagring }); ok(A.rekord() === 0, 'varje bana har sitt rekord'); const T = skapaSiffror({ bana: () => 'falt', lagring: { getItem() { throw 1; }, setItem() { throw 1; } } }); T.skott(null); T.fallen({ av: 'jag', langd: 90 }); ok(T.text().includes('90 meter.'), 'klarar avstängd lagring');
console.log(`SIFFROR: ${n - fel} av ${n} rätt`); process.exit(fel ? 1 : 0);
