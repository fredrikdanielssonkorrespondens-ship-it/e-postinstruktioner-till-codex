// Panorama 12 – alla inställningar på ett ställe. Varje rad kan ändras i menyn (Meny → Inställningar) och sparas i telefonen.
// Fält: id, grupp, namn, varde (standard), min, max, steg, enhet. typ 'bool' = av/på, 'val' = lista.
export const SCHEMA = [
  // --- Rörelse (steg 2 + tillägg A)
  { id: 'maxFart', grupp: 'Rörelse', namn: 'Springfart (maxfart)', varde: 3.6, min: 2, max: 6, steg: 0.1, enhet: 'm/s' },
  { id: 'orkSprangTid', grupp: 'Rörelse', namn: 'Ork: så länge går det att springa', varde: 27, min: 4, max: 60, steg: 1, enhet: 's' },
  { id: 'orkVilaTid', grupp: 'Rörelse', namn: 'Ork: tid att hämta sig helt (gående)', varde: 10, min: 5, max: 60, steg: 1, enhet: 's' },
  { id: 'orkTillbaka', grupp: 'Rörelse', namn: 'Ork som krävs för att springa igen', varde: 20, min: 5, max: 90, steg: 5, enhet: '%' },
  { id: 'fartSmyg', grupp: 'Rörelse', namn: 'Smyg, stående och på knä: andel av maxfart', varde: 14, min: 4, max: 30, steg: 1, enhet: '%' },
  { id: 'fartSakta', grupp: 'Rörelse', namn: 'Gå sakta, stående och på knä: andel av maxfart', varde: 24, min: 10, max: 45, steg: 1, enhet: '%' },
  { id: 'fartGa', grupp: 'Rörelse', namn: 'Gå, bara stående: andel av maxfart', varde: 44, min: 20, max: 80, steg: 1, enhet: '%' },
  { id: 'spakPa', grupp: 'Rörelse', namn: 'Styrspak till vänster (i stället för svep)', varde: false, typ: 'bool' },
  { id: 'knappSida', grupp: 'Rörelse', namn: 'Dra i ställningsknappen: högsta fart åt sidan, andel av maxfart', varde: 44, min: 10, max: 60, steg: 1, enhet: '%' },
  { id: 'knappFram', grupp: 'Rörelse', namn: 'Dra i ställningsknappen: fart framåt och bakåt, andel av maxfart', varde: 14, min: 4, max: 30, steg: 1, enhet: '%' },
  { id: 'blickMest', grupp: 'Rörelse', namn: 'Så långt åt sidan går det att titta medan man går till en flagga', varde: 80, min: 30, max: 120, steg: 5, enhet: '°' },
  { id: 'knaFaktor', grupp: 'Rörelse', namn: 'På knä: andel av farten bakåt och i sidsteg vid kanten', varde: 0.55, min: 0.2, max: 1, steg: 0.05, enhet: '×' },
  { id: 'backFart', grupp: 'Rörelse', namn: 'Backa', varde: 0.6, min: 0.1, max: 1.5, steg: 0.05, enhet: 'm/s' },
  { id: 'sidledProcent', grupp: 'Rörelse', namn: 'Sidsteg, andel av maxfart', varde: 5, min: 1, max: 40, steg: 0.5, enhet: '%' },
  { id: 'sidledSnabb', grupp: 'Rörelse', namn: 'Snabbt sidsteg (två tryck), andel av maxfart', varde: 25, min: 5, max: 60, steg: 1, enhet: '%' },
  { id: 'acceleration', grupp: 'Rörelse', namn: 'Hur snabbt farten ökar', varde: 3.2, min: 1, max: 10, steg: 0.2, enhet: 'm/s²' },
  { id: 'broms', grupp: 'Rörelse', namn: 'Hur snabbt man bromsar', varde: 4.5, min: 1, max: 12, steg: 0.5, enhet: 'm/s²' },
  // --- Krypning (steg 2)
  { id: 'krypProcent1', grupp: 'Krypning', namn: 'Jättelångsam, andel av maxfart', varde: 1.5, min: 0.5, max: 5, steg: 0.1, enhet: '%' },
  { id: 'krypProcent2', grupp: 'Krypning', namn: 'Lite snabbare, andel av maxfart', varde: 3, min: 0.5, max: 5, steg: 0.1, enhet: '%' },
  { id: 'krypProcent3', grupp: 'Krypning', namn: 'Snabb, andel av maxfart (högst 5 %)', varde: 5, min: 0.5, max: 5, steg: 0.1, enhet: '%' },
  { id: 'krypProcent4', grupp: 'Krypning', namn: 'Snabbast, andel av maxfart', varde: 10, min: 5, max: 15, steg: 0.5, enhet: '%' },
  // --- Fingerstyrning (tillägg A)
  { id: 'dragTroskel', grupp: 'Fingerstyrning', namn: 'Hur långt man måste dra', varde: 26, min: 10, max: 80, steg: 2, enhet: 'px' },
  { id: 'hallTid', grupp: 'Fingerstyrning', namn: 'Håll in så här länge för att stanna (kortare = kort tryck)', varde: 0.5, min: 0.3, max: 1.5, steg: 0.05, enhet: 's' },
  { id: 'kantZon', grupp: 'Fingerstyrning', namn: 'Kantzon för sidsteg: så stor del av skärmens bredd på varje sida', varde: 17, min: 8, max: 30, steg: 1, enhet: '%' },
  { id: 'dubbelTid', grupp: 'Fingerstyrning', namn: 'Två tryck vid kanten: längsta tid emellan', varde: 0.35, min: 0.15, max: 0.8, steg: 0.05, enhet: 's' },
  { id: 'vridGrader', grupp: 'Fingerstyrning', namn: 'Vrid kroppen: ett drag över hela skärmen', varde: 90, min: 30, max: 240, steg: 5, enhet: '°' },
  { id: 'snabbVrid', grupp: 'Fingerstyrning', namn: 'Extra vridning när man drar snabbt (0 = ingen)', varde: 360, min: 0, max: 700, steg: 20, enhet: '°' },
  { id: 'lutGrader', grupp: 'Fingerstyrning', namn: 'Titta upp och ner: ett drag över hela skärmen', varde: 35, min: 0, max: 90, steg: 5, enhet: '°' },
  { id: 'fingerTitt', grupp: 'Fingerstyrning', namn: 'Sikta med fingret (till höger om mitten) när gyro saknas', varde: true, typ: 'bool' },
  { id: 'tittKanslighet', grupp: 'Fingerstyrning', namn: 'Känslighet när man siktar med fingret', varde: 1, min: 0.3, max: 3, steg: 0.1, enhet: '×' },
  // --- Kollision (steg 1)
  { id: 'spelarRadie', grupp: 'Kollision', namn: 'Soldatens bredd (radie)', varde: 0.32, min: 0.2, max: 0.6, steg: 0.02, enhet: 'm' },
  { id: 'vapenTillbaka', grupp: 'Kollision', namn: 'Hur långt geväret dras tillbaka vid hinder', varde: 0.3, min: 0.05, max: 0.5, steg: 0.01, enhet: 'm' },
  { id: 'visaFormer', grupp: 'Kollision', namn: 'Provläge: visa osynliga hinder', varde: false, typ: 'bool' },
  // --- Hörnläget (js/horn.js)
  { id: 'hornPa', grupp: 'Hörnläge', namn: 'Stanna själv före ett hushörn när man går längs väggen', varde: true, typ: 'bool' },
  { id: 'hornFart', grupp: 'Hörnläge', namn: 'Stoppet gäller under så här stor del av maxfarten', varde: 45, min: 5, max: 60, steg: 1, enhet: '%' },
  { id: 'murPa', grupp: 'Hörnläge', namn: 'Dras in mot en låg mur och stanna där', varde: true, typ: 'bool' },
  { id: 'hornBorjar', grupp: 'Hörnläge', namn: 'Så mycket måste telefonen vändas eller lutas innan man rör sig ut', varde: 5, min: 2, max: 15, steg: 1, enhet: '°' },
  { id: 'hornTittar', grupp: 'Hörnläge', namn: 'Titta: hela huvudet är förbi hörnet när telefonen har vänts åt sidan', varde: 20, min: 10, max: 60, steg: 1, enhet: '°' },
  { id: 'hornSiktar', grupp: 'Hörnläge', namn: 'Med siktet uppe: man kan skjuta längs väggen när telefonen lutas', varde: 20, min: 10, max: 70, steg: 1, enhet: '°' },
  { id: 'hornMotroll', grupp: 'Hörnläge', namn: 'Så mycket står bilden emot när telefonen lutas (0 = bilden följer telefonen helt)', varde: 50, min: 0, max: 100, steg: 10, enhet: '%' },
  // --- Sikte (steg 3)
  { id: 'vapen', grupp: 'Sikte', namn: 'Gevär', varde: 'garand', typ: 'val', val: [['garand', 'M1 Garand, rödpunkt'], ['kar98k', 'Kar 98k, kikarsikte'], ['garandjarn', 'M1 Garand, vanligt sikte'], ['springfield', 'Springfield, kikarsikte 6×'], ['enfield', 'Enfield, kikarsikte 10×'], ['mg42', 'MG 42, kulspruta'], ['g43', 'Gewehr 43, kikarsikte 4×'], ['thompson', 'Thompson, kulsprutepistol'], ['carbine', 'M1 Carbine, vanligt sikte'], ['bar', 'BAR, kulspruta'], ['colt', 'Colt M1911, pistol'], ['p38', 'Walther P38, pistol'], ['garandm84', 'M1 Garand, kikarsikte 2,2× (senare spel)']] },
  { id: 'prickStorlek', grupp: 'Sikte', namn: 'Röda prickens storlek', varde: 3, min: 1.5, max: 8, steg: 0.5, enhet: 'px' },
  { id: 'prickLjus', grupp: 'Sikte', namn: 'Röda prickens ljusstyrka', varde: 1, min: 0.4, max: 2, steg: 0.1, enhet: '×' },
  { id: 'nollAvstand', grupp: 'Sikte', namn: 'Siktet är inskjutet på (när kulan faller)', varde: 100, min: 25, max: 300, steg: 25, enhet: 'm' },
  { id: 'siktZoom', grupp: 'Sikte', namn: 'Förstoring i rödpunktsiktet (ratten)', varde: 3, min: 1, max: 6, steg: 0.1, enhet: '×' },
  { id: 'jarnZoom', grupp: 'Sikte', namn: 'Förstoring när man siktar med vapen utan kikarsikte', varde: 2, min: 1, max: 3, steg: 0.1, enhet: '×' },
  { id: 'harkors', grupp: 'Sikte', namn: 'Hårkors i kikarsiktet', varde: 'eget', typ: 'val', val: [['eget', 'Fyra stolpar och röd punkt'], ['vapnets', 'Vapnets eget'], ['stolpar', 'Tre stolpar med röd punkt'], ['skala', 'Röd skala'], ['tunt', 'Tunt svart kors']] },
  { id: 'kikarBorjarMinst', grupp: 'Sikte', namn: 'Börja alltid med lägsta förstoring i kikarsiktet', varde: true, typ: 'bool' },
  { id: 'kikarZoom', grupp: 'Sikte', namn: 'Förstoring i Kar 98k-siktet (ratten)', varde: 8, min: 4, max: 12, steg: 0.1, enhet: '×' },
  { id: 'springfieldZoom', grupp: 'Sikte', namn: 'Förstoring i Springfield-siktet (ratten)', varde: 12, min: 6, max: 14, steg: 0.1, enhet: '×' },
  { id: 'enfieldZoom', grupp: 'Sikte', namn: 'Förstoring i Enfield-siktet (ratten)', varde: 16, min: 8, max: 20, steg: 0.1, enhet: '×' },
  { id: 'g43Zoom', grupp: 'Sikte', namn: 'Förstoring i Gewehr 43-siktet (ratten)', varde: 8, min: 4, max: 10, steg: 0.1, enhet: '×' },
  { id: 'm84Zoom', grupp: 'Sikte', namn: 'Förstoring i Garandens kikarsikte (ratten)', varde: 4.4, min: 4.4, max: 8, steg: 0.1, enhet: '×' },
  { id: 'kulfall', grupp: 'Sikte', namn: 'Kulan faller med avståndet (svårare)', varde: false, typ: 'bool' },
  // --- Handgranat (steg 4)
  { id: 'granatKastFart', grupp: 'Handgranat', namn: 'Kastfart utan gyro', varde: 13.5, min: 8, max: 22, steg: 0.5, enhet: 'm/s' },
  { id: 'kastMax', grupp: 'Handgranat', namn: 'Hårdaste kastet med telefonen (13,5 m/s = cirka 25 m)', varde: 13.5, min: 8, max: 30, steg: 0.5, enhet: 'm/s' },
  { id: 'kastBak', grupp: 'Handgranat', namn: 'Så långt bakåt för full kraft', varde: 60, min: 20, max: 100, steg: 5, enhet: '°' },
  { id: 'kastFram', grupp: 'Handgranat', namn: 'Så snabbt framåt för full kraft', varde: 450, min: 150, max: 900, steg: 25, enhet: '°/s' },
  { id: 'granatStubin', grupp: 'Handgranat', namn: 'Tid till explosion', varde: 3.5, min: 2, max: 6, steg: 0.1, enhet: 's' },
  { id: 'granatRadie', grupp: 'Handgranat', namn: 'Farlig radie', varde: 9, min: 4, max: 20, steg: 0.5, enhet: 'm' },
  { id: 'greppFordrojning', grupp: 'Handgranat', namn: 'Extra tid innan handen greppar geväret igen', varde: 0.6, min: 0, max: 2, steg: 0.05, enhet: 's' },
  { id: 'vantaPaSmall', grupp: 'Handgranat', namn: 'Vapnet tas upp först när granaten har exploderat', varde: true, typ: 'bool' },
  { id: 'efterSmall', grupp: 'Handgranat', namn: 'Tid efter explosionen innan vapnet tas upp', varde: 0.3, min: 0, max: 2, steg: 0.05, enhet: 's' },
  { id: 'granatStorlek', grupp: 'Handgranat', namn: 'Explosionens storlek (eld, jord och rök)', varde: 1.3, min: 0.6, max: 2, steg: 0.1, enhet: '×' },
  { id: 'granatMaxPartiklar', grupp: 'Handgranat', namn: 'Högsta antal partiklar', varde: 420, min: 100, max: 900, steg: 20, enhet: 'st' },
  // --- Förbättringar (tillägg C). Alla går att stänga av.
  { id: 'stodPa', grupp: 'Förbättringar', namn: '1. Stadigare sikte med stöd eller liggande', varde: true, typ: 'bool' },
  { id: 'lyftPa', grupp: 'Förbättringar', namn: '1. Titta över en mur genom att lyfta telefonen (på huk)', varde: true, typ: 'bool' },
  { id: 'lyftKraft', grupp: 'Förbättringar', namn: '1. Så mycket huvudet följer med när telefonen lyfts', varde: 1, min: 0.4, max: 2.5, steg: 0.1, enhet: '×' },
  { id: 'andningPa', grupp: 'Förbättringar', namn: '2. Andningsrörelse och Håll andan', varde: true, typ: 'bool' },
  { id: 'hallAndanTid', grupp: 'Förbättringar', namn: '2. Hur länge man kan hålla andan', varde: 10, min: 1, max: 20, steg: 0.5, enhet: 's' },
  { id: 'flammaStorlek', grupp: 'Förbättringar', namn: '3. Mynningsflammornas storlek', varde: 1, min: 0.4, max: 2, steg: 0.1, enhet: '×' },
  { id: 'flammaMinst', grupp: 'Förbättringar', namn: '3. Fiendens flamma: minsta storlek på skärmen', varde: 36, min: 6, max: 80, steg: 2, enhet: 'px' },
  { id: 'traffEffektPa', grupp: 'Förbättringar', namn: '3. Olika träffar i jord, trä, sten och metall', varde: true, typ: 'bool' },
  { id: 'traffStorlek', grupp: 'Förbättringar', namn: '3. Träffarnas storlek (damm och flisor)', varde: 1.6, min: 0.6, max: 3, steg: 0.1, enhet: '×' },
  { id: 'kastbanaPa', grupp: 'Förbättringar', namn: '4. Svag båge som visar var granaten landar', varde: true, typ: 'bool' },
  { id: 'rekylPa', grupp: 'Förbättringar', namn: '5. Rekyl i bilden', varde: true, typ: 'bool' },
  { id: 'rekylStyrka', grupp: 'Förbättringar', namn: '5. Rekylens styrka', varde: 1, min: 0, max: 2, steg: 0.05, enhet: '×' },
  { id: 'skottmarkenPa', grupp: 'Förbättringar', namn: '6. Skottmärken i väggar, murar, trä och plåt', varde: true, typ: 'bool' },
  { id: 'blod', grupp: 'Förbättringar', namn: '6. Blod vid träffar', varde: true, typ: 'bool' },
  { id: 'skottmarkeStorlek', grupp: 'Förbättringar', namn: '6. Skottmärkenas storlek', varde: 1, min: 0.5, max: 1.6, steg: 0.1, enhet: '×' },
  { id: 'skottmarkenMax', grupp: 'Förbättringar', namn: '6. Högsta antal skottmärken (gäller nästa gång spelet startas)', varde: 96, min: 24, max: 192, steg: 24, enhet: 'st' },
  // --- Spel
  { id: 'fiendeTraff', grupp: 'Spel', namn: 'Hur bra fienden skjuter', varde: 1, min: 0, max: 2, steg: 0.1, enhet: '×' },
  { id: 'fiendeTakt', grupp: 'Spel', namn: 'Tid mellan fiendernas skott (de turas om)', varde: 1.6, min: 0.2, max: 4, steg: 0.1, enhet: 's' },
  { id: 'ododlig', grupp: 'Spel', namn: 'Provläge: du kan inte bli träffad', varde: false, typ: 'bool' },
  // --- Bild och ljud
  { id: 'kvalitet', grupp: 'Bild och ljud', namn: 'Bildkvalitet', varde: 'mellan', typ: 'val', val: [['lag', 'Låg (snabbast)'], ['mellan', 'Mellan'], ['hog', 'Hög (snyggast)']] },
  { id: 'fargton', grupp: 'Bild och ljud', namn: 'Dovare färger (gäller nästa gång spelet startas)', varde: 'mellan', typ: 'val', val: [['av', 'Av (klara färger)'], ['lite', 'Lite'], ['mellan', 'Mellan'], ['mycket', 'Mycket']] },
  { id: 'grasPa', grupp: 'Bild och ljud', namn: 'Gräs nära spelaren', varde: true, typ: 'bool' },
  { id: 'skuggorPa', grupp: 'Bild och ljud', namn: 'Skuggor', varde: true, typ: 'bool' },
  { id: 'himmelsljusPa', grupp: 'Bild och ljud', namn: 'Mjukt himmelsljus (Fältet)', varde: true, typ: 'bool' },
  { id: 'vindPa', grupp: 'Bild och ljud', namn: 'Vind i gräs, vete och löv (Fältet)', varde: true, typ: 'bool' },
  { id: 'vindStyrka', grupp: 'Bild och ljud', namn: 'Vindens styrka', varde: 1, min: 0.2, max: 2, steg: 0.1, enhet: '×' },
  { id: 'faglarPa', grupp: 'Bild och ljud', namn: 'Fåglar och andra djur', varde: true, typ: 'bool' },
  { id: 'lackagePa', grupp: 'Bild och ljud', namn: 'Tunnor som läcker vatten', varde: true, typ: 'bool' },
  { id: 'vibrationPa', grupp: 'Bild och ljud', namn: 'Vibration', varde: true, typ: 'bool' },
  { id: 'reprisPa', grupp: 'Bild och ljud', namn: 'Kulan i repris vid långa träffar (två spelare: alltid)', varde: true, typ: 'bool' },
  { id: 'glimtPa', grupp: 'Bild och ljud', namn: 'Glimt i fiendens kikarsikte', varde: true, typ: 'bool' },
  { id: 'sparPa', grupp: 'Bild och ljud', namn: 'Spår i gräs och mark', varde: true, typ: 'bool' },
  { id: 'glasPa', grupp: 'Bild och ljud', namn: 'Glasrutor som går sönder (banor med glas)', varde: true, typ: 'bool' },
  { id: 'siktDetalj', grupp: 'Bild och ljud', namn: 'Detaljer långt bort i kikarsiktet. 1 = lika fint som på nära håll, 0 = som utan sikte', varde: 1, min: 0, max: 1, steg: 0.1, enhet: '×' },
  { id: 'synfaltUppratt', grupp: 'Bild och ljud', namn: 'Synfält i stående läge. Högre värde visar mer åt sidorna.', varde: 84, min: 68, max: 96, steg: 2, enhet: '°' },
  { id: 'fingerSkak', grupp: 'Sikte', namn: 'Skakning i siktet när man vrider med fingret (0 = ingen)', varde: 0.4, min: 0, max: 5, steg: 0.2, enhet: 'mrad' },
  { id: 'volym', grupp: 'Bild och ljud', namn: 'Ljudvolym', varde: 0.8, min: 0, max: 1, steg: 0.05, enhet: '×' },
  { id: 'bakgrund', grupp: 'Bild och ljud', namn: 'Bakgrundsljud: vind, fåglar och strid långt bort', varde: 1, min: 0, max: 2, steg: 0.1, enhet: '×' },
  { id: 'nyaLjud', grupp: 'Bild och ljud', namn: 'Nya ljud (av = de förra)', varde: true, typ: 'bool' },
  { id: 'visaFps', grupp: 'Bild och ljud', namn: 'Visa bilder per sekund', varde: false, typ: 'bool' }
];
const NYCKEL = 'panorama12:installningar:v1';
export const STANDARD = Object.fromEntries(SCHEMA.map(s => [s.id, s.varde]));
export const I = { ...STANDARD };            // aktuella värden – läs I.gaFart osv.
const lyssnare = new Set();
function begransa(s, v) {
  if (s.typ === 'bool') return !!v;
  if (s.typ === 'val') return s.val.some(a => a[0] === v) ? v : s.varde;
  v = Number(v); if (!Number.isFinite(v)) return s.varde;
  return Math.min(s.max, Math.max(s.min, v));
}
export function las() {
  try { const j = JSON.parse(localStorage.getItem(NYCKEL) || '{}'); for (const s of SCHEMA) if (s.id in j) I[s.id] = begransa(s, j[s.id]); } catch (e) { /* inget sparat eller lagring avstängd */ }
  I.visaFormer = false;                         // provlägen startar alltid avstängda
  return I;
}
// En bana kan ha ett vapen som passar bäst (js/bana.js). Det lånas ut tills spelaren själv har valt ett, och sparas inte som spelarens val.
const VALT = 'panorama12:vapenvalt'; let lant = null;
export function lanaVapen(id) { try { if (localStorage.getItem(VALT) || 'vapen' in JSON.parse(localStorage.getItem(NYCKEL) || '{}')) return false; } catch (e) { /* lagring avstängd */ } lant = id; I.vapen = id; return true; }
export function valtSjalv() { lant = null; try { localStorage.setItem(VALT, '1'); } catch (e) { /* lagring avstängd */ } }
// En bana kan också bestämma vapnet och hur mycket kikarsiktet förstorar (BANOR.<bana>.spel). Spelarens egna val ligger kvar och sparas som de var.
const last = new Map();
export function lasVapen(id, zoomId, [min, max]) {
  const lagg = (k, v) => { if (!last.has(k)) last.set(k, { v: I[k] }); I[k] = v; }; lagg('vapen', id); if (!zoomId) return;
  const s = SCHEMA.find(a => a.id === zoomId); if (!s) return; lagg(zoomId, max); s.min = min; s.max = max;
}
export const vapenLast = () => last.has('vapen');
export function spara() { try { const ut = {}; for (const s of SCHEMA) if (last.has(s.id)) { if (last.get(s.id).v !== s.varde) ut[s.id] = last.get(s.id).v; } else if (I[s.id] !== s.varde && !(lant && s.id === 'vapen' && I.vapen === lant)) ut[s.id] = I[s.id]; localStorage.setItem(NYCKEL, JSON.stringify(ut)); } catch (e) { /* lagring avstängd */ } }
export function satt(id, v) { const s = SCHEMA.find(a => a.id === id); if (!s) return; I[id] = begransa(s, v); spara(); for (const f of lyssnare) f(id, I[id]); }
export function aterstall() { Object.assign(I, STANDARD); spara(); for (const f of lyssnare) f(null, null); }
export function vidAndring(f) { lyssnare.add(f); return () => lyssnare.delete(f); }
// Härledda värden (m/s) så att all kod räknar lika.
export const fart = {
  del: p => I.maxFart * p / 100,
  kryp: n => I.maxFart * (n === 4 ? Math.min(15, I.krypProcent4) : Math.min(5, [I.krypProcent1, I.krypProcent2, I.krypProcent3][n - 1])) / 100,      // n = 1 (mycket sakta), 2, 3 (snabb): aldrig över 5 % av maxfart. 4 = den snabbaste krypningen (Fredrik, 27 december).
  sidled: () => I.maxFart * I.sidledProcent / 100,
  sidledSnabb: () => I.maxFart * Math.max(I.sidledProcent, I.sidledSnabb) / 100
};
export function textVarde(s, v = I[s.id]) { if (s.typ === 'bool') return v ? 'På' : 'Av'; if (s.typ === 'val') return (s.val.find(a => a[0] === v) || [0, v])[1]; const d = s.steg < 0.1 ? 2 : s.steg < 1 ? 1 : 0; return v.toFixed(d).replace('.', ',') + ' ' + (s.enhet || ''); }
