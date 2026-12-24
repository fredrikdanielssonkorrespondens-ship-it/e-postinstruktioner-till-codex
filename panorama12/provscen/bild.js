// Tar provscenens bilder och skriver mätningen. Kräver Node och Playwright (finns i Claudes molnmiljö).
//   node bild.js --typ vapen --roll eget_vapen --modell /hela/sökvägen/gevar.glb --modell /hela/sökvägen/hander.glb --oga -0.013,0.19,0.36 --ut /hela/sökvägen/ut
//   node bild.js --typ figur --roll soldat_lod0 --modell soldat.glb --klipp Idle --klipp Walk@0.4 --ut ut
//   node bild.js --typ miljo --roll hus_lod0 --modell hus.glb --vy gatan:0,1.66,12:0,1.5,0 --ut ut
//   node bild.js --typ effekt --ark explosion.png --kol 8 --rad 8 --rutor 64 --add 0.6 --storlek 4 --ut ut
// Se LAS_MIG.md. Bilderna hamnar i --ut tillsammans med matt.txt och matt.json.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), http = require('http');

const val = {}; { const a = process.argv.slice(2); for (let i = 0; i < a.length; i++) if (a[i].startsWith('--')) { const k = a[i].slice(2), v = a[i + 1] === undefined || a[i + 1].startsWith('--') ? '1' : a[++i]; (val[k] = val[k] || []).push(v); } }
const en = k => (val[k] || [])[0], typ = en('typ') || 'miljo', ut = path.resolve(en('ut') || 'ut');
if (!['vapen', 'figur', 'miljo', 'effekt'].includes(typ) || (typ === 'effekt' ? !en('ark') : !val.modell)) { console.log('Ange --typ vapen|figur|miljo och minst en --modell fil.glb, eller --typ effekt och --ark bild.png. Se LAS_MIG.md.'); process.exit(2); }

// En liten webbserver som bara lyssnar på den här datorn. Den lämnar ut spelets kod (js/ och provscen/) och de filer du pekar ut.
const ROT = path.resolve(__dirname, '..'), mappar = [], MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };
const lagg = fil => { const hel = path.resolve(fil); if (!fs.existsSync(hel)) { console.log('Filen finns inte: ' + hel); process.exit(2); } let i = mappar.indexOf(path.dirname(hel)); if (i < 0) i = mappar.push(path.dirname(hel)) - 1; return `/_m/${i}/${encodeURIComponent(path.basename(hel))}`; };
const server = http.createServer((req, res) => {
  let p; try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch (e) { res.writeHead(400); return res.end(); }
  const m = /^\/_m\/(\d+)\/(.+)$/.exec(p); let bas, fil;
  if (m && mappar[+m[1]]) { bas = mappar[+m[1]]; fil = path.join(bas, m[2]); } else if (/^\/(js|provscen)\//.test(p)) { bas = ROT; fil = path.join(ROT, p); } else { res.writeHead(404); return res.end(); }
  if (!path.resolve(fil).startsWith(path.resolve(bas) + path.sep)) { res.writeHead(403); return res.end(); }
  fs.readFile(fil, (fel, data) => { if (fel) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': MIME[path.extname(fil).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(data); });
});

(async () => {
  const q = new URLSearchParams({ typ, ren: '1' });
  for (const f of val.modell || []) q.append('modell', lagg(f)); if (en('ark')) q.set('ark', lagg(en('ark')));
  for (const k of ['roll', 'oga', 'kol', 'rad', 'rutor', 'add', 'storlek', 'mitt', 'ljus', 'fps']) if (en(k) !== undefined) q.set(k, en(k));
  for (const k of ['klipp', 'vy']) for (const v of val[k] || []) q.append(k, v);
  await new Promise(ok => server.listen(0, '127.0.0.1', ok)); const adress = `http://127.0.0.1:${server.address().port}/provscen/index.html?${q}`;
  fs.mkdirSync(ut, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 852, height: 393 }, deviceScaleFactor: +(en('skala') || 2) });
  const logg = []; p.on('console', m => { const t = m.text(); if (m.type() === 'error' || m.type() === 'warning') if (!/GPU stall|GL Driver|Automatic fallback|WebGL: INVALID/.test(t)) logg.push(m.type() + ': ' + t.slice(0, 300)); }); p.on('pageerror', e => logg.push('SIDFEL: ' + (e.stack || e.message).slice(0, 600)));
  let kod = 0;
  try {
    await p.goto(adress); await p.waitForFunction('window.__prov && window.__prov.klar', null, { timeout: 120000 });
    const s = await p.evaluate(() => { const P = window.__prov; return { fel: P.fel, vyer: P.vyer.map(v => ({ namn: v.namn, storlek: v.storlek })), matt: P.matt, rader: P.rader, text: P.text, oga: P.oga || null }; });
    if (s.fel) { console.log('PROVSCENEN KUNDE INTE BYGGAS\n' + s.fel); kod = 1; }
    const bilder = [];
    for (const v of s.vyer) { await p.setViewportSize({ width: v.storlek[0], height: v.storlek[1] }); const r = await p.evaluate(n => window.__prov.visa(n), v.namn); await p.screenshot({ path: path.join(ut, v.namn + '.png') }); bilder.push({ namn: v.namn, bredd: v.storlek[0], hojd: v.storlek[1], ...r }); }
    const rad = bilder.map(x => `${x.namn}.png  (${x.anrop} ritningar, ${x.trianglar} trianglar i bild)`).join('\n');
    const text = s.text + (s.oga ? `\n\nÖgats plats i siktbilderna (--oga): ${s.oga.join(', ')}` : '') + '\n\nBILDER\n' + (rad || 'Inga bilder: inget gick att visa.') + (logg.length ? '\n\nMEDDELANDEN FRÅN SIDAN\n' + [...new Set(logg)].slice(0, 20).join('\n') : '');
    fs.writeFileSync(path.join(ut, 'matt.txt'), text + '\n'); fs.writeFileSync(path.join(ut, 'matt.json'), JSON.stringify({ typ, roll: en('roll') || '', matt: s.matt, kontroll: s.rader, oga: s.oga, bilder }, null, 1));
    console.log(text); console.log('\nAllt ligger i ' + ut);
    if (!s.vyer.length) kod = 1;
  } catch (e) { console.log('VERKTYGET STANNADE: ' + (e.message || e) + (logg.length ? '\n' + logg.join('\n') : '')); kod = 1; }
  await b.close(); server.close(); process.exit(kod);
})();
