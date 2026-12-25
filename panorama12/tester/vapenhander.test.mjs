import { test } from 'node:test'; import assert from 'node:assert/strict';
import { hindersank, hamtaNya, NYA } from '../js/vapenhander.js';

test('geväret sänks bara när pipan höjs, och mer ju högre den höjs', () => {
  assert.equal(hindersank(0.3, -1.2, false), 0); assert.equal(hindersank(0.3, 0.3, false), 0); assert.equal(hindersank(0, 1.3, false), 0);
  let forr = 0; for (let a = 0.42; a < 1.4; a += 0.05) { const s = hindersank(0.3, a, false); assert.ok(s >= forr && s <= 1); forr = s; } assert.equal(forr, 1);
});
test('liggande sänks geväret tidigare än stående', () => assert.ok(hindersank(0.25, 0.6, true) > hindersank(0.25, 0.6, false)));
test('ett gevär tas bara med om alla dess filer finns', async () => {
  const L = (sakt = []) => { const h = n => sakt.some(x => n.includes(x)) ? null : { n }; return { uppackade: [], glb: async n => h(n), packad: async n => h(n), async tolka(b) { if (this && this.uppackade) this.uppackade.push(b.n); return b; } }; };
  const l = L(); l.tolka = l.tolka.bind(l); const alla = await hamtaNya(l, 'garandjarn');
  assert.deepEqual([...Object.keys(alla.packat), 'granat', 'skaftgranat'].sort(), Object.keys(NYA).sort()); assert.ok(alla.granat && alla.skaftgranat && alla.handytor);
  assert.equal(alla.start.fil, 'garand'); assert.deepEqual(l.uppackade.sort(), ['modeller/nya/garand.glb', 'modeller/nya/garand_hander.glb']);       // bara det valda geväret packas upp
  const utan = await hamtaNya(L(['enfield_hander'])); assert.ok(!utan.packat.enfield && utan.packat.springfield && !utan.start);
  assert.equal(typeof alla.packat.bar, 'function'); await alla.resten(); assert.equal(alla.packat.bar.gevar.n, 'modeller/nya/bar.glb');       // de andra hämtas när spelet har startat
  const trasig = await hamtaNya(L(['bar_hander']), 'garand'); await trasig.resten(); assert.ok(!trasig.packat.bar && trasig.packat.g43.gevar);
  assert.deepEqual(await hamtaNya(L([''])), {});
  assert.deepEqual(await hamtaNya(L(['hander_ytor'])), {});       // utan handbilderna används de gamla gevären
});
