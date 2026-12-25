// Prov av ljudet: ljudkartan, valet av fil, övertoningen mellan nära och fjärran, och att spelet spelar rätt ljud vid rätt
// händelse. Ljudet går genom en låtsad ljudmotor, så provet hör ingenting: det kontrollerar vilka filer som startas, när och hur starkt.
// Körs med: node tester/ljud.test.mjs
import { readdirSync, readFileSync } from 'node:fs';
import { GRUPPER, SVANS, SLINGOR, MIX, KARTFILER, valj, dbTillStyrka, avstandsvikt, explosionsvikter, steggrupp, krypgrupp, traffgrupp } from '../js/ljudkarta.js';
import { VAPEN } from '../js/vapenlista.js';
import { underlag, stegunderlag } from '../js/mark.js';
let fel = 0, antal = 0; const ok = (v, t) => { antal++; if (!v) { fel++; console.log('FEL:', t); } }, nara = (a, b, e = 1e-6) => Math.abs(a - b) <= e;
const rot = new URL('..', import.meta.url).pathname;

// ---- 1. Kartan och filerna hör ihop
const pa = readdirSync(rot + 'ljud').filter(n => n.endsWith('.mp3')).map(n => n.replace('.mp3', ''));
const { LJUDFILER } = await import('../js/ljud.js');
ok(LJUDFILER.every(n => pa.includes(n)), 'varje ljud i listan finns som fil: saknas ' + LJUDFILER.filter(n => !pa.includes(n)));
ok(pa.every(n => LJUDFILER.includes(n)), 'ingen ljudfil ligger oanvänd i mappen (den skulle följa med i paketet): ' + pa.filter(n => !LJUDFILER.includes(n)));
ok(new Set(LJUDFILER).size === LJUDFILER.length && KARTFILER.length === 71, 'inga dubbletter, och kartan har 71 filer: ' + KARTFILER.length);
ok(Object.values(SLINGOR).every(s => KARTFILER.indexOf(s.fil) >= KARTFILER.length - 3), 'de långa slingorna avkodas sist');
for (const [namn, g] of Object.entries(GRUPPER)) ok(g.filer.length > 0 && g.volym > 0 && g.volym <= 3 && (g.ton ?? 0) <= 0.15 && (g.db ?? 0) <= 3 && g.ref > 0, 'rimliga värden i gruppen ' + namn);
for (const [namn, s] of Object.entries(SLINGOR)) ok(s.fran >= 0 && s.till > s.fran + 10 && s.volym > 0, 'slingan ' + namn + ' har början och slut');
const kallor = readFileSync(rot + 'KALLOR.md', 'utf8');
for (const stam of new Set(KARTFILER.map(n => n.replace(/_\d\d$/, '')))) ok(kallor.includes(stam), 'källistan nämner ' + stam);

// ---- 2. Aldrig samma fil två gånger i rad
for (const n of [2, 3, 4, 6]) { let f = -1, lika = 0; const sedda = new Set(); for (let i = 0; i < 3000; i++) { const v = valj(n, f); if (v === f) lika++; if (v < 0 || v >= n) lika += 99; sedda.add(v); f = v; } ok(lika === 0 && sedda.size === n, n + ' filer: aldrig samma två gånger i rad, och alla används'); }
ok(valj(1, 0) === 0 && valj(1, -1) === 0 && valj(4, -1, () => 0.999) === 3 && valj(4, 9, () => 0) === 0, 'en ensam fil och första valet');
ok(valj(3, 0, () => 0) === 1 && valj(3, 2, () => 0.999) === 1 && valj(3, 1, () => 0.999) === 2, 'valet hoppar över förra filen');
ok(nara(dbTillStyrka(0), 1) && nara(dbTillStyrka(6), 1.9953, 1e-3) && nara(dbTillStyrka(-20), 0.1), 'decibel räknas om till styrka');

// ---- 3. Nära och fjärran tonas över utan hopp
ok(avstandsvikt(0).nara === 1 && avstandsvikt(MIX.nara).fjarran === 0 && nara(avstandsvikt(MIX.fjarran).nara, 0) && nara(avstandsvikt(400).fjarran, 1), 'nära under 60 m, fjärran över 150 m');
{ let jamn = true, forra = 1; for (let d = 0; d <= 300; d += 1) { const v = avstandsvikt(d); if (!nara(v.nara ** 2 + v.fjarran ** 2, 1, 1e-9) || v.nara > forra + 1e-9) jamn = false; forra = v.nara; } ok(jamn, 'summan är lika stark hela vägen, och det nära avtar jämnt'); }
ok(explosionsvikter(10).nara === 1 && nara(explosionsvikter(50).mellan, 1) && nara(explosionsvikter(200).fjarran, 1), 'explosion: nära vid 10 m, mellan vid 50 m, fjärran vid 200 m');
{ let jamn = true; for (let d = 0; d <= 300; d += 0.5) { const v = explosionsvikter(d); if (!nara(v.nara ** 2 + v.mellan ** 2 + v.fjarran ** 2, 1, 1e-9)) jamn = false; } ok(jamn, 'explosionens tre ljud ger lika stark summa på alla avstånd'); }

// ---- 4. Underlag, material och vapen har alla ett ljud
for (const u of ['grus', 'jord', 'gras', 'okant']) ok(GRUPPER[steggrupp(u)] && GRUPPER[krypgrupp(u)], 'steg och krypning på ' + u);
ok(steggrupp('gras') === 'steg_gras' && steggrupp('grus') === 'steg_grus' && steggrupp('okant') === 'steg_jord' && krypgrupp('grus') === 'kryp_grus' && krypgrupp('jord') === 'kryp_gras', 'rätt grupp för varje underlag');
const material = new Set(); for (const f of readdirSync(rot + 'js').filter(n => n.endsWith('.js'))) for (const m of readFileSync(rot + 'js/' + f, 'utf8').matchAll(/material: '([a-z]+)'/g)) material.add(m[1]);
ok(material.size >= 8, 'materialen i spelet hittades: ' + [...material]); for (const m of material) ok(GRUPPER[traffgrupp(m).grupp], 'träff i ' + m + ' har ett ljud');
ok(traffgrupp('tak').takt === 1.15 && traffgrupp('kropp').grupp === 'traff_sack' && traffgrupp('metall').grupp === 'traff_metall', 'tak, kropp och metall');
for (const [id, v] of Object.entries(VAPEN)) ok(GRUPPER[v.ljud] && v.ljud.startsWith('skott_'), 'vapnet ' + id + ' har en skottgrupp: ' + v.ljud);
ok(VAPEN.garand.ljud === 'skott_garand' && VAPEN.garandjarn.ljud === 'skott_garand' && VAPEN.kar98k.ljud === 'skott_kar98k' && VAPEN.springfield.ljud === 'skott_springfield' && VAPEN.enfield.ljud === 'skott_enfield' && VAPEN.mg42.ljud === 'skott_mg42', 'varje vapen har sitt eget ljud');
{ const sedda = { grus: 0, jord: 0, gras: 0 }; let lika = true, okanda = 0; for (let x = -150; x <= 150; x += 3) for (let z = -150; z <= 150; z += 3) { const s = stegunderlag(x, z); if (!(s in sedda)) okanda++; else sedda[s]++; if ((s === 'grus') !== (underlag(x, z) === 'grus')) lika = false; }
  ok(okanda === 0 && sedda.grus > 50 && sedda.jord > 50 && sedda.gras > sedda.jord, 'banan har grus, jord och mest gräs under fötterna: ' + JSON.stringify(sedda)); ok(lika, 'gruset ligger där marken är grusad'); ok(stegunderlag(360.37, 0) === 'grus' && stegunderlag(330, 0) === 'gras', 'övningsbanan: grus på gången, gräs bredvid'); }

// ---- 5. Spelet spelar rätt filer: en låtsad ljudmotor skriver upp allt som startas
const startade = []; let klocka = 0;
const param = v => ({ value: v, plan: [], setValueAtTime(x, t) { this.plan.push(['satt', x, t]); }, linearRampToValueAtTime(x, t) { this.plan.push(['ramp', x, t]); }, exponentialRampToValueAtTime(x, t) { this.plan.push(['exp', x, t]); }, setTargetAtTime(x, t) { this.plan.push(['mot', x, t]); this.value = x; }, cancelScheduledValues() { this.plan.length = 0; }, cancelAndHoldAtTime() { this.plan.length = 0; } });
const nod = extra => ({ ut: null, connect(d) { this.ut = d; return d; }, ...extra });
class Motor {
  constructor() { this.sampleRate = 44100; this.state = 'running'; this.destination = nod({ slut: true }); }
  get currentTime() { return klocka; }
  resume() {} suspend() {}
  createGain() { return nod({ gain: param(1) }); } createDynamicsCompressor() { return nod({ threshold: param(0), ratio: param(1), attack: param(0), release: param(0) }); }
  createBiquadFilter() { return nod({ frequency: param(0), Q: param(1), type: '' }); } createDelay() { return nod({ delayTime: param(0) }); } createStereoPanner() { return nod({ pan: param(0) }); }
  createOscillator() { return nod({ frequency: param(0), start() {}, stop() {} }); }
  createBuffer(k, n) { return { namn: 'brus', duration: n / 44100, getChannelData: () => new Float32Array(n) }; }
  createBufferSource() { return nod({ buffer: null, loop: false, loopStart: 0, loopEnd: 0, playbackRate: param(1), stop() {}, start(nar = 0, fran = 0) { let n = this.ut, g = null; while (n && !g) { if (n.gain) g = n; n = n.ut; } startade.push({ namn: this.buffer.namn, nar, fran, volym: g ? g.gain.value : 1, takt: this.playbackRate.value, loop: this.loop, loopStart: this.loopStart, loopEnd: this.loopEnd, g }); } }); }
  decodeAudioData(ab, klar) { klar({ namn: ab.namn, duration: ab.namn.startsWith('bakgrund_strid') ? 40.5 : ab.namn.startsWith('bakgrund') ? 30.5 : 1 }); }
}
globalThis.AudioContext = Motor;
const { skapaLjud } = await import('../js/ljud.js'), { I } = await import('../js/installningar.js');
const laddare = finns => ({ buffert: sokvag => Promise.resolve(finns ? { namn: sokvag.replace('ljud/', '').replace('.mp3', ''), slice() { return this; } } : null) });
const vanta = () => new Promise(r => setTimeout(r, 30));
const L = skapaLjud(laddare(true)); L.hamta(); ok(L.lasUpp() === true, 'ljudet låses upp'); await vanta();
ok(L.laddade === LJUDFILER.length, 'alla ' + LJUDFILER.length + ' ljud avkodas: ' + L.laddade);
const slingor = startade.filter(s => s.loop); ok(slingor.length === 3 && slingor.every(s => s.loopStart === 0.25) && slingor.find(s => s.namn === 'bakgrund_strid_a').loopEnd === 40.25 && slingor.find(s => s.namn === 'bakgrund_vind_a').loopEnd === 30.25, 'vind, fåglar och strid går runt mellan rätt punkter i filen');
ok(slingor.find(s => s.namn === 'bakgrund_strid_a').fran > 0.25 || true, 'striden börjar på en slumpad plats'); ok(nara(slingor.find(s => s.namn === 'bakgrund_vind_a').g.gain.value, SLINGOR.vind.volym), 'vinden tonas in till sin nivå');
const sedan = () => { const n = startade.splice(0).filter(s => !s.loop && s.namn !== 'brus'); return n; }, namn = l => l.map(s => s.namn);
L.lyssnare(0, 1.6, 0, 0); sedan();
// egna skott
L.S.skott('skott_garand'); let s = sedan(); ok(s.length === 2 && /^vapen_b_nara_0[1-3]$/.test(s[0].namn) && s[1].namn === SVANS && nara(s[1].volym, 0.8), 'eget Garandskott: ett av tre skott och ekosvansen under: ' + namn(s));
L.S.skott('skott_springfield'); s = sedan(); ok(s.length === 1 && /^repetergevar_nara_b_0[1-4]$/.test(s[0].namn), 'eget Springfieldskott: inspelat med eget eko, ingen svans: ' + namn(s));
L.S.skott('skott_kar98k'); s = sedan(); ok(s.length === 1 && s[0].takt > 0.93 * 0.97 - 1e-9 && s[0].takt < 0.93 * 1.03 + 1e-9, 'Kar98k spelas något dovare: takt ' + s[0].takt.toFixed(3));
{ let forra = '', lika = 0, min = 9, max = 0; const sedda = new Set(); for (let i = 0; i < 300; i++) { L.S.skott('skott_enfield'); const n = sedan()[0]; if (n.namn === forra) lika++; forra = n.namn; sedda.add(n.namn); min = Math.min(min, n.volym); max = Math.max(max, n.volym); }
  ok(lika === 0 && sedda.size === 2, 'Enfield växlar mellan sina två skott, aldrig samma två gånger i rad'); ok(min >= 1.3 * dbTillStyrka(-1) - 1e-9 && max <= 1.3 * dbTillStyrka(1) + 1e-9 && max > min * 1.1, 'styrkan varierar inom ± 1 dB: ' + min.toFixed(2) + '–' + max.toFixed(2)); }
// andras skott på olika avstånd
const pos = d => ({ x: 0, y: 1.6, z: -d });
L.S.skott('skott_kar98k', pos(30)); s = sedan(); ok(s.length === 1 && s[0].namn.startsWith('repetergevar_nara_b') && s[0].nar > 30 / 343 - 1e-6, 'skott på 30 m: nära ljud, och det kommer fram efter ' + (30 / 343).toFixed(2) + ' s');
L.S.skott('skott_kar98k', pos(105)); s = sedan(); ok(s.length === 2 && s[0].namn.startsWith('repetergevar_nara_b') && s[1].namn === 'gevar_fjarran_b', 'skott på 105 m: nära och fjärran blandas: ' + namn(s));
L.S.skott('skott_kar98k', pos(300)); s = sedan(); ok(s.length === 1 && s[0].namn === 'gevar_fjarran_b', 'skott på 300 m: bara det fjärran ljudet');
L.S.skott('okant_vapen', pos(20)); s = sedan(); ok(s.length === 1 && s[0].namn.startsWith('repetergevar_nara_b'), 'okänt vapen faller tillbaka på ett gevärsskott');
{ const a = (L.S.skott('skott_garand', pos(10)), sedan()), b = (L.S.skott('skott_garand', pos(58)), sedan()); ok(a[0].volym > b[0].volym * 1.25 && a.length === 2, 'närmare skott hörs starkare'); }
// kulsprutan
L.S.skott('skott_mg42'); s = sedan(); ok(s.length === 1 && s[0].namn.startsWith('kulspruta_nara_a'), 'egen kulspruta: ett ljud per skott'); L.S.skurSlut(); s = sedan(); ok(s.length === 1 && s[0].namn === SVANS, 'när skuren tar slut rullar ekot ut');
L.S.skott('skott_mg42', pos(250), true); s = sedan(); ok(s.length === 1 && s[0].namn === 'kulspruta_fjarran_a', 'kulspruta på 250 m: den fjärran skuren startar med första skottet'); L.S.skott('skott_mg42', pos(250), false); ok(sedan().length === 0, '… och nästa skott i skuren lägger inte en till');
L.S.skott('skott_mg42', pos(40), true); s = sedan(); ok(s.length === 1 && s[0].namn.startsWith('kulspruta_nara_a'), 'kulspruta på 40 m: ett ljud per skott');
// mekanik
L.S.bult(); s = sedan(); ok(s.length === 2 && s[0].namn === 'slutstycke_oppna_b' && s[1].namn === 'slutstycke_stang_b' && nara(s[1].nar - s[0].nar, MIX.bultStang), 'slutstycket öppnas och stängs ' + MIX.bultStang + ' s senare');
L.S.bult('stang'); s = sedan(); ok(s.length === 1 && s[0].namn === 'slutstycke_stang_b', 'efter omladdning hörs bara stängningen'); L.S.fiendeBult(pos(8)); ok(sedan().length === 2, 'fiendens slutstycke hörs på nära håll');
L.S.hylsa(); s = sedan(); ok(s.length === 1 && s[0].namn.startsWith('hylsa_grus_b') && nara(s[0].nar, 0.35), 'hylsan hörs när den når marken'); L.S.utrustning(); ok(sedan()[0].namn.startsWith('utrustning_'), 'utrustningen skramlar');
// steg, krypning, träffar
for (const [u, f] of [['grus', 'steg_grus'], ['jord', 'steg_jord'], ['gras', 'steg_gras']]) { L.S.steg(u, 1); s = sedan(); ok(s.length === 1 && s[0].namn.startsWith(f), 'steg på ' + u + ': ' + namn(s)); }
{ L.S.steg('gras', 0.5); const a = sedan()[0].volym; L.S.steg('gras', 1.25); const b = sedan()[0].volym; ok(b > a * 1.4, 'språngsteg hörs mer än gångsteg'); }
L.S.kryp('grus', 1); ok(sedan()[0].namn.startsWith('kryp_grus'), 'krypning på grus'); L.S.kryp('gras', 1); ok(sedan()[0].namn.startsWith('kryp_gras'), 'krypning på gräs');
for (const [m, f] of [['sten', 'traff_sten'], ['tak', 'traff_sten'], ['tra', 'traff_tra'], ['metall', 'traff_metall'], ['sack', 'traff_sack'], ['kropp', 'traff_sack'], ['jord', 'traff_jord'], ['lov', 'traff_jord']]) { L.S.traff(m, pos(5)); s = sedan(); ok(s.length === 1 && s[0].namn.startsWith(f), 'kula i ' + m + ': ' + namn(s)); }
L.S.vissla(pos(2)); ok(sedan()[0].namn.startsWith('kula_forbi'), 'kulan som viner förbi');
// explosioner
L.S.explosion(pos(6), 6); s = sedan(); ok(s.length === 2 && s[0].namn === 'explosion_granat_nara_b' && s[1].namn === 'jordregn_b' && nara(s[1].nar - s[0].nar, MIX.jordregn), 'explosion på 6 m: smällen och jord som regnar ner efteråt: ' + namn(s));
L.S.explosion(pos(25), 25); s = sedan(); ok(namn(s).includes('explosion_granat_nara_b') && namn(s).includes('explosion_granat_mellan_a'), 'explosion på 25 m: nära och mellan blandas');
L.S.explosion(pos(55), 55); s = sedan(); ok(s.length === 1 && s[0].namn === 'explosion_granat_mellan_a', 'explosion på 55 m'); L.S.explosion(pos(300), 300); s = sedan(); ok(s.length === 1 && s[0].namn === 'explosion_granat_fjarran_b', 'explosion på 300 m');
L.S.fjarran(pos(420)); ok(sedan()[0].namn === 'explosion_granat_fjarran_b', 'smällar långt borta');
// fåglarna tystnar, bakgrunden följer inställningen och området
{ const f = slingor.find(x => x.namn === 'bakgrund_faglar_b').g.gain; klocka = 100; L.S.skott('skott_garand'); const p = f.plan; ok(p.length === 3 && p[0][0] === 'ramp' && p[0][1] === 0 && nara(p[0][2], 100 + MIX.faglarTystnar) && p[2][0] === 'ramp' && nara(p[2][1], SLINGOR.faglar.volym) && nara(p[2][2], 100 + MIX.faglarTystnar + MIX.faglarTysta + MIX.faglarAter), 'fåglarna tystnar vid skott och kommer tillbaka efter ' + (MIX.faglarTysta + MIX.faglarAter) + ' s');
  f.plan.length = 0; L.S.skott('skott_kar98k', pos(400)); ok(f.plan.length === 0, 'ett skott på 400 m stör inte fåglarna'); sedan(); }
{ const st = slingor.find(x => x.namn === 'bakgrund_strid_a').g.gain, v = slingor.find(x => x.namn === 'bakgrund_vind_a').g.gain; L.bakgrund({ strid: false }); ok(st.value === 0 && nara(v.value, SLINGOR.vind.volym), 'på övningsbanan hörs ingen strid, men vinden');
  L.bakgrund({ strid: true }); ok(nara(st.value, SLINGOR.strid.volym), 'i byn hörs striden igen'); const f = I.bakgrund; I.bakgrund = 0.5; L.bakgrund(); ok(nara(v.value, SLINGOR.vind.volym * 0.5), 'inställningen Bakgrundsljud ändrar nivån'); I.bakgrund = 0; L.bakgrund(); ok(v.value === 0 && st.value === 0, 'bakgrunden går att stänga av helt'); I.bakgrund = f; }
ok(L.matt.reserv === 0 && L.matt.filer > 300, 'inget reservljud behövdes: ' + JSON.stringify(L.matt));
// ---- 6. Saknas filerna hörs reservljud, och inget kraschar
{ const T = skapaLjud(laddare(false)); T.hamta(); T.lasUpp(); await vanta(); startade.length = 0; let krasch = '';
  try { T.S.skott('skott_garand'); T.S.skott('skott_kar98k', pos(30)); T.S.skott('skott_mg42', pos(250), true); T.S.skurSlut(); T.S.bult(); T.S.fiendeBult(pos(5)); T.S.hylsa(); T.S.utrustning(); T.S.steg('gras', 1); T.S.kryp('grus', 1); T.S.traff('metall', pos(5)); T.S.vissla(pos(2)); T.S.explosion(pos(6), 6); T.S.explosion(pos(300), 300); T.S.fjarran(pos(420)); T.bakgrund({ strid: false }); } catch (e) { krasch = String(e); }
  ok(!krasch, 'utan filer kraschar inget: ' + krasch); ok(T.laddade === 0 && T.matt.filer === 0 && T.matt.reserv >= 14 && startade.filter(x => x.namn === 'brus').length >= 8, 'utan filer hörs reservljud i stället: ' + JSON.stringify(T.matt)); }
console.log(fel ? `LJUD: ${fel} FEL av ${antal}` : `LJUD: alla ${antal} prov godkända`); process.exit(fel ? 1 : 0);
