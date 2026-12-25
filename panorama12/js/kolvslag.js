// Kolvslag i närstrid: en och samma rörelse för alla gevär. Bara vapnets läge styrs (händerna sitter fast i vapnet och följer med), så inget eget klipp behövs.
// Lägena är i kamerans mått, som POSE i vapen.js: [x, y, z, lutning upp, vridning vänster, rollning]. Eget arbete.
export const SLAG = { tid: 0.7, traff: 0.27, rackvidd: 1.6, vila: 0.35 };     // sekunder: hela rörelsen, när kolven träffar, (förslag) räckvidd i meter och paus innan nästa slag
const NYCKLAR = [        // [tid, läge]
  [0.13, [0.17, -0.2, -0.44, 0.34, 0.5, -0.25]],       // laddar upp: vapnet dras in och pipan lyfts åt vänster
  [0.27, [-0.3, -0.13, -0.74, 0.2, 1.42, -0.1]],       // träff: kolven svängs fram från höger
  [0.34, [-0.36, -0.15, -0.63, 0.16, 1.5, -0.06]],     // följer igenom
  [0.52, [0.04, -0.27, -0.54, 0.22, 0.62, -0.1]]       // på väg tillbaka
];
// Telefonen liggande: bilden är bredare, så vapnet hålls längre åt höger och vrids mindre. Annars syns ärmens slut.
const BRED = [
  [0.13, [0.17, -0.2, -0.44, 0.34, 0.4, -0.25]],
  [0.27, [-0.13, -0.12, -0.6, 0.2, 1.3, -0.1]],
  [0.34, [-0.17, -0.13, -0.57, 0.16, 1.34, -0.06]],
  [0.52, [0.1, -0.25, -0.52, 0.22, 0.55, -0.1]]
];
const KAMERA = [[0, 0, 0], [0.13, -0.012, 0.03], [0.27, 0.02, -0.05], [0.34, 0.024, -0.045], [0.7, 0, 0]];       // [tid, nick (+ uppåt), vridning (+ vänster)] i radianer: en liten rörelse med huvudet
const mjuk = x => x * x * (3 - 2 * x), snabb = x => x * x;       // slaget ökar farten ända fram till träffen
// bas = läget vapnet skulle ha haft utan slag (sex tal). Skriver läget vid tiden t i ut och lämnar tillbaka det. Börjar och slutar exakt i bas.
export function slagPose(t, bas, ut = [0, 0, 0, 0, 0, 0], liggande = (globalThis.innerWidth || 0) > (globalThis.innerHeight || 1)) {
  const N = liggande ? BRED : NYCKLAR;
  if (t <= 0 || t >= SLAG.tid) { for (let i = 0; i < 6; i++) ut[i] = bas[i]; return ut; }
  let k = 0; while (k < N.length && t > N[k][0]) k++;
  const a = k ? N[k - 1][1] : bas, ta = k ? N[k - 1][0] : 0, b = k < N.length ? N[k][1] : bas, tb = k < N.length ? N[k][0] : SLAG.tid;
  const f = (k === 1 ? snabb : mjuk)((t - ta) / (tb - ta)); for (let i = 0; i < 6; i++) ut[i] = a[i] + (b[i] - a[i]) * f; return ut;
}
// Huvudets rörelse vid tiden t: [nick, vridning]. Läggs ovanpå blicken, ändrar inte siktriktningen.
export function slagKamera(t, ut = [0, 0]) {
  ut[0] = ut[1] = 0; for (let k = 1; k < KAMERA.length; k++) if (t > KAMERA[k - 1][0] && t <= KAMERA[k][0]) { const f = mjuk((t - KAMERA[k - 1][0]) / (KAMERA[k][0] - KAMERA[k - 1][0])); for (let i = 0; i < 2; i++) ut[i] = KAMERA[k - 1][i + 1] + (KAMERA[k][i + 1] - KAMERA[k - 1][i + 1]) * f; }
  return ut;
}
