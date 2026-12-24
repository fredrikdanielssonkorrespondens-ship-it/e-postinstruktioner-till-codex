// Prov av knappen "Kopiera länken till Safari" utan telefon. Körs med: node tester/tillsafari.test.mjs
import { skapaTillSafari, SAFARITEXT } from '../js/tillsafari.js';

let fel = 0, antal = 0; const ok = (v, text) => { antal++; if (!v) { fel++; console.log('FEL:', text); } };
const LANK = 'https://exempel.invalid/spel';
// svar = vad kopieringen ger: true, false, 'trög' (svarar aldrig) eller 'kast' (ett fel)
function miljo({ svar = true, fil = { ok: true, json: async () => ({ lank: LANK }) } } = {}) {
  const kopierat = [];
  const s = skapaTillSafari({
    global: { fetch: async () => { if (fil === null) throw new Error('borta'); return fil; } }, vanta: async () => {},
    tillUrklipp: text => { kopierat.push(text); return svar === 'trög' ? new Promise(() => {}) : svar === 'kast' ? Promise.reject(new Error('nej')) : Promise.resolve(svar); }
  });
  return { s, kopierat };
}
{ const { s, kopierat } = miljo(); ok(await s.hamta() === LANK, 'länken läses ur filen'); ok(s.text() === SAFARITEXT.vilar, 'råd före trycket'); const l = s.kopiera(); ok(kopierat.length === 1 && kopierat[0] === LANK, 'kopieringen görs direkt i trycket, innan något väntas in'); ok(await l === 'kopierad' && /klistra in/.test(s.text()), 'kopierad: säg att länken ska klistras in'); }
for (const svar of [false, 'trög', 'kast']) { const { s } = miljo({ svar }); await s.hamta(); ok(await s.kopiera() === 'visa' && /Håll fingret/.test(s.text()), 'kopieringen gick inte (' + svar + '): visa länken i stället'); }
{ const { s, kopierat } = miljo({ fil: { ok: false } }); ok(await s.hamta() === '' && await s.kopiera() === 'saknas' && kopierat.length === 0, 'utan adressfil händer ingenting'); }
{ const { s } = miljo({ fil: null }); ok(await s.hamta() === '', 'ett nätfel ger ingen länk'); }
{ const { s } = miljo(); for (const dalig of ['javascript:alert(1)', 'http://exempel.invalid', 'https://exempel.invalid/"onclick', '', null, 7]) ok(s.satt(dalig) === '', 'bara riktiga https-länkar tas emot: ' + dalig); ok(s.satt(LANK) === LANK, 'en riktig länk tas emot'); }
console.log(fel ? `SAFARI: ${fel} FEL av ${antal}` : `SAFARI: alla ${antal} prov godkända`); process.exit(fel ? 1 : 0);
