// Panorama 12 – laddare. Hämtar modeller, texturer och data, räknar hur mycket som är klart och går vidare även
// om en enstaka fil saknas (då hoppas just den saken över i stället för att hela spelet stannar).
// paket (frivilligt): alla filer i ett låst paket, se paket.js och egenlank.js. Då väntar varje hämtning tills paketet är öppnat.
export function skapaLaddare(THREE, GLTFLoader, vidFramsteg = () => {}, paket = null) {
  let totalt = 0, klara = 0; const tl = new THREE.TextureLoader(), gl = new GLTFLoader(), fel = [];
  const rot = new URL('../', import.meta.url), adress = s => (paket && paket.karta.get(s)) || new URL(s, rot).href;
  const steg = () => { klara++; vidFramsteg(klara, totalt); }; if (paket) paket.vid = () => vidFramsteg(klara, totalt);
  // Filerna i det låsta paketet ligger uppackade i telefonens minne (55-65 MB). En fil släpps därifrån så fort den är inläst: när ingen läsning av den
  // pågår och den senaste gick bra. Behövs samma fil på flera ställen ska läsningarna börja samtidigt, eller resultatet sparas.
  // Läses en släppt fil en gång till skrivs det ut, även på källsidan där det går bra ändå. Annars märks felet först på den låsta sidan.
  const laser = new Map(), slappta = new Set();
  const borja = s => { if (slappta.has(s)) console.error('Filen läses en gång till, men den är redan släppt ur minnet: ' + s); laser.set(s, (laser.get(s) || 0) + 1); };
  const sluta = (s, gick) => { const n = laser.get(s) - 1; laser.set(s, n); if (n || !gick) return; slappta.add(s); if (paket && paket.slapp) paket.slapp(s); };
  // textur som får laddas i bakgrunden (ytan blir mörk tills den kommit)
  function laddaTextur(sokvag) { totalt++; borja(sokvag); return tl.load(adress(sokvag), () => { sluta(sokvag, true); steg(); }, undefined, () => { sluta(sokvag, false); fel.push(sokvag); steg(); }); }
  // textur som måste vara klar innan vi fortsätter
  async function textur(sokvag) { totalt++; borja(sokvag); let gick = false; try { if (paket) await paket.redo; const t = await tl.loadAsync(adress(sokvag)); gick = true; return t; } catch (e) { fel.push(sokvag); return new THREE.DataTexture(new Uint8Array([120, 120, 110, 255]), 1, 1); } finally { sluta(sokvag, gick); steg(); } }
  // Modeller: på vanliga webbplatser hämtas .glb direkt. Claudes sidvisare lämnar inte ut .glb, så där hämtas en kopia
  // som ligger bredvid (.glb.json, samma innehåll i base64, gjord med verktyg/packa_for_claude.mjs). Båda vägarna provas.
  function b64TillBuffert(t) { const bin = atob(t), n = bin.length, u = new Uint8Array(n); for (let i = 0; i < n; i++) u[i] = bin.charCodeAt(i); return u.buffer; }
  async function glbBuffert(sokvag) {
    for (const tillagg of (globalThis.claude ? ['.json', ''] : ['', '.json'])) {
      try {
        const r = await fetch(adress(sokvag + tillagg)); if (!r.ok) continue;
        if (!tillagg) return await r.arrayBuffer();
        const j = await r.json(); if (j && typeof j.glb === 'string') return b64TillBuffert(j.glb);
      } catch (e) { /* prova nästa väg */ }
    }
    return null;
  }
  const tolka = (buf, sokvag) => new Promise((ok, inte) => gl.parse(buf, adress(sokvag).replace(/[^/]*$/, ''), ok, inte));       // packar upp en hämtad modell
  // hämtar en modell utan att packa upp den: den tar bara filens storlek i minnet tills den behövs. De här filerna släpps inte: sviker nätet mitt i ett vapen läses alla dess filer en gång till.
  // På sidan med egen länk kan filen ligga i ett eget litet paket (ett vapen), som hämtas först nu. Går det inte ges null utan att filen räknas som saknad: det går att försöka igen.
  async function packad(sokvag) { totalt++; try { const iDel = paket && paket.del ? await paket.del(sokvag) : null; if (iDel === false) return null; if (paket && iDel === null) await paket.redo; const buf = await glbBuffert(sokvag); if (!buf) throw new Error('filen gick inte att hämta'); return buf; } catch (e) { fel.push(sokvag); console.warn('Kunde inte ladda', sokvag, e); return null; } finally { steg(); } }
  async function glb(sokvag) {
    totalt++; borja(sokvag); let gick = false;
    try { if (paket) await paket.redo; const buf = await glbBuffert(sokvag); if (!buf) throw new Error('filen gick inte att hämta'); const m = await tolka(buf, sokvag); gick = true; return m; }
    catch (e) { fel.push(sokvag); console.warn('Kunde inte ladda', sokvag, e); return null; } finally { sluta(sokvag, gick); steg(); }
  }
  async function json(sokvag) { totalt++; borja(sokvag); let gick = false; try { if (paket) await paket.redo; const r = await fetch(adress(sokvag)); if (!r.ok) throw new Error(r.status); const j = await r.json(); gick = true; return j; } catch (e) { fel.push(sokvag); return null; } finally { sluta(sokvag, gick); steg(); } }
  async function buffert(sokvag) { totalt++; borja(sokvag); let gick = false; try { if (paket) await paket.redo; const r = await fetch(adress(sokvag)); if (!r.ok) throw new Error(r.status); const b = await r.arrayBuffer(); gick = true; return b; } catch (e) { fel.push(sokvag); return null; } finally { sluta(sokvag, gick); steg(); } }
  // En bana från miljöchatten har ett eget paket på sidan med egen länk. Det hämtas först när banan ska spelas.
  async function bana(namn) { if (paket && paket.bana) await paket.bana(namn); }
  return { laddaTextur, textur, glb, packad, tolka, json, buffert, bana, adress, fel, get delat() { return !!(paket && paket.delat); }, get andel() { const a = totalt ? klara / totalt : 0; return paket ? paket.andel * 0.85 + a * 0.15 : a; }, get klara() { return klara; }, get totalt() { return totalt; } };
}
// Bildkvalitet: hur mycket som ritas. Väljs i menyn; "mellan" är tänkt för en vanlig iPhone.
// banbilder: skala på ytkartorna (normal och blankhet) på banor från miljöchatten. 0.5 = halva upplösningen, en fjärdedel av minnet.
// banfarg: samma sak för färgbilderna. Sänks bara av minnesvakten (js/bana.js), aldrig av menyn.
export const KVALITET = {
  lag: { namn: 'lag', pixlar: 1.25e6, gras: 0, grasRadie: 20, skuggor: 1024, synvidd: 900, banbilder: 0.5 },
  mellan: { namn: 'mellan', pixlar: 2.0e6, gras: 7000, grasRadie: 17, skuggor: 2048, synvidd: 1200, banbilder: 1 },
  hog: { namn: 'hog', pixlar: 3.4e6, gras: 16000, grasRadie: 23, skuggor: 2048, synvidd: 1400, banbilder: 1 }
};
