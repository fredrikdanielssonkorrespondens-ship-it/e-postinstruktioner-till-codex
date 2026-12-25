// Slår ihop npm-paketet peerjs och dess beroenden till EN fil som spelet kan läsa utan byggsteg: js/vendor/peerjs.esm.js.
// Licenstexterna för allt som följer med skrivs både överst i filen och i js/vendor/LICENSE-peerjs.txt.
// PeerJS används bara i nätprovet för två spelare (js/nat/peervag.js).
//
// Körs bara när PeerJS ska bytas mot en annan version:
//   cd panorama12/verktyg
//   npm install
//   npm install --no-save peerjs@1.5.5
//   node bunta_peerjs.mjs
// Ligger peerjs i en annan mapp anges den:  node bunta_peerjs.mjs <mappen med node_modules>
import { build, version as esbuildVersion } from 'esbuild';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const har = dirname(fileURLToPath(import.meta.url)), nm = join(process.argv[2] || har, 'node_modules'), ut = join(har, '..', 'js', 'vendor');
const r = await build({ entryPoints: [join(nm, 'peerjs/dist/bundler.mjs')], bundle: true, format: 'esm', minify: true, target: 'safari15', legalComments: 'none', write: false, metafile: true });
// Paketen som följer med i filen, med peerjs först. eventemitter3 ligger redan inbakat i peerjs egen fil och syns därför inte i listan från esbuild.
const funna = Object.keys(r.metafile.inputs).map(f => (/node_modules\/((?:@[^/]+\/)?[^/]+)\//.exec(f) || [])[1]).filter(Boolean);
const paket = [...new Set(['peerjs', ...funna, 'eventemitter3'])].map(namn => {
  const mapp = join(nm, namn), p = JSON.parse(readFileSync(join(mapp, 'package.json'), 'utf8')), fil = readdirSync(mapp).find(f => /^licen[sc]e/i.test(f));
  if (!fil) throw new Error('Hittar ingen licenstext för ' + namn);
  const text = readFileSync(join(mapp, fil), 'utf8').replace(/\r/g, '').trim();
  if (text.includes('*/')) throw new Error('Licenstexten för ' + namn + ' går inte att lägga i en kommentar');
  return { namn, version: p.version, licens: p.license, text };
});
const linje = '='.repeat(72), peer = paket[0];
const texter = paket.map(p => `${linje}\n${p.namn} ${p.version} (${p.licens})\n${linje}\n\n${p.text}\n`).join('\n\n');
const licensfil = `peerjs.esm.js är npm-paketet peerjs ${peer.version} hopslaget med sina beroenden till en fil (esbuild ${esbuildVersion}, förminskad).\n` +
  'Filen görs av panorama12/verktyg/bunta_peerjs.mjs. Den används bara i nätprovet för två spelare. Delarna och deras licenser:\n\n\n' + texter;
const huvud = `/*! PeerJS ${peer.version} med beroenden, hopslaget till en fil med esbuild ${esbuildVersion}. Källa: npm-paketet peerjs.\n` +
  '    Filen görs av panorama12/verktyg/bunta_peerjs.mjs. Samma licenstexter finns i js/vendor/LICENSE-peerjs.txt.\n\n' + texter.trim() + '\n*/\n';
writeFileSync(join(ut, 'peerjs.esm.js'), huvud + r.outputFiles[0].text);
writeFileSync(join(ut, 'LICENSE-peerjs.txt'), licensfil);
console.log(paket.map(p => `${p.namn} ${p.version} (${p.licens})`).join(', '));
console.log(`peerjs.esm.js ${Math.round((huvud.length + r.outputFiles[0].text.length) / 1024)} kB, varav kod ${Math.round(r.outputFiles[0].text.length / 1024)} kB`);
