// Panorama 12 – siffrorna efter en omgång mot datorn: egna fällda, huvudträffar, längsta fällningen med rekord per bana, och hur många skott som tog.
export const SIFFROR = { nyckel: 'p12-langst-bort', minst: 25 };      // rekord räknas från så många meter
const minne = () => { try { return globalThis.localStorage; } catch (e) { return null; } };      // privat läge: redan frågan kan vägras
export function skapaSiffror({ bana = () => '', lagring = minne() } = {}) {
  let S, klar = null; const nollstall = () => { S = { skott: 0, traff: 0, fallda: 0, huvud: 0, langst: 0 }; klar = null; }; nollstall();
  const alla = () => { try { return JSON.parse(lagring.getItem(SIFFROR.nyckel) || '{}') || {}; } catch (e) { return {}; } }, rekord = () => Number(alla()[bana()]) || 0;
  const spara = m => { try { lagring.setItem(SIFFROR.nyckel, JSON.stringify({ ...alla(), [bana()]: m })); } catch (e) { /* lagring avstängd */ } };
  return {
    get S() { return S; }, nollstall, rekord,
    skott(traff) { S.skott++; if (traff && traff.typ === 'soldat') { S.traff++; if (traff.del === 'huvud' && traff.soldat && traff.soldat.lever === false) S.huvud++; } },
    fallen(d) { if (!d || d.av && d.av !== 'jag') return; S.fallda++; if (d.langd > S.langst) S.langst = Math.round(d.langd); },
    // Texten till rutan efter omgången. Räknas en gång per omgång, så att rekordet inte slår sig självt när rutan visas igen.
    text() {
      if (klar !== null) return klar; if (!S.skott) return klar = ''; const forr = rekord(), nytt = S.langst >= SIFFROR.minst && S.langst > forr; if (nytt) spara(S.langst); const r = [];
      if (S.fallda) r.push(`Du fällde ${S.fallda}${S.huvud ? `, ${S.huvud} med träff i huvudet` : ''}.`);
      if (S.langst >= SIFFROR.minst) r.push(`Längst bort: ${S.langst} meter${nytt ? forr ? '. Nytt rekord!' : '.' : ` (rekord ${forr}).`}`);
      r.push(`${S.traff} av ${S.skott} skott träffade.`); return klar = r.join('\n');
    }
  };
}
