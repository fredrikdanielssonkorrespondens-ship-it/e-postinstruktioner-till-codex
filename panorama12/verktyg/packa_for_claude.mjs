// Panorama 12 – gör en kopia av varje modell (GLB) som JSON med innehållet i base64.
// Varför: Claudes sidvisare lämnar inte ut .glb-filer till sidan, men .json går bra. Laddaren (js/laddare.js) provar
// .glb först på vanliga webbplatser och .glb.json först i Claudes visare, och faller tillbaka på den andra.
// Kör:  node verktyg/packa_for_claude.mjs      (från projektmappen, efter att en modell har ändrats)
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
const mapp = new URL('../modeller/', import.meta.url);
for (const namn of readdirSync(mapp).filter(n => n.endsWith('.glb'))) {
  const data = readFileSync(new URL(namn, mapp));
  writeFileSync(new URL(namn + '.json', mapp), JSON.stringify({ format: 'glb-base64', namn, byte: data.length, glb: data.toString('base64') }));
  console.log(namn, data.length, 'byte ->', namn + '.json');
}
