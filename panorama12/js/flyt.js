// Panorama 12 – hur bra spelet har gått på telefonen: medelsekunden, de trögaste sekunderna och hur ofta grafiken har startats om.
// Raden står längst ner i menyn, så att en skärmbild av menyn räcker som rapport.
export function skapaFlyt(max = 900) {
  const r = []; let n = 0, t = 0;
  return {
    // dt = sekunder sedan förra bilden. En paus på mer än en sekund (byte av app, menyn) räknas inte.
    steg(dt) { if (!(dt > 0) || dt > 1) return; n++; t += dt; if (t >= 1) { r.push(n / t); if (r.length > max) r.shift(); n = t = 0; } },
    matt() { if (r.length < 5) return null; const s = [...r].sort((a, b) => a - b); return { mitt: s[s.length >> 1], trog: s[Math.floor(s.length * 0.05)], sek: r.length }; },
    text(skarpa, omstarter = 0) { const m = this.matt(); return m ? `${Math.round(m.mitt)} bilder/s, trögast ${Math.round(m.trog)}, skärpa ${Math.round(skarpa * 100)} %${omstarter ? `, grafiken omstartad ${omstarter} ${omstarter === 1 ? 'gång' : 'gånger'}` : ''}` : ''; }
  };
}
