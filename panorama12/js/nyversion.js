// Ny version. Länken till spelet är alltid densamma, men en flik som har legat öppen har kvar spelet som det såg ut när den öppnades.
// När man kommer tillbaka till fliken jämförs sidans filmärken (spel.js?v=… och paketen) med dem som ligger ute nu. Skiljer de sig åt finns en ny version.
// Bara spelets egen sida läses. Nyckeln står efter # i adressen och skickas aldrig.
export const filmarken = text => [...new Set(String(text || '').match(/[a-z0-9_]+\.(?:bin|js)\?v=[0-9a-f]{6,}/g) || [])].sort().join(' ');
// mina: märkena på sidan som visas. hamta(): texten på sidan som ligger ute. minst: sekunder i en annan app innan det är värt att titta. vid(borta): en ny version finns, och så många sekunder var man borta
export function skapaNyversion({ mina, hamta, vid = () => {}, nu = () => Date.now(), minst = 60 }) {
  let tur = 0, gomd = null, igang = false, finns = false;
  return {
    get finns() { return finns; },
    gom() { if (gomd === null) { gomd = nu(); tur++; } },
    async visa() {
      const aktuell = tur, borta = gomd === null ? 0 : (nu() - gomd) / 1000; gomd = null; if (!mina || igang || borta < minst) return finns;
      if (!finns) { igang = true; try { const m = filmarken(await hamta()); // En annan sida (t.ex. inloggning med egen app.js) är inget versionsbesked.
        const spel = /(?:^| )spel\.js\?v=/;
        finns = !!m && m !== mina && (!spel.test(mina) || spel.test(m)); } catch (e) { /* utan nät: spela vidare med den version som är här */ } igang = false; }
      if (finns && aktuell === tur && gomd === null) vid(borta); return finns;
    }
  };
}
