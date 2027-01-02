// Normandie Panorama 12 – huvudprogram: laddar, bygger banan, kopplar ihop delarna och kör spelet.
import * as THREE from './vendor/three.module.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import { skapaLaddare, KVALITET } from './laddare.js';
import { satt, I, SCHEMA, las as lasInstallningar, lanaVapen, valtSjalv, lasVapen, vapenLast } from './installningar.js';
import { installeraFargton } from './fargton.js';
import { MIX, VETESTEG, ROP } from './ljudkarta.js';
import { skapaVarld } from './varld.js';
import { BANOR, lasBana, spelbana, banlank, farBytaBana, minnesvakt, hamtaLagring } from './bana.js';
import { skapaBildvakt } from './bildvakt.js';
import { skapaNyversion, filmarken } from './nyversion.js';
import { skapaBanvarld, laddaBandata } from './banvarld.js';
import { skapaBildpack } from './bildpack.js';
import { skapaRorelse, kantzon, vridning, VRID_MAX } from './styrning.js';
import { skapaStallknappar } from './stallknappar.js';
import { skapaBlick } from './blick.js';
import { skarmGrader } from './delat/sensor.js';
import { skapaTillSafari } from './tillsafari.js';
import { skapaSpelare, LUTNING, OGA, KROPP } from './spelare.js';
import { skapaFjarrok, FJARROK } from './fjarrok.js';
import { skapaHornplatser, HORNPLATS } from './hornplats.js';
import { skapaHornlage, HORN } from './horn.js';
import { skapaMursug } from './mursug.js';
import { skapaLyft } from './lyft.js';
import { skapaGomkansla, GOMKANSLA } from './gomkansla.js';
import { vaxtskydd } from './hoggras.js';
import { skapaVapen, verklig, HELSIKTE } from './vapen.js';
import { hamtaNya } from './vapenhander.js';
import { skapaSiktbild } from './siktbild.js';
import { skapaHelsikte, KLICK, KLICKVAG } from './helsikte.js';
import { VAPEN } from './vapenlista.js';
import { skapaGranater } from './granat.js';
import { skapaEffekter } from './effekter.js';
import { skapaRepris, villRepris, skyttLage } from './repris.js';
import { SARLJUD } from './sarad.js';
import { SLUTSCEN, SLUTFILER, jubelscen, kamerahojd, slutljud } from './slutscen.js';
import { MURLJUD } from './murover.js';
import { skapaSkottmarken } from './skottmarken.js';
import { skapaSpar } from './spar.js';
import { rutorUrFalt, rutorUrBy } from './glasfonster.js';
import { skapaLjud, VIN } from './ljud.js';
import { platsAv } from './rumsklang.js';
import { skapaSoldater } from './soldat.js';
import { skapaFaglar } from './faglar.js';
import { skapaSmafaglar } from './smafaglar.js';
import { skapaGardsljud, GARDSLJUD } from './gardsljud.js';
import { BOMLJUD } from './vagbom.js';
import { skapaFlyt } from './flyt.js';
import { skapaBisvarm } from './bisvarm.js';
import { skapaVindflojlar, FLOJLAR, FLOJEL } from './vindflojel.js';
import { skapaKatt } from './katt.js';
import { skapaBetesdjur, ARTBILD } from './betesdjur.js';
import { skapaHare, HARPLATSER, HARFIL } from './hare.js';
import { DJURLJUD } from './koljud.js';
import { skyddadPaVagen } from './traffyta.js';
import { skapaBetessaker, sakfil } from './betessaker.js';
import { HASTPLATS, HAGAR, BETESSAKER } from './betesregler.js';
import { VIB, skottvib, smallvib } from './vibration.js';
import { skapaGrammofon, GRAMMOFONPLATS, GRAMMOFON } from './grammofon.js';
import { skapaMusik } from './musik.js';
import { KATTPLATSER } from './djurregler.js';
import { skapaLackage } from './lackage.js';
import { KSPPLATSER, skapaKspfigur } from './ksppost.js';
import { skapaLandskap } from './landskap.js';
import { HORISONT, mittvinkel, riktmarkenFor } from './riktmarken.js';
import { vindVag } from './bana/vind.js';
import { skapaHandlingar } from './handling.js';
import { skapaGlasspel } from './glasspel.js';
import { skapaIntro, harSettIntro } from './intro.js';
import { skapaHud } from './hud.js';
import { skapaHornkast, hornbana } from './hornkast.js';
import { skapaKastsving } from './kastsving.js';
import { skapaKartlage } from './kartlage.js';
import { FAKTA } from './vapenmeny.js';
import { skapaOversikt } from './oversikt.js';
import { skapaKartlist } from './kartlist.js';
import { skapaSpaning } from './spaning.js';
import { bytKropp, kanByta, vapenHos } from './kroppsbyte.js';
import { malAvSoldat } from './lag.js';
import { VAGAR, KANT, TESTBANA, GARD } from './karta.js';
import { skapaUppdrag } from './uppdrag.js';
import { lasNatval, skapaNatspel, natlank, delaLank, NATSTART, NATVERSION } from './nat/natspel.js';
import { skapaEnsam, SCENARIER, SVARIGHET, lasEnsamval, ensamlank, forvalEnsam, sparaSpelval, lasSpelval } from './ensam.js';
import { skapaGruppstrid } from './gruppstrid.js';
import { skapaLastbil, LASTBILSLJUD } from './lastbil.js';
import { skapaKurir, MCLJUD } from './kurir.js';
import { oppnaFonster } from './fonster.js';
import { ledareAvSpelare, sparrar } from './grupp.js';
import { skapaGangnat } from './gangnat.js';
import { skapaDelnat } from './delnat.js';
import { skapaHusvag } from './husvag.js';
import { spelarvapen } from './soldatvapen.js';
import { hojd as markhojd, stegunderlag } from './mark.js';
import { DUELLVAL } from './nat/duell.js';
import { monteraGyrobox } from './delat/gyrobox.js';
import { knack, knackSlapp, sattKnack } from './delat/haptik.js';
import { skapaSpak } from './spak.js';
import { skapaKnappflytt } from './knappflytt.js';
import { skapaGlimt } from './glimt.js';
import { siktZoom, siktAndel } from './sikteniva.js';
import { RACKVIDD } from './lag.js';
import { skapaUtrop, LANGT, hall } from './utrop.js';
import { spanrad, platsord } from './spanare.js';
import { skapaSiffror } from './matchsiffror.js';
import { skapaFallstreck } from './fallstreck.js';
import { hoftglapp, glappTan, HOFT } from './hoftkors.js';
import { SPARLJUS } from './sparljus.js';

const NAT = lasNatval(), VERSION = 'Panorama 12 · ' + (NAT.pa ? NATVERSION : 'provversion 8'), PROV = new URLSearchParams(location.search).has('prov');
const VIND_AV = new URLSearchParams(location.search).get('vind') === 'av';           // bara för jämförelse i prov: då läggs vinden inte in alls (i spelet stängs den av i menyn)
const BILDPACK_AV = new URLSearchParams(location.search).get('bildpack') === 'av';   // bara för jämförelse i prov: bilderna som de är
const SPAR_AV = new URLSearchParams(location.search).get('spar') === 'av';           // bara för jämförelse i prov: inga spår i gräs och mark
const FOTOHIMMEL_VAL = (v => v === 'nej' || v === '0' ? null : v === 'kvall' ? 'kvall' : 'dag')(new URLSearchParams(location.search).get('fotohimmel'));      // fotograferad himmel. ?fotohimmel=nej ger den gamla ritade, =kvall ger eftermiddagen
const HIMMEL_AV = new URLSearchParams(location.search).get('himmel') === 'av';       // bara när himmelsljuset ska räknas om (verktyg/baka_himmel.sh)
// Den som öppnar sidan själv får "Spela ensam" förvalt (forvalEnsam i js/ensam.js). På sidan med egen länk har js/egenlank.js redan ställt om adressen.
if (NAT.pa && NAT.vard) { const till = forvalEnsam(); if (till) { try { history.replaceState(null, '', till); } catch (e) { /* då blir det duellen, som förut */ } } }
const BANA = NAT.pa ? spelbana(lasBana()) : lasBana(), BANINFO = BANOR[BANA], KARTA = BANINFO.filer || BANA, BY = BANA === 'by';      // KARTA: banan vars filer, djur, ljud och himmel används (Vägskälet använder Prickskyttebanans)
// Ensamspel mot datorstyrda soldater (js/ensam.js). Väljs på startsidan eller i adressen. Bara för den som själv öppnat sidan, inte för en inbjuden gäst.
const KANENSAM = !NAT.pa || NAT.vard;      // här går det att spela ensam. På den utlagda sidan är NAT.pa alltid på, även när man spelar ensam: fråga aldrig efter !NAT.pa för det som hör till ensamspelet
let ENSAM = NAT.pa && NAT.vard ? lasEnsamval() : null, ensam = null; if (ENSAM && SCENARIER[ENSAM.scenario].bana !== BANA) ENSAM = null;       // BY: byn, som är byggd i kod. Annars en bana från miljöchatten (banvarld.js)
const $ = id => document.getElementById(id);
lasInstallningar(); if (BANINFO.spel) banvapen(NAT.grupp !== false, NAT.pa && !NAT.vard ? 1 : 0); else if (BANINFO.vapen) lanaVapen(BANINFO.vapen);
// Banor med egna lag bestämmer vapnet: värdens lag bakom murarna (också mot datorn), gästens vid vägskälet, och samma gevär för båda i en mot en.
function banvapen(medLag, lag) { const S = BANINFO.spel, v = ENSAM ? S.lag[0].spelare : medLag ? S.lag[lag].spelare : S.ensamma; lasVapen(v.vapen, { kar98k: 'kikarZoom', g43: 'g43Zoom' }[v.vapen], v.zoom); return v.vapen; }
const kval = { ...(KVALITET[I.kvalitet] || KVALITET.mellan) };
let lage = 'start', redo = false, villStarta = false, t = 0, forraMs = 0, skalning = 1, lada = null, wake = null;
let spar = null, varld, spelare, vapen, granater, fx, marken = null, soldater, scen, P, oversikt, kartlist, siktbild, helsikte = null, vridTot = 0, sving = skapaKastsving(), kastLas = 0, kastTips = 0, svingStor = false, aktivAxel = 'sida', axelT = 0, forraRa = [0, 0], dodT = -1, natspel = null, byggd = false;

const hud = skapaHud({ vid: handling });
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: $('duk'), antialias: kval.namn !== 'lag', stencil: true, powerPreference: 'high-performance', preserveDrawingBuffer: PROV }); }
catch (e) { hud.fel('Den här webbläsaren kan inte visa 3D-grafik (WebGL saknas eller är avstängt).'); throw e; }
let bildpack = BY || BILDPACK_AV ? null : skapaBildpack(THREE, renderer);      // bilderna i telefonens eget format: en fjärdedel av minnet (null om telefonen inte klarar det)
const packvakt = bildpack ? minnesvakt(KARTA + '.pack') : null; if (packvakt && packvakt.steg) bildpack = null;      // dog sidan med packade bilder: tillbaka till de vanliga, som är väl beprövade
const vakt = BY ? null : bildpack ? packvakt : minnesvakt(KARTA);      // dog sidan förra gången medan banan var framme laddas den lättare nu
if (vakt) vakt.framme();                          // tas bort igen när sidan göms, stängs eller laddas om i god ordning
const bildminne = BY ? null : minnesvakt(KARTA + '.bild');      // försvann bilden förut medan spelet syntes laddas banan också lättare. Steget höjs av bildvakten (js/bildvakt.js)
const latt = Math.max(vakt ? vakt.steg : 0, bildminne ? bildminne.steg : 0, packvakt && packvakt.steg ? 1 : 0);      // utan packade bilder tar varje bild fyra gånger så mycket plats: då behövs den lättare laddningen direkt
if (latt >= 1) { kval.banbilder = 0.5; kval.skuggor = Math.min(kval.skuggor, 1024); kval.pixlar = Math.min(kval.pixlar, 1.5e6); } if (latt >= 2) { kval.banfarg = 0.5; kval.pixlar = Math.min(kval.pixlar, 1.1e6); }
// Det senaste felet visas längst ner i menyn, så att en skärmbild räcker för att se vad som hände.
let senasteFel = ''; { const notera = f => { const t = String((f && f.message) || f || ''); if (!/abort|not ?allowed/i.test((f && f.name || '') + t)) senasteFel = t.replace(/#\S+/g, '').slice(0, 90); }; addEventListener('error', e => notera(e.error || e.message)); addEventListener('unhandledrejection', e => notera(e.reason)); }
// Laddar om sidan och minns varför, så att startsidan kan säga det. Banan och rummet står i adressen och följer med.
let omladdning = false, reserv = null, byggfel = false;
function erbjudOm(text) {
  if (!reserv) {
    reserv = document.createElement('button');
    reserv.id = 'bildreserv'; reserv.type = 'button';
    reserv.style.cssText = 'position:fixed;z-index:2147483647;left:5%;top:38%;width:90%;height:auto;min-height:56px;padding:18px;background:#18231f;color:white;font:600 17px/1.4 system-ui;white-space:normal;pointer-events:auto;touch-action:manipulation;border:2px solid white;border-radius:12px';
    reserv.onclick = () => { if (!document.hidden) { if (grafik.saknas && !byggfel && !tappadNu()) grafik.fortsatt(); else laddaOm('bild'); } };
    document.body.appendChild(reserv);
  }
  reserv.textContent = text; reserv.hidden = false;
}
function laddaOm(varfor) {
  if (omladdning || document.hidden) return;
  omladdning = true;
  if (vakt) vakt.borta(true);
  try { sessionStorage.setItem('panorama12:varfor', varfor); } catch (e) { /* utan minne */ }
  // Ett enda navigeringsförsök. Vid utebliven navigering kan även intro och film nå knappen.
  const fel = () => { omladdning = false; erbjudOm('Sidan är kvar. Tryck här för att ladda om igen.'); };
  const id = setTimeout(fel, 7000);
  try { location.reload(); } catch { clearTimeout(id); fel(); }
}
const VARFOR = { bild: 'Telefonen tappade bilden, så spelet laddades om.', bildlatt: 'Telefonen tappade bilden. Nu startar spelet med färre detaljer.', ny: 'Ny version hämtad.' };
const varforText = (() => { const m = hamtaLagring('sessionStorage'); try { const v = m.getItem('panorama12:varfor'); m.removeItem('panorama12:varfor'); return VARFOR[v] || ''; } catch (e) { return ''; } })();
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0; renderer.shadowMap.enabled = !!I.skuggorPa; renderer.shadowMap.type = THREE.PCFShadowMap;
// Tar telefonen tillbaka grafikminnet räknas himlens ljus och gräskartan om så fort grafiken är tillbaka (js/banvarld.js aterskapa). three.js har redan laddat upp resten, för dess egen lyssnare kom först.
// Kommer den inte tillbaka på några sekunder laddas sidan om (js/bildvakt.js). Då fastnar man aldrig i pausrutan.
const tappadNu = () => renderer.getContext().isContextLost();
const grafik = skapaBildvakt({ arTappad: tappadNu, minne: hamtaLagring('sessionStorage'),
  automatisk: () => !natspel && !document.hidden && !omladdning,
  tillbaka: () => { if (!document.hidden && !byggfel && !tappadNu()) $('duk').dispatchEvent(new Event('webglcontextrestored')); },
  laddaOm: ({ lattare }) => { if (lattare && bildminne) bildminne.hoj(); laddaOm(lattare ? 'bildlatt' : 'bild'); },
  ledsen: () => erbjudOm(natspel ? 'Bilden saknas. Tryck här för att ladda om. Ställningen i matchen finns kvar.' : 'Bilden saknas. Stäng andra flikar och tryck här för att ladda om.') });
$('duk').addEventListener('webglcontextlost', e => {
  e.preventDefault(); aterVantar = byggfel = false; grafik.borta(document.hidden);
  if (lage === 'film' && film) film.avbryt(true);
  if (lage === 'spel') oppnaMeny();
});
// Filtrera dubbletter före Three.js vanliga lyssnare. Vänta med världens resurser tills sidan syns.
let aterVantar = false;
$('duk').addEventListener('webglcontextrestored', e => {
  if (!grafik.saknas || tappadNu() || aterVantar) e.stopImmediatePropagation();
}, true);
function aterstallBild() {
  if (document.hidden || !grafik.saknas || tappadNu()) return;
  aterVantar = false;
  try { if (varld && varld.aterskapa) varld.aterskapa(); }
  catch (e) { byggfel = true; console.warn('Bildåterställning', e); erbjudOm('Bilden kunde inte byggas upp. Tryck här för att ladda om.'); return; }
  grafik.har();
  if (grafik.saknas) return;
  byggfel = false; if (reserv) reserv.hidden = true;
  if (hud.menyOppen) $('menyfot').textContent = 'Bilden är tillbaka. Tryck Fortsätt.';
}
$('duk').addEventListener('webglcontextrestored', () => { aterVantar = true; aterstallBild(); });
setInterval(() => grafik.kolla(document.hidden), 500);
// Gemensam färgton för hela bilden (fargton.js). Måste sättas innan något material ritas. I prov kan adressen välja styrka: ...&ton=mycket
const TON = installeraFargton(THREE, new URLSearchParams(location.search).get('ton') || I.fargton);
const kamera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.05, kval.synvidd);
function storlek() { const rm = kartlage && kartlage.ruta(), w = rm ? rm[0] : innerWidth, h = rm ? rm[1] : innerHeight, tak = Math.sqrt(kval.pixlar / Math.max(1, w * h)), dpr = Math.max(0.5, Math.min(devicePixelRatio || 1, tak) * skalning); renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); kamera.aspect = w / h; kamera.updateProjectionMatrix(); }
let kartlage = null;      // kartläget (js/kartlage.js) byggs första gången man öppnar kartan
storlek(); addEventListener('resize', storlek); addEventListener('orientationchange', () => setTimeout(storlek, 250));

// ---------- laddning ----------
let visadAndel = 0;
const laddare = skapaLaddare(THREE, GLTFLoader, () => framsteg(), globalThis.P12PAKET || null);      // P12PAKET finns bara på sidan med egen länk (egenlank.js)
Promise.resolve(globalThis.P12PAKET ? globalThis.P12PAKET.redo : 0).then(() => hud.bilder(laddare.adress)).catch(() => { /* utan paket syns inga vapenbilder */ });
const ljud = skapaLjud(laddare, { bana: KARTA }), R = skapaRorelse(rorelseHandelse), blick = skapaBlick(THREE), safari = skapaTillSafari(); ljud.markAv(stegunderlag);
const intro = skapaIntro({ blick, ljud, harGyro: () => blick.B.gyro, vidStang: (spela) => { if (lage === 'ovning') { lage = 'spel'; forraMs = performance.now(); if (grafik.saknas) oppnaMeny(); return; } if (redo) startaSpel(); else { villStarta = true; lage = 'start'; $('start').hidden = false; $('starta').disabled = true; $('starta').textContent = 'Laddar …'; } } });
// Medan det laddar: en kort order om läget, och sedan ett råd i taget. Övningen med fingret (js/intro.js) kommer första gången man spelar.
const LADDTIPS = ['Normandie, juni 1944. Byn är splittrad mellan oss och dem. Den som syns blir beskjuten.', 'Tryck på kikaren på geväret: siktet fyller skärmen direkt.', 'Buskar och hög säd döljer dig, men de stoppar inga kulor. Bakom sten är du säker.', 'Håll andan i tio sekunder. Liggande eller med stöd står siktet helt stilla.', 'Smyg längs väggen till hörnet. Soldaten stannar själv. Vänd dig lite mot hörnet för att titta runt. Ta upp siktet och luta telefonen för att skjuta.', 'Viner kulorna tätare och starkare? Då har någon hittat dig. Byt plats.', 'Lägg geväret mot en mur eller ett fönster, så skakar det mindre.', 'Ett skott i huvudet räcker. I kroppen krävs fem.'];
{ let i = 0; const el = $('laddtips'), nasta = () => { if (!el || $('start').hidden) return; el.classList.remove('syns'); setTimeout(() => { el.textContent = LADDTIPS[i++ % LADDTIPS.length]; el.classList.add('syns'); }, 350); }; if (el) { el.textContent = LADDTIPS[i++]; el.classList.add('syns'); setInterval(nasta, 5500); } }
function framsteg(text) { const a = redo ? 1 : Math.min(0.97, laddare.andel * 0.92); visadAndel = Math.max(visadAndel, a); $('laddfyll').style.width = Math.round(visadAndel * 100) + '%'; $('laddtext').textContent = redo ? 'Klart' : (text || 'Laddar ' + Math.round(visadAndel * 100) + ' %'); intro.framsteg(visadAndel, redo, text); }
ljud.hamta();
const iGrupp = (sort, fil) => fil && (NAT.pa || !BY) ? laddare[sort](fil) : Promise.resolve(null);      // amerikanerna, soldaternas lätta vapen och byns skyddsplatser: bara där det finns medspelare
const iByn = (sort, fil) => BY ? laddare[sort](fil) : Promise.resolve(null);       // byns egna filer hämtas inte på andra banor
const resurser = Promise.all([iByn('glb', 'modeller/natur.glb'), iByn('json', 'modeller/natur.json'), iByn('glb', 'modeller/sandsackar.glb'), laddare.glb('modeller/garand.glb'), laddare.glb('modeller/soldater_tyska.glb'), laddare.glb('modeller/kar98k.glb'),
  iByn('textur', 'texturer/mark/ang.webp'), iByn('textur', 'texturer/mark/grus.webp'), iByn('textur', 'texturer/mark/forna.webp'), laddare.textur('texturer/fx/fx_atlas.webp'), laddare.glb('modeller/garand.glb'), laddare.glb('modeller/kar98k.glb'), laddare.glb('modeller/kar98k.glb'), laddare.glb('modeller/kar98k.glb'), laddare.glb('modeller/mg42.glb'), laddare.glb('modeller/mg42.glb'), iGrupp('glb', 'modeller/soldater_usa.glb'), iGrupp('glb', 'modeller/soldatvapen.glb'), iGrupp('json', BANINFO.skyddfil), laddare.textur('texturer/marken/skotthal_a_1024.webp'), laddare.json('texturer/marken/skotthal_a.json'), iGrupp('glb', 'modeller/soldatklipp.glb'), iGrupp('glb', 'modeller/klipp_fonster_tysk.glb'), iGrupp('glb', 'modeller/klipp_fonster_usa.glb'), iGrupp('glb', 'modeller/klipp_horn_tysk.glb'), iGrupp('glb', 'modeller/klipp_horn_usa.glb')]);      // garandjarn till nastet: egna exemplar till spelaren, och kulsprutan i nästet. Sist: arket med skottmärken och dess mått
const nyaVapen = hamtaNya(laddare, I.vapen);       // vapenchattens gevär och händer. Bara det valda geväret packas upp
const banfiler = BY ? Promise.resolve(null) : laddaBandata(laddare, BANINFO); banfiler.catch(() => {});      // felet tas om hand i bygg()
// Fåglarna på Fältet (kråka, höna, tupp). Saknas en fil blir det inga fåglar, och spelet går som vanligt.
const fagelfiler = KARTA === 'falt' || KARTA === 'husbro' ? Promise.all(['kraka_a', 'hona_a', 'tupp_a'].map(n => laddare.glb('modeller/faglar/' + n + '.glb').catch(() => null))) : Promise.resolve(null);
const kspfil = (KSPPLATSER[BANA] || []).length && (!NAT.pa || NAT.vard) ? laddare.glb('modeller/ksp_duo.glb').catch(() => null) : Promise.resolve(null);      // kulsprutepaketet i ensamspelet. Saknas filen blir det en vanlig kulspruteskytt
const fallfil = laddare.glb('modeller/soldatfall.glb').catch(() => null);      // de nya fallen (js/fallen.js). Saknas filen faller soldaterna som förut
const sarfil = KANENSAM ? laddare.glb('modeller/sarad.glb').catch(() => null) : Promise.resolve(null);      // den sårade kamraten (js/sarad.js). Saknas filen faller han som förut
const gomfil = KANENSAM ? laddare.glb('modeller/gomrorelser.glb').catch(() => null) : Promise.resolve(null);      // gömläget på håll (js/gomlage.js). Saknas filen gömmer de sig som förut
const natfil = KANENSAM ? laddare.glb('modeller/hjalmnat.glb').catch(() => null) : Promise.resolve(null);      // nätet med löv på hjälmarna (js/hjalm.js). Saknas filen är hjälmarna bara
// Korna eller hästarna på betet (js/betesdjur.js). Deras filer ligger i banans eget paket (BARA_BANAN i verktyg/bygg_lank.mjs), så det måste vara hämtat först. Saknas filen är hagen tom.
const DJURART = HAGAR[KARTA] ? HAGAR[KARTA].art || 'ko' : null, urBanan = fil => laddare.bana(KARTA).then(() => laddare.glb(fil)).catch(() => null), djurfil = DJURART ? urBanan(ARTBILD[DJURART].fil) : Promise.resolve(null);
const harfil = HARPLATSER[KARTA] ? urBanan(HARFIL) : Promise.resolve(null);      // haren som springer undan när någon kommer (js/hare.js)
const oroligfil = HASTPLATS[KARTA] ? urBanan('modeller/hastplats/hast_orolig.glb') : Promise.resolve(null), betesfil = BETESSAKER[KARTA] ? urBanan(sakfil(KARTA)) : Promise.resolve(null);      // vattenhon, saltstenen och komockorna (js/betessaker.js)
const flojelfil = FLOJLAR[KARTA] ? laddare.glb('modeller/vindflojel/vindflojel.glb').catch(() => null) : Promise.resolve(null);      // tuppen på takåsen (js/vindflojel.js). Saknas filen blir det ingen
const grammofonfiler = GRAMMOFONPLATS[KARTA] ? Promise.all(GRAMMOFON.filer.map(f => laddare.glb(f).catch(() => null))) : null;      // grammofonen, bänken och skivlådan
const laddfil = Promise.all([laddare.glb('modeller/klipp_ladda.glb'), laddare.glb('modeller/ladd_garand.glb')]).catch(() => [null, null]);      // omladdningen med hela kroppen. Saknas filerna gäller den uträknade handrörelsen
const kattfil = KATTPLATSER[KARTA] ? laddare.glb('modeller/faglar/katt_a.glb').catch(() => null) : Promise.resolve(null);      // gårdskatten. Saknas filen blir det ingen katt
ljud.extra('vatten_rinner', 'ljud/extra/vatten_rinner.mp3'); if (KATTPLATSER[KARTA]) ljud.extra('katt_mjau', 'modeller/faglar/katt_mjau.mp3'); if (GARDSLJUD[KARTA]) for (const n of GARDSLJUD[KARTA].filer) ljud.extra(n, GARDSLJUD[KARTA].mapp + n + '.mp3'); if (FLOJLAR[KARTA]) for (const n of FLOJEL.ljud) ljud.extra(n, 'modeller/vindflojel/' + n + '.mp3'); if (DJURART) for (const n of DJURLJUD[DJURART].filer) ljud.extra(n, DJURLJUD[DJURART].mapp + n + '.mp3', KARTA); if (KARTA === 'husbro' && KANENSAM) { for (const n of LASTBILSLJUD) ljud.extra('lastbil_' + n, 'banor/husbro/ljud/lastbil_' + n + '.mp3'); for (const n of BOMLJUD) ljud.extra(n, 'banor/husbro/ljud/' + n + '.mp3'); for (const n of MCLJUD) ljud.extra('mc_' + n, 'banor/husbro/ljud/mc_' + n + '.mp3'); for (const n of MURLJUD) ljud.extra('mur_' + n, 'banor/husbro/ljud/mur_' + n + '.mp3'); } if (KANENSAM) { for (const n of SLUTFILER) ljud.extra('slut_' + n, 'modeller/slut/slut_' + n + '.mp3'); for (const n of SARLJUD) ljud.extra('sar_' + n, 'modeller/sarad/sar_' + n + '.mp3'); }
let kspfigur = null, faglar = null, smafaglar = null, gardsljud = null, bisvarm = null, flojlar = null, katt = null, betesdjur = null, harar = null, betessaker = null, lackage = null, glasrutor = null, grammofon = null;
const tva = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

// ---------- uppdragen ----------
let forsenat = [], fjarrT = 9;                        // smällar som kommer lite efter varandra, och tid till nästa ljud från fronten långt bort
const natStart = () => natspel ? { ...natspel.egenStart() } : ({ ...(varld.duell ? varld.duell.start : NATSTART)[NAT.vard ? 'vard' : 'gast'] });
const uppdrag = NAT.pa || !BY ? { text: () => NAT.pa ? 'Nätprov' : BANINFO.titel + ': fri vandring', kvar: () => [], traff() {}, explosion() {}, fallen() {}, nollstall() {} } : skapaUppdrag({ kvarIGrupp: g => soldater.kvar(g), sprang() { for (const [vant, dx, dz] of [[0, 0, 0], [0.22, 1.6, -1], [0.5, -1.8, 0.8], [0.95, 0.5, 1.6]]) forsenat.push({ t: vant, x: varld.forrad.x + dx, z: varld.forrad.z + dz }); varld.forrad.satt(false); },
  besked(text, id, allt) { hud.besked(text, allt ? 8 : 5); ljud.S.ratt(); if (id === 'kulspruta') P.bas = { x: -2.6, z: -6, riktning: 0 }; } });
function smallar(dt) {
  for (const s of forsenat) { s.t -= dt; if (s.t > 0) continue; const pos = new THREE.Vector3(s.x, varld.forrad.y + 0.5, s.z), d = Math.hypot(P.x - s.x, P.z - s.z); fx.granat(pos, 'grus'); ljud.S.explosion(pos, d); spelare.skaka(Math.min(2.4, 14 / (d + 3))); soldater.explosion(pos, 11, { x: P.x, z: P.z }); if (d < 9) spelare.skada(70 * (1 - d / 9), pos); }
  forsenat = forsenat.filter(s => s.t > 0);
  if (P.omrade === 'a' && (fjarrT -= dt) <= 0) { fjarrT = 7 + Math.random() * 16; const a = Math.random() * 6.283; ljud.S.fjarran({ x: P.x + Math.sin(a) * 420, y: 0, z: P.z + Math.cos(a) * 420 }); }
  if (BY && P.omrade === 'a' && !P.bas && P.z < 24) P.bas = { x: -4.2, z: 32, riktning: 0 };        // framme vid byn: börja om härifrån om man blir träffad
}

async function bygg() {
  const [natur, naturIndex, sandsackar, garand, soldat, kar98k, ang, grus, forna, atlas, garandjarn, egenKar, springfield, enfield, mg42, nastet, amerikaner, soldatvapen, byskydd, markbild, markdata, soldatklipp, fonsterTysk, fonsterUsa, hornTysk, hornUsa] = await resurser, bandata = await banfiler;
  if (BY ? !natur || !naturIndex : !bandata) { hud.fel('Banans modeller kunde inte hämtas. Kontrollera nätet och ladda om sidan.'); return; }
  framsteg('Bygger banan …'); await tva();
  varld = BY ? skapaVarld(THREE, renderer, { natur, naturIndex, sandsackar, tex: { ang, grus, forna }, laddaTextur: laddare.laddaTextur }, kval) : await skapaBanvarld(THREE, renderer, { data: bandata, laddare, bildpack, info: BANINFO, himmel: !HIMMEL_AV, fotohimmel: FOTOHIMMEL_VAL, vind: !VIND_AV, spar: !SPAR_AV, vindStyrka: I.vindPa ? I.vindStyrka : 0 }, kval); scen = varld.scen; scen.add(kamera);
  // Horisonten: bakgrundskulissen med ett fast landmärke per bana och flyg långt borta (js/landskap.js, Fredriks leverans Horisont v4). ?miljo=av stänger av, ?miljo=kust|stad|berg|by väljer motiv.
  { const vy = new URLSearchParams(location.search), H = HORISONT[KARTA], val = vy.get('miljo'), typ = ['kust', 'stad', 'berg', 'by'].includes(val) ? val : H && H.typ; if (H && val !== 'av') {
    if (varld.fjarran) { kamera.far = Math.max(kamera.far, varld.fjarran.synvidd); kamera.updateProjectionMatrix(); }
    const riktig = !!varld.fjarran && !val, ra = riktig ? new THREE.DataTexture(new Uint8Array(4), 1, 1) : await laddare.textur('texturer/horisont/' + typ + '.webp'); ra.colorSpace = THREE.SRGBColorSpace; const bild = bildpack && !riktig ? await bildpack.gor(ra) : ra; if (riktig || (bild.image && bild.image.width > 8)) { varld.fond = await skapaLandskap(THREE, scen, KARTA, varld.bana && varld.bana.bana, { bild, typ, hav: mittvinkel(H), sektor: H.sektor, hojd: H.hojd, djup: H.djup, flyg: vy.get('flyg') || 'auto', rok: vy.get('rok') !== '0' && !FJARROK[KARTA] }); varld.fond.visible = !riktig; varld.riktmarken = riktmarkenFor(KARTA, varld.bana && varld.bana.bana); } }
    // rök, eldsken och ljusblixtar långt bort (js/fjarrok.js). ?rok=0 stänger av
    if (FJARROK[KARTA] && vy.get('rok') !== '0' && val !== 'av') { const b = await laddare.textur('texturer/himmel/rokpuff.webp'); if (b.image && b.image.width > 8) varld.fjarrok = skapaFjarrok(THREE, scen, KARTA, varld.bana && varld.bana.bana, { bild: b, solRiktning: varld.himmel && varld.himmel.solRiktning, vidBlixt: q => { if (ljud.S.fjarrblixt) ljud.S.fjarrblixt(q.x, q.z, q.om); } }); } }
  await tva();
  if (varld.vaning) varld.vaning.vid = (typ, q) => ljud.S.dorr({ x: q.x, y: q.y + (q.f ? 0 : 1), z: q.z }, typ === 'oppnar' || typ === 'fonster-oppnas' ? 'oppna' : 'stang');
  spelare = skapaSpelare(THREE, varld.K, R, blick, kamera, spelarHandelse, varld.plats || null); P = spelare.P;
  atlas.colorSpace = THREE.SRGBColorSpace; atlas.flipY = false; fx = skapaEffekter(THREE, scen, kamera, renderer, bildpack ? await bildpack.gor(atlas) : atlas, kval.namn);
  // Skottmärken: sitter på den riktiga ytan, inte på kollisionens låda. På Fältet läses husens och murarnas finaste nivå, i byn allt som är byggt.
  if (markdata && markdata.grupper && markbild.image && markbild.image.width > 8) {
    marken = skapaSkottmarken(THREE, { scen, bild: markbild, data: markdata, max: I.skottmarkenMax, storlek: () => I.skottmarkeStorlek, markbild: await laddare.textur('texturer/marken/markhal_a.webp').catch(() => null), markhojd });
    if (varld.falt && varld.falt.fasta) varld.falt.fasta((m, M) => marken.laggTillMesh(m, M)); else for (const g of Object.values(varld.omr)) marken.samla(g);
    fx.ytan = (material, pos, normal, anflyg) => (bil && bil.nara(pos)) || (kurir && kurir.nara(pos)) ? null : marken.traff(material, pos, normal, anflyg);      // inga skottmärken på lastbilen: den rör sig
  }
  // Glasrutor som går sönder. Banan talar själv om att den har glas ("glasrutor": "<fil>" i banans fil). Husen är massiva för kulor och rutorna sitter en bit in i väggen,
  // så glaset hakar på träffeffekten: en kula som tog i väggen i ett fönster går vidare genom glaset. Då uteblir dammet, märket och ljudet från väggen.
  // Det gäller alla som skjuter (spelaren, datorstyrda soldater och motspelaren), utan ändringar i vapnens och soldaternas kod.
  // Banor utan egen lista: rutorna läses ur husen (js/glasfonster.js), och husets eget fönster syns tills rutan går sönder.
  {
    const egen = !BY && varld.bana && varld.bana.glasrutor, [gl, arkdata, ark] = await Promise.all([egen ? laddare.json(BANINFO.mapp + varld.bana.glasrutor) : { rutor: BY ? rutorUrBy(THREE, varld.glasfonster || []) : varld.falt && varld.falt.fasta ? rutorUrFalt(THREE, varld.falt.fasta) : [] }, laddare.json('texturer/glas/glasruta_a.json'), laddare.textur('texturer/glas/glasruta_a.webp')]);
    if (gl && gl.rutor && gl.rutor.length) {
      glasrutor = skapaGlasspel(THREE, { scen, rutor: gl.rutor, ark: arkdata ? ark : null, arkdata, markhojd, ljud, pa: !!I.glasPa, malade: !egen }); if (varld.vaning) glasrutor.folj(varld.vaning.bagar);
      const traff = fx.traff, lat = ljud.S.traff; let svald = null;
      fx.traff = (material, pos, normal, anflyg) => { svald = null; const g = material !== 'kropp' && anflyg ? glasrutor.kula(pos, anflyg) : null; if (!g) return traff(material, pos, normal, anflyg); if (g !== 'tom') svald = pos.clone(); };
      ljud.S.traff = function (material, pos, ...mer) { const s = svald; svald = null; if (s && pos && s.distanceToSquared(pos) < 0.01) return; return lat.call(this, material, pos, ...mer); };
    }
  }
  // Tunnor som läcker när en kula tar i dem (js/lackage.js). Hakar på träffeffekten efter glaset, så att det gäller alla som skjuter.
  { lackage = skapaLackage(THREE, { scen, K: varld.K, fx, marken, kamera, markhojd, ljud, pa: !!I.lackagePa }); const traff = fx.traff;
    fx.traff = (material, pos, normal, anflyg) => { const yta = traff(material, pos, normal, anflyg); if (material === 'tra' && normal && lackage.tunnor.length) { const s = marken && I.skottmarkenPa ? marken.senaste : null, nara = s && Math.hypot(s.plats[0] - pos.x, s.plats[1] - pos.y, s.plats[2] - pos.z) < 0.6; if (nara) lackage.kula(...s.plats, ...s.normal); else lackage.kula(pos.x, pos.y, pos.z, normal.x, normal.y, normal.z); } return yta; }; }
  siktbild = skapaSiktbild(THREE, { renderer, scen, kamera, fritt: frittForSiktet }); helsikte = skapaHelsikte(THREE, { textur: siktbild.textur });
  // Vapnet som är valt ska ligga här innan spelet börjar. Gick det inte att hämta används den gamla modellen. Har vapnet ingen sådan börjar man med Garanden (valet sparas inte om).
  { const nf = await nyaVapen; if (nf.hamta && !(await nf.hamta(I.vapen)) && !['garand', 'garandjarn', 'kar98k', 'springfield', 'enfield', 'mg42'].includes(I.vapen)) { I.vapen = 'garand'; hud.valtVapen('garand'); } }
  vapen = skapaVapen(THREE, { siktbild, kamera, K: varld.K, spelare, R, blick, modeller: { garand, garandjarn, kar98k: egenKar, springfield, enfield, mg42 }, nya: await nyaVapen, fx, ljud, vid: vapenHandelse });
  granater = skapaGranater(THREE, { scen, kamera, K: varld.K, spelare, R, vapen, fx, ljud, vid: granatHandelse });
  if (!SPAR_AV && varld.bana && varld.bana.bana) { spar = skapaSpar(THREE, { scen, renderer, grans: varld.bana.bana, vind: varld.vind, markhojd, underlag: stegunderlag }); }
  const [laddklipp, laddDelar] = await laddfil; const nyaFall = await fallfil; if (nyaFall && soldatklipp) soldatklipp.animations.push(...nyaFall.animations); const nyaGom = await gomfil; if (nyaGom && soldatklipp) soldatklipp.animations.push(...nyaGom.animations); const nyaSar = await sarfil; if (nyaSar && soldatklipp) soldatklipp.animations.push(...nyaSar.animations); if (laddklipp && soldatklipp) soldatklipp.animations.push(...laddklipp.animations); if (soldatklipp && varld.lastbil && varld.lastbil.klipp && KANENSAM) soldatklipp.animations.push(...varld.lastbil.klipp); if (soldatklipp && varld.motorcykel && varld.motorcykel.klipp && KANENSAM) soldatklipp.animations.push(...varld.motorcykel.klipp); if (soldatklipp && varld.basklipp && KANENSAM) soldatklipp.animations.push(...varld.basklipp.klipp);
  const satKikare = async () => { const g = varld.kikare && await varld.kikare, m = g && g.scene && g.scene.getObjectByProperty('isMesh', true); if (m) { m.castShadow = false; m.position.set(0, 0, 0); m.removeFromParent(); soldater.kikare = m; } };
  soldater = skapaSoldater(THREE, { laddDelar, scen, K: varld.K, spelare, gltf: soldat, gevar: kar98k, kulspruta: nastet, amerikaner, soldatvapen, extraKlipp: soldatklipp, fonsterKlipp: { tysk: fonsterTysk, usa: fonsterUsa }, hornKlipp: { tysk: hornTysk, usa: hornUsa }, fx, ljud, vid: soldatHandelse, fiender: !NAT.pa && BY }); granater.kopplaSoldater(soldater); soldater.sattGranatform(() => granater.form(true)); FINNS_MEDSPELARE = !!(amerikaner && soldatvapen); satKikare(); { const nf = await natfil; if (nf) soldater.hjalmar.nat = nf; } if (varld.basklipp) soldater.lada = varld.basklipp.lada; skyddsplatser = varld.skyddsplatser || byskydd || null;
  film = skapaRepris(THREE, { scen, kamera, renderer, K: varld.K, soldater, fx, ljud, dolj: filmDolj, vidTraff: filmTraff });
  gomkansla = skapaGomkansla({ P, blick, R, gomstallen: (varld.bana || {}).gomstallen || [], lutning: LUTNING, vid: spelarHandelse,
    skymd: g => GOMKANSLA.sidor.filter(a => { const x = g.x + Math.sin(g.ut + a) * GOMKANSLA.sidorAvstand, z = g.z - Math.cos(g.ut + a) * GOMKANSLA.sidorAvstand; return !varld.K.fritt(x, markhojd(x, z) + 1.5, z, g.x, markhojd(g.x, g.z) + OGA[R.S.stallning], g.z, 'sikt'); }).length });       // antalet skymda riktningar, mätt från platsen, inte från var man råkar sitta inom den       // känslan i gömställena: siktet tar emot mot grenarna
  // hörnläget (js/horn.js): stanna före ett hushörn när man smyger längs väggen, och luta sig ut med telefonen
  mursug = skapaMursug({ P, K: varld.K, R, vid: vidMur }); P.lyft = lyft;        // murar och annat tydligt skydd: man stannar tätt intill, och kan titta över genom att lyfta telefonen (js/lyft.js)
  hornlage = skapaHornlage({ P, K: varld.K, R, blick, vid: spelarHandelse, kastar: hornKastar, kropp: st => KROPP[st], siktar: () => vapen.T.sikta && vapen.T.laddar < 0 && vapen.T.kast < 0 && !vapen.T.ner,
    inne: (x, z) => !!(varld.K.vaning && varld.K.vaning.inne(x, P.y, z)) });
  fonster = oppnaFonster(varld.K, (skyddsplatser || {}).platser, { placering: (varld.bana || {}).placering, alla: !!BANINFO.oppnaFonster }); soldater.sattFonster(fonster); soldater.sattHornplatser(hornen());      // hål i husen där fönstren står öppna: blickar och kulor går igenom, och tyskar kan stå där
  { const sm = await varld.smafagel, sp = varld.bana && varld.bana.smafaglar; if (sm && sp) smafaglar = skapaSmafaglar(THREE, { scen, modell: sm, platser: sp, hojd: markhojd, pa: !!I.faglarPa, vid: smafagelHandelse, fro: Math.floor(Date.now() / 864e5) }); }
  { const fm = await fagelfiler; if (fm && fm.every(Boolean)) faglar = skapaFaglar(THREE, { scen, K: varld.K, modeller: { kraka: fm[0], hona: fm[1], tupp: fm[2] }, bana: KARTA, pa: !!I.faglarPa, vid: fagelHandelse, fx });
    const kd = await kspfil; if (kd) kspfigur = skapaKspfigur(THREE, { scen, gltf: kd, hojd: markhojd });
    if (GRAMMOFONPLATS[KARTA]) grammofon = skapaGrammofon(THREE, { scen, K: varld.K, hojd: markhojd, plats: GRAMMOFONPLATS[KARTA], filer: await grammofonfiler });
    const km = await kattfil; if (km) katt = skapaKatt(THREE, { scen, K: varld.K, modell: km, bana: KARTA, pa: !!I.faglarPa, vid: fagelHandelse, fx });
    if (BETESSAKER[KARTA]) betessaker = skapaBetessaker(THREE, { scen, K: varld.K, modell: await betesfil, bana: KARTA, marken });      // före korna: de går runt karet
    const nm = await djurfil; if (nm) betesdjur = skapaBetesdjur(THREE, { scen, K: varld.K, modell: nm, extra: await oroligfil, bana: KARTA, pa: !!I.faglarPa, fx, ljud, underlag: stegunderlag, fro: Math.floor(Date.now() / 6e4) });
    const hm = await harfil; if (hm) harar = skapaHare(THREE, { scen, K: varld.K, hojd: markhojd, modell: hm, platser: HARPLATSER[KARTA], fro: Math.floor(Date.now() / 6e4), pa: !!I.faglarPa });
    bisvarm = skapaBisvarm(THREE, { scen, bana: KARTA, hojd: markhojd }); flojlar = skapaVindflojlar(THREE, { scen, bana: KARTA, glb: await flojelfil, vind: varld.vind, ljud });
    if (GARDSLJUD[KARTA]) gardsljud = skapaGardsljud({ bana: KARTA, ljud, hojd: markhojd, underlag: stegunderlag, ...bytrakten(), fjaderfan: () => I.faglarPa && faglar ? faglar.lista : [] });
    if ((faglar && faglar.antal) || smafaglar || katt || betesdjur || harar || gardsljud) { const skott = ljud.S.skott; ljud.S.skott = function (namn, pos, ...mer) { if (pos) skramDjur(pos.x, pos.z, 'skott'); return skott.call(this, namn, pos, ...mer); }; } }      // andras skott skrämmer också
  byggd = true;                           // härifrån finns världen, spelaren, vapnet och soldaterna: valjDuell får öppna förbindelsen själv
  if (NAT.pa && !ENSAM) oppnaNat();       // duell: inga datorstyrda fiender, motspelaren är en soldat som styrs över nätet
  ljud.vattenbryn(varld.bryn, varld.K.vatten || 0);
  const kart = varld.karta || { vagar: VAGAR, platser: [{ namn: 'Gården', x: GARD.x, z: GARD.z - 14, omrade: 'a' }, { namn: 'Byn', x: 26, z: -4, omrade: 'a' }], omraden: { a: { x0: -KANT, x1: KANT, z0: -KANT, z1: KANT + 4 }, t: TESTBANA } };
  oversikt = skapaOversikt($('karta'), { former: varld.K.former, vagar: kart.vagar, platser: kart.platser, mal: () => uppdrag.kvar(), omraden: kart.omraden, hojd: markhojd, ytor: kart.ytor, placering: kart.placering, riktmarken: varld.riktmarken || [] });
  kartlist = skapaKartlist({ list: $('kartlist'), karta: $('karta'), knappar: $('knapparV'), fler: [$('vapenknapp')], hela: b => oversikt.hela(b) });      // listen under den lilla kartan (js/kartlist.js)
  if (!I.grasPa && varld.gras) varld.gras.mesh.visible = false;
  spelare.tillOmrade('a'); spelare.uppdatera(0.016, 0); vapen.uppdatera(0.016, 0); varld.uppdatera(kamera.position, 0, kamera);
  await tva();
  for (let i = 0; i < 60 && laddare.klara < laddare.totalt; i++) await new Promise(r => setTimeout(r, 100));      // texturer som hämtas under bygget
  if (varld.anslutHimmelsljus && I.himmelsljusPa) varld.anslutHimmelsljus(true);           // sist, när vapen och soldater finns i scenen
  if (bildpack) { framsteg('Packar bilderna …'); await tva(); try { await bildpack.scenen(scen); } catch (e) { console.warn('bildpack', e); } bildpack.stang(); }
  if (varld.forvarm) varld.forvarm(kamera);
  // Soldaternas gångvägar och husens hörn räknas ut här, medan laddningsstapeln syns. Förut stod bilden still en stund när man tryckte Starta.
  if (NAT.pa && FINNS_MEDSPELARE) { framsteg('Förbereder soldaterna …'); await tva(); gang(); hornen().allt(); }
  try { if (varld.gallra) varld.gallra(kamera); renderer.compile(scen, kamera); renderer.render(scen, kamera); if (spar) spar.ritad(); siktbild.rita(new THREE.Vector3(0, 0, -1), 0.1, vapen.rigg); } catch (e) { console.warn(e); }
  redo = true; framsteg(); $('starta').disabled = false; $('starta').textContent = harBorjat ? 'Spela' : startNamn;
  if (laddare.fel.length) console.warn('Saknade filer:', laddare.fel);
  if (villStarta && lage === 'start') startaSpel();
  if (PROV) provkrokar();
  if (PROV && HIMMEL_AV && varld.bakning) window.krigsbana = varld.bakning();
}
bygg().catch(e => { console.error(e); hud.fel('Något gick fel när spelet byggdes: ' + (e && e.message ? e.message : e)); });

// ---------- start: första trycket låser upp ljud och frågar om gyro ----------
let harBorjat = false, gyroSvar = '', vantarVard = false, startNamn = 'Starta';
const sattKantzon = () => document.documentElement.style.setProperty('--kz', I.kantZon + '%'); sattKantzon();
// Texten under startknappen beror på var sidan visas. Det tas reda på direkt, innan man trycker.
blick.lov.forbered().then(async () => {
  const rad = varforText || blick.lov.forhand(); if (!harBorjat && rad) $('startfot').textContent = rad;
  // Inne i Claude-appen: visa vägen till Safari först. Det går att spela ändå, utan gyro.
  if (blick.lov.L.sida === 'vanlig') { safari.satt(NAT.pa ? natlank(NAT, location, !NAT.vard) : location.href); return; }       // i en duell: gästen tar med sig sin inbjudan, värden sidan utan rum
  if (!blick.lov.iApp() || !await safari.hamta() || harBorjat) return;
  startNamn = 'Spela här utan gyro'; $('starta').textContent = startNamn; $('starta').className = 'andra'; $('startsafari').hidden = false;
});
$('startsafari').addEventListener('click', () => { safari.kopiera().then(lage => { $('startfot').textContent = safari.text() + (lage === 'visa' ? ' ' + safari.T.lank : ''); }); });      // kopieringen görs direkt i trycket
// På en Claude-sida väntar Starta en kort stund tills läget är känt. Då ställs rätt fråga redan i första trycket. Efter 2,5 s släpps knappen ändå.
if (globalThis.claude) { const knapp = $('starta'), slapp = () => { if (!harBorjat) knapp.disabled = false; }; knapp.disabled = true; blick.lov.forbered().then(slapp, slapp); setTimeout(slapp, 2500); }
function gaVidare() {
  if (!harSettIntro()) { lage = 'intro'; $('start').hidden = true; intro.oppna(); framsteg(); return; }
  if (redo) startaSpel(); else { villStarta = true; $('starta').disabled = true; $('starta').textContent = 'Laddar …'; }
}
$('starta').addEventListener('click', () => {
  ljud.lasUpp(); ljud.S.knapp();
  if (vantarVard) { vantarVard = false; $('starta').textContent = 'Starta'; return gaVidare(); }       // "Starta utan gyro" medan Claude-sidans fråga väntar på svar
  if (!harBorjat) {
    harBorjat = true; const fragarVard = blick.lov.L.vard === 'prompt', lofte = blick.fragaOmGyro();      // frågan ställs direkt i trycket
    try { const fp = document.featurePolicy, far = !fp || !fp.allowsFeature || fp.allowsFeature('screen-wake-lock'); if (far && navigator.wakeLock) navigator.wakeLock.request('screen').then(w => { wake = w; }).catch(() => {}); } catch (e) { /* inget skärmlås: skärmen kan släckas om man inte rör den */ }
    if (fragarVard) {
      // Claude-sidan frågar först. Svarar man ja laddas sidan om, så spelet väntar med att gå vidare. Knappen går ändå att trycka på.
      vantarVard = true; $('starta').textContent = 'Starta utan gyro'; $('startfot').textContent = 'Svara Tillåt i rutan från Claude. Då laddas sidan om. Tryck sedan Starta igen.';
      lofte.then(kod => {
        if (kod === 'laddar-om') {
          vantarVard = false; $('starta').disabled = true; $('starta').textContent = 'Laddar om sidan …'; $('startfot').textContent = blick.lov.text('laddar-om');
          setTimeout(() => { harBorjat = false; $('starta').disabled = false; $('starta').textContent = 'Starta'; $('startfot').textContent = 'Sidan laddades inte om av sig själv. Ladda om den och tryck Starta.'; }, 13000); return;
        }
        gyroSvar = kod; if (vantarVard) { vantarVard = false; $('starta').textContent = 'Starta'; $('startfot').textContent = blick.lov.text(kod); gyroSvar = ''; } else if (lage === 'spel') gyroBesked();
      });
      return;
    }
    lofte.then(kod => { gyroSvar = kod; if (lage === 'spel') gyroBesked(); });
  }
  gaVidare();
});
function gyroBesked() { if (!gyroSvar) return; if (blick.lov.flodar(1500)) gyroSvar = 'ja'; hud.besked(blick.lov.text(gyroSvar), gyroSvar === 'ja' ? 3 : 6); gyroSvar = ''; }
// ---------- gyrokontroll: visar steg för steg varför gyrot fungerar eller inte ----------
function visaGyro() {
  const lov = blick.lov, pa = lov.flodar(1500), kod = pa ? 'ja' : lov.L.kod === 'ja' ? 'tyst' : lov.L.kod, viaSafari = !pa && lov.iApp() && safari.T.lank;
  hud.gyro({ rad: viaSafari ? safari.text() : lov.rad(kod), rader: lov.rader(), kanTillstand: lov.kanOppnaTillstand(), pa, safari: viaSafari ? { lank: safari.T.lank, visaLank: safari.T.lage !== 'vilar' } : null });
}
setInterval(() => { if (hud.gyroOppen) visaGyro(); }, 500);
// "Gyro av" i spelet: fråga igen. Går det inte öppnas gyrokontrollen, där orsaken står.
function provaGyro() { hud.besked('Provar gyrot …', 2); blick.fragaOmGyro().then(kod => { if (kod === 'ja') { hud.besked(blick.lov.text('ja'), 3); return; } if (lage === 'spel') { oppnaMeny('gyro'); visaGyro(); } }); }
// Duellens förbindelse öppnas när sidan laddas, och stängs om spelaren väljer att spela ensam.
// Samma rum och match ger samma startplatser även efter omladdning vid dygnsskifte.
function duellflockar(match) {
  if (!smafaglar) return;
  if (BANA !== 'husbro') { smafaglar.nollstall(0); return; }
  let grund = 1944;
  for (const c of NAT.rum) grund = (Math.imul(grund, 31) + c.charCodeAt(0)) >>> 0;
  smafaglar.nollstall(match, grund, JSON.stringify([NAT.rum, !!NAT.vard, match]));
}
function oppnaNat() { if (natspel || !NAT.pa) return; P.bas = natStart(); const grupp = FINNS_MEDSPELARE ? { ledare: ledaren(), nat: gang(), hojd: gahojd, platser: skyddsplatser, undvik: oppningar(), hus: husen(), horn: hornen() } : null;
  natspel = skapaNatspel({ grupp, val: NAT, soldater, spelare, R, vapen, granater, K: varld.K, vidLage: natHandelse, vid: duellHandelse, bana: BANA, lag: BANINFO.spel ? BANINFO.spel.lag : null, platser: varld.duell ? varld.duell.platser : undefined, start: varld.duell ? varld.duell.start : undefined });
  if (BANA === 'husbro') duellflockar(natspel.duell.match);
  P.bas = natStart(); natT0 = performance.now(); medVapen(); }
// ---------- ensamspelet ----------
const ensamIgang = () => !!(ENSAM && ensam && ensam.lage().fas !== 'vila');
// Ställningen uppe till höger: fällda i spel för två, fiender som är kvar mot datorn (js/hud.js visar den).
const poangNu = () => { if (natspel) { const p = natspel.duell.poang; return { jag: p.jag, mot: p.mot }; } if (!ensamIgang()) return null; const l = ensam.lage(); return { kvar: l.kvar, antal: l.antal }; };
// Två regissörer: js/ensam.js för uppdragen där man är ensam, och js/gruppstrid.js för dem där man har medspelare. De har samma yta.
const regier = {}, vaxt = [0, 0]; let fiendegranatNr = 0, gomkansla = null, hornlage = null, mursug = null, hornTips = 0, hornEld = 0, gangnat = null, FINNS_MEDSPELARE = false, skyddsplatser = null, fonster = [];
RACKVIDD.k = BANINFO.rackvidd || 1;
const gang = () => { if (!gangnat) { gangnat = skapaGangnat({ K: varld.K, hojd: markhojd, grans: BANINFO.spel ? BANINFO.spel.grans : varld.bana ? varld.bana.bana : BANINFO.omrade, ruta: BANINFO.ruta, iHus: varld.vaning ? varld.vaning.iHus : null }); if (BANINFO.fint) gangnat = skapaDelnat(gangnat, BANINFO.fint.map(r => ({ ...r, nat: skapaGangnat({ K: varld.K, hojd: markhojd, grans: r, ruta: 0.5 }) }))); gangnat.forbered(); } return gangnat; };
const gahojd = (x, z) => varld.vaning ? varld.vaning.bottenhojd(x, z) : markhojd(x, z);
let husdel = null; const husen = () => varld.vaning ? husdel || (husdel = { V: varld.vaning, husvag: skapaHusvag({ V: varld.vaning, K: varld.K, hojd: markhojd }), fonster }) : null;      // hus med våningar: medspelarna följer med in
let hornlista = null; const hornen = () => hornlista || (hornlista = skapaHornplatser({ K: varld.K, hojd: markhojd, inne: varld.vaning ? (x, y, z) => !!varld.vaning.inne(x, y, z) : null, narmast: (x, z, m) => gang().narmast(x, z, m) }));      // husens hörn, där soldaterna lutar sig ut (js/hornplats.js)
const ledaren = () => ledareAvSpelare(P, { siktar: () => vapen.T.ads > 0.5, laddar: () => vapen.T.laddar >= 0 }), oppningar = () => sparrar((((skyddsplatser || {}).oppningar || []).length ? skyddsplatser : varld.bana || {}).oppningar);
// Med tre medspelare i laget bär spelaren ett gevär med kikarsikte: kulsprutan och de vanliga gevären finns hos kamraterna.
const medLag = () => !!(natspel && natspel.egna());
function medVapen() { if (BANINFO.spel) { const id = banvapen(!!(natspel && natspel.grupp && natspel.grupp.pa), natspel ? natspel.mittLag() : 0); if (id !== vapen.id && !egetVapen) valjVapen(id, true); } hud.valtVapen(vapen.id); }      // alla vapen får väljas, också med medspelare (Fredrik 26 december)
function regi() {
  if (!ENSAM) return ensam; const st = varld.duell ? varld.duell.start : NATSTART, slag = SCENARIER[ENSAM.scenario].grupp ? 'grupp' : 'ensam';
  if (!regier[slag]) { const del = { soldater, spelare, nat: gang(), K: varld.K, hojd: gahojd, start: { A: st.vard, B: st.gast }, vid: ensamHandelse };
    regier[slag] = slag === 'ensam' ? skapaEnsam(del) : skapaGruppstrid({ ...del, ledare: ledaren(), platser: skyddsplatser, undvik: oppningar(), fonster, hus: husen(), horn: hornen(), ksp: kspfigur && { figur: kspfigur, platser: KSPPLATSER[BANA] }, lastbil: lastbilen(), kurir: kuriren(), klattrar: soldater.klattrar, granater: soldater.kastar ? { prova: granater.prova, slapp: (p, v, o) => granater.frammande('f' + (++fiendegranatNr), p, v, 0, 0, o) } : null, ljus: solhall() }); }
  if (ensam && ensam !== regier[slag]) ensam.sluta(); return ensam = regier[slag];
}
// Kartläget: när man spelar själv, och i spelet för två med de egna soldaterna. De styrs på den egna telefonen, så inget nytt behöver skickas.
const iDuellen = { egna: () => natspel.egna() || [], kartorder: (s, o) => natspel.grupp.mina.kartorder(s, o), minne: () => natspel.grupp && natspel.grupp.pa ? [...natspel.grupp.mina.G.minne.values()] : [], motsatt: () => natspel.andraStart(), lage: () => ({ fas: natspel.duell.fas === 'slut' ? 'slut' : 'spel', omgang: natspel.duell.match }) };
const kartregi = () => ensamIgang() ? ensam : natspel ? iDuellen : null;
// ---------- fiender på kartan, och byte av soldat ----------
// Uppdragen utan medspelare och duellen utan medspelare har inga lag: där görs målen här.
const malen = new Map(), somMal = s => { let m = malen.get(s); if (!m) malen.set(s, m = malAvSoldat(s, { id: 'f' + s.i })); return m; };
let spanaren = null; const spaning = () => spanaren || (spanaren = skapaSpaning({ lag: soldater.lag, K: varld.K, P, blick, zoom: () => vapen.T.ads > 0.8 && vapen.sikte.zoomId ? I[vapen.sikte.zoomId] : 1,
  fiender: () => { const l = soldater.lag.fiender(0); if (l.length) return l; if (natspel) return natspel.soldat.synlig !== false ? [somMal(natspel.soldat)] : []; return ensamIgang() ? soldater.lista.filter(s => s.ensam && !s.passiv && s.synlig !== false).map(somMal) : []; } }));
const minaNu = () => natspel ? natspel.egna() : ensamIgang() && ensam.egna ? ensam.egna() : null;
// Spelaren tar över kamraten s (js/kroppsbyte.js). mot = { x, y, z } att titta mot. Anropas av kartläget, som också ser till att de andra vet vad de ska göra.
let egetVapen = null, kamratvapenT = 10; addEventListener('pagehide', () => { if (egetVapen) { const v = egetVapen; egetVapen = null; satt('vapen', v); } });       // det egna valet av vapen är det som sparas, inte kamratens
// Kamraternas vapen hämtas en stund in i matchen, så att de är framme när man byter.
async function hamtaKamratvapen(l) { const f = nyaFiler; if (f && f.hamta) for (const id of new Set(l.map(s => vapenHos(s, VAPEN)))) if (!f.iMinnet(id)) await f.hamta(id); }
function bytSoldat(s, mot = null) {
  const grupp = natspel ? natspel.grupp && natspel.grupp.mina : ensam && ensam.hjarna, h = husen(); if (!grupp || lage !== 'spel' && lage !== 'meny') return false; if (P.hallerAndan) andasUt(); handling('eld-avbrot'); sving.avbryt(); hornSlut(); if (hornlage) hornlage.lamna(); if (egetVapen === null) egetVapen = vapen.id;
  const r = bytKropp({ s, P, R, blick, spelare, vapen, soldater, grupp, VAPEN, mot, V: varld.vaning, husvag: h && h.husvag, fonster }); if (!r) return false; vapen.tagVapen(r.till.vapen, r.till.ammo); hud.valtVapen(vapen.id); if (natspel && natspel.grupp) natspel.grupp.bytt(s); vridTot = 0; { const e = $('bytsvep'); e.style.animation = 'none'; void e.offsetWidth; e.style.animation = 'bytsvep 0.45s ease-out forwards'; } knack(18); return true;
}
const klartByte = ({ namn, langt }) => hud.besked(`Du är ${namn}.` + (langt ? ' De andra håller sina platser.' : ''), 3.2);
// Ny match: alla är sig själva igen, med det vapen spelaren hade valt.
function egnaKroppen() { if (spanaren) spanaren.nollstall(); bytfraga.nollstall(); if (egetVapen && egetVapen !== vapen.id) bytTill(egetVapen); egetVapen = null; kamratvapenT = t + 8; }
// Det lilla märket uppe till höger: en kamrat ser en fiende. Ett tryck byter till kamraten, annars försvinner det av sig själv (Fredrik 30 december). Det visas inte mitt i spelarens egen strid, och aldrig två gånger för samma fiende.
const BYTFRAGA = { visas: 7, paus: 6, lugn: 3, sparr: 0.45 };   // sparr: så länge svarar märket inte, om det dyker upp just där fingret är på väg ner
const bytfraga = (() => {
  let nu = null, tid = 0, paus = 4; const el = () => $('bytruta');
  function stang() { if (!nu) return; nu = null; el().hidden = true; paus = BYTFRAGA.paus; }
  function visa(q) { nu = q; q.e.fragad = true; tid = BYTFRAGA.visas; $('bytnamn').textContent = q.s.namn; el().setAttribute('aria-label', `${q.s.namn} ser en fiende. Tryck för att byta till ${q.s.namn}.`); el().hidden = false; }
  const klick = (id, f) => $(id).addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); if (nu && tid < BYTFRAGA.visas - BYTFRAGA.sparr) f(nu); });
  klick('bytruta', q => { const m = q.e.mal; stang(); kartan().bytTill(q.s, m && m.lever ? { x: m.x, y: m.y + m.oga * 0.7, z: m.z } : { x: q.e.x, y: markhojd(q.e.x, q.e.z) + 1, z: q.e.z }); });
  return { get nu() { return nu; }, nollstall() { stang(); paus = 4; }, uppdatera(dt) {
    if (nu) { tid -= dt; if (tid <= 0 || !P.lever || !kanByta(nu.s) || !nu.e.mal.lever || nu.e.t > 3 || nu.e.jag) stang(); return; }
    if ((paus -= dt) > 0 || !P.lever || lage !== 'spel' || P.helsikte || vapen.T.sedanSkott < BYTFRAGA.lugn || P.tid - P.senastTraff < BYTFRAGA.lugn || !minaNu() || (natspel && natspel.duell.fas !== 'spel') || (kartlage && kartlage.upptagen)) return; const q = spaning().tips(kanByta); if (q) visa(q); } };
})();
function kartan() {
  if (!kartlage) { const k = varld.karta || {}; kartlage = skapaKartlage({ K: varld.K, hojd: markhojd, kart: { vagar: k.vagar || VAGAR, platser: k.platser || [], omraden: k.omraden, ytor: k.ytor, placering: k.placering }, spelare, blick, R, vapen, soldater, kamera, renderer, varld, hus: husen, oppnaFonster: id => { if (varld.vaning) varld.vaning.oppna(id, true); }, regi: kartregi, spaning, byt: bytSoldat, klartByte, handling, storlek, knack, fakta: id => FAKTA[id],
    nollstallGyro: () => { if (!blick.B.gyro) return provaGyro(); blick.nolla(); if (hornlage) hornlage.nolla(); } }); }
  return kartlage;
}
function oppnaKartlage() { kartan().oppna(); }
let slutT = null;
// Alla som kan lämna spår: spelaren själv och alla soldater på banan (js/spar.js)
const sparJag = { id: 'jag', x: 0, z: 0, stallning: 'sta', lever: true, tysk: false, inne: false }, sparIHus = (x, y, z) => !!(varld.vaning && varld.K.vaning && varld.K.vaning.inne(x, y, z));
// Endast synkrona lån. Mottagare får inte spara arbetslistor eller arbetsobjekt.
// Separata listor eftersom spår, dörrar och karta filtrerar på olika villkor.
const sparRad = [sparJag], sparPool = [], dorrRad = [], kartRad = [];
function dorrfolk() {
  let n = 1; dorrRad[0] = P;
  for (let i = 0, l = soldater.lista; i < l.length; i++) {
    if (!(i in l)) continue;
    const s = l[i]; if (s.lever && !s.passiv) dorrRad[n++] = s;
  }
  dorrRad.length = n; return dorrRad;
}
function kartfolk(mina) {
  let n = 0;
  if (mina) for (let i = 0; i < mina.length; i++) {
    if (i in mina && mina[i].lever) kartRad[n++] = mina[i];
  }
  kartRad.length = n; return mina ? kartRad : undefined;
}
function sparfolk() {
  sparJag.x = P.x; sparJag.z = P.z; sparJag.stallning = R.S.stallning; sparJag.lever = P.lever; sparJag.inne = sparIHus(P.x, P.y, P.z); let n = 1;
  for (let i = 0, l = soldater.lista; i < l.length; i++) {
    const s = l[i]; if (!s.lever || s.omrade !== 'a' || s.synlig === false) continue;
    const p = sparPool[n] || (sparPool[n] = {});
    p.id = s; p.x = s.x; p.z = s.z; p.stallning = s.stallning;
    p.lever = true; p.tysk = s.sida === 1; p.inne = sparIHus(s.x, s.y, s.z);
    sparRad[n++] = p;
  }
  sparRad.length = n; return sparRad;
}
function nyOmgang() {
  const E = regi(); if (!E || !ENSAM) return; clearTimeout(slutT); slappSlutet(); visaSlut(null); P.bas = E.startplats(ENSAM.scenario); if (spar) spar.nollstall(); if (marken) marken.rensa(); if (glasrutor) glasrutor.nollstall(); if (lackage) lackage.nollstall(); bytBana(P.omrade); dodT = -1;
  egnaKroppen(); utrop.nollstall(); if (varld.vagbom) { Object.assign(varld.vagbom, { bil: () => (kurir && kurir.vidBommen()) || (bil && bil.T), ljud }); varld.vagbom.nollstall(); } if (gardsljud) gardsljud.nollstall(); if (smafaglar) smafaglar.nollstall(Math.floor(Math.random() * 1e6)); if (!E.starta(ENSAM.scenario, ENSAM.niva)) return; siffror.nollstall(); streckVantar.length = 0; fallstreck.nollstall(); const L = E.lage(); hud.besked(`${L.titel}, ${L.nivanamn.toLowerCase()}. ${L.mal}`, 6);
}
// Lastbilen med förstärkning (js/lastbil.js). Bara i ensamspelet, och bara där banan har modellen och en väg för den.
let bil = null; function lastbilen() {
  const g = varld.lastbil && ENSAM && SCENARIER[ENSAM.scenario].grupper.find(q => q.lastbil), v = g && varld.karta && varld.karta.ytor && (varld.karta.ytor.korvagar || {})[g.lastbil.vag]; if (bil || !v) return bil;
  return bil = skapaLastbil(THREE, { grupp: varld.omr.a, nivaer: varld.lastbil, vag: v, stopp: g.lastbil.stopp, K: varld.K, nat: () => gangnat, hojd: markhojd, fx, ljud, egna: () => soldater.lag.egna(0), vid: bilHandelse });
}
function bilHandelse(typ, T) {
  if (typ === 'forare') { utrop.handelse('bilforare'); hud.besked('Föraren är träffad. Lastbilen rullar ut ur vägen.', 2.8); } else if (typ === 'dack') { utrop.handelse('bildack'); hud.besked('Träff i däcket. Lastbilen tappar fart.', 2.6); } else if (typ === 'motor') { utrop.handelse('bilmotor'); hud.besked('Motorn är träffad. Lastbilen stannar.', 2.6); }
  else if (typ === 'sabbad') hud.besked('Lastbilen går inte att köra längre.', 2.8);
  else if (typ === 'krock') { const p = new THREE.Vector3(T.x, T.y + 0.8, T.z); fx.traff('tra', p, new THREE.Vector3(0, 1, 0)); ljud.S.traff('metall', p); } else if (typ === 'hoppar' && T.orsak !== 'framme') utrop.handelse('hoppar');
}
// Kuriren på motorcykel (js/kurir.js): också bara i ensamspelet på Huset vid bron.
let kurir = null; function kuriren() {
  const u = ENSAM && SCENARIER[ENSAM.scenario].kurir, vagar = varld.karta && varld.karta.ytor && varld.karta.ytor.korvagar || {}; if (kurir || !u || !varld.motorcykel || !vagar[u.vag]) return kurir;
  return kurir = skapaKurir(THREE, { grupp: varld.omr.a, nivaer: varld.motorcykel, vag: vagar[u.vag], hem: u.hem, bilvag: vagar.lastbil, spelare, K: varld.K, nat: () => gangnat, hojd: markhojd, fx, ljud, egna: () => soldater.lag.egna(0), vid: kurirHandelse });
}
function kurirHandelse(typ, T) {
  if (typ === 'ut') { const E = regi(); if (E && E.L && E.ut) E.ut(T); } else if (typ === 'krossad') { T.falldAv = 'jag'; T.halsa = 0; soldater.fall(T, { x: P.x, z: P.z }, 'kropp'); } else if (typ === 'syns') { utrop.handelse('mc'); hud.besked('En kurir på motorcykel kör mot basen. Stoppa honom!', 4.5); }
  else if (typ === 'forare') hud.besked('Föraren är träffad. Motorcykeln viker av vägen.', 2.6); else if (typ === 'motor') hud.besked('Motorn är träffad. Motorcykeln stannar.', 2.6); else if (typ === 'dack') hud.besked('Träff i däcket. Motorcykeln tappar fart.', 2.6);
  else if (typ === 'springer') { utrop.handelse('kurirspringer'); hud.besked('Kuriren springer mot basen!', 2.8); } else if (typ === 'stoppad') hud.besked('Kuriren är stoppad. Förstärkningen dröjer.', 3.4); else if (typ === 'framme') hud.besked('Kuriren kom fram. Förstärkningen är på väg.', 3.4);
}
let bilT = [0, 0]; function bilSteg(dt) {      // kamraterna hör den först, och ropar när den syns från dem
  bil.steg(dt); if (bil.T.fas !== 'kor') { bilT = [0, 0]; return; } if ((bilT[0] += dt) > 5 && !(bilT[1] & 1)) { bilT[1] |= 1; utrop.handelse('motorljud'); }
  if (!(bilT[1] & 2) && Math.floor(bilT[0] * 3) !== Math.floor((bilT[0] - dt) * 3) && varld.K.fritt(P.x, P.y + 1.6, P.z, bil.T.x, bil.T.y + 3.05, bil.T.z, 'sikt')) { bilT[1] |= 2; utrop.handelse('lastbil'); }
}
function ensamHandelse(typ, d) {
  if (typ === 'fallen') { siffror.fallen(d); if (d.soldat && d.av === 'jag' && !d.soldat.streckad) strecka({ del: '', langd: d.langd, slag: d.utom ? 'kurir' : 'soldat' }); if (d.soldat) d.soldat.streckad = false; const vem = d.av && d.av !== 'jag' ? 'En kamrat fällde en' : d.langd > LANGT ? `Fälld på ${Math.round(d.langd)} meter` : 'Fälld'; if (d.utom) hud.besked(d.av === 'jag' && d.langd > LANGT ? `Kuriren fälld på ${Math.round(d.langd)} meter.` : 'Kuriren är fälld.', 2.2); else if (d.kvar > 0) hud.besked(d.kvar === 1 ? `${vem}. En kvar.` : `${vem}. ${d.kvar} kvar.`, 2.2); }
  else if (typ === 'kamrat') { const k = (minaNu() || []).find(s => s.nr === d.nr), vem = k && k.namn; hud.besked(d.hant === 'fallen' && k && k.falldAv === 'jag' ? `Du sköt ${vem || 'en kamrat'}. Han är på din sida.` : d.hant === 'tillbaka' ? `${vem || 'Din kamrat'} är tillbaka.` : `${vem || 'En kamrat'} är nere.`, 2); }
  else if (typ === 'sarljud') ljud.S.sarad(d.vad, d.pos);
  else if (typ === 'sarad') { const heter = nr => ((minaNu() || []).find(s => s.nr === nr) || {}).namn || 'En kamrat'; if (d.hant === 'hjalper') hud.besked(`${heter(d.nr)} är sårad. ${heter(d.av)} springer dit.`, 3); else if (d.hant === 'tillbaka') hud.besked(`${heter(d.nr)} är med igen.`, 2); }
  else if (typ === 'forstarkning') hud.besked('Fler tyskar är på väg.', 2.6);
  else if (typ === 'lastbil') hud.besked('En lastbil med fler tyskar är på väg.', 3);
  else if (typ === 'letar') hud.besked('De sista är inringade på kartan.', 3);
  else if (typ === 'spanare') { const sc = ensam.L.scenario || {}; utrop.handelse('spanare', { vem: d.s.namn, rad: v => spanrad(d.n, platsord(sc.spana, d.x, d.y, d.z, stegunderlag(d.x, d.z)), hall(v.x, v.z, d.x, d.z, v.yaw), Math.hypot(d.x - v.x, d.z - v.z)) }); }
  else if (typ === 'bas') utrop.handelse(d.vad);      // något hände uppe i basen: en kamrat berättar det (js/utrop.js)
  else if (typ === 'rop' && !ROP.pa) return;      // ropen är tysta. Ser en kamrat fienden syns det på kartan och i rutan (bytfraga)
  else if (typ === 'rop') { const p = new THREE.Vector3(d.s.x, d.s.y + 1.5, d.s.z); if (d.s.sida) ljud.S.fienderop('ab'[(d.s.i || 0) % 2], d.vad, p); else ljud.S.rop('abc'[d.s.nr || 0], d.vad, p); }
  else if (typ === 'borjar') ljud.S.borjar();
  else if (typ === 'vunnet' || typ === 'forlorat') { clearTimeout(slutT); if (typ === 'vunnet' && (!PROV || SLUTPROV) && borjaSlutet(d)) return; if (typ === 'vunnet') ljud.S.vinst(); slutT = setTimeout(() => visaEnsamSlut(d), typ === 'vunnet' ? 1300 : 900); if (PROV) visaEnsamSlut(d); }
}
// Kamraternas utrop: korta rader om sådant de själva ser. Bara där uppdraget har platser att namnge.
const utrop = skapaUtrop({ visa: (text, tid) => hud.besked(text, tid) });
function utropSteg(dt) {
  const sc = ensam.L && ensam.L.scenario; if (!sc || !sc.utrop || ensam.L.fas !== 'spel' || !P.lever) return;
  utrop.uppdatera(dt, { platser: sc.utrop, sedda: ensam.minne(), kamrater: ensam.egna(), x: P.x, z: P.z, yaw: blick.B.yaw, iVete: (x, z) => stegunderlag(x, z) === 'vete', ledigt: hud.ledigt, spelar: lage === 'spel', lugn: ensam.L.skott > 0 });
}
// Strecken uppe till höger (js/fallstreck.js). Spelas kulan i repris kommer strecket när den slår in i filmen.
const fallstreck = skapaFallstreck($('streck'), { ljud: huvud => { ljud.S.falld(huvud); knack(VIB.traff); } }), streckVantar = []; let hoftG = HOFT.sta, kamratT = 0;
function strecka(d) { if (filmKo || lage === 'film') streckVantar.push(d); else fallstreck.fallen(d); }
const spelaStreck = () => { for (const d of streckVantar.splice(0)) fallstreck.fallen(d); };
const egenKamrat = s => !!s && !!s.ilag && s.sida === 0;
const siffror = skapaSiffror({ bana: () => (ensam && ensam.L && ensam.L.scenario && ensam.L.scenario.bana) || 'by' });      // fällda, längsta skottet och rekordet, till rutan efter omgången
function visaEnsamSlut(d) {
  if (!ENSAM || !ensam || ensam.lage().fas !== 'slut') return; const el = $('duellslut'), m = Math.floor(d.tid / 60), s = String(Math.floor(d.tid % 60)).padStart(2, '0');
  el.hidden = false; el.classList.add('ensam'); $('duellrubrik').textContent = d.slut === 'vunnet' ? 'Uppdraget klart' : 'Du blev fälld';
  $('nymatch').hidden = false; $('duelltext').textContent = `${d.titel}, ${d.nivanamn.toLowerCase()}: ${d.fallna} av ${d.antal} fällda${d.gavUpp ? ', den siste gav upp,' : ''} på ${m}:${s}`; $('duellsiffror').textContent = siffror.text(); $('nymatch').textContent = 'Ny omgång';
}
// En granat som kan skada spelaren visas i bilden, med en pil åt rätt håll (hud.granatnara). På kartan pekar pilen åt rätt håll på kartan.
const GRANATNARA = { marginal: 1, egenEfter: 0.5 };      // m utanför den farliga radien, och s innan en egen kastad granat räknas
let narGranat = null, kontaktT = -99;
function granatNara() {
  let b = null, bd = I.granatRadie + GRANATNARA.marginal; if (P.lever) for (const g of granater.lista) { if (g.vanta > 0 || (!g.frammande && g.t < GRANATNARA.egenEfter)) continue; const a = Math.hypot(g.p.x - P.x, g.p.z - P.z, (g.p.y - P.y) * 0.8); if (a < bd) { bd = a; b = g; } }
  if (b && b !== narGranat) knack(26); narGranat = b; if (!b) return hud.granatnara(null);
  const v = Math.atan2(b.p.x - P.x, -(b.p.z - P.z)) - (kartlage && kartlage.oppen ? 0 : blick.B.yaw); hud.granatnara({ vinkel: ((v * 180 / Math.PI) % 360 + 540) % 360 - 180, avstand: bd });
}
const kanAngra = () => !!(kartlage && !kartlage.oppen && kartlage.kanAngra);      // Ångra överst till vänster: det senaste på kartan
// En granat som ligger stilla (eller nästan) nära marken: soldaterna runt omkring ser den och kastar sig undan.
function granatvarning() { const E = natspel || ensam; if (E.granat) for (const g of granater.lista) if (!g.varnat && g.t > 0.4 && (g.vila || (g.v.length() < 4 && g.p.y - markhojd(g.p.x, g.p.z) < 0.5))) { g.varnat = true; E.granat(g.p, (g.fiende ? g.stubin : I.granatStubin) - g.t); } }
// Medspelarnas märken i bilden: ett litet märke över huvudet, så att man ser vilka som är ens egna. Inte medan man siktar.
const kamP = new THREE.Vector3(), HUVUD = { sta: 2.05, kna: 1.5, ligg: 0.75 };
const markRad = [], markPool = [];
function kamratmarken() {
  const l = natspel ? natspel.egna() : ensamIgang() && ensam.egna ? ensam.egna() : null; if (!l) { if (harMarken) { harMarken = false; markRad.length = 0; hud.kamratmarken(markRad); } return; } harMarken = true;
  markRad.length = l.length;
  for (let i = 0; i < l.length; i++) {
    if (!(i in l)) { delete markRad[i]; continue; }
    const s = l[i]; markRad[i] = null;
    if (!s.lever || s.synlig === false || vapen.T.ads > 0.4) continue;
    kamP.set(s.x, s.y + HUVUD[s.stallning], s.z);
    if (kamP.distanceTo(kamera.position) > 90) continue;
    kamP.project(kamera);
    if (kamP.z > 1 || Math.abs(kamP.x) > 0.97 || Math.abs(kamP.y) > 0.86) continue;
    const p = markPool[i] || (markPool[i] = {});
    p.x = (kamP.x + 1) / 2 * innerWidth; p.y = (1 - kamP.y) / 2 * innerHeight;
    markRad[i] = p;
  }
  hud.kamratmarken(markRad);
}
let harMarken = false, harVisat = false;
function startaSpel() {
  $('start').hidden = true; intro.stang(); hud.visa(true); kartlist.mat(); lage = 'spel'; forraMs = performance.now(); villStarta = false;
  if (!lada) { lada = monteraGyrobox({ spel: 'panorama12', axlar: [{ id: 'sida', funktion: 'Sikta i sidled', axel: 'vridning' }, { id: 'hojd', funktion: 'Sikta i höjdled', axel: 'lutning' }], standard: { sida: { spann: 90 }, hojd: { spann: 60 } },
      funktion: id => blick.B.gyro ? (id === 'sida' ? 'Sikta i sidled' : 'Sikta i höjdled') : 'Gyro av', aktiv: () => aktivAxel, nollText: 'Nollställ gyro', kalibrera: () => { if (!blick.B.gyro) return provaGyro(); blick.nolla(); if (hornlage) hornlage.nolla(); hud.besked('Nollställt: så här håller du rakt fram.', 2); }, las: id => id === 'sida' ? blick.raSida() : blick.raHojd(), tillampa: () => {} }); blick.kopplaLada(lada); }
  if (ENSAM && !ensamIgang()) { harVisat = true; nyOmgang(); }
  if (!harVisat) { harVisat = true; hud.besked(NAT.pa ? `Motspelaren börjar ${BANINFO.motsatt}.` : BY ? 'Tre uppdrag: kulsprutan, ammunitionen och gården. Gula rutor på kartan visar vägen.' : BANINFO.titel + ': gå runt och se dig om. Här finns inga fiender än.', 7);
    if (varld.riktmarken) setTimeout(() => hud.besked(HORISONT[KARTA].ledtrad, 6), 7400);      // var huvudmärket i horisonten ligger
    if (latt) setTimeout(() => hud.besked('Spelet startar med färre detaljer efter förra avbrottet.', 6), 14000); }
  gyroBesked(); hud.visaKanter(); ljud.paus(false); if (grafik.saknas) oppnaMeny();      // bilden försvann medan banan laddades
}

// ---------- händelser ----------
function handling(vad, data) {
  if (vad === 'meny') return oppnaMeny();
  if (vad.startsWith('meny:')) return menyval(vad.slice(5));
  if (vad === 'installning') return tillampaInstallningar(data);
  if (lage !== 'spel' || !redo) return;
  switch (vad) {
    case 'eld-ner': if (vapen.granatVald()) return granatHall(); ljud.S.avtryckare(); vapen.T.eldNere = true; return handling('eld');
    case 'eld-upp': vapen.T.eldNere = false; if (!vapen.D.auto) knackSlapp(); if (vapen.T.hallerIn) granatSlapp(!!data); break;
    case 'eld-avbrot': vapen.T.eldNere = false; vapen.T.hallerIn = false; sving.avbryt(); hornSlut(); break;
    case 'eld': if (vapen.skjut(soldater, varld.mal)) { if (hornlage) hornlage.sank(); } else if (vapen.T.varfor === 'springer') hud.besked('Sakta ner för att skjuta.', 1.6); else if (vapen.T.varfor === 'tomt' && vapen.T.klamrar <= 0) hud.besked('Slut på ammunition.', 2); else if (vapen.vantarPaSmall()) hud.besked('Vapnet tas upp när granaten har exploderat.', 1.8); break;
    case 'stopp': if (kartlage) kartlage.iKikare('stopp'); R.stanna(); break;
    case 'gyro-prova': provaGyro(); break;
    case 'sikta': if (vapen.vantarPaSmall()) { hud.besked('Vapnet tas upp när granaten har exploderat.', 1.8); break; } vapen.T.kanter = skarmkanter(); vapen.siktaPa(); break;      // med kikarsikte: rakt in i kikaren
    case 'ladda': if (!vapen.ladda() && vapen.T.skott >= vapen.D.magasin) hud.besked('Vapnet är redan laddat.', 1.4); break;
    case 'sta': case 'kna': case 'ligg': spelare.stallning(vad); break;
    case 'resa': knack(6); if (resTips++ < 3) hud.besked('Dra uppåt: titta över kanten. Längre: skjutläge. Neråt: göm dig.', 3); break;
    case 'stallning': if (!(kartlage && kartlage.iKikare(vad, data))) spelare.stallning(data); break; case 'fart': if (!(kartlage && kartlage.iKikare(vad, data))) R.valjVaxel(data); break;                 // ställningsknapparna (js/stallknappar.js)
    case 'upp': spelare.upp(); break;
    case 'ner': spelare.ner(); break;
    case 'granat': if (vapen.granatVald()) { granatAngra(); break; } if (!valjGranat()) break; if (iHornet()) { if (hornKastTips[iHornet().sida < 0 ? 'v' : 'h']++ < 3) hud.besked(hornKastText(), 5); break; } if (kastTips++ < 3) hud.besked(blick.B.gyro ? 'Håll in. Svinga bakåt och framåt. Släpp.' : 'Håll in granaten och sikta. Släpp för att kasta.', 4.5); break;
    case 'granat-ner': if (valjGranat()) granatHall(); break;                 // tangenten G: välj och håll i ett
    case 'granat-upp': if (vapen.T.hallerIn) granatSlapp(false); break;
    // Ett tryck: håll andan tills luften är slut. Ett tryck till: andas ut. Håller man kvar fingret andas man ut när man släpper.
    case 'andas': { if (data) { if (P.hallerAndan) { andasUt(); break; } spelare.hallAndan(true); andasT = nuS(); if (!P.hallerAndan) hud.besked('Hämta andan först.', 1.4); } else if (P.hallerAndan && nuS() - andasT > 0.6) andasUt(); break; }
    case 'zoom': { let n = 0; for (let i = 0; i < Math.abs(data); i++) if (vapen.zooma(Math.sign(data))) n++; if (n) { ljud.S.rattklick(); knack(5); } break; }
    case 'gor': if (handlingar.tryck()) hud.handling(handlingar.uppdatera(0, true)); break;
    case 'vapenval': oppnaMeny('vapen'); break;
    case 'karta-angra': if (kanAngra()) { const svar = kartlage.angra(); if (svar) hud.besked(svar, 2); knack(6); } break;
    case 'karta': if (kartregi() && P.omrade === 'a') { ljud.S.karta(true); oppnaKartlage(); } else ljud.S.karta(oversikt.vaxla()); break;
  }
}
// ---------- handgranat med telefonen ----------
// Välj granat: skjutknappen blir en granat och bilden slutar följa telefonen i höjdled. Håll in, sving bakåt och framåt, släpp.
function valjGranat() { if (vapen.borjaKast()) { vapen.T.medTelefon = blick.B.gyro; return true; } hud.besked(vapen.T.granater <= 0 ? 'Inga granater kvar.' : 'Vänta tills händerna är fria.', 1.6); return false; }
let glimt = null, resTips = 0;
// Vid en mur: man stannar av sig själv (js/mursug.js). På huk följer huvudet telefonen upp och ner (js/lyft.js), och dras den tydligt ner när man siktar tas vapnet ner.
let murTips = 0, lyftTips = 0, lyftLyss = false; const lyft = skapaLyft({ vid(typ) {
  if (typ === 'ner') { if (vapen.T.sikta) vapen.siktaPa(false); knack(10); return; }
  if (typ === 'borjar' && lage === 'spel' && lyftTips < 3) { lyftTips++; hud.besked('Lyft telefonen rakt upp för att titta över. Sänk den för att gömma dig.', 3.4); }
} });
function vidMur() { knack(8); if (R.S.stallning === 'sta' && murTips < 3 && I.lyftPa && lyft.finns) { murTips++; hud.besked('Här är skydd. Huka dig och lyft telefonen för att titta över.', 3); } }
function granatHall() { if (!vapen.T.hallerIn) ljud.S.granatsprint(); vapen.T.hallerIn = true; vapen.T.medTelefon = blick.B.gyro; const h = iHornet(); if (blick.B.gyro && h) { hornSving = true; hornkast.start(); blick.foljVridning(h.sida, (fram, runt, t) => { const k = hornkast.matning(fram, runt, t); if (k) hornKastat(k); }); } else if (blick.B.gyro) sving.start(blick.luta, performance.now() / 1000); knack(10); }
function granatAngra() { vapen.avbrytKast(); sving.avbryt(); hornSlut(); kastLas = Math.min(kastLas, 0.01); hud.besked('Vapnet igen.', 1.2); }
function granatSlapp(utanfor) {
  const T = vapen.T; T.hallerIn = false;
  if (!T.medTelefon) { if (utanfor) granatAngra(); else vapen.slappKast(); return; }
  if (hornSving) { const k = hornkast.slapp(); if (k) hornKastat(k); else { hornSlut(); hud.besked(hornKastText(), 4); } return; }
  const k = sving.slapp(performance.now() / 1000); if (!k.ok) { hud.besked('Svinga telefonen bakåt och framåt. Släpp sedan.', 3); return; }
  T.kastData = k; vapen.slappKast(); knack(25); hud.besked(`Kast: ${Math.round(k.kraft * 100)} % kraft, ${Math.round(k.hojdvinkel)}° ${k.hojdvinkel >= 0 ? 'uppåt' : 'neråt'}`, 2.6);
}
blick.vidLutning((v, s) => sving.matning(v, s));
// I hörnläget kastas granaten med en hand runt hushörnet (js/hornkast.js): håll in, och vrid telefonen så att det övre hörnet går framåt och runt.
// Kastet går av sig självt när telefonen har kommit förbi 5 grader och bromsar in. Man behöver inte släppa knappen.
const hornkast = skapaHornkast(), hornUt = {}; let hornSving = false, hornKastTips = { h: 0, v: 0 };       // tipset visas tre gånger för varje sida, eftersom det är olika hörn på telefonen
function iHornet() { const h = spelare && spelare.P.horn; return h && h.aktiv ? h : null; }
function hornKastText() { const h = iHornet(), at = h && h.sida < 0 ? 'vänstra' : 'högra'; return blick.B.gyro ? `Håll in. Vrid telefonens övre ${at} hörn framåt och runt.` : 'Håll in granaten. Släpp för att kasta runt hörnet.'; }
function hornSlut() { hornSving = false; hornkast.avbryt(); blick.foljVridning(0); }
function hornKastat(k) { hornSlut(); const T = vapen.T; if (!vapen.granatVald()) return; T.hallerIn = false; T.kastData = { horn: true, langd: k.langd, fart: k.fart, bak: k.bak }; vapen.slappKast(); knack(25); hud.besked(`Kast runt hörnet: cirka ${Math.round(k.langd)} meter in`, 2.6); }
function hornKastar() { const T = vapen.T; return T.kast < 0 || T.kastFas > 2 ? 0 : T.hallerIn || T.kastFas === 1 || (T.kastFas === 2 && T.kast < 0.3) ? 2 : T.kastFas === 0 ? 1 : 0; }
const HORNSVING = 10;              // så många grader telefonen ska ha vridits runt hörnet innan bilden hålls still i sidled
function granatSteg(dt) {        // i höjdled står bilden still medan granaten är vald och en kort stund efter kastet, så att den inte far upp i himlen när telefonen svingas
  const T = vapen.T, vald = vapen.granatVald(), hn = iHornet(); if (hornSving && !hn) { hornSlut(); if (T.hallerIn) sving.start(blick.luta, performance.now() / 1000); }      // man gick från hörnet medan man höll in: vanligt kast
  { const A = T.hornArm, mitt = hornSving ? (hornkast.nu[0] + hornkast.nu[1]) / 2 : 0, pa = hn && hornKastar() > 1, m = (tid, mal, nu) => nu + (mal - nu) * (1 - Math.exp(-dt / tid)); if (T.kast < 0 || T.kastFas > 2) A.vanster = false; else if (T.kastFas === 0) A.vanster = !!hn && hn.sida < 0;      // vid ett hörn till vänster kastar vänster hand
    if (hn) { A.sida = hn.sida; A.ligg = R.S.stallning === 'ligg'; if (vald || T.kastFas === 1) A.mal = hornbana(hn, P.y, R.S.stallning, 4, hornUt).p; } A.k = m(0.09, pa ? 1 : 0, A.k); A.runt = m(0.05, pa && T.kastFas > 0 ? 1 : hornSving ? Math.max(0, Math.min(1, mitt / 9)) : 0, A.runt); A.bak = hornSving ? Math.max(0, Math.min(1, -mitt / 40)) : 0; }
  T.arm += ((hornSving ? T.hornArm.bak : T.hallerIn && sving.pa ? Math.max(0, Math.min(1, sving.ut / 55)) : vald && T.hallerIn ? 0.6 : 0) - T.arm) * (1 - Math.exp(-dt / 0.05));
  svingStor = vald ? T.hallerIn && hornSving && (svingStor || Math.hypot(hornkast.nu[0], hornkast.nu[1]) > HORNSVING) : svingStor && kastLas > 0;      // i sidled följer bilden alltid med (Fredrik 27 december), utom medan man vrider telefonen för att kasta runt ett hörn: där är vridningen själva kastet
  if (vald) kastLas = 0.7; else if (kastLas > 0) kastLas -= dt; blick.las(kastLas > 0, svingStor);
}
let andasT = 0; function andasUt() { if (!P.hallerAndan) return; spelare.hallAndan(false); }      // inget ljud från andningen (Fredrik 28 december)
function rorelseHandelse(typ, S) {
  if (lage !== 'spel') return; if (typ === 'utan-ork') { hud.besked('Du orkar inte springa än.', 1.6); knack(6); return; } if (typ === 'framat' && S.vaxel === 4) ljud.S.sprint(); if (typ === 'stanna' || typ === 'backa' || typ === 'framat' || typ === 'sakta' || typ === 'sidled' || typ === 'fart' || typ === 'drag') knack(6);
  if (typ === 'vrid-start') vridTot = 0;
  if (typ === 'vrid') { const ny = Math.max(-VRID_MAX, Math.min(VRID_MAX, vridTot + vridning(S.vridDx, S.vridFart, innerWidth, innerHeight, S.v))); blick.vrid((ny - vridTot) * Math.PI / 180, -S.vridDy / innerHeight * I.lutGrader * Math.PI / 180); if (ny !== vridTot || S.vridDy) P.fingerT = 0.45; vridTot = ny; }
}
// Platsens klang: två gånger i sekunden känns det efter med strålar åt åtta håll och uppåt, och träden runt om räknas. Banan kan också ha
// egna zoner: varld.bana.rum = [{ namn: 'kyrka', x0, x1, z0, z1 }]. Samma svar två gånger i rad krävs, så att klangen inte fladdrar i en gathörna.
const RUMRANG = ['falt', 'skog', 'gata', 'ruin', 'hus', 'lada', 'kyrka', 'bunker']; let rumT = 0, rumForra = '', stammar = null, stamK = null;
function rumsprov(dt) {
  if ((rumT -= dt) > 0) return; rumT = 0.5; const K = varld.K, y = P.y + P.oga; if (stamK !== K) { stamK = K; stammar = K.former.filter(f => f.typ === 'cyl' && f.material === 'tra' && f.y1 - f.y0 > 2.5 && /tr[aä]d/.test(f.namn || '')); }
  const s = (dx, dy, dz, l) => { const h = K.strale(P.x, y, P.z, dx, dy, dz, l, 'kula'); return h ? h.t : Infinity; }, r = Array.from({ length: 8 }, (_, i) => s(Math.sin(i * Math.PI / 4), 0, -Math.cos(i * Math.PI / 4), 10)), upp = s(0, 1, 0, 7), n = stammar.reduce((a, f) => a + (Math.hypot(f.x - P.x, f.z - P.z) < 12 ? 1 : 0), 0);
  const z = (varld.bana && varld.bana.rum || []).find(q => P.x > q.x0 && P.x < q.x1 && P.z > q.z0 && P.z < q.z1), svar = [0, 1].map(k => platsAv({ upp, vanster: r[6 + k], hoger: r[2 + k], fram: r[k], bak: r[4 + k], stammar: n, zon: z ? z.namn : '' })).sort((a, b) => RUMRANG.indexOf(b) - RUMRANG.indexOf(a))[0];
  if (svar === rumForra) ljud.rum(svar); rumForra = svar;
}
// Kamraterna hörs: deras steg som en slinga från gruppens mitt, utrustningen ibland när de springer, och alla som kastar sig ner i närheten.
let kamT = 0, skramT = 3; const liggT = new WeakMap(), mitten = new THREE.Vector3();
function kamratljud(dt, mina) {
  if ((kamT -= dt) > 0) return; kamT = 0.15; const g = (mina || []).filter(s => s.lever && s.synlig !== false && s.fart > 0.7 && s.stallning !== 'ligg');
  if (g.length) { mitten.set(0, 0, 0); let f = 0; for (const s of g) { mitten.x += s.x / g.length; mitten.y += s.y / g.length; mitten.z += s.z / g.length; f = Math.max(f, s.fart); } ljud.kompissteg(g.length, stegunderlag(mitten.x, mitten.z), mitten, Math.min(1, 0.35 + f * 0.2)); if (f > 2.4 && (skramT -= 0.15) <= 0) { skramT = 4 + Math.random() * 4; ljud.S.kompisSkrammel(mitten.clone()); } } else ljud.kompissteg(0);
  for (const s of soldater.lista) { if (s.omrade !== P.omrade) continue; const l = s.lever && s.stallning === 'ligg'; if (l && liggT.get(s) === false && s.synlig !== false && Math.hypot(s.x - P.x, s.z - P.z) < 25) ljud.S.kastarSig(stegunderlag(s.x, s.z), new THREE.Vector3(s.x, s.y, s.z)); liggT.set(s, l || !s.lever); }
}
// I skogen: spelaren knäcker en kvist ibland, och en fiende som kommer nära gör det också. Då hinner man höra honom.
const mPlask = new THREE.Vector3(), UPPAT = new THREE.Vector3(0, 1, 0); let kvist = MIX.kvistSteg[1], kvistF = MIX.kvistFiende.minst;
let veteT = 0;
function fiendekvist(dt) {
  // Vetet prasslar när en fiende går i det.
  if ((veteT -= dt) <= 0) { const q = VETESTEG, n = soldater.lista.find(s => s.sida === 1 && s.lever && s.synlig !== false && s.fart > 0.6 && s.omrade === P.omrade && Math.hypot(s.x - P.x, s.z - P.z) < q.inom && stegunderlag(s.x, s.z) === 'vete'); veteT = n ? q.takt / Math.max(0.7, Math.min(2, n.fart / 1.3)) : 0.4; if (n) ljud.S.vetesteg({ x: n.x, y: n.y, z: n.z }); }
  if ((kvistF -= dt) > 0) return; const q = MIX.kvistFiende, n = soldater.lista.find(s => s.sida === 1 && s.lever && s.synlig !== false && s.fart > 0.8 && s.omrade === P.omrade && Math.hypot(s.x - P.x, s.z - P.z) < q.inom && stegunderlag(s.x, s.z) === 'lov');
  if (!n) { kvistF = 0.5; return; } kvistF = q.minst + Math.random() * q.minst; ljud.S.kvist(new THREE.Vector3(n.x, n.y, n.z), q.volym);
}
const EGNA_STEG = 0.45;      // hur starkt man hör sina egna steg och sin egen utrustning (1 = som till och med 4f)
function spelarHandelse(typ, d) {
  if (typ === 'gom-prassel') { ljud.S.kvist(null, 0.35 + 0.5 * d); ljud.S.tyg(0.5); knack(5); return; }       // pipan tar i en gren i gömstället (js/gomkansla.js)
  if (typ === 'gom-in') { ljud.S.tyg(0.8); return; } if (typ === 'gom-ut') return;
  if (typ === 'horn-in') { ljud.S.tyg(0.6); knack(8); if (hornTips++ < 3) hud.besked((d.sida > 0 ? 'Vänd åt höger: titta.' : 'Vänd åt vänster: titta.') + (blick.B.gyro ? ' Sikta och luta: skjut.' : ''), 4.5); return; }      // js/horn.js
  if (typ === 'horn-ut') return;
  if (typ === 'stod-landar') { ljud.S.vilar(d); knack(8); return; }       // vapnet läggs på en mur eller en kant (js/stod.js)
  if (typ === 'steg') { if (d.inne) d.underlag = d.inne; if (d.underlag === 'vatten') { mPlask.set(P.x + P.fram.x * 0.45, P.y + P.djup, P.z + P.fram.z * 0.45); fx.traff('vatten', mPlask, UPPAT); } if (d.stallning === 'ligg') ljud.S.kryp(d.underlag, EGNA_STEG * (0.6 + d.fart * 6)); else { ljud.S.steg(d.underlag, EGNA_STEG * (d.sprint ? 1.25 : d.stallning === 'kna' ? 0.55 : 0.5 + Math.min(0.5, d.fart * 0.25)), d.sprint); if (d.underlag === 'lov' && d.stallning === 'sta' && d.fart > 1 && --kvist <= 0) { kvist = MIX.kvistSteg[0] + Math.floor(Math.random() * (MIX.kvistSteg[1] - MIX.kvistSteg[0])); ljud.S.kvist(); } if (d.sprint && --skrammel <= 0) { skrammel = MIX.skrammelSteg[0] + Math.floor(Math.random() * (MIX.skrammelSteg[1] - MIX.skrammelSteg[0] + 1)); ljud.S.utrustning(EGNA_STEG); } } }
  else if (typ === 'stallning') { ljud.S.tyg(); if (d === 'ligg') { ljud.S.laggerSig(stegunderlag(P.x, P.z)); ljud.S.utrustning(1.3); } }
  else if (typ === 'for-djupt') hud.besked('Här är vattnet för djupt för att ligga ner.', 2);
  else if (typ === 'for-lagt') { hud.besked('Här är för lågt i tak för att resa sig.', 2); ljud.S.hjalm(); }
  else if (typ === 'ork-slut') { hud.besked('Orken är slut. Du går tills du har hämtat andan.', 3); ljud.S.slut(); knack(18); }
  else if (typ === 'ork-ater') hud.besked('Du orkar springa igen.', 1.6);
  else if (typ === 'traffad') { hud.skada(0.85); ljud.S.skadad(); knack(VIB.traffad); }
  else if (typ === 'dod') { if (natspel || ensamIgang()) return; dodT = 3.2; hud.besked('Du blev träffad. Du börjar om strax …', 3); }       // i en duell sköter duellens regler omstarten
}
// Skottet gick mot någon som nyss har börjat om. Det sägs, annars ser det ut som en träff som inte räknas.
let skyddsbeskedT = -9e9; function skyddsbesked(d) { const nu = performance.now(); if (!d.slut || nu - skyddsbeskedT < 3500 || !skyddadPaVagen(soldater.lista, d.mynning, d.slut, P.omrade)) return; skyddsbeskedT = nu; hud.besked('Skyddad en liten stund: har nyss börjat om.', 1.8); }
function vapenHandelse(typ, d) {
  if (typ === 'sparrad' && d === 'hörnet') { if (hornlage && hornlage.sank()) hornEld = 0.9; else hud.besked('Sikta och luta dig ut runt hörnet för att skjuta.', 2.2); return; }       // utan lutning sänks vapnet och skottet går rakt fram
  if (typ === 'sparrad') { hud.besked('Vapnet tar i ' + (d || 'ett hinder') + '. Backa lite.', 1.8); ljud.S.stoter(d === 'träet' || d === 'häcken' ? 'tra' : 'sten'); }
  else if (typ === 'mal') hud.malTraff(d);
  else if (typ === 'plat') hud.besked('Träff på stålplattan, ' + d.avstand + ' m.', 2);
  else if (typ === 'laddar') knack(VIB.laddar); else if (typ === 'laddat') knack(VIB.laddat);
  else if (typ === 'skott') { if (d.hel) helsikte.skott(d.styrka); const mal = d.traff && d.traff.typ === 'soldat' ? d.traff.soldat : null, egen = egenKamrat(mal); if (ensamIgang()) siffror.skott(egen ? null : d.traff);
    function markera(traff) {
      knack(traff ? VIB.traff : skottvib(vapen.id, vapen.D));
      if (!traff) return; if (egen) { hud.traff('kamrat', d.hel); hud.besked(`Du träffade ${mal.namn || 'en kamrat'}! Han är på din sida.`, 2.6); return; }
      hud.traff(d.traff.soldat.lever === false ? 'falld' : d.traff.del === 'huvud' ? 'huvud' : 'traff', d.hel);
      if (d.hel && ensamIgang() && d.traff.soldat.lever) hud.besked('Skadad. Ett skott till.', 1.8);
    }
    if (!natspel) markera(d.traff && d.traff.typ === 'soldat');
    if (vapen.D.auto && (sparN[0] = (sparN[0] + 1) % SPARLJUS.var) === 1) fx.sparljus(d.mynning, d.riktning, d.langd, { sida: 0, traff: d.traff && d.traff.nx !== undefined ? d.traff : null }); traffaDjur(d.slut); skramDjur(P.x, P.z, 'skott'); if (d.traff && d.slut) skramDjur(d.slut.x, d.slut.z, 'traff'); soldater.hordSkott(P.x, P.z); if (ensamIgang()) ensam.hordSkott(d.traff); if (bil) bil.skott(d); if (kurir) kurir.skott(d); if (d.traff && d.traff.form) uppdrag.traff(d.traff.form.namn);
    // Visa bara en träff som nätkoden tar emot för sändning.
    if (natspel) { const raknad = natspel.skott(d); markera(raknad); if (!raknad) skyddsbesked(d); } else if (ensamIgang() && !egen) { ensamFilm(d); if (mal && mal.lever === false) { mal.streckad = true; strecka({ del: d.traff.del, langd: d.traff.t, slag: mal.utom ? 'kurir' : 'soldat' }); } } }
}
function granatHandelse(typ, d) {
  if (typ === 'kastad') { if (natspel) natspel.granatKastad(d, I.granatStubin); return; }
  if (typ !== 'explosion') return; { const v = P.omrade && smallvib(d.avstand); if (v) knack(v); } for (const D of [faglar, katt, betesdjur, harar]) if (D) D.sprang(d.pos.x, d.pos.z); skramDjur(d.pos.x, d.pos.z, 'granat'); if (glasrutor) glasrutor.explosion(d.pos); if (natspel && !d.frammande) natspel.granatSmall(d.id, d.pos); if (P.omrade === 'a') uppdrag.explosion(d.pos.x, d.pos.z); if (d.avstand < 14) hud.blixt(Math.min(0.75, 5 / (d.avstand + 3)));
  if (d.skyddad) hud.besked('Skyddet höll: du klarade dig.', 2.4); if (d.fallna) hud.besked(d.fallna === 1 ? 'Granaten slog ut en fiende.' : `Granaten slog ut ${d.fallna} fiender.`, 2.6);
}
// Fåglarna har inget eget ljud här. Finns ljud.S.faglarLyfter (den kommer med ljudpaketet) spelas den när en flock lyfter.
const djurO = new THREE.Vector3(), djurD = new THREE.Vector3();
// Det gårdsljuden behöver veta om trakten: husen, kyrktornet på horisonten och hur hårt det blåser på en plats.
function bytrakten() {
  const b = varld.bana, v = varld.vind, hus = b && b.placering ? b.placering.filter(p => /stenhus|gard_inne/.test(p.modell)).map(p => ({ x: p.x, y: p.y || 0, z: p.z, v: (p.vridGrader || 0) * Math.PI / 180, b: 5.2 * (p.skalaX || 1), d: 3.2 * (p.skalaZ || 1) })) : [];
  if (BANA === 'husbro') hus.push({ x: -43.25, y: 7.1, z: 181.84, v: 2.240641830203, b: 4.5, d: 3.1 });
  const torn = BANA === 'husbro' ? { x: 338, z: 196 } : riktmarkenFor(KARTA, b && b.bana).find(m => m.sort === (KARTA === 'byn' ? 'torn' : 'kyrka')) || null;
  return { hus, tornet: torn, vindby: (x, z) => v && v.U ? vindVag(x, z, v.U.value.x, 1, v.riktning)[2] : 1 };
}
function skramDjur(x, z, sort) { for (const D of [faglar, smafaglar, katt, betesdjur, harar, gardsljud]) if (D) D.small(x, z, sort); }
// Det egna skottet mot djuren: rakt från ögat till där kulan tog slut (kulans fall på vägen är bara någon centimeter). Kulan fortsätter förbi, så märket bakom blir kvar.
function traffaDjur(slut) { if (!slut) return; kamera.getWorldPosition(djurO); djurD.copy(slut).sub(djurO); const l = djurD.length(); if (l < 0.05) return; djurD.multiplyScalar(1 / l); let b = null; for (const D of [faglar, katt, betesdjur, harar]) { const h = D && D.strale(djurO, djurD, b ? b.h.t : l + 0.1); if (h) b = { D, h }; } if (b) b.D.traffad(b.h.djur, djurD.x, djurD.z, b.h); }
// En flock småfåglar lyfter (js/smafaglar.js): soldaterna på andra sidan tittar ditåt, och i ensamspelet säger en kamrat till om det syns härifrån. Även en flock som lyfter av sig själv.
function smafagelHandelse(typ, d) {
  ljud.S.faglarLyfter(d, 2); const o = d.orsak, vem = o && o.sort === 'steg' ? o.vem : null, sida = vem === 'jag' ? 0 : vem ? vem.sida ?? 1 : -1; if (soldater && soldater.lag && sida >= 0) soldater.lag.uppmarksam(1 - sida, d.x, d.z);
  if (ENSAM && sida !== 0 && (!o || vem) && Math.hypot(d.x - P.x, d.z - P.z) < 150 && varld.K.fritt(P.x, P.y + 1.6, P.z, d.x, d.y + 4, d.z, 'sikt')) utrop.handelse('faglar', { x: d.x, z: d.z });
}
function fagelHandelse(typ, d) { if (typ === 'jamar' && ljud.S.katt) ljud.S.katt(d); if (typ === 'lyfter' && ljud.S.faglarLyfter) ljud.S.faglarLyfter(d, d.antal); if (typ === 'kackel' && gardsljud) gardsljud.larm(d); }
function soldatHandelse(typ, d) {
  if (typ === 'fallen' && !d.reprisLjud) { uppdrag.fallen(d.def.grupp); if (lage === 'film' ? !(natspel && d === natspel.soldat) : d.omrade === P.omrade) fallljud.push(d); return; }      // ljudet spelas sist i bildrutan, eller när kulan slår in i filmen
  if (typ === 'fallen') { if (d.omrade === P.omrade) { ljud.S.faller({ x: d.x, y: (d.y ?? 0) + 1, z: d.z }); if (d.duns) ljud.S.duns(d.duns.vad, d.golv != null ? 'tra' : stegunderlag(d.x, d.z), { x: d.x, y: (d.y ?? 0) + 0.3, z: d.z }, d.duns.om); } }
  else if (typ === 'nara') { ljud.S.vissla(d, d.avst); if (d.avst < 1.2) knack(VIB.nara); }
  else if (typ === 'fonsterupp') { if (varld.vaning && varld.vaning.oppna(d.id, true) && natspel) natspel.fonster([[d.id, 1]]); }      // en soldat skjuter upp fönstret framför sig
  else if (typ === 'egetskott' && natspel) natspel.egetSkott(d);
}
function oppnaMeny(del) { if (lage !== 'spel') return; lage = 'meny'; vapen.T.hallerIn = vapen.T.eldNere = false; sving.avbryt(); stallknappar.stang(); spak.slapp(); R.stanna();
  if (document.hidden || grafik.saknas) {      // appen byttes: fingrarnas slut kommer aldrig, så allt som hålls in släpps här
    for (const id of pekare.keys()) R.avbryt(id);
    pekare.clear(); nere.clear(); R.slappSida(); hornSlut(); andasUt();
  }
  hud.oppnaMeny({ del: typeof del === 'string' ? del : 'huvud', omrade: P.omrade, fot: grafik.saknas ? BILDTEXT : VERSION + (laddare.fel.length ? ' · ' + laddare.fel.length + ' filer saknas' : '') + (flyt.matt() ? ' · ' + flyt.text(skalning, grafik.ater) : '') + (latt ? ' · färre detaljer ' + latt : '') + (bildpack || BY ? '' : ' · opackade bilder') + (grafik.tappad ? ' · bilden borta ' + grafik.tappad + (grafik.tappad === 1 ? ' gång' : ' gånger') : '') + (senasteFel ? ' · fel: ' + senasteFel : '') }); ljud.meny(true); if (!document.hidden) ljud.S.knapp(); }
const BILDTEXT = 'Bilden försvann. Den kommer strax tillbaka.';
function stangMeny() {
  if (natspel && grafik.saknas && tappadNu()) {
    erbjudOm('Vänta på bilden, eller tryck här för att ladda om. Ställningen i matchen finns kvar.'); return;
  }
  if (!grafik.fortsatt()) { hud.oppnaMeny({ del: 'huvud', omrade: P.omrade, fot: BILDTEXT }); return; }      // telefonen har tagit grafikminnet. Efter en kort väntan laddas sidan om
  hud.stangMeny(); kartlist.mat(); lage = 'spel'; forraMs = performance.now(); ljud.meny(false); }
function menyval(g) {
  ljud.S.knapp(g === 'fortsatt' ? 'knapp_tillbaka' : g.startsWith('vapen:') ? 'val_vapen' : 'knapp');
  if (g === 'fortsatt') return stangMeny();
  if (g === 'nyversion') { $('menyfot').textContent = 'Hämtar …'; laddaOm('ny'); return; }
  if (g === 'styr') { for (const v of ['svep', 'spak']) document.querySelector(`[data-g="styr:${v}"]`).setAttribute('aria-pressed', String((v === 'spak') === !!I.spakPa)); $('vibval').checked = !!I.vibrationPa; return; }
  if (g.startsWith('styr:')) { satt('spakPa', g === 'styr:spak'); tillampaInstallningar('spakPa'); return menyval('styr'); }
  if (g === 'vibprov') { const gick = I.vibrationPa && knack(40); $('vibsvar').textContent = !I.vibrationPa ? 'Vibrationen är avstängd.' : gick ? 'Kände du en vibration? Om du inte kände något kan stödet saknas.' : 'Den här telefonen eller webbläsaren kan inte vibrera.'; return; }
  if (g === 'flytta') { hud.stangMeny(); knappflytt.oppna(); return; }
  if (g === 'gyro') return visaGyro();
  if (g === 'musik') { musik.visa(); return; } if (g.startsWith('musik:')) { musik.val(g.slice(6)); return; }
  if (g === 'gyrokansla') { stangMeny(); const c = document.querySelector('.gyrobox-chip'); if (c && c.getAttribute('aria-expanded') !== 'true') c.click(); return; }
  if (g === 'gyroprova') { const l = blick.fragaOmGyro(); visaGyro(); l.then(visaGyro); return; }                 // anropas i själva trycket
  if (g === 'tillsafari') { safari.kopiera().then(visaGyro); return; }                                                  // anropas i själva trycket
  if (g === 'gyrotillstand') { blick.lov.oppnaTillstand().then(() => blick.lov.lasVard()).then(visaGyro); return; }
  if (g.startsWith('vapen:')) { if (!vapenLast()) valtSjalv(); valjVapen(g.slice(6)).then(gick => { if (gick && lage === 'meny' && hud.vapenOppen) stangMeny(); }); return; }       // menyn stängs när vapnet är här
  if (g === 'bana') { const ny = P.omrade === 't' ? 'a' : 't'; bytBana(ny); stangMeny(); hud.besked(ny === 't' ? 'Testbanan: mur, hus, backe, träd och mål på 25–300 m.' : 'Saint-Aubin: tre uppdrag. De gula rutorna på kartan visar vägen.', 4); return; }
  if (g === 'bjudin') { bjudIn(); stangMeny(); return; }
  if (g === 'nat') { $('natsvar').textContent = ''; $('natrapporttext').hidden = true; natUtanfor(); return; }
  if (g === 'natigen') return natIgen();
  if (g === 'natrapport') return natRapport();                                                                          // anropas i själva trycket                                                               // anropas i själva trycket
  if (g === 'avsluta') { $('avslutaText').textContent = natspel ? (NAT.vard ? 'Motspelaren får veta att du har avslutat. Sedan väljer du bana, och samma länk fungerar igen.' : 'Motspelaren får veta att du har avslutat. Vill du spela igen öppnar du länken du fick.') : 'Omgången sparas inte. Sedan väljer du bana och uppdrag.'; return; }
  if (g === 'avslutaja') return avslutaSpelet();
  if (g === 'om') { if (natspel) natspel.nyMatch(); else if (ENSAM) nyOmgang(); else borjaOm(); stangMeny(); return; }
  if (g === 'ovning') { hud.stangMeny(); lage = 'ovning'; ljud.meny(false); intro.oppna({ ovning: true }); intro.framsteg(1, true); }
}
// ---------- duell: två spelare ----------
// Säger till i spelet bara när motspelaren kommer och går. Vad nätet håller på med däremellan står i nätraden och i menyn under Nätet.
let natVar = false, natT0 = performance.now();
function natHandelse(l) { const ar = l.lage === 'ansluten'; if (ar !== natVar && lage === 'spel' && !(natspel && natspel.avslutad)) hud.besked(ar ? 'Motspelaren är här.' : 'Kontakten bröts. Spelet försöker ansluta igen.', 4); natVar = ar; natUtanfor(); }
// Startsidan och menyns del Nätet: läget i en mening, ett råd om det krånglar, och knapparna Försök igen och Kopiera felrapport.
function natUtanfor() {
  if (!natspel) return; const satt = (el, text) => { if (el.textContent !== text) el.textContent = text; };
  const rad = natspel.ansluten ? 'Motspelaren är ansluten.' : natspel.rad.split('\n')[0], rad2 = natspel.hjalp(), trassel = !natspel.ansluten && (!!rad2 || natspel.vag.lage.lage === 'fel' || (!NAT.vard && performance.now() - natT0 > 12000));
  satt($('natstatus'), rad); satt($('nathjalp'), rad2); $('nathjalp').hidden = !rad2; $('natknappar').hidden = !trassel;
  if (hud.natOppen) { satt($('natlage'), rad); satt($('natrad2'), rad2); satt($('natdetalj'), natspel.ansluten ? natspel.rad : ''); }
}
function natIgen() { natT0 = performance.now(); natspel.forsokIgen(); natSvar('Försöker igen …'); natUtanfor(); }
function natSvar(text) { $('natsvar').textContent = text; if (lage !== 'meny') $('natinfo').textContent = text; }
// Kopierar felrapporten. Anropas direkt i trycket. Går det inte visas texten så att den kan markeras och kopieras för hand.
function natRapport() {
  const text = natspel.felrapport(), iMeny = lage === 'meny', rad = 'Det gick inte att kopiera här. Håll fingret på texten nedanför, välj Markera allt och sedan Kopiera.';
  const visa = () => { if (iMeny) { const t = $('natrapporttext'); t.value = text; t.hidden = false; $('natsvar').textContent = rad; } else { const el = $('natinfo'); el.textContent = rad + '\n\n' + text; el.classList.add('rapport'); } };
  try { navigator.clipboard.writeText(text).then(() => natSvar('Felrapporten är kopierad. Klistra in den i chatten med Claude.'), visa); } catch (e) { visa(); }
}
function bjudIn() {
  delaLank(natlank(NAT, location, true, BANA)).then(svar => { const rad = svar === 'delad' ? 'Länken öppnar spelet. Dela den bara med motspelaren.' : svar === 'kopierad' ? 'Länken är kopierad. Klistra in den i ett meddelande till motspelaren.' : svar === 'visa' ? 'Det gick inte att kopiera länken här. Öppna sidan i Safari och försök igen.' : '';
    if (!rad) return; if (lage === 'spel') hud.besked(rad, 6); else $('natinfo').textContent = rad; });
}
// Det som händer i duellen (js/nat/duell.js bestämmer, js/nat/natspel.js skickar hit).
let sistaDel = '';      // var min senaste kula tog i motspelaren eller i någon av hens soldater
const DELNAMN = { huvud: 'Träff i huvudet.', kropp: 'Träff i kroppen.', ben: 'Träff i benet.', arm: 'Träff i armen.' };
// Byter bana: samma sida och samma rum, med banans namn efter # i adressen. Sidan laddas om.
function gaTillBana(namn) {
  if (!BANOR[namn] || namn === BANA) return; const till = banlank(namn), samma = till.split('#')[0] === location.href.split('#')[0];
  location.replace(till); if (samma) setTimeout(() => location.reload(), 60);
}
// Avslutar spelet och går till banvalet. Sidan laddas om, så att telefonen släpper banan helt innan nästa hämtas. Adressen står kvar, med nyckeln och valet ensam eller två.
// Den som är inbjuden får inte välja bana i någon annans rum. Hen kommer i stället till sin egen startsida, och inbjudan går att öppna igen.
let avslutar = false;
function avslutaSpelet() {
  if (avslutar) return; avslutar = true; const till = natspel && !NAT.vard ? natlank(NAT, location, false, BANA) : ''; $('avslutaText').textContent = 'Avslutar …'; $('avslutaJa').disabled = $('nyttuppdrag').disabled = true;
  const vidare = () => { if (natspel) { natspel.stang(); natspel = null; } if (till) location.replace(till + (till.includes('#') ? '&' : '#') + 'ensam=nej'); setTimeout(() => location.reload(), till ? 60 : 0); setTimeout(() => { avslutar = false; $('avslutaJa').disabled = $('nyttuppdrag').disabled = false; $('avslutaText').textContent = 'Sidan laddades inte om. Stäng fliken och öppna länken igen.'; }, 7000); };
  if (natspel) { natspel.avsluta(); setTimeout(vidare, 400); } else vidare();
}
function duellHandelse(h) {
  if (h.typ === 'film') { filmKo = { natet: true, ...h }; return; }
  if ((lage === 'film' || filmKo) && /^(omstart|nymatch|slut|avslutad|fallde|dod)$/.test(h.typ)) { if (h.typ === 'omstart' || h.typ === 'nymatch') { filmKo = null; film.avbryt(true); } else { filmVantar.push(h); return; } }      // slutrutan och ställningen väntar tills filmen är klar
  if (h.typ === 'fonster') { if (varld.vaning) varld.vaning.oppna(h.id, h.oppet); return; }
  if (h.typ === 'motskott') return motSkott(h);
  if (h.typ === 'kamrat' || h.typ === 'rop') return ensamHandelse(h.typ, h);
  if (h.typ === 'medspelare') return medVapen();                                   // slogs av eller på, här eller hos värden
  if (h.typ === 'fiende') { if (h.av === 'jag') { natspel.grupp.snyggt(); strecka({ del: sistaDel, langd: h.soldat ? Math.hypot(h.soldat.x - P.x, h.soldat.z - P.z) : 0, slag: 'soldat' }); } if (h.av) hud.besked(h.av === 'jag' ? 'Du fällde en av motspelarens soldater.' : 'En kamrat fällde en av motspelarens soldater.', 2.2); return; }
  if (h.typ === 'bytbana') { const rad = `Värden har valt banan ${(BANOR[h.bana] || {}).titel || h.bana}.`; if (BANOR[h.bana] && farBytaBana()) { hud.besked(rad + ' Sidan byter bana.', 4); $('natinfo').textContent = rad + ' Sidan byter bana.'; setTimeout(() => gaTillBana(h.bana), 900); } else hud.besked(rad + ' Ladda om sidan med länken du fick.', 8); return; }
  if (h.typ === 'avslutad') return visaSlut(h);
  const D = natspel.duell, p = D.poang, st = `${p.jag}–${p.mot}`;
  if (h.typ === 'traff') { sistaDel = h.del; hud.besked(DELNAMN[h.del] || DELNAMN.kropp, 1.2); }
  else if (h.typ === 'fallde') { if (h.avMig) strecka({ del: sistaDel, langd: Math.hypot(natspel.soldat.x - P.x, natspel.soldat.z - P.z), slag: 'spelare' }); sistaDel = ''; hud.besked((h.avMig ? 'Du fällde motspelaren.' : 'Motspelaren föll.') + ` Ställning ${st}.`, 3.5); }
  else if (h.typ === 'dod') { if (D.fas === 'spel') hud.besked(`Du blev fälld. Ställning ${st}. Du börjar strax om på en ny plats.`, DUELLVAL.omstartTid); }
  else if (h.typ === 'omstart' || h.typ === 'nymatch') {
    P.bas = { ...h.plats }; if (h.typ === 'nymatch' && glasrutor) glasrutor.nollstall(); if (h.typ === 'nymatch') { streckVantar.length = 0; fallstreck.nollstall(); } if (h.typ === 'nymatch' && marken) marken.rensa(); if (h.typ === 'nymatch' && lackage) lackage.nollstall(); if (h.typ === 'nymatch') { if (faglar) faglar.nollstall(); if (gardsljud) gardsljud.nollstall(); duellflockar(h.match ?? D.match); if (katt) katt.nollstall(); if (betesdjur) betesdjur.nollstall(); if (harar) harar.nollstall(); } if (h.typ === 'nymatch' && varld.vaning) varld.vaning.stangAlla(); if (h.typ === 'nymatch') { egnaKroppen(); if (BANINFO.spel) medVapen(); } bytBana(P.omrade); visaSlut(null);
    hud.besked(h.typ === 'nymatch' ? `Ny match, 0–0. Först till ${DUELLVAL.malPoang} vinner. Du står ${h.plats.namn}.` : `Du börjar om ${h.plats.namn}. Skyddad i ${DUELLVAL.skyddTid} sekunder.`, 4);
  } else if (h.typ === 'slut') visaSlut(h);
}
function visaSlut(h) {
  const el = $('duellslut'); el.hidden = !h; el.classList.remove('ensam'); if (!h) return; const av = h.typ === 'avslutad'; if (h.vann === true) ljud.S.vinst(); $('nymatch').textContent = 'Ny match'; $('nymatch').hidden = av; el.classList.toggle('avslutad', av);
  if (av) { $('duellrubrik').textContent = 'Motspelaren avslutade'; $('duelltext').textContent = `Det stod ${h.jag} – ${h.mot}. ` + (NAT.vard ? 'Samma länk fungerar om ni vill spela igen.' : 'Vänta här, så följer du med när hen har valt bana.'); return; }
  $('duellrubrik').textContent = h.vann === true ? 'Du vann' : h.vann === false ? 'Du förlorade' : 'Oavgjort'; $('duelltext').textContent = `${h.jag} – ${h.mot}`;
}
// Motspelaren sköt: flamma och ljud vid hens soldat, nedslaget där kulan tog, och ett vinande om kulan gick nära mitt huvud.
const mEv = new THREE.Vector3(), mNv = new THREE.Vector3(), mRv = new THREE.Vector3(), mKv = new THREE.Vector3();
let ljudOmrade = '';                           // området bakgrundsljudet är ställt för
let skrammel = 3;                              // språngsteg kvar tills utrustningen skramlar
const sparN = [0, 0];                        // var fjärde kula ur en kulspruta lyser (js/sparljus.js): min egen och motspelarens
const motSkurar = new Map();                 // kulsprutorna på andra sidan: soldat → var skuren hörs ifrån, vapnets ljud och när senaste skottet kom
function motSkott(h) {
  const def = VAPEN[h.vapen] || {}, myn = soldater.styrdSkott(h.soldat, h.riktning, def.ljud || 'skott_garand', !!def.auto && !motSkurar.has(h.soldat)); if (!myn) return;
  if (def.auto) motSkurar.set(h.soldat, { p: myn.clone(), ljud: def.ljud, t });
  mEv.set(h.slut[0], h.slut[1], h.slut[2]); mRv.set(h.riktning[0], h.riktning[1], h.riktning[2]);
  if (def.auto && (sparN[1] = (sparN[1] + 1) % SPARLJUS.var) === 1) fx.sparljus(myn, mRv, mEv.distanceTo(myn), { sida: 1, traff: h.material && h.normal ? { material: h.material, nx: h.normal[0], ny: h.normal[1], nz: h.normal[2] } : null });
  if (h.material === 'kropp') return;                                                      // kulan tog i mig: skadan kommer som en träff
  if (h.material && h.normal) { mNv.set(h.normal[0], h.normal[1], h.normal[2]); const yta = fx.traff(h.material, mEv, mNv, mRv); ljud.S.traff(h.material, mEv.clone(), { yta }); }
  kamera.getWorldPosition(mKv); const L = mEv.distanceTo(myn); if (L < 3) return;
  mRv.copy(mEv).sub(myn).multiplyScalar(1 / L); const langs = Math.max(0, Math.min(L, mKv.sub(myn).dot(mRv))), nara = myn.clone().addScaledVector(mRv, langs); kamera.getWorldPosition(mKv);
  const nd = nara.distanceTo(mKv); if (langs > 2 && nd < VIN.granser[2]) ljud.S.vissla(nara, nd);
}
if (NAT.pa) {
  $('natruta').hidden = false; $('bjudin').hidden = !NAT.vard; $('bjudin').addEventListener('click', valjDuell); $('spelaensam').hidden = !NAT.vard; $('spelaensam').addEventListener('click', () => valjEnsam());
  // Värden väljer bana. Valet står i länken som skickas, så att båda får samma.
  // Korten är små kartor över banorna (bilder/bankort). På den låsta sidan lägger js/egenlank.js in bilderna när startpaketet är öppnat.
  const kort = (rad, data, klick) => { for (const n in BANOR) { if (!BANOR[n].mapp || (BANOR[n].vantar && n !== BANA)) continue; const k = document.createElement('button'), i = document.createElement('i'), s = document.createElement('span'); k.type = 'button'; k.className = 'bankort'; k.dataset[data] = n; i.style.backgroundImage = globalThis.P12PAKET ? `var(--kort_${n})` : `url("bilder/bankort/${n}.webp")`; s.textContent = BANOR[n].titel.replace('skytteb', 'skytte\u00adb'); k.append(i, s);      // långa namn delas vid behov, med bindestreck
    const valt = b => { for (const q of $(rad).children) { const pa = q.dataset[data] === b; q.classList.toggle('vald', pa); q.setAttribute('aria-pressed', pa ? 'true' : 'false'); } }; k.addEventListener('click', () => { if (n === BANA) return; valt(n); klick(n); }); $(rad).appendChild(k); valt(BANA); } };
  if (NAT.vard) { $('banval').hidden = false; kort('bankort', 'bana', n => { $('banrad').textContent = `Hämtar ${BANOR[n].titel} …`; gaTillBana(n); }); $('banrad').textContent = BANINFO.rad; }
  // Värden väljer om båda ska ha tre medspelare. Den andra telefonen gör likadant (js/nat/natspel.js).
  for (const k of $('medval').querySelectorAll('button')) k.addEventListener('click', () => { NAT.grupp = k.dataset.med === '1'; if (natspel) natspel.medspelare(NAT.grupp); visaLage(); });
  $('menyBana').hidden = true; $('uppdrag').classList.add('duell');
  // uppdragen och svårigheterna: knapparna görs av listorna i js/ensam.js, så att nya uppdrag kommer med av sig själva
  const knapp = (rad, data, namn, text) => { const k = document.createElement('button'); k.type = 'button'; k.dataset[data] = namn; k.textContent = text; $(rad).appendChild(k); return k; };
  // Ett kort väljer banan och dess största uppdrag (det sista i listan). Har banan flera uppdrag väljs de med knapparna under korten.
  const paBanan = b => Object.keys(SCENARIER).filter(n => SCENARIER[n].bana === b);
  kort('ensamkort', 'kort', b => valjEnsam(paBanan(b).pop()));
  for (const n of paBanan(BANA)) knapp('ensamscen', 'scenario', n, SCENARIER[n].titel).addEventListener('click', () => valjEnsam(n));
  $('ensamscen').hidden = $('ensamord').hidden = paBanan(BANA).length < 2;
  for (const n in SVARIGHET) knapp('ensamniva', 'niva', n, SVARIGHET[n].namn).addEventListener('click', () => valjEnsam(ENSAM ? ENSAM.scenario : undefined, n));
  visaLage();
  $('natigen').addEventListener('click', natIgen); $('natrapport').addEventListener('click', natRapport);
  $('nymatch').addEventListener('click', () => { if (natspel) natspel.nyMatch(); else if (ENSAM) nyOmgang(); }); $('nyttuppdrag').addEventListener('click', avslutaSpelet);
}
// Det valda bankortet mitt i raden, när korten inte får plats bredvid varandra.
function visaKort() { for (const rad of document.querySelectorAll('.kortrad')) { const k = rad.querySelector('.vald'); if (k && rad.clientWidth) rad.scrollLeft = k.offsetLeft - rad.offsetLeft - (rad.clientWidth - k.offsetWidth) / 2; } }
addEventListener('resize', visaKort);
// Startsidan visar antingen duellen eller ensamspelet.
function visaLage() {
  const e = !!ENSAM; $('ensamval').hidden = !e; $('banval').hidden = e || !NAT.vard; $('medval').hidden = e || !NAT.vard || !BANINFO.medspelare; for (const k of $('medval').querySelectorAll('button')) { const pa = (k.dataset.med === '1') === !!NAT.grupp; k.classList.toggle('vald', pa); k.setAttribute('aria-pressed', pa ? 'true' : 'false'); } $('spelaensam').classList.toggle('vald', e); $('spelaensam').setAttribute('aria-pressed', e ? 'true' : 'false'); $('bjudin').textContent = e ? 'Spela mot en annan' : 'Bjud in motspelare';
  document.querySelector('#start .over').textContent = (e ? 'Spela ensam' : 'Duell för två spelare') + ' · ' + NATVERSION;      // namnet på utgåvan står här, så att det syns på telefonen att den nya sidan har kommit fram
  $('natinfo').classList.remove('rapport'); $('start').classList.toggle('ensam', e); $('natinfo').textContent = e ? `${SCENARIER[ENSAM.scenario].titel}. ${SCENARIER[ENSAM.scenario].rad}` : NAT.vard ? 'Välj bana och tryck på Bjud in motspelare. Skicka länken till motspelaren. Tryck sedan på Starta.' : `Du är inbjuden till en duell för två spelare på banan ${BANINFO.titel}. Tryck Starta.`;
  for (const k of $('ensamval').querySelectorAll('.valrad button')) { const pa = e && (k.dataset.scenario ? k.dataset.scenario === ENSAM.scenario : k.dataset.niva === ENSAM.niva); k.classList.toggle('vald', pa); k.setAttribute('aria-pressed', pa ? 'true' : 'false'); }
  if (e) { $('natstatus').textContent = ''; $('nathjalp').hidden = true; $('natknappar').hidden = true; }
  document.querySelector('button[data-g="bjudin"]').hidden = e || !NAT.vard; $('menyAvslutaKnapp').hidden = $('nyttuppdrag').hidden = false; $('menyNatKnapp').hidden = e; document.querySelector('button[data-g="om"]').textContent = e ? 'Ny omgång' : 'Ny match (0–0 för båda)';
  visaKort();
  safari.satt(e ? ensamlank(ENSAM) : natlank(NAT, location, !NAT.vard, BANA));                 // den som måste byta till Safari tar med sig rätt länk: gästen sin inbjudan, värden sidan utan rum
}
// Spela ensam: uppdraget och svårigheten väljs här. Ligger uppdraget på en annan bana laddas sidan om med den banan.
function valjEnsam(scenario, niva) {
  // Utan val: det uppdrag som är framme. Kommer man från duellen: det som spelades senast, annars det första på banan.
  const forst = Object.keys(SCENARIER).find(n => SCENARIER[n].bana === BANA) || Object.keys(SCENARIER)[0]; const sparat = ENSAM ? null : lasSpelval(); scenario = scenario || (ENSAM ? ENSAM.scenario : sparat ? sparat.scenario : forst); niva = niva || (ENSAM ? ENSAM.niva : sparat ? sparat.niva : 'normal'); const sc = SCENARIER[scenario]; if (!sc) return; sparaSpelval({ scenario, niva });
  const till = ensamlank({ scenario, niva });
  if (sc.bana !== BANA) { $('natinfo').textContent = `Hämtar ${BANOR[sc.bana].titel} …`; const samma = till.split('#')[0] === location.href.split('#')[0]; location.replace(till); if (samma) setTimeout(() => location.reload(), 60); return; }
  if (natspel) { natspel.stang(); natspel = null; medVapen(); }
  const byt = ensamIgang() && (ENSAM.scenario !== scenario || ENSAM.niva !== niva); ENSAM = { scenario, niva }; try { history.replaceState(null, '', till); } catch (e) { /* adressen är bara till för omladdning */ }
  if (byt && ensam) ensam.sluta(); visaLage();
}
// Tillbaka till duellen (och då direkt vidare till inbjudan), eller bara inbjudan.
// Trycker man innan banan är byggd finns ingen värld att öppna förbindelsen i. Då byts bara läget här, och förbindelsen öppnas när banan är klar (se byggd ovan).
// Inbjudan går att skicka direkt ändå: rummet i länken bestäms när sidan öppnas, inte när förbindelsen öppnas.
function valjDuell() {
  sparaSpelval(null);
  if (ENSAM) { if (ensam) ensam.sluta(); ENSAM = null; visaSlut(null); try { history.replaceState(null, '', ensamlank(null)); } catch (e) { /* som ovan */ } if (byggd) { oppnaNat(); bytBana(P.omrade); } visaLage(); }
  bjudIn();
}
if (!BY) $('menyBana').hidden = true;           // testbanan hör till byn
// ---------- val av vapen ----------
// På sidan med egen länk ligger varje vapen i en egen fil, som hämtas först när vapnet väljs. Vapenmenyn står kvar, och spelet är pausat, medan filen hämtas.
// Går den inte att hämta behåller man vapnet man har, och kan försöka igen.
let nyaFiler = null, vapenPaVag = ''; nyaVapen.then(f => { nyaFiler = f; }, () => {});
function bytTill(id) { vapen.valj(id); hud.valtVapen(id); return true; }      // namnet står på vapenknappen, inget besked i bilden
// Ger true när vapnet är valt, false om det inte gick att hämta och null om spelaren hann välja ett annat under tiden.
async function valjVapen(id, banan = false) {
  if (vapenLast() && !banan) { hud.besked('På den här banan är vapnen bestämda.', 2.4); return false; }
  if (!VAPEN[id] || !vapen) return false; const f = nyaFiler || await nyaVapen.catch(() => ({}));
  if (egetVapen !== null) egetVapen = id;       // valde själv ett annat vapen efter ett byte av soldat
  if (!f.hamta || f.iMinnet(id)) { vapenPaVag = ''; return bytTill(id); }       // filerna finns redan här
  vapenPaVag = id; hud.vapenStatus(id, 'Hämtar vapnet …'); if (lage === 'spel') hud.besked('Hämtar vapnet …', 20);
  const gick = await f.hamta(id); if (vapenPaVag !== id) return null;
  vapenPaVag = ''; if (gick) { hud.rensaBesked('Hämtar vapnet …'); return bytTill(id, true); }
  hud.vapenStatus(id, 'Gick inte att hämta. Tryck igen.'); if (lage === 'spel') hud.besked('Vapnet gick inte att hämta. Kontrollera nätet och försök igen.', 4); return false;
}
function bytBana(namn) { if (faglar) faglar.nollstall(); if (katt) katt.nollstall(); if (betesdjur) betesdjur.nollstall(); if (harar) harar.nollstall(); soldater.lugna(); varld.bytOmrade(namn); spelare.tillOmrade(namn); vapen.nollstall(); kastLas = 0; sving.avbryt(); blick.las(false, false); granater.rensa(); hud.rensaKikare(); }
function borjaOm() { if (spar) spar.nollstall(); if (glasrutor) glasrutor.nollstall(); if (lackage) lackage.nollstall(); soldater.nollstall(); uppdrag.nollstall(); varld.forrad.satt(true); forsenat = []; P.bas = NAT.pa ? natStart() : null; bytBana(P.omrade); hud.besked('Börjar om.', 1.6); }
function tillampaInstallningar(id) {
  sattKnack(I.vibrationPa); $('spak').hidden = !I.spakPa; document.body.classList.toggle('medspak', !!I.spakPa); if (!I.spakPa) spak.slapp();
  sattKantzon();
  ljud.volym(I.volym); ljud.bakgrund(); if (faglar) faglar.satt(!!I.faglarPa); if (smafaglar) smafaglar.satt(!!I.faglarPa); if (katt) katt.satt(!!I.faglarPa); if (betesdjur) betesdjur.satt(!!I.faglarPa); if (harar) harar.satt(!!I.faglarPa); if (lackage) lackage.satt(!!I.lackagePa); if (spar) spar.satt(!!I.sparPa); if (glasrutor) glasrutor.satt(!!I.glasPa); renderer.shadowMap.enabled = !!I.skuggorPa; if (varld) { varld.visaFormer(!!I.visaFormer); if (varld.gras) varld.gras.mesh.visible = !!I.grasPa; if (varld.ljus && varld.ljus.sol) varld.ljus.sol.castShadow = !!I.skuggorPa; if (varld.anslutHimmelsljus) varld.anslutHimmelsljus(!!I.himmelsljusPa); if (varld.vind) varld.vind.styrka(I.vindPa ? I.vindStyrka : 0); }
  if (vapen && I.vapen !== vapen.id) { vapen.valj(I.vapen); hud.valtVapen(I.vapen); }
  if (id === 'kvalitet') { if (vakt) vakt.nollstall(); if (packvakt) packvakt.nollstall(); if (bildminne) bildminne.nollstall(); hud.besked('Ladda om för att se den nya bildkvaliteten.', 3.5); }
}

// ---------- pekare, mus och tangenter ----------
const stallknappar = skapaStallknappar({ knappar: { sta: $('sta'), kna: $('kna'), ligg: $('ligg') }, R, vid: handling, skydd: () => !!(lage === 'spel' && spelare && !(kartlage && kartlage.oppen) && spelare.bakomMur()), resa: u => { if (spelare) spelare.P.resa = u; } });
const spak = skapaSpak({ el: $('spak'), R }), knappflytt = skapaKnappflytt({ klar: () => stangMeny() }); $('vibval').addEventListener('change', e => { satt('vibrationPa', e.target.checked); sattKnack(I.vibrationPa); });
// Tiden för ett tryck tas från själva händelsen. Då blir ett kort tryck kort även om bilden hackar till just då.
const handelseTid = e => { const n = performance.now(), s = e && e.timeStamp; return (s > 0 && s <= n + 50 && s > n - 5000 ? s : n) / 1000; };
const yta = $('yta'), pekare = new Map(), nuS = () => performance.now() / 1000, radPerPx = () => kamera.fov * Math.PI / 180 / innerHeight / (vapen && vapen.T.ads > 0.85 && vapen.sikte.zoomId ? Math.max(1, verklig(I[vapen.sikte.zoomId]) / 1.5) : 1);      // finare rörelser ju mer siktet förstorar
let last = false;
yta.addEventListener('pointerdown', e => {
  if (lage !== 'spel') return; e.preventDefault();
  if (e.pointerType === 'mouse') { if (e.button === 2) return handling('sikta'); if (!last) { try { const p = yta.requestPointerLock && yta.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (x) { /* går inte här: dra för att sikta */ } pekare.set(e.pointerId, { titt: true, x: e.clientX, y: e.clientY, drog: 0 }); } else handling('eld-ner'); return; }
  try { yta.setPointerCapture(e.pointerId); } catch (x) { /* ok */ }
  // Yttersta delen av skärmen till vänster och höger är kantzoner: där ger ett nedsatt finger sidsteg tills det lyfts.
  // I kikaren står man helt still: då siktar fingret, var man än sätter ner det.
  const hel = iKikaren(), kant = I.spakPa || hel ? 0 : kantzon(e.clientX, innerWidth, e.clientY, innerHeight), titt = hel || !kant && !blick.B.gyro && I.fingerTitt && e.clientX > innerWidth * 0.5; pekare.set(e.pointerId, { titt, x: e.clientX, y: e.clientY, drog: 0, x0: e.clientX, y0: e.clientY, t0: performance.now(), pa: vapen.T.sikta ? null : vapen.pekar(e.clientX, e.clientY, innerWidth, innerHeight), ner: !kant && vapen.T.sikta && vapen.T.ads > 0.5 });
  if (!titt) R.ner(e.pointerId, e.clientX, e.clientY, handelseTid(e), kant);
});
// När bilden hackar slår webbläsaren ihop flera fingerrörelser till en. Här läses alla punkter däremellan, så att ett drag tolkas likadant ändå.
const mellanpunkter = e => { const l = e.getCoalescedEvents ? e.getCoalescedEvents() : null; return l && l.length ? l : [e]; };
yta.addEventListener('pointermove', e => {
  if (last && e.pointerType === 'mouse') { if (lage === 'spel') blick.finger(e.movementX || 0, e.movementY || 0, radPerPx()); return; }
  const p = pekare.get(e.pointerId); if (!p || lage !== 'spel') return;
  if (p.titt) { const dx = e.clientX - p.x, dy = e.clientY - p.y; p.drog += Math.abs(dx) + Math.abs(dy); blick.finger(dx, dy, radPerPx() * 1.6); if (dx || dy) P.fingerT = 0.45; p.x = e.clientX; p.y = e.clientY; } else for (const d of mellanpunkter(e)) R.flytt(e.pointerId, d.clientX, d.clientY, handelseTid(d));
});
// Ett kort tryck var som helst medan man siktar tar ner siktet helt (Fredrik 27 december). Utan kikarsikte är kantzonerna undantagna: där tar man sidsteg.
const iKikaren = () => !!(vapen && vapen.T.helVill);
// Det som telefonens kamera och runda hörn tar av skärmen, i bildpunkter.
const kantmatare = document.createElement('i'); kantmatare.style.cssText = 'position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;padding:var(--st) var(--sh) var(--sb) var(--sv)'; document.body.append(kantmatare);
function skarmkanter() { const c = getComputedStyle(kantmatare), t = v => parseFloat(v) || 0; return { topp: t(c.paddingTop), hoger: t(c.paddingRight), botten: t(c.paddingBottom), vanster: t(c.paddingLeft) }; }
addEventListener('resize', () => { if (vapen) vapen.T.kanter = skarmkanter(); });
// Nära skjutknappen, och precis intill de andra knapparna, tar ett tryck aldrig ner siktet: det var knappen man menade (Fredrik 30 december). Måtten är bildpunkter utanför knappens kant.
const NARAKNAPP = { eld: 92, ammo: 22, andas: 26, ladda: 26, rattZoom: 30, sta: 20, kna: 20, ligg: 20, stopp: 20, granat: 20, sikta: 20 };
const naraKnapp = (x, y) => { for (const id in NARAKNAPP) { const el = $(id), r = el && !el.hidden ? el.getBoundingClientRect() : null, m = id === 'eld' && iKikaren() ? 34 : NARAKNAPP[id];      // i kikaren är skjutknappen så stor att det räcker med lite runt om
    if (r && r.width && x > r.left - m && x < r.right + m && y > r.top - m && y < r.bottom + m && getComputedStyle(el).visibility !== 'hidden') return true; } return false; };
const slapp = e => { if (last && e.pointerType === 'mouse' && e.button !== 2) return handling('eld-upp'); const p = pekare.get(e.pointerId); if (!p) return; pekare.delete(e.pointerId);
  // Ett kort tryck på geväret tar upp det till ögat, och har det kikarsikte kommer man rakt in i kikaren.
  if (p.pa && !vapen.T.sikta && e.type === 'pointerup' && lage === 'spel' && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < 12 && performance.now() - p.t0 < 350) { if (!p.titt) R.avbryt(e.pointerId); handling('sikta'); knack(8); return; }
  if (p.ner && vapen.T.sikta && e.type === 'pointerup' && lage === 'spel' && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < 12 && performance.now() - p.t0 < 350) { if (naraKnapp(e.clientX, e.clientY)) { if (!p.titt) R.avbryt(e.pointerId); return; } else vapen.siktaPa(false); knack(6); if (!p.titt) R.avbryt(e.pointerId); return; }
  if (p.titt) { if (e.pointerType === 'mouse' && p.drog < 6 && e.type === 'pointerup' && !last && lage === 'spel') handling('eld'); return; } if (e.type === 'pointerup') R.upp(e.pointerId, handelseTid(e)); else R.avbryt(e.pointerId); };
yta.addEventListener('pointerup', slapp); yta.addEventListener('pointercancel', slapp); yta.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('pointerlockchange', () => { last = document.pointerLockElement === yta; });
yta.addEventListener('wheel', e => { if (lage !== 'spel' || !vapen || vapen.T.ads < 0.8) return; e.preventDefault(); handling('zoom', e.deltaY < 0 ? 1 : -1); }, { passive: false });
for (const typ of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(typ, e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (lage === 'spel' || lage === 'film' || lage === 'intro' || lage === 'ovning') e.preventDefault(); }, { passive: false });
const nere = new Set(), tangentSida = () => (nere.has('KeyD') || nere.has('ArrowRight') ? 1 : 0) - (nere.has('KeyA') || nere.has('ArrowLeft') ? 1 : 0);
addEventListener('keydown', e => {
  if (e.repeat || lage !== 'spel') { if (e.code === 'Escape' && lage === 'meny') stangMeny(); return; } nere.add(e.code);
  switch (e.code) {
    case 'KeyW': case 'ArrowUp': R.framat(); break; case 'KeyS': case 'ArrowDown': if (R.S.vaxel > 0 && !R.S.back) R.sakta(); else R.bakat(); break; case 'Space': R.stanna(); e.preventDefault(); break;
    case 'KeyA': case 'ArrowLeft': case 'KeyD': case 'ArrowRight': R.sida(tangentSida()); break; case 'KeyC': handling('ner'); break; case 'KeyX': handling('upp'); break; case 'KeyF': handling('sikta'); break;
    case 'Digit1': valjVapen('garand'); break; case 'Digit2': valjVapen('kar98k'); break; case 'Digit3': valjVapen('garandjarn'); break; case 'Digit4': valjVapen('springfield'); break; case 'Digit5': valjVapen('enfield'); break; case 'Digit6': valjVapen('mg42'); break; case 'Digit7': valjVapen('g43'); break; case 'Digit8': valjVapen('thompson'); break; case 'Digit9': valjVapen('carbine'); break; case 'Digit0': valjVapen('bar'); break;
    case 'KeyR': handling('ladda'); break; case 'KeyG': handling('granat-ner'); break; case 'ShiftLeft': handling('andas', true); break; case 'Enter': handling('eld'); break; case 'Escape': oppnaMeny(); break;
  }
});
addEventListener('keyup', e => { nere.delete(e.code); if (lage !== 'spel') return; if (/^(Key[AD]|Arrow(Left|Right))$/.test(e.code)) R.sida(tangentSida()); if (e.code === 'KeyG') handling('granat-upp'); if (e.code === 'ShiftLeft') handling('andas', false); });
addEventListener('pagehide', () => { if (vakt) vakt.borta(); });        // sidan stängs eller laddas om i god ordning: ingen krasch
// En flik som har legat öppen har kvar den gamla versionen. Är man tillbaka efter en stund hämtas den nya, bara före start. I övriga lägen finns en knapp i menyn.
const nyversion = skapaNyversion({ mina: filmarken([...document.scripts].map(s => s.src + ' ' + s.textContent).join(' ')), hamta: () => fetch(location.pathname + '?koll=' + Date.now(), { cache: 'no-store', credentials: 'omit' }).then(r => r.ok ? r.text() : ''),
  vid: borta => { if (!document.hidden && !grafik.saknas && !natspel && !harBorjat && lage === 'start') laddaOm('ny'); else $('menyNy').hidden = false; } });
document.addEventListener('visibilitychange', () => { grafik.synlighet(document.hidden);
  if (document.hidden) nyversion.gom();
  else { if (aterVantar) aterstallBild(); nyversion.visa(); }
  musik.paus(document.hidden); if (vakt) { if (document.hidden) vakt.borta(); else vakt.framme(); } if (document.hidden) { if (lage === 'film') film.avbryt(true); if (lage === 'spel') oppnaMeny(); ljud.paus(true); if (natspel) natspel.uppdatera(0, false); } else ljud.paus(false); });      // i menyn är världen tyst, så ljudet får gå igång direkt

// ---------- spelets gång ----------
const flyt = skapaFlyt(); let provStyrd = false, fpsJamn = 60, trogT = 0, snabbT = 0, fpsText = '', fpsT = 0;
// Kikarsiktets bild. På en bana med egna detaljnivåer (Fältet) väljs de först efter siktets kamera och förstoring, och sedan tillbaka efter den vanliga kameran.
// Ritar bilden. När kikarsiktet fyller skärmen syns bara siktbilden, och då ritas inte världen en gång till runt om: bara själva siktet.
// Soldaterna har tre detaljnivåer. De väljs om före varje ritning: efter avståndet i den vanliga bilden, och efter avståndet delat med förstoringen i siktets.
const nivaPlats = new THREE.Vector3();
function rita() { if (kartlage && kartlage.oppen) kartlage.rita(ritaVarld); else ritaVarld(); }
function ritaVarld() {
  ritaSikte(); if (vapen.iHel()) return ritaKikare();
  if (soldater) { kamera.getWorldPosition(nivaPlats); soldater.valjNivaer(nivaPlats.x, nivaPlats.y, nivaPlats.z, 1, 0); } if (varld.gallra) varld.gallra(kamera); renderer.render(scen, kamera); if (P.hel > 0.01) helsikte.mork(renderer, P.hel / HELSIKTE.fram);
}
// Kikaren fyller skärmen (js/helsikte.js). Solens riktning i bildens mått gör att ljuset på metallen flyttar sig när man vrider sig.
let provatPunkt = false, eldTryck = 0;      // hur långt den stora skjutknappen är intryckt just nu
const SOLVAG = new THREE.Vector3(), SOLV = new THREE.Vector3(), solq = new THREE.Quaternion();
const kikData = {}, hudData = {}, kamO = new THREE.Vector3(), kamR = new THREE.Vector3();
function zoomRad(id) {
  for (let i = 0; i < SCHEMA.length; i++) if (SCHEMA[i].id === id) return SCHEMA[i];
}
function ritaKikare() {
  const m = vapen.skarm(), s = varld.ljus && varld.ljus.sol, id = vapen.sikte.zoomId, z = zoomRad(id); if (s) { SOLVAG.copy(s.position); if (s.target) SOLVAG.sub(s.target.position); SOLVAG.normalize().applyQuaternion(kamera.getWorldQuaternion(solq).invert()); } else SOLVAG.set(-0.55, 0.7, 0.5);
  SOLV.set(SOLVAG.x * 0.85, Math.max(0.42, SOLVAG.y), Math.max(0.42, Math.abs(SOLVAG.z)));      // står solen framför lyser himlen ändå på kikarens kant
  kikData.bredd = m.bredd;
  kikData.hojd = m.hojd;
  kikData.pix = renderer.getPixelRatio();
  kikData.oppen = (P.hel - HELSIKTE.fram) / 0.42;
  kikData.sol = SOLV;
  kikData.kors = vapen.sikte.korsbild ? vapen.sikte.korsbild() : null;
  kikData.vridet = Math.log(I[id] / (z ? z.min : 1)) / Math.log(KLICK) * KLICKVAG;
  kikData.tryck = eldTryck;
  helsikte.rita(renderer, m, kikData);
}
// Är det fritt de närmaste metrarna i siktets kon? Mitten och fyra punkter i kanten provas mot murar och väggar, och alla soldater nära.
function frittForSiktet(o, r, langd, tanHalv) {
  if (soldater) for (const s of soldater.lista) if (s.rot.visible && Math.hypot(s.x - o.x, s.z - o.z) < langd + 1.2) return false;
  const vid = Math.hypot(r.x, r.z) || 1e-6, hx = -r.z / vid, hz = r.x / vid, ux = -r.y * r.x / vid, uz = -r.y * r.z / vid;
  for (const [h, u] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = r.x + (hx * h + ux * u) * tanHalv, y = r.y + vid * u * tanHalv, z = r.z + (hz * h + uz * u) * tanHalv, l = Math.hypot(x, y, z); if (varld.K.strale(o.x, o.y, o.z, x / l, y / l, z / l, langd * 1.1, 'kula')) return false; }
  return true;
}
function foreSikte(k, f) {
  if (varld.forSikte) varld.forSikte(k, f, siktAndel(I.siktDetalj, vapen.T.hel, varld.siktPaVapnet));
  if (soldater) { k.getWorldPosition(nivaPlats); soldater.valjNivaer(nivaPlats.x, nivaPlats.y, nivaPlats.z, siktZoom(f), 1); }
  if (harar) harar.sikte(k, siktZoom(f));
  if (fx) fx.forSikte(k, siktbild.bildstorlek);
}
function ritaSikte() {
  const medNiva = !!varld.forSikte;      // också när siktDetalj är 0 (andel 0 = nivåerna som för blotta ögat): banan får veta att siktbilden ritas

  const ritad = vapen.ritaSiktbild(foreSikte); if (ritad && medNiva) varld.efterSikte(kamera); if (fx) fx.efterSikte(ritad);
}
// Efter minst tre sekunders språng hörs flås och puls. Springer man igen tystnar de. Och den som har fallit hör världen svagt och dovt.
let sprangT = 0;
function andning(dt) {
  if (R.S.stallning === 'sta' && R.S.vaxel === 4 && P.fartNu > 2.5) { sprangT += dt; if (sprangT > 0.4) ljud.S.springer(); } else if (sprangT) { if (sprangT > 3 && P.lever) ljud.S.slut(); sprangT = 0; }
  ljud.medveten(P.lever);
}
const musik = skapaMusik({ lista: $('musiklista'), fil: $('musikfil'), svar: $('musiksvar'), lagevalen: document.querySelectorAll('#musiklage button'), ljud, spelaren: () => P, blick, plats: () => grammofon && P.omrade === 'a' ? grammofon : null });
// Knappen för allt speciellt. Nya saker (plocka upp ett vapen, stänga en grind) läggs till här med en rad var.
const handlingar = skapaHandlingar();
handlingar.lagg('fonster', () => { const V = varld.vaning, w = V && P.fartNu < 1.5 && R.S.stallning !== 'ligg' && vapen.T.ads < 0.3 ? V.fonsterVid(P.x, P.y, P.z, blick.B.yaw) : null; if (!w || !w.gar) return null; const id = w.fonster.id, ja = !w.oppet;
  return { text: ja ? 'Öppna fönstret' : 'Stäng fönstret', bild: 'fonster', vikt: 1, svag: !ja, gor() { V.oppna(id, ja); if (natspel) natspel.fonster([[id, ja ? 1 : 0]]); knack(8); } }; });
// Grammofonen på bänken: välj bland egna låtar (js/musik.js).
handlingar.lagg('grammofon', () => { const g = grammofon; if (!g || P.fartNu > 1.5 || vapen.T.ads > 0.3 || Math.hypot(P.x - g.x, P.z - g.z) > 1.9 || Math.abs(P.y - g.mark) > 1) return null;
  return { text: musik.spelar ? 'Byt skiva' : 'Sätt på en skiva', bild: 'hand', vikt: 0.8, gor() { knack(10); oppnaMeny('musik'); musik.visa(); } }; });
// Ett vapen från en fallen soldat. Det tar samma plats som ett val i vapenmenyn.
handlingar.lagg('vapen', () => { const v = P.fartNu < 1.5 && vapen.T.ads < 0.3 && vapen.T.laddar < 0 ? soldater.vapenVid(P.x, P.y, P.z) : null, id = v && spelarvapen(v.vapen, VAPEN); if (!id || id === vapen.id || vapenPaVag || vapenLast()) return null;
  return { text: 'Ta ' + VAPEN[id].namn.split(',')[0], bild: 'hand', vikt: 0.5, gor() { valjVapen(id).then(ja => { if (ja) { v.soldat.vapenTaget = true; if (natspel) natspel.tagitVapen(v.soldat); knack(12); } }); } }; });
// Bara för prov: låtsas att telefonen hålls så här (grader): riktning, lutning uppåt och vridning medsols kring blickaxeln.
function gyroprov(riktning, upp = 0, medsols = 0) {
  const D = Math.PI / 180, qk = new THREE.Quaternion().setFromEuler(new THREE.Euler(upp * D, -riktning * D, -medsols * D, 'YXZ'));
  const qd = qk.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), skarmGrader() * D)).multiply(new THREE.Quaternion(Math.SQRT1_2, 0, 0, Math.SQRT1_2)), e = new THREE.Euler().setFromQuaternion(qd, 'YXZ');
  blick.vidProv({ alpha: e.y / D, beta: e.x / D, gamma: -e.z / D, timeStamp: performance.now() });
}
// ---------- kulan i repris (js/repris.js) ----------
let film = null, filmKo = null, filmBeredd = false, filmSist = -1e9, filmInfo = null; const fallljud = [], filmVantar = [];
function spelaFall() { for (const d of fallljud.splice(0)) { d.reprisLjud = true; soldatHandelse('fallen', d); d.reprisLjud = false; } }
// Mitt skott i ensamspelet: ett dödande långskott, helst i huvudet, eller stridens sista kula.
function ensamFilm(d) {
  const tr = d.traff; if (!film || !I.reprisPa || !tr || tr.typ !== 'soldat' || tr.soldat.lever !== false || !P.lever || (kartlage && kartlage.oppen)) return; const L = ensam.lage();
  if (!villRepris({ avstand: tr.t, del: tr.del, sista: L && L.kvar <= 0, sedan: t - filmSist, auto: vapen.D.auto })) return;
  filmKo = { film: { M: [d.mynning.x, d.mynning.y, d.mynning.z], E: [tr.x, tr.y, tr.z], del: tr.del, vapen: vapen.id, skytt: skyttLage(P, R.S.stallning) }, soldat: tr.soldat };
}
function startaFilm() {
  const k = filmKo, f = k && k.film; filmKo = null; if (!f || !film || film.pa || (kartlage && kartlage.oppen) || document.hidden) return false; const v = VAPEN[f.vapen] || vapen.D, jag = k.jagFoll;
  const L = Math.round(Math.hypot(f.E[0] - f.M[0], f.E[1] - f.M[1], f.E[2] - f.M[2])), var_ = f.del === 'huvud' ? 'Huvudträff' : 'Träff';
  filmInfo = { text: (k.natet ? (jag ? 'Motspelaren fällde dig' : 'Du fällde motspelaren') : var_) + ` · ${L} m`, natet: k.natet, jag };
  if (!film.start({ M: f.M, E: f.E, del: f.del, v0: v.v0, vapen: f.vapen, skytt: f.skytt, skyttFigur: jag ? 'tysk_e' : 'usa_a', offer: k.soldat ? null : f.offer, offerFigur: jag ? 'usa_a' : 'tysk_e', offerVapen: f.offerVapen, soldat: k.soldat || null, fro: f.fro ?? null, omrade: P.omrade, natet: !!k.natet, skottljud: v.ljud }, filmSlut)) return false;
  filmLage(); return true;
}
function filmLage() {
  lage = 'film'; vapen.T.hallerIn = vapen.T.eldNere = false; sving.avbryt(); stallknappar.stang(); spak.slapp(); if (P.hallerAndan) andasUt(); $('filmtext').textContent = filmInfo.text; $('film').classList.toggle('traff', !!filmInfo.slut); $('film').hidden = false; document.body.classList.add('filmar'); hud.visa(false);
}
// ---------- slutet på ett vunnet uppdrag (js/slutscen.js) ----------
// Den siste som ger upp, och kamraterna som jublar: varsin kort film, och sedan slutrutan. Går det inte att filma (kartan är öppen, repriser är avstängda) gör de samma sak ute på banan.
const SLUTPROV = PROV && new URLSearchParams(location.search).get('slut') === '1'; let slutko = null;
const slutrorelse = (s, klipp) => { s.gom = null; s.order = null; s.aker = { klipp, tona: slutko && slutko.film ? 0 : 0.3 }; }, slutklar = s => { if (s.aker && /^slut/.test(s.aker.klipp || '')) { s.aker = null; s.stallning = 'sta'; } };
const slutVinst = k => { if (!k.vinst) { k.vinst = true; ljud.S.vinst(); } };      // segermusiken en gång: när kamraten jublar, inte medan den siste ger upp
const slutlat = l => { let sist = 0; return t => { for (const s of l()) for (const vad of slutljud(s.aker && s.aker.klipp, sist, t)) ljud.S.slutet(vad, { x: s.x, y: s.y + (vad === 'rem' || vad === 'armar' ? 1.3 : 0.2), z: s.z }); sist = t; }; };      // ljuden följer klippets tid
function borjaSlutet(d) {
  const U = d.gavUpp; if (!film || !(U || soldater.jublar)) return false; slutko = { d, t: U ? 0.12 : 0.9, scener: [], l: [], s: U && U.s }; const later = slutlat(() => [U.s]); if (!U) slutVinst(slutko);
  if (U) slutko.scener.push({ text: 'Den siste ger upp', tid: SLUTSCEN.ger.tid, l: [U.s], p: U.p, kam: U.kam, upp: [1.02, 1.14], ruta: 1.52, sving: SLUTSCEN.sving, borja() { Object.assign(U.s, { x: U.p.x, y: U.p.y, z: U.p.z, riktning: U.riktning, larm: false, hallLarm: false }); slutrorelse(U.s, 'slutGer'); }, vid(t) { later(t); if (t > SLUTSCEN.ger.langd - 0.03 && U.s.aker && U.s.aker.klipp === 'slutGer') U.s.aker.klipp = 'slutUppe'; } });
  if (soldater.jublar) slutko.scener.push(() => {
    const so = varld.ljus && varld.ljus.sol, b = (varld.bana.ett && varld.bana.ett.stab) || (so && { x: P.x - (so.position.x - so.target.position.x) * 9, z: P.z - (so.position.z - so.target.position.z) * 9 }), J = jubelscen(ensam.L.egna || [], P, { hojd: markhojd, fritt: (ax, ay, az, bx, by, bz) => varld.K.fritt(ax, ay, az, bx, by, bz, 'sikt'), bak: b ? { x: b.x, z: b.z } : null }); if (!J) return null;
    slutko.l = J.l; return { text: 'Uppdraget klart', tid: SLUTSCEN.jubel.tid, l: J.l, p: J.p, kam: J.kam, upp: [1.2, 1.42], sving: -SLUTSCEN.sving * 0.7, vid: slutlat(() => J.l), borja() { slutVinst(slutko); J.l.forEach((s, i) => { s.riktning = J.riktning + (i ? (i % 2 ? 0.5 : -0.5) : 0); slutrorelse(s, i % 2 ? 'slutAndas' : 'slutJubel'); }); } };
  });
  return true;
}
function slappSlutet() { if (!slutko) return; const k = slutko; slutko = null; for (const s of [...k.l, k.s]) if (s) slutklar(s); if (film && film.pa) film.avbryt(true); }
function slutSteg(dt) {      // körs i spelet, aldrig under en film. Stridens sista kula har sin egen film: den går först
  const k = slutko; if (!k || filmKo) return; if (k.nu && k.nu.vid) k.nu.vid(k.vt += dt); if ((k.t -= dt) > 0) return; k.nu = null; for (const s of k.l) slutklar(s); k.l = [];
  let n = k.scener.shift(); if (typeof n === 'function') n = n(); if (!n) { if (k.scener.length) return; slutVinst(k); slutko = null; visaEnsamSlut(k.d); return; }
  k.film = I.reprisPa && P.lever && !(kartlage && kartlage.oppen) && !document.hidden && !film.pa; n.borja(); k.t = 0.25; if (k.film && film.startScen({ ...n, hojd: (x, z) => kamerahojd(n.p, x, z, markhojd) }, filmSlut)) { filmInfo = { text: n.text, slut: true }; filmLage(); } else { hud.besked(n.text + '.', 2.4); k.nu = n; k.vt = 0; k.t = Math.min(n.tid, 2.6); }
}
function filmDolj(ja) { vapen.rigg.visible = !ja; if (ja && natspel) { const m = natspel.soldat; m.rot.visible = m.gevar.visible = false; if (m.linjer) m.linjer.visible = false; } if (ja && glimt && glimt.dolj) glimt.dolj(); }
function filmTraff() { spelaFall(); spelaStreck(); $('film').classList.add('traff'); knack(VIB.traff); }
function filmSlut() {
    $('film').hidden = true; document.body.classList.remove('filmar'); hud.visa(true); lage = 'spel'; forraMs = performance.now(); filmSist = t; spelaFall();
  if (natspel) { const m = natspel.soldat; if (!m.lever && m.synlig) for (let i = 0; i < 20 && !m.klar; i++) soldater.filma([m], 0.1, t); }      // motspelarens kropp ligger redan när man är tillbaka
  for (const h of filmVantar.splice(0)) duellHandelse(h);
}
$('film').addEventListener('pointerdown', e => { e.preventDefault(); if (film) film.avbryt(); });
const filmRikt = new THREE.Vector3();
function filmsteg(dt) {
  film.steg(dt); if (!film.pa) return; t += dt * film.F.takt; if (varld.fond) varld.fond.steg(t); if (varld.fjarrok) varld.fjarrok.steg(t); varld.uppdatera(kamera.position, t, kamera);
  kamera.getWorldDirection(filmRikt); ljud.lyssnare(kamera.position.x, kamera.position.y, kamera.position.z, Math.atan2(filmRikt.x, -filmRikt.z));
}
// Åt vilket håll solen står (0 = norr, π/2 = öster), eller null om banan inte har någon sol.
function solhall() { const s = varld.ljus && varld.ljus.sol; if (!s) return null; const x = s.position.x - s.target.position.x, z = s.position.z - s.target.position.z; return Math.hypot(x, z) > 1e-3 ? Math.atan2(x, -z) : null; }
// Filmar kameran mot solen ljusas skuggorna upp, som när en fotograf ställer in ljuset efter ansiktet. Annars blir den man ser en svart figur. Bara under själva bilden: ljuset i spelet rörs inte.
const FILMLJUS = { himmel: 6.5, exponering: 0.24 }, filmrikt = new THREE.Vector3();
function ritaFilm() {
  soldater.valjNivaer(kamera.position.x, kamera.position.y, kamera.position.z, 1, 0); if (varld.gallra) varld.gallra(kamera);
  const h = varld.ljus && varld.ljus.hemi, sol = h ? solhall() : null, e0 = renderer.toneMappingExposure, i0 = h ? h.intensity : 0; let k = 0;
  if (sol !== null) { kamera.getWorldDirection(filmrikt); k = Math.max(0, Math.min(1, (Math.cos(Math.atan2(filmrikt.x, -filmrikt.z) - sol) + 0.15) / 0.9)); h.intensity = i0 * (1 + FILMLJUS.himmel * k); renderer.toneMappingExposure = e0 * (1 + FILMLJUS.exponering * k); }
  renderer.render(scen, kamera); if (k) { h.intensity = i0; renderer.toneMappingExposure = e0; } film.efterbild();
}
const oppning = [0, 1.25]; function steg(dt) {
  t += dt; if (varld.fond) varld.fond.steg(t); if (varld.fjarrok) varld.fjarrok.steg(t);
  if (varld.vaning) { varld.dorrar(dt, dorrfolk()); dorrRad.fill(null); } if (glasrutor && varld.vaning) glasrutor.vridBagar();
  if (spar && I.sparPa && P.omrade === 'a') {
    spar.uppdatera(dt, sparfolk());
    for (let i = 1; i < sparRad.length; i++) sparRad[i].id = null;
  }
  if (varld.vind && varld.vind.oppna) { const st = R.S.stallning, [k, r] = st === 'ligg' ? [1, 2.3] : st === 'kna' ? [0.85, 1.7] : [0.6, 1.25], u = 1 - Math.exp(-dt / 0.35); oppning[0] += (k - oppning[0]) * u; oppning[1] += (r - oppning[1]) * u; varld.vind.oppna(P.x, P.z, P.lever ? oppning[0] : 0, oppning[1]); }      // stråna böjer sig undan för den som ligger eller står i vetet
  P.siktar = vapen.T.ads > 0.3; P.villSikta = vapen.T.sikta && vapen.T.laddar < 0 && vapen.T.kast < 0 && !vapen.T.ner;       // villSikta: bakom en mur måste man resa sig innan siktet går fram (js/stod.js)
  hud.handling(handlingar.uppdatera(dt, P.lever));
  musik.steg(dt); if (grammofon) grammofon.steg(dt, musik.spelar, musik.titel, Math.hypot(kamera.position.x - grammofon.x, kamera.position.z - grammofon.z) / (vapen.T.ads > 0.8 && vapen.sikte.zoomId ? 2 * I[vapen.sikte.zoomId] : 1));
  if (gomkansla) gomkansla.uppdatera(dt, vapen.T.sedanSkott); P.sedanSkott = vapen.T.sedanSkott; if ((vaxt[1] -= dt) <= 0) { vaxt[1] = 0.4; vaxt[0] = P.lever && P.omrade === 'a' && P.sedanSkott > GOMKANSLA.avslojad ? vaxtskydd({ K: varld.K, hojd: markhojd }, P, blick.B.yaw) : 0; }       // skylten Gömd: löv, säd och högt gräs runt om
  if (hornlage) { hornlage.uppdatera(dt); if (hornEld > 0) { hornEld -= dt; const h = spelare.P.horn; if (!h || !h.aktiv) hornEld = 0; else if (vapen.T.kanSkjuta && h.vapenUpp < 0.03) { hornEld = 0; handling('eld'); } } }
  if (mursug) mursug.uppdatera(dt); if (!lyftLyss && blick.B.gyro) { lyftLyss = true; addEventListener('devicemotion', lyft.rorelse, true); }      // först när telefonen har släppt fram rörelserna
  if (kartlage) kartlage.steg(dt);
  if (slutko) slutSteg(dt);
  spak.uppdatera(); spelare.uppdatera(dt, t); granatSteg(dt); fiendekvist(dt); vapen.uppdatera(dt, t); if (vapen.D.auto && vapen.T.eldNere && vapen.T.kanSkjuta) vapen.skjut(soldater, varld.mal); granater.uppdatera(dt); if (glasrutor) glasrutor.uppdatera(dt); if (lackage) lackage.uppdatera(dt); if (natspel) { natspel.uppdatera(dt, true); granatvarning(); for (const [s, q] of motSkurar) if (t - q.t > 0.2) { ljud.S.skurSlut(q.p, q.ljud); motSkurar.delete(s); } } if (ensamIgang()) { ensam.uppdatera(dt); granatvarning(); utropSteg(dt); } if (bil) bilSteg(dt); if (kurir) kurir.steg(dt); if (varld.vagbom) varld.vagbom.steg(dt); soldater.uppdatera(dt, t); if (I.glimtPa && P.omrade === 'a' && varld.ljus && varld.ljus.sol) { glimt = glimt || skapaGlimt(THREE, { scen, kamera, K: varld.K, sol: varld.ljus.sol.position.clone().sub(varld.ljus.sol.target.position).normalize(), kikare: s => { if (!s.ilag && !s.spelarvapen) return false; const v = s.spelarvapen || s.vapen; return v === 'kar98kz' || !!(VAPEN[v] && /^kikare/.test(VAPEN[v].sikte)); } }); glimt.uppdatera(dt, soldater.lista, d => innerHeight / 2 * kamera.projectionMatrix.elements[5] / d); } if (kspfigur) kspfigur.stega(dt); if (faglar) faglar.uppdatera(dt, P.x, P.z, soldater.lista); if (gardsljud) gardsljud.uppdatera(dt, P, P.fartNu); if (bisvarm) bisvarm.uppdatera(dt, P.x, P.z); if (flojlar) flojlar.uppdatera(dt, P); if (smafaglar) smafaglar.uppdatera(dt, P.x, P.z, soldater.lista, vapen.T.ads > 0.8 && vapen.sikte.zoomId ? verklig(I[vapen.sikte.zoomId]) : 1); if (katt) katt.uppdatera(dt, P.x, P.z, soldater.lista); if (betesdjur) betesdjur.uppdatera(dt, P.x, P.z, soldater.lista, R.S.stallning); if (harar) harar.uppdatera(dt, P.x, P.z, soldater.lista, R.S.stallning, P.fartNu); fx.uppdatera(dt); if (varld.vind && varld.vind.tryck) { const h = spelare.P.horn, f = spelare.P.fram, l = Math.hypot(f.x, f.z) || 1; varld.vind.tryck(kamera.position.x + f.x / l * HORN.gras[1], kamera.position.z + f.z / l * HORN.gras[1], HORN.gras[0], h ? h.k * h.ligg : 0); }      /* liggande vid ett hörn: gräset närmast trycks ner */ varld.uppdatera(kamera.position, t, kamera); smallar(dt);
  for (const m of varld.mal) if (m.typ === 'plat' && (m.fart || m.sving)) { m.fart += (-m.sving * 38 - m.fart * 1.5) * dt; m.sving += m.fart * dt; m.arm.rotation.x = m.sving; if (Math.abs(m.sving) < 0.002 && Math.abs(m.fart) < 0.01) m.sving = m.fart = 0; }
  ljud.lyssnare(kamera.position.x, kamera.position.y, kamera.position.z, blick.B.yaw); if (P.omrade !== ljudOmrade) { ljudOmrade = P.omrade; ljud.bakgrund({ strid: P.omrade !== 't' }); } const mina = minaNu(), S = spaning(); if (P.omrade === 'a') { S.uppdatera(dt, mina || []); bytfraga.uppdatera(dt); if (kamratvapenT && t > kamratvapenT && mina && mina.length) { kamratvapenT = 0; hamtaKamratvapen(mina); } } oversikt.uppdatera(P.x, P.z, blick.B.kropp, P.omrade, kartfolk(mina), mina && !natspel ? ensam.sista() : undefined, blick.B.yaw, P.omrade === 'a' ? S.sedda() : [], P.omrade === 'a' ? S.kors : []); kartRad.fill(null); stallknappar.uppdatera(P.fartNu * dt); kamratljud(dt, mina); rumsprov(dt); andning(dt);
  if (dodT > 0) { dodT -= dt; if (dodT <= 0) { dodT = -1; bytBana(P.omrade); hud.besked('Försök igen. Använd skydd och kryp nära.', 3); } }
  // vilken gyroaxel som rör sig mest just nu (visas i gyrolådan)
  const rs = blick.raSida(), rh = blick.raHojd(), ds = Math.abs(rs - forraRa[0]), dh = Math.abs(rh - forraRa[1]); forraRa = [rs, rh]; axelT -= dt; if (axelT <= 0 && (ds > 0.05 || dh > 0.05)) { const ny = ds > dh * 1.3 ? 'sida' : dh > ds * 1.3 ? 'hojd' : aktivAxel; if (ny !== aktivAxel) { aktivAxel = ny; axelT = 0.5; } }
  const w = innerWidth, h = innerHeight; hud.ratt(vapen.rattPaSkarm(w, h)); { const l = vapen.linsPaSkarm(w, h); hud.helsikte(!!l.hel, l.matt, vapen.sikte.zoomId ? I[vapen.sikte.zoomId] : 1, vapen.T.skott); if (l.hel && !provatPunkt && vapen.iHel()) { provatPunkt = true; vapen.underPunkten(soldater); }      // första gången: grafiken förbereds medan bilden är mörk, så att första skottet inte hackar
    if (P.hel > 0) { helsikte.steg(dt, { x: blick.B.yaw, y: blick.B.pitch }); eldTryck += (($('eld').classList.contains('tryckt') ? 1 : 0) - eldTryck) * (1 - Math.exp(-dt / 0.03)); } }
  if (fallljud.length && !filmKo) spelaFall(); if (film && !filmBeredd && t > 3) { filmBeredd = true; film.forbered(); }
  granatNara(); hud.angra(kanAngra()); const T = vapen.T; if (P.hallerAndan && T.ads < 0.3) andasUt();                 // knappen finns bara när man siktar
  hudData.ork = Math.ceil(P.ork * 20 - 1e-6) * 5;
  hudData.sprang = Math.ceil(P.ork * I.orkSprangTid - 1e-6);
  hudData.orkSlut = P.orkSlut;
  hudData.stallning = R.S.stallning;
  hudData.fartnamn = R.S.sida ? ((R.S.sidaSnabb ? 'Snabbt sidsteg ' : 'Sidsteg ') + (R.S.sida < 0 ? 'vänster' : 'höger')) : R.namn();
  hudData.sida = R.S.sida;
  hudData.gyroAv = !blick.B.gyro;
  hudData.stod = P.stod && T.ads > 0.5;
  hudData.gomd = P.gom ? (P.gom.gomd ? 2 : P.gom.halv ? 1 : 0) : vaxt[0];
  hudData.horn = !!(P.horn && P.horn.aktiv);
  hudData.halsa = P.halsa;
  hudData.luft = P.luft;
  hudData.hallerAndan = P.hallerAndan;
  hudData.hel = T.hel;
  hudData.oro = P.oro || 0;
  { const mal = hoftglapp({ stallning: R.S.stallning, fart: P.fartNu, sprint: R.S.stallning === 'sta' && R.S.vaxel === 4, sedanSkott: T.sedanSkott, stod: !!P.stod }, Math.min(w, h)); hoftG += (mal - hoftG) * (1 - Math.exp(-dt / HOFT.mjuk)); hudData.glapp = hoftG; T.hoft = glappTan(hoftG, h, kamera.projectionMatrix.elements[5]); }
  soldater.egenEld = ensamIgang(); if (streckVantar.length && !filmKo) spelaStreck(); if ((kamratT -= dt) <= 0) { kamratT = 0.12; let k = null; if (T.ads > 0.5 && P.lever) { vapen.siktlinje(kamO, kamR); k = soldater.kamratUnder(kamO, kamR); } hud.kamratsikte(k ? k.namn || 'Kamrat' : ''); }
  hudData.skott = T.skott;
  hudData.klamrar = T.klamrar;
  hudData.mag = VAPEN[vapen.id].magasin;
  hudData.granater = T.granater;
  hudData.ads = T.ads;
  hudData.sikta = T.sikta;
  hudData.kanSkjuta = T.kanSkjuta;
  hudData.varfor = T.varfor;
  hudData.lever = P.lever;
  hudData.poang = poangNu();
  hudData.uppdrag = natspel ? natspel.duelltext() : ensamIgang() ? ensam.lage().titel : P.omrade === 't' ? 'Testbana' : uppdrag.text(P.x, P.z);
  hudData.granatVald = vapen.granatVald();
  hudData.zoomtext = vapen.zoomtext();
  hudData.fpstext = fpsText;
  hudData.nattext = natspel ? natspel.kort : '';
  hud.uppdatera(dt, hudData);
}
function streckbild(dt) { fallstreck.visa(lage === 'spel' || lage === 'film'); fallstreck.steg(dt); }
function bild(ms) {
  requestAnimationFrame(bild); const dtR = (ms - forraMs) / 1000; forraMs = ms; if (natspel && redo && dtR > 0 && lage !== 'spel') { natspel.uppdatera(Math.min(0.05, dtR), false); natUtanfor(); }       // i paus står man still för motspelaren
  if (!redo || !(dtR > 0) || provStyrd || grafik.saknas) return; if (lage === 'spel' && filmKo) startaFilm(); streckbild(dtR);
  if (lage === 'film') { filmsteg(Math.min(filmInfo.natet ? 0.12 : 0.05, dtR));      // över nätet håller filmen klockans takt också när telefonen är trög, så att den hinner bli klar före omstarten
    if (lage === 'film') ritaFilm(); return; }
  if (lage !== 'spel') return;
  steg(Math.min(0.05, dtR)); rita(); kamratmarken(); flyt.steg(dtR);
  // håll bildhastigheten: sänk upplösningen om det går trögt, höj den igen när det finns marginal
  fpsJamn += (1 / Math.max(0.001, dtR) - fpsJamn) * 0.05; if (fpsJamn < (vapen.T.ads > 0.5 ? 45 : 33)) { trogT += dtR * (vapen.T.ads > 0.5 ? 2.5 : 1); snabbT = 0; } else if (fpsJamn > 52) { snabbT += dtR; trogT = 0; } else { trogT = 0; snabbT = 0; }
  if (trogT > 2 && skalning > 0.55) { skalning = Math.max(0.55, skalning * 0.86); trogT = 0; storlek(); } else if (snabbT > 6 && skalning < 1) { skalning = Math.min(1, skalning * 1.1); snabbT = 0; storlek(); }
  fpsT -= dtR; if (I.visaFps && fpsT <= 0) { fpsT = 0.5; const i = renderer.info.render; fpsText = `${Math.round(fpsJamn)} bilder/s · ${i.calls} anrop · ${Math.round(i.triangles / 1000)}k tri · skala ${Math.round(skalning * 100)} %`; }
}
requestAnimationFrame(ms => { forraMs = ms; requestAnimationFrame(bild); });

// ---------- provkrokar (bara med ?prov i adressen): används för automatiska prov och bilder ----------
function provkrokar() {
  window.__p12 = { THREE, bildpack, fallstreck, lyft, filmen: () => ({ lage, ko: !!filmKo }), get grammofon() { return grammofon; }, get smafaglar() { return smafaglar; }, get betesdjur() { return betesdjur; }, get harar() { return harar; }, get betessaker() { return betessaker; }, get gardsljud() { return gardsljud; }, musik, get bil() { return bil; }, get kurir() { return kurir; }, get spar() { return spar; }, get kspfigur() { return kspfigur; }, get spaning() { return spaning(); }, bytfraga, bytSoldat, get kartan() { return kartan(); }, get kartlage() { return kartlage; }, get kartlist() { return kartlist; }, stallknappar, markhojd, husvag: () => husen().husvag, hornen, HORNPLATS, siktbild, valjVapen: id => bytTill(id), hamtaOchValj: valjVapen, renderer, kamera, R, blick, ljud, laddare, I, hud, handling, sving, get varld() { return varld; }, get skyddsplatser() { return skyddsplatser; }, get fonster() { return fonster; }, rumnu: () => rumForra, get spelare() { return spelare; }, get hornlage() { return hornlage; }, gyroprov, get vapen() { return vapen; }, get granater() { return granater; }, uppdrag, get soldater() { return soldater; }, get fx() { return fx; }, get marken() { return marken; }, get faglar() { return faglar; }, get katt() { return katt; }, get lackage() { return lackage; }, get glas() { return glasrutor; }, get t() { return t; }, get film() { return film; }, filmkor(n = 1, dt = 1 / 60, rita = true) { if (filmKo && lage === 'spel') startaFilm(); for (let i = 0; i < n && lage === 'film'; i++) { if (natspel) { natspel.uppdatera(dt, false); natUtanfor(); } if (lage === 'film') filmsteg(dt); } if (lage === 'film' && rita) ritaFilm(); return lage; }, frislapp() { provStyrd = false; forraMs = performance.now(); }, get filmKo() { return filmKo; },
    starta() { harBorjat = true; provStyrd = true; startaSpel(); }, kor(n = 1, dt = 1 / 60) { for (let i = 0; i < n; i++) { steg(dt); kamera.updateWorldMatrix(true, false); } rita(); kamratmarken(); streckbild(n * dt); return renderer.info.render; }, stega(n = 1, dt = 1 / 60) { for (let i = 0; i < n; i++) { steg(dt); kamera.updateWorldMatrix(true, false); } },       // kamerans plats räknas om efter varje steg, som när spelet ritar varje bild: vapnets hinderkoll (js/vapen.js) läser den
    stall(x, z, yaw = 0, pitch = 0) { P.x = x; P.z = z; blick.sattRiktning(yaw, pitch); }, bana(n) { bytBana(n); }, NAT, BANA, vakt, kval, get natspel() { return natspel; }, get ensam() { return ensam; }, get ENSAM() { return ENSAM; }, valjEnsam, valjDuell, nyOmgang, fri(pa = true) { provStyrd = !pa; } };
}
