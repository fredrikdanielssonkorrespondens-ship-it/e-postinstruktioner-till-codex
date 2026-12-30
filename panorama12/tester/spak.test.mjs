// Styrspaken, de flyttbara knapparna, glimten och rekylens mått.
import { spakvarde } from '../js/spak.js';
import { skapaRorelse, farter, backFart } from '../js/styrning.js';
import { inomSkarmen } from '../js/knappflytt.js';
import { glimtstyrka } from '../js/glimt.js';
import { VAPEN } from '../js/vapenlista.js';
let antal = 0, fel = 0; const ok = (v, t) => { antal++; if (!v) { fel++; console.log('FEL:', t); } };
const f = farter('sta'), nara = (a, b) => Math.abs(a - b) < 0.02;
ok(!spakvarde(0.05, 0.05, 'sta').fram, 'mitten: står still');
ok(spakvarde(0, 0.5, 'sta').fart[0] > 0 && spakvarde(0, 0.5, 'sta').fart[0] < f[3], 'halvvägs: går');
ok(spakvarde(0, 1, 'sta').spring && spakvarde(0, 1, 'sta').fart[0] === f[4], 'längst ut: springer');
ok(!spakvarde(0, 1, 'sta', true).spring, 'utan ork: ingen språngmarsch'); ok(!spakvarde(0.8, 0.6, 'sta').spring, 'snett: springer inte');
ok(nara(spakvarde(0, -1, 'sta').fart[0], -backFart('sta')), 'bakåt: backar'); ok(spakvarde(1, 0, 'sta').fart[1] > 0 && spakvarde(-1, 0, 'sta').fart[1] < 0, 'åt sidan');
{ const R = skapaRorelse(), kor = n => { for (let i = 0; i < n; i++) R.uppdatera(1 / 60); };
  R.dra(spakvarde(0, 1, 'sta')); kor(240); ok(nara(R.S.v, f[4]) && R.S.vaxel === 4, 'spaken driver soldaten till full fart: ' + R.S.v); R.S.utanOrk = true; R.S.vaxel = 3; kor(240); ok(R.S.v <= f[3] + 0.02, 'orken slut: saktar in'); R.S.utanOrk = false;
  R.dra(null); kor(240); ok(R.S.v === 0 && R.S.vaxel === 0, 'släpp: stannar'); R.dra(spakvarde(1, 0, 'sta')); kor(120); ok(R.S.vs > 0 && Math.abs(R.S.v) < 0.01, 'sidsteg');
  R.stanna(); R.dra(spakvarde(0, 1, 'sta')); kor(60); ok(R.S.v < 0.01, 'stoppad av ett hörn: spaken gäller först när den har släppts'); R.dra(null); R.dra(spakvarde(0, 0.6, 'sta')); kor(60); ok(R.S.v > 0, 'och sedan går han igen'); }
{ const r = { left: 10, right: 70, top: 600, bottom: 660 }; ok(inomSkarmen(r, -500, 500, 402, 721).join() === '-6,57', 'knappen stannar på skärmen'); ok(inomSkarmen(r, 50, -50, 402, 721).join() === '50,-50', 'och följer annars fingret'); }
ok(glimtstyrka(40, 0, 1) === 0 && glimtstyrka(120, 20, 1) === 0 && glimtstyrka(120, 0, -0.5) === 0, 'ingen glimt nära, från sidan eller med solen bakom sig'); ok(glimtstyrka(140, 0, 1) > 0.9 && glimtstyrka(120, 5, 1) < glimtstyrka(120, 0, 1), 'stark rakt mot en med solen framför sig');
ok(VAPEN.springfield.rekyl > VAPEN.garand.rekyl && VAPEN.garand.rekyl > VAPEN.carbine.rekyl && VAPEN.carbine.rekyl > VAPEN.mg42.rekyl, 'rekylen följer vapnet');
console.log(fel ? `SPAK: ${fel} FEL av ${antal}` : `SPAK: alla ${antal} prov godkända`); process.exit(fel ? 1 : 0);
