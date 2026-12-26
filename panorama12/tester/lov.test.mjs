// Prov av buskage som gömställe: löv skymmer men stoppar varken geväret eller kulan, och den som skjuter därifrån syns en stund.
import { skapaKollision } from '../js/kollision.js';
import { skapaLag, malAvSpelare, LAGVAL } from '../js/lag.js';
let n = 0, fel = 0; const ok = (v, t) => { n++; if (!v) { fel++; console.log('FEL ', t); } };
const varld = () => { const K = skapaKollision({ hojd: () => 0 });
  K.laggLada({ x: 0, z: 0, bx: 6, bz: 0.8, rot: 0, y0: -0.5, y1: 0.6, material: 'jord', namn: 'häck:vall' });
  K.laggLada({ x: 0, z: 0, bx: 6, bz: 1.0, rot: 0, y0: 0.6, y1: 2.6, material: 'lov', kula: false, namn: 'häck:grönska' });
  K.laggCylinder({ x: 20, z: 0, r: 1.3, y0: -0.4, y1: 2.2, material: 'lov', ga: false, kula: false, namn: 'buske' }); return K; };
const spelare = (x, z, st = 'kna') => ({ x, y: 0, z, oga: LAGVAL.oga[st], fartNu: 0, lever: true });
const soldat = (x, z) => ({ i: 1, sida: 1, x, y: 0, z, stallning: 'sta', riktning: 0, lever: true, larm: true, vaksam: 9, mal: null, inr: { t: 0 } });
const ser = (L, s, sek) => { for (let t = 0; t < sek; t += 0.2) { L.uppdatera(0.2); L.se(s, 0.2); } const e = s.syn.get('jag'); return !!e && e.t < 0.5; };

{ const K = varld();
  ok(K.former.find(f => f.namn === 'buske').gles === true, 'en buske räknas som löv att krypa in i');
  ok(!K.former.find(f => f.namn === 'häck:grönska').gles, 'en tät häck gör det inte');
  ok(!!K.blockerad(20.4, 0, 0.1, 0.2, 1.1, 'gles') && !K.blockerad(23, 0, 0.1, 0.2, 1.1, 'gles'), 'inne i busken och utanför skiljs åt');
  ok(!!K.strale(0, 1, 1.4, 0, 0, -1, 1, 'ga') && !K.strale(0, 1, 1.4, 0, 0, -1, 1, 'ga', { utom: 'lov' }), 'geväret går genom löven');
  ok(!!K.strale(0, 0.4, 1.4, 0, 0, -1, 1, 'ga', { utom: 'lov' }), 'men inte genom jordvallen under dem');
  ok(!K.strale(0, 1, 1.4, 0, 0, -1, 30, 'kula') && !!K.strale(0, 0.4, 1.4, 0, 0, -1, 30, 'kula'), 'kulan går genom löven och tar i vallen'); }

for (const [namn, x, z, sx] of [['bakom häcken', 0, 1.2, 0], ['i busken', 20, 0, 20]]) {
  const K = varld(), L = skapaLag({ K, hojd: () => 0, slump: () => 0.5 }), P = spelare(x, z), jag = L.lagg(malAvSpelare(P, { id: 'jag', sida: 0 })), s = soldat(sx, -40); s.riktning = Math.PI;
  ok(!ser(L, s, 4), namn + ': den som är stilla syns inte på 40 meter');
  L.hordes(jag, P.x, P.z); ok(ser(L, s, 1), namn + ': efter ett skott syns skytten');
  ok(!ser(L, s, LAGVAL.rojd + 1.5), namn + ': och är gömd igen efter en stund');
  s.z = -3.5; ok(ser(L, s, 1), namn + ': på nära håll syns man ändå');
}
{ const K = varld(); K.laggLada({ x: 0, z: -15, bx: 8, bz: 1, rot: 0, y0: 0, y1: 2.6, material: 'lov', kula: false, namn: 'häck:grönska' });
  const L = skapaLag({ K, hojd: () => 0, slump: () => 0.5 }), P = spelare(0, 1.2), jag = L.lagg(malAvSpelare(P, { id: 'jag', sida: 0 })), s = soldat(0, -40); s.riktning = Math.PI; L.hordes(jag, 0, 1.2);
  ok(!ser(L, s, 1), 'en häck längre fram skymmer också efter ett skott'); }
console.log(fel ? `LÖV: ${fel} av ${n} prov underkända` : `LÖV: alla ${n} prov godkända`); process.exit(fel ? 1 : 0);
