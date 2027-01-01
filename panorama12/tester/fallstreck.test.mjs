// node tester/fallstreck.test.mjs – strecken för varje fälld fiende, och hårkorset utan sikte
import { STRECK, strecktext, streckgrupper, skapaFallstreck } from '../js/fallstreck.js';
import { HOFT, hoftglapp, glappTan, hoftkula } from '../js/hoftkors.js';
let fel = 0; const ok = (v, t, x = '') => { if (!v) { fel++; console.log('FEL', t, x); } else console.log('ok', t); };
ok(JSON.stringify(streckgrupper([0, 1, 0, 0, 0, 1])) === '[[0,1,0,0,0],[1]]', 'vart femte streck avslutar en grupp');
ok(streckgrupper(Array(60).fill(0)).flat().length === STRECK.mest, 'aldrig fler än plats finns för');
ok(strecktext({ del: 'huvud', langd: 84.4 }).rubrik === 'Huvudträff' && strecktext({ del: 'huvud', langd: 84.4 }).rad === '84 m', 'träff i huvudet står, med avståndet');
ok(strecktext({ del: 'kropp', langd: 12 }).rubrik === 'Fälld' && strecktext({ del: '', langd: 0 }).rad === '', 'en vanlig fällning');
ok(strecktext({ del: 'kropp', langd: 50, slag: 'spelare' }).rubrik === 'Motspelaren fälld' && strecktext({ del: 'huvud', langd: 50, slag: 'spelare' }).rad === 'Motspelaren · 50 m', 'motspelaren');
// en enkel sida
const nod = t => { const K = new Set(); return { t, barn: [], hidden: false, textContent: '', offsetWidth: 1, classList: { add: (...a) => a.forEach(x => K.add(x)), remove: (...a) => a.forEach(x => K.delete(x)), toggle: (x, v) => v ? K.add(x) : K.delete(x), contains: x => K.has(x) }, appendChild(b) { this.barn.push(b); }, setAttribute() {}, K }; };
const rad = nod('div'), b = nod('b'), sp = nod('span'), p = nod('p'); p.querySelector = s => s === 'b' ? b : sp; const el = nod('div'); el.hidden = true; el.querySelector = s => s === '.rad' ? rad : p; el.ownerDocument = { createElement: nod };
const ljud = [], F = skapaFallstreck(el, { ljud: h => ljud.push(h) }); F.visa(true); ok(el.hidden, 'inget syns innan någon är fälld');
F.fallen({ del: 'kropp', langd: 40 }); F.fallen({ del: 'huvud', langd: 90 }); ok(F.antal === 2 && !el.hidden && b.textContent === 'Huvudträff' && el.K.has('huvud') && el.K.has('visar'), 'andra strecket är en huvudträff'); ok(ljud.join() === 'false,true', 'ljudet får veta vilken sort');
const nya = rad.barn.at(-1).barn.filter(s => s.K.has('ny')); ok(nya.length === 1 && nya[0].K.has('huvud'), 'bara det nya strecket hoppar');
F.steg(0.5); ok(el.K.has('landat'), 'strecket har landat'); F.steg(3); ok(!el.K.has('visar') && !el.hidden, 'texten försvinner, strecken är kvar'); F.visa(false); ok(el.hidden, 'göms i menyn'); F.visa(true); ok(!el.hidden, 'och kommer tillbaka'); F.nollstall(); F.visa(true); ok(F.antal === 0 && el.hidden, 'ny omgång börjar från noll');
// hårkorset
const sta = hoftglapp({}); ok(sta / HOFT.bredd > 0.065 && sta / HOFT.bredd < 0.13, 'klart bredare än förr (1,5 %), men smalare än Fredriks gula streck (13–21 %)', sta / HOFT.bredd);
ok(hoftglapp({ stallning: 'ligg' }) < hoftglapp({ stallning: 'kna' }) && hoftglapp({ stallning: 'kna' }) < sta && hoftglapp({ sprint: true, fart: 5 }) > hoftglapp({ fart: 1 }) && hoftglapp({ fart: 1 }) > sta && hoftglapp({ sedanSkott: 0 }) > sta, 'smalare när man ligger, bredare när man går, springer och just har skjutit');
const e5 = 1 / Math.tan(30 * Math.PI / 180), tan = glappTan(sta, 760, e5); let inne = 0, mest = 0, tr = d => { let n = 0; for (let i = 0; i < 20000; i++) { const [x, y] = hoftkula(tan, Math.random(), Math.random()); mest = Math.max(mest, Math.hypot(x, y)); if (Math.abs(x * d) < 0.22 && Math.abs(y * d) < 0.5) n++; } return n / 20000; };
const p4 = tr(4), p10 = tr(10), p40 = tr(40); ok(mest <= tan + 1e-9, 'alla kulor hamnar innanför strecken'); ok(p4 > 0.95 && p10 > 0.45 && p10 < 0.85 && p40 < 0.2, 'på nära håll träffar man, på 40 meter går det inte att sikta utan sikte', [p4, p10, p40].map(v => v.toFixed(2)).join(' '));
console.log([p4, p10, p40].map(v => v.toFixed(2)).join(' ')); console.log(fel ? `${fel} FEL` : 'ALLT OK'); process.exit(fel ? 1 : 0);
