// Panorama 12 – ljudkartan: vilka ljudfiler som hör till vilken händelse och hur starkt de spelas.
// Filerna kommer ur ljudchattens leverans (ljudkarta version 6, 25 december 2026). Alla här är godkända av Fredrik och fria
// att använda, se KALLOR.md. Nivåerna är spelets egen mix: ändra dem här, inte i ljud.js.
//   filer – ljuden i gruppen. Finns flera slumpas ett, aldrig samma två gånger i rad.
//   volym – styrka (1 = filens egen nivå)      ton – tonhöjden varieras ± så mycket      db – styrkan varieras ± så många dB
//   ref   – avstånd i meter där ljudet hörs hälften så starkt      takt – uppspelningsfart      svans – ekosvansen läggs under, så starkt
//   eko   – hur mycket som skickas till kodens eget eko (0 när ekot redan finns i filen)
//   skott – så många skott har skuren i varje fil. Då väljs den fil som ligger närmast skuren som sköts
// Nivåerna för strid med många soldater kommer från ljudchattens prov med en riktig strid på fem minuter (PROVMIX_STRIDSLOGG.md).
const serie = (namn, n) => Array.from({ length: n }, (_, i) => namn + '_' + String(i + 1).padStart(2, '0'));

export const GRUPPER = {
  // Skott nära. De inspelade repetergevären har eget eko i filen. De andra får ekosvansen under sig.
  skott_garand: { filer: serie('vapen_b_nara', 3), volym: 1.3, ton: 0.03, db: 1, ref: 60, svans: 0.8 },
  skott_springfield: { filer: serie('repetergevar_nara_b', 4), volym: 1.3, ton: 0.03, db: 1, ref: 60 },
  skott_kar98k: { filer: serie('repetergevar_nara_b', 4), volym: 1.3, ton: 0.03, db: 1, ref: 60, takt: 0.93 },
  skott_enfield: { filer: serie('vapen_c_nara', 2), volym: 1.3, ton: 0.03, db: 1, ref: 60, svans: 0.8 },
  skott_mg42: { filer: serie('kulspruta_nara_a', 4), volym: 0.6, ton: 0.02, db: 1, ref: 70 },      // ett ljud per skott
  skott_bar: { filer: serie('bar_nara_a', 4), volym: 0.48, ton: 0.02, db: 1, ref: 150 },               // medspelarens kulspruta: ett ljud per skott. Svagare nära, lika starkt på 60 m, så att fiendens steg och granaten hörs
  // Skott på håll. Ekot finns i filerna.
  gevar_fjarran: { filer: serie('gevar_fjarran_c', 6), volym: 2.0, ton: 0.08, db: 2, ref: 160 },
  ksp_fjarran: { filer: serie('kulspruta_fjarran_c', 6), skott: [4, 5, 6, 7, 9, 12], volym: 1.75, ton: 0.04, db: 2, ref: 160 },           // en hel skur
  // Den tyska gruppchefens MP 40: en hel kort skur i varje fil. skott = så många skott den har
  skott_mp40: { filer: serie('mp40_salva_nara_a', 4), volym: 0.8, ton: 0.02, db: 1, ref: 60, skott: [3, 4, 5, 4] },
  mp40_fjarran: { filer: serie('mp40_salva_langt_a', 3), volym: 1.0, ton: 0.03, db: 1.5, ref: 130, skott: [3, 4, 5] },
  bar_fjarran: { filer: serie('bar_salva_mellan_a', 3), volym: 1.0, ton: 0.03, db: 1.5, ref: 130 },  // en hel skur
  bar_slut: { filer: serie('bar_slut_a', 2), volym: 0.41, ton: 0.03, db: 1, ref: 150 },                // ekot när skuren är slut
  // Mekanik
  bult_oppna: { filer: ['slutstycke_oppna_b'], volym: 0.6, ton: 0.04, db: 1.5, ref: 9 },
  bult_stang: { filer: ['slutstycke_stang_b'], volym: 0.6, ton: 0.04, db: 1.5, ref: 9 },
  hylsa: { filer: serie('hylsa_grus_b', 3), volym: 0.3, ton: 0.1, db: 3, ref: 5 },
  utrustning: { filer: serie('utrustning', 3), volym: 0.13, ton: 0.08, db: 3, ref: 5 },
  // Handgranat och andra explosioner
  explosion_nara: { filer: ['explosion_granat_nara_b'], volym: 2.4, ton: 0.06, db: 1, ref: 40, eko: 0.3 },
  explosion_mellan: { filer: ['explosion_granat_mellan_a'], volym: 2.0, ton: 0.06, db: 1, ref: 60 },
  explosion_fjarran: { filer: ['explosion_granat_fjarran_b'], volym: 1.8, ton: 0.1, db: 2, ref: 160 },
  jordregn: { filer: ['jordregn_b'], volym: 0.55, ton: 0.08, db: 2, ref: 20 },
  // Steg och krypning. Egna steg ligger lågt, ungefär i nivå med bakgrundsljudet: de var 9 till 11 dB för starka (volym 0,38) när spelet provades på telefon.
  // Sänkta en gång till efter nästa telefonprov (25 december): grus 0,11 → 0,065, jord och gräs 0,13 → 0,08, krypning 0,16 → 0,10, utrustning 0,20 → 0,13.
  steg_grus: { filer: serie('steg_grus', 6), volym: 0.065, ton: 0.06, db: 2, ref: 8 },
  steg_jord: { filer: serie('steg_jord', 5), volym: 0.08, ton: 0.06, db: 2, ref: 8 },
  steg_gras: { filer: serie('steg_gras', 5), volym: 0.08, ton: 0.06, db: 2, ref: 8 },
  kryp_gras: { filer: serie('kryp_gras', 3), volym: 0.10, ton: 0.08, db: 2, ref: 6 },               // också på jord
  kryp_grus: { filer: serie('kryp_grus', 3), volym: 0.10, ton: 0.08, db: 2, ref: 6 },
  // Kulor som träffar och viner förbi
  traff_sten: { filer: serie('traff_sten', 3), volym: 1.1, ton: 0.12, db: 3, ref: 36 },
  traff_tra: { filer: serie('traff_tra', 3), volym: 0.9, ton: 0.12, db: 3, ref: 36 },
  traff_jord: { filer: serie('traff_jord', 3), volym: 0.8, ton: 0.12, db: 3, ref: 36 },
  traff_metall: { filer: serie('traff_metall', 3), volym: 1.5, ton: 0.12, db: 3, ref: 45, eko: 0.2 },
  traff_sack: { filer: serie('traff_sack', 3), volym: 0.7, ton: 0.12, db: 3, ref: 36 },              // sandsäck och kropp
  // Fönsterglas (ljudchatten omgång 13 och 37, väntar på Fredriks ja)
  glas_hal: { filer: serie('glas_hal_a', 4), volym: 1.0, ton: 0.08, db: 2, ref: 29 },                // rutan sitter kvar
  glas_krossad: { filer: serie('glasruta_krossas_a', 4), volym: 1.1, ton: 0.06, db: 1, ref: 41 },    // skärvorna landar 0,2 till 1,5 s efter
  forbi: { filer: serie('kula_forbi', 3), volym: 1.2, ton: 0.12, db: 3, ref: 30 }
};
// Ropen i ord är avstängda: rösterna lät som robotar, och Fredrik vill ha dem borta eller utbytta mot riktigt mänskliga (27 december). Filerna ligger kvar i
// ljud/ men hämtas inte. Sätt pa: true för att höra dem igen. Smärta, andning och fall är inte rop och hörs som vanligt. Granaten syns i stället i bilden: hud.granatnara.
export const ROP = { pa: false, ord: /^(kompis_[abc]|fiende_[ab])_(kontakt|laddar|tacker|flyttar|fallen|granat|klart|snyggt)$/ };
// Medspelarnas rop. Var och en har en egen röst (a, b, c) och byter aldrig. Ett rop i taget: js/grupp.js bestämmer när.
for (const r of 'abc') for (const [vad, n, volym] of [['kontakt', 3, 1.8], ['laddar', 3, 1.8], ['tacker', 2, 1.8], ['flyttar', 3, 1.8], ['fallen', 3, 1.8], ['granat', 3, 1.8], ['klart', 2, 1.4], ['snyggt', 2, 1.4]]) GRUPPER[`kompis_${r}_${vad}`] = { filer: serie(`kompis_${r}_${vad}`, n), volym, ton: 0, db: 1, ref: 12 };
// Tyskarnas rop, två röster (a och b). De ligger lägre än kamraternas, och reglerna för hur ofta står i MIX.fienderop.
for (const r of 'ab') for (const vad of ['kontakt', 'laddar', 'tacker', 'flyttar', 'fallen', 'granat', 'klart']) GRUPPER[`fiende_${r}_${vad}`] = { filer: serie(`fiende_${r}_${vad}`, 2), volym: 1.9, ton: 0, db: 1, ref: 35 };
// Fiendens slutstycke: öppnas och stängs i samma fil. Fyra varianter, för annars hörs samma klick om och om igen.
GRUPPER.fiende_bult = { filer: ['fiende_slutstycke_a_01', 'fiende_slutstycke_a_03', 'fiende_slutstycke_a_05', 'fiende_slutstycke_a_06'], volym: 1, ton: 0.05, db: 2, ref: 9 };
// Någon kastar sig ner (händer och knän slår i 0,35 s in i filen, bröstet 0,5 s), och kamraternas utrustning när de springer.
for (const [y, fil] of [['gras', 'gras'], ['grus', 'grus'], ['sten', 'hart']]) GRUPPER['kastar_sig_' + y] = { filer: serie(`fall_dyk_${fil}_a`, 3), volym: 1, ton: 0.02, db: 2, ref: 3 };
GRUPPER.kompis_skrammel = { filer: serie('kompis_skrammel_a', 4), volym: 0.25, ton: 0.08, db: 3, ref: 5 };
// Kamraternas steg är en slinga för hela gruppen: _1_ när en rör sig, _3_ när flera gör det. Alla sex filer är lika starka, och på en meters håll låter de ungefär som egna steg.
export const KOMPISSTEG = { fil: (yta, antal) => `kompis_steg_${yta}_${antal > 1 ? 3 : 1}_a`, ytor: ['gras', 'grus', 'sten'], volym: 0.3, ref: 4, langst: 15, fran: 0.25, till: 5.25, tona: 0.2 };
export const yta = underlag => underlag === 'grus' || underlag === 'klapper' || underlag === 'makadam' ? 'grus' : /^(sten|tra|trabro|betong|planka)$/.test(underlag) ? 'sten' : 'gras';
// ---------- Nya ljud ----------
// Ur ljudchattens ljudkarta 27 (LJUDLUCKOR.md): allt som var tyst eller lät konstgjort. De väntar på Fredriks ja. Inställningen
// "Nya ljud" (I.nyaLjud) slår av dem, och då hörs det spelet hade förut. Samma sak när en fil saknas. Grupperna heter "ny_" + namnet här.
const ny = (filer, volym, ton = 0.03, db = 1, ref = 9) => ({ filer: typeof filer === 'string' ? [filer] : filer, volym, ton, db, ref });
export const NYA = {
  // Artilleri några kilometer bort, var 30:e till 90:e sekund från samma håll (MULLER)
  muller: ny(serie('artillerimuller_b', 5), 0.6, 0.05, 2, 9),
  // Vapnet
  klamma_ut: ny(serie('garand_klamma_ut_a', 3), 0.8, 0.02, 1, 12),                  // plinget när Garandens ramklämma flyger ut
  klamma_faller_jord: ny(serie('garand_klamma_faller_jord_a', 2), 0.4, 0.08, 2, 5), klamma_faller_sten: ny(serie('garand_klamma_faller_sten_a', 2), 0.4, 0.08, 2, 5),
  garand_klamma_in: ny(serie('garand_klamma_in_a', 2), 0.7), garand_slutstycke: ny(serie('garand_slutstycke_fram_a', 2), 0.45),
  mg42_lock_oppna: ny('mg42_lock_oppna_a', 0.7), mg42_band_i: ny('mg42_band_i_a', 0.7), mg42_lock_stang: ny('mg42_lock_stang_a', 0.45), mg42_spannarm: ny('mg42_spannarm_a', 0.45),
  tomt_klick: ny(serie('tomt_klick_a', 3), 0.6, 0.04), siktvred: ny(serie('siktvred_a', 4), 0.6, 0.02), sikta_upp: ny(serie('sikta_a', 2), 0.4, 0.05, 2),
  vapenbyte: ny(serie('vapenbyte_a', 2), 0.5), vapen_grepp: ny(serie('vapen_grepp_a', 2), 0.5), stoter_sten: ny('vapen_stoter_a_01', 0.5, 0.05), stoter_tra: ny('vapen_stoter_a_02', 0.5, 0.05),
  hylsa_jord: ny(serie('hylsa_jord_a', 4), 0.5, 0.1, 3, 5), hylsa_sten: ny(serie('hylsa_sten_a', 4), 0.3, 0.06, 3, 5), hylsa_tra: ny(serie('hylsa_tra_a', 4), 0.3, 0.06, 3, 5),
  mg42_skur: ny('kulspruta_mg42_fri_skur_b', 0.95, 0, 0, 70), mg42_slut: ny('kulspruta_mg42_fri_slut_b', 0.95, 0, 0, 70),            // godkända. Styrs av SKUR här nedanför
  regn_jord: ny('hylsregn_jord_a', 0.85, 0, 0, 5), regn_sten: ny('hylsregn_sten_a', 0.5, 0, 0, 5), regn_tra: ny('hylsregn_tra_a', 0.5, 0, 0, 5),
  regnslut_jord: ny('hylsregn_jord_slut_a', 0.85, 0.03, 0, 5), regnslut_sten: ny('hylsregn_sten_slut_a', 0.5, 0.03, 0, 5), regnslut_tra: ny('hylsregn_tra_slut_a', 0.5, 0.03, 0, 5),
  // Kroppen
  tyg: ny(serie('tyg_a', 4), 0.35, 0.06, 2), halla_andan: ny(serie('halla_andan_b', 2), 0.35), andas_ut: ny(serie('andas_ut_a', 2), 0.6), sprint_start: ny(serie('sprint_start_a', 2), 0.4, 0.04, 2),
  // En kropp slår i marken (S.duns): framåt i farten eller åt sidan, på tre slags underlag, eller ner längs en mur. Tonen får knappt ändras, för då kommer dunsen fel mot rörelsen.
  fall_fram_gras: ny(serie('fall_fram_gras_a', 3), 1.2, 0.02, 2, 3), fall_fram_grus: ny(serie('fall_fram_grus_a', 3), 1.2, 0.02, 2, 3), fall_fram_hart: ny(serie('fall_fram_hart_a', 3), 1.2, 0.02, 2, 3),
  fall_sida_gras: ny(serie('fall_sida_gras_a', 3), 1.2, 0.02, 2, 3), fall_sida_grus: ny(serie('fall_sida_grus_a', 3), 1.2, 0.02, 2, 3), fall_sida_hart: ny(serie('fall_sida_hart_a', 3), 1.2, 0.02, 2, 3), fall_mur: ny(serie('fall_mur_a', 3), 1.2, 0.02, 2, 3),
  hjalm_stoter: ny('hjalm_stoter_a', 0.5, 0.04), smarta: ny(serie('smarta_traff_b', 5), 1.25, 0.05, 2, 20), faller: ny(serie('smarta_fall_b', 4), 0.8, 0.1, 2, 10), flas: ny(serie('flas_efter_rusning_a', 2), 0.7), puls: ny('puls_efter_rusning_a', 0.8, 0, 0),
  // Handgranaten
  granat_sprint: ny(serie('granat_sprint_a', 2), 0.6, 0.03, 1, 4), granat_bygel: ny(serie('granat_bygel_a', 2), 0.6, 0.03, 1, 5), granat_snore: ny(serie('granat_snore_a', 2), 0.6, 0.03, 1, 4), granat_kast: ny(serie('granat_kast_a', 3), 0.75, 0.04, 1, 4),
  studs_jord: ny(serie('granat_studs_jord_a', 3), 1.6, 0.06, 1, 14), studs_grus: ny(serie('granat_studs_grus_a', 3), 1.05, 0.06, 1, 14), studs_sten: ny(serie('granat_studs_sten_a', 3), 1.05, 0.06, 1, 14), studs_tra: ny(serie('granat_studs_tra_a', 3), 1.05, 0.06, 1, 14),
  // Kulor i löv och halm
  traff_lov: ny(serie('traff_lov_a', 3), 0.6, 0.12, 3, 36), traff_halm: ny(serie('traff_halm_a', 3), 0.8, 0.1, 3, 36),
  // En husvägg där gruset rasar, en kula genom en dörr eller lucka, och kulan som studsar vidare (spelas ovanpå träffen, se STUDS)
  fasad: ny(serie('traff_fasad_grus_a', 3), 0.95, 0.08, 2, 36), dorr: ny(serie('traff_dorr_a', 4), 1.0, 0.1, 3, 36),
  studs_kula_sten: ny(['rikoschett_a_01', 'rikoschett_a_03'], 0.6, 0.1, 3, 30), studs_kula_metall: ny(['rikoschett_a_02', 'rikoschett_a_04'], 0.6, 0.1, 3, 30),
  // Kulor som går förbi, i tre band efter hur nära (VIN i ljud.js): precis intill, nära och en bit bort
  forbi_intill: ny(serie('kula_mycket_nara_a', 4), 1.5, 0.08, 1, 30), forbi_nara: ny(serie('kula_nara_a', 4), 1.0, 0.08, 1.5, 30), forbi_langt: ny(serie('kula_langt_a', 4), 0.75, 0.08, 2, 30),
  // Fåglar som lyfter (S.faglarLyfter): en ensam, några småfåglar ur ett träd, eller en flock kråkor
  fagel_skrams: ny(serie('fagel_skrams_b', 3), 1.2, 0.08, 2, 14), faglar_skrams: ny(serie('faglar_skrams_a', 2), 0.9, 0.06, 2, 20), flock_lyfter: ny(serie('flock_lyfter_a', 2), 0.9, 0.05, 1, 40),
  // I vetet hörs man mer än på gräs, både spelaren och fienden
  vete_sakta: ny(serie('vete_sakta_b', 5), 0.13, 0.06, 2, 8), vete_snabb: ny(['vete_snabb_a_03', 'vete_snabb_a_06', 'vete_snabb_a_07', 'vete_snabb_a_08', 'vete_snabb_a_09'], 0.18, 0.06, 2, 8),
  // Knappar och uppdrag. De går en egen väg och hörs också när menyn är öppen.
  knapp: ny(serie('knapp_a', 3), 0.6, 0, 0), knapp_tillbaka: ny('knapp_tillbaka_a', 0.95, 0, 0), val_vapen: ny(serie('val_vapen_a', 2), 0.6, 0, 0), knapp_start: ny('knapp_start_a', 0.7, 0, 0),
  karta_oppna: ny('karta_oppna_a', 0.6, 0, 0), karta_stang: ny('karta_stang_a', 0.6, 0, 0), delmal: ny('delmal_klart_a', 0.6, 0, 0), uppdrag_klart: ny('uppdrag_klart_a', 0.7, 0, 0), du_foll: ny('du_foll_a', 0.8, 0, 0)
};
for (const [n, g] of Object.entries(NYA)) GRUPPER['ny_' + n] = g;
// Laddningens ljud: sekund i omladdningen då varje ljud börjar. Vapen som inte står här har kvar klicket och slutstycket.
export const LADDLJUD = { garand: [[1.45, 'garand_klamma_in'], [1.86, 'garand_slutstycke']], mg42: [[0.35, 'mg42_lock_oppna'], [1.07, 'mg42_band_i'], [2.1, 'mg42_lock_stang'], [2.6, 'mg42_spannarm']] };
LADDLJUD.garandjarn = LADDLJUD.garand;
// Samma ljud till de nya händernas rörelser (js/vapenhander.js, version 6): klicket i varje ljud faller när handen gör rörelsen färdig.
LADDLJUD.garand_ny = [[1.82, 'garand_klamma_in'], [2.23, 'garand_slutstycke']]; LADDLJUD.garandjarn_ny = LADDLJUD.garand_ny;
LADDLJUD.mg42_ny = [[0.34, 'mg42_lock_oppna'], [1.4, 'mg42_band_i'], [2.4, 'mg42_lock_stang'], [2.78, 'mg42_spannarm']];
// Den egna kulsprutan så länge avtryckaren är inne: en riktig skur som går runt. När den släpps väntar slutet in nästa skott i skuren.
// regn = hylsorna som slår i marken, från lite efter första skottet.
export const SKUR = { fran: 0.4486, till: 3.9471, takt: 0.04998, regnEfter: 0.35, regnFran: 0.25, regnTill: 3.25, regnTona: 0.15 };
// Artilleriet långt borta: sekunder mellan salvorna, och hur långt bort ljudet läggs (bara riktningen märks).
export const MULLER = { paus: [30, 90], forst: [8, 25], avstand: 60 };
// Ekosvansen som läggs under skott utan eget eko i filen.
export const SVANS = 'skott_eko_a';
// Bakgrund som går runt utan skarv. fran och till är slingans början och slut i filen, i sekunder.
export const SLINGOR = {
  vind: { fil: 'bakgrund_vind_a', volym: 1.0, fran: 0.25, till: 30.25 },
  faglar: { fil: 'bakgrund_faglar_b', volym: 0.9, fran: 0.25, till: 30.25 },
  strid: { fil: 'bakgrund_strid_a', volym: 0.8, fran: 0.25, till: 40.25, slumpstart: true }        // strid långt borta
};
// En bana kan ha egna ljud. De ligger i banans mapp (banor/<namn>/ljud/) och hämtas bara när den spelas. slingor ersätter bakgrunden
// här ovanför, grupper läggs till eller ersätter. kvist: en gren knäcks under stöveln, sällan för spelaren men hörbart när en fiende kommer nära.
export const BANLJUD = {
  // Fältet: ån i norra diket porlar när man är nära (js/aa.js), och man plaskar i den. Ekbron låter som en träbro. Samma filer som på Bron.
  falt: {
    slingor: { ...SLINGOR, a_nara: { fil: 'an_nara_a', volym: 0.7, fran: 0.25, till: 26.25, vidVatten: 5 } },
    grupper: {
      steg_trabro: { filer: serie('steg_trabro_a', 6), volym: 0.08, ton: 0.05, db: 2, ref: 9 },
      steg_vatten: { filer: serie('steg_vatten_a', 5), volym: 0.16, ton: 0.06, db: 2, ref: 8 },
      traff_vatten: { filer: serie('traff_vatten_a', 3), volym: 0.9, ton: 0.1, db: 3, ref: 36 },
      plums: { filer: serie('granat_plums_a', 2), volym: 1.0, ton: 0.05, db: 1, ref: 14 },
      explosion_vatten: { filer: serie('explosion_vatten_a', 2), volym: 1.8, ton: 0.04, db: 1, ref: 45 }
    }
  },
  skog: {
    slingor: {
      vind: { fil: 'skog_vind_a', volym: 1.0, fran: 0.25, till: 30.25 },
      faglar: { fil: 'skog_faglar_langt_a', volym: 0.9, fran: 0.25, till: 40.25 },
      strid: { fil: 'skog_front_b', volym: 0.8, fran: 0.25, till: 24.25, slumpstart: true }
    },
    grupper: {
      steg_lov: { filer: serie('steg_lov_a', 5), volym: 0.094, ton: 0.06, db: 2, ref: 8 },
      kryp_lov: { filer: serie('kryp_lov_a', 3), volym: 0.10, ton: 0.08, db: 2, ref: 6 },
      traff_stam: { filer: serie('traff_stam_a', 4), volym: 0.95, ton: 0.1, db: 3, ref: 36 },
      traff_lov: { filer: serie('traff_lovverk_a', 4), volym: 0.62, ton: 0.1, db: 3, ref: 36 },
      kvist: { filer: serie('kvist_a', 5), volym: 0.12, ton: 0.1, db: 2, ref: 14 }
    }
  },
  // Stranden: vågorna är huvudbakgrunden, och vid vattenbrynet hörs de närmare. Inga småfåglar, men en mås då och då (MASAR).
  strand: {
    slingor: {
      vagor: { fil: 'bakgrund_vagor_a', volym: 0.8, fran: 0.25, till: 40.25 },
      vagor_nara: { fil: 'vagor_nara_a', volym: 0.9, fran: 0.25, till: 28.25, vidVatten: 9 },      // hörs från närmaste punkt på vattenbrynet, hälften så starkt så många meter bort
      vind: { ...SLINGOR.vind, volym: 0.2 }, strid: SLINGOR.strid
    },
    grupper: {
      steg_sand: { filer: serie('steg_torrsand_a', 6), volym: 0.08, ton: 0.08, db: 2, ref: 8 },
      steg_vatsand: { filer: serie('steg_vatsand_a', 5), volym: 0.12, ton: 0.06, db: 2, ref: 8 },
      steg_klapper: { filer: serie('steg_klapper_a', 6), volym: 0.09, ton: 0.06, db: 2, ref: 8 },
      steg_planka: { filer: serie('steg_planka_a', 5), volym: 0.08, ton: 0.05, db: 2, ref: 8 },
      steg_betong: { filer: serie('steg_betong_a', 5), volym: 0.07, ton: 0.05, db: 2, ref: 8 },
      steg_vatten: { filer: serie('steg_vatten_a', 5), volym: 0.16, ton: 0.06, db: 2, ref: 8 },
      kryp_sand: { filer: serie('kryp_sand_a', 3), volym: 0.09, ton: 0.08, db: 2, ref: 6 },
      kryp_vatsand: { filer: serie('kryp_sand_a', 3), volym: 0.09, ton: 0.08, db: 2, ref: 6 },
      traff_sand: { filer: serie('traff_sand_a', 4), volym: 0.9, ton: 0.1, db: 3, ref: 30 },
      traff_betong: { filer: serie('traff_betong_a', 4), volym: 0.7, ton: 0.08, db: 3, ref: 36 },
      traff_vatten: { filer: serie('traff_vatten_a', 3), volym: 0.9, ton: 0.1, db: 3, ref: 36 },
      traff_taggtrad: { filer: serie('taggtrad_a', 4), volym: 0.8, ton: 0.08, db: 3, ref: 18 },
      taggtrad_ror: { filer: serie('taggtrad_ror_a', 3), volym: 0.7, ton: 0.06, db: 2, ref: 8 },
      plums: { filer: serie('granat_plums_a', 2), volym: 1.0, ton: 0.05, db: 1, ref: 14 },
      mas: { filer: serie('mas_a', 7), volym: 0.7, ton: 0.05, db: 3, ref: 60 },
      masar_skrams: { filer: serie('masar_skrams_a', 2), volym: 0.9, ton: 0.03, db: 2, ref: 60 }
    },
    filer: ['rum_bunker_m'],
    djur: [{ grupp: 'mas', skrams: 'masar_skrams', forst: [4, 12], paus: [12, 40], tysta: 20, lugnt: 60, gangerHogst: 3, hojd: [10, 25], sprid: 25 }]
  },
  // Bron: floden hörs från den närmaste punkten på vattnet, en bit bort och vid kanten. Småfåglarna är kvar, och vid vattnet änder och grodor.
  bron: {
    slingor: {
      ...SLINGOR, vind: { ...SLINGOR.vind, volym: 0.7 },
      flod: { fil: 'an_langt_a', volym: 0.9, fran: 0.25, till: 32.25, vidVatten: 25, bort: [8, 15] },       // bort: närmare än så tar flod_nara över
      flod_nara: { fil: 'an_nara_a', volym: 0.9, fran: 0.25, till: 26.25, vidVatten: 7 }
    },
    grupper: {
      steg_makadam: { filer: serie('steg_makadam_a', 6), volym: 0.085, ton: 0.06, db: 2, ref: 9 },
      steg_trabro: { filer: serie('steg_trabro_a', 6), volym: 0.08, ton: 0.05, db: 2, ref: 9 },
      steg_tra: { filer: serie('steg_tra', 5), volym: 0.07, ton: 0.06, db: 2, ref: 8 },
      steg_sten: { filer: serie('steg_sten', 5), volym: 0.07, ton: 0.06, db: 2, ref: 8 },
      steg_vatten: { filer: serie('steg_vatten_a', 5), volym: 0.16, ton: 0.06, db: 2, ref: 8 },
      steg_vass: { filer: ['vass_steg_a_03', 'vass_steg_a_05', 'vass_steg_a_06', 'vass_steg_a_07'], volym: 0.11, ton: 0.07, db: 2, ref: 7 },
      traff_vatten: { filer: serie('traff_vatten_a', 3), volym: 0.9, ton: 0.1, db: 3, ref: 36 },
      traff_godsvagn: { filer: serie('traff_godsvagn_a', 4), volym: 0.85, ton: 0.08, db: 3, ref: 36 },
      traff_vagnplat: { filer: serie('traff_vagnplat_a', 4), volym: 0.85, ton: 0.07, db: 3, ref: 36 },
      plums: { filer: serie('granat_plums_a', 2), volym: 1.0, ton: 0.05, db: 1, ref: 14 },
      explosion_vatten: { filer: serie('explosion_vatten_a', 2), volym: 1.8, ton: 0.04, db: 1, ref: 45 },
      and: { filer: serie('and_snattrar_a', 3), volym: 0.7, ton: 0.05, db: 3, ref: 30 },
      ander_lyfter: { filer: serie('ander_lyfter_a', 2), volym: 0.9, ton: 0.03, db: 2, ref: 28 },
      groda: { filer: serie('groda_a', 4), volym: 0.7, ton: 0.06, db: 3, ref: 10 },
      eka: { filer: serie('eka_brygga_a', 4), volym: 0.7, ton: 0.06, db: 3, ref: 9 }
    },
    filer: ['rum_lada_m'],
    djur: [{ grupp: 'and', skrams: 'ander_lyfter', forst: [6, 20], paus: [20, 60], tysta: 30, lugnt: 60, gangerHogst: 2, hojd: [0.2, 0.4], sprid: 4 },
      { grupp: 'groda', forst: [5, 15], paus: [8, 25], tysta: 30, hojd: [0.1, 0.2], sprid: 1, inom: 35 }, { grupp: 'eka', forst: [2, 5], paus: [4, 9], tysta: 0, plats: [-51.4, -1.2, 13.2], inom: 40 }]
  },
  // Prickskyttebanan: hus man går in i (js/vaningshus.js), och säd att krypa i. Från ljudchatten, väntar på Fredriks ja (steg_tra är godkänt).
  prick: {
    slingor: SLINGOR,
    grupper: {
      steg_tra: { filer: serie('steg_tra', 5), volym: 0.09, ton: 0.05, db: 2, ref: 8 },
      steg_trappa: { filer: serie('steg_trappa_a', 6), volym: 0.07, ton: 0.05, db: 2, ref: 8 },
      steg_sten: { filer: serie('steg_sten', 5), volym: 0.07, ton: 0.06, db: 2, ref: 8 },
      golv_knarrar: { filer: serie('golv_knarrar_a', 3), volym: 0.14, ton: 0.08, db: 3, ref: 5 },
      dorr_oppna: { filer: serie('gammal_dorr_oppnas_a', 3), volym: 0.7, ton: 0.05, db: 1.5, ref: 8 },
      dorr_stang: { filer: serie('gammal_dorr_stangs_a', 3), volym: 0.7, ton: 0.05, db: 1.5, ref: 8 },
      kryp_vete: { filer: serie('kryp_sad_a', 4), volym: 0.12, ton: 0.06, db: 2, ref: 6 },
      kryp_vete_fort: { filer: serie('kryp_sad_fort_a', 4), volym: 0.11, ton: 0.06, db: 2, ref: 6 }
    }
  },
  // Huset vid bron: samma ljud som Prickskyttebanan (trägolv, säd), och åns ljud från Bron
  husbro: {
    slingor: { ...SLINGOR, flod: { fil: 'an_langt_a', volym: 0.75, fran: 0.25, till: 32.25, vidVatten: 22, bort: [8, 15] }, flod_nara: { fil: 'an_nara_a', volym: 0.8, fran: 0.25, till: 26.25, vidVatten: 6 } },
    grupper: {
      steg_trabro: { filer: serie('steg_trabro_a', 6), volym: 0.08, ton: 0.05, db: 2, ref: 9 },
      steg_vatten: { filer: serie('steg_vatten_a', 5), volym: 0.16, ton: 0.06, db: 2, ref: 8 },
      steg_vass: { filer: ['vass_steg_a_03', 'vass_steg_a_05', 'vass_steg_a_06', 'vass_steg_a_07'], volym: 0.11, ton: 0.07, db: 2, ref: 7 },
      traff_vatten: { filer: serie('traff_vatten_a', 3), volym: 0.9, ton: 0.1, db: 3, ref: 36 },
      plums: { filer: serie('granat_plums_a', 2), volym: 1.0, ton: 0.05, db: 1, ref: 14 },
      explosion_vatten: { filer: serie('explosion_vatten_a', 2), volym: 1.8, ton: 0.04, db: 1, ref: 45 },
      and: { filer: serie('and_snattrar_a', 3), volym: 0.7, ton: 0.05, db: 3, ref: 30 },
      ander_lyfter: { filer: serie('ander_lyfter_a', 2), volym: 0.9, ton: 0.03, db: 2, ref: 28 },
      groda: { filer: serie('groda_a', 4), volym: 0.7, ton: 0.06, db: 3, ref: 10 },
      steg_tra: { filer: serie('steg_tra', 5), volym: 0.09, ton: 0.05, db: 2, ref: 8 },
      steg_trappa: { filer: serie('steg_trappa_a', 6), volym: 0.07, ton: 0.05, db: 2, ref: 8 },
      steg_sten: { filer: serie('steg_sten', 5), volym: 0.07, ton: 0.06, db: 2, ref: 8 },
      golv_knarrar: { filer: serie('golv_knarrar_a', 3), volym: 0.14, ton: 0.08, db: 3, ref: 5 },
      dorr_oppna: { filer: serie('gammal_dorr_oppnas_a', 3), volym: 0.7, ton: 0.05, db: 1.5, ref: 8 },
      dorr_stang: { filer: serie('gammal_dorr_stangs_a', 3), volym: 0.7, ton: 0.05, db: 1.5, ref: 8 },
      kryp_vete: { filer: serie('kryp_sad_a', 4), volym: 0.12, ton: 0.06, db: 2, ref: 6 },
      kryp_vete_fort: { filer: serie('kryp_sad_fort_a', 4), volym: 0.11, ton: 0.06, db: 2, ref: 6 }
    },
    djur: [{ grupp: 'and', skrams: 'ander_lyfter', forst: [6, 20], paus: [25, 70], tysta: 30, lugnt: 60, gangerHogst: 2, hojd: [0.2, 0.4], sprid: 4 }, { grupp: 'groda', forst: [5, 15], paus: [10, 30], tysta: 30, hojd: [0.1, 0.2], sprid: 1, inom: 35 }]
  }
};
// Djuren vid vattnet (djur ovanför): sekunder mellan ropen, tysta så länge efter ett skott, och så lugnt måste det ha varit för att en smäll ska skrämma
// upp dem (skrams, högst gangerHogst gånger). hojd: över vattnet. inom: bara när lyssnaren är så nära. plats: alltid därifrån, till exempel ekan vid bryggan.
export const djurFor = bana => BANLJUD[bana]?.djur || [];
export const INNE = /^(hus|kyrka|bunker|lada)$/;      // rum med tak: där hörs vågor, vind och fåglar svagare
export const slingorFor = bana => BANLJUD[bana]?.slingor || SLINGOR;
export const grupperFor = bana => BANLJUD[bana] ? { ...GRUPPER, ...BANLJUD[bana].grupper } : GRUPPER;
// Filerna som hör till banan, och de vanliga bakgrundsslingorna som den inte behöver.
const vanlig = fil => Object.values(SLINGOR).some(s => s.fil === fil);
export const banfiler = bana => BANLJUD[bana] ? [...new Set([...Object.values(BANLJUD[bana].grupper).flatMap(g => g.filer), ...Object.values(BANLJUD[bana].slingor).map(s => s.fil).filter(f => !vanlig(f)), ...(BANLJUD[bana].filer || [])])] : [];
export const utanFor = bana => BANLJUD[bana]?.slingor ? Object.values(SLINGOR).map(s => s.fil).filter(f => !Object.values(BANLJUD[bana].slingor).some(s => s.fil === f)) : [];
// Avstånd och tider som styr mixen.
export const MIX = {
  nara: 60, fjarran: 150,            // m: mellan dessa tonas ett skott över från nära till fjärran
  andras: 1.0,                       // andras skott mot de egna
  ut: 0.8,                           // allt sänks så här efter begränsaren, som annars höjer det hela lite av sig själv
  tystaVidRop: { niva: 0.5, ner: 0.05, tid: 1.2, upp: 0.3 },        // när en kamrat ropar sänks andras skott 6 dB en stund
  tystaVidSkott: { niva: 0.63, ner: 0.004, tid: 0.15, upp: 0.12 },  // när jag skjuter sänks allt annat 4 dB en kort stund
  bultLangst: 25,                    // m: fiendens slutstycke hörs inte längre bort än så
  gevarTak: { langreAn: 40, antal: 2, inom: 0.25 },                 // av gevärsskott långt bort spelas högst så många inom så många sekunder
  fienderop: { narmast: 25, mellan: 4 },                            // m och s: inget tyskt rop närmare än så, och så långt emellan (granat får bryta)
  explosion: [18, 32, 85, 115],      // m: nära tonas över till mellan, och mellan till fjärran
  jordregn: 0.35,                    // s efter smällen
  langtBorta: 0.45,                  // så starkt hörs de slumpade smällarna långt bort, mot en riktig explosion på samma avstånd
  bultStang: 0.4,                    // s mellan att slutstycket öppnas och stängs
  faglarTystnar: 0.5, faglarTysta: 6, faglarAter: 25,    // s: fåglarna tystnar vid skott, är tysta, och kommer tillbaka
  faglarInom: 100,                   // m: skott och smällar närmare än så tystar fåglarna
  kvistSteg: [12, 25],               // i skogen knäcks en kvist vart 12:e till 25:e steg, aldrig när spelaren hukar eller smyger
  kvistFiende: { inom: 25, minst: 5, volym: 0.8 / 0.12 },          // m och s: en fiende som rör sig så nära kan knäcka en kvist, så att spelaren hör att någon kommer
  skrammelSteg: [4, 6],              // utrustningen skramlar vart 4:e till 6:e språngsteg
  // Begränsaren sist i kedjan. Den ska släppa igenom enstaka ljud orörda och bara hålla emot när mycket smäller samtidigt.
  begransare: { troskel: -6, kna: 6, kvot: 12, anslag: 0.003, slapp: 0.12 }
};
// Ljud utan diskant: mullret långt borta, röster, flås och puls. De avkodas i halva takten (24 000 i sekunden) och tar då hälften så
// mycket minne. Mätta av ljudchatten (halv_takt.json): inget hörbart ligger över 12 000 svängningar i sekunden.
// Bakgrundens vind och fåglar har lite diskant. De ligger svagt i mixen, och de var de största i minnet: 14 MB mindre.
// Regeln: ett ljud får stå här om det ligger under −57 dB över 11 kHz (mätt med verktyg/diskant.cjs, talen står i tester/diskant.json). Spelarens egna steg och det
// som hörs nära örat lämnas alltid i full takt. Kamraternas steg i grus ligger strax över gränsen och är därför inte med.
// Kulans studs: så ofta (andel av träffarna i sten och metall), och så långt emellan. Husväggens grus: vart tredje skott i en husvägg.
export const STUDS = { chans: 0.2, minst: 0.7, fasad: 1 / 3, fasadMinst: 0.4 };
// Den som går i vetet hörs: en fiende inom så många meter, ett steg så ofta (s).
export const VETESTEG = { inom: 35, takt: 0.62, volym: 0.8 / 0.13, ref: 6 };
export const HALVTAKT = /^(artillerimuller|gevar_fjarran|kulspruta_fjarran|bar_salva|mp40_salva_langt|explosion_granat_(mellan|fjarran)|traff_sack|kompis_[abc]_|fiende_[ab]_|skott_eko|bakgrund_(strid|vind|faglar|vagor)|halla_andan|andas_ut|hjalm_stoter|flas_|puls_|granat_studs_sten|du_foll|skog_(faglar|front)|kompis_steg_(gras|sten)|flock_lyfter|fagel_skrams|faglar_skrams|gammal_dorr|fall_(sida|dyk)_(grus|hart)|uppdrag_klart|skada_egen)/;
// Alla filer kartan använder, i den ordning de ska avkodas: det man hör först kommer först, sedan de långa slingorna, och de nya ljuden sist.
const NYAFILER = [...new Set(Object.values(NYA).flatMap(g => g.filer))];
export const KARTFILER = [...new Set([...Object.entries(GRUPPER).filter(([n]) => !n.startsWith('ny_') && (ROP.pa || !ROP.ord.test(n))).flatMap(([, g]) => g.filer), ...KOMPISSTEG.ytor.flatMap(y => [1, 3].map(n => KOMPISSTEG.fil(y, n))), SVANS, ...Object.values(SLINGOR).map(s => s.fil), ...NYAFILER])];

// Välj en av antal filer, aldrig samma som förra gången. slump ger ett tal 0–1.
export function valj(antal, forra = -1, slump = Math.random) {
  if (antal < 2) return 0; if (forra < 0 || forra >= antal) return Math.min(antal - 1, Math.floor(slump() * antal));
  const i = Math.min(antal - 2, Math.floor(slump() * (antal - 1))); return i >= forra ? i + 1 : i;
}
export const dbTillStyrka = db => Math.pow(10, db / 20);
const mjukt = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Hur mycket av det nära och det fjärran ljudet som hörs på avståndet d. Lika stark summa hela vägen.
export function avstandsvikt(d, nara = MIX.nara, fjarran = MIX.fjarran) {
  const t = Math.max(0, Math.min(1, (d - nara) / (fjarran - nara))); return { nara: Math.cos(t * Math.PI / 2), fjarran: Math.sin(t * Math.PI / 2) };
}
// Hur mycket av de tre explosionsljuden som hörs på avståndet d.
export function explosionsvikter(d, g = MIX.explosion) {
  const a = mjukt(g[0], g[1], d), b = mjukt(g[2], g[3], d); return { nara: Math.sqrt(1 - a), mellan: Math.sqrt(a * (1 - b)), fjarran: Math.sqrt(b) };
}
// Ljudgruppen för steg på ett underlag, och för krypning.
export const steggrupp = (underlag, G = GRUPPER) => G['steg_' + underlag] ? 'steg_' + underlag : 'steg_jord';
// I säd byts krypljudet efter farten: styrka över 1,1 betyder att man kryper fortare än mycket sakta.
export const krypgrupp = (underlag, G = GRUPPER, styrka = 1) => underlag === 'vete' && styrka > 1.1 && G.kryp_vete_fort ? 'kryp_vete_fort' : underlag !== 'jord' && G['kryp_' + underlag] ? 'kryp_' + underlag : 'kryp_gras';
// Ljudgruppen för en kula som träffar ett material, och hur den ska spelas.
// Kulor mot sten och jord räknas ihop: högst ett ljud på så här många sekunder. En träff mycket närmare än den förra hörs ändå.
export const TRAFFTAK = { grupper: ['traff_sten', 'traff_jord'], minst: 0.25, narmare: 0.6 };
export function traffgrupp(material, G = GRUPPER) {
  if ((material === 'godsvagn' || material === 'vagnplat')) return { grupp: G['traff_' + material] ? 'traff_' + material : material === 'godsvagn' ? 'traff_tra' : 'traff_metall' };
  if (material === 'stam') return { grupp: G.traff_stam ? 'traff_stam' : 'traff_tra' }; if (material === 'lov' && G.traff_lov) return { grupp: 'traff_lov' };
  if (material === 'metall') return { grupp: 'traff_metall' }; if (material === 'sten') return { grupp: 'traff_sten' };
  if (material === 'tak') return { grupp: 'traff_sten', takt: 1.15 }; if (material === 'tra') return { grupp: 'traff_tra' };
  if (material === 'sack' || material === 'kropp') return { grupp: 'traff_sack' }; if (material === 'betong') return { grupp: G.traff_betong ? 'traff_betong' : 'traff_sten' };
  if ((material === 'sand' || material === 'vatten' || material === 'taggtrad') && G['traff_' + material]) return { grupp: 'traff_' + material };
  if (material === 'lov') return { grupp: 'traff_jord', volym: 0.4, takt: 1.3, ny: 'traff_lov' };       // löv och buskar: jordens ljud svagt, om det egna saknas
  if (material === 'halm') return { grupp: 'traff_jord', volym: 0.6, ny: 'traff_halm' };
  return { grupp: 'traff_jord' };
}
