// Panorama 12 – uppdragen: vilka som är klara, vad som händer när de blir klara och vad som står på skärmen.
// Ren logik (inget Three.js). Uppdragen står i karta.js och kan göras i vilken ordning som helst.
import { UPPDRAG } from './karta.js';

export const SKOTT_I_FORRAD = 4, SPRANG_AVSTAND = 5;          // så många skott, eller en granat så här nära (m), spränger ammunitionen
export function skapaUppdrag({ kvarIGrupp, sprang, besked }) {
  const klara = new Set(); let skott = 0;
  const alla = () => klara.size === UPPDRAG.length, kvar = () => UPPDRAG.filter(u => !klara.has(u.id));
  function klar(id) { if (klara.has(id)) return; klara.add(id); const n = kvar(); besked(n.length ? `Klart: ${UPPDRAG.find(u => u.id === id).text}. ${n.length === 1 ? 'Ett uppdrag' : n.length + ' uppdrag'} kvar.` : 'Alla uppdrag är klara. Byn är fri!', id, !n.length); }
  function fallen(grupp) { if (grupp && !klara.has(grupp) && kvarIGrupp(grupp) === 0) klar(grupp); }
  function sma() { if (klara.has('forrad')) return; klar('forrad'); sprang(); }
  return {
    fallen, alla, kvar,
    explosion(x, z) { const f = UPPDRAG.find(u => u.id === 'forrad'); if (Math.hypot(x - f.x, z - f.z) < SPRANG_AVSTAND) sma(); },
    traff(namn) { if (namn === 'ammunition' && ++skott >= SKOTT_I_FORRAD) sma(); },
    nollstall() { klara.clear(); skott = 0; },
    // närmaste uppdrag som är kvar, med avstånd
    text(x, z) { const l = kvar(); if (!l.length) return 'Alla uppdrag klara'; const b = l.reduce((a, c) => Math.hypot(c.x - x, c.z - z) < Math.hypot(a.x - x, a.z - z) ? c : a); return `${b.kort} · ${Math.round(Math.hypot(b.x - x, b.z - z) / 5) * 5} m (${klara.size}/${UPPDRAG.length})`; }
  };
}
