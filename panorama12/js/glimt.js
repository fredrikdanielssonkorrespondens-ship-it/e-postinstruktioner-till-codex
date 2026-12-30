// Panorama 12 – glimten i kikarsiktet (Fredrik 28 december). En soldat som siktar ungefär mot en med kikarsikte och har solen framför sig blänker till.
// Den syns bara på långt håll, bara med fri sikt, och den flimrar när han rör geväret. Samma regel för motspelaren och för datorns skyttar.
// Fredrik 30 december: det blänkte alldeles för mycket. Nu är glimten hälften så stor, en kort blinkning med lång paus, och högst två syns samtidigt.
export const GLIMT = { nara: 60, full: 140, mot: 7, sol: 0.15, solFull: 0.7, storlek: 7, flest: 2, koll: 0.2, blink: 0.35, paus: [5, 11], ljus: 0.55 };      // meter, meter, grader från siktlinjen, solens läge (1 = rakt framför honom), bildpunkter, sekunder, sekunder, andel

// Hur stark glimten är, 0–1. d = avståndet, vinkel = grader mellan hans siktlinje och mig, sol = cosinus i sidled mellan siktlinjen och solen.
export function glimtstyrka(d, vinkel, sol) {
  if (d < GLIMT.nara || vinkel > GLIMT.mot || sol < GLIMT.sol) return 0; const k = v => Math.max(0, Math.min(1, v));
  return (0.35 + 0.65 * k((d - GLIMT.nara) / (GLIMT.full - GLIMT.nara))) * (1 - (vinkel / GLIMT.mot) ** 2) * (0.4 + 0.6 * k((sol - GLIMT.sol) / (GLIMT.solFull - GLIMT.sol)));
}

// kikare(s) = har soldaten kikarsikte?  sol = riktningen till solen (Vector3)
export function skapaGlimt(THREE, { scen, kamera, K, sol, kikare }) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.translate(32, 32);
  for (const [r, a] of [[30, 0.5], [9, 1]]) { const m = g.createRadialGradient(0, 0, 0, 0, 0, r); m.addColorStop(0, `rgba(255,250,230,${a})`); m.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = m; g.fillRect(-32, -32, 64, 64); }
  g.globalCompositeOperation = 'lighter'; for (const v of [0, Math.PI / 2]) { g.save(); g.rotate(v + 0.35); const m = g.createLinearGradient(-31, 0, 31, 0); m.addColorStop(0, 'rgba(255,245,215,0)'); m.addColorStop(0.5, 'rgba(255,250,235,0.9)'); m.addColorStop(1, 'rgba(255,245,215,0)'); g.fillStyle = m; g.fillRect(-31, -1, 62, 2); g.restore(); }
  const bild = new THREE.CanvasTexture(c), pool = [], fram = new THREE.Vector3(), mot = new THREE.Vector3(), sh = new THREE.Vector3(sol.x, 0, sol.z).normalize(), syn = new WeakMap(); let tid = 0;
  for (let i = 0; i < GLIMT.flest; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: bild, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, depthTest: false, sizeAttenuation: true, fog: false })); s.visible = false; s.renderOrder = 30; scen.add(s); pool.push(s); }
  return {
    // Varje bildruta. ppm(d) = bildpunkter per meter på avståndet d.
    uppdatera(dt, lista, ppm) {
      tid += dt; let n = 0; const o = kamera.position;
      for (const s of lista) {
        if (n >= pool.length) break; if (!s.lever || s.sida === 0 || s.synlig === false || !s.rot || !s.rot.visible || !(s.sikt > 0.9) || !kikare(s)) continue;
        mot.copy(o).sub(s.gp); const d = mot.length(); if (d < GLIMT.nara) continue; mot.multiplyScalar(1 / d); fram.set(0, 0, -1).applyQuaternion(s.gq);
        const vinkel = Math.acos(Math.max(-1, Math.min(1, fram.dot(mot)))) * 180 / Math.PI, h = Math.hypot(fram.x, fram.z) || 1, styrka = glimtstyrka(d, vinkel, (fram.x * sh.x + fram.z * sh.z) / h); if (!styrka) continue;
        let v = syn.get(s); if (!v) syn.set(s, v = { t: -9, fri: false, nasta: tid + Math.random() * GLIMT.paus[1] }); if (tid - v.t > GLIMT.koll) { v.t = tid; v.fri = K.fritt(s.gp.x + mot.x * 0.6, s.gp.y + 0.08 + mot.y * 0.6, s.gp.z + mot.z * 0.6, o.x, o.y, o.z, 'sikt'); } if (!v.fri) continue;
        const b = (tid - v.nasta) / GLIMT.blink; if (b > 1) v.nasta = tid + GLIMT.paus[0] + Math.random() * (GLIMT.paus[1] - GLIMT.paus[0]); if (b < 0 || b > 1) continue; const flim = Math.sin(b * Math.PI), p = pool[n++], m = GLIMT.storlek * (0.6 + 0.8 * styrka * flim) / Math.max(1e-6, ppm(d));
        p.position.copy(s.gp).addScaledVector(mot, 0.35); p.position.y += 0.07; p.scale.setScalar(m); p.material.opacity = GLIMT.ljus * styrka * flim; p.visible = true;
      }
      for (let i = n; i < pool.length; i++) pool[i].visible = false; return n;
    }
  };
}
