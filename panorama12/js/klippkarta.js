// Panorama 12 – klippkarta. Spelet säger vad soldaten ska göra ("gå", "knäa", "falla"), och den här listan
// talar om vilket klipp i modellen som menas. Byter man soldatmodell (andra klippnamn, annat skelett) ändrar man bara här.
// Varje rad är en önskelista: det första klippet som finns i modellen används.
import { FALLKLIPP } from './fallen.js';

export const KLIPP = {
  sta: ['Idle', 'Idle_Rifle'],                      // står
  kna: ['Launcher_Fire_Kneel', 'Crouch_Idle'],      // knästående skjutställning
  ligg: ['Prone_Fire', 'Prone_Idle'],               // liggande skjutställning
  ga: ['Walk'],                                     // patrullgång
  knaGa: ['Crouch_Walk'],                           // går hukad
  kura: ['Cower'],                                  // kurar bakom skyddet när kulorna slår in (modeller/soldatklipp.glb)
  spring: ['Sprint', 'Jog_Rifle'],                  // Sprint först: i Jog_Rifle rör sig fötterna som i 8 m/s och sjunker 11 cm ner i marken
  springLag: ['Crouch_Run'],                        // springer hopkrupen när det skjuts (modeller/soldatklipp.glb, liksom allt nedan utom Hit och Death)
  dyk: ['Dive_Prone'],                              // kastar sig ner på mage i språnget
  kryp: ['Prone_Crawl'],                            // kryper på mage
  traffad: ['Hit'], traffadKna: ['Hit_Kneel'], traffadLigg: ['Hit_Prone'],
  faller: ['Death', 'Q_Death'],
  fallerSnabbt: ['Q_Death', 'Death'],
  fallerFram: ['Fall_Forward'],                     // knäna viker sig och han blir liggande framstupa
  fallerV: ['Fall_Side'], fallerH: ['Fall_Side_Right'],      // åt sin vänstra och sin högra sida
  sjunkerMotMur: ['Slump_Wall'],                    // vacklar bakåt mot en mur och glider ner till sittande
  teckenFram: ['Signal_Forward'], teckenDar: ['Signal_There'], teckenHalt: ['Signal_Halt'],      // handtecken: framåt, där borta, halt
  // geväret på fönsterbrädan (modeller/klipp_fonster_tysk.glb och klipp_fonster_usa.glb, se FONSTERKLIPP)
  fonsterSta: ['fonster_sta'], fonsterKna: ['fonster_kna'], fonsterNere: ['fonster_nere'], fonsterNer: ['fonster_ner'], fonsterUpp: ['fonster_upp'], fonsterKnaNer: ['fonster_kna_ner'], fonsterKnaUpp: ['fonster_kna_upp'], fonsterSkott: ['fonster_skott'], fonsterKnaSkott: ['fonster_kna_skott'], fonsterOppna: ['oppna_fonster'],
  // vid ett hushörn (modeller/klipp_horn_tysk.glb och klipp_horn_usa.glb, se js/hornfigur.js): hörnläget, titta ut, sikta ut, skott och granat med en hand.
  // hornTitta och hornSikta går inte av sig själva: de ställs på den bild som svarar mot hur långt ut den andra spelaren lutar sig
  hornSta: ['horn_sta'], hornTitta: ['horn_titta'], hornSikta: ['horn_sikta'], hornSkott: ['horn_skott'], hornKast: ['horn_kast'],
  // laddar om med hela kroppen (modeller/klipp_ladda.glb)
  laddaGarandSta: ['N44_C03_Garand_Sta'], laddaGarandKna: ['N44_C03_Garand_Kna'], laddaGarandLigg: ['N44_C03_Garand_Ligg'],
  // i och ut ur lastbilen (banans modeller/lastbil_rorelser.glb, se js/lastbil.js). V = åt vänster, spegelvänt
  bilSitter: ['sitter_flak_a'], bilSitter2: ['sitter_flak_b'], bilForare: ['forare'], bilTraffad: ['forare_traffad'], bilAv: ['kliver_av'], bilAvV: ['kliver_av_v'],
  // på kurirens motorcykel (banans modeller/mc_rorelser.glb, se js/kurir.js): kör, sitter i sidovagnen, trycker sig mot tanken, kliver av och ur
  mcKor: ['mc_kor'], mcVagn: ['mc_vagn'], mcDuckar: ['mc_duckar'], mcAv: ['mc_av'], mcUr: ['mc_ur'],
  // i den tyska basen (banans modeller/bas_rorelser.glb, se js/basliv.js): bär en låda, pekar med höger arm och ropar. Båda utan gevär i händerna
  barLada: ['bar_lada'], pekarRopar: ['pekar_ropar'],
  // gömläget på håll (modeller/gomrorelser.glb, se js/gomlage.js och stegaGom i js/soldat.js): över en kant, runt en stam, och sittande med ryggen mot skyddet
  gomUpp: ['Gom_Huvud_Upp'], gomSpana: ['Gom_Spana'], gomNer: ['Gom_Ner'], gomSikta: ['Gom_Skjutlage'], tradSpana: ['Trad_Spana'], tradSikta: ['Trad_Skjutlage'], tradIn: ['Trad_In'], sittSko: ['Sitt_Sko'], sittAxel: ['Sitt_Axel'],
  // bakom ett lågt skydd (båda knäna i marken, hjälmen 0,52 m över marken när han vilar), smal bakom en stam, och runt stammens vänstra sida. De tre sista: upp ur huket och iväg, broms ner i huk, och ropet med pekande arm
  lagVila: ['Lag_Vila'], lagUpp: ['Lag_Huvud_Upp'], lagSpana: ['Lag_Spana'], lagNer: ['Lag_Ner'], lagSikta: ['Lag_Skjutlage'], lagSiktaNer: ['Lag_Skjutlage_Ner'], tradVila: ['Trad_Vila_Smal'], tradSpanaV: ['Trad_Spana_V'], tradSiktaV: ['Trad_Skjutlage_V'],
  sprangStart: ['Sprang_Start'], sprangIn: ['Sprang_In'], teckenRopar: ['Ropar_Pekar'],
  // vid stenmuren (js/murover.js): över den med handen på krönet, granaten från skyddet, och nertryckt när kulorna slår in
  murOver: ['Mur_Over'], murGranat: ['Mur_Granat'], murTryckt: ['Mur_Tryckt'],
  // slutet på uppdraget (js/slutscen.js): lägger geväret på marken och sträcker upp händerna, håller dem uppe, jublar med geväret i luften, och torkar pannan med ärmen
  slutGer: ['Ger_Upp'], slutUppe: ['Hander_Upp'], slutJubel: ['Jubel'], slutAndas: ['Andas_Ut'],
  // den sårade kamraten (js/sarad.js, modeller/sarad.glb): han som träffades, och han som drar honom i skydd. Saknas ett klipp tas det näst bästa
  sarFaller: ['Traffad_Rygg'], sarLigger: ['Sarad_Ligger'], sarVinkar: ['Sarad_Vinkar', 'Sarad_Ligger'], sarTag: ['Slapa_Tag'], sarDrar: ['Slapa'], sarDras: ['Slapas'], sarDrarIn: ['Slapa_Slut', 'Slapa_Slapp'], sarIn: ['Slapas_Slut', 'Slapas'],
  sarSatts: ['Satt_Upp'], sarSatter: ['Satt_Hjalp'], sarForbinds: ['Forbinds_Sitter', 'Sarad_Sitter'], sarForbinder: ['Forbinder_Sitter', 'Forbinder'], sarSitter: ['Sarad_Sitter'], sarUpp: ['Upp_Igen', 'Sarad_Sitter'],
  teckenFramKna: ['Signal_Forward_Kneel'], teckenDarKna: ['Signal_There_Kneel'], teckenHaltKna: ['Signal_Halt_Kneel']
};
// Samma fem rörelser vid ett hörn till vänster (V), på knä (Kna) och liggande (Ligg), till exempel hornTittaKnaV: ['horn_titta_kna_v'].
// De används så fort de finns i filen. Tills dess lutas den vanliga figuren.
export const HORNVARIANTER = {};
for (const st of ['', 'Kna', 'Ligg']) for (const sida of ['', 'V']) if (st || sida) for (const n of ['Sta', 'Titta', 'Sikta', 'Skott', 'Kast']) HORNVARIANTER['horn' + n + st + sida] = ['horn_' + n.toLowerCase() + (st && '_' + st.toLowerCase()) + (sida && '_v')];
// Klipp som spelas en gång och stannar på sista bilden.
export const EN_GANG = new Set(['sarFaller', 'sarVinkar', 'sarTag', 'sarDrarIn', 'sarIn', 'sarSatts', 'sarSatter', 'sarUpp', 'slutGer', 'slutJubel', 'slutAndas', 'murOver', 'murGranat', 'lagUpp', 'lagNer', 'lagSikta', 'lagSiktaNer', 'tradSpanaV', 'tradSiktaV', 'sprangStart', 'sprangIn', 'teckenRopar', 'gomUpp', 'gomNer', 'gomSikta', 'tradSpana', 'tradSikta', 'tradIn', 'pekarRopar', 'bilTraffad', 'bilAv', 'bilAvV', 'mcDuckar', 'mcAv', 'mcUr', 'fonsterNer', 'fonsterUpp', 'fonsterKnaNer', 'fonsterKnaUpp', 'fonsterSkott', 'fonsterKnaSkott', 'fonsterOppna', 'traffad', 'traffadKna', 'traffadLigg', 'dyk', 'faller', 'fallerSnabbt', 'fallerFram', 'fallerV', 'fallerH', 'sjunkerMotMur', 'teckenFram', 'teckenDar', 'teckenHalt', 'teckenFramKna', 'teckenDarKna', 'teckenHaltKna']);
for (const k of FALLKLIPP) { KLIPP[k.namn] = [k.namn]; EN_GANG.add(k.namn); }      // fallen i modeller/soldatfall.glb heter likadant här som i filen (js/fallen.js)
// Dyket: farten går från språng till stilla på så här lång tid (s), och sträckan är hälften av farten gånger tiden (4,3 m/s ger 1,3 m).
export const DYK = { broms: 0.6, langd: 0.96 };
// Den som redan sitter på knä börjar en bit in i fallet (s), där höfterna är ungefär lika lågt.
export const FALLSTART = { fallerFram: 0.6, fallerV: 0.6, fallerH: 0.6, sjunkerMotMur: 0.95 };
// Träffad i huvudet: kroppen är slapp med en gång och rasar ihop. Klippet börjar där knäna viker sig (fran, och kna för den som redan sitter på knä, s) och går fortare (fart).
export const RAS = { fallerSnabbt: { fran: 0.2, kna: 0.42, fart: 1.3 }, fallerFram: { fran: 0.4, kna: 0.82, fart: 1.7 }, fallerV: { fran: 0.36, kna: 0.72, fart: 1.6 }, fallerH: { fran: 0.36, kna: 0.72, fart: 1.6 } };
// Ljudet när kroppen slår i marken: vilket (fall_… i js/ljudkarta.js) och var i klippet ljudfilen börjar (s). Mätt på ledernas höjd i klippen.
export const FALLJUD = { fallerFram: ['fram', 0.6], fallerV: ['sida', 0.6], fallerH: ['sida', 0.6], sjunkerMotMur: ['mur', 0.95], faller: ['sida', 0.68], fallerSnabbt: ['dyk', 0.22] };
// Fallen behöver plats (m): framåt, åt sidan. Muren ska stå så här långt bakom hans mittpunkt när han glider ner längs den.
export const FALLPLATS = { fram: 2, sida: 1.7, mur: 0.42 };
// Soldaten vid fönstret. Figurens nollpunkt står bak m innanför väggens insida och vanster m till vänster om gevärets linje, vänd rakt ut, med
// brädan 0,91 m över golvet. I de här klippen bär leden Prop_R geväret. grepp: handen når fönsterbågen så här långt in i klippet (s).
// in: så lång tid tar geväret från bärläget till brädan. Klippet är tonat före det (tona), för i de andra klippen ligger Prop_R någon annanstans.
export const FONSTERKLIPP = { bak: 0.65, vanster: 0.23, brada: 0.91, led: 'Prop_R', in: 0.45, tona: 0.2, grepp: 0.42, axel: 0.3,
  lage: { nere: 'fonsterNere', sta: 'fonsterSta', kna: 'fonsterKna' }, upp: { sta: 'fonsterUpp', kna: 'fonsterKnaUpp' }, ner: { sta: 'fonsterNer', kna: 'fonsterKnaNer' }, skott: { sta: 'fonsterSkott', kna: 'fonsterKnaSkott' } };
// Hur fort figuren rör sig i klippet, meter per sekund. Används när en soldat följer en annan spelare: stegen spelas
// fortare eller långsammare så att fötterna inte glider. Mätt på fötternas rörelse i klippen med tester/prov/klippfart.js.
// Gång och hukad gång är jämna klipp och värdena är säkra. Springklippet är ojämnt (4–6 m/s), så där är värdet ungefärligt.
export const KLIPPFART = { ga: 1.3, spring: 5, springLag: 5, knaGa: 0.7, kryp: 0.6, barLada: 1.3 };
// Klipp som ska stå stilla på en bestämd bild (andel av klippets längd) – armarna och geväret sköts ändå av spelet.
export const FRYS = { kna: 0.25, ligg: 0.3 };
// Skelettets leder. Familj C: gevärssoldaten med 63 leder. I viloläget tittar figuren mot +z och vänster arm ligger längs +x.
export const BEN = {
  brost: 'spine_03', hals: 'neck_01', huvud: 'Head', backen: 'pelvis',
  arm: { h: ['upperarm_r', 'lowerarm_r', 'hand_r'], v: ['upperarm_l', 'lowerarm_l', 'hand_l'] },
  fingerMitt: { h: 'middle_01_r', v: 'middle_01_l' },
  fingrar: /^(index|middle|ring|pinky)_0([123])_([lr])$/, tumme: /^thumb_0([123])_([lr])$/, allaFingrar: /(index|middle|ring|pinky|thumb)_/,
  hoft: { h: 'thigh_r', v: 'thigh_l' }, kna: { h: 'calf_r', v: 'calf_l' }, fot: { h: 'foot_r', v: 'foot_l' }
};
// Siktställningen: soldaten lägger kinden mot kolven så att höger öga hamnar i siktlinjen.
// oga = höger öga räknat från huvudleden (x åt figurens vänster, y upp, z framåt), meter vid storlek 1. Mätt på figurerna i utgåva 2.
// plats = där ögat ska vara i gevärets mått: i siktlinjen, en bit bakom siktet. rulla = huvudet lutas mot kolven (rad), nicka = hakan
// ner (ögat tittar då upp genom siktet), halsMest = så mycket får halsen böjas (rad), flyttMest = så långt får geväret flyttas den
// sista biten för att siktlinjen ska gå genom ögat (m), halsvrid = hur stor del av huvudets vridning som halsen tar.
export const KIND = { oga: [-0.032, 0.044, 0.11], plats: [-0.013, 0.19, 0.4], halsvrid: 0.5,
  sta: { rulla: 0.22, nicka: 0.26, halsMest: 0.7, flyttMest: 0.06 },
  kna: { rulla: 0.22, nicka: 0.26, halsMest: 0.7, flyttMest: 0.06 },
  ligg: { rulla: 0.22, nicka: 0.1, halsMest: 0.7, flyttMest: 0.06 } };
// Geväret (Kar98k-modellen) i sina egna mått, meter: −z är mynningen, +y uppåt, +x åt skyttens höger.
export const GEVAR98 = {
  mynning: [-0.013, 0.157, -0.564], kolv: [-0.013, 0.085, 0.55],
  // Händerna, inställda för soldaterna i utgåva 2 (handled till knoge 0,09 m). punkt = där långfingrets knoge ligger an mot geväret,
  // pekar = åt vilket håll handen pekar (handled → knogar), handflata = åt vilket håll handflatan vetter. bak och ut = var handleden
  // sitter räknat från punkten: bakåt längs pekar och ut från ytan (m). fingrar = hur mycket varje led böjs (rad): knoge, mellanled,
  // ytterled, och som fjärde tal hur mycket fingret spretar mot tummen. tumme: rot = första leden [böj mot handflatan, in mot
  // pekfingret, vrid kring sin egen längd], yttre = böj i de två yttre lederna.
  // Höger hand om kolvhalsen: tre fingrar under stocken och upp på vänster sida, pekfingret framåt in i varbygeln, tummen över kolvhalsen.
  greppH: { punkt: [0.003, 0.08, 0.258], pekar: [0, -0.62, -0.785], handflata: [-1, 0, 0], bak: 0.09, ut: 0.025,
    fingrar: { index: [0.1, 0.5, 0.3, 0.6], middle: [1.55, 1.4, 0.7], ring: [1.55, 1.4, 0.7], pinky: [1.55, 1.3, 0.7] }, tumme: { rot: [0, 0, 0], yttre: [0.15, 0.25] } },
  // Vänster hand under framstocken: handflatan uppåt, fingrarna upp längs höger sida och över kanten, tummen längs vänster sida.
  greppV: { punkt: [-0.013, 0.117, -0.1], pekar: [0.9, 0, -0.436], handflata: [0, 1, 0], bak: 0.0533, ut: 0.025,
    fingrar: { index: [1.5, 0.6, 0.8], middle: [1.58, 0.6, 0.8], ring: [1.7, 0.6, 0.8], pinky: [1.8, 0.6, 0.7] }, tumme: { rot: [0.22, -0.05, 0], yttre: [0.05, 0.1] } }
};
// Träffytor (meter) och hur mycket en träff tar av soldatens 100 poäng.
// Huvudets klot sitter mitt i huvudet med hjälm: upp och fram räknas från huvudleden i huvudets egna riktningar (m vid storlek 1),
// så klotet följer med när soldaten lutar huvudet mot kolven. Mätt på figurerna i utgåva 2: haka −0,02, hjälmens topp 0,18.
export const TRAFFYTOR = { huvud: { radie: 0.125, upp: 0.077, fram: 0.023 }, kropp: { radie: 0.2 }, ben: { radie: 0.095 }, arm: { radie: 0.075 } };          // vad en träff tar står i js/traffregler.js
