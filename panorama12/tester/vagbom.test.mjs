// Vägbommen (js/vagbom.js): går upp när lastbilen närmar sig, står uppe tills den har passerat, går ner, och släpper igenom bara när den är uppe.
import assert from 'node:assert/strict';
import { BOM, skapaBomgang } from '../js/vagbom.js';
let av = null; const G = skapaBomgang(() => av), kor = (s, f = () => {}) => { const h = []; for (let i = 0; i < s * 60; i++) { f(i / 60); const q = G.steg(1 / 60); if (q) h.push(q); } return h; };
assert.deepEqual(kor(5), []); assert.equal(G.vinkel(), 0);                                   // ingen bil: stängd
av = BOM.nara + 5; assert.deepEqual(kor(2), []); assert.equal(G.T.u, 0);                         // långt bort: stängd
av = 13; assert.deepEqual(kor(BOM.upp + 0.1), ['upp']); assert.ok(Math.abs(G.vinkel() - BOM.vinkel) < 1e-6);      // bilen startar 13 m bort: helt uppe efter drygt två sekunder
let v = -1; { const H = skapaBomgang(() => 13); for (let i = 0; i < 130; i++) { H.steg(1 / 60); assert.ok(H.vinkel() >= v); v = H.vinkel(); } }      // går bara uppåt, utan hopp
assert.deepEqual(kor(4, t => { av = Math.max(0.5, 13 - t * 4); }), []);                         // bilen kör in under den: står kvar
let h = kor(12, t => { av = 0.5 + t * 4; }); assert.deepEqual(h, ['ner', 'slag']); assert.equal(G.T.fas, 'nere');      // och går ner först när bilen är förbi
kor(2); assert.ok(G.vinkel() < 1e-3);
// bilen blir stående under bommen: den slår aldrig ner i bilen så länge bilen räknas som körande, och väntar en stund annars
G.nollstall(); av = 10; kor(3); av = 2; assert.deepEqual(kor(20), []); assert.equal(G.T.fas, 'uppe'); G.nollstall(); assert.equal(G.vinkel() < 1e-9 || G.T.t < 1.4, true); assert.equal(G.T.u, 0);
// någon kör in under den när den är på väg ner: upp igen
av = 10; kor(3); av = 1; kor(1); av = 8; let q = kor(BOM.vanta + 0.6); assert.equal(q[0], 'ner'); av = 3; assert.equal(kor(0.1)[0], 'upp');
console.log('vagbom ok');
