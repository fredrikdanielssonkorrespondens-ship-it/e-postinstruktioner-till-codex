#!/usr/bin/env python3
"""Halverar namngivna bilder i en GLB och lämnar allt annat orört.

En bild på 1024 x 1024 tar 5,3 MB av telefonens bildminne, en på 512 x 512 tar 1,3 MB. Ytkartor (glans, skuggning, metall) på det
som ses på några meters håll kan vara hälften så stora som färgbilden utan att det syns.

  python3 -I halvera_bilder.py <in.glb> <ut.glb> <bildens namn> [fler namn ...]

Heter bilden något med "normal" räknas riktningarna om så att de får rätt längd efter förminskningen."""
import io, json, struct, sys
from PIL import Image

def las(fil):
    d = open(fil, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; b0 = 20 + n; bl = struct.unpack('<I', d[b0:b0 + 4])[0]
    return json.loads(d[20:b0]), d[b0 + 8:b0 + 8 + bl], len(d)

def halv(bild, normal):
    liten = bild.resize((bild.width // 2, bild.height // 2), Image.LANCZOS)
    if normal:
        px = liten.load()
        for y in range(liten.height):
            for x in range(liten.width):
                v = [c / 127.5 - 1 for c in px[x, y][:3]]; L = sum(c * c for c in v) ** 0.5 or 1
                px[x, y] = tuple(max(0, min(255, round((c / L + 1) * 127.5))) for c in v)
    return liten

def main(fran, till, namn):
    j, b, storlek = las(fran); byten = {}
    for im in j.get('images', []):
        if im.get('name') not in namn: continue
        v = j['bufferViews'][im['bufferView']]; o = v.get('byteOffset', 0); bild = Image.open(io.BytesIO(b[o:o + v['byteLength']])).convert('RGB'); liten = halv(bild, 'normal' in im['name']); ut = io.BytesIO()
        if im['mimeType'] == 'image/webp': liten.save(ut, 'WEBP', quality=90, method=6)
        else: liten.save(ut, 'JPEG', quality=92, subsampling=0, optimize=True)        # subsampling=0: de tre kanalerna är tre olika saker och får inte flyta ihop
        byten[im['bufferView']] = ut.getvalue(); print(f"  {im['name']}: {bild.size} -> {liten.size}, {v['byteLength'] // 1024} -> {len(ut.getvalue()) // 1024} kB")
    saknas = set(namn) - {im.get('name') for im in j.get('images', [])}
    if saknas: sys.exit('Finns inte i filen: ' + ', '.join(sorted(saknas)))
    ny = bytearray()
    for i, v in enumerate(j['bufferViews']):
        o = v.get('byteOffset', 0); data = byten.get(i, b[o:o + v['byteLength']]); ny += b'\0' * (-len(ny) % 4); v['byteOffset'] = len(ny); v['byteLength'] = len(data); ny += data
    ny += b'\0' * (-len(ny) % 4); j['buffers'][0]['byteLength'] = len(ny); t = json.dumps(j, ensure_ascii=False, separators=(',', ':')).encode(); t += b' ' * (-len(t) % 4)
    ut = struct.pack('<III', 0x46546C67, 2, 28 + len(t) + len(ny)) + struct.pack('<II', len(t), 0x4E4F534A) + t + struct.pack('<II', len(ny), 0x004E4942) + bytes(ny)
    open(till, 'wb').write(ut); print(f'{till}: {storlek // 1024} -> {len(ut) // 1024} kB')

if len(sys.argv) < 4: sys.exit(__doc__)
main(sys.argv[1], sys.argv[2], set(sys.argv[3:]))
