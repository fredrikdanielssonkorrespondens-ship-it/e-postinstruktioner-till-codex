// Panorama 12 – bana: vilka banor som finns och vilken som är vald. Egen del som kan användas i andra spel.
// Övningsbyn (by) är byggd i kod (karta.js och varld.js) och hör till övningsuppdragen. Övriga banor kommer från miljöchatten som filer i mappen
// banor/<namn>/ (packade med verktyg/packa_bana.py) och sätts ihop av banvarld.js.
//
// Banan väljs i adressen:  bana=falt  efter ? eller efter #. Utan val spelas byn: övningsbyn på övningssidan, miljöchattens Byn i duellen och ensamspelet (spelbana). En bana byts genom att sidan laddas om,
// så att bara den valda banans modeller och bilder finns i telefonens minne.
// vantar: banan är klar men väntar på Fredriks ja. Den visas inte på startsidan.
export const BANOR = {
  by: { namn: 'by', titel: 'Övningsbyn', rad: 'Den första byn, med skjutbana och övningsuppdrag.', motsatt: 'på andra sidan byn', medspelare: true,
    omrade: { x0: -96, x1: 96, z0: -100, z1: 76 }, skyddfil: 'modeller/skyddsplatser_byn.json' },      // omrade: där soldaterna kan gå (gångnätet i js/gangnat.js). De andra banorna har måtten i sin fil
  falt: { namn: 'falt', titel: 'Fältet', rad: 'Åker, diken, murar och två små byar. Långa avstånd: 170 m mellan startplatserna.', motsatt: 'i byn på andra sidan fältet', medspelare: true, mapp: 'banor/falt/', skydd: 'skyddsplatser.json',
    // Platserna i banans fil har korta namn. Så här heter de i spelets besked ("Du börjar om …").
    platsnamn: { by_soder_1: 'i södra byn, väster om vägen', by_soder_2: 'i södra byn, öster om vägen', by_norr_1: 'i norra byn, öster om vägen', by_norr_2: 'i norra byn, väster om vägen',
      vete_1: 'vid vetefältets norra hörn', vete_2: 'vid vetefältets södra hörn', frukt_o_1: 'i östra fruktträdgården', kulle_1: 'på kullen', ang_o_1: 'på östra ängen', ang_v_1: 'på västra ängen' },
    karttext: [['Södra byn', 0, 91], ['Norra byn', 0, -91], ['Kullen', -2, 6]] },
  skog: { namn: 'skog', vantar: true, titel: 'Skogsbrynet', rad: 'Skog, äng och en liten gård. Korta håll bland stammarna, 140 m längs vägen.', motsatt: 'i gläntan på andra sidan ängen', medspelare: true, mapp: 'banor/skog/', skydd: 'skyddsplatser.json',
    platsnamn: { glanta_syd: 'i gläntan i söder', glanta_norr: 'i gläntan i norr', torpet: 'vid torpruinen', timret_syd: 'vid timret i söder', timret_norr: 'vid timret i norr', gardsplan: 'på gårdsplanen', glanta_ost_syd: 'i sydöstra skogen', glanta_ost_norr: 'i nordöstra skogen', udden: 'på skogsudden', stugan_bak: 'bakom huset' },
    karttext: [['Ängen', 4, 26], ['Gården', 43, 4], ['Torpet', -50, 6], ['Skogsvägen', -33, 40], ['Timret', -26, 57]] },
  byn: { namn: 'byn', titel: 'Byn', rad: 'Saint-Aubin: gator, hus och ruiner. Korta avstånd.', motsatt: 'på andra sidan byn', medspelare: true, mapp: 'banor/byn/', skydd: 'skyddsplatser.json',
    platsnamn: { vid_hacken: 'väster om byn, vid häcken', bakom_ruinen: 'öster om byn, bakom ruinen', garden: 'på gården', frukttraden: 'bland fruktträden', vastra_angen: 'på västra ängen', sodra_ruinen: 'vid ruinen i söder', sodra_betet: 'på södra betet', ostra_betet: 'på östra betet', ostra_angen: 'på östra ängen', kratern: 'vid kratern bakom byn' },
    karttext: [['Kyrkan', -20, -33], ['Torget', -1, -26], ['Gården', 64, -91], ['Fruktträden', -46, -80], ['Betet', 50, 48]] },
  kyrkby: { namn: 'kyrkby', vantar: true, titel: 'Kyrkbyn', rad: 'En liten by runt kyrkan. Korta håll i gatan, 150 m ut över åkrarna.', motsatt: 'bakom byn på andra sidan', medspelare: true, mapp: 'banor/kyrkby/', skydd: 'skyddsplatser.json',
    platsnamn: { bakom_byn_syd: 'bakom byn i söder', bakom_byn_norr: 'bakom byn i norr', kyrkogarden: 'på kyrkogården', torget: 'på torget', frukttraden: 'bland fruktträden', vetet: 'vid vetet', angen: 'på ängen', bakgatan: 'bakom husen', ostra_garden: 'bakom husen i öster', kvarnen: 'vid kvarnen' },
    karttext: [['Kyrkan', 17, 8.6], ['Torget', -14, 2.6], ['Kvarnen', 45, -82], ['Fruktträden', -48, 30], ['Vetet', 48, 24]] },
  strand: { namn: 'strand', vantar: true, titel: 'Stranden', rad: 'Från vattnet, över sanden och upp mot bunkrarna. Långa håll, med gropar och skyttegravar att ta skydd i.', motsatt: 'bakom uthuset vid gården', medspelare: true, mapp: 'banor/strand/', skydd: 'skyddsplatser.json',
    ruta: 0.5,       // gångnätets rutor i meter: skyttegravarna är för smala för meterstora rutor
    platsnamn: { bat_syd: 'i vattnet bakom båten', uthuset: 'bakom uthuset', batarna: 'vid båtarna', klipporna: 'vid klipporna', vallen_vast: 'bakom stenvallen i väster', vallen_ost: 'bakom stenvallen i öster', muren_vast: 'vid muren i väster', muren_ost: 'vid muren i öster', gropen_vast: 'i gropen vid västra bunkern', bunkern_ost: 'vid östra bunkern', garden: 'på gården', ruinen_ost: 'vid ruinen i öster' },
    karttext: [['Stenvallen', 20, 26], ['Muren', -36, 8], ['Bunkern', -40, -38], ['Bunkern', 41, -38], ['Gården', -24, -92]] },
  bron: { namn: 'bron', vantar: true, titel: 'Bron', rad: 'En flod mellan två gårdar. Tre vägar över: stenbron, träbron och vadstället.', motsatt: 'vid vägen på andra sidan floden', medspelare: true, mapp: 'banor/bron/', skydd: 'skyddsplatser.json',
    ruta: 0.5,       // träbron och vagnarnas ramper är smala
    platsnamn: { vagsidan: 'vid vägen i söder', gardsmuren: 'vid vägen i norr', tradbron_syd: 'vid träbron, södra sidan', tradbron_norr: 'vid träbron, norra sidan', vadet_syd: 'vid vadstället, södra sidan', vadet_norr: 'vid vadstället, norra sidan', sodra_ruinen: 'vid södra ruinen', norra_ruinen: 'vid norra ruinen', magasinet: 'vid magasinet', garden: 'på gården', frukttraden: 'bland fruktträden', angen: 'på ängen' },
    karttext: [['Stenbron', 9, 0], ['Träbron', -50, 5], ['Vadstället', 48, -10], ['Godsvagnarna', 33, 55], ['Ladan', -22, -83], ['Gården', 22, -84]] },
  prick: { namn: 'prick', rackvidd: 1.9, titel: 'Prickskyttebanan', rad: 'Två byar med 250 meter säd emellan. För gevär med kikarsikte.', motsatt: 'i andra byn', medspelare: true, mapp: 'banor/prick/', skydd: 'skyddsplatser.json',
    platsnamn: {"starten_syd": "bakom huset i södra byn", "starten_norr": "bakom huset i norra byn", "sodra_torget": "på södra torget", "sodra_oppna": "vid det öppna huset i söder", "sodra_ruinen": "vid ruinen i söder", "norra_torget": "på norra torget", "norra_oppna": "vid det öppna huset i norr", "norra_ruinen": "vid ruinen i norr", "bakom_soder": "i gränden bakom södra byn", "bakom_norr": "i gränden bakom norra byn"},
    karttext: [["Södra byn", 3, 150], ["Norra byn", -3, -150], ["Diket", -35, 60], ["Vallen", 34, -88], ["Vägskälet", 0, 0]] },
  // Fredriks kortbana (ritad på kartan 2 januari): norra halvan av Prickskyttebanan, från norra byn till strax söder om vägskälet. Samma filer som prick (filer), så inget nytt hämtas.
  // spel: gränsen man kan gå inom, startplatserna, platserna att börja om på och lagens vapen. Resten av landskapet syns men går inte att nå.
  //   Lagen byter sida efter varje match. lag[0] = värden i första matchen, bakom murarna: soldaterna stannar på sina platser (haller).  lag[1] = gästen i första matchen, vid vägskälet: soldaterna följer med.
  //   folk: [x, z, riktning] vid starten.  spelare / ensamma: gevär och högsta förstoring med lag och i en mot en. Vapnen går inte att byta.
  vagskal: { namn: 'vagskal', filer: 'prick', rackvidd: 1.9, vapen: 'kar98k', titel: 'Vägskälet', rad: 'Norra halvan av Prickskyttebanan. Ett lag bakom byns murar, ett vid vägskälet. 140 meter emellan.', motsatt: 'på andra sidan vetet', medspelare: true, mapp: 'banor/prick/', skydd: 'skyddsplatser.json',
    karttext: [["Norra byn", -3, -150], ["Kyrkan", -25, -173], ["Vallen", 34, -88], ["Vägskälet", 0, 0]],
    spel: { grans: { x0: -64.4, x1: 64.4, z0: -189.4, z1: 24 },
      start: { vard: { id: 'muren', namn: 'bakom muren', x: 7.1, z: -130.9, riktning: 2.95 }, gast: { id: 'eken', namn: 'vid vägskälet', x: 33.7, z: 6.4, riktning: -0.19 } },
      platser: [['bakom ruinen', -42, -144], ['bakom västra huset', -18, -148], ['bakom tornet', 12, -152], ['bakom östra huset', 48, -146], ['vid kalvariet', 12, -161], ['bakom muren', 7.1, -130.9],
        ['bakom eken', 24, 9], ['vid häcken', 18, 6], ['bakom buskarna', 42, -2], ['väster om vägen', -25, 14], ['bakom vraket', -14, -2], ['vid östra kanten', 62, -4], ['vid vägskälet', 33.7, 6.4]],      // dolda för de andra lagets platser vid starten, utom de två startplatserna
      ensamma: { vapen: 'kar98k', zoom: [4, 8] },
      lag: [{ haller: true, spelare: { vapen: 'g43', zoom: [2, 4] }, folk: [{ roll: 'skytt', vapen: 'kar98k', plats: [-28.5, -140.4, 2.73] }, { roll: 'skytt', vapen: 'kar98k', plats: [49.5, -132.4, 3.24] }, { roll: 'ksp', vapen: 'mg42', plats: [-18.2, -129.9, 2.8] }] },
        { spelare: { vapen: 'kar98k', zoom: [4, 8] }, folk: [{ roll: 'ksp', vapen: 'bar', plats: [38, 0.4, -0.2] }, { roll: 'ksp', vapen: 'bar', plats: [28.4, 8.2, -0.2] }, { roll: 'ksp', vapen: 'mg42', plats: [42.1, 5.7, -0.25] }] }] } },
  husbro: { namn: 'husbro', rackvidd: 1.9, vapen: 'enfield', titel: 'Huset vid bron', rad: 'Ett hus vid en bro, vetefält och en tysk bas uppe på höjden. För gevär med kikarsikte.', motsatt: 'på andra sidan bron', medspelare: true, mapp: 'banor/husbro/', skydd: 'skyddsplatser.json',
    fint: [{ x0: -46, x1: -6, z0: -146, z1: -104 }],      // basen på höjden: där är gångnätets rutor en halv meter, för skyttegraven är för smal för meterstora (js/delnat.js)
    platsnamn: {"hojden": "på höjden", "huset": "i huset"},
    karttext: [["Höjden", -69.74, -189], ["Tysk bas", -30, -112], ["Huset", -43.25, 181.84], ["Bron", 64.11, 106.175], ["Buskaget", 23, 10]] }
};
// Banans filer: en bana kan använda en annan banas filer (Vägskälet är halva Prickskyttebanan).
export const banfiler = namn => (BANOR[namn] && BANOR[namn].filer) || namn;
const delar = plats => (String(plats.search || '').replace(/^\?/, '') + '&' + String(plats.hash || '').replace(/^#/, '')).split('&');
// Banan som adressen pekar ut. Ett namn som inte finns ger byn.
export function lasBana(plats = globalThis.location) {
  for (const d of delar(plats)) { const m = /^bana=([a-z0-9_]{1,20})$/.exec(d); if (m) return Object.prototype.hasOwnProperty.call(BANOR, m[1]) ? m[1] : 'by'; }
  return 'by';
}
// Duellen och ensamspelet: gamla länkar säger by, eller ingenting. Där är det miljöchattens Byn som gäller.
// Därför följer övningsbyns egna filer inte med duellsidan (verktyg/bygg_lank.mjs --nat). Används en av dem på en annan bana ska den bort härifrån.
export const spelbana = namn => namn === 'by' ? 'byn' : namn;
export const BARA_OVNINGSBYN = /^(texturer\/(natur|hus|mark)\/|modeller\/(natur\.(glb|json)|sandsackar\.glb|skyddsplatser_byn\.json)$)/;
// Adressen till samma sida med en annan bana. Banan står efter #, bredvid nyckeln, och skickas därför aldrig till webbservern.
// Nyckeln (om den finns) står kvar först: den måste vara det första efter #.
export function banlank(namn, plats = globalThis.location) {
  const efter = String(plats.hash || '').replace(/^#/, '').split('&').filter(d => d && !/^bana=/.test(d)); if (namn !== 'by') efter.push('bana=' + namn);
  const fraga = String(plats.search || '').replace(/^\?/, '').split('&').filter(d => d && !/^bana=/.test(d));
  return plats.origin + plats.pathname + (fraga.length ? '?' + fraga.join('&') : '') + (efter.length ? '#' + efter.join('&') : '');
}
// Minnesvakt för tunga banor. Dog sidan förra gången medan banan var framme (till exempel för att telefonens minne tog slut)
// laddas banan lättare nästa gång: steg 1 halverar ytkartorna (normal och blankhet), steg 2 halverar också färgbilderna.
// "Framme" ligger i flikens eget minne, så att två flikar inte stör varandra. Steget ligger i det gemensamma minnet och
// stannar kvar tills spelaren ändrar bildkvaliteten i menyn.
export function hamtaLagring(namn) { try { return globalThis[namn]; } catch { return null; } }
export function minnesvakt(namn, flik = hamtaLagring('sessionStorage'), minne = hamtaLagring('localStorage')) {
  const n = 'panorama12:banvakt:' + namn, las = m => { try { return m ? m.getItem(n) : null; } catch (e) { return null; } };
  const satt = (m, v) => { try { if (!m) return; if (v === null) m.removeItem(n); else m.setItem(n, v); } catch (e) { /* utan lagring finns ingen vakt */ } };
  let steg = Math.max(0, Math.min(2, Math.round(+las(minne)) || 0)), stangd = false; const dog = las(flik) === 'framme';
  if (dog) { steg = Math.min(2, steg + 1); satt(minne, String(steg)); satt(flik, null); }
  return { get steg() { return steg; }, dog, framme() { if (!stangd) satt(flik, 'framme'); }, borta(forGott = false) { if (forGott) stangd = true; satt(flik, null); }, nollstall() { steg = 0; satt(minne, null); }, hoj() { steg = Math.min(2, steg + 1); satt(minne, String(steg)); return steg; } };
}
// Spärr mot att sidan laddar om sig om och om igen när två spelare inte kommer överens om banan: högst två byten på en minut.
export function farBytaBana(minne = hamtaLagring('sessionStorage'), nu = Date.now()) {
  try { const l = JSON.parse(minne.getItem('panorama12:banbyten') || '[]').filter(t => nu - t < 60000); if (l.length >= 2) return false; l.push(nu); minne.setItem('panorama12:banbyten', JSON.stringify(l)); return true; } catch (e) { return true; }
}
