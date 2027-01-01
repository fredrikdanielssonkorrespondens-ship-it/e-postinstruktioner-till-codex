// Panorama 12 – betesdjurens ljud (Ko_Ljud och Hast_Ljud från ChatGPT): tuggandet i betet, frustningar, klövar och hovar. De råmar och gnäggar inte.
// Frustningen är en ledtråd: djuret gör den när den får syn på någon eller när det smäller, så den som lyssnar hör att något rör sig vid hagen.
import { slumpMellan } from './fagelregler.js';

export const KOLJUD = {
  mapp: 'modeller/ko/', filer: ['ko_beta', 'ko_frust_1', 'ko_frust_2', 'ko_klov_1', 'ko_klov_2', 'ko_klov_3'],
  beta: { fil: 'ko_beta', hel: 7, ref: 3.4, ut: 24, volym: 1, antal: 2 },      // lika lång som klippet Beta (s) och i takt med käken. De två närmaste hörs
  frust: { filer: ['ko_frust_1', 'ko_frust_2'], ref: 10, ut: 70, volym: 0.9, vakt: 0.75, sjalv: 0.14, efter: [0.35, 0.95], paus: 7, flock: 1.5 },      // vakt = så ofta när de märker någon, sjalv = när de bara lyfter huvudet
  // slag = när klövarna tar i marken i klippet (s), fore = så långt in i filen anslaget ligger
  klov: { filer: { gras: ['ko_klov_1', 'ko_klov_2', 'ko_klov_3'] }, Ga: { tid: 1.2, slag: [0, 0.242, 0.6, 0.842], ref: 2.6, ut: 12, volym: 0.45 }, Spring: { tid: 0.8, slag: [0.242, 0.358, 0.65, 0.767], ref: 8, ut: 46, volym: 0.85 }, fore: 0.043, antal: 2 }
};
// Hästen: hovarna låter olika på gräs och på grus. I traven tar två hovar i marken på en gång (par): två olika ljud, vart och ett svagare.
const nr = (n, a) => Array.from({ length: a }, (_, i) => `${n}_${i + 1}`);
export const HASTLJUD = {
  id: 'hast', mapp: 'modeller/hast/', filer: ['hast_beta', ...nr('hast_frust', 2), ...nr('hast_gras', 3), ...nr('hast_grus', 3)],
  beta: { ...KOLJUD.beta, fil: 'hast_beta' },
  frust: { ...KOLJUD.frust, filer: nr('hast_frust', 2), ref: 12, ut: 80, vakt: 0.8, sjalv: 0.18 },
  klov: { filer: { gras: nr('hast_gras', 3), hart: nr('hast_grus', 3) }, Ga: { tid: 1.2, slag: [0, 0.3, 0.6, 0.9], ref: 3, ut: 18, volym: 0.5 }, Spring: { tid: 0.8, slag: [0, 0.4], par: 0.71, ref: 9, ut: 55, volym: 0.9 },
    // den bundna hästen står kvar men trampar (stilla): rycket i repet, oron och hoven som skrapar
    Ryck: { tid: 1.4, slag: [0.725, 0.85], stilla: true, ref: 9, ut: 50, volym: 0.85 }, Orolig: { tid: 4, slag: [0.692, 1.658, 2.558, 3.625], stilla: true, ref: 4, ut: 28, volym: 0.55 }, Skrapa: { tid: 2.4, slag: [0.667, 1.867], stilla: true, ref: 4, ut: 28, volym: 0.5 }, fore: 0.032, antal: 2 }
};
export const DJURLJUD = { ko: KOLJUD, hast: HASTLJUD };
const HARDA = new Set(['grus', 'makadam', 'sten', 'klapper']);
// Passerade klippet tiden c på vägen från a till b? Klippet går runt efter T sekunder.
export const passerat = (a, b, c) => a <= b ? a < c && c <= b : c > a || c <= b;

// ljud = spelets ljud (js/ljud.js). underlag(x, z) = vad marken är (js/mark.js). djur = listan i js/betesdjur.js: { k: kon i hjorden, nu: klippet som går (time) }.
export function skapaKoljud({ ljud, slump = Math.random, art = 'ko', underlag = null }) {
  const V = DJURLJUD[art] || KOLJUD, namn = V.id || 'ko', minne = new Map(), pa = new Map(); let tid = 0, sistFrust = -99, sistFil = -1, sistKlov = -1;
  const huvudet = k => ({ x: k.x + Math.sin(k.v) * 1.15, y: (k.y || 0) + (k.lage === 'betar' ? 0.2 : 1.2), z: k.z - Math.cos(k.v) * 1.15 });
  const fas = d => d.nu && Number.isFinite(d.nu.time) ? d.nu.time : 0;
  const annan = (n, sist) => sist < 0 ? Math.floor(slump() * n) : (sist + 1 + Math.floor(slump() * (n - 1))) % n;
  // Slingorna som inte längre ska höras tonas ut och glöms.
  function tysta(valda) { for (const [id, t] of pa) { if (valda.has(id)) continue; ljud.S.slinga(namn + id, V.beta.fil, null); if (tid - t > 8) pa.delete(id); } }
  function uppdatera(dt, djur, px, pz) {
    tid += dt; const valda = new Set(); if (!djur) return tysta(valda);
    const nara = djur.filter(d => !d.k.dod).map(d => ({ d, l: Math.hypot(d.k.x - px, d.k.z - pz) })).sort((a, b) => a.l - b.l);
    nara.forEach(({ d, l }, plats) => {
      const k = d.k; let m = minne.get(k.id); if (!m) minne.set(k.id, m = { lage: k.lage, frust: 0, sist: -99, klipp: '', slag: 0 });
      // betet
      const ater = k.lage === 'ater';      // ur höhäcken: samma takt i käken men ett kortare klipp, så tiden räknas av reglerna (k.at)
      if ((ater || (k.lage === 'betar' && k.klipp === 'Beta')) && l < V.beta.ut && valda.size < V.beta.antal) { valda.add(k.id); pa.set(k.id, tid); ljud.S.slinga(namn + k.id, V.beta.fil, huvudet(k), { ...V.beta, fas: ater ? (k.at || 0) % V.beta.hel : fas(d) }); }
      // frustningen
      if (k.lage !== m.lage) { m.lage = k.lage; if (['lyfter', 'springer', 'reser', 'rycker'].includes(k.lage) && slump() < (k.hx !== null && k.hx !== undefined ? V.frust.vakt : V.frust.sjalv)) m.frust = slumpMellan(V.frust.efter, slump); }
      if (m.frust > 0 && (m.frust -= dt) <= 0) { m.frust = 0; if (l < V.frust.ut && tid - m.sist > V.frust.paus && tid - sistFrust > V.frust.flock) { m.sist = sistFrust = tid; sistFil = annan(2, sistFil); ljud.spela(V.frust.filer[sistFil], { pos: huvudet(k), ref: V.frust.ref, volym: V.frust.volym, slump: 0.1 }); } }
      // klövarna
      const S = V.klov[k.klipp]; if (!S || !(k.fart > 0.25 || S.stilla)) { m.klipp = ''; return; }
      const nu = (fas(d) + V.klov.fore * (k.takt || 1)) % S.tid, forr = m.slag; m.slag = nu; if (m.klipp !== k.klipp) { m.klipp = k.klipp; return; }
      if (plats < V.klov.antal && l < S.ut && S.slag.some(c => passerat(forr, nu, c % S.tid))) {
        const hart = V.klov.filer.hart && underlag && HARDA.has(underlag(k.x, k.z)), F = hart ? V.klov.filer.hart : V.klov.filer.gras;
        for (let i = S.par ? 2 : 1; i > 0; i--) { sistKlov = annan(3, sistKlov); ljud.spela(F[sistKlov], { pos: { x: k.x, y: (k.y || 0) + 0.1, z: k.z }, ref: S.ref, volym: S.volym * (S.par || 1), slump: 0.14 }); }
      }
    });
    tysta(valda);
  }
  return { uppdatera, nollstall() { minne.clear(); sistFrust = -99; } };
}
