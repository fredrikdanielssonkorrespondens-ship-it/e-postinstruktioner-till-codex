// Panorama 12 – träffar: så mycket tar en kula, och så hindrar såren. Reglerna är Fredriks (27 december 2026):
// ett skott i huvudet fäller direkt. Var kulan än tar annars tål man fyra träffar, och den femte fäller. Efter den andra träffen når man
// högst 50 procent av farten och orken, efter den tredje högst 25 procent.
// Spelaren och datorns soldater har var sin rad, så att den ena kan ändras utan den andra. Båda telefonerna måste ha samma siffror.
export const TRAFFREGLER = {
  spelare: { kropp: 20, huvud: 200 },      // den som spelar, också motspelaren över nätet (av 100)
  soldat: { kropp: 20, huvud: 200 },       // kamraterna och datorns soldater
  kikare: { kropp: 100, lem: 50 },         // ett siktat skott genom kikaren mot datorns soldater: i kroppen fäller det direkt, i en arm eller ett ben fäller det andra (31 december). Den som spelar har kvar sina fem
  samma: 0.2,                              // kulor som tar i samma person inom så här många sekunder räknas som en träff. Annars fäller en enda skur från en kulspruta
  tak: [[40, 0.25], [60, 0.5]],            // [hälsa eller mindre, så stor del av full fart och full ork]. 60 = två träffar, 40 = tre
  huvud: { hojd: 0.1, sida: 0.12 }         // datorns soldater mot varandra: kulan tog i huvudet om den gick så här nära det (m). Mot en spelare räknas det alltid som kroppen
};
// Hur mycket en träff tar. del = 'huvud' | 'kropp' | 'ben', vem = 'spelare' | 'soldat' (den som träffas). Alla vapen slår lika hårt, men genom ett kikarsikte (kikare) räcker en träff i kroppen på datorns soldater.
export const traffskada = (del, vem = 'soldat', kikare = false) => kikare && vem === 'soldat' && del !== 'huvud' ? TRAFFREGLER.kikare[del === 'ben' || del === 'arm' ? 'lem' : 'kropp'] : TRAFFREGLER[vem][del === 'huvud' ? 'huvud' : 'kropp'];
// Så stor del av farten och orken har den som är sårad kvar (1 = allt).
export const sartak = halsa => { for (const [h, tak] of TRAFFREGLER.tak) if (halsa <= h + 1e-6) return tak; return 1; };
// Räknas träffen, eller hör den ihop med den förra? o = den som träffas (o.traffTid sparas där), tid = en klocka i sekunder. Huvudskott räknas alltid.
export function traffRaknas(o, mangd, tid, vem = 'soldat') {
  if (mangd > TRAFFREGLER[vem].kropp) return true; const d = tid - (o.traffTid ?? -99); if (d >= 0 && d < TRAFFREGLER.samma) return false; o.traffTid = tid; return true;
}
