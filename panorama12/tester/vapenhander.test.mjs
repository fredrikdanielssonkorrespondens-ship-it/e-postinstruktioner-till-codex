import { test } from 'node:test'; import assert from 'node:assert/strict';
import { hindersank, hamtaNya, NYA, vapenpaket } from '../js/vapenhander.js';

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
test('varje vapen har ett eget paket med alla sina filer, och granaterna ligger inte i något', () => {
  const p = vapenpaket(), alla = Object.values(p).flat();
  assert.deepEqual(Object.keys(p).sort(), Object.keys(NYA).filter(n => n !== 'granat' && n !== 'skaftgranat').sort());
  for (const [namn, filer] of Object.entries(p)) { assert.deepEqual(filer, Object.values(NYA[namn]).map(f => 'modeller/nya/' + f)); assert.ok(filer.length >= 2, namn); }
  assert.equal(new Set(alla).size, alla.length); assert.ok(!alla.some(f => /granat|hander_ytor/.test(f)));
});
test('på sidan med egna vapenpaket hämtas ett vapen först när det väljs, och ett misslyckat försök går att göra om', async () => {
  // laddare.delat = vapnen ligger i egna paket. sakt = filer som inte går att hämta just nu.
  const sakt = new Set(), hamtat = [], l = { delat: true, glb: async n => ({ n }), packad: async n => { hamtat.push(n); return [...sakt].some(x => n.includes(x)) ? null : { n }; }, tolka: async b => b };
  const f = await hamtaNya(l, 'kar98k');
  assert.ok(f.start && f.start.fil === 'kar98k'); assert.ok(hamtat.every(n => n.includes('kar98k')), 'bara det valda vapnet hämtas vid start');
  assert.equal(f.iMinnet('kar98k'), true); assert.equal(f.iMinnet('thompson'), false); assert.equal(f.iMinnet('garandjarn'), false);
  await f.resten(); assert.ok(hamtat.every(n => n.includes('kar98k')), 'inget hämtas i bakgrunden');
  sakt.add('thompson_hander'); assert.equal(await f.hamta('thompson'), false); assert.equal(f.iMinnet('thompson'), false);
  sakt.clear(); assert.equal(await f.hamta('thompson'), true); assert.equal(f.iMinnet('thompson'), true); assert.ok(f.packat.thompson.gevar && f.packat.thompson.hander);
  const n = hamtat.length; assert.equal(await f.hamta('thompson'), true); assert.equal(hamtat.length, n, 'ett vapen som redan är här hämtas inte igen');
  assert.equal(await f.hamta('garandjarn'), true); assert.equal(f.iMinnet('garand'), true, 'Garanden med vanligt sikte delar filer med den med rödpunkt');
  // Sviker nätet för det valda vapnet redan vid start finns det kvar att försöka med.
  sakt.add('g43'); const g = await hamtaNya(l, 'g43'); assert.equal(g.start, null); assert.equal(g.iMinnet('g43'), false); assert.equal(await g.hamta('g43'), false); sakt.clear(); assert.equal(await g.hamta('g43'), true);
});
test('utan egna vapenpaket är det som förut: ett vapen som inte går att hämta tas bort, och den gamla modellen används', async () => {
  const l = { glb: async n => ({ n }), packad: async n => n.includes('bar_hander') ? null : { n }, tolka: async b => b }, f = await hamtaNya(l, 'garand');
  assert.equal(f.iMinnet('bar'), false); assert.equal(await f.hamta('bar'), true); assert.ok(!f.packat.bar); assert.equal(f.iMinnet('bar'), true);
});
