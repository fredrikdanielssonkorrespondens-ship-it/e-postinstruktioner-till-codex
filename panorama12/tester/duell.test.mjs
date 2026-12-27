// Prov för duellens regler (js/nat/duell.js). Kör: node tester/duell.test.mjs
// Två spelare kopplas ihop med en låtsad förbindelse som kan fördröja meddelandena.
import { skapaDuell, valjPlats, DUELLVAL } from '../js/nat/duell.js';
import { VAPEN, skadefaktor } from '../js/vapenlista.js';
let fel = 0, antal = 0;
const ok = (v, text, extra = '') => { antal++; if (!v) { fel++; console.log('FEL  ' + text + (extra !== '' ? '  → ' + extra : '')); } };
const SKADA = { huvud: 200, kropp: 75, ben: 45 }, IDN = Object.keys(VAPEN), nr = id => IDN.indexOf(id);

// En liten värld: två duellanter med var sin hälsa, och en kö åt varje håll.
function varld({ fordrojning = 0, minneA = null, minneB = null, rum = 'rum1' } = {}) {
  const W = { t: 0, ko: [], logg: { a: [], b: [] } };
  const spelare = (namn, minne) => ({ namn, d: skapaDuell({ rum, minne }), halsa: 100, lever: true, omstarter: 0 });
  W.a = spelare('a', minneA); W.b = spelare('b', minneB);
  W.kopplad = true;
  const hantera = s => { for (const h of s.d.hamtaHandelser()) { W.logg[s.namn].push(h.typ);
    if (h.typ === 'traffad' && s.lever) { s.halsa -= SKADA[h.del] * skadefaktor(IDN[h.vapen]); if (s.halsa <= 0) { s.halsa = 0; s.lever = false; } }
    if (h.typ === 'omstart' || h.typ === 'nymatch') { s.halsa = 100; s.lever = true; s.omstarter++; s.d.borjatOm(); } } };
  W.steg = (dt = 0.05) => { W.t += dt;
    for (const [s, o] of [[W.a, W.b], [W.b, W.a]]) { s.d.minHalsa(s.halsa, s.lever); s.d.steg(dt); hantera(s); for (const m of s.d.hamtaUt()) if (W.kopplad) W.ko.push({ t: W.t + fordrojning, till: o, m: JSON.parse(JSON.stringify(m)) }); }
    const nu = W.ko.filter(k => k.t <= W.t); W.ko = W.ko.filter(k => k.t > W.t); for (const k of nu) { k.till.d.tagEmot(k.m); hantera(k.till); } };
  W.kor = (s, dt = 0.05) => { for (let i = 0; i < Math.round(s / dt); i++) W.steg(dt); };
  W.redo = () => { W.a.d.ansluten(true); W.b.d.ansluten(true); W.a.d.spelarNu(true); W.b.d.spelarNu(true); W.kor(DUELLVAL.skyddTid + 0.5 + 2 * fordrojning); };
  return W;
}

// ---------- grunderna ----------
{
  const W = varld(); W.a.d.ansluten(true); W.b.d.ansluten(true); W.kor(0.3);
  ok(W.a.d.mot.kand && W.b.d.mot.kand, 'båda får veta den andres läge direkt');
  ok(W.a.d.skyddad && W.a.d.mot.skydd, 'innan man har börjat spela är man skyddad, och motspelaren vet det');
  ok(W.a.d.traff('kropp') === false, 'en skyddad motspelare går inte att träffa');
  W.a.d.spelarNu(true); W.b.d.spelarNu(true); W.kor(1); ok(W.b.d.skyddad, 'skyddet gäller också en stund efter starten');
  W.kor(DUELLVAL.skyddTid); ok(!W.a.d.skyddad && !W.b.d.skyddad && !W.a.d.mot.skydd, 'sedan upphör skyddet', JSON.stringify(W.a.d.mot));
  ok(W.a.d.traff('ben') === true, 'en träff i benet skickas'); W.kor(0.3);
  ok(W.b.halsa === 55 && W.b.lever, 'den träffade tar skadan själv', W.b.halsa); ok(Math.round(W.a.d.mot.halsa) === 55, 'och skytten får veta den nya hälsan', W.a.d.mot.halsa);
  W.a.d.traff('kropp'); W.kor(0.3);
  ok(!W.b.lever && W.b.d.dod === 1, 'två träffar fäller motspelaren'); ok(W.a.d.poang.jag === 1 && W.a.d.poang.mot === 0 && W.b.d.poang.jag === 0 && W.b.d.poang.mot === 1, 'båda visar 1–0', JSON.stringify([W.a.d.poang, W.b.d.poang]));
  ok(W.logg.a.includes('fallde') && W.logg.b.includes('dod'), 'skytten får veta att motspelaren föll, och den fällde att hen föll', JSON.stringify(W.logg));
  ok(W.a.d.traff('huvud') === false, 'en fälld motspelare går inte att träffa igen');
  const livFore = W.b.d.liv; W.kor(DUELLVAL.omstartTid + 0.3);
  ok(W.b.lever && W.b.omstarter === 1 && W.b.d.liv === livFore + 1, 'den fällde börjar om efter några sekunder, med ett nytt liv', W.b.d.liv);
  ok(W.b.d.skyddad && W.a.d.traff('huvud') === false, 'och är skyddad en stund'); W.kor(DUELLVAL.skyddTid + 0.3);
  ok(W.a.d.traff('huvud') === true, 'sedan går hen att träffa igen'); W.kor(0.3); ok(W.b.d.dod === 2, 'en träff i huvudet fäller direkt');
}
// ---------- skyddet upphör när man själv skjuter ----------
{
  const W = varld(); W.redo(); W.a.d.traff('huvud'); W.kor(DUELLVAL.omstartTid + 0.6);
  ok(W.b.d.skyddad, 'nyss omstartad: skyddad'); W.b.d.skot(); W.kor(0.2); ok(!W.b.d.skyddad && W.a.d.traff('kropp') === true, 'skjuter man själv upphör skyddet genast');
}
// ---------- menyn skyddar ----------
{
  const W = varld(); W.redo(); W.b.d.spelarNu(false); W.kor(0.2);
  ok(W.b.d.skyddad && W.a.d.mot.skydd && W.a.d.traff('huvud') === false, 'den som har menyn öppen är skyddad, och motspelaren vet det');
  W.kor(10); ok(W.b.d.skyddad, 'skyddet gäller så länge menyn är öppen');
  W.b.d.spelarNu(true); W.kor(0.5); ok(W.b.d.skyddad, 'och en kort stund efter att den stängs'); W.kor(DUELLVAL.skyddKort + 0.2); ok(!W.b.d.skyddad && W.a.d.traff('ben') === true, 'sedan går hen att träffa igen');
  W.b.d.skydda(); W.kor(0.2); ok(W.a.d.mot.skydd, 'skydd går att ge på nytt (när man har varit borta ur spelet)');
}
// ---------- gamla träffar räknas inte ----------
{
  const W = varld({ fordrojning: 0.6 }); W.redo();
  W.a.d.traff('huvud'); W.a.d.traff('huvud'); W.a.d.traff('huvud'); W.kor(1.5);
  ok(W.b.d.dod === 1, 'tre träffar på väg samtidigt fäller bara en gång', W.b.d.dod);
  W.kor(DUELLVAL.omstartTid + DUELLVAL.skyddTid + 1); ok(W.b.lever && W.b.halsa === 100, 'efter omstarten är hälsan hel: de gamla träffarna gällde det förra livet', W.b.halsa);
  // en träff som skickades mot det gamla livet men kommer fram efter omstarten
  const gammal = { t: 'tr', m: W.b.d.match, l: W.b.d.liv - 1, del: 'huvud' }; W.b.d.tagEmot(gammal); W.kor(0.2); ok(W.b.lever && W.b.halsa === 100, 'en träff med fel livnummer kastas');
  W.b.d.tagEmot({ t: 'tr', m: W.b.d.match + 3, l: W.b.d.liv, del: 'huvud' }); W.kor(0.2); ok(W.b.lever, 'en träff från en annan match kastas');
}
// ---------- skräp utifrån ----------
{
  const W = varld(); W.redo(); let kast = '';
  for (const m of [null, 7, 'hej', {}, { t: 'st' }, { t: 'st', m: -4 }, { t: 'st', m: 'x', l: {}, d: NaN }, { t: 'tr' }, { t: 'tr', m: 1, l: W.b.d.liv, del: 'pansar', p: [1, NaN, 3], f: 'x' }, { t: 'ny', m: 'tolv' }, { t: 'okänd' }]) { try { W.b.d.tagEmot(m); } catch (e) { kast = String(e); } }
  W.kor(0.2); ok(!kast, 'trasiga meddelanden får inte krascha något', kast);
  ok(W.b.halsa === 25 && W.b.d.match === 1, 'en okänd kroppsdel räknas som kroppen, och inget annat ändrades', W.b.halsa + ' ' + W.b.d.match);
  W.b.d.tagEmot({ t: 'st', m: 1, l: 1, d: 99999, h: -50, a: 1 }); ok(W.b.d.mot.dod <= 999 && W.b.d.mot.halsa === 0, 'orimliga tal kläms', JSON.stringify(W.b.d.mot));
}
// ---------- en hel match, också med fördröjning ----------
for (const fordrojning of [0, 0.4]) {
  const W = varld({ fordrojning }); W.redo(); let varv = 0;
  while (W.a.d.fas === 'spel' && varv++ < 40) { if (W.a.d.traff('huvud')) W.kor(DUELLVAL.omstartTid + DUELLVAL.skyddTid + 2 * fordrojning + 0.5); else W.kor(0.25); }
  const namn = fordrojning ? ' (0,4 s fördröjning)' : '';
  ok(W.a.d.fas === 'slut' && W.b.d.fas === 'slut', 'matchen tar slut hos båda' + namn, W.a.d.fas + ' ' + W.b.d.fas);
  ok(W.a.d.poang.jag === DUELLVAL.malPoang && W.b.d.poang.mot === DUELLVAL.malPoang && W.a.d.poang.mot === 0, 'slutställningen är 5–0 hos båda' + namn, JSON.stringify([W.a.d.poang, W.b.d.poang]));
  ok(W.a.d.resultat.vann === true && W.b.d.resultat.vann === false, 'den ena vann och den andra förlorade' + namn);
  const om = W.b.omstarter; W.kor(DUELLVAL.omstartTid + 2); ok(W.b.omstarter === om && !W.b.lever, 'efter matchens slut börjar ingen om av sig själv' + namn);
  ok(W.a.d.traff('huvud') === false, 'och inga träffar räknas' + namn);
  if (!fordrojning) { W.a.halsa = 0; W.a.lever = false; W.kor(0.5); ok(W.a.d.dod === 0 && W.b.d.poang.jag === 0, 'faller vinnaren efter matchens slut ändras inte resultatet', W.a.d.dod); }
  // ny match: gästen trycker
  W.b.d.nyMatch(); W.kor(1 + 2 * fordrojning);
  ok(W.a.d.match === 2 && W.b.d.match === 2 && W.a.d.fas === 'spel' && W.b.d.fas === 'spel', 'ny match börjar hos båda när en av dem trycker' + namn, W.a.d.match + ' ' + W.b.d.match);
  ok(W.a.d.poang.jag === 0 && W.a.d.poang.mot === 0 && W.b.d.poang.jag === 0 && W.b.lever && W.a.lever, 'poängen är 0–0 och båda lever' + namn, JSON.stringify([W.a.d.poang, W.b.d.poang]));
  ok(W.logg.a.includes('nymatch') && W.logg.b.includes('nymatch'), 'spelet får veta att båda ska ställas på sina startplatser' + namn);
}
// ---------- den ena avslutar i menyn, och kommer tillbaka i samma rum ----------
{
  const lada = () => { const d = {}; return { las: n => d[n] || '', spara: (n, v) => { d[n] = v; } }; };
  for (const minns of [true, false]) {                                                     // false: telefonen har glömt matchen (hen har spelat i ett annat rum emellan)
    const mA = lada(), mB = lada(), namn = minns ? '' : ' (utan minne)'; let W = varld({ minneA: mA, minneB: mB }); W.redo(); W.a.d.traff('huvud'); W.kor(1);
    W.a.d.lamna(); W.b.d.avbruten(); W.kor(0.5);
    ok(W.a.d.fas === 'slut' && W.b.d.fas === 'slut' && W.b.d.poang.mot === 1 && W.a.d.poang.jag === 1, 'när den ena avslutar står ställningen kvar hos båda' + namn, JSON.stringify([W.a.d.poang, W.b.d.poang]));
    const om = W.b.omstarter; W.kor(DUELLVAL.omstartTid + 1); ok(W.b.omstarter === om && W.a.d.traff('huvud') === false, 'inget mer räknas, och ingen börjar om' + namn);
    if (minns) { const s = JSON.parse(mA.las('panorama12:duell')); ok(s.match === 2 && s.dod === 0 && s.rum === 'rum1', 'nästa match är sparad som ny', JSON.stringify(s)); }
    const b = W.b; W.a.d.ansluten(false); b.d.ansluten(false); const V = varld({ minneA: minns ? mA : lada() }); V.b = b; V.logg.b = W.logg.b; W = V; const kvar = W.logg.b.length;
    // samma sak som natspel.js gör när hälsningen kommer
    W.kor = (s, dt = 0.05) => { for (let i = 0; i < Math.round(s / dt); i++) { for (const [q, o] of [[W.a, W.b], [W.b, W.a]]) { q.d.minHalsa(q.halsa, q.lever); q.d.steg(dt); for (const h of q.d.hamtaHandelser()) { W.logg[q.namn].push(h.typ); if (h.typ === 'nymatch') { q.halsa = 100; q.lever = true; q.d.borjatOm(); } } for (const m of q.d.hamtaUt()) o.d.tagEmot(JSON.parse(JSON.stringify(m))); } } };
    W.a.d.ansluten(true); W.b.d.ansluten(true); W.b.d.nyMatch(); W.a.d.spelarNu(true); W.b.d.spelarNu(true); W.kor(DUELLVAL.skyddTid + 1);
    ok(W.a.d.match === 2 && W.b.d.match === 2 && W.a.d.fas === 'spel' && W.b.d.fas === 'spel' && W.a.d.poang.jag === 0 && W.a.d.poang.mot === 0 && W.b.d.poang.jag === 0 && W.b.d.poang.mot === 0, 'när hen kommer tillbaka börjar en ny match, 0–0 hos båda' + namn, JSON.stringify([W.a.d.match, W.b.d.match, W.a.d.poang, W.b.d.poang]));
    ok(W.logg.b.slice(kvar).includes('nymatch') && W.a.d.traff('huvud') === true, 'och träffar räknas igen' + namn);
  }
}
// ---------- båda trycker Ny match samtidigt ----------
{
  const W = varld({ fordrojning: 0.3 }); W.redo(); W.a.d.nyMatch(); W.b.d.nyMatch(); W.kor(2);
  ok(W.a.d.match === 2 && W.b.d.match === 2, 'trycker båda samtidigt blir det ändå samma match', W.a.d.match + ' ' + W.b.d.match);
}
// ---------- båda faller samtidigt i sista bollen ----------
{
  const W = varld({ fordrojning: 0.3 }); W.redo();
  for (let i = 0; i < 4; i++) { W.a.d.traff('huvud'); W.b.d.traff('huvud'); W.kor(DUELLVAL.omstartTid + DUELLVAL.skyddTid + 1.5); }
  ok(W.a.d.poang.jag === 4 && W.a.d.poang.mot === 4, 'ställningen är 4–4', JSON.stringify(W.a.d.poang));
  W.a.d.traff('huvud'); W.b.d.traff('huvud'); W.kor(2);
  ok(W.a.d.fas === 'slut' && W.b.d.fas === 'slut' && W.a.d.resultat.vann === null && W.b.d.resultat.vann === null, 'faller båda samtidigt på 4–4 blir det oavgjort hos båda', JSON.stringify([W.a.d.resultat, W.b.d.resultat]));
  ok(W.logg.a.filter(t => t === 'slut').length >= 1 && W.a.d.resultat.jag === 5 && W.a.d.resultat.mot === 5, 'slutresultatet rättas till 5–5 när den andres läge kommer', JSON.stringify(W.a.d.resultat));
}
// ---------- avbrott och omladdning ----------
{
  const lada = () => { const d = {}; return { las: n => d[n] || '', spara: (n, v) => { d[n] = v; } }; }, mA = lada(), mB = lada();
  let W = varld({ minneA: mA, minneB: mB }); W.redo(); W.a.d.traff('huvud'); W.kor(DUELLVAL.omstartTid + DUELLVAL.skyddTid + 1); W.b.d.traff('huvud'); W.kor(DUELLVAL.omstartTid + DUELLVAL.skyddTid + 1); W.a.d.traff('huvud'); W.kor(1);
  ok(W.a.d.poang.jag === 2 && W.a.d.poang.mot === 1, 'ställningen är 2–1 före avbrottet', JSON.stringify(W.a.d.poang));
  // förbindelsen bryts: träffar räknas inte, och inget kraschar
  W.kopplad = false; W.a.d.ansluten(false); W.b.d.ansluten(false); W.kor(DUELLVAL.omstartTid + DUELLVAL.skyddTid + 1); ok(W.a.d.traff('huvud') === false, 'utan förbindelse räknas inga träffar');
  W.kopplad = true; W.a.d.ansluten(true); W.b.d.ansluten(true); W.kor(0.5);
  ok(W.a.d.poang.jag === 2 && W.b.d.poang.mot === 2 && W.b.d.poang.jag === 1, 'efter avbrottet är ställningen kvar', JSON.stringify([W.a.d.poang, W.b.d.poang]));
  // gästen laddar om sidan: en ny duell skapas ur telefonens minne
  const livFore = W.b.d.liv; W.b = { namn: 'b', d: skapaDuell({ rum: 'rum1', minne: mB }), halsa: 100, lever: true, omstarter: 0 }; W.b.d.ansluten(true); W.a.d.ansluten(true); W.b.d.spelarNu(true); W.kor(DUELLVAL.skyddTid + 1);
  ok(W.b.d.poang.mot === 2 && W.b.d.poang.jag === 1 && W.a.d.poang.jag === 2 && W.a.d.poang.mot === 1, 'efter omladdning hos gästen är ställningen 2–1 kvar hos båda', JSON.stringify([W.a.d.poang, W.b.d.poang]));
  ok(W.b.d.liv > livFore, 'det nya livet har ett nytt nummer, så gamla träffar räknas inte', W.b.d.liv + ' > ' + livFore);
  ok(W.a.d.traff('kropp') === true, 'och spelet fortsätter'); W.kor(0.3); ok(W.b.halsa === 25, 'träffen går fram efter omladdningen', W.b.halsa);
  // ett annat rum minns ingenting
  const ny = skapaDuell({ rum: 'annat', minne: mB }); ok(ny.match === 1 && ny.dod === 0, 'i ett annat rum börjar allt från noll');
  // en som har glömt allt (privat läge) möter en som är i match 3: högsta numret gäller
  const X = varld(); X.redo(); X.a.d.nyMatch(); X.kor(0.5); X.a.d.nyMatch(); X.kor(0.5); ok(X.a.d.match === 3 && X.b.d.match === 3, 'matchens nummer följer med hos båda', X.a.d.match + ' ' + X.b.d.match);
  X.b = { namn: 'b', d: skapaDuell({ rum: 'rum1' }), halsa: 100, lever: true, omstarter: 0 }; X.b.d.ansluten(true); X.a.d.ansluten(true); X.b.d.spelarNu(true); X.kor(1);
  ok(X.b.d.match === 3 && X.a.d.match === 3, 'den som har glömt matchen får veta vilken som gäller', X.a.d.match + ' ' + X.b.d.match);
}
// ---------- var man börjar om ----------
{
  const platser = [{ n: 'a', x: 0, z: 0 }, { n: 'b', x: 50, z: 0 }, { n: 'c', x: 100, z: 0 }, { n: 'd', x: 20, z: 0 }, { n: 'e', x: 70, z: 0 }], mot = { x: 5, z: 0 };
  const dragna = new Set(); for (let i = 0; i < 200; i++) dragna.add(valjPlats(platser, mot, () => false, Math.random).n);
  ok([...dragna].sort().join('') === 'bce', 'man börjar om på någon av de tre platser som ligger längst från motspelaren', [...dragna].sort().join(''));
  ok(valjPlats(platser, mot, p => p.n === 'c' || p.n === 'e', () => 0).n === 'b', 'aldrig på en plats som motspelaren ser, om det finns någon annan');
  ok(valjPlats(platser, mot, () => true, () => 0.99).n === 'c', 'ser motspelaren alla platser väljs den som ligger längst bort');
  ok(valjPlats(platser, { x: 50, z: 0 }, () => false, () => 0).n === 'a' || valjPlats(platser, { x: 50, z: 0 }, () => false, () => 0).n === 'c', 'aldrig närmare än 30 meter när det går att undvika');
  ok(!!valjPlats(platser, null, undefined, () => 0.999999) && !!valjPlats(platser, null, undefined, () => 0), 'syns motspelaren inte väljs en plats på måfå');
}
// ---------- lägesmeddelandena är inte för många ----------
{
  const W = varld(); W.redo(); let n = 0; const hamta = W.a.d.hamtaUt.bind(W.a.d); W.a.d.hamtaUt = () => { const u = hamta(); n += u.length; return u; };
  W.kor(20); ok(n >= 8 && n <= 14, 'i vila skickas ett läge ungefär varannan sekund', n + ' på 20 s');
  n = 0; for (let i = 0; i < 100; i++) { W.a.halsa = 60 + i * 0.4; W.steg(0.05); } ok(n <= 24, 'när hälsan återhämtar sig skickas högst fyra lägen i sekunden', n + ' på 5 s');
}
// ---------- vapnet följer med träffen: den som träffas räknar skadan efter vapnet ----------
{
  const W = varld(); W.redo();
  W.a.d.traff('kropp', null, 0, nr('colt')); W.kor(0.3); ok(Math.abs(W.b.halsa - 62.5) < 0.01, 'en pistolkula i kroppen tar hälften så mycket som en gevärskula', W.b.halsa);
  W.a.d.traff('kropp', null, 0, nr('thompson')); W.kor(0.3); ok(W.b.lever && Math.abs(W.b.halsa - 25) < 0.01, 'två träffar med pistolkula fäller inte', W.b.halsa);
  W.a.d.traff('kropp', null, 0, nr('p38')); W.kor(0.3); ok(!W.b.lever, 'den tredje gör det');
}
{
  const W = varld(); W.redo(); W.a.d.traff('huvud', null, 0, nr('colt')); W.kor(0.3); ok(!W.b.lever, 'en pistolkula i huvudet fäller direkt');
}
{
  const W = varld(); W.redo(); W.a.d.traff('kropp', null, 0, nr('carbine')); W.kor(0.3); ok(Math.abs(W.b.halsa - 47.5) < 0.01, 'karbinens kula tar 70 % av en gevärskula', W.b.halsa);
  W.a.d.traff('kropp', null, 0, nr('carbine')); W.kor(0.3); ok(!W.b.lever, 'två träffar med karbinen fäller');
}
{
  const W = varld(); W.redo(); W.a.d.traff('kropp', null, 0, nr('garand')); W.kor(0.3); ok(W.b.halsa === 25, 'ett gevär gör full skada', W.b.halsa);
}
{
  // Ett nummer som inte finns i listan (en äldre eller trasig motpart) räknas som ett gevär, och ett tal utanför en byte kläms.
  const W = varld(); W.redo(); W.b.d.tagEmot({ t: 'tr', m: W.b.d.match, l: W.b.d.liv, del: 'ben', p: null, f: 0, v: 9999 }); W.kor(0.1); ok(W.b.halsa === 55, 'okänt vapennummer ger gevärets skada', W.b.halsa);
  W.b.d.tagEmot({ t: 'tr', m: W.b.d.match, l: W.b.d.liv, del: 'ben', p: null, f: 0 }); W.kor(0.1); ok(W.b.halsa === 10, 'en träff utan vapennummer räknas som gevär', W.b.halsa);
}
console.log(fel ? `${fel} av ${antal} prov misslyckades` : `Alla ${antal} prov klarades`); process.exit(fel ? 1 : 0);
