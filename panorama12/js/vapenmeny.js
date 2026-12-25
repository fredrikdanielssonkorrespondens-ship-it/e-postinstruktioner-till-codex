// Panorama 12 – vapenmenyn: vapnen ligger på en trähylla var, och på raden under hyllan står namnet och datan.
// Ett tryck på en hylla tar vapnet och går tillbaka till spelet (data-g="vapen:<id>", se hud.js).
//
// Bilderna h_<id>.webp är ritade av spelets egna vapenmodeller på en hylla i 3D. Vapen med samma patron har samma patron stående på hyllan, i rätt storlek mot vapnet.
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
export function skapaVapenmeny(rot, adress = s => s) {
  const url = fil => `url('${adress(MAPP + fil + '.webp')}')`, mask = id => `<span class="vsym" style="-webkit-mask-image:${url('s_' + id)};mask-image:${url('s_' + id)}"></span>`; let vald = '';
  function rita() {
    rot.style.setProperty('--vagg', url('vagg'));
    rot.innerHTML = Object.entries(FAKTA).map(([id, F]) => `<button type="button" class="vhylla${id === vald ? ' vald' : ''}" data-g="vapen:${id}" aria-pressed="${id === vald}"><span class="vplan" style="background-image:${url('h_' + id)}"></span>
      <span class="vinfo"><span class="vnamn"><b>${F.namn}</b><small>${F.slag}</small></span><span class="vdata">${rutor(id).map(([a, b]) => `<span><small>${a}</small><b>${b}</b></span>`).join('')}</span></span></button>`).join('');
  }
  // Besked på en hylla medan vapnets paket hämtas, eller när det inte gick att hämta (se valjVapen i huvud.js). Tom text tar bort beskedet.
  function status(id, text) { for (const e of rot.querySelectorAll('.vhylla')) { if (text && e.dataset.g === 'vapen:' + id) e.dataset.besked = text; else delete e.dataset.besked; } }
  return { mask, status, oppna() { rita(); }, visaVald() { const e = rot.querySelector('.vald'); if (e) e.scrollIntoView({ block: 'center' }); }, vald(id) { vald = id; } };
}
