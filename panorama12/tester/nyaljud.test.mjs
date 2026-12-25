// Prov av "Nya ljud" (js/nyaljud.js): kulsprutans skur som en slinga med eget slut, hylsor efter underlaget och kråkor som lyfter.
// Ljudet går genom en låtsad ljudmotor, så provet hör ingenting: det kontrollerar vilka filer som startas och stoppas, när och hur starkt.
// Körs med: node tester/nyaljud.test.mjs
import { readdirSync, readFileSync } from 'node:fs';
import { SKUR, HYLSOR, FAGELLJUD, NYA_FILER, slingplats, skottISlinga, slutlage, hordaSkott, hylsjord, regnsort } from '../js/nyaljud.js';
import { MIX, SVANS, KARTFILER } from '../js/ljudkarta.js';
import { VAPEN } from '../js/vapenlista.js';
import { sattMark } from '../js/mark.js';
let fel = 0, antal = 0; const ok = (v, t) => { antal++; if (!v) { fel++; console.log('FEL:', t); } }, nara = (a, b, e = 1e-6) => Math.abs(a - b) <= e;
const rot = new URL('..', import.meta.url).pathname;

// ---- 1. Filerna finns, är med i listan och står i källistan
const pa = readdirSync(rot + 'ljud').filter(n => n.endsWith('.mp3')).map(n => n.replace('.mp3', ''));
const { LJUDFILER } = await import('../js/ljud.js');
ok(NYA_FILER.length === 12 && new Set(NYA_FILER).size === 12, 'tolv nya filer utan dubbletter: ' + NYA_FILER.length);
ok(NYA_FILER.every(n => pa.includes(n)), 'varje ny fil finns i mappen: saknas ' + NYA_FILER.filter(n => !pa.includes(n)));
ok(NYA_FILER.every(n => LJUDFILER.includes(n)) && !NYA_FILER.some(n => KARTFILER.includes(n)), 'de nya filerna hämtas, men står inte bland de godkända i ljudkartan');
ok(LJUDFILER.slice(-NYA_FILER.length).join() === NYA_FILER.join(), 'de nya filerna avkodas sist, efter allt som alltid används');
ok(!LJUDFILER.includes('uppladdad_mekanik_kort') && !pa.includes('uppladdad_mekanik_kort'), 'ljudet med okänd licens är borta ur listan och ur mappen');
const kallor = readFileSync(rot + 'KALLOR.md', 'utf8');
for (const stam of new Set(NYA_FILER.map(n => n.replace(/_\d\d$/, '')))) ok(kallor.includes(stam), 'källistan nämner ' + stam);
ok(/Free Firearm Sound Library/.test(kallor) && /rubberduck/.test(kallor), 'källistan har upphovet till kulsprutan och hylsorna');
ok(!NYA_FILER.some(n => /_f$|_us_|fredrik/.test(n) || (/mg42/.test(n) && !/_fri_/.test(n))), 'ingen av Fredriks egna inspelningar är med');

// ---- 2. Slingan: skotten i filen och hur skuren avslutas
ok(nara((SKUR.loopSlut - SKUR.loopStart) / SKUR.takt, 70, 0.02), 'slingan är precis 70 skott lång, så takten håller över skarven: ' + ((SKUR.loopSlut - SKUR.loopStart) / SKUR.takt).toFixed(3));
ok(skottISlinga(0) === 0 && skottISlinga(0.001) === 1 && skottISlinga(0.049) === 1 && skottISlinga(0.052) === 2 && skottISlinga(1) === 20 && skottISlinga(SKUR.forsta + 38 * SKUR.takt) === 39, 'skotten i slingan räknas rätt');
{ let forra = 0, okej = true, hogst = 0; for (let l = 0.001; l < 8; l += 0.00037) { const lage = slutlage(l), h = hordaSkott(l), i = skottISlinga(l);
    if (h < forra || h > i + 1 || h < i) okej = false; forra = h;
    if (lage.vanta > 0) { if (lage.fran !== 0 || lage.vanta >= SKUR.marginal + 1e-9 || lage.toning > 0.0041) okej = false; }      // byte precis på nästa skott
    else { const e = slingplats(l).e; if (!nara(lage.fran, e, 1e-9) || lage.toning < 0.0039 || lage.toning > SKUR.toning + 1e-9 || e + lage.toning > SKUR.takt - 0.0019) okej = false; }      // övertoningen är klar före nästa skott
    hogst = Math.max(hogst, lage.toning); }
  ok(okej, 'i varje läge: övertoningen hinner klart före nästa skott i slingan, och högst ett skott läggs till'); ok(nara(hogst, SKUR.toning, 1e-9), 'längsta övertoningen är ' + SKUR.toning + ' s'); }
ok(slutlage(0.0001).vanta > 0 && slutlage(0.0001).fran === 0, 'slutar skuren innan första skottet hunnit börja spelas slutfilens skott i stället');
{ const egen = VAPEN.mg42.skottTid; let mest = 0; for (let n = 1; n <= 50; n++) for (let slapp = 0.001; slapp < egen; slapp += 0.004) { const h = hordaSkott((n - 1) * egen + slapp + 0.021); ok(h >= n, n + ' skott avfyrade: minst lika många hörs (' + h + ')'); mest = Math.max(mest, h - n * egen / SKUR.takt); }
  ok(mest < 2.01, 'och aldrig mer än två skott för många utöver skillnaden i takt: ' + mest.toFixed(2)); }
ok(hylsjord('jord') && hylsjord('gras') && !hylsjord('grus') && regnsort('grus') === 'grus' && regnsort('gras') === 'jord' && regnsort('jord') === 'jord', 'hylsorna låter efter underlaget');
ok(nara(HYLSOR.loopSlut - HYLSOR.loopStart, 3) && HYLSOR.regn.jord.volym > HYLSOR.regn.grus.volym, 'regnets slinga är tre sekunder, och det dova jordljudet spelas starkare');

// ---- 3. Genom spelets ljud: en låtsad ljudmotor skriver upp allt som startas och stoppas
const startade = [], stoppade = []; let klocka = 0;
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
  createBufferSource() { return nod({ buffer: null, loop: false, loopStart: 0, loopEnd: 0, playbackRate: param(1), stop(nar = 0) { stoppade.push({ namn: this.buffer.namn, nar }); this.stoppad = nar; },
    start(nar = 0, fran = 0) { let n = this.ut, g = null; while (n && !g) { if (n.gain) g = n; n = n.ut; } startade.push({ namn: this.buffer.namn, nar, fran, volym: g ? g.gain.value : 1, loop: this.loop, loopStart: this.loopStart, loopEnd: this.loopEnd, g, kalla: this }); } }); }
  decodeAudioData(ab, klar) { klar({ namn: ab.namn, duration: 1 }); }
}
globalThis.AudioContext = Motor;
const { skapaLjud } = await import('../js/ljud.js');
const laddare = utom => ({ buffert: sokvag => { const namn = sokvag.replace('ljud/', '').replace('.mp3', ''); return Promise.resolve(utom && utom.includes(namn) ? null : { namn, slice() { return this; } }); } });
const vanta = () => new Promise(r => setTimeout(r, 30));
let yta = 'gras'; sattMark({ hojd: () => 0, underlag: () => yta === 'grus' ? 'grus' : 'jord', stegunderlag: () => yta });
const L = skapaLjud(laddare()); L.hamta(); ok(L.lasUpp() === true, 'ljudet låses upp'); await vanta();
ok(L.laddade === LJUDFILER.length, 'alla ' + LJUDFILER.length + ' ljud avkodas: ' + L.laddade);
const sedan = () => { const s = startade.slice(); startade.length = 0; stoppade.length = 0; return s; };
const pos = (d, x = 0) => ({ x, y: 1.5, z: -d });
let hallen = true; const steg = dt => { klocka += dt; L.lyssnare(0, 1.6, 0, 0); };
startade.length = 0; stoppade.length = 0;

// 3a. Avstängt (som från början): allt låter som förut
ok(L.nya.pa === false, '"Nya ljud" är avstängt från början');
L.S.skott('skott_mg42'); let s = sedan(); ok(s.length === 1 && s[0].namn.startsWith('kulspruta_nara_a'), 'avstängt: egen kulspruta ger ett ljud per skott, som förut');
L.S.skurSlut(); s = sedan(); ok(s.length === 1 && s[0].namn === SVANS, 'avstängt: ekot rullar ut som förut');
L.S.hylsa(); s = sedan(); ok(s.length === 1 && s[0].namn.startsWith('hylsa_grus_b'), 'avstängt: hylsan låter som förut, också på gräs');
L.S.faglarLyfter(pos(20), 3); s = sedan(); ok(s.length === 9 && s.every(x => x.namn === 'brus'), 'avstängt: kråkorna hörs som några mjuka vingslag, utan fil');
L.S.mekanik(); s = sedan(); ok(s.length === 1 && s[0].namn === 'slutstycke_stang_b' && nara(s[0].volym, 0.4), 'det mekaniska ljudet är nu slutstycket på 0,4');

// 3b. Påslaget: spelarens egen skur
L.nya.satt(true, () => hallen); ok(L.nya.pa, '"Nya ljud" går att slå på');
klocka = 10; const T0 = klocka; L.S.skott('skott_mg42'); s = startade.slice();
ok(s.length === 1 && s[0].namn === SKUR.fil && s[0].loop && nara(s[0].loopStart, SKUR.loopStart) && nara(s[0].loopEnd, SKUR.loopSlut) && nara(s[0].nar, T0 + 0.005) && nara(s[0].volym, SKUR.volym), 'första skottet startar slingan, i filens egen styrka gånger ' + SKUR.volym);
const slinga = s[0]; startade.length = 0;
for (let i = 1; i < 10; i++) { for (let k = 0; k < 4; k++) steg(VAPEN.mg42.skottTid / 4); L.S.skott('skott_mg42'); L.S.hylsa(); }
s = startade.slice(); ok(L.nya.aktiva === 1 && !s.some(x => x.namn === SKUR.fil || x.namn.startsWith('kulspruta_nara')), 'nio skott till: ingen ny slinga och inga ljud per skott');
ok(s.filter(x => x.namn.startsWith('hylsa_jord_a')).length === 2 && s.filter(x => x.namn === 'hylsregn_jord_a').length === 1 && !s.some(x => x.namn.startsWith('hylsa_grus')), 'på gräs: två dova hylsor, sedan tar regnet över från fjärde skottet');
const regn = s.find(x => x.namn === 'hylsregn_jord_a'); ok(regn.loop && nara(regn.loopStart, 0.25) && nara(regn.loopEnd, 3.25) && nara(regn.volym, 0.85) && nara(regn.nar, T0 + 3 * VAPEN.mg42.skottTid + HYLSOR.droj, 1e-6), 'regnet startar 0,35 s efter fjärde skottet, på 0,85');
startade.length = 0; hallen = false; steg(0.016); const Tslut = klocka; s = startade.slice();
const slut = s.find(x => x.namn === SKUR.slut), langd = Tslut + 0.005 - slinga.nar, lage = slutlage(langd);
ok(L.nya.aktiva === 0 && !!slut && !slut.loop, 'avtryckaren släpps: skuren avslutas i samma bildruta med slutfilen');
ok(nara(slut.nar, Tslut + 0.005 + lage.vanta) && nara(slut.fran, lage.fran, 1e-9), 'slutfilen tar över i takt med slingan: ' + slut.fran.toFixed(4) + ' s in i filen');
ok(slinga.kalla.stoppad > Tslut && slinga.kalla.stoppad < Tslut + 0.08 && slinga.g.gain.plan.at(-1)[0] === 'ramp' && slinga.g.gain.plan.at(-1)[1] === 0, 'slingan tonas ner till noll och stoppas strax efter');
ok(lage.vanta > 0 || (slut.g.gain.plan[0][1] === 0 && nara(slut.g.gain.plan[1][1], SKUR.volym)), 'slutfilen tonas upp till samma styrka som slingan hade');
const regnslut = s.find(x => x.namn === 'hylsregn_jord_slut_a'); ok(!!regnslut && nara(regnslut.nar, slut.nar + HYLSOR.droj, 1e-6) && regn.kalla.stoppad > regnslut.nar && regn.kalla.stoppad < regnslut.nar + 0.2, 'regnet tonar ut 0,35 s efter sista skottet, och de sista hylsorna hörs');
startade.length = 0; steg(0.1); L.S.skurSlut(); ok(startade.length === 0, 'vapnets eget besked om att skuren är slut ger inget dubbelt eko');
ok(L.nya.matt.skurar === 1 && L.nya.matt.slut === 1 && L.nya.matt.vaktade === 1 && L.nya.matt.regn === 1, 'räknarna stämmer');

// 3c. Ett enda skott: slingan hinner bara låta ett eller två skott
klocka = 20; hallen = true; sedan(); L.S.skott('skott_mg42'); L.S.hylsa(); steg(0.016); steg(0.016); hallen = false; steg(0.016); s = sedan();
ok(s.filter(x => x.namn === SKUR.fil).length === 1 && s.filter(x => x.namn === SKUR.slut).length === 1 && s.filter(x => x.namn.startsWith('hylsa_jord_a')).length === 1 && !s.some(x => x.namn.startsWith('hylsregn')), 'ett skott: slinga, slut och en hylsa, inget regn');
ok(hordaSkott(0.048 + 0.005) <= 2, 'och man hör högst två skott');

// 3d. På grus låter hylsorna som förut, och regnet är stenljudet
yta = 'grus'; klocka = 30; hallen = true; sedan(); for (let i = 0; i < 6; i++) { L.S.skott('skott_mg42'); L.S.hylsa(); steg(0.03); steg(0.03); } s = startade.slice();
ok(s.filter(x => x.namn.startsWith('hylsa_grus_b')).length === 3 && s.filter(x => x.namn === 'hylsregn_sten_a').length === 1 && nara(s.find(x => x.namn === 'hylsregn_sten_a').volym, 0.5) && !s.some(x => x.namn.startsWith('hylsa_jord')), 'på grus: tre vanliga hylsor, sedan stenregnet på 0,5');
// vapnet tar slut utan att avtryckaren släpps: vakten avslutar ändå
startade.length = 0; for (let i = 0; i < 25; i++) steg(0.016); s = sedan(); ok(L.nya.aktiva === 0 && s.some(x => x.namn === SKUR.slut) && s.some(x => x.namn === 'hylsregn_sten_slut_a'), 'kommer inga fler skott avslutas skuren av sig själv efter ' + SKUR.vakt + ' s');
yta = 'gras';

// 3e. Fiendens kulspruta: en slinga per skytt, starkare och med avståndets dämpning
klocka = 40; sedan(); const A = pos(40), B = pos(120, 30);
L.S.skott('skott_mg42', A, true); s = startade.slice(); const d40 = Math.hypot(40, 0.1);
ok(s.length === 1 && s[0].namn === SKUR.fil && s[0].loop && nara(s[0].volym, SKUR.volym * MIX.andras * SKUR.ref / (SKUR.ref + d40), 1e-3) && nara(s[0].nar, 40 + 0.005 + d40 / 343, 1e-4), 'fiende på 40 m: slingan startar med ljudets fördröjning och avståndets styrka');
const fiende = s[0]; startade.length = 0;
for (let i = 1; i < 12; i++) { steg(0.08); L.S.skott('skott_mg42', { x: A.x + 0.05, y: A.y, z: A.z }, false); if (i >= 5) L.S.skott('skott_mg42', B, i === 5); }
s = startade.slice(); ok(L.nya.aktiva === 2 && s.length === 1 && s[0].namn === SKUR.fil && s[0].volym < fiende.volym, 'en andra skytt 120 m bort får sin egen, svagare slinga, och den första fortsätter');
startade.length = 0; L.S.skurSlut(A); s = startade.slice(); const fl = slutlage(klocka + 0.005 - 40 - 0.005);
ok(L.nya.aktiva === 1 && s.length === 1 && s[0].namn === SKUR.slut && nara(s[0].nar, klocka + 0.005 + d40 / 343 + fl.vanta, 1e-4) && nara(s[0].fran, fl.fran, 1e-6), 'första skyttens skur slutar med slutfilen, lika fördröjd som slingan, och utan det gamla ekot');
ok(hordaSkott(11 * 0.08 + 0.005) >= 12, 'tolv skott avfyrade på 0,88 s: minst tolv hörs');
startade.length = 0; for (let i = 0; i < 25; i++) steg(0.016); s = sedan(); ok(L.nya.aktiva === 0 && s.filter(x => x.namn === SKUR.slut).length === 1, 'den andra skytten tystnar utan besked: vakten avslutar hans skur');
// för många på en gång: den fjärde får det gamla ljudet
klocka = 50; for (let i = 0; i < 3; i++) L.S.skott('skott_mg42', pos(30 + i * 20, i * 20), true); sedan(); L.S.skott('skott_mg42', pos(60, -80), true); s = sedan();
ok(L.nya.aktiva === 3 && s.length >= 1 && s.every(x => x.namn.startsWith('kulspruta_')) && !s.some(x => x.namn === SKUR.fil), 'en fjärde kulspruta samtidigt låter på det gamla sättet');
L.nya.satt(false); s = sedan(); ok(L.nya.aktiva === 0 && s.filter(x => x.namn === SKUR.slut).length === 3, 'stängs "Nya ljud" av mitt i avslutas alla skurar');
L.S.skott('skott_mg42', pos(40), true); s = sedan(); ok(s.length === 1 && s[0].namn.startsWith('kulspruta_nara_a'), '… och sedan låter allt som förut igen');

// 3f. Kråkor som lyfter
L.nya.satt(true); L.S.faglarLyfter(pos(30), 3); s = sedan(); ok(s.length === 1 && s[0].namn.startsWith('flock_lyfter_a') && nara(s[0].nar, klocka + Math.hypot(30, 0.1) / 343, 1e-3), 'påslaget: kråkorna hörs med flockljudet, där de satt');
L.S.faglarLyfter(pos(30), 3); L.S.faglarLyfter(pos(30), 3); const tva = sedan().map(x => x.namn); ok(tva[0] !== tva[1], 'aldrig samma flockljud två gånger i rad');

// ---- 4. Saknas de nya filerna låter allt som förut, och inget kraschar
{ const T = skapaLjud(laddare(NYA_FILER)); T.hamta(); T.lasUpp(); await vanta(); sedan(); T.nya.satt(true, () => true); let krasch = '';
  try { T.S.skott('skott_mg42'); T.S.skott('skott_mg42', pos(40), true); T.S.skurSlut(pos(40)); T.S.skurSlut(); T.S.hylsa(); T.S.faglarLyfter(pos(10), 3); T.lyssnare(0, 1.6, 0, 0); } catch (e) { krasch = String(e); }
  const n = sedan().map(x => x.namn); ok(krasch === '' && T.nya.aktiva === 0 && n.filter(x => x.startsWith('kulspruta_nara_a')).length === 2 && n.filter(x => x === SVANS).length === 2 && !n.some(x => NYA_FILER.includes(x)), 'utan de nya filerna: gamla ljudet per skott och gamla ekot ' + krasch); }

console.log(fel ? 'NYA LJUD: ' + fel + ' av ' + antal + ' prov FEL' : 'NYA LJUD: alla ' + antal + ' prov godkända');
process.exit(fel ? 1 : 0);
