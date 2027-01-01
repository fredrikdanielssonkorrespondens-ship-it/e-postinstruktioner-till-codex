// Panorama 12 – strecken uppe till höger: ett streck för varje fiende man har fällt (Fredrik 1 januari: "ett streck … ett belönande grej som nästan hoppar fram").
// Strecket kommer stort från mitten av bilden och hoppar upp till de andra. Vart femte läggs tvärs över gruppen. Träff i huvudet ger ett gult streck och står i klartext.
export const STRECK = { grupp: 5, text: 2.6, landar: 0.42, mest: 40 };      // streck per grupp, sekunder som texten syns, sekunder tills strecket sitter på plats, flest som ritas (sedan bara talet)
// Vad som står bredvid: { rubrik, rad }. d = { del, langd, slag }  slag = 'soldat' | 'spelare' | 'kurir'
export function strecktext(d) {
  const m = d.langd >= 3 ? `${Math.round(d.langd)} m` : ''; return { rubrik: d.del === 'huvud' ? 'Huvudträff' : d.slag === 'spelare' ? 'Motspelaren fälld' : d.slag === 'kurir' ? 'Kuriren fälld' : 'Fälld', rad: d.del === 'huvud' && d.slag === 'spelare' ? ['Motspelaren', m].filter(Boolean).join(' · ') : m };
}
// Strecken i grupper: [[0, 1, 0, 0, 1], [0]] där 1 = huvudträff.
export function streckgrupper(l, S = STRECK) { const ut = []; l.slice(-S.mest).forEach((h, i) => { if (i % S.grupp === 0) ut.push([]); ut[ut.length - 1].push(h ? 1 : 0); }); return ut; }
export function skapaFallstreck(el, { ljud = () => {}, S = STRECK } = {}) {
  const l = []; let tid = 0, land = 0; const rad = el.querySelector('.rad'), p = el.querySelector('p'), rubrik = p.querySelector('b'), under = p.querySelector('span'), dok = el.ownerDocument;
  function rita(nytt) {
    rad.textContent = ''; const G = streckgrupper(l, S);
    G.forEach((g, j) => { const e = dok.createElement('i'); g.forEach((h, k) => { const s = dok.createElement('s'); if (h) s.classList.add('huvud'); if (k === S.grupp - 1) s.classList.add('tvars'); if (nytt && j === G.length - 1 && k === g.length - 1) s.classList.add('ny'); e.appendChild(s); }); rad.appendChild(e); });
    el.setAttribute('aria-label', `Fällda ${l.length}`);
  }
  return {
    get antal() { return l.length; }, get lista() { return l.slice(); },
    fallen(d) { l.push(d.del === 'huvud'); const t = strecktext(d); rubrik.textContent = t.rubrik; under.textContent = t.rad; el.classList.toggle('huvud', d.del === 'huvud'); rita(true); el.classList.remove('visar'); void el.offsetWidth; el.classList.add('visar'); el.hidden = false; tid = S.text; land = S.landar; ljud(d.del === 'huvud'); },
    steg(dt) { if (land > 0 && (land -= dt) <= 0) el.classList.add('landat'); if (tid > 0 && (tid -= dt) <= 0) el.classList.remove('visar', 'landat'); },
    visa(ja) { const v = !ja || !l.length; if (el.hidden !== v) el.hidden = v; },
    nollstall() { l.length = 0; tid = land = 0; rad.textContent = ''; el.classList.remove('visar', 'landat', 'huvud'); el.hidden = true; }
  };
}
