// Panorama 12 – vapenmenyn: ett stort kort med bild och data för ett vapen, och under det alla vapen i ett rutnät.
// Ett tryck på ett vapen visar kortet. Knappen längst ner väljer vapnet och går tillbaka till spelet (data-g="vapen:<id>", se hud.js).
//
// Magasin, reserv, förstoring och utgångsfart läses ur spelets egna tabeller, så att menyn alltid stämmer med spelet.
// Kaliber, vikt och skott per minut är de verkliga vapnens. För gevär är det riktad eld, för automatvapen spelets egen takt.
import { VAPEN } from './vapenlista.js';
import { SCHEMA } from './installningar.js';

const MAPP = 'texturer/vapenmeny/', KAL = { p303: ['.303', '7,7 × 56 mm'], p3006: ['.30-06', '7,62 × 63 mm'], p792: ['7,92 mm', '7,92 × 57 mm'], p30c: ['.30 Carbine', '7,62 × 33 mm'], p45: ['.45 ACP', '11,43 × 23 mm'], p9: ['9 mm', '9 × 19 mm'] };
const BULT = ['manuellt slutstycke'], HALV = ['halvautomat'], AUTO = ['automateld'];
// namn, kort = namnet i rutnätet, slag = sorten och landet, kal = patronen, takt = skott per minut (riktad eld), zoom = inställningen med förstoringen, rad = en mening om hur det används
export const FAKTA = {
  enfield: { namn: 'Lee-Enfield No. 4 (T)', kort: 'Lee-Enfield', slag: 'Prickskyttegevär · Storbritannien', kal: 'p303', takt: 20, satt: BULT, vikt: 4.1, zoom: 'enfieldZoom', rad: 'Starkast förstoring. Bäst på långt håll.' },
  springfield: { namn: 'Springfield M1903A4', kort: 'Springfield', slag: 'Prickskyttegevär · USA', kal: 'p3006', takt: 15, satt: BULT, vikt: 3.9, zoom: 'springfieldZoom', rad: 'Fint hårkors. Bra på långt håll.' },
  kar98k: { namn: 'Karabiner 98k', kort: 'Kar 98k', slag: 'Prickskyttegevär · Tyskland', kal: 'p792', takt: 15, satt: BULT, vikt: 3.9, zoom: 'kikarZoom', rad: 'Stor kikarbild. Bra på medel och långt håll.' },
  g43: { namn: 'Gewehr 43', kort: 'Gewehr 43', slag: 'Prickskyttegevär · Tyskland', kal: 'p792', takt: 30, satt: HALV, vikt: 4.1, zoom: 'g43Zoom', rad: 'Snabba skott efter varandra, med kikarsikte.' },
  garandm84: { namn: 'M1 Garand med kikarsikte', kort: 'Garand, kikare', slag: 'Prickskyttegevär · USA', kal: 'p3006', takt: 40, satt: HALV, vikt: 4.3, zoom: 'm84Zoom', rad: 'Snabbt och träffsäkert. Siktet kom först efter 1944.' },
  garand: { namn: 'M1 Garand med rödpunkt', kort: 'Garand, rödpunkt', slag: 'Gevär · USA', kal: 'p3006', takt: 40, satt: HALV, vikt: 4.3, zoom: 'siktZoom', sikte: 'rödpunktssikte', rad: 'Lätt att sikta med. Siktet är påhittat för spelet.' },
  garandjarn: { namn: 'M1 Garand', kort: 'Garand', slag: 'Gevär · USA', kal: 'p3006', takt: 40, satt: HALV, vikt: 4.3, rad: 'Allround. Bra på medelavstånd.' },
  carbine: { namn: 'M1 Carbine', kort: 'M1 Carbine', slag: 'Karbin · USA', kal: 'p30c', takt: 45, satt: HALV, vikt: 2.4, rad: 'Lätt och snabb. Bäst på nära och medel håll.' },
  thompson: { namn: 'Thompson M1A1', kort: 'Thompson', slag: 'Kulsprutepistol · USA', kal: 'p45', satt: AUTO, vikt: 4.8, rad: 'Håll in för att skjuta skurar. Bäst på nära håll.' },
  bar: { namn: 'BAR M1918A2', kort: 'BAR', slag: 'Kulsprutegevär · USA', kal: 'p3006', satt: AUTO, vikt: 8.8, rad: 'Tungt. Stadigast på knä eller liggande.' },
  mg42: { namn: 'MG 42', kort: 'MG 42', slag: 'Kulspruta · Tyskland', kal: 'p792', satt: AUTO, vikt: 11.6, rad: 'Snabbast av alla. Skjut liggande eller med stöd.' },
  colt: { namn: 'Colt M1911A1', kort: 'Colt M1911', slag: 'Pistol · USA', kal: 'p45', satt: HALV, vikt: 1.1, rad: 'Kraftig pistol för nära håll.' },
  p38: { namn: 'Walther P38', kort: 'Walther P38', slag: 'Pistol · Tyskland', kal: 'p9', satt: HALV, vikt: 0.9, rad: 'Lätt pistol för nära håll.' }
};
const tal = (v, d = 0) => v.toFixed(d).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/, '\u202f');
// Sex rutor: [rubrik, stort värde, liten rad under]
export function rutor(id) {
  const D = VAPEN[id], F = FAKTA[id], z = F.zoom && SCHEMA.find(s => s.id === F.zoom), heltal = v => tal(v, Number.isInteger(v) ? 0 : 1);
  return [['Kaliber', ...KAL[F.kal]], ['Magasin', D.magasin + ' skott', `+ ${D.klamrar * D.magasin} i reserv`],
    D.auto ? ['Skott per minut', tal(Math.round(60 / D.skottTid / 50) * 50), F.satt[0]] : F.takt ? ['Skott per minut', 'ca ' + F.takt, F.satt[0]] : ['Skott per minut', '1 per tryck', F.satt[0]],
    ['Förstoring', z ? `${heltal(z.min)}–${heltal(z.max)}×` : 'Ingen', z ? F.sikte || 'kikarsikte' : 'öppet sikte'], ['Kulans fart', tal(D.v0) + ' m/s', `ca ${tal(Math.round(D.v0 * 3.6 / 50) * 50)} km/h`], ['Vikt', tal(F.vikt, 1) + ' kg', z ? 'utan sikte' : 'utan patroner']];
}
export function skapaVapenmeny(rot, adress = s => s) {
  const bild = (s, fil) => `<span class="${s}" style="background-image:url('${adress(MAPP + fil + '.webp')}')"></span>`, mask = id => { const u = `url('${adress(MAPP + 's_' + id + '.webp')}')`; return `<span class="vsym" style="-webkit-mask-image:${u};mask-image:${u}"></span>`; };
  let vald = '', visad = '';
  function rita() {
    const F = FAKTA[visad]; if (!F) return;
    rot.innerHTML = `<div class="vkort"><div class="vbild">${bild('vfoto', 'v_' + visad)}</div>
      <div class="vnamn"><div><h2>${F.namn}</h2><p>${F.slag}</p></div>${bild('vpatron', F.kal)}</div>
      <dl class="vdata">${rutor(visad).map(([a, b, c]) => `<div><dt>${a}</dt><dd>${b}<small>${c}</small></dd></div>`).join('')}</dl><p class="vrad">${F.rad}</p></div>
      <div class="vlista">${Object.keys(FAKTA).map(id => `<button type="button" data-visa="${id}" class="${id === visad ? 'visad' : ''}${id === vald ? ' vald' : ''}" aria-pressed="${id === visad}">${mask(id)}<small>${FAKTA[id].kort}</small></button>`).join('')}</div>
      <button type="button" class="primar vvalj" data-g="vapen:${visad}">${visad === vald ? 'Fortsätt med' : 'Välj'} ${F.kort}</button>`;
  }
  rot.addEventListener('click', e => { const b = e.target.closest('button[data-visa]'); if (!b) return; visad = b.dataset.visa; rita(); });
  // status: byter texten på knappen längst ner, till exempel medan vapnets filer hämtas. las = knappen går inte att trycka på.
  function status(text, las) { const k = rot.querySelector('.vvalj'); if (k) { k.textContent = text; k.disabled = !!las; } }
  return { mask, status, oppna() { visad = vald; rita(); }, vald(id) { vald = visad = id; rita(); }, get visad() { return visad; } };
}
