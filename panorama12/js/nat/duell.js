// Panorama 12 – nät: duellens regler för två spelare. Ren logik: inget Three.js och ingen webbläsare (tester/duell.test.mjs).
//
// Vem bestämmer vad:
//   - Den som skjuter avgör om skottet träffade, mot det hen ser på sin skärm, och skickar en träff.
//   - Den som träffas äger sin egen hälsa och sin egen död. Hen godtar träffen bara om den gäller det liv hen lever just nu
//     och hen inte är skyddad. Sedan meddelar hen sitt läge.
//   - Varje spelare räknar bara sina egna dödsfall. Min poäng är motspelarens dödsfall. Då visar båda alltid samma poäng,
//     också när meddelanden dröjer.
//   - Matchens nummer: det högsta numret gäller. Den som ligger efter byter till det och börjar om från noll.
//   - Spelet äger "lever" och "hälsa". Den här delen läser dem bara (minHalsa) och ändrar dem aldrig själv. När spelaren ska
//     ställas på en ny plats säger den till med en händelse ('omstart' eller 'nymatch'), och spelet svarar med borjatOm().
//   - Skyddad är den som nyss har börjat eller börjat om, och den som inte spelar just nu (startsidan, introduktionen, menyn).
// Alla meddelanden här går på den säkra kanalen (de kommer fram, och i ordning).
export const DUELLVAL = {
  malPoang: 5,        // den som först har fällt motspelaren så många gånger vinner
  omstartTid: 4,      // sekunder från att man fälls tills man börjar om på en ny plats
  skyddTid: 3,        // sekunder skydd efter start och omstart. Skyddet upphör när man själv skjuter.
  skyddKort: 1,       // sekunder skydd när man kommer tillbaka från menyn
  statusTid: 2        // sekunder mellan lägesmeddelandena när inget händer
};
export const DELAR = ['huvud', 'kropp', 'ben'];
const MINNE = 'panorama12:duell', klamp = (v, a, b) => Math.min(b, Math.max(a, v));
const punkt = p => Array.isArray(p) && p.length === 3 && p.every(v => Number.isFinite(v) && Math.abs(v) < 5000) ? p.map(Number) : null;

// Väljer var man börjar om: inte där motspelaren ser en, och gärna långt bort. Bland de tre bästa platserna väljs en på måfå,
// så att motspelaren inte vet var man dyker upp. mot = motspelarens plats { x, z } eller null. ser(plats) = har motspelaren fri sikt dit?
export function valjPlats(platser, mot, ser = () => false, slump = Math.random, minst = 30) {
  const pa = n => Math.min(n - 1, Math.floor(slump() * n)); if (!mot) return platser[pa(platser.length)];
  const alla = platser.map(p => ({ p, d: Math.hypot(p.x - mot.x, p.z - mot.z) })).sort((a, b) => b.d - a.d), bra = alla.filter(k => k.d >= minst && !ser(k.p));
  return bra.length ? bra[pa(Math.min(3, bra.length))].p : alla[0].p;
}

// rum = rummets kod (för att minnas matchen över en omladdning), minne = { las(namn), spara(namn, text) } eller null.
export function skapaDuell({ val = DUELLVAL, rum = '', minne = null, nu = () => Date.now() } = {}) {
  let match = 1, liv = 1, dod = 0, lever = true, halsa = 100, skydd = 0, omstart = -1, fas = 'spel', aktiv = false, varitAktiv = false, sedanStatus = 99, brattom = true, andrad = false;
  const mot = { kand: false, match: 0, liv: 0, dod: 0, lever: true, halsa: 100, skydd: false };
  let ut = [], handelser = [], startar = false;
  // Efter en omladdning fortsätter matchen: mina dödsfall och matchens nummer minns telefonen i 12 timmar. Livet får ett nytt nummer,
  // så att en träff som var på väg mot det gamla livet inte räknas.
  if (minne) { try { const s = JSON.parse(minne.las(MINNE) || 'null'); if (s && s.rum === rum && nu() - s.tid < 12 * 3600e3) { match = Math.max(1, s.match | 0); dod = Math.max(0, s.dod | 0); liv = Math.max(1, (s.liv | 0) + 1); } } catch (e) { /* trasigt minne: börja om */ } }
  let lamnad = false; const spara = () => { if (minne && !lamnad) try { minne.spara(MINNE, JSON.stringify({ rum, match, dod, liv, tid: nu() })); } catch (e) { /* lagring avstängd */ } };
  const skyddad = () => skydd > 0 || !aktiv;
  const status = () => ({ t: 'st', m: match, l: liv, d: dod, h: Math.round(halsa), a: lever ? 1 : 0, s: skyddad() ? 1 : 0 });
  const poang = () => ({ jag: mot.match === match ? mot.dod : 0, mot: dod });
  const resultat = () => { const p = poang(); return { vann: p.jag > p.mot ? true : p.jag < p.mot ? false : null, ...p }; };       // vann: true, false eller null (oavgjort)
  function kollaSlut() {
    if (fas !== 'spel') return; const p = poang(); if (p.jag < val.malPoang && p.mot < val.malPoang) return;
    fas = 'slut'; omstart = -1; brattom = true; handelser.push({ typ: 'slut', ...resultat() });
  }
  function bytMatch(n, egen) {
    // Händelser och spelarens kropp kan ännu tillhöra förra omgången.
    handelser = []; ut = []; startar = true;
    match = n; dod = 0; liv++; skydd = val.skyddTid; omstart = -1; fas = 'spel'; Object.assign(mot, { kand: false, match: n, dod: 0 }); brattom = true; spara();    // mot.kand: vänta på motspelarens läge i den nya matchen
    if (egen) ut.push({ t: 'ny', m: n }); handelser.push({ typ: 'nymatch', egen, match: n });
  }
  function tagStatus(s) {
    const m = s.m | 0; if (m < 1) return;
    if (m > match) bytMatch(m, false);                                                    // motspelaren har börjat en ny match
    else if (m < match) { ut.push({ t: 'ny', m: match }); brattom = true; return; }          // motspelaren ligger efter: säg vilken match som gäller
    const kandFore = mot.kand && mot.match === match, fore = mot.dod;
    Object.assign(mot, { kand: true, match: m, liv: s.l | 0, dod: klamp(s.d | 0, 0, 999), lever: !!s.a, halsa: klamp(+s.h || 0, 0, 100), skydd: !!s.s });
    if (kandFore && mot.dod > fore && fas === 'spel') handelser.push({ typ: 'fallde', ...poang() });
    if (fas === 'slut' && mot.dod !== fore) handelser.push({ typ: 'slut', ...resultat() });      // båda föll samtidigt: resultatet rättas när motspelarens läge kommer
    // Avgör inte en seger innan en redan godtagen träff fått verka.
    if (!handelser.some(h => h.typ === 'traffad')) kollaSlut();
  }
  return {
    val, mot,
    get match() { return match; }, get liv() { return liv; }, get dod() { return dod; }, get lever() { return lever; }, get fas() { return fas; }, get poang() { return poang(); }, get resultat() { return resultat(); },
    get skyddad() { return skyddad(); }, get skyddKvar() { return skydd; }, get omstartKvar() { return omstart; }, get spelar() { return aktiv; },
    // Spelar jag just nu? Nej på startsidan, i introduktionen och i menyn: då är jag skyddad. När jag kommer in gäller skyddet en stund till.
    spelarNu(ja) { ja = !!ja; if (ja === aktiv) return; aktiv = ja; if (ja) skydd = Math.max(skydd, varitAktiv ? val.skyddKort : val.skyddTid); varitAktiv = varitAktiv || ja; brattom = true; },
    // Ge skydd en stund, till exempel när man kommer tillbaka efter att ha haft en annan app framme.
    skydda(tid = val.skyddTid) { skydd = Math.max(skydd, tid); brattom = true; },
    // Förbindelsen har kommit igång eller brutits.
    ansluten(ja) { mot.kand = false; if (ja) brattom = true; },
    // Ett meddelande från motspelaren. Allt som kommer utifrån kontrolleras.
    tagEmot(b, film = null) {
      if (!b || typeof b !== 'object') return;
      if (b.t === 'st') tagStatus(b);
      else if (b.t === 'ny') { if ((b.m | 0) > match) bytMatch(b.m | 0, false); }
      else if (b.t === 'tr') {
        if ((b.m | 0) === match && (b.l | 0) === liv && lever && !skyddad() && fas === 'spel') handelser.push({ typ: 'traffad', liv, film, del: DELAR.includes(b.del) ? b.del : 'kropp', fran: punkt(b.p), flyg: klamp(+b.f || 0, 0, 2), vapen: klamp(b.v | 0, 0, 255) });
        else brattom = true;                                                                // träffen gällde inte: skicka mitt läge så att motspelaren ser varför
      }
    },
    // Jag träffade motspelaren. del = 'huvud' | 'kropp' | 'ben', fran = var jag stod, flyg = kulans tid i luften (s), vapen = vapnets nummer i listan.
    traff(del, fran = null, flyg = 0, vapen = 0) {
      if (fas !== 'spel' || !mot.kand || mot.match !== match || !mot.lever || mot.skydd) return false;
      ut.push({ t: 'tr', m: match, l: mot.liv, del: DELAR.includes(del) ? del : 'kropp', p: punkt(fran), f: Math.round(klamp(flyg, 0, 2) * 1000) / 1000, v: klamp(vapen | 0, 0, 255) }); return true;
    },
    // Jag sköt: skyddet efter omstart upphör.
    skot() { if (skydd > 0) { skydd = 0; brattom = true; } },
    // Min hälsa just nu, ur spelet. Anropas varje bildruta. Upptäcker själv när jag fälls.
    minHalsa(h, lev) {
      if (startar) return;
      lev = !!lev; if (lev === lever && Math.abs(h - halsa) < 1) return; const fallen = lever && !lev; if (lev !== lever) brattom = true; else andrad = true; halsa = h; lever = lev;
      if (!fallen || fas !== 'spel') return;                                                // efter matchens slut räknas inget
      dod++; spara(); handelser.push({ typ: 'dod', ...poang() }); kollaSlut(); if (fas === 'spel') omstart = val.omstartTid;
    },
    // Jag bytte kropp med en av mina soldater: ett nytt nummer på livet, men inget skydd och ingen omstart.
    bytKropp() { liv++; brattom = true; spara(); },
    // Spelet har ställt mig på en ny plats, med full hälsa (svaret på 'omstart' och 'nymatch').
    borjatOm() { startar = false; halsa = 100; lever = true; liv++; skydd = val.skyddTid; omstart = -1; brattom = true; spara(); },
    nyMatch() { bytMatch(Math.max(match, mot.match) + 1, true); },
    // Jag avslutar: inget mer räknas, och nästa gång jag öppnar samma rum börjar en ny match.
    lamna() { if (lamnad) return; const forr = [match, dod]; match = Math.max(match, mot.match) + 1; dod = 0; spara(); [match, dod] = forr; lamnad = true; fas = 'slut'; omstart = -1; },
    // Motspelaren avslutade: matchen står stilla tills hen kommer tillbaka (då börjar en ny, se natspel.js).
    avbruten() { fas = 'slut'; omstart = -1; },
    steg(dt) {
      if (startar) return; // vänta på borjatOm innan något läge skickas
      if (mot.dod >= val.malPoang && !handelser.some(h => h.typ === 'traffad')) kollaSlut();
      if (skydd > 0 && aktiv) { skydd -= dt; if (skydd <= 0) { skydd = 0; brattom = true; } }
      if (omstart > 0 && fas === 'spel') { omstart -= dt; if (omstart <= 0) { omstart = -1; handelser.push({ typ: 'omstart' }); } }
      sedanStatus += dt; if (brattom || (andrad && sedanStatus > 0.25) || sedanStatus > val.statusTid) { ut.push(status()); brattom = andrad = false; sedanStatus = 0; }
    },
    hamtaUt() { const u = ut; ut = []; return u; }, hamtaHandelser() { const h = handelser; handelser = []; return h; }
  };
}
