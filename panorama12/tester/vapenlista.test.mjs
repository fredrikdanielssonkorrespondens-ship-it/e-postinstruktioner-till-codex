// Prov för vapenlistan (js/vapenlista.js): skadan per vapen och det som resten av spelet räknar med. Kör: node tester/vapenlista.test.mjs
import { VAPEN, skadefaktor } from '../js/vapenlista.js';
import { SCHEMA } from '../js/installningar.js';
let fel = 0, antal = 0;
const ok = (v, text, extra = '') => { antal++; if (!v) { fel++; console.log('FEL  ' + text + (extra !== '' ? '  → ' + extra : '')); } };
const ids = Object.keys(VAPEN);

for (const id of ids) {
  const v = VAPEN[id];
  ok(v.magasin > 0 && v.klamrar > 0 && v.v0 > 100 && v.skottTid > 0 && v.laddTid > 0 && typeof v.ljud === 'string' && typeof v.namn === 'string', id + ': magasin, fart, skottakt, laddtid, ljud och namn');
  ok(skadefaktor(id) > 0 && skadefaktor(id) <= 1, id + ': skadan är en andel av en gevärskula', skadefaktor(id));
  ok(!v.auto || v.skottTid <= 0.2, id + ': ett automatvapen skjuter minst fem skott i sekunden', v.skottTid);
}
ok(skadefaktor('finns-inte') === 1 && skadefaktor(undefined) === 1, 'ett okänt vapen räknas som gevär');
ok(skadefaktor('garand') === 1 && skadefaktor('kar98k') === 1 && skadefaktor('mg42') === 1 && skadefaktor('bar') === 1 && skadefaktor('g43') === 1, 'gevär och kulsprutor gör full skada');
ok(skadefaktor('colt') === 0.5 && skadefaktor('p38') === 0.5 && skadefaktor('thompson') === 0.5 && skadefaktor('carbine') === 0.7, 'pistolkulor gör hälften, karbinen 70 %');
// Med de talen: kroppsträff 75. Pistolkula 37,5 (tre träffar fäller), karbin 52,5 (två träffar), huvudet 200 × 0,5 = 100 (fäller direkt).
ok(75 * skadefaktor('colt') * 2 < 100 && 75 * skadefaktor('colt') * 3 >= 100 && 75 * skadefaktor('carbine') * 2 >= 100 && 200 * skadefaktor('p38') >= 100, 'tre pistolträffar i kroppen fäller, två med karbinen, och ett huvudskott fäller alltid');
{
  const s = SCHEMA.find(x => x.id === 'vapen'), iSchema = s.val.map(v => v[0]);
  ok(ids.every(id => iSchema.includes(id)) && iSchema.every(id => VAPEN[id]), 'inställningen för vapen har samma vapen som listan', iSchema.filter(id => !VAPEN[id]).concat(ids.filter(id => !iSchema.includes(id))).join(', '));
  ok(VAPEN[s.varde], 'vapnet man börjar med finns i listan', s.varde);
  // I en duell skickas vapnet som sitt nummer i listan. De sex första får därför aldrig byta plats.
  ok(ids.slice(0, 6).join() === 'garand,kar98k,garandjarn,springfield,enfield,mg42', 'de gamla vapnens nummer är oförändrade', ids.slice(0, 6).join());
  ok(ids.length <= 255, 'vapnets nummer ryms i en byte');
}
console.log(fel ? `${fel} av ${antal} prov misslyckades` : `Alla ${antal} prov klarades`); process.exit(fel ? 1 : 0);
