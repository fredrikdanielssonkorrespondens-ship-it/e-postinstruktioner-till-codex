// Bygger sidan med egen länk: hela spelet i några få filer som kan ligga på en vanlig webbplats. Inget Claude-konto behövs för att öppna den.
//   node bygg_lank.mjs <utmapp> [adressen till sidan, t.ex. https://exempel.github.io/arkiv/panorama12/] [--nat]
//
// --nat bygger duellsidan för två spelare. Utan --nat följer nätbiblioteket inte med, och sidan kan inte kontakta någon tjänst
// (se lasNatval i js/nat/natspel.js). En sida som kontaktar tjänster på nätet läggs aldrig ut utan att ägaren har sagt ja.
// Duellsidan läggs bredvid spelet (mappen duell) och har samma nyckel. Därför rörs adress.json aldrig av ett bygge med --nat.
//
// Alla modeller, bilder och ljud läggs i ett låst paket (se js/paket.js), eftersom några saknar licensbevis och webbplatsen är öppen.
// Varje vapen får ett eget litet paket (vapen_<namn>.bin) med sin modell och sina händer. Sidan hämtar ett vapen först när det väljs,
// så att ingen behöver hämta alla vapen för att börja spela.
// Varje bana i mappen banor får ett eget paket (bana_<namn>.bin), som sidan hämtar först när banan ska spelas. Banornas licenstexter
// läggs öppet bredvid sidan i LICENSER.txt: de ska följa med materialet.
// Nyckeln läses ur länken i ../adress.json. Finns den inte skapas en ny. Filen adress.json sparas aldrig i arkivet.
// Kräver esbuild:  npm install   i den här mappen.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, rmSync } from 'node:fs';
import { join, dirname, relative, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { deflateRawSync } from 'node:zlib';
import { build } from 'esbuild';
import { packa3, oppna, nyNyckel, nyckelUrLank } from '../js/paket.js';
import { packaModell, vecklaModell, skillnad } from '../js/modellklam.js';
import { vapenpaket } from '../js/vapenhander.js';
import { BARA_OVNINGSBYN } from '../js/bana.js';
import { LJUDFILER } from '../js/ljud.js';
import { HORISONT } from '../js/riktmarken.js';

const flaggor = process.argv.slice(2).filter(a => a.startsWith('--')), [ut, adress = ''] = process.argv.slice(2).filter(a => !a.startsWith('--')), NAT = flaggor.includes('--nat');
const rot = join(dirname(fileURLToPath(import.meta.url)), '..');
if (flaggor.some(f => f !== '--nat')) { console.error('Okänd flagga: ' + flaggor.join(' ')); process.exit(1); }
if (!ut) { console.error('Ange en utmapp.'); process.exit(1); }
const TYPER = { '.glb': 'model/gltf-binary', '.json': 'application/json', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.bin': 'application/octet-stream' };      // .bin: himlens mjuka ton (texturer/himmel/dag_ton.bin)
const BANTYPER = { ...TYPER, '.jpg': 'image/jpeg' };          // det en bana består av (se verktyg/packa_bana.py)
const alla = m => readdirSync(join(rot, m), { withFileTypes: true }).flatMap(d => d.isDirectory() ? alla(join(m, d.name)) : [join(m, d.name)]);
const las = namn => ({ namn: namn.split(sep).join('/'), typ: BANTYPER[extname(namn)], data: new Uint8Array(readFileSync(join(rot, namn))) });
const en = (t, a, b) => { if (t.split(a).length !== 2) throw new Error('Hittade inte exakt en gång: ' + a.slice(0, 80)); return t.replace(a, () => b); };
const klam = d => new Uint8Array(deflateRawSync(d, { level: 9 }));          // modeller och tabeller kläms ihop: en tredjedel mindre att hämta
// Modellerna packas först med js/modellklam.js: måtten avrundas (banorna högst en kvarts millimeter, figurer, händer och vapen högst en femtondel) och sparas som skillnader. Då blir de mindre än hälften så stora.
const modellklam = f => {
  if (!f.namn.endsWith('.glb')) return f; const val = f.namn.startsWith('modeller/') ? { meter: 8192, normal: 1024, uv: 16384 } : { meter: 2048 }, d = packaModell(f.data, val); if (!d || klam(d).length > klam(f.data).length * 0.97) return f;
  const fel = skillnad(f.data, vecklaModell(d), val); if (fel) throw new Error('Modellen blev inte densamma igen: ' + f.namn + ': ' + fel); return { ...f, data: d };
};
const marke = d => createHash('sha256').update(d).digest('hex').slice(0, 10);

// ---- nyckeln ----
const adressfil = join(rot, 'adress.json'); let nyckel = '';
try { nyckel = nyckelUrLank(new URL(JSON.parse(readFileSync(adressfil, 'utf8')).lank).hash); } catch (e) { /* ingen adress än */ }
const ny = !nyckel; if (ny) nyckel = nyNyckel();
if (NAT && ny) { console.error('Det finns ingen nyckel än. Bygg den vanliga sidan först, med adress: duellsidan har samma nyckel.'); process.exit(1); }
if (adress && !NAT) writeFileSync(adressfil, JSON.stringify({ lank: new URL(adress).href.replace(/#.*$/, '') + '#' + nyckel }) + '\n');

// ---- paketen ----
// Övningsbyn går inte att öppna på duellsidan. Dess egna filer tas inte med där, så att ingen hämtar dem i onödan.
// Ljud som spelet inte använder (till exempel de tysta rösterna, ROP i js/ljudkarta.js) ligger kvar i ljud/ men följer inte med.
const ANVANDA = new Set(LJUDFILER.map(n => 'ljud/' + n + '.mp3')), oanvant = n => { const s = n.split(sep).join('/'); return s.startsWith('ljud/') && !s.startsWith('ljud/extra/') && !ANVANDA.has(s); };      // ljud/extra: lösa ljud som en modul läser själv (ljud.extra i js/ljud.js)
// Bakgrundskulissen vid horisonten ligger i sin egen banas paket, så att ingen hämtar de andra banornas. Motiv som ingen bana har följer inte med.
const kuliss = n => n.split(sep).join('/').startsWith('texturer/horisont/');
// Himlar som spelet inte visar följer inte med: den gamla dagshimlen i ett lager, kvällshimlen (bara för prov) och den gamla rökpelaren.
const gammalHimmel = n => /^texturer\/himmel\/(dag\.webp|kvall|rokpelare)/.test(n.split(sep).join('/'));
// Bilder och modeller som bara en bana använder ligger i den banans paket. Ån, ekbron och stenarna i ån finns på Fältet. Huset vid bron använder samma träbild till sin bro. Korna går på de två banorna, arbetshästarna i Byn och på Prickskyttebanan. En mapp slutar med /, annars är det en enda fil.
const BARA_BANAN = { falt: ['texturer/aa/', 'modeller/sten/', 'modeller/ko/', 'modeller/hare/'], husbro: ['texturer/aa/ek.webp', 'modeller/ko/'], byn: ['modeller/hast/', 'modeller/hastplats/'], prick: ['modeller/hast/', 'modeller/hare/'] }, banans = Object.values(BARA_BANAN).flat(), bananseget = n => banans.some(m => n.split(sep).join('/').startsWith(m));
const allaFiler = ['modeller', 'texturer', 'ljud'].flatMap(alla).filter(n => TYPER[extname(n)] && !n.endsWith('.glb.json') && !oanvant(n) && !kuliss(n) && !gammalHimmel(n) && !bananseget(n) && !(NAT && BARA_OVNINGSBYN.test(n.split(sep).join('/')))).sort().map(las);
// Vapnens paket. Ett vapen som saknar alla sina filer får inget paket (då används den gamla modellen). Saknas bara några är något fel, och bygget stoppas.
// Byggkontroll även för titeln. Kontrollera filnamn, typ och varje byte.
async function packa(filer, n, klam) {
  const p = await packa3(filer,n,klam);
  const m = await oppna(p,n);
  if (m.size !== filer.length) throw new Error('Fel antal filer i NPK3');
  for (const f of filer) {
    const g=m.get(f.namn);
    if (!g || g.typ!==f.typ || !Buffer.from(g.data).equals(Buffer.from(f.data)))
      throw new Error('Fel efter återläsning av NPK3: '+f.namn);
  }
  return p;
}
const VP = vapenpaket(), iDel = new Map(), delar = {}; for (const [n, l] of Object.entries(VP)) for (const s of l) iDel.set(s, n);
for (const [n, l] of Object.entries(VP)) {
  const f = allaFiler.filter(x => iDel.get(x.namn) === n); if (!f.length) continue;
  if (f.length !== l.length) throw new Error('Vapnet ' + n + ' saknar filer: ' + l.filter(s => !f.some(x => x.namn === s)).join(', '));
  const p = await packa(f.map(modellklam), nyckel, klam);
  delar['vapen_' + n] = { data: p, filer: f.map(x => x.namn) };
}
const filer = allaFiler.filter(x => !delar['vapen_' + iDel.get(x.namn)]);
for (const n of ['dag_moln.webp', 'dag_ton.bin']) if (!filer.some(x => x.namn === 'texturer/himmel/' + n)) throw new Error('Himlen saknas i paketet: texturer/himmel/' + n);      // utan dem ritar spelet den gamla himlen
// Startpaketet: titelbilden, bankorten och figurerna på knapparna. Det är litet och öppnas först, så att startsidan blir klar direkt.
const SYMBOLER = ['sta', 'kna', 'ligg', 'springer'].map(n => 'bilder/symboler/symbol_' + n + '.png').concat('bilder/symboler/figurer.webp', ...['a', 'b', 'c'].map(n => 'bilder/symboler/portratt_' + n + '.webp'));      // figurer.webp: de rörliga figurerna på fartknapparna
const KORT = existsSync(join(rot, 'bilder/bankort')) ? alla('bilder/bankort').filter(n => extname(n) === '.webp').sort().map(las) : [];
for (const d of existsSync(join(rot, 'banor')) ? readdirSync(join(rot, 'banor')) : []) if (existsSync(join(rot, 'banor', d, 'LICENSER.txt')) && !KORT.some(k => k.namn === `bilder/bankort/${d}.webp`)) throw new Error('Banan ' + d + ' saknar bankort: bilder/bankort/' + d + '.webp');
const start = await packa([las('bilder/titel.webp'), ...KORT, ...SYMBOLER.map(n => ({ namn: n, typ: n.endsWith('.webp') ? 'image/webp' : 'image/png', data: new Uint8Array(readFileSync(join(rot, n))) }))], nyckel), paket = await packa(filer.map(modellklam), nyckel, klam);
const banor = {}, licenser = [];
for (const d of existsSync(join(rot, 'banor')) ? readdirSync(join(rot, 'banor'), { withFileTypes: true }).filter(d => d.isDirectory()) : []) {
  const H = HORISONT[d.name], bild = H && join('texturer', 'horisont', H.typ + '.webp'); if (bild && !existsSync(join(rot, bild))) throw new Error('Banan ' + d.name + ' saknar sin bakgrundskuliss: ' + bild);
  const f = [...alla(join('banor', d.name)).filter(n => BANTYPER[extname(n)] && !n.endsWith('packat.json')), ...(bild ? [bild] : []), ...(BARA_BANAN[d.name] || []).filter(m => existsSync(join(rot, m))).flatMap(m => m.endsWith('/') ? alla(m.slice(0, -1).split('/').join(sep)) : [m.split('/').join(sep)]).filter(n => TYPER[extname(n)])].sort().map(las), p = await packa(f.map(modellklam), nyckel, klam);
  const lic = join(rot, 'banor', d.name, 'LICENSER.txt'); if (!existsSync(lic)) throw new Error('Banan ' + d.name + ' saknar LICENSER.txt. Kör verktyg/packa_bana.py.');
  licenser.push('BANAN ' + d.name.toUpperCase() + '\n\n' + readFileSync(lic, 'utf8').trim()); banor[d.name] = { data: p, antal: f.length };
}

// ---- koden ----
const gemensamt = { bundle: true, format: 'iife', minify: true, charset: 'utf8', target: ['safari15.4', 'chrome100'], write: false, logLevel: 'error' };
const spel = (await build({ ...gemensamt, entryPoints: [join(rot, 'js/huvud.js')], define: { 'import.meta.url': '__SIDA__' }, banner: { js: 'var __SIDA__=new URL("js/",document.baseURI).href;' + (NAT ? 'var P12NAT=true;' : '') }, external: NAT ? [] : [join(rot, 'js/vendor/peerjs.esm.js')], legalComments: 'eof' })).outputFiles[0].text;
if (!NAT && /RTCPeerConnection/.test(spel)) throw new Error('Nätbiblioteket följde med i ett vanligt bygge.');
const forst = (await build({ ...gemensamt, entryPoints: [join(rot, 'js/egenlank.js')], legalComments: 'none' })).outputFiles[0].text;
const css = async f => (await build({ entryPoints: [join(rot, f)], minify: true, charset: 'utf8', target: ['safari15.4', 'chrome100'], write: false, logLevel: 'error' })).outputFiles[0].text;
let stil = await css('stil.css') + await css('js/delat/gyrobox.css'); let titlar = 0; stil = stil.replace(/url\(["']?bilder\/titel\.webp["']?\)/g, () => { titlar++; return 'var(--titel,linear-gradient(#2b3226,#12160f))'; });      // titelbilden ligger i det låsta startpaketet
if (!titlar || /bilder\/titel/.test(stil)) throw new Error('Titelbilden hittades inte i stil.css.');
// Figurerna på knapparna (bilder/symboler) ligger i det låsta startpaketet. På sidan står en genomskinlig mask i deras ställe
// tills js/egenlank.js har öppnat paketet och lagt in dem.
let figurer = 0; stil = stil.replace(/url\(["']?bilder\/symboler\/[a-z_]+\.(?:png|webp)["']?\)/g, () => { figurer++; return 'linear-gradient(transparent,transparent)'; });
if (figurer !== SYMBOLER.length || /bilder\/symboler\//.test(stil)) throw new Error('Figurerna i stil.css stämmer inte med startpaketet (' + figurer + ' av ' + SYMBOLER.length + ').');

// ---- sidan ----
const P12FILER = { start: ['start.bin?v=' + marke(start), start.length], paket: ['paket.bin?v=' + marke(paket), paket.length], banor: Object.fromEntries(Object.entries(banor).map(([n, b]) => [n, ['bana_' + n + '.bin?v=' + marke(b.data), b.data.length]])),
  delar: Object.fromEntries(Object.entries(delar).map(([n, d]) => [n, [n + '.bin?v=' + marke(d.data), d.data.length, d.filer]])) };
let sida = readFileSync(join(rot, 'index.html'), 'utf8');
sida = en(sida, /<meta name="claude:search"[^>]*>/.exec(sida)[0], '<meta name="robots" content="noindex, nofollow">\n<meta name="referrer" content="no-referrer">\n<link rel="apple-touch-icon" href="ikon.png">\n<link data-gyrobox>');
sida = en(sida, '<link rel="stylesheet" href="stil.css">', '<style>' + stil + '</style>');
sida = en(sida, '<script type="module" src="js/huvud.js"></script>', '<script>var P12FILER=' + JSON.stringify(P12FILER) + ';' + (NAT ? 'var P12NAT=true;' : '') + forst.replace(/<\/script/gi, '<\\/script') + '</script>\n<script src="spel.js?v=' + marke(spel) + '"></script>');

if (existsSync(ut)) rmSync(ut, { recursive: true }); mkdirSync(ut, { recursive: true });
writeFileSync(join(ut, 'index.html'), sida); writeFileSync(join(ut, 'spel.js'), spel); writeFileSync(join(ut, 'start.bin'), start); writeFileSync(join(ut, 'paket.bin'), paket); writeFileSync(join(ut, 'ikon.png'), readFileSync(join(rot, 'bilder/ikon.png')));
for (const [n, b] of Object.entries(banor)) writeFileSync(join(ut, 'bana_' + n + '.bin'), b.data);
for (const [n, d] of Object.entries(delar)) writeFileSync(join(ut, n + '.bin'), d.data);
// Spelets egna källrader (LICENSER_SPEL.txt) står först: material med licensen CC BY kräver att källan anges där det sprids.
{ const spel = join(rot, 'LICENSER_SPEL.txt'); if (existsSync(spel)) licenser.unshift(readFileSync(spel, 'utf8').trim()); }
if (licenser.length) writeFileSync(join(ut, 'LICENSER.txt'), 'Licenser och källor för Normandie Panorama 12\n\n' + licenser.join('\n\n') + '\n');
const kb = n => Math.round(n / 1024) + ' kB';
console.log(`${filer.length} filer i paketet, ${kb(paket.length)} | ${Object.keys(delar).length} vapenpaket, ${kb(Object.values(delar).reduce((s, d) => s + d.data.length, 0))} (störst ${kb(Math.max(0, ...Object.values(delar).map(d => d.data.length)))})${Object.entries(banor).map(([n, b]) => ` | bana ${n}: ${b.antal} filer, ${kb(b.data.length)}`).join('')} | titelbild ${kb(start.length)} | kod ${kb(spel.length)} | sida ${kb(sida.length)} | nätprov: ${NAT ? 'JA' : 'nej'} | nyckel: ${ny ? 'ny' : 'samma som förut'}${adress && !NAT ? ' | länken står i ' + relative(process.cwd(), adressfil) : NAT ? ' | adress.json är orörd' : ''}`);
