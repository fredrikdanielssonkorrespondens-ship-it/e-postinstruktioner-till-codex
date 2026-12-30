// Kamraternas utrop (js/utrop.js): vad de säger, när de tiger och åt vilket håll.
import { skapaUtrop, UTROP, RADER, hall, platsFor } from '../js/utrop.js';
import { SCENARIER, HUSBROPLATSER } from '../js/ensam.js';
let ok = 0, fel = 0; const prov = (namn, v) => { if (v) ok++; else { fel++; // "lugnt" i kön stryks när lugnet bryts innan raden blir ledig (Utrop_Kokontroll V1)
for (const [namn, fall, vantat] of [['tyst', {}, 'lugnt'], ['gammalt minne', { sedda: [{ ...tysk(0, 5), t: 2 }] }, 'lugnt'], ['osäkert minne', { sedda: [{ ...tysk(0, 5), osaker: true }] }, 'lugnt'], ['någon syns', { sedda: [tysk(0, 5)] }, 'vete'], ['strid', { lugn: false }, undefined], ['vid muren', { sedda: [tysk(-20, 160)] }, 'muren']]) {
  const { u } = nytt(), s = kor(43, tid => ({ ...grund, ledigt: tid > 41, ...(tid >= 40.5 ? fall : {}) }), u); prov('lugnt i kön: ' + namn, (s[0] || [])[0] === vantat); }
// fienden är framme: det bryter ett annat besked, men inte kartan eller menyn
{ const { u } = nytt(), s = kor(12, { ...grund, ledigt: false, sedda: [tysk(-27, 178)] }, u); prov('gården bryter', s.length === 1 && s[0][0] === 'garden'); }
{ const { u } = nytt(), s = kor(12, { ...grund, ledigt: false, sedda: [tysk(64, 106)] }, u); prov('bron väntar', s.length === 0); }
{ const { u } = nytt(), s = kor(12, { ...grund, spelar: false, sedda: [tysk(-27, 178)] }, u); prov('tyst med kartan framme', s.length === 0); }
console.log('FEL', namn); } };
const kamrater = [{ namn: 'Harris', lever: true }, { namn: 'Miller', lever: true }, { namn: 'Novak', lever: false }];
const grund = { platser: HUSBROPLATSER, kamrater, x: -28, z: 169.75, yaw: 0, iVete: (x, z) => z > -60 && z < 80, ledigt: true, lugn: true, sedda: [] };
function kor(sek, v, u) { const ut = []; for (let i = 0; i < sek * 10; i++) { const id = u.uppdatera(0.1, typeof v === 'function' ? v(i / 10) : v); if (id) ut.push([id, i / 10]); } return ut; }
const nytt = () => { const rader = []; let n = 0; const u = skapaUtrop({ visa: (t, s) => rader.push([t, s]), slump: () => (n = (n * 7 + 3) % 10) / 10 }); return { u, rader }; };
const tysk = (x, z) => ({ x, z, t: 0, mal: { lever: true }, osaker: false });

// raderna
for (const [id, r] of Object.entries(RADER)) for (const rad of r.rader) { prov(`${id}: ryms (${rad.length})`, rad.length <= 44); prov(`${id}: slutar rätt`, r.hall ? /[a-zåäö]$/.test(rad) : /[.!?]$/.test(rad)); prov(`${id}: inga siffror eller utländska tecken`, /^[A-Za-zÅÄÖåäö .,!?]+$/.test(rad)); }
// hållet: norr är −z, höger är öster
prov('rakt fram', hall(0, 0, 0, -50, 0) === 'rakt fram'); prov('höger', hall(0, 0, 40, -20, 0) === 'till höger'); prov('vänster', hall(0, 0, -40, -20, 0) === 'till vänster'); prov('bakom', hall(0, 0, 3, 50, 0) === 'bakom oss');
prov('följer blicken', hall(0, 0, 50, 0, Math.PI / 2) === 'rakt fram'); prov('runt hela varvet', hall(0, 0, -1, 50, Math.PI - 0.05) === 'rakt fram');
// platserna på Huset vid bron
prov('basen', platsFor(HUSBROPLATSER, -23, -120) === 'bas'); prov('bron', platsFor(HUSBROPLATSER, 64, 106) === 'bron'); prov('gården', platsFor(HUSBROPLATSER, -27, 178) === 'garden'); prov('muren', platsFor(HUSBROPLATSER, -21, 167) === 'muren'); prov('vetet har ingen egen ruta', platsFor(HUSBROPLATSER, 30, 20) === null);
prov('uppdraget har platserna', SCENARIER.husbrostrid.utrop === HUSBROPLATSER); prov('andra uppdrag tiger', !SCENARIER.gruppstrid.utrop && !SCENARIER.prickstrid.utrop);

// tyst i början, sedan bron med ett namn först
{ const { u, rader } = nytt(), s = kor(20, { ...grund, sedda: [tysk(64, 106)] }, u); prov('bron sägs en gång', s.length === 1 && s[0][0] === 'bron'); prov('inte för tidigt', s[0][1] >= UTROP.borja - 0.2); prov('namn först', /^(Harris|Miller): /.test(rader[0][0])); prov('den fallne tiger', !rader.some(r => r[0].startsWith('Novak'))); }
// samma sak igen först efter en stund, och paus mellan två utrop
{ const { u } = nytt(), s = kor(100, { ...grund, sedda: [tysk(64, 106), tysk(20, 20), tysk(-20, 160)] }, u); prov('viktigast först', s[0][0] === 'muren'); prov('paus', s.every((q, i) => !i || q[1] - s[i - 1][1] >= (RADER[q[0]].prio >= UTROP.viktig ? UTROP.pausViktig : UTROP.paus) - 0.15)); const m = s.filter(q => q[0] === 'muren').map(q => q[1]); prov('inte tjatigt', m.every((q, i) => !i || q - m[i - 1] >= UTROP.igen - 0.2)); prov('alla tre sägs', new Set(s.map(q => q[0])).size >= 3); }
// vetet får ett håll
{ const { u, rader } = nytt(); kor(12, { ...grund, sedda: [tysk(60, 40)] }, u); prov('vetet, till höger', rader.length === 1 && / vetet, (till höger|rakt fram)!$/.test(rader[0][0])); }
// osäkra och gamla minnen räknas inte
{ const { u } = nytt(); const s = kor(30, { ...grund, sedda: [{ ...tysk(64, 106), osaker: true }, { ...tysk(20, 20), t: 5 }, { ...tysk(-20, 160), mal: null }] }, u); prov('gissningar sägs inte', s.length === 0); }
// kulsprutan
{ const { u, rader } = nytt(); kor(10, grund, u); u.handelse('tom'); const s = kor(5, grund, u); prov('kulsprutan tystnar', s.length === 1 && s[0][0] === 'tom'); prov('utan håll', /[.!]$/.test(rader[0][0])); prov('okänd händelse', u.handelse('nej') === false); }
// ett annat besked visas: utropet väntar, och glöms om det blir gammalt
{ const { u } = nytt(); kor(10, grund, u); u.handelse('tom'); const s = kor(10, t => ({ ...grund, ledigt: t > 2 }), u); prov('väntar på sin tur', s.length === 1 && s[0][1] >= 1.9); }
{ const { u } = nytt(); kor(10, grund, u); u.handelse('tom'); const s = kor(10, t => ({ ...grund, ledigt: t > UTROP.vantarViktig + 1 }), u); prov('gammalt sägs inte', s.length === 0); }
// en viktig sak får vänta ut en mindre viktig rad
{ const { u } = nytt(); kor(10, grund, u); u.handelse('bud'); const s = kor(1, grund, u); u.handelse('eld'); const s2 = kor(10, grund, u); prov('kulsprutan sägs strax efteråt', s.length === 1 && s2.length === 1 && s2[0][0] === 'eld' && s2[0][1] < 4); }
{ const { u } = nytt(); kor(10, grund, u); u.handelse('bud'); const s = kor(10, t => ({ ...grund, ledigt: t > UTROP.vantar + 1 }), u); prov('en liten sak glöms fortare', s.length === 0); }
// ingen kamrat vid liv: ingen säger något
{ const { u } = nytt(); const s = kor(30, { ...grund, kamrater: kamrater.map(k => ({ ...k, lever: false })), sedda: [tysk(64, 106)] }, u); prov('ingen kvar som ropar', s.length === 0); }
// lugnt en längre stund
{ const { u } = nytt(); const s = kor(150, grund, u); prov('lugnt', s.length >= 1 && s.every(q => q[0] === 'lugnt') && s[0][1] > UTROP.lugnt - 1); prov('lugnt inte för ofta', s.length <= 2); }
{ const { u } = nytt(); const s = kor(100, { ...grund, lugn: false }, u); prov('lugnt sägs inte före första skottet', s.length === 0); }
{ const { u } = nytt(); kor(20, { ...grund, sedda: [tysk(64, 106)] }, u); u.nollstall(); const s = kor(20, { ...grund, sedda: [tysk(64, 106)] }, u); prov('ny omgång börjar om', s.length === 1); }
console.log(`utrop: ${ok} rätt, ${fel} fel`); process.exit(fel ? 1 : 0);
