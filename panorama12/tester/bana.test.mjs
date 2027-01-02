// Prov av banorna från miljöchatten: banans namn i adressen, länken som byter bana, banans mark, och att banans filer hänger ihop
// (varje modell och bild som banan pekar på finns, varje yta har sina inställningar, startplatserna är fria).
// Körs med: node tester/bana.test.mjs       Kräver mappen banor/falt (skapas av verktyg/packa_bana.py).
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BANOR, lasBana, banlank, farBytaBana, minnesvakt, BARA_OVNINGSBYN } from '../js/bana.js';
import { skapaBanmark } from '../js/banmark.js';
import { skapaKollision } from '../js/kollision.js';
import { hojd, underlag, stegunderlag, sattMark } from '../js/mark.js';
let fel = 0, antal = 0; const ok = (v, text, info = '') => { antal++; if (!v) { fel++; console.log('FEL:', text, info); } };
const rot = join(dirname(fileURLToPath(import.meta.url)), '..'), plats = (search, hash) => ({ origin: 'https://exempel.test', pathname: '/spel/', search, hash });
const NYCKEL = 'abcdefghijklmnopqrstuv';

// ---------- banans namn i adressen ----------
// Övningsbyns egna filer följer inte med duellsidan. Ingen annan bana får behöva dem.
ok(['modeller/natur.glb', 'modeller/natur.json', 'modeller/sandsackar.glb', 'modeller/skyddsplatser_byn.json', 'texturer/natur/a.webp', 'texturer/hus/a.webp', 'texturer/mark/ang.webp'].every(n => BARA_OVNINGSBYN.test(n)), 'övningsbyns egna filer känns igen');
ok(!['modeller/soldater_tyska.glb', 'modeller/mg42.glb', 'texturer/marken/skotthal_a.json', 'texturer/glas/glasruta_a.webp', 'texturer/fx/fx_atlas.webp', 'texturer/vapenmeny/x.webp', 'banor/byn/bilder/mark.jpg', 'banor/falt/hus/a.glb'].some(n => BARA_OVNINGSBYN.test(n)), 'inget annat räknas dit');
ok(Object.values(BANOR).filter(b => b.mapp).every(b => !BARA_OVNINGSBYN.test(b.skyddfil || '')), 'ingen annan bana pekar på en av dem');
ok(lasBana(plats('', '')) === 'by', 'utan namn i adressen gäller byn');
ok(lasBana(plats('', '#' + NYCKEL + '&rum=abc123&bana=falt')) === 'falt', 'banan läses efter #, bredvid nyckeln och rummet');
ok(lasBana(plats('?prov&bana=falt', '')) === 'falt', 'och efter ? (för proven)');
ok(lasBana(plats('', '#bana=finnsinte')) === 'by' && lasBana(plats('', '#bana=__proto__')) === 'by' && lasBana(plats('', '#bana=FALT')) === 'by' && lasBana(plats('', '#xbana=falt')) === 'by', 'ett namn som inte finns ger byn');
// ---------- länken som byter bana ----------
{ const l = banlank('falt', plats('', '#' + NYCKEL + '&rum=abc123'));
  ok(l === 'https://exempel.test/spel/#' + NYCKEL + '&rum=abc123&bana=falt', 'länken till fältet: nyckeln står kvar först, rummet följer med', l.replace(NYCKEL, '<nyckel>'));
  ok(banlank('by', plats('', '#' + NYCKEL + '&rum=abc123&bana=falt')) === 'https://exempel.test/spel/#' + NYCKEL + '&rum=abc123', 'länken till byn har inget bannamn');
  ok(banlank('falt', plats('?prov&bana=by&nat=1', '#rum=abc123&bana=by&gast=1')) === 'https://exempel.test/spel/?prov&nat=1#rum=abc123&gast=1&bana=falt', 'ett gammalt bannamn tas bort på båda ställena');
  ok(banlank('by', plats('', '#bana=falt')) === 'https://exempel.test/spel/', 'och en adress utan något kvar efter # slutar utan #');
  ok(lasBana({ search: '', hash: '#' + l.split('#')[1] }) === 'falt', 'länken läses tillbaka som samma bana'); }
// ---------- spärren mot att sidan byter bana om och om igen ----------
{ const lager = {}, minne = { getItem: n => lager[n] || null, setItem: (n, v) => { lager[n] = v; } };
  ok(farBytaBana(minne, 1000) && farBytaBana(minne, 2000), 'två banbyten på en minut är tillåtna');
  ok(!farBytaBana(minne, 3000), 'det tredje stoppas');
  ok(farBytaBana(minne, 70000), 'efter en minut går det igen');
  ok(farBytaBana({ getItem() { throw new Error('avstängd'); }, setItem() {} }, 1), 'utan lagring stoppas inget'); }
// ---------- minnesvakten: dog sidan förra gången laddas banan lättare ----------
{ const lada = () => { const d = new Map(); return { getItem: k => d.has(k) ? d.get(k) : null, setItem: (k, v) => d.set(k, String(v)), removeItem: k => d.delete(k), d }; };
  const flik = lada(), minne = lada(); let v = minnesvakt('falt', flik, minne);
  ok(v.steg === 0 && !v.dog, 'minnesvakt: första gången laddas banan fullt');
  v.framme(); v.borta(); v = minnesvakt('falt', flik, minne);
  ok(v.steg === 0 && !v.dog, 'minnesvakt: stängd i god ordning ger full bana nästa gång');
  v.framme(); v = minnesvakt('falt', flik, minne);
  ok(v.steg === 1 && v.dog, 'minnesvakt: dog sidan medan banan var framme blir det steg 1');
  v.framme(); v.borta(); v = minnesvakt('falt', lada(), minne);
  ok(v.steg === 1 && !v.dog, 'minnesvakt: steget ligger kvar i en ny flik');
  v = minnesvakt('falt', flik, minne); v.framme(); v = minnesvakt('falt', flik, minne);
  ok(v.steg === 2, 'minnesvakt: dör den igen blir det steg 2');
  v.framme(); v = minnesvakt('falt', flik, minne);
  ok(v.steg === 2, 'minnesvakt: det finns inget steg 3');
  const annan = minnesvakt('by', flik, minne); ok(annan.steg === 0 && !annan.dog, 'minnesvakt: en annan bana påverkas inte');
  v.nollstall(); ok(minnesvakt('falt', lada(), minne).steg === 0, 'minnesvakt: nollställs när spelaren ändrar bildkvaliteten');
  const andra = lada(); minnesvakt('falt', andra, lada()).framme(); ok(minnesvakt('falt', lada(), lada()).steg === 0, 'minnesvakt: en annan flik som är framme räknas inte som krasch');
  const trasig = { getItem() { throw new Error('avstängd'); }, setItem() { throw new Error('avstängd'); }, removeItem() {} }; v = minnesvakt('falt', trasig, trasig); v.framme(); v.borta();
  ok(v.steg === 0, 'minnesvakt: utan lagring laddas banan fullt och inget går sönder'); }
// ---------- inbjudan bär med sig banan ----------
{ globalThis.localStorage = { getItem: () => null, setItem() {} };
  const { natlank } = await import('../js/nat/natspel.js'), v = { rum: 'abc123', vag: 'direkt', server: {} }, p = plats('', '#' + NYCKEL);
  ok(natlank(v, p, true, 'falt') === 'https://exempel.test/spel/#' + NYCKEL + '&rum=abc123&bana=falt', 'inbjudan till fältet har banans namn sist');
  ok(natlank(v, p, true, 'by') === natlank(v, p) && !/bana=/.test(natlank(v, p)), 'inbjudan till byn ser ut som förut');
  ok(lasBana({ search: '', hash: '#' + natlank(v, p, true, 'falt').split('#')[1] }) === 'falt', 'gästen som öppnar inbjudan får samma bana'); }

// ---------- banans filer ----------
for (const [namn, info] of Object.entries(BANOR)) {
  if (!info.mapp || info.filer) continue; const mapp = join(rot, info.mapp);
  if (!existsSync(mapp)) { ok(false, 'banans mapp saknas: ' + info.mapp + ' (kör verktyg/packa_bana.py)'); continue; }
  const lasJ = f => JSON.parse(readFileSync(join(mapp, f), 'utf8')), bana = lasJ(namn + '_bana.json'), hojdnat = lasJ(namn + '_hojd.json'), koll = lasJ(namn + '_kollision.json'), ytor = lasJ(namn + '_ytor.json'), material = lasJ('material.json').material;
  ok(bana.namn === namn, namn + ': banans fil har rätt namn');
  // Varje modell som banan ställer ut finns, i alla nivåer som avstånden kräver.
  const modeller = new Set(); for (const lista of [bana.placering, bana.hack, bana.hackInre, bana.bakgrund]) for (const p of lista || []) modeller.add(p.modell);
  const saknas = [...modeller].filter(m => !existsSync(join(mapp, m + '_lod0.glb')) && !existsSync(join(mapp, m + '.glb')) && !readdirSync(join(mapp, dirname(m))).some(f => f.startsWith(m.split('/').pop() + '_lod')));
  ok(modeller.size > 3 && !saknas.length, namn + ': alla modeller som banan ställer ut finns', saknas.join());
  // Varje yta i varje modell har sina inställningar, och varje bild finns.
  const glbar = []; (function gar(d) { for (const f of readdirSync(join(mapp, d), { withFileTypes: true })) { if (f.isDirectory()) gar(join(d, f.name)); else if (f.name.endsWith('.glb')) glbar.push(join(d, f.name)); } })('');
  const okanda = new Set(), medBild = new Set(); let tri = 0;
  for (const g of glbar) { const b = readFileSync(join(mapp, g)), n = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + n).toString('utf8'));
    if (/^(Maison_12_|fjarran\/)/.test(g)) continue;      // huset vid bron och sakerna långt bort (js/fjarran.js) har sina egna bilder och ytor i filen
    ok(b.readUInt32LE(0) === 0x46546c67 && !(j.images || []).length && !(j.textures || []).length, namn + ': ' + g + ' är en GLB utan egna bilder');
    for (const m of j.materials || []) if (!material[m.name]) okanda.add(m.name);
    for (const me of j.meshes || []) for (const p of me.primitives) tri += (j.accessors[p.indices] || { count: 0 }).count / 3; }
  ok(glbar.length > 10 && !okanda.size, namn + ': varje yta i modellerna står i material.json', [...okanda].join());
  if (bana.fjarran) { const F = lasJ('fjarran/fjarran.json'), fel = [];      // landskapet utanför banan: varje sak finns i sin fil, har högst en liten bild och ryms i bildminnet
    for (const f of [F.data || 'fjarran.bin', F.textur, F.falt, F.berg && F.berg.fil]) if (f && !existsSync(join(mapp, 'fjarran', f))) fel.push(f);
    for (const q of F.modeller || []) { const v = join(mapp, 'fjarran', q.fil); if (!existsSync(v)) { fel.push(q.fil); continue; } const b = readFileSync(v), j = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8'));
      if (!(j.nodes || []).some(o => o.name === q.nod) || (j.images || []).length > 1 || b.length > 400e3 || ![q.x, q.y, q.z, q.vrid, q.skala].every(Number.isFinite)) fel.push(q.fil + ':' + q.nod);
      const at = q.yta ? Object.keys(j.meshes[0].primitives[0].attributes) : []; if (q.yta && !(q.yta === 'mark' || q.yta === 'krita' && F.hav && at.includes('TEXCOORD_1') && at.includes('COLOR_0'))) fel.push(q.fil + ': ytan ' + q.yta + ' saknar sina mått'); if (q.yta && (j.images || []).length) fel.push(q.fil + ': ska inte ha någon bild'); }
    ok(!fel.length, namn + ': allt i landskapet utanför banan finns och är litet', fel.join()); }
  for (const [n, r] of Object.entries(material)) for (const s of ['farg', 'normal', 'orm']) if (r[s]) { medBild.add(r[s]); ok(existsSync(join(mapp, 'bilder', r[s])), namn + ': bilden finns: ' + r[s] + ' (' + n + ')'); }
  for (const v of bana.extrafiler || []) if (v.startsWith('bilder/')) medBild.add(v.split('/').pop());      // kartorna över markens färg, gräset och vetet läses av js/banvarld.js
  { const over = readdirSync(join(mapp, 'bilder')).filter(f => !medBild.has(f)); ok(!over.length, namn + ': inga bilder ligger kvar som ingen yta använder', over.join()); }
  ok(tri > 50000, namn + ': modellerna har form', Math.round(tri) + ' trianglar');
  // Banans mark: höjd överallt, grus på vägen, jord i diket, gräs på ängen.
  const mark = skapaBanmark({ hojdnat, ytor }), G = bana.bana; let storst = 0, hopp = 0;
  for (let i = 0; i < 6000; i++) { const x = G.x0 + (i * 37 % (G.x1 - G.x0)), z = G.z0 + (i * 91 % (G.z1 - G.z0)), h = mark.hojd(x, z); if (!Number.isFinite(h)) storst = 99; storst = Math.max(storst, Math.abs(h)); hopp = Math.max(hopp, Math.abs(h - mark.hojd(x + 0.05, z)), Math.abs(h - mark.hojd(x, z + 0.05))); }
  ok(storst < (namn === 'husbro' ? 62 : 8) &&      // husbro har en hög höjd
     hopp < 0.25, namn + ': marken har rimlig höjd överallt och inga hopp', 'störst ' + storst.toFixed(2) + ' m, hopp ' + hopp.toFixed(2) + ' m');
  const lv = (ytor.vagar || []).find(v => v.typ === 'landsvag'), mitt = lv && lv.punkter.slice(Math.floor(lv.punkter.length / 2)).find(p => mark.stegunderlag(p[0], p[1]) !== 'sten');       // mitt på landsvägen, men inte på en stenbro
  ok(mitt && mark.underlag(mitt[0], mitt[1]) === 'grus' && mark.stegunderlag(mitt[0], mitt[1]) === 'grus', namn + ': landsvägen är grus');
  ok(['gras', 'jord', 'lov'].includes(mark.stegunderlag(G.x0 + 3, G.z0 + 3)) && mark.underlag(G.x0 + 3, G.z0 + 3) === 'jord', namn + ': utanför vägarna är det gräs, jord eller löv');
  // Spelets mark följer banan, och går tillbaka till byn.
  const by = [hojd(-16, 81.5), underlag(mitt[0], mitt[1])]; sattMark(mark);
  ok(hojd(-16, 81.5) === mark.hojd(-16, 81.5) && stegunderlag(mitt[0], mitt[1]) === 'grus', namn + ': spelets mark följer banan när den är vald');
  sattMark(null); ok(hojd(-16, 81.5) === by[0] && underlag(mitt[0], mitt[1]) === by[1], namn + ': och går tillbaka till byns mark');
  // Hindren: riktiga tal, och startplatserna står fritt och långt isär.
  const K = skapaKollision({ hojd: mark.hojd }); let daliga = 0;
  for (const l of koll.lador) { if (![l.x, l.z, l.bx, l.bz, l.rot, l.y0, l.y1].every(Number.isFinite) || l.y1 <= l.y0) daliga++; K.laggLada(l); }
  for (const c of koll.cylindrar) { if (![c.x, c.z, c.r, c.y0, c.y1].every(Number.isFinite) || c.y1 <= c.y0) daliga++; K.laggCylinder(c); }
  ok(koll.lador.length + koll.cylindrar.length > 50 && !daliga, namn + ': hindren har riktiga mått', daliga + ' felaktiga');
  const fri = p => { const y = mark.hojd(p[0], p[1]); return !K.blockerad(p[0], p[1], 0.32, y + 0.31, y + 1.8); }, A = bana.start.A, B = bana.start.B;
  ok(fri([A.x, A.z]) && fri([B.x, B.z]) && Math.hypot(A.x - B.x, A.z - B.z) > (namn === 'byn' ? 80 : 100), namn + ': startplatserna står fritt och långt isär', Math.round(Math.hypot(A.x - B.x, A.z - B.z)) + ' m');
  ok(!K.fritt(A.x, mark.hojd(A.x, A.z) + 1.6, A.z, B.x, mark.hojd(B.x, B.z) + 1.6, B.z, 'sikt'), namn + ': startplatserna ser inte varandra');
  const stangda = (bana.platser || []).filter(p => !fri([p[1], p[2]])).map(p => p[0]), utanNamn = (bana.platser || []).filter(p => !(info.platsnamn || {})[p[0]]).map(p => p[0]);
  if (namn === 'husbro') ok(mark.yta(-37.6, 180.2) === 'grus' && mark.yta(-34.4, 173.9) === 'jord' && mark.yta(-36, 168) === '' && ytor.trampat.length === 4 && !ytor.vagar.some(v => ytor.trampat.some(t => t.id === v.id)), namn + ': gårdsplanen låter som grus, stigen som jord, och de ritas inte på kartan', [mark.yta(-37.6, 180.2), mark.yta(-34.4, 173.9), mark.yta(-36, 168)].join());
  ok((bana.platser || []).length >= (namn === 'husbro' ? 2 : 6) && !stangda.length, namn + ': alla platser att börja om på står fritt', stangda.join());
  ok(!utanNamn.length, namn + ': varje plats har ett namn på svenska (js/bana.js)', utanNamn.join());
  ok((bana.platser || []).every(p => p[1] > G.x0 && p[1] < G.x1 && p[2] > G.z0 && p[2] < G.z1), namn + ': alla platser ligger inom banan');
  // Licenstexterna följer med, och inget som inte får läggas ut öppet har kommit med.
  const lic = existsSync(join(mapp, 'LICENSER.txt')) ? readFileSync(join(mapp, 'LICENSER.txt'), 'utf8') : '';
  ok(/MIT License/.test(lic) && /Copyright \(c\) 2024 Daniel Greenheck/.test(lic), namn + ': licenstexten för träden (EZ-Tree, MIT) följer med');
  ok(!glbar.some(g => /skogsbryn/i.test(g)) && !existsSync(join(mapp, 'skogsbryn')), namn + ': mappen skogsbryn är inte med');
  // Himmelsljuset är uträknat för den här banan.
  ok(existsSync(join(mapp, namn + '_himmel.bin')) && readFileSync(join(mapp, namn + '_himmel.bin')).length > 10000, namn + ': det förräknade himmelsljuset finns (verktyg/baka_himmel.sh)');
}
console.log(fel ? `BANA: ${fel} FEL av ${antal}` : `BANA: alla ${antal} prov godkända`); process.exit(fel ? 1 : 0);
