// En soldat som är långt från sin ledare och inte går att hjälpa fram får inte ta alla vägsökningar (js/grupp.js, hjalpEfter).
// Kör: node tester/hjalp.test.mjs
import { skapaGrupp } from '../js/grupp.js';
let sok = 0, fel = 0; const prov = (ok, text) => { console.log((ok ? 'ok   ' : 'FEL  ') + text); if (!ok) fel++; };
const nat = { narmast: (x, z) => [x, z], rakt: () => true, fri: () => true, vag: () => { sok++; return null; } }, K = { fritt: () => false, flytta: (x, z, a, b) => ({ x: a, z: b }), strale: () => null, former: [], blockerad: () => false };
const ledare = { x: 0, y: 0, z: 0, oga: 1.6, stallning: 'sta', fart: 0, riktning: 0, siktar: false, lever: true, manniska: true };
const soldat = (x, z) => ({ i: 0, x, y: 0, z, oga: 1.6, stallning: 'sta', lever: true, synlig: true, halsa: 100, skott: 0, beskjuten: 0, synliga: [], order: null });
let kvar = 0, tagna = 0; const pott = { tid: 0, rop: [-99, -99], ta() { if (kvar <= 0) return false; kvar--; tagna++; return true; } };
const G = skapaGrupp({ ledare, nat, K, hojd: () => 0, pott, slump: () => 0.5 }); G.satt([soldat(200, 200)]);
for (let i = 0; i < 600; i++) { kvar = 1; pott.tid += 1 / 60; G.uppdatera(1 / 60, { fiender: [], egna: [] }); }
prov(tagna > 5, `han försöker fortfarande (${tagna} gånger på tio sekunder)`); prov(tagna < 60, `men de andra får minst nio av tio vägsökningar (han tog ${tagna} av 600)`);
console.log(fel ? fel + ' fel' : 'HJÄLP EFTER: GICK'); process.exit(fel ? 1 : 0);
