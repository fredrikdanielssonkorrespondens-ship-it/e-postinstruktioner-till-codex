// Raden om bilder per sekund i menyn.
import assert from 'node:assert/strict';
import { skapaFlyt } from '../js/flyt.js';
let ok = 0; const t = (n, f) => { f(); ok++; console.log('ok ', n); };
const kor = (F, sek, fps) => { for (let i = 0; i < sek * fps; i++) F.steg(1 / fps); };
t('ingen rad förrän det finns fem sekunder att räkna på', () => { const F = skapaFlyt(); kor(F, 3, 60); assert.equal(F.text(1), ''); });
t('jämn fart ger samma tal på båda ställena', () => { const F = skapaFlyt(); kor(F, 20, 50); assert.equal(F.text(0.86), '50 bilder/s, trögast 50, skärpa 86 %'); });
t('en trög stund syns som trögast men flyttar inte mitten', () => { const F = skapaFlyt(); kor(F, 60, 58); kor(F, 8, 22); const m = F.matt(); assert.ok(Math.abs(m.mitt - 58) < 1.5 && m.trog < 25, JSON.stringify(m)); });
t('pauser räknas inte som tröghet', () => { const F = skapaFlyt(); kor(F, 10, 60); F.steg(12); F.steg(0); F.steg(NaN); kor(F, 10, 60); assert.ok(F.matt().trog > 55); });
t('omstarter skrivs ut', () => { const F = skapaFlyt(); kor(F, 8, 40); assert.match(F.text(1, 1), /omstartad 1 gång$/); assert.match(F.text(1, 3), /omstartad 3 gånger$/); });
t('listan växer inte för evigt', () => { const F = skapaFlyt(30); kor(F, 80, 30); assert.equal(F.matt().sek, 30); });
console.log(ok + ' prov ok');
