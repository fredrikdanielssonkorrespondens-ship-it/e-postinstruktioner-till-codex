// Panorama 12 – klippkarta. Spelet säger vad soldaten ska göra ("gå", "knäa", "falla"), och den här listan
// talar om vilket klipp i modellen som menas. Byter man soldatmodell (andra klippnamn, annat skelett) ändrar man bara här.
// Varje rad är en önskelista: det första klippet som finns i modellen används.
export const KLIPP = {
  sta: ['Idle', 'Idle_Rifle'],                      // står
  kna: ['Launcher_Fire_Kneel', 'Crouch_Idle'],      // knästående skjutställning
  ligg: ['Prone_Fire', 'Prone_Idle'],               // liggande skjutställning
  ga: ['Walk'],                                     // patrullgång
  knaGa: ['Crouch_Walk'],                           // går hukad
  spring: ['Sprint', 'Jog_Rifle'],                  // Sprint först: i Jog_Rifle rör sig fötterna som i 8 m/s och sjunker 11 cm ner i marken
  traffad: ['Hit'],
  faller: ['Death', 'Q_Death'],
  fallerSnabbt: ['Q_Death', 'Death']
};
// Hur fort figuren rör sig i klippet, meter per sekund. Används när en soldat följer en annan spelare: stegen spelas
// fortare eller långsammare så att fötterna inte glider. Mätt på fötternas rörelse i klippen med tester/prov/klippfart.js.
// Gång och hukad gång är jämna klipp och värdena är säkra. Springklippet är ojämnt (4–6 m/s), så där är värdet ungefärligt.
export const KLIPPFART = { ga: 1.3, spring: 5, knaGa: 0.7 };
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
// Geväret (Kar98k-modellen) i sina egna mått, meter: −z är mynningen, +y uppåt, +x åt skyttens höger.
export const GEVAR98 = {
  mynning: [-0.013, 0.157, -0.564], kolv: [-0.013, 0.085, 0.55],
  // var handflatans mitt ligger an, åt vilket håll handen pekar (handled → knogar) och åt vilket håll handflatan vetter
  greppH: { punkt: [0.004, 0.096, 0.3], pekar: [0, -0.45, -0.89], handflata: [-1, 0, 0] },      // höger hand om kolvhalsen
  greppV: { punkt: [-0.013, 0.131, -0.1], pekar: [0.8, 0, -0.6], handflata: [0, 1, 0] }         // vänster hand under framstocken
};
// Träffytor (meter) och hur mycket en träff tar av soldatens 100 poäng.
export const TRAFFYTOR = { huvud: { radie: 0.125, upp: 0.11, skada: 200 }, kropp: { radie: 0.2, skada: 75 }, ben: { radie: 0.095, skada: 45 } };
