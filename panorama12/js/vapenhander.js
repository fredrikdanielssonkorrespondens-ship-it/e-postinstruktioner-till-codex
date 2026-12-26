// Panorama 12 – färdiga gevär med riktiga händer och ärmar (från vapenchatten). Egen del som kan användas i andra spel.
// Varje gevär är två filer med samma nollpunkt: geväret och händerna. Båda har rörelserna "slutstycke" och "omladdning" med
// samma namn och längd. Händerna har också "vila" och "sikte". Klippen spelas inte på egen hand: läget räknas ut ur spelets
// egna tider (T.cykel, T.laddar, T.ads, T.kast). Därför kan bild, ljud och spelregler aldrig glida isär.
//
// Saknas en fil hoppas det geväret över, och då används den gamla modellen med de gamla händerna precis som förut.
import { skapaKikarsikte } from './kikarsikte.js';
import { skapaSikte } from './sikte.js';

const MAPP = 'modeller/nya/', HANDYTOR = 'hander_ytor.glb';       // händernas och ärmarnas bilder ligger en enda gång, i en egen fil
export const NYA = {      // filerna som hör till varje gevär. sikte: egen fil med kikarsiktet
  enfield: { gevar: 'enfield.glb', hander: 'enfield_hander.glb' }, springfield: { gevar: 'springfield.glb', hander: 'springfield_hander.glb' },
  kar98k: { gevar: 'kar98k.glb', hander: 'kar98k_hander.glb', sikte: 'kar98k_sikte.glb' }, granat: { gevar: 'granat.glb', hander: 'granat_hander.glb' },
  garand: { gevar: 'garand.glb', hander: 'garand_hander.glb' }, mg42: { gevar: 'mg42.glb', hander: 'mg42_hander.glb' },      // garand används både med rödpunkt och med järnsikte
  g43: { gevar: 'g43.glb', hander: 'g43_hander.glb', sikte: 'g43_sikte.glb' }, thompson: { gevar: 'thompson.glb', hander: 'thompson_hander.glb' }, carbine: { gevar: 'carbine.glb', hander: 'carbine_hander.glb' }, bar: { gevar: 'bar.glb', hander: 'bar_hander.glb' }, colt: { gevar: 'colt.glb', hander: 'colt_hander.glb' }, p38: { gevar: 'p38.glb', hander: 'p38_hander.glb' }, garandm84: { gevar: 'garandm84.glb', hander: 'garandm84_hander.glb', sikte: 'garandm84_sikte.glb' },
  skaftgranat: { gevar: 'skaftgranat.glb' }          // motspelarens granat i en duell: motspelaren syns som tysk soldat. Används bara i luften och på marken
};
// Måtten som skiljer sig från raden i vapenlista.js. drag = så stor del av vägen slutstycket går bakåt när man siktar (hela vägen kommer kulan på handtaget 5 cm från ögat). lyft = så stor del av varvet handtaget vrids upp när man siktar.
// Ögat ligger 10,5 cm bakom linsen, som på de gamla: närmare än så försvinner linsen i rekylen.
const MATT = {
  enfield: { hall: [[0.143, -0.355, -0.466, 0.132, 0.092, -0.05], [0.246, -0.249, -0.462, 0.064, 0.158, -0.05], [0.121, -0.256, -0.337, 0.064, 0.071, -0.05], [0.197, -0.193, -0.336, 0.027, 0.117, -0.05]], laddaHall: [[0.07, -0.3, -0.52, 0.1, 0.2, 0.46], [0.05, -0.21, -0.6, 0.02, 0.22, 0.45], [0.07, -0.24, -0.42, 0.08, 0.2, 0.46]], oga: [-0.009, 0.2005, 0.386], lins: [0.281, 0.0121], mynning: [-0.009, 0.1485, -0.5775], bakpunkt: [-0.009, 0.14, 0.2], hylsport: [0.006, 0.162, 0.142], bultLjud: 2.2, drag: 0.5 },
  springfield: { hall: [[0.144, -0.365, -0.431, 0.135, 0.091, -0.05], [0.25, -0.256, -0.427, 0.067, 0.157, -0.05], [0.121, -0.263, -0.301, 0.067, 0.07, -0.05], [0.2, -0.199, -0.3, 0.029, 0.116, -0.05]], laddaHall: [[0.07, -0.3, -0.52, 0.1, 0.2, 0.46], [0.05, -0.21, -0.6, 0.02, 0.22, 0.45], [0.07, -0.24, -0.42, 0.08, 0.2, 0.46]], oga: [-0.009, 0.223, 0.3], lins: [0.195, 0.0145], mynning: [-0.009, 0.1485, -0.557], bakpunkt: [-0.009, 0.15, 0.2], hylsport: [0.008, 0.168, 0.13], bultLjud: 2.2, drag: 0.33 },
  kar98k: { hall: [[0.143, -0.356, -0.417, 0.127, 0.089, -0.05], [0.25, -0.247, -0.413, 0.059, 0.155, -0.05], [0.12, -0.253, -0.288, 0.059, 0.069, -0.05], [0.199, -0.189, -0.286, 0.022, 0.115, -0.05]], laddaHall: [[0.07, -0.3, -0.52, 0.1, 0.2, 0.46], [0.05, -0.21, -0.6, 0.02, 0.22, 0.45], [0.07, -0.24, -0.42, 0.08, 0.2, 0.46]], oga: [-0.009, 0.2, 0.3165], lins: [0.2115, 0.0145], mynning: [-0.009, 0.151, -0.5636], bakpunkt: [-0.009, 0.143, 0.2], hylsport: [0.008, 0.163, 0.09], bultLjud: 2.2, drag: 0.4, lyft: 0.4 },
  garand: { hall: [[0.147, -0.368, -0.386, 0.126, 0.088, -0.05], [0.257, -0.257, -0.382, 0.058, 0.154, -0.05], [0.124, -0.263, -0.257, 0.057, 0.068, -0.05], [0.204, -0.198, -0.255, 0.02, 0.114, -0.05]], laddaHall: [[0.07, -0.3, -0.52, 0.1, 0.2, 0.46], [0.05, -0.21, -0.6, 0.02, 0.22, 0.45], [0.07, -0.24, -0.42, 0.08, 0.2, 0.46]], oga: [-0.0127, 0.221, 0.275], lins: [-0.048, 0.0185], mynning: [-0.0127, 0.1617, -0.5398], bakpunkt: [-0.0127, 0.15, 0.2], hylsport: [0.004, 0.172, 0.1], bultLjud: 2.2 },
  garandjarn: { hall: [[0.147, -0.368, -0.386, 0.126, 0.088, -0.05], [0.257, -0.257, -0.382, 0.058, 0.154, -0.05], [0.124, -0.263, -0.257, 0.057, 0.068, -0.05], [0.204, -0.198, -0.255, 0.02, 0.114, -0.05]], laddaHall: [[0.07, -0.3, -0.52, 0.1, 0.2, 0.46], [0.05, -0.21, -0.6, 0.02, 0.22, 0.45], [0.07, -0.24, -0.42, 0.08, 0.2, 0.46]], fil: 'garand', oga: [-0.0127, 0.18654, 0.36], lut: 0.00157, lins: null, korn: [[-0.0127, 0.1873, -0.504], [0.003, 0.0016, 0.002]], mynning: [-0.0127, 0.1617, -0.5398], bakpunkt: [-0.0127, 0.15, 0.2], hylsport: [0.004, 0.172, 0.1], bultLjud: 2.2 },
  // magbyte: vänster hand byter magasin och höger hand håller kvar greppet. oppet: slutstycket står bakåt när vapnet är redo och går fram vid skott (klippet slutstycke börjar då med bakåt). tomFram: slutstycket står framåt när magasinet är slut. laddaPose: vapnets läge vid omladdning. springPose: läget när man springer.
  g43: { hall: [[0.145, -0.359, -0.423, 0.131, 0.091, -0.05], [0.252, -0.25, -0.419, 0.063, 0.157, -0.05], [0.122, -0.256, -0.294, 0.063, 0.07, -0.05], [0.201, -0.192, -0.292, 0.025, 0.116, -0.05]], laddaHall: [[0.08, -0.255, -0.61, 0.13, 0.29, 0.09], [0.06, -0.2, -0.62, 0.12, 0.3, 0.1]], oga: [-0.009, 0.204, 0.33], lins: [0.2225, 0.0145], mynning: [-0.009, 0.1485, -0.5518], bakpunkt: [-0.009, 0.14, 0.2], hylsport: [0.002, 0.17, 0.06], bultLjud: 2.43, magbyte: true, laddaPose: [0.06, -0.2, -0.62, 0.12, 0.3, 0.1] },
  thompson: { hall: [[0.142, -0.346, -0.482, 0.128, 0.092, -0.05], [0.244, -0.241, -0.478, 0.06, 0.158, -0.05], [0.12, -0.247, -0.353, 0.06, 0.072, -0.05], [0.196, -0.186, -0.352, 0.022, 0.117, -0.05]], laddaHall: [[0.08, -0.255, -0.61, 0.13, 0.29, 0.09], [0.06, -0.2, -0.62, 0.12, 0.3, 0.1]], oga: [-0.009, 0.1673, 0.5], lut: 0.0011, lins: null, korn: [[-0.009, 0.1689, -0.1535], [0.0026, 0.0014, 0.002]], mynning: [-0.009, 0.1485, -0.1652], bakpunkt: [-0.009, 0.14, 0.2], hylsport: [0.006, 0.15, 0.14], bultLjud: 1.84, magbyte: true, oppet: true, laddaPose: [0.06, -0.2, -0.62, 0.12, 0.3, 0.1] },
  carbine: { hall: [[0.138, -0.354, -0.507, 0.135, 0.091, -0.05], [0.239, -0.251, -0.502, 0.067, 0.157, -0.05], [0.117, -0.257, -0.378, 0.067, 0.071, -0.05], [0.191, -0.197, -0.376, 0.029, 0.116, -0.05]], laddaHall: [[0.08, -0.255, -0.61, 0.13, 0.29, 0.09], [0.06, -0.2, -0.62, 0.12, 0.3, 0.1]], oga: [-0.009, 0.17265, 0.36], lut: 0.0012, lins: null, korn: [[-0.009, 0.1741, -0.3435], [0.0026, 0.0014, 0.002]], mynning: [-0.009, 0.1485, -0.3627], bakpunkt: [-0.009, 0.14, 0.2], hylsport: [0.004, 0.16, 0.125], bultLjud: 2.33, magbyte: true, laddaPose: [0.06, -0.2, -0.62, 0.12, 0.3, 0.1] },
  bar: { hall: [[0.143, -0.324, -0.43, 0.11, 0.09, -0.05], [0.248, -0.216, -0.428, 0.042, 0.156, -0.05], [0.12, -0.222, -0.303, 0.043, 0.069, -0.05], [0.198, -0.159, -0.303, 0.006, 0.115, -0.05]], laddaHall: [[0.08, -0.255, -0.61, 0.13, 0.29, 0.09], [0.06, -0.2, -0.62, 0.12, 0.3, 0.1]], oga: [-0.009, 0.1824, 0.46], lut: 0.0026, lins: null, gomHand: true, korn: [[-0.009, 0.179, -0.5385], [0.0026, 0.0014, 0.002]], mynning: [-0.009, 0.1485, -0.6533], bakpunkt: [-0.009, 0.14, 0.2], hylsport: [0.004, 0.152, 0.085], bultLjud: 2.6, magbyte: true, oppet: true, tomFram: true, laddaPose: [0.06, -0.2, -0.62, 0.12, 0.3, 0.1] },
  garandm84: { hall: [[0.148, -0.368, -0.387, 0.126, 0.091, -0.05], [0.257, -0.257, -0.382, 0.058, 0.157, -0.05], [0.124, -0.263, -0.257, 0.058, 0.07, -0.05], [0.204, -0.198, -0.255, 0.02, 0.116, -0.05]], laddaHall: [[0.07, -0.3, -0.52, 0.1, 0.2, 0.46], [0.05, -0.21, -0.6, 0.02, 0.22, 0.45], [0.07, -0.24, -0.42, 0.08, 0.2, 0.46]], oga: [-0.032, 0.205, 0.36], lins: [0.2185, 0.014], mynning: [-0.009, 0.1617, -0.5398], bakpunkt: [-0.009, 0.15, 0.2], hylsport: [0.004, 0.172, 0.1], bultLjud: 2.28 },
  // visaHand: båda händerna syns även när man siktar med telefonen stående
  colt: { laddaHall: [[0.08, -0.255, -0.61, 0.13, 0.29, 0.09], [0.06, -0.2, -0.62, 0.12, 0.3, 0.1]], oga: [-0.009, 0.1662, 0.7], lut: 0.0018, lins: null, visaHand: true, korn: [[-0.009, 0.1648, 0.0935], [0.0024, 0.0014, 0.002]], mynning: [-0.009, 0.1485, 0.0847], bakpunkt: [-0.009, 0.14, 0.3], hylsport: [0.004, 0.16, 0.205], bultLjud: 1.84, magbyte: true, laddaPose: [0.06, -0.2, -0.62, 0.12, 0.3, 0.1], springPose: [0.05, -0.18, -0.72, 0.55, 0.25, 0.05] },
  p38: { laddaHall: [[0.08, -0.255, -0.61, 0.13, 0.29, 0.09], [0.06, -0.2, -0.62, 0.12, 0.3, 0.1]], oga: [-0.009, 0.1655, 0.7], lut: 0.0018, lins: null, visaHand: true, korn: [[-0.009, 0.1633, 0.1]  , [0.0024, 0.0014, 0.002]], mynning: [-0.009, 0.1485, 0.0921], bakpunkt: [-0.009, 0.14, 0.3], hylsport: [-0.012, 0.162, 0.24], bultLjud: 1.84, magbyte: true, laddaPose: [0.06, -0.2, -0.62, 0.12, 0.3, 0.1], springPose: [0.05, -0.18, -0.72, 0.55, 0.25, 0.05] },
  // lagen: vapnets läge i kamerans mått [x, y, z, lutning upp, vridning vänster, rollning]. Kulsprutan bärs nere vid höften, stöds mot knät och står på benstödet när man ligger.
  mg42: { hall: [[0.145, -0.384, -0.23, 0.131, 0.081, -0.05], [0.264, -0.263, -0.226, 0.063, 0.147, -0.05]], laddaHall: [[0.12, -0.36, -0.67, 0.14, 0.25, 0], [0.12, -0.31, -0.68, 0.12, 0.25, 0]], oga: [-0.009, 0.2279, 0.5], lut: 0.0042, lins: null, korn: [[-0.009, 0.2289, -0.4245], [0.0026, 0.0018, 0.002]], mynning: [-0.009, 0.1485, -0.614], bakpunkt: [-0.009, 0.12, 0.25], hylsport: [-0.009, 0.105, 0.11], bultLjud: 3.1,
    lagen: { hoft: [0.21, -0.40, -0.70, 0.09, 0.20, 0], kna: [0.16, -0.37, -0.66, 0.06, 0.12, 0], ligg: [0.10, -0.215, -0.62, 0.0, 0.06, 0], ladda: [0.12, -0.31, -0.68, 0.12, 0.25, 0], laddaLigg: [0.12, -0.205, -0.7, 0, 0.14, 0] } }
};
export const LADDA_NY = [0.05, -0.21, -0.6, 0.02, 0.22, 0.45];      // gevärets läge vid omladdning: vridet så att man ser handen, patronen och slutstycket bredvid kikarsiktet
const GOM_HAND_I_SIKTE = true;                                       // höger hand visas inte när slutstycket dras medan man siktar (den fyller annars en tredjedel av skärmen)
const STAENDE = { enfield: 0.03, springfield: 0.03, kar98k: 0.055, garand: 0.03, garandjarn: 0.02, mg42: 0.06, g43: 0.065, thompson: 0.02, carbine: 0.02, bar: 0.05, colt: 0, p38: 0, garandm84: 0.06 };   // så mycket längre bort hålls siktet när telefonen är upprätt (meter). Annars skymmer geväret mer än en tredjedel av skärmen
const ARM = { ner: 0.6, hand: 0.8, led: 0.7 };      // höger arm vid omladdning. ner = så brant ska underarmen peka ner mot armbågen (0.5 = 30 grader). hand = så mycket handen högst vrids kring fingertopparna (radianer). led = så mycket handleden högst viks
// Kastet runt ett hushörn med en hand (js/hornkast.js). Handen går från hållningen till platsen där granaten släpps (T.hornArm.mal) lika långt som
// telefonen har vridits. Efter släppet följer den med en bit runt hörnet och tas sedan ner ur bild.
const HORNARM = { hall: [-0.05, -0.02, -0.01],      // så mycket flyttas handen medan man håller in (m), så att den syns bredvid husets kant
  nicka: -0.45, nickaLigg: 0.1, vrid: 0.12,          // underarmens vridning när handen är framme (rad): neråt (stående och på knä, och liggande), och i sidled
  efter: [0.13, 0.02, -0.05], foljer: 0.12,          // så långt följer handen med efter släppet (m, mot hörnet) och på så lång tid (s)
  ner: [0.1, -0.55, 0.25], nerFran: 0.16, nerTid: 0.3,      // sedan tas den ner (m), från den här tiden och på så lång tid (s)
  oppen: 0.205, takt: 0.25,                          // fingrarna öppnas: klippet kast från den här tiden, i den här takten
  byt: 0.16, sank: 0.4 };                            // håller man redan granaten när man kommer till ett hörn till vänster byts handen: ner ur bild på så lång tid (s), så här långt (m), och upp på andra sidan
const GRANAT_FRAM = 0.62;                                          // så lång tid tar det att få fram granaten och dra ringen (klippet är 1,2 s och spelas fortare)
const mjuk = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x), del = (t, a, b) => mjuk((t - a) / (b - a)), klam = (x, a, b) => Math.max(a, Math.min(b, x));

// Hur mycket vapnet ska sänkas (0–1) när pipan höjs undan ett hinder. Annars fyller ärmarna skärmen. Uppmätt: under gränsen täcks högst 30 % av skärmen.
const TAK_STA = [[0, 1.4], [0.1, 1.03], [0.2, 0.63], [0.3, 0.42], [0.4, 0.23]], TAK_LIGG = [[0, 1.4], [0.1, 1.03], [0.2, 0.42], [0.3, 0.23], [0.4, 0.23]];
export function hindersank(drag, vinkel, ligg) {
  if (vinkel <= 0) return 0; const t = ligg ? TAK_LIGG : TAK_STA; let tak = t[t.length - 1][1];
  for (let i = 1; i < t.length; i++) if (drag <= t[i][0]) { const k = (drag - t[i - 1][0]) / (t[i][0] - t[i - 1][0]); tak = t[i - 1][1] + (t[i][1] - t[i - 1][1]) * k; break; }
  return mjuk((vinkel - tak) / 0.45);
}

// Hämtar filerna. Det valda geväret hämtas och packas upp direkt. De andra hämtas ett i taget när spelet har startat och läggs undan som de är (packade, 1-2 MB styck). Granaterna och händernas bilder packas upp direkt.
// Ger { handytor, granat, skaftgranat, packat: { enfield: { gevar, hander, sikte }, … }, tolka, start } med bara det som gick att hämta helt.
export async function hamtaNya(laddare, vald = null, vilka = Object.keys(NYA)) {
  const ut = { packat: {}, tolka: laddare.tolka, start: null }, ytor = laddare.glb(MAPP + HANDYTOR);
  const senare = id => { let p = null; return () => p || (p = hamta(id).then(g => { if (!g) p = null; return g; })); };       // hämtas när någon ber om det. Ett misslyckat försök glöms, så att nästa försöker igen
  const hamta = async id => { const f = NYA[id], namn = Object.keys(f), g = await Promise.all(namn.map(n => laddare[GEVAR(id) ? 'packad' : 'glb'](MAPP + f[n]))); return g.every(Boolean) ? Object.fromEntries(namn.map((n, i) => [n, g[i]])) : null; };
  await Promise.all(vilka.map(async id => {
    if (GEVAR(id) && vald && id !== filnamnFor(vald)) { ut.packat[id] = senare(id); return; }       // hämtas i bakgrunden när spelet har startat, eller direkt om spelaren väljer det
    const g = await hamta(id); if (g) (GEVAR(id) ? ut.packat : ut)[id] = g; else if (GEVAR(id) && laddare.delat) ut.packat[id] = senare(id);       // nätet svek: går att försöka igen
  }));
  // laddare.delat: varje vapen ligger i en egen fil på nätet (sidan med egen länk). Då hämtas ett vapen först när det väljs, inte i bakgrunden.
  ut.resten = async () => { if (laddare.delat) return; for (const id of Object.keys(ut.packat)) await hamtaKlart(ut, id); };
  // Finns vapnets filer redan här? (Ett vapen utan nya filer räknas som att det finns: då används den gamla modellen.)
  ut.iMinnet = id => typeof ut.packat[filnamnFor(id)] !== 'function';
  // Hämtar vapnets filer om de inte redan är här. Ger false om nätet svek och det går att försöka igen (bara när vapnen ligger i egna filer).
  ut.hamta = async id => { const fil = filnamnFor(id), p = ut.packat[fil]; if (typeof p !== 'function') return true; const g = await p().catch(() => null); if (ut.packat[fil] === p) { if (g) ut.packat[fil] = g; else if (!laddare.delat) delete ut.packat[fil]; } return !!g || !laddare.delat; };
  const y = await ytor; if (!y) return {}; ut.handytor = y;       // utan handbilderna blir händerna grå: använd då de gamla gevären
  const fil = filnamnFor(vald); if (ut.packat[fil] && typeof ut.packat[fil] !== 'function') { const f = await packaUpp(ut, fil); if (f) ut.start = { fil, f }; }
  return ut;
}
const GEVAR = id => Object.keys(MATT).some(k => filnamnFor(k) === id), filnamnFor = id => MATT[id] ? MATT[id].fil || id : id;
// Filerna som hör till varje vapen: { garand: ['modeller/nya/garand.glb', …], … }. Bygget (verktyg/bygg_lank.mjs) lägger varje vapen i ett eget paket efter den här listan.
export const vapenpaket = () => Object.fromEntries(Object.keys(NYA).filter(GEVAR).map(fil => [fil, Object.values(NYA[fil]).map(n => MAPP + n)]));
async function hamtaKlart(filer, fil) {       // ser till att filerna ligger i minnet. Saknas någon tas vapnet bort ur listan, och den gamla modellen används
  const p = filer.packat[fil]; if (typeof p !== 'function') return p; const g = await p().catch(() => null);
  if (filer.packat[fil] === p) { if (g) filer.packat[fil] = g; else delete filer.packat[fil]; } return g;
}
async function packaUpp(filer, fil) {
  const p = await hamtaKlart(filer, fil); if (!p) return null; const namn = Object.keys(p);
  try { const g = await Promise.all(namn.map(n => filer.tolka(p[n], MAPP + NYA[fil][n]))); return Object.fromEntries(namn.map((n, i) => [n, g[i]])); }
  catch (e) { console.warn('Kunde inte packa upp', fil, e); return null; }
}

// Trä på nära håll: vapnens bilder räcker inte när kolven ligger intill ögat. Fina fibrer längs vapnet räknas fram i ytan, bara på trä (brunt och inte metall),
// och träet görs mattare. Fibrerna tonas bort när de blir mindre än en bildpunkt. Inga fler bilder i minnet.
function traYta(m) {
  m.customProgramCacheKey = () => 'vapentra1';
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTra;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTra = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vTra;
float traH(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float traN(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(traH(i), traH(i + vec3(1, 0, 0)), f.x), mix(traH(i + vec3(0, 1, 0)), traH(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(traH(i + vec3(0, 0, 1)), traH(i + vec3(1, 0, 1)), f.x), mix(traH(i + vec3(0, 1, 1)), traH(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
{ float tra = (1.0 - smoothstep(0.1, 0.4, metalnessFactor)) * smoothstep(1.3, 1.8, diffuseColor.r / max(0.002, diffuseColor.b));
  if (tra > 0.01) { vec3 tp = vTra + 20.0; float tw = length(fwidth(vTra.xy));
    float t1 = (traN(tp * vec3(1300.0, 1300.0, 9.0)) - 0.5) * (1.0 - smoothstep(0.0003, 0.0009, tw)), t2 = (traN(tp * vec3(380.0, 380.0, 3.0)) - 0.5) * (1.0 - smoothstep(0.001, 0.003, tw));
    diffuseColor.rgb *= 1.0 + tra * (t1 * 0.42 + t2 * 0.38); roughnessFactor = mix(roughnessFactor, clamp(max(roughnessFactor, 0.7) - t1 * 0.2, 0.0, 1.0), tra); } }`);
  };
}

// vm = gruppen som följer geväret. rigg = gruppen i kamerans mått (granaten ligger där).
export function skapaVapenhander(THREE, { filer = {}, vm, rigg, linsbild }) {
  const nya = {}, delade = {}, packat = filer.packat || {}, siktcache = {}; let aktiv = null, vald = null;
  // Händernas tre bilder är samma för alla gevär och ligger i en egen fil. Alla händer delar på dem, så att de bara ligger en gång i telefonens minne.
  function ytor(rot, hander, tra) {
    rot.traverse(n => {
      if (!n.isMesh) return; n.frustumCulled = false; n.castShadow = n.receiveShadow = false; const m = n.material; m.envMapIntensity = 0.9;
      for (const k of ['map', 'normalMap', 'roughnessMap']) if (m[k]) m[k].anisotropy = 4;
      if (tra && m.isMeshStandardMaterial && m.map && !m.transparent) traYta(m);          // tra: vapnet har trä (P38 har plastgrepp)
      if (hander) { m.side = THREE.DoubleSide; const nyckel = m.name || 'hand'; if (delade[nyckel]) n.material = delade[nyckel]; else delade[nyckel] = m; }
    });
  }
  if (filer.handytor) ytor(filer.handytor.scene, true);        // först av alla: det är de här ytorna som delas
  // Styr klippen i en fil: satt(namn → [vikt, tid])
  function spelare(gltf) {
    const mix = new THREE.AnimationMixer(gltf.scene), a = {}; for (const k of gltf.animations) { if (k.name === 'omladdning') k.tracks = k.tracks.filter(x => !x.name.startsWith('ben'));       // benstödet följer hur man står, inte omladdningen
      a[k.name] = mix.clipAction(k); a[k.name].play(); a[k.name].paused = true; a[k.name].setEffectiveWeight(0); }
    return { langd: n => a[n] ? a[n].getClip().duration : 0, satt(l) { for (const n in a) { const v = l[n]; a[n].setEffectiveWeight(v ? v[0] : 0); if (v) a[n].time = klam(v[1], 0, a[n].getClip().duration - 1e-4); } mix.update(0); } };
  }
  const leta = (rot, vad) => { let r = null; rot.traverse(n => { if (!r && vad(n)) r = n; }); return r; };

  function siktedel(id, g, f) {       // siktets egna delar (hårkors, vred) byggs en gång och flyttas till gevärets nya kopia
    const s = siktcache[id] || (siktcache[id] = byggSikte(id)); g.add(s.grupp); if (s.modellsikte) { if (f.sikte) { ytor(f.sikte.scene); g.add(f.sikte.scene); } const glas = leta(g, n => n.isMesh && n.material.name === 'lins'); if (glas) glas.visible = false; }
    return s;
  }
  function byggSikte(id) {
    if (id === 'garand') { const s = skapaSikte(THREE, linsbild); s.grupp.position.x = MATT.garand.oga[0]; return s; }
    if (!MATT[id].lins) {        // öppna riktmedel sitter på modellen. Kornet får en ljus topp, så att det syns mot en mörk häck
      const s = { grupp: new THREE.Group(), rattZoom: null, zoomId: null, uppdatera() {} }, m = new THREE.Mesh(new THREE.BoxGeometry(...MATT[id].korn[1]), new THREE.MeshBasicMaterial({ color: 0xe9dfb8 })); m.position.set(...MATT[id].korn[0]); m.frustumCulled = false; s.grupp.add(m); return s;
    }
    const m = MATT[id], val = { springfield: { typ: 'm1903', zoomId: 'springfieldZoom', front: 0.0155, langd: 0.05 }, enfield: { typ: 'mil', zoomId: 'enfieldZoom' }, kar98k: {}, g43: { zoomId: 'g43Zoom' }, garandm84: { typ: 'm84', zoomId: 'm84Zoom' } }[id], s = skapaKikarsikte(THREE, linsbild, val);
    if (id === 'springfield') {     // spelets eget sikte: flyttas till gevärets mitt, och fästena görs så långa att de når ner till låset
      s.grupp.position.x = m.oga[0]; const mat = new THREE.MeshStandardMaterial({ color: 0x34363a, roughness: 0.42, metalness: 0.85 });
      for (const [z, ner] of [[-0.035, 0.051], [0.085, 0.058]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.0118, ner - 0.038, 0.0138), mat); b.position.set(0, -(0.038 + ner) / 2, z); b.frustumCulled = false; s.grupp.add(b); }
      return s;
    }
    // Siktet finns som modell. Ur spelets sikte används bara linsbilden, hårkorset och zoomvredet.
    for (const n of [...s.grupp.children]) if (n.isMesh && !n.material.isMeshBasicMaterial) s.grupp.remove(n); else if (n.isMesh) n.scale.setScalar(m.lins[1] / 0.0145);
    s.grupp.position.set(m.oga[0], m.oga[1], m.lins[0] - 0.195 + 0.0006); s.modellsikte = true;
    return s;
  }
  const laddade = {};
  function del1(filnamn, f) {      // en modell med händer. Garand används av två val, så modellen byggs bara en gång
    if (laddade[filnamn]) return laddade[filnamn];
    const g = new THREE.Group(); g.name = 'nytt_' + filnamn; ytor(f.gevar.scene, false, filnamn !== 'p38'); ytor(f.hander.scene, true); g.add(f.gevar.scene, f.hander.scene); g.visible = false; vm.add(g);
    const ben = (rot, namn) => leta(rot, n => n.isBone && n.name === namn), bult = ben(f.gevar.scene, 'bolt'), handtag = ben(f.gevar.scene, 'bolthandle') || ben(f.gevar.scene, 'charginghandle'), underarm = ben(f.hander.scene, 'lowerarm_r');
    const n = { g, underarm, gevar: spelare(f.gevar), hander: spelare(f.hander), arm: ben(f.hander.scene, 'hand_r'), bult, handtag, bult0: null, handtag0: null, stallningar: f.hander.animations.some(k => k.name === 'kna') };
    n.fingrar = ['middle_01_r', 'thumb_03_r', 'index_03_r'].map(x => ben(f.hander.scene, x)); if (!n.fingrar.every(Boolean)) n.fingrar = null;
    n.justerade = [n.arm, underarm, bult, handtag].filter(Boolean).map(b => ({ ben: b, p: b.position.clone(), q: b.quaternion.clone() }));
    n.gevar.satt({ slutstycke: [1, 0] }); if (bult) n.bult0 = bult.position.clone(); if (handtag) n.handtag0 = [handtag.position.clone(), handtag.quaternion.clone()];       // slutstyckets plats när det är stängt
    // halvautomat: när i klippet slutstycket är längst bak
    n.bakTid = 0; if (bult) { let langst = 0; for (let t = 0; t < n.gevar.langd('slutstycke'); t += 0.01) { n.gevar.satt({ slutstycke: [1, t] }); const d = bult.position.distanceTo(n.bult0); if (d > langst + 1e-4) { langst = d; n.bakTid = t; n.bak = [bult, handtag].filter(Boolean).map(b => [b, b.position.clone(), b.quaternion.clone()]); } } n.gevar.satt({ slutstycke: [1, 0] });
      n.laddBak = 0; langst = n.bak ? n.bak[0][1].distanceTo(n.bult0) * 0.8 : 1; for (let t = 0; t < n.gevar.langd('omladdning'); t += 0.02) { n.gevar.satt({ omladdning: [1, t] }); if (bult.position.distanceTo(n.bult0) > langst) { n.laddBak = t; break; } } n.gevar.satt({ slutstycke: [1, 0] }); }       // laddBak = när handen har dragit slutstycket bakåt i omladdningen
    return laddade[filnamn] = n;
  }
  // --- Minnet: bara det valda gevärets bilder ligger uppackade. De andra ligger kvar som filer och packas upp när de väljs (en bråkdels sekund). ---
  function taFram(fil, f) {
    const n = del1(fil, f); for (const id of Object.keys(MATT)) if (filnamnFor(id) === fil) nya[id] = Object.assign(Object.create(n), { matt: MATT[id], ogaZ: MATT[id].oga[2], staende: STAENDE[id] || 0, sikte: siktedel(id, n.g, f) });
  }
  function slang(rot, rensaForm) {       // släpper allt som bara hör till den här modellen
    const kvar = Object.values(delade);
    rot.traverse(n => {
      if (!n.isMesh) return; if (rensaForm) { n.geometry.dispose(); if (n.skeleton) n.skeleton.dispose(); }
      for (const m of [n.material].flat()) if (!kvar.includes(m)) for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap']) if (m[k] && m[k] !== linsbild) { m[k].dispose(); const b = m[k].image; if (b && b.close) b.close(); }
    });
  }
  function laggUndan(fil) {
    const n = laddade[fil]; if (!n) return; delete laddade[fil];
    for (const id in nya) if (filnamnFor(id) === fil) { nya[id].sikte.grupp.removeFromParent(); if (aktiv === nya[id]) aktiv = null; delete nya[id]; }
    vm.remove(n.g); slang(n.g, true);
  }
  let hamtar = null;       // { fil, f }: geväret som packas upp just nu. f finns när det är klart
  function forbered(id) {
    const fil = filnamnFor(id); if (!packat[fil] || laddade[fil]) { if (hamtar && hamtar.f) slang2(hamtar.f); hamtar = null; return; } if (hamtar && hamtar.fil === fil) return;
    if (hamtar && hamtar.f) slang2(hamtar.f); const h = hamtar = { fil, f: null };
    h.lofte = packaUpp(filer, fil).then(f => { if (!f) delete packat[fil]; if (hamtar !== h) { if (f) slang2(f); return; } if (f) h.f = f; else hamtar = null; });       // gick det inte att packa upp används den gamla modellen
  }
  const slang2 = f => { for (const k in f) slang(f[k].scene, true); };
  const finns = id => !!(MATT[id] && packat[filnamnFor(id)]), klar = id => !finns(id) || !!laddade[filnamnFor(id)] || !!(hamtar && hamtar.fil === filnamnFor(id) && hamtar.f);
  if (filer.start) taFram(filer.start.fil, filer.start.f); if (filer.resten) setTimeout(filer.resten, 4000);
  let gr = null; if (filer.granat) { const f = filer.granat, g = new THREE.Group(); ytor(f.gevar.scene); ytor(f.hander.scene, true); g.add(f.gevar.scene, f.hander.scene); g.visible = false; rigg.add(g); gr = { g, v: false, byt: 0, delar: [spelare(f.gevar), spelare(f.hander)], kropp: leta(f.gevar.scene, n => n.isMesh && /kropp/.test(n.name)) }; if (gr.kropp) { gr.kropp.geometry.computeBoundingBox(); gr.mitt = gr.kropp.geometry.boundingBox.getCenter(new THREE.Vector3()); } }
  // Granaten i luften och på marken: samma form och ytor som i handen, så den kostar inget extra bildminne.
  function flygande(id) {
    const f = filer[id], k = f && leta(f.gevar.scene, n => n.isMesh && /kropp/.test(n.name)); if (!k) return null; if (id !== 'granat') ytor(f.gevar.scene);
    k.geometry.computeBoundingBox(); const b = k.geometry.boundingBox, s = b.getSize(new THREE.Vector3()), axel = s.y >= s.x && s.y >= s.z ? 'y' : s.x >= s.z ? 'x' : 'z';
    return { axel: new THREE.Vector3(axel === 'x' ? 1 : 0, axel === 'y' ? 1 : 0, axel === 'z' ? 1 : 0), ny() { const m = new THREE.Mesh(k.geometry, k.material); m.castShadow = true; return m; } };
  }
  const flyg = { egen: flygande('granat'), mot: flygande('skaftgranat') };

  // Vid ett hörn till vänster är det vänster hand som kastar (T.hornArm.vanster): samma arm och samma granat, spegelvända. Byts handen medan granaten
  // syns tas den ner ur bild och kommer upp på andra sidan. Medan man kastar byts den aldrig.
  function valjKasthand(T, dt) {
    const vill = !!(T.hornArm && T.hornArm.vanster); if (!gr.g.visible || T.kastFas > 0) { gr.v = vill; gr.byt = 0; }
    else if (vill !== gr.v) { gr.byt += dt / HORNARM.byt; if (gr.byt >= 1) { gr.byt = 1; gr.v = vill; } } else gr.byt = Math.max(0, gr.byt - dt / HORNARM.byt);
    gr.g.scale.x = gr.v ? -1 : 1;
  }
  // Armen runt ett hushörn. sen = tid sedan släppet (s), negativt innan. Handens plats i klippet mäts på granaten i handen, så att den hamnar precis där den som flyger börjar.
  const haP = new THREE.Vector3(), haM = new THREE.Vector3(), haQ = new THREE.Quaternion(), haE = new THREE.Euler();
  function armRuntHornet(T, sen, kastat) {
    const g = gr.g, h = T.hornArm, k = h ? Math.max(h.k, kastat ? 1 : 0) : 0, sv = gr.v ? -1 : 1, nere = HORNARM.sank * mjuk(gr.byt); g.position.set(0, 0, 0); g.quaternion.identity(); if (k < 0.001 || !h.mal || !gr.mitt) { g.position.y = -nere; return; }
    rigg.updateWorldMatrix(true, false); g.updateMatrixWorld(true); haP.copy(gr.mitt); gr.kropp.localToWorld(haP); rigg.worldToLocal(haP); rigg.worldToLocal(haM.set(...h.mal));
    const r = kastat ? 1 : h.runt, s = r * r * (3 - 2 * r), A = HORNARM, f = sen > 0 ? del(sen, 0, A.foljer) : 0, n = sen > 0 ? del(sen, A.nerFran, A.nerFran + A.nerTid) : 0;
    haM.x += h.sida * (A.efter[0] * f + A.ner[0] * n); haM.y += A.efter[1] * f + A.ner[1] * n; haM.z += A.efter[2] * f + A.ner[2] * n;
    haQ.setFromEuler(haE.set((h.ligg ? A.nickaLigg : A.nicka) * s, A.vrid * sv * s, 0, 'YXZ')); g.quaternion.copy(haQ);
    haM.sub(haP).multiplyScalar(s); haM.x += sv * A.hall[0] * k * (1 - s); haM.y += (A.hall[1] * k - nere) * (1 - s); haM.z += A.hall[2] * k * (1 - s); haM.add(haP); g.position.copy(haM).sub(haP.applyQuaternion(haQ));
  }

  // Geväret är vridet vid omladdning, och då kan armen komma in från sidan eller uppifrån. Här sänks armbågen i bild: handen vrids lite kring fingertopparna,
  // som stannar där de är, och underarmen läggs snett nedåt höger. Handleden hålls så rak det går.
  const nyV = () => new THREE.Vector3(), nyQ = () => new THREE.Quaternion(), vh = nyV(), vk = nyV(), va = nyV(), vt = nyV(), vt2 = nyV(), mot = nyV(), ax = nyV(), rq = nyQ(), hq = nyQ(), pq = nyQ(), eq = nyQ(), NOLL = nyQ();
  const vrid = (ben, e) => { ben.parent.getWorldQuaternion(pq); ben.quaternion.premultiply(eq.copy(pq).invert().multiply(e).multiply(pq)); };          // e = vridning i världens mått
  const begransa = (q, hogst) => { const v = 2 * Math.acos(Math.min(1, Math.abs(q.w))); if (v > hogst) q.slerp(NOLL, 1 - hogst / v); return q; };
  function sankArm(n, vikt) {
    if (!n.underarm || !n.fingrar || vikt <= 0) return; rigg.getWorldQuaternion(rq); n.arm.updateWorldMatrix(true, true);
    n.arm.getWorldPosition(vh); n.fingrar[0].getWorldPosition(vk).sub(vh).normalize(); va.set(0, 1, 0).applyQuaternion(n.underarm.getWorldQuaternion(hq));        // vk = handled mot knogar, va = handled mot armbåge
    ax.copy(va).applyQuaternion(hq.copy(rq).invert()); if (ax.y <= -ARM.ner) return;
    const k = Math.sqrt(1 - ARM.ner * ARM.ner); ax.y = 0; if (ax.x < 0.35) ax.x = 0.35; if (ax.z < 0.2) ax.z = 0.2; ax.normalize().multiplyScalar(k); ax.y = -ARM.ner; mot.copy(ax).applyQuaternion(rq);        // dit ska underarmen peka
    const e1 = hq.setFromUnitVectors(vk, vt.copy(mot).negate()); begransa(e1, ARM.hand); e1.slerp(NOLL, 1 - vikt);
    n.fingrar[1].getWorldPosition(vt); n.fingrar[2].getWorldPosition(vt2); vt.add(vt2).multiplyScalar(0.5);
    vrid(n.arm, e1); vt2.copy(vh).sub(vt).applyQuaternion(e1).add(vt); n.arm.position.copy(n.arm.parent.worldToLocal(vt2)); n.arm.updateWorldMatrix(false, true);
    n.fingrar[0].getWorldPosition(vk).sub(n.arm.getWorldPosition(vh)).normalize().negate(); va.set(0, 1, 0).applyQuaternion(n.underarm.getWorldQuaternion(pq));
    const bojd = vk.angleTo(mot); if (bojd > ARM.led) { ax.crossVectors(vk, mot).normalize(); mot.copy(vk).applyAxisAngle(ax, ARM.led); }          // handleden viks inte mer än så här
    const e2 = hq.setFromUnitVectors(va, mot); e2.slerp(NOLL, 1 - vikt); vrid(n.underarm, e2);
  }

  let andas = 0;
  return {
    get pa() { return finns(vald); }, get granat() { return !!(aktiv && gr); }, granatTid: GRANAT_FRAM, flyg, finns, klar, forbered,
    vantaKlar: async () => { while (hamtar && !hamtar.f) await hamtar.lofte; },       // för prov: väntar tills det valda geväret är uppackat
    matt: id => finns(id) ? MATT[id] : null, sikte: id => siktcache[id] || (siktcache[id] = byggSikte(id)),
    // Byter till geväret id om det är klart. Det förra släpps ur minnet först, så att två gevär aldrig ligger där samtidigt. Ger false om de gamla modellerna ska användas.
    valj(id) {
      vald = id; const fil = filnamnFor(id); if (finns(id) && !laddade[fil]) { if (klar(id)) { const h = hamtar; hamtar = null; for (const k of Object.keys(laddade)) laggUndan(k); taFram(fil, h.f); } else forbered(id); }
      if (!finns(id)) for (const k of Object.keys(laddade)) laggUndan(k);
      aktiv = nya[id] || null; for (const k in nya) { nya[k].g.visible = false; nya[k].sikte.grupp.visible = nya[k] === aktiv; } if (aktiv) aktiv.g.visible = true; if (gr) gr.g.visible = false; return finns(id);
    },
    // sank = hur långt ner geväret är medan granaten kastas (0–1)
    uppdatera(dt, T, D, bult) {
      if (!aktiv) return; andas = (andas + dt) % 2; const n = aktiv, G = {}, H = {}; let v = 0, namn = '', tid = 0;
      if (T.cykel >= 0) { namn = 'slutstycke'; tid = T.cykel * n.hander.langd(namn); v = del(T.cykel, 0, 0.06) * (1 - del(T.cykel, 0.94, 1)); }
      else if (T.laddar >= 0) { namn = 'omladdning'; tid = T.laddar / D.laddTid * n.hander.langd(namn); v = del(T.laddar, 0, 0.1) * (1 - del(T.laddar, D.laddTid - 0.1, D.laddTid)); }
      if (n.stallningar) {       // kulsprutan: greppet och benstödet följer hur man står
        const l = Math.max(T.liggK, T.stodK || 0), k = T.knaK * (1 - l),       // benstödet är utfällt liggande, och när vapnet står på en mur
        w = { vila: 1 - l - k, kna: k, sikte: l }; for (const x in w) { H[x] = [w[x] * (1 - v), andas]; G[x] = [w[x], andas]; }
      } else { H.vila = [(1 - T.ads) * (1 - v), andas]; H.sikte = [T.ads * (1 - v), andas]; }
      if (namn) { H[namn] = [v, tid]; G[namn] = [1, tid]; } else G.slutstycke = [1, D.repeter ? 0 : (n.matt.oppet && T.tom && !n.matt.tomFram ? 0 : bult || 0) * n.bakTid];       // bult = hur långt bak slutstycket är på en halvautomat (0–1)
      // Blandaren skriver bara de ben som har ändrats sedan förra bilden. Lägg därför tillbaka klippets egna lägen först, så att justeringarna nedan inte byggs på bild för bild.
      for (const x of n.justerade) { x.ben.position.copy(x.p); x.ben.quaternion.copy(x.q); }
      n.gevar.satt(G); n.hander.satt(H); for (const x of n.justerade) { x.p.copy(x.ben.position); x.q.copy(x.ben.quaternion); }
      if (T.laddar >= 0 && !D.repeter && n.bak && !n.matt.oppet && T.tom && tid < n.laddBak) for (const [b, p, q] of n.bak) { b.position.copy(p); b.quaternion.copy(q); } else if (T.laddar >= 0 && n.matt.oppet && !T.tom) n.bult.position.copy(n.bult0);       // tom halvautomat: slutstycket står redan bakåt när omladdningen börjar
      if (T.laddar >= 0 && !n.stallningar && !n.matt.magbyte) sankArm(n, v);
      const upp = (globalThis.innerHeight || 0) > (globalThis.innerWidth || 1); n.matt.oga[2] = n.ogaZ + (upp ? n.staende : 0);
      if (T.cykel >= 0 && T.ads > 0.3) {       // kortare drag och lägre handtag i sikte, så att kulan inte fyller bilden
        const s = del(T.ads, 0.3, 0.8); if (n.bult) n.bult.position.lerp(n.bult0, (1 - n.matt.drag) * s);
        if (n.handtag && n.matt.lyft) { const h = (1 - n.matt.lyft) * s; n.handtag.position.lerp(n.handtag0[0], h); n.handtag.quaternion.slerp(n.handtag0[1], h); }
      }
      if (n.arm) n.arm.scale.setScalar(GOM_HAND_I_SIKTE && T.ads > 0.6 && (T.cykel >= 0 || upp && !n.matt.visaHand || n.matt.gomHand) || !gr && T.kast >= 0 ? 0.001 : 1);
      if (!gr) return; const pa = T.kast >= 0, d = gr.delar; gr.g.visible = pa && !(T.kastFas === 0 && T.kast < 0.12) && T.kastFas < 3; n.g.visible = !(pa && T.kastSank > 0.97); if (!gr.g.visible) { valjKasthand(T, dt); return; }
      let k; if (T.kastFas === 0) { const t = (T.kast - 0.12) / (GRANAT_FRAM - 0.12); k = t < 1 ? ['ta_fram', t * 1.2] : T.arm > 0.02 ? ['bak', T.arm * 0.3] : ['vila', andas]; }
      else { const slapp = T.kastSlapp || 0.2, t = T.kastFas === 1 ? T.kast : 0.36 + T.kast; k = ['kast', t < slapp ? t / slapp * 0.15 : 0.15 + (t - slapp) * 1.1]; }
      const sen = (T.kastFas === 1 ? T.kast : 0.36 + T.kast) - (T.kastSlapp || 0.2), runtHornet = T.kastFas > 0 && T.kastHorn; if (runtHornet) k = sen < 0 ? ['vila', andas] : ['kast', HORNARM.oppen + Math.min(sen, 0.3) * HORNARM.takt];
      for (const x of d) x.satt({ [k[0]]: [1, k[1]] });
      valjKasthand(T, dt); armRuntHornet(T, runtHornet ? sen : -1, runtHornet);
    }
  };
}
