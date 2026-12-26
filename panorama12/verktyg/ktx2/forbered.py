# Läser banans bilder och sparar dem som råa RGBA-byte, så att kodaren slipper egna bildläsare. Körs: python3 -I forbered.py <bildmapp> <utmapp>
import sys, os, json
from PIL import Image
src, ut = sys.argv[1], sys.argv[2]; os.makedirs(ut, exist_ok=True); lista = []
for f in sorted(os.listdir(src)):
    if not f.lower().endswith(('.jpg', '.jpeg', '.png', '.webp')): continue
    p = os.path.join(src, f); im = Image.open(p); rgba = im.convert('RGBA'); namn = os.path.splitext(f)[0]
    alfa = rgba.getchannel('A').getextrema()[0] < 255
    open(os.path.join(ut, namn + '.rgba'), 'wb').write(rgba.tobytes())
    slag = 'normal' if namn.endswith('_normal') else 'orm' if namn.endswith('_orm') else 'farg'
    lista.append({'fil': f, 'namn': namn, 'w': im.width, 'h': im.height, 'alfa': alfa, 'slag': slag, 'byte': os.path.getsize(p)})
json.dump(lista, open(os.path.join(ut, 'lista.json'), 'w'), indent=1)
print(len(lista), 'bilder,', sum(1 for x in lista if x['alfa']), 'med genomskinlighet')
