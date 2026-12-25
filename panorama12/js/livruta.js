// Panorama 12 – rutan uppe till höger: hjärta med levande pulslinje och hälsa i procent. Orken ritas av hud.js under den.
// Pulsen går fortare när man är trött eller skadad och blir ett rakt streck när man är död. Ritas högst 30 gånger i sekunden.
const topp = (f, mitt, bredd) => Math.exp(-((f - mitt) ** 2) / (2 * bredd * bredd));
export const slagform = f => 0.12 * topp(f, 0.14, 0.028) - 0.14 * topp(f, 0.252, 0.012) + topp(f, 0.285, 0.014) - 0.3 * topp(f, 0.325, 0.014) + 0.24 * topp(f, 0.55, 0.045);       // ett hjärtslag, f 0–1
export const pulstakt = (ork, halsa) => Math.round(68 + 72 * (1 - ork / 100) + 45 * (1 - halsa / 100));                       // slag per minut
export const pulsfarg = halsa => halsa > 60 ? '#7ddc4a' : halsa > 30 ? '#f2c860' : '#ff5b45';
export function skapaPulslinje(duk, hjarta) {
  const g = duk.getContext('2d'), W = duk.width, H = duk.height, FART = W * 0.42, LUCKA = W * 0.12; let x = 0, y = H * 0.62, fas = 0, vantar = 0, slag = -1;
  return { uppdatera(dt, { ork = 100, halsa = 100, lever = true }) {
    vantar += Math.min(dt, 0.1); if (vantar < 1 / 30) return; const steg = Math.max(1, Math.ceil(vantar * FART / 2)), takt = pulstakt(ork, halsa) / 60; g.lineWidth = 2.6; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = pulsfarg(lever ? halsa : 0);
    for (let i = 0; i < steg; i++) {
      const d = vantar / steg; fas = (fas + d * takt) % 1; let nx = x + d * FART; if (nx >= W) { x = 0; nx = d * FART; }
      const ny = H * 0.62 - (lever ? slagform(fas) * H * 0.52 : 0); g.clearRect(nx + 1.5, 0, LUCKA, H); if (nx + LUCKA > W) g.clearRect(0, 0, nx + LUCKA - W, H);
      g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke(); x = nx; y = ny;
    }
    vantar = 0; const s = lever && fas > 0.26 && fas < 0.46 ? 1 : 0; if (s !== slag) { slag = s; hjarta.classList.toggle('slar', !!s); }
  } };
}
