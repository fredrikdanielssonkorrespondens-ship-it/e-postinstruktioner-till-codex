// Vapenmenyn och livrutan: varje vapen har data, bilder och rimliga tal. node tester/vapenmeny.test.mjs
import assert from 'node:assert/strict'; import { existsSync } from 'node:fs';
import { VAPEN } from '../js/vapenlista.js'; import { FAKTA, rutor } from '../js/vapenmeny.js'; import { pulstakt, slagform, pulsfarg } from '../js/livruta.js';
let n = 0; const prov = (namn, f) => { f(); n++; console.log('ok', namn); }, bild = f => new URL('../texturer/vapenmeny/' + f + '.webp', import.meta.url), harBilder = existsSync(new URL('../texturer/vapenmeny/', import.meta.url));
prov('alla vapen i spelet finns i menyn, och inga andra', () => assert.deepEqual(Object.keys(FAKTA).sort(), Object.keys(VAPEN).sort()));
prov('sex rutor per vapen, utan tomma eller trasiga värden', () => { for (const id in FAKTA) { const r = rutor(id); assert.equal(r.length, 6, id); for (const [a, b, c] of r) for (const v of [a, b, c]) assert.ok(v && !/undefined|NaN|null/.test(v), id + ' ' + a); } });
prov('magasin och fart är spelets egna', () => { for (const id in FAKTA) { const r = rutor(id); assert.ok(r[1][1].startsWith(VAPEN[id].magasin + ' '), id); assert.ok(r[4][1].startsWith(VAPEN[id].v0 + ' '), id); } });
prov('bara vapen med förstorande sikte visar förstoring', () => { for (const id in FAKTA) assert.equal(!!FAKTA[id].zoom, !['jarn', 'mgjarn'].includes(VAPEN[id].sikte), id); });
prov('automatvapen visar takten i spelet', () => { assert.equal(rutor('thompson')[2][1], '700'); for (const id in FAKTA) assert.equal(!!VAPEN[id].auto, rutor(id)[2][2] === 'automateld', id); });
prov('pulsen stiger när man är trött eller skadad', () => { assert.equal(pulstakt(100, 100), 68); assert.ok(pulstakt(10, 100) > 125); assert.ok(pulstakt(100, 20) > 100); assert.ok(slagform(0.285) > 0.9 && Math.abs(slagform(0.8)) < 0.01); assert.notEqual(pulsfarg(100), pulsfarg(20)); });
if (harBilder) prov('alla bilder finns', () => { for (const id in FAKTA) for (const f of ['v_' + id, 's_' + id, FAKTA[id].kal]) assert.ok(existsSync(bild(f)), f); for (const f of ['granat', 'sikte']) assert.ok(existsSync(bild(f)), f); }); else console.log('hoppar över bilderna: mappen texturer/vapenmeny finns inte här');
console.log(n + ' prov klara');
