// Panorama 12 – vapenmenyn: vapnen ligger på en trähylla var. Namnet står på en mässingsskylt på hyllkanten och datan är ingraverad i eken under.
// Ett tryck på vapnet tar det och går tillbaka till spelet (data-g="vapen:<id>", se hud.js). Ett tryck på skylten fäller ut mer om vapnet.
//
// Bilderna h_<id>.webp är ritade av spelets egna vapenmodeller på en hylla i 3D. Namnet på skylten finns i bilden: ändras ett namn måste bilden ritas om.
// Magasin, reserv, förstoring och utgångsfart läses ur spelets egna tabeller, så att menyn alltid stämmer med spelet.
// Kaliber, vikt och skott per minut är de verkliga vapnens. För gevär är det riktad eld, för automatvapen spelets egen takt.
import { VAPEN } from './vapenlista.js';
import { SCHEMA } from './installningar.js';

const MAPP = 'texturer/vapenmeny/', KAL = { p303: '.303', p3006: '.30-06', p792: '7,92 mm', p30c: '.30', p45: '.45', p9: '9 mm' };
// namn, kort = namnet på knappen i spelet, slag = sorten och landet, kal = patronen, takt = skott per minut (riktad eld), zoom = inställningen med förstoringen
export const FAKTA = {
  enfield: { namn: 'Lee-Enfield No. 4 (T)', kort: 'Lee-Enfield', slag: 'Prickskyttegevär · Storbritannien', kal: 'p303', takt: 20, vikt: 4.1, zoom: 'enfieldZoom' },
  springfield: { namn: 'Springfield M1903A4', kort: 'Springfield', slag: 'Prickskyttegevär · USA', kal: 'p3006', takt: 15, vikt: 3.9, zoom: 'springfieldZoom' },
  kar98k: { namn: 'Karabiner 98k', kort: 'Kar 98k', slag: 'Prickskyttegevär · Tyskland', kal: 'p792', takt: 15, vikt: 3.9, zoom: 'kikarZoom' },
  g43: { namn: 'Gewehr 43', kort: 'Gewehr 43', slag: 'Prickskyttegevär · Tyskland', kal: 'p792', takt: 30, vikt: 4.1, zoom: 'g43Zoom' },
  garandm84: { namn: 'M1 Garand med kikarsikte', kort: 'Garand, kikare', slag: 'Prickskyttegevär · USA', kal: 'p3006', takt: 40, vikt: 4.3, zoom: 'm84Zoom' },
  garand: { namn: 'M1 Garand med rödpunkt', kort: 'Garand, rödpunkt', slag: 'Gevär · USA', kal: 'p3006', takt: 40, vikt: 4.3, zoom: 'siktZoom' },
  garandjarn: { namn: 'M1 Garand', kort: 'Garand', slag: 'Gevär · USA', kal: 'p3006', takt: 40, vikt: 4.3 },
  carbine: { namn: 'M1 Carbine', kort: 'M1 Carbine', slag: 'Karbin · USA', kal: 'p30c', takt: 45, vikt: 2.4 },
  thompson: { namn: 'Thompson M1A1', kort: 'Thompson', slag: 'Kulsprutepistol · USA', kal: 'p45', vikt: 4.8 },
  bar: { namn: 'BAR M1918A2', kort: 'BAR', slag: 'Kulsprutegevär · USA', kal: 'p3006', vikt: 8.8 },
  mg42: { namn: 'MG 42', kort: 'MG 42', slag: 'Kulspruta · Tyskland', kal: 'p792', vikt: 11.6 },
  colt: { namn: 'Colt M1911A1', kort: 'Colt M1911', slag: 'Pistol · USA', kal: 'p45', vikt: 1.1 },
  p38: { namn: 'Walther P38', kort: 'Walther P38', slag: 'Pistol · Tyskland', kal: 'p9', vikt: 0.9 }
};
const tal = (v, d = 0) => v.toFixed(d).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/, '\u202f');
// Sex uppgifter: [rubrik, värde]
export function rutor(id) {
  const D = VAPEN[id], F = FAKTA[id], z = F.zoom && SCHEMA.find(s => s.id === F.zoom), t = v => tal(v, Number.isInteger(v) ? 0 : 1);
  return [['Kaliber', KAL[F.kal]], ['Magasin', `${D.magasin} + ${D.klamrar * D.magasin}`], ['Per minut', D.auto ? tal(Math.round(60 / D.skottTid / 50) * 50) : F.takt ? 'ca ' + F.takt : 'halvauto'], ['Förstoring', z ? `${t(z.min)}–${t(z.max)}×` : 'ingen'], ['Fart', tal(D.v0) + ' m/s'], ['Vikt', tal(F.vikt, 1) + ' kg']];
}
// Det som fälls ut under skylten. laddas, skjuter, langd, ar = i bruk från, antal = tillverkade, sikte = det riktiga siktet (null = inget att säga). Runda tal, för källorna skiljer sig lite åt.
const M = (om, laddas, skjuter, langd, ar, antal, sikte, spel) => ({ om, laddas, skjuter, langd, ar, antal, sikte, spel });
export const MER = {
  enfield: M('Britternas prickskyttegevär. De gevär som sköt bäst vid provskjutningen valdes ut och byggdes om med kikarsikte och kindstöd av vapensmederna Holland & Holland.', 'löst magasin', 'ett skott i taget', '1,13 m', '1942', null, '3,5 gångers förstoring', 'Starkast förstoring av alla. Bäst på långt håll, helst liggande.'),
  springfield: M('Den amerikanska arméns prickskyttegevär. Det byggdes av Remington direkt för kikarsikte och saknar därför vanliga riktmedel.', 'patroner uppifrån', 'ett skott i taget', '1,10 m', '1943', 'ca 28 000', 'ca 2,5 gångers förstoring', 'Fint hårkors. Bra på långt håll.'),
  kar98k: M('Det vanligaste tyska geväret under hela kriget. Utvalda gevär försågs med kikarsikte och gick till prickskyttar.', 'laddram med 5 patroner', 'ett skott i taget', '1,11 m', '1935', 'över 14 miljoner', 'oftast 4 gångers förstoring', 'Stor kikarbild. Bra på medel och långt håll.'),
  g43: M('Tysklands svar på de halvautomatiska gevären hos fienden. Tekniken påverkades av sovjetiska gevär som hade erövrats på östfronten.', 'löst magasin', 'halvautomat', '1,13 m', '1943', 'ca 400 000', '4 gångers förstoring', 'Flera snabba skott efter varandra, med kikarsikte.'),
  garandm84: M('Garand för prickskyttar. Siktet sitter till vänster, för patronerna måste ner uppifrån. Den kom för sent för landstigningen i Normandie.', 'laddram med 8 patroner', 'halvautomat', '1,10 m', 'slutet av kriget', null, '2,2 gångers förstoring', 'Snabbt och träffsäkert. Skjut igen utan att tappa målet.'),
  garand: M('Samma gevär som den vanliga Garand, men med ett modernt rödpunktssikte. Så såg det aldrig ut 1944. Siktet finns för att spelet ska vara lätt att lära sig.', 'laddram med 8 patroner', 'halvautomat', '1,10 m', '1936, utan siktet', null, 'påhittat för spelet', 'Lättast att sikta med. Bra att börja med.'),
  garandjarn: M('Den amerikanska infanteristens vanliga gevär. Det laddar om sig självt mellan skotten, medan de flesta tyska soldater måste ladda om för hand.', 'laddram med 8 patroner', 'halvautomat', '1,10 m', '1936', 'ca 5,4 miljoner', null, 'Pålitlig på medelavstånd. Tom laddram hoppar ut med ett pling.'),
  carbine: M('Ett litet och lätt gevär för befäl, förare, signalister och fallskärmssoldater. Svagare patron än Garand, men mycket lättare att bära.', 'löst magasin', 'halvautomat', '0,90 m', '1942', 'ca 6 miljoner', null, 'Snabb att rikta. Bäst på nära och medel håll.'),
  thompson: M('Den berömda kulsprutepistolen i en enklare version för kriget. Tung, men kraftig och lätt att hålla kvar på målet på nära håll.', 'löst magasin', 'automateld', '0,81 m', '1942', 'ca 1,5 miljoner av alla modeller', null, 'Skjut korta skurar. Bäst i byar och vid häckar.'),
  bar: M('Skyttegruppens tunga stöd, ritat av John Browning redan under första världskriget. Den här modellen har två hastigheter, omkring 350 och 550 skott i minuten.', 'löst magasin', 'automateld', '1,21 m', '1918, senare förbättrad', null, null, 'Tung och skakig stående. Skjut på knä eller liggande.'),
  mg42: M('Tyskarnas snabba kulspruta, gjord av pressad plåt för att gå fort att bygga. Amerikanska soldater kallade den Hitlers motorsåg efter ljudet. Pipan blev så het att den måste bytas ofta.', 'band med patroner', 'automateld', '1,22 m', '1942', 'ca 400 000', null, 'Snabbast av alla. Skjut liggande, i korta skurar.'),
  colt: M('Amerikanska arméns pistol i båda världskrigen, ritad av John Browning. Stor och långsam kula som slår hårt på nära håll.', 'magasin i greppet', 'halvautomat', '0,22 m', '1911', null, null, 'För nära håll, när allt annat är tomt.'),
  p38: M('Den tyska arméns nya pistol, som skulle ersätta den dyrare Luger. Första skottet går att skjuta utan att spänna hanen först.', 'magasin i greppet', 'halvautomat', '0,22 m', '1938', 'ca 1 miljon', null, 'Lätt att hålla still. För nära håll.')
};
export function merRader(id) { const m = MER[id]; return [['Laddas med', m.laddas], ['Skjuter', m.skjuter], ['Längd', m.langd], ['I bruk från', m.ar], ['Tillverkade', m.antal], ['Riktigt sikte', m.sikte]].filter(r => r[1]); }
export function skapaVapenmeny(rot, adress = s => s) {
  const url = fil => `url('${adress(MAPP + fil + '.webp')}')`, mask = id => `<span class="vsym" style="-webkit-mask-image:${url('s_' + id)};mask-image:${url('s_' + id)}"></span>`; let vald = '', tid = 0;
  const hylla = ([id, F], n) => `<div class="vhylla${id === vald ? ' vald' : ''}"><button type="button" class="vta" data-g="vapen:${id}" aria-pressed="${id === vald}" aria-label="Ta ${F.namn}, ${F.slag.replace(' · ', ', ')}"></button>
      <div class="vplan" style="background-image:${url('h_' + id)}"><button type="button" class="vskylt" data-mer="${id}" aria-expanded="false" aria-label="Mer om ${F.namn}"></button></div>
      <div class="vinfo" style="--bit:${n * 3 % 4}"><div class="vslag"><span>${F.slag.split(' · ').join('</span>' + (id === vald ? '<span>✓ Valt</span>' : '') + '<span>')}</span></div><div class="vdata">${rutor(id).map(([a, b]) => `<span><small>${a}</small><b>${b}</b></span>`).join('')}</div></div>
      <div class="vmer" hidden><p>${MER[id].om}</p><dl>${merRader(id).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p class="vspel"><b>I spelet</b> ${MER[id].spel}</p></div></div>`;
  function rita() { tid = performance.now(); rot.style.setProperty('--vagg', url('vagg')); rot.innerHTML = '<p class="vtips">Tryck på vapnet för att ta det. Tryck på skylten för att läsa mer.</p>' + Object.entries(FAKTA).map(hylla).join(''); }
  // Skylten: fäller ut eller ihop. onclick och inte addEventListener: menyn skapas om när bilderna är hämtade, och två lyssnare skulle ta ut varandra. Bara ett vapen är utfällt åt gången, och hyllan man tryckte på står kvar på samma plats på skärmen.
  rot.onclick = e => { const b = e.target.closest('button[data-mer]'); if (!b || performance.now() - tid < 350) return; const h = b.closest('.vhylla'), ut = h.querySelector('.vmer').hidden, fore = h.getBoundingClientRect().top;
    for (const x of rot.querySelectorAll('.vhylla')) { const p = ut && x === h; x.querySelector('.vmer').hidden = !p; x.classList.toggle('oppen', p); x.querySelector('.vskylt').setAttribute('aria-expanded', p); }
    const rull = rot.closest('#meny'); if (rull) rull.scrollTop += h.getBoundingClientRect().top - fore; if (ut) h.querySelector('.vmer').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
  // Besked på en hylla medan vapnets paket hämtas, eller när det inte gick att hämta (se valjVapen i huvud.js). Tom text tar bort beskedet.
  function status(id, text) { for (const e of rot.querySelectorAll('.vhylla')) { const k = e.querySelector('.vta'); if (text && k && k.dataset.g === 'vapen:' + id) e.dataset.besked = text; else delete e.dataset.besked; } }
  return { mask, status, oppna: rita, visaVald() { const e = rot.querySelector('.vald'); if (e) e.scrollIntoView({ block: 'center' }); }, vald(id) { vald = id; } };
}
