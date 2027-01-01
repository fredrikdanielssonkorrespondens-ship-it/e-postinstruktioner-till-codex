// Bildvakten. Telefonen kan ta tillbaka grafikminnet, oftast medan man är i en annan app. Då försvinner bilden i spelet.
// För det mesta kommer den tillbaka av sig själv inom någon sekund. Gör den inte det laddas sidan om, så att spelaren aldrig blir
// sittande framför en pausruta som inte går att stänga. Försvann bilden medan spelet syntes är grafikminnet troligen för litet:
// då laddas banan med färre detaljer (lattare). Försvann den medan sidan var gömd räcker det att ladda om.
// Här finns ingen grafik och ingen sida. Allt ges utifrån, så att delen kan provas och användas i andra spel.
//   arTappad()  sant så länge bilden är borta            tillbaka()  väcker spelet om bilden finns men ingen sade till
//   laddaOm({ lattare })  laddar om sidan                ledsen()    det har laddats om för ofta: säg vad spelaren kan göra
export const BILDTID = { vanta: 3.5, igen: 45, gomd: 8, hogst: 2, fonster: 300 };      // sekunder. igen: försvinner bilden på nytt så snart är banan för tung. hogst omladdningar på fonster sekunder
export function skapaBildvakt({ arTappad, tillbaka = () => {}, laddaOm, ledsen = () => {}, automatisk = () => true, minne = null, nu = () => Date.now(), T = BILDTID, nyckel = 'panorama12:ombild' }) {
  let saknas = false, tappad = 0, ater = 0, vantat = 0, iGomd = false, tungt = false, gavUpp = false, laddar = false, senGomd = -1e12, senAter = -1e12, senKoll = nu();
  const tider = () => { try { return JSON.parse(minne.getItem(nyckel) || '[]').filter(t => t <= nu() && nu() - t < T.fonster * 1000); } catch (e) { return null; } };
  const minns = l => { try { const text = JSON.stringify(l.slice(-9)); minne.setItem(nyckel, text); return minne.getItem(nyckel) === text; } catch (e) { return false; } };
  function om(tryckt) {      // tryckt: spelaren bad om det, och då gäller ingen spärr. Utan minne finns ingen spärr att lita på, och då laddas sidan bara om på ett tryck
    if (laddar) return;
    const l = tider(), gar = (tryckt || (automatisk() && l && l.length < T.hogst)) && ((l && minns([...l, nu()])) || tryckt);
    if (!gar) { if (!gavUpp) { gavUpp = true; ledsen(); } return; }
    laddar = true; laddaOm({ lattare: tungt || !iGomd });
  }
  const V = {
    get saknas() { return saknas; }, get tappad() { return tappad; }, get ater() { return ater; }, get tungt() { return tungt; },
    // bilden försvann. gomd: sidan syns inte just nu
    synlighet(gomd) {
      senKoll = nu(); vantat = 0;
      senGomd = senKoll;
    },
    borta(gomd = false) { if (saknas) return; tappad++; saknas = true; vantat = 0; gavUpp = laddar = false; iGomd = gomd || nu() - senGomd < T.gomd * 1000; tungt = !iGomd && nu() - senAter < T.igen * 1000; senKoll = nu(); },
    // bilden är tillbaka
    har() { if (!saknas || arTappad()) return; saknas = false; ater++; senAter = nu(); },
    // Anropas ungefär två gånger i sekunden, också när spelet står stilla. Bara tiden medan sidan syns räknas, och en lång hackning räknas som en enda kort väntan.
    kolla(gomd = false) {
      const t = nu(), dt = Math.min(0.6, Math.max(0, (t - senKoll) / 1000)); senKoll = t; if (gomd) senGomd = t;
      if (!saknas || laddar) return; if (gomd) { vantat = 0; return; } vantat += dt;
      if (!arTappad()) { if (vantat >= 1) tillbaka(); return; }
      if (!gavUpp && vantat >= (tungt ? 0.5 : T.vanta)) om(false);
    },
    // Spelaren vill fortsätta. true: bilden finns. false: den saknas, och har man väntat en stund laddas sidan om direkt
    fortsatt() { if (saknas && !arTappad()) tillbaka(); if (!saknas) return true; if (vantat >= 1 || gavUpp) om(true); return false; }
  };
  return V;
}
