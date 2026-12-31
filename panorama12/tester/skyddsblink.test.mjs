// Skyddsmärket: hör bara till spelet för två. Det får inte följa med en soldat in i ensamspelet, och bara motspelarens figurer blinkar.
import { readFileSync } from 'node:fs';
let ok = 0, fel = 0; const prov = (n, v) => { if (v) ok++; else { fel++; console.log('FEL', n); } };
const kod = readFileSync(new URL('../js/soldat.js', import.meta.url), 'utf8');
const blinkarBort = new Function('return ' + kod.match(/export const blinkarBort = ([^;]+);/)[1])();
const tider = Array.from({ length: 50 }, (_, i) => i / 25), borta = s => tider.filter(t => blinkarBort(s, t)).length;
prov('motspelaren blinkar', borta({ styrd: true, skyddad: true, lever: true }) > 15 && borta({ styrd: true, skyddad: true, lever: true }) < 35);
prov('egna kamrater blinkar aldrig', borta({ styrd: false, skyddad: true, lever: true }) === 0 && borta({ skyddad: true, lever: true }) === 0);
prov('oskyddad motspelare syns hela tiden', borta({ styrd: true, skyddad: false, lever: true }) === 0);
prov('fallen motspelare syns hela tiden', borta({ styrd: true, skyddad: true, lever: false }) === 0);
prov('ritningen använder regeln', /syns = aktiv && !s\.skal && !blinkarBort\(s, t\)/.test(kod));
// En soldat som ställs upp på nytt (stallUpp → aterstall) börjar utan märket. Kropparna återanvänds mellan spelet för två och ensamspelet.
{ const a = kod.indexOf('function aterstall(s)'), b = kod.indexOf('\n  }', a), del = kod.slice(a, b); prov('återställningen tar bort märket', a > 0 && /skyddad: false/.test(del)); const u = kod.slice(kod.indexOf('function stallUpp(defs)'), kod.indexOf('function stallUpp(defs)') + 1400); prov('uppställningen återställer varje soldat', /aterstall\(s\)/.test(u)); }
console.log(`${ok} av ${ok + fel} prov gick bra`); if (fel) process.exit(1);
