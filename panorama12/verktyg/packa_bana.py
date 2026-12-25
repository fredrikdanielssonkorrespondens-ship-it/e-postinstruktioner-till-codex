#!/usr/bin/env python3
"""Packar en bana ur miljöchattens leverans till lätta filer för spelet.

    python3 -I verktyg/packa_bana.py <leverans_chatt_2> <banans namn> <utmapp> [--kalla <text>] [--licensrad <text>]

--licensrad är en mening som ställs först i LICENSER.txt och säger vad licenstexterna gäller och vad resten av materialet har för villkor.
    python3 -I verktyg/packa_bana.py ../../tigerspelets-miljo-och-grafik/leverans_chatt_2 falt banor/falt

Leveransen har samma bilder inbakade i varje modellfil (fältet: 64 filer, 107 MB, men bara 36 olika bilder).
Här delas den upp: modellerna behåller bara sin form, och varje bild sparas en enda gång.
Materialens inställningar skrivs i material.json, så att spelet kan sätta ihop exakt samma ytor igen (js/bana.js).
Formerna ändras inte: samma hörn, samma trianglar, samma namn.
JPEG-bilder kopieras orörda. (Omkodade till WebP blev normalkartorna tydligt sämre, och färgbilderna knappt mindre.)
PNG-bilder med genomskinlighet (löv, strån, grus) blir WebP: en fjärdedel så stora, med genomskinligheten oförändrad.

Dessutom: vägar, diken och skiften ur banans ritning (banor/<namn>.json) skrivs till <namn>_ytor.json, licenstexterna
samlas i LICENSER.txt, och <namn>_ritare.js och <namn>_hojd.js kopieras oförändrade till js/bana/.

Behöver bara Python 3 och Pillow. Ändrar ingenting i leveransen.
"""
import hashlib, io, json, os, struct, sys, glob, shutil

WEBP = 90                                             # kvalitet för PNG-bilder som blir WebP
BILDSLAG = ('farg', 'normal', 'orm')


def las_glb(sokvag):
    d = open(sokvag, 'rb').read()
    if d[:4] != b'glTF':
        raise SystemExit(f'{sokvag}: inte en GLB-fil')
    n = struct.unpack('<I', d[12:16])[0]
    j = json.loads(d[20:20 + n]); o = 20 + n; b = b''
    if o < len(d):
        m = struct.unpack('<I', d[o:o + 4])[0]; b = d[o + 8:o + 8 + m]
    return j, b, len(d)


def skriv_glb(sokvag, j, b):
    t = json.dumps(j, separators=(',', ':'), ensure_ascii=False).encode('utf8')
    t += b' ' * (-len(t) % 4); b += b'\0' * (-len(b) % 4)
    with open(sokvag, 'wb') as f:
        f.write(b'glTF' + struct.pack('<II', 2, 12 + 8 + len(t) + 8 + len(b)))
        f.write(struct.pack('<I', len(t)) + b'JSON' + t)
        f.write(struct.pack('<I', len(b)) + b'BIN\0' + b)
    return 28 + len(t) + len(b)


PLATSHALLARE = set()      # pyttesmå bilder utan riktigt namn (skuggformen har en): ytan får då inga bilder alls


def bildnamn(j, t):
    return j['images'][j['textures'][t['index']]['source']].get('name') or ''


def variant(lista, innehall, namn, slag=''):
    """Samma namn med annat innehåll får ett eget namn: N44_x, N44_x_v2, N44_x_v3 ... (för bilder står _v2 före _farg, _normal och _orm)."""
    for gammalt, slutnamn in lista:
        if gammalt == innehall:
            return slutnamn
    bas = namn[:-len(slag)] if slag else namn
    slutnamn = namn if not lista else f'{bas}_v{len(lista) + 1}{slag}'
    lista.append((innehall, slutnamn))
    return slutnamn


def materialrad(j, m, omdopt):
    """Materialets inställningar, med bildernas namn i stället för nummer."""
    pb = m.get('pbrMetallicRoughness', {}); rad = {'farg': None, 'normal': None, 'orm': None}
    okanda = set(m) - {'name', 'pbrMetallicRoughness', 'normalTexture', 'occlusionTexture', 'alphaMode', 'alphaCutoff', 'doubleSided', 'extras'}
    okanda |= set(pb) - {'baseColorFactor', 'baseColorTexture', 'metallicFactor', 'roughnessFactor', 'metallicRoughnessTexture'}
    if okanda:
        raise SystemExit(f"materialet {m.get('name')} har inställningar som verktyget inte känner till: {sorted(okanda)}")
    for nyckel, t in (('farg', pb.get('baseColorTexture')), ('normal', m.get('normalTexture')), ('orm', pb.get('metallicRoughnessTexture'))):
        if t:
            if set(t) - {'index', 'scale', 'strength', 'texCoord'} or t.get('texCoord', 0) != 0:
                raise SystemExit(f"materialet {m.get('name')}: bilden {nyckel} har inställningar som verktyget inte känner till")
            rad[nyckel] = None if bildnamn(j, t) in PLATSHALLARE else omdopt[bildnamn(j, t)]
    ao = m.get('occlusionTexture')
    if ao and bildnamn(j, ao) in PLATSHALLARE:
        ao = None
    if ao and omdopt[bildnamn(j, ao)] != rad['orm']:
        raise SystemExit(f"materialet {m.get('name')}: skuggbilden är en annan än ytkartan, det klarar verktyget inte")
    rad.update(fargtal=pb.get('baseColorFactor', [1, 1, 1, 1]), metall=pb.get('metallicFactor', 1), strav=pb.get('roughnessFactor', 1),
               normalskala=(m.get('normalTexture') or {}).get('scale', 1), skugga=(ao or {}).get('strength', 1) if ao else 0,
               urklipp=m.get('alphaCutoff', 0.5) if m.get('alphaMode') == 'MASK' else 0, blandad=m.get('alphaMode') == 'BLEND', dubbel=bool(m.get('doubleSided')))
    return rad


def bara_form(j, b):
    """Samma fil utan bilder: noder, meshar och hörn är orörda. Bufferten byggs om med bara det som formen behöver."""
    ny = {k: v for k, v in j.items() if k not in ('images', 'textures', 'samplers', 'buffers', 'bufferViews', 'materials', 'accessors')}
    vyer = {}; delar = []; langd = 0
    def vy(i):
        nonlocal langd
        if i not in vyer:
            v = j['bufferViews'][i]; data = b[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]
            fyll = -langd % 4; delar.append(b'\0' * fyll + data); langd += fyll
            n = {k: x for k, x in v.items() if k not in ('buffer', 'byteOffset')}; n.update(buffer=0, byteOffset=langd); langd += len(data)
            vyer[i] = (len(vyer), n)
        return vyer[i][0]
    acc = []
    for a in j.get('accessors', []):
        if 'sparse' in a:
            raise SystemExit('glesa accessorer stöds inte')
        a = dict(a)
        if 'bufferView' in a:
            a['bufferView'] = vy(a['bufferView'])
        acc.append(a)
    ny['accessors'] = acc
    ny['bufferViews'] = [n for _, n in sorted(vyer.values(), key=lambda x: x[0])]
    ny['materials'] = [{k: m[k] for k in ('name', 'alphaMode', 'alphaCutoff', 'doubleSided') if k in m} for m in j.get('materials', [])]
    data = b''.join(delar)
    ny['buffers'] = [{'byteLength': len(data) + (-len(data) % 4)}]
    return ny, data


def trianglar(j):
    return sum(j['accessors'][p['indices']]['count'] // 3 for m in j.get('meshes', []) for p in m['primitives'])


def main():
    arg = sys.argv[1:]; kalla = ''; licensrad = ''
    if '--licensrad' in arg:
        i = arg.index('--licensrad'); licensrad = arg[i + 1] if i + 1 < len(arg) else ''; del arg[i:i + 2]
    if '--kalla' in arg:
        i = arg.index('--kalla'); kalla = arg[i + 1] if i + 1 < len(arg) else ''; del arg[i:i + 2]
    if len(arg) != 3:
        raise SystemExit(__doc__)
    lev, namn, ut = os.path.abspath(arg[0]), arg[1], os.path.abspath(arg[2])
    from PIL import Image
    bana = json.load(open(f'{lev}/{namn}/{namn}_bana.json', encoding='utf8'))
    modeller = sorted({p['modell'] for k in ('placering', 'hack', 'hackInre', 'bakgrund') for p in bana.get(k) or []})
    filer = sorted(glob.glob(f'{lev}/{namn}/{namn}_*.glb'))
    for m in modeller:
        hittade = sorted(glob.glob(f'{lev}/{m}_lod*.glb'))
        if not hittade:
            raise SystemExit(f'modellen {m} finns inte i leveransen')
        filer += [f for f in hittade if f not in filer]
    os.makedirs(ut, exist_ok=True)
    for gammal in glob.glob(f'{ut}/**/*.glb', recursive=True) + glob.glob(f'{ut}/bilder/*.webp') + glob.glob(f'{ut}/bilder/*.jpg'):
        os.remove(gammal)
    material = {}; bilder = {}; rader = []; fore = efter = 0; bildvarianter = {}; matvarianter = {}
    for f in filer:
        j, b, storlek = las_glb(f); fore += storlek; rel = os.path.relpath(f, lev)
        if j.get('extensionsRequired'):
            raise SystemExit(f'{rel}: kräver tillägg som spelet inte läser: {j["extensionsRequired"]}')
        omdopt = {}
        for i, im in enumerate(j.get('images', [])):
            v = j['bufferViews'][im['bufferView']]; data = b[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]
            h = hashlib.sha256(data).hexdigest(); n = im.get('name') or ''
            if n and n.rsplit('_', 1)[-1] not in BILDSLAG and len(data) < 1024:
                PLATSHALLARE.add(n); continue
            if not n or n.rsplit('_', 1)[-1] not in BILDSLAG:
                raise SystemExit(f'{rel}: bilden {n!r} följer inte namnregeln <material>_farg, _normal eller _orm')
            slut = variant(bildvarianter.setdefault(n, []), h, n, '_' + n.rsplit('_', 1)[-1]); omdopt[n] = slut
            if slut != n and slut not in bilder:
                print(f'{rel}: bilden {n} har ett annat innehåll än i en tidigare fil och heter {slut} i spelet')
            bilder.setdefault(slut, (h, data))
        matnamn = []
        for m in j.get('materials', []):
            rad = materialrad(j, m, omdopt); slut = variant(matvarianter.setdefault(m['name'], []), rad, m['name']); matnamn.append(slut); material[slut] = rad
        ny, data = bara_form(j, b); mal = f'{ut}/{rel}'; os.makedirs(os.path.dirname(mal), exist_ok=True)
        for m, slut in zip(ny.get('materials', []), matnamn):
            m['name'] = slut
        n = skriv_glb(mal, ny, data); efter += n
        rader.append({'fil': rel, 'trianglar': trianglar(j), 'kb_fore': round(storlek / 1024), 'kb': round(n / 1024), 'material': matnamn})
    os.makedirs(f'{ut}/bilder', exist_ok=True); bildrader = []; bildfil = {}; bildfore = bildefter = 0
    for n, (h, data) in sorted(bilder.items()):
        im = Image.open(io.BytesIO(data)); alfa = im.mode == 'RGBA'
        if im.format == 'JPEG':
            fil = n + '.jpg'; open(f'{ut}/bilder/{fil}', 'wb').write(data)
        else:
            fil = n + '.webp'
            # exact: färgen under genomskinliga punkter behålls, annars får löv och strån en mörk kant
            im.save(f'{ut}/bilder/{fil}', 'WEBP', quality=WEBP, method=6, exact=True, alpha_quality=100)
        bildfil[n] = fil; kb = os.path.getsize(f'{ut}/bilder/{fil}'); bildfore += len(data); bildefter += kb
        bildrader.append({'bild': n, 'fil': fil, 'bredd': im.size[0], 'hojd': im.size[1], 'genomskinlig': alfa, 'kb_fore': round(len(data) / 1024), 'kb': round(kb / 1024), 'sha256_kalla': h})
    for rad in material.values():
        for slag in BILDSLAG:
            if rad[slag]:
                rad[slag] = bildfil[rad[slag]]
    for slut in ('bana', 'hojd', 'kollision'):
        shutil.copyfile(f'{lev}/{namn}/{namn}_{slut}.json', f'{ut}/{namn}_{slut}.json')
    # Vägar, diken och skiften ur banans ritning: till kartan och till underlaget (stegljud, träffar).
    ritning = json.load(open(f'{lev}/banor/{namn}.json', encoding='utf8')); r2 = lambda p: [round(p[0], 2), round(p[1], 2)]
    ytor = {'forklaring': 'Skapad av verktyg/packa_bana.py ur banans ritning. Meter, norr mot -z. vagar: mittlinje och bredd. diken: bottenlinje. skiften: hörn.',
            'vagar': [{'id': v['id'], 'typ': v['typ'], 'bredd': v['bredd'], 'punkter': [r2(q) for q in v['punkter']]} for v in ritning.get('vagar', [])],
            'diken': [{'id': d['id'], 'typ': d['typ'], 'punkter': [r2(q) for q in d['punkter']]} for d in ritning.get('diken', [])],
            'skiften': [{'id': s['id'], 'anv': s['anv'], 'polygon': [r2(q) for q in s['polygon']]} for s in ritning.get('skiften', [])]}
    json.dump(ytor, open(f'{ut}/{namn}_ytor.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    # Licenstexter som måste följa med filerna (träden är gjorda med EZ-Tree, MIT).
    licenser = sorted(glob.glob(f'{lev}/*/LICENS*.txt'))
    with open(f'{ut}/LICENSER.txt', 'w', encoding='utf8') as f:
        if licensrad: f.write(licensrad.strip() + '\n\n')
        for l in licenser:
            f.write(f'===== {os.path.relpath(l, lev)} =====\n' + open(l, encoding='utf8').read().rstrip() + '\n\n')
    # Koden som ställer ut banan och räknar markens höjd följer med leveransen. Den kopieras oförändrad till spelets kod.
    kod = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'js', 'bana'); os.makedirs(kod, exist_ok=True)
    for slut in ('ritare', 'hojd'):
        shutil.copyfile(f'{lev}/{namn}/{namn}_{slut}.js', f'{kod}/{namn}_{slut}.js')
    json.dump({'forklaring': 'Skapad av verktyg/packa_bana.py. Ytorna sätts ihop i js/bana.js. farg, normal och orm är filer i mappen bilder.', 'material': material}, open(f'{ut}/material.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    json.dump({'forklaring': 'Skapad av verktyg/packa_bana.py. Vad som packades, och hur mycket lättare det blev.', 'bana': namn, 'kalla': kalla,
               'summa': {'modeller': len(rader), 'bilder': len(bildrader), 'kb_fore': round(fore / 1024), 'kb_modeller': round(efter / 1024), 'kb_bilder': round(bildefter / 1024), 'kb_bilder_fore': round(bildfore / 1024)},
               'modeller': rader, 'bilder': bildrader}, open(f'{ut}/packat.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    print(f'{len(rader)} modeller: {fore // 1024} kB -> {efter // 1024} kB form  |  {len(bildrader)} bilder: {bildfore // 1024} kB -> {bildefter // 1024} kB  |  tillsammans {(efter + bildefter) // 1024} kB')


if __name__ == '__main__':
    main()
