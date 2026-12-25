// Prov av fåglarnas beteende (js/faglar.js) i snabbspolning, utan bild: flockarna byggs med låtsade modeller och spelas fram i flera minuter.
// Kontrollerar att de står på marken, rör sig, blir skrämda av rätt saker, flyger bort, kommer tillbaka, och att aldrig fler än sex ritas.
// Körs med: node tester/fagelflock.test.mjs
import * as THREE from '../js/vendor/three.module.js';
import { sattMark } from '../js/mark.js';
import { FAGLAR, FAGELPLATSER } from '../js/fagelregler.js';
let fel = 0, antal = 0; const ok = (v, t) => { antal++; if (!v) { fel++; console.log('FEL:', t); } };
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {}, fillStyle: '' }) }) };
const { skapaFaglar } = await import('../js/faglar.js');

// En mjukt kuperad mark, och en mur tvärs över bygatan i söder som hönsen inte får gå igenom
const mark = (x, z) => 0.4 * Math.sin(x * 0.07) + 0.3 * Math.cos(z * 0.05);
sattMark({ hojd: mark, underlag: () => 'grus', stegunderlag: () => 'grus' });
const MUR = { x0: -30, x1: 30, z0: 88.2, z1: 88.8 };
const iMur = (x, z, r) => x > MUR.x0 - r && x < MUR.x1 + r && z > MUR.z0 - r && z < MUR.z1 + r;
const K = {
  blockerad: (x, z, r) => iMur(x, z, r) ? {} : null,
  strale: (ox, oy, oz, dx, dy, dz, tmax) => { for (let t = 0; t <= tmax; t += 0.05) if (iMur(ox + dx * t, oz + dz * t, 0)) return { t }; return null; }
};
// Låtsade modeller: ett ben, ett litet nät och rörelser med samma namn och längd som de riktiga filerna
function modell(namn, klipp) {
  const scene = new THREE.Group(), ben = new THREE.Bone(); ben.name = 'ben'; const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0.1, 0, 0, 0, 0.2, 0], 3)); geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 4)); geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0], 4));
  const nat = new THREE.SkinnedMesh(geo, new THREE.MeshBasicMaterial()); nat.name = namn; nat.add(ben); nat.bind(new THREE.Skeleton([ben])); scene.add(nat);
  const animations = Object.entries(klipp).map(([k, langd]) => new THREE.AnimationClip(k, langd, [new THREE.VectorKeyframeTrack('ben.position', langd > 0 ? [0, langd] : [0], langd > 0 ? [0, 0, 0, 0, 0.05, 0] : [0, 0, 0])]));
  return { scene, animations };
}
const modeller = { kraka: modell('kraka', { flyg: 1.42, sta: 0 }), hona: modell('hona', { gar: 2.25, sta: 3.12, picka_borja: 0.29, picka: 0.46, picka_sluta: 0.33 }), tupp: modell('tupp', { gar: 0.75, sta: 1.5, picka: 1.0 }) };
const scen = new THREE.Scene(), hort = [];
// FRO=<tal> ger fåglarna andra platser och andra infall, för att prova fler fall: FRO=7 node tester/fagelflock.test.mjs
const F = skapaFaglar(THREE, { scen, K, modeller, bana: 'falt', fro: Number(process.env.FRO) || 1944, vid: (typ, d) => hort.push({ typ, ...d }) });
const vantat = FAGELPLATSER.falt.reduce((a, p) => a + (p.sort === 'hons' ? p.honor + p.tupp : p.antal), 0);
ok(F.antal === vantat && F.lista.length === vantat, 'alla fåglar skapas: ' + F.antal + ' av ' + vantat);
ok(scen.getObjectByName('faglar') === F.grupp && F.grupp.children.length === vantat + 1, 'fåglarna och deras skuggfläckar ligger i en egen grupp i scenen');
ok(new Set(F.lista.map(f => f.rot.children[0].skeleton)).size === vantat, 'varje fågel har sitt eget skelett (annars rör sig alla likadant)');
ok(F.lista.every(f => f.rot.children[0].skeleton.bones[0] !== modeller[f.art].scene.children[0].skeleton.bones[0] && f.rot.children[0].skeleton.bones[0].parent === f.rot.children[0]), 'och skelettets ben är kopians egna');
const T = () => F.tillstand(), paMark = f => Math.abs(f.y - mark(f.x, f.z));
ok(F.lista.every(f => paMark(f) < 1e-9), 'alla står på marken från början'); ok(F.lista.every(f => !iMur(f.x, f.z, 0.25)), 'ingen står i muren');
ok(F.flockar.every(fl => fl.faglar.every(f => Math.hypot(f.x - fl.x, f.z - fl.z) <= 2.6)), 'varje fågel börjar nära sin flocks plats');
for (const fl of F.flockar) for (let i = 0; i < fl.faglar.length; i++) for (let j = i + 1; j < fl.faglar.length; j++) ok(Math.hypot(fl.faglar[i].x - fl.faglar[j].x, fl.faglar[i].z - fl.faglar[j].z) >= 0.69, 'två fåglar står inte i varandra');
const finit = () => T().every(f => Number.isFinite(f.x) && Number.isFinite(f.y) && Number.isFinite(f.z)) && F.lista.every(f => Number.isFinite(f.rot.rotation.y) && Number.isFinite(f.rot.position.y));
let spelare = { x: -16, z: 81.5 }; const kor = (sek, dt = 1 / 30, varje) => { for (let t = 0; t < sek; t += dt) { F.uppdatera(dt, spelare.x, spelare.z); if (varje) varje(); } };

// ---- 1. Lugnt: höns går och pickar, kråkor hoppar lite, ingen ger sig av
{ const start = T().map(f => [f.x, f.z]), lagen = new Set(), rorelser = new Set(); let flest = 0, iMuren = 0, svavar = 0, langst = 0;
  kor(180, 1 / 30, () => { const t = T(); flest = Math.max(flest, t.filter(f => f.syns).length); for (const f of t) { lagen.add(f.art + ':' + f.lage); rorelser.add(f.art + ':' + f.rorelse); } for (const f of F.lista) { if (iMur(f.x, f.z, 0.05)) iMuren++; svavar = Math.max(svavar, f.art === 'kraka' ? Math.max(0, paMark(f) - 0.0701) : paMark(f)); } for (const fl of F.flockar) for (const f of fl.faglar) langst = Math.max(langst, Math.hypot(f.x - fl.x, f.z - fl.z) - fl.radie); });
  const nu = T(), flytt = nu.map((f, i) => Math.hypot(f.x - start[i][0], f.z - start[i][1]));
  ok(finit(), 'inga trasiga tal efter tre minuter'); ok(flest <= FAGLAR.samtidigt && flest >= 3, 'aldrig fler än tolv ritas samtidigt, och de nära spelaren ritas: ' + flest);
  ok(['hona:sta', 'hona:gar', 'hona:picka', 'tupp:sta', 'tupp:gar', 'tupp:picka', 'kraka:sitter'].every(l => lagen.has(l)), 'höns och tupp står, går och pickar: ' + [...lagen].sort().join(' '));
  ok(['hona:picka_borja', 'hona:picka', 'hona:picka_sluta', 'hona:gar', 'hona:sta', 'tupp:picka', 'kraka:sta'].every(r => rorelser.has(r)), 'alla rörelser i filerna används: ' + [...rorelser].sort().join(' '));
  ok(![...lagen].some(l => /flyger|vantar|borta|landar|springer/.test(l)), 'ingen blir skrämd när inget händer');
  ok(nu.filter((f, i) => f.art !== 'kraka' && flytt[i] > 0.3).length >= 4, 'hönsen har flyttat på sig'); ok(nu.filter((f, i) => f.art === 'kraka' && flytt[i] > 0.05).length >= 5, 'kråkorna har hoppat lite');
  ok(iMuren === 0, 'ingen fågel har gått in i muren'); ok(svavar < 1e-9, 'hönsen följer marken hela tiden, och kråkorna hoppar högst 7 cm'); ok(langst <= 0.3 && F.flockar.every(fl => fl.radie === (fl.sort === 'krakor' ? 1.8 : FAGLAR.hemRadie)), 'alla håller sig inom sin plats radie (kråkorna 1,8 m, så att de blir kvar på gruset): som mest ' + langst.toFixed(2) + ' m utanför'); }

// ---- 2. Ett skott 30 m från kråkorna skrämmer inte, ett på 20 m skrämmer hela flocken
const krakflockar = F.flockar.filter(fl => fl.sort === 'krakor').sort((a, b) => b.z - a.z);      // från söder till norr
const flock = krakflockar[0], krakor = () => flock.faglar;
hort.length = 0; F.small(flock.x - 30, flock.z, 'skott'); kor(1); ok(krakor().every(f => f.lage === 'sitter') && hort.length === 0, 'skott på 30 m: kråkorna sitter kvar');
F.small(flock.x + 60, flock.z, 'traff'); F.small(flock.x - 12, flock.z, 'traff'); kor(0.5); ok(krakor().every(f => f.lage === 'sitter'), 'en träff 12 m bort skrämmer inte');
{ const k = krakor()[0]; F.small(k.x + 3, k.z, 'traff'); ok(krakor().every(f => f.lage === 'vantar'), 'en träff 3 m från en kråka skrämmer hela flocken'); kor(200); ok(krakor().every(f => f.lage === 'sitter'), '… och de kommer tillbaka'); hort.length = 0; }
spelare = { x: flock.x - 19, z: flock.z }; kor(0.5); F.small(spelare.x, spelare.z, 'skott');
ok(krakor().every(f => f.lage === 'vantar') && hort.length === 1 && hort[0].typ === 'lyfter' && hort[0].antal === 3, 'skott på 20 m: hela flocken blir skrämd, och det hörs en gång');
ok(F.flockar.filter(fl => fl !== flock).every(fl => fl.faglar.every(f => !/vantar|flyger|springer/.test(f.lage))), 'de andra flockarna märker inget');
{ let forst = 9, sist = 0, t = 0; const lyft = new Map(); kor(1.5, 1 / 60, () => { t += 1 / 60; for (const f of krakor()) if (f.lage === 'flyger' && !lyft.has(f)) lyft.set(f, t); });
  for (const v of lyft.values()) { forst = Math.min(forst, v); sist = Math.max(sist, v); }
  ok(lyft.size === 3 && forst < 0.05 && sist <= 2 * FAGLAR.lyftDroj + 0.05, 'de lyfter efter varandra inom en knapp sekund: ' + [...lyft.values()].map(v => v.toFixed(2)).join(', '));
  ok(krakor().every(f => f.y - mark(f.x, f.z) > 1.5 && f.x > flock.x - 4), 'efter 1,5 s är de uppe i luften och på väg bort från skytten'); ok(krakor().every(f => f.nu === 'flyg'), 'vingarna slår'); }
{ let lagst = 99, hogst = 0; kor(3, 1 / 30, () => { for (const f of krakor()) { const h = f.y - mark(f.x, f.z); lagst = Math.min(lagst, h); hogst = Math.max(hogst, h); } }); ok(lagst > 1.5 && hogst > 8 && hogst < 40, 'de stiger hela tiden: ' + lagst.toFixed(1) + ' till ' + hogst.toFixed(1) + ' m över marken'); }
kor(14); ok(krakor().every(f => f.lage === 'borta') && T().filter(f => f.lage === 'borta').length === 3, 'efter en dryg kvart minut är flocken borta');
ok(F.lista.filter(f => f.lage === 'borta').every(f => true) && T().filter(f => f.syns && f.lage === 'borta').length === 0, 'en fågel som är borta ritas inte');
// de kommer inte tillbaka medan spelaren står kvar vid platsen, men väl när hen har gått
spelare = { x: flock.x + 5, z: flock.z + 5 }; kor(120); ok(krakor().every(f => f.lage === 'borta'), 'de landar inte så länge spelaren står vid deras plats');
spelare = { x: flock.x + 40, z: flock.z }; { const sedda = new Set(); let underMark = 0; kor(40, 1 / 30, () => { for (const f of krakor()) { sedda.add(f.lage); if (f.lage !== 'borta' && f.y < mark(f.x, f.z) - 0.01) underMark++; } });
  ok(sedda.has('landar') && krakor().every(f => f.lage === 'sitter'), 'när spelaren har gått kommer de tillbaka och sätter sig: ' + [...sedda].join(' ')); ok(underMark === 0, 'de flyger aldrig under marken');
  ok(krakor().every(f => paMark(f) < 0.0701 && Math.hypot(f.x - flock.x, f.z - flock.z) <= flock.radie + 1e-9 && f.nu === 'sta'), 'de sitter på marken vid sin plats igen'); }

// ---- 3. Spelaren går fram till kråkorna: de lyfter
hort.length = 0; spelare = { x: flock.x + 2, z: flock.z + 2 }; kor(1.2); ok(krakor().every(f => /vantar|flyger/.test(f.lage)) && hort.length === 1, 'kråkorna lyfter när någon kommer gående');
// en ny smäll medan de landar: de vänder upp igen
kor(20); spelare = { x: 55, z: -60 }; { let landade = false; kor(110, 1 / 30, () => { if (!landade && krakor().some(f => f.lage === 'landar')) { landade = true; F.small(flock.x, flock.z + 10, 'skott'); } }); ok(landade, 'inflygningen började'); }
kor(200); ok(krakor().every(f => f.lage === 'sitter'), 'skräms de under landningen flyger de bort igen, och kommer tillbaka senare');

// ---- 4. Hönsen: springer undan ett skott, men bara en bit, och går sedan hem
const hons = F.flockar.find(fl => fl.sort === 'hons' && fl.z > 0); spelare = { x: hons.x - 9, z: hons.z }; kor(2);
{ const fore = hons.faglar.map(f => [f.x, f.z]), tillSkytt = () => hons.faglar.map(f => Math.hypot(f.x - spelare.x, f.z - spelare.z)), d0 = tillSkytt(); hort.length = 0; F.small(spelare.x, spelare.z, 'skott'); ok(hons.faglar.every(f => f.lage === 'springer') && hort.length === 1 && hort[0].typ === 'kackel', 'ett skott 9 m bort: alla höns springer');
  let iMuren = 0, langst = 0; kor(2, 1 / 60, () => { for (const f of hons.faglar) { if (iMur(f.x, f.z, 0.02)) iMuren++; langst = Math.max(langst, Math.hypot(f.x - hons.x, f.z - hons.z)); } });
  const flytt = hons.faglar.map((f, i) => Math.hypot(f.x - fore[i][0], f.z - fore[i][1])); ok(flytt.every(d => d > 1), 'de har sprungit en bit på två sekunder: ' + flytt.map(d => d.toFixed(1)).join(', '));
  ok(tillSkytt().every((d, i) => d > d0[i] + 0.5), 'och bort från skytten: ' + tillSkytt().map((d, i) => (d - d0[i]).toFixed(1)).join(', ') + ' m längre bort'); ok(iMuren === 0, 'utan att gå genom muren'); ok(langst <= FAGLAR.flyktRadie + 0.3, 'aldrig längre än ' + FAGLAR.flyktRadie + ' m från sin plats: ' + langst.toFixed(1));
  kor(90); ok(hons.faglar.every(f => Math.hypot(f.x - hons.x, f.z - hons.z) <= FAGLAR.hemRadie + 0.6 && !/springer|undan/.test(f.lage)), 'efter en stund är de hemma igen och lugna'); }
// spelaren går rakt på en höna: den går undan, och spelaren hamnar aldrig "i" den länge
{ const h = hons.faglar[0]; let nara = 0, undan = false; for (let i = 0; i < 300; i++) { spelare = { x: h.x + 0.5, z: h.z + 0.4 }; F.uppdatera(1 / 30, spelare.x, spelare.z); if (h.lage === 'undan') undan = true; }
  ok(undan, 'en höna som man går rakt på går undan'); ok(finit(), 'och inga trasiga tal'); }

// ---- 5. Granat, avstängning och nollställning
spelare = { x: 0, z: 40 }; kor(120); const kulle = krakflockar[1];
F.small(kulle.x + 30, kulle.z, 'granat'); kor(1.5); ok(kulle.faglar.every(f => f.lage === 'flyger'), 'en granat 30 m bort skrämmer upp kråkorna på kullen');
F.nollstall(); ok(F.lista.every(f => (f.art === 'kraka' ? f.lage === 'sitter' : f.lage === 'sta') && paMark(f) < 1e-9 && f.x === f.hx && f.z === f.hz), 'ny omgång: alla står på sina platser igen');
F.satt(false); const fore = JSON.stringify(T().map(f => [f.x, f.z, f.lage])); F.small(kulle.x, kulle.z, 'skott'); kor(3); ok(F.grupp.visible === false && JSON.stringify(T().map(f => [f.x, f.z, f.lage])) === fore, 'avstängda: syns inte, rör sig inte och blir inte skrämda');
F.satt(true); kor(1); ok(F.grupp.visible === true, 'och går att slå på igen');
// ---- 6. Soldater skrämmer fåglarna som spelaren gör, och en flock som lyfter syns på långt håll
{ const norr = krakflockar[2], idx = norr.faglar.map(k => F.lista.indexOf(k)), ritas = () => { const t = T(); return idx.map(i => t[i].syns); };
  spelare = { x: norr.x, z: norr.z + 120 }; F.nollstall(); hort.length = 0;
  const korMed = (sek, andra) => { for (let t = 0; t < sek; t += 1 / 30) F.uppdatera(1 / 30, spelare.x, spelare.z, andra); };
  const dod = { x: norr.x + 2, z: norr.z + 2, lever: false }, dold = { x: norr.x + 2, z: norr.z - 2, synlig: false }, soldat = { x: norr.x + 30, z: norr.z, lever: true };
  korMed(2, [dod, dold, soldat, null]); ok(norr.faglar.every(k => k.lage === 'sitter') && hort.length === 0, 'en död soldat, en dold och en som står 30 m bort skrämmer inte kråkorna');
  ok(ritas().every(s => !s), 'kråkor som sitter 120 m bort ritas inte');
  soldat.x = norr.x + 3; korMed(1.5, [dod, dold, soldat]); ok(norr.faglar.every(k => /vantar|flyger/.test(k.lage)) && hort.length === 1 && hort[0].typ === 'lyfter', 'en soldat som går fram till kråkorna skrämmer upp dem, och det hörs en gång');
  korMed(1.5, [soldat]); ok(norr.faglar.every(k => k.lage === 'flyger') && ritas().every(Boolean), 'flocken som lyfter 120 m bort ritas, så att spelaren ser var någon rör sig (' + T().filter(f => f.syns).length + ' fåglar ritas då)');
  ok(F.flockar.filter(fl => fl !== norr).every(fl => fl.faglar.every(k => !/vantar|flyger|springer|undan/.test(k.lage))), 'de andra flockarna märker inget');
  korMed(20, [soldat]); ok(norr.faglar.every(k => k.lage === 'borta') && ritas().every(s => !s), 'de flyger bort och ritas inte längre');
  korMed(120, [soldat]); ok(norr.faglar.every(k => k.lage === 'borta'), 'de landar inte så länge soldaten står kvar vid deras plats');
  soldat.x = norr.x + 60; korMed(60, [soldat]); ok(norr.faglar.every(k => k.lage === 'sitter'), 'när soldaten har gått kommer de tillbaka');
  const h2 = F.flockar.find(fl => fl.sort === 'hons' && fl.z < 0), h = h2.faglar[0]; let undan = false; for (let i = 0; i < 90; i++) { F.uppdatera(1 / 30, spelare.x, spelare.z, [{ x: h.x + 0.5, z: h.z + 0.4 }]); if (h.lage === 'undan') undan = true; }
  ok(undan, 'en höna går undan för en soldat som kliver nära'); ok(finit(), 'inga trasiga tal efter soldatprovet'); }
// ---- 7. Bana utan fåglar, och saknad modell
{ const tom = skapaFaglar(THREE, { scen: new THREE.Scene(), K, modeller, bana: 'by' }); let krasch = ''; try { tom.uppdatera(0.1, 0, 0); tom.small(0, 0, 'skott'); tom.satt(true); tom.nollstall(); } catch (e) { krasch = String(e); } ok(tom.antal === 0 && krasch === '', 'en bana utan fågelplatser ger inga fåglar och inget fel ' + krasch);
  const utan = skapaFaglar(THREE, { scen: new THREE.Scene(), K, modeller: { kraka: modeller.kraka, hona: null, tupp: modeller.tupp }, bana: 'falt' }); ok(utan.antal === 0, 'saknas en modell blir det inga fåglar alls'); }

console.log(fel ? 'FÅGELFLOCK: ' + fel + ' av ' + antal + ' prov FEL' : 'FÅGELFLOCK: alla ' + antal + ' prov godkända');
process.exit(fel ? 1 : 0);
